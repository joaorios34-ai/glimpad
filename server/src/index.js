// Servidor do Glimpad: entrega o app (PWA) e conversa com ele por WebSocket.
import http from 'node:http';
import https from 'node:https';
import path from 'node:path';
import { existsSync } from 'node:fs';
import express from 'express';
import { WebSocketServer } from 'ws';
import { config, configPublica, aoMudarConfig, pastaRaiz, configEditavel, validarConfig, salvarConfig } from './config.js';
import {
  codigoAtual, gerarNovoCodigo, parear, podeTentar, autenticar, paginaAberta, descartesPorErro,
  listarDispositivos, removerDispositivo,
} from './auth.js';
import { iniciarColeta, fotoDoPC } from './stats.js';
import { iniciarHelperMidia, pararHelperMidia, aoMudarMidia, estadoAtual, comandoMidia } from './midia.js';
import { enderecoParaCelular, garantirTailscaleServe, estadoTailscale, ipDaRedeLocal } from './endereco.js';
import QRCode from 'qrcode';
import { spawn } from 'node:child_process';
import { openSync, mkdirSync } from 'node:fs';
import { executarAcao, abrirAtalho } from './acoes.js';
import { certificadoDoPC, impressaoDoCertificado } from './tls.js';

// HTTPS da rede local para o app Android (só no modo rede local). Preenchido ao iniciar.
const tls = { porta: null, impressao: null };

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '10kb' }));
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Frame-Options', 'DENY');
  next();
});

const ehLoopback = (ip = '') => ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1';

// Pedidos repassados pelo Tailscale chegam de 127.0.0.1, mas com X-Forwarded-For.
const ehLocal = (req) => !req.headers['x-forwarded-for'] && ehLoopback(req.socket.remoteAddress);

// IP de quem pediu (atrás do tailscale serve, o IP real vem no cabeçalho).
const ipDe = (req) => {
  const direto = req.socket.remoteAddress || '?';
  if (ehLoopback(direto) && req.headers['x-forwarded-for']) {
    // O tailscale serve acrescenta o IP real no FIM; o começo pode ter vindo do próprio aparelho.
    return String(req.headers['x-forwarded-for']).split(',').pop().trim();
  }
  return direto;
};

// O pedido veio de uma página deste mesmo servidor? Bloqueia sites de fora
// tentando falar com o painel pelo navegador de quem está na rede.
const mesmaOrigem = (req) => {
  const origem = req.headers.origin;
  if (!origem) return true; // apps nativos e curl não mandam Origin
  try {
    const host = new URL(origem).host;
    return host === req.headers.host || (config().origensPermitidas ?? []).includes(origem);
  } catch {
    return false;
  }
};

const log = (...partes) => console.log(...partes);
const logDetalhe = (...partes) => { if (config().logDetalhado) console.log(...partes); };

// ---- Página do PC: código de pareamento e aparelhos -----------------------
const escapar = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const dataCurta = (iso) => (iso ? new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '—');

// Versão do estado da página: muda quando o código troca ou alguém pareia.
const versaoPareamento = () => `${codigoAtual().valor}-${listarDispositivos().length}-${estadoTailscale.ok}`;

app.get('/parear', async (req, res) => {
  if (!ehLocal(req)) return res.status(403).send('Abra esta página no próprio PC.');
  if (req.query.novo === '1') { gerarNovoCodigo(); return res.redirect('/parear'); }
  paginaAberta();
  const descartes = descartesPorErro();
  const { valor, expiraEm } = codigoAtual();
  const base = await enderecoParaCelular();
  // O iPhone abre o link; o app Android lê também a porta HTTPS e a impressão do certificado.
  // No modo Tailscale o endereço principal é o .ts.net; "lan" diz ao app Android o IP do Wi-Fi.
  const ipLan = ipDaRedeLocal();
  const extraAndroid = tls.impressao ? `&tls=${tls.porta}&fp=${tls.impressao}${ipLan ? `&lan=${ipLan}` : ''}` : '';
  const link = base ? `${base}/?parear=${valor}${extraAndroid}` : null;
  const qr = link
    ? await QRCode.toString(link, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#0b1120', light: '#ffffff' } })
    : '';
  const aviso = config().acesso === 'tailscale' && estadoTailscale.ok === false
    ? `<div class="aviso"><strong>O celular ainda não consegue entrar pelo Tailscale.</strong><br>${escapar(estadoTailscale.mensagem)}${estadoTailscale.link ? `<br><a href="${escapar(estadoTailscale.link)}" target="_blank" rel="noopener">${escapar(estadoTailscale.link)}</a>` : ''}</div>`
    : '';
  const avisoErros = descartes > 0
    ? `<div class="aviso"><strong>Alguém errou o código ${10 * descartes} vezes.</strong><br>Por segurança, ele foi trocado. Se não era você, confira a lista de aparelhos abaixo.</div>`
    : '';
  const linhas = listarDispositivos().map((d) => `
    <li><div><strong>${escapar(d.nome)}</strong><br><small>Pareado em ${dataCurta(d.criadoEm)} · último uso ${dataCurta(d.ultimoUso)}</small></div>
    <button data-id="${escapar(d.id)}">Remover</button></li>`).join('');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; img-src data:; form-action 'self'");
  res.type('html').send(`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Glimpad — parear</title>
<style>
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b1120;color:#e2e8f0;font-family:system-ui,sans-serif}
main{width:min(720px,94vw);padding:32px 0}
.topo{display:grid;grid-template-columns:auto 1fr;gap:36px;align-items:center}
.qr{width:240px;height:240px;background:#fff;border-radius:20px;padding:14px;box-sizing:border-box}
.qr svg{width:100%;height:100%;display:block}
.semqr{width:240px;height:240px;border:1px dashed #334155;border-radius:20px;display:grid;place-items:center;text-align:center;color:#94a3b8;font-size:14px;padding:20px;box-sizing:border-box}
.cod{font-size:64px;font-weight:700;letter-spacing:10px;margin:4px 0 8px;font-variant-numeric:tabular-nums}
.sub{color:#94a3b8;margin:0;line-height:1.5}
.link{font-family:ui-monospace,monospace;font-size:13px;color:#a5b4fc;word-break:break-all;margin-top:12px}
a{color:#a5b4fc}
ol{color:#94a3b8;padding-left:20px;margin:16px 0 0;line-height:1.7;font-size:14px}
ul{list-style:none;padding:0;margin:12px 0 0}
li{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 14px;border:1px solid #1e293b;border-radius:12px;margin-bottom:8px;background:#0f172a}
small{color:#94a3b8}
button{background:#7f1d1d;color:#fecaca;border:0;border-radius:8px;padding:8px 12px;font:inherit;cursor:pointer}
button:hover{background:#991b1b}
h2{font-size:15px;color:#94a3b8;font-weight:500;margin:40px 0 0}
.aviso{background:#451a03;border:1px solid #92400e;color:#fde68a;border-radius:14px;padding:14px 16px;margin-bottom:28px;line-height:1.5;font-size:14px}
.aviso a{color:#fcd34d;word-break:break-all}
.ok{position:fixed;inset:0;display:none;place-items:center;background:#0b1120ee;font-size:28px;font-weight:700}
@media (max-width:620px){.topo{grid-template-columns:1fr;justify-items:center;text-align:center}}
</style>
<main>
${aviso}${avisoErros}
<div class="topo">
  ${qr ? `<div class="qr" role="img" aria-label="QR code para parear">${qr}</div>` : `<div class="semqr">Não descobri o endereço do PC para o celular. Defina em <a href="/admin">Administração</a> &gt; Conexão.</div>`}
  <div>
    <p class="sub">Aponte a câmera do celular para o QR code<br>ou digite o código no app:</p>
    <p class="cod">${valor}</p>
    <p class="sub">Vale uma vez, por mais <span id="resta">5:00</span>. <a href="/parear?novo=1">Gerar outro</a> · <a href="/admin">Administração</a></p>
    ${link ? `<p class="link">${escapar(base)}</p>` : ''}
    ${tls.impressao ? `<p class="sub" style="font-size:13px;margin-top:8px">App Android: conexão criptografada na porta ${tls.porta}, certificado <span data-impressao="${tls.impressao}">${tls.impressao.slice(0, 8)}…</span></p>` : ''}
  </div>
</div>
<ol>
  <li style="display:list-item;border:0;background:none;padding:0;margin:0">Escaneie o QR code: o painel abre no navegador e pareia sozinho.</li>
  <li style="display:list-item;border:0;background:none;padding:0;margin:0">No iPhone, toque em Compartilhar &gt; Adicionar à Tela de Início para virar app.</li>
</ol>
<h2>Aparelhos pareados</h2>
<ul>${linhas || '<li><small>Nenhum aparelho pareado ainda.</small></li>'}</ul>
</main>
<div class="ok" id="ok">✓ Celular pareado</div>
<script>
const expira = ${expiraEm};
const versao = ${JSON.stringify(versaoPareamento())};
const el = document.getElementById('resta');
setInterval(() => {
  const s = Math.max(0, Math.round((expira - Date.now()) / 1000));
  el.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  if (s === 0) location.reload();
}, 1000);
// Quando alguém pareia pelo QR, a página mostra e troca o código.
setInterval(async () => {
  try {
    const r = await fetch('/parear/estado', { cache: 'no-store' });
    const { versao: nova, dispositivos } = await r.json();
    if (nova === versao) return;
    if (dispositivos > ${listarDispositivos().length}) { document.getElementById('ok').style.display = 'grid'; setTimeout(() => location.reload(), 1600); }
    else location.reload();
  } catch {}
}, 2000);
document.querySelectorAll('button[data-id]').forEach((b) => b.addEventListener('click', async () => {
  if (!confirm('Remover este aparelho? Ele vai precisar parear de novo.')) return;
  await fetch('/api/dispositivos/remover', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: b.dataset.id }) });
  location.reload();
}));
</script></html>`);
});

app.get('/parear/estado', (req, res) => {
  if (!ehLocal(req)) return res.status(403).end();
  paginaAberta(); // a página aberta pergunta a cada 2 segundos
  res.setHeader('Cache-Control', 'no-store');
  res.json({ versao: versaoPareamento(), dispositivos: listarDispositivos().length });
});

app.post('/api/dispositivos/remover', (req, res) => {
  if (!ehLocal(req) || !mesmaOrigem(req) || !req.is('application/json')) return res.status(403).json({ erro: 'Só no próprio PC.' });
  const id = String(req.body?.id ?? '');
  if (!removerDispositivo(id)) return res.status(404).json({ erro: 'Aparelho não encontrado.' });
  for (const ws of wss.clients) if (ws.dispositivo === id) ws.close(4001, 'removido');
  log('[pareamento] um aparelho foi removido');
  res.json({ ok: true });
});

// ---- Painel de administração (só no próprio PC) ----------------------------
const soNoPC = (req, res, next) => {
  if (!ehLocal(req) || !mesmaOrigem(req)) return res.status(403).json({ erro: 'O painel de administração só abre no próprio PC.' });
  if (req.method !== 'GET' && !req.is('application/json')) return res.status(415).json({ erro: 'Formato inválido.' });
  res.setHeader('Cache-Control', 'no-store');
  next();
};

app.get('/api/admin/config', soNoPC, (req, res) => {
  res.json({ config: configEditavel(), dispositivos: listarDispositivos().length, tailscale: config().acesso === 'tailscale' ? estadoTailscale : null });
});

app.post('/api/admin/config', soNoPC, (req, res) => {
  const { erros, config: novo } = validarConfig(req.body?.config);
  if (erros) return res.status(400).json({ erros });
  try {
    const { precisaReiniciar } = salvarConfig(novo);
    log('[admin] configuração salva');
    res.json({ ok: true, precisaReiniciar });
  } catch (erro) {
    res.status(500).json({ erros: [`Não consegui gravar o config.json: ${erro.message}`] });
  }
});

// Reinicia o servidor: fecha tudo, abre uma cópia nova e sai.
let reiniciando = false;
app.post('/api/admin/reiniciar', soNoPC, (req, res) => {
  if (reiniciando) return res.json({ ok: true });
  reiniciando = true;
  // Porta em que a cópia nova vai escutar (a do config, ou a da variável PORT).
  res.json({ ok: true, porta: Number(process.env.PORT) || config().porta || 3000 });
  log('[admin] reiniciando o servidor…');
  setTimeout(reiniciar, 300);
});

function reiniciar() {
  pararHelperMidia();
  for (const ws of wss.clients) ws.close(1012, 'reiniciando');
  servidor.closeAllConnections?.();
  let feito = false;
  const continuar = () => {
    if (feito) return;
    feito = true;
    // No terminal, a cópia nova continua escrevendo nele; escondido, vai para o log.
    let stdio = 'inherit';
    if (!process.stdout.isTTY) {
      try {
        const pastaDados = path.join(pastaRaiz, 'server', 'data');
        mkdirSync(pastaDados, { recursive: true });
        const arquivo = openSync(path.join(pastaDados, 'log.txt'), 'a');
        stdio = ['ignore', arquivo, arquivo];
      } catch {
        stdio = 'ignore'; // sem log, mas o servidor volta mesmo assim
      }
    }
    const filho = spawn(process.execPath, process.argv.slice(1), {
      cwd: process.cwd(), env: process.env, detached: !process.stdout.isTTY, stdio, windowsHide: true,
    });
    filho.unref();
    process.exit(0);
  };
  servidor.close(continuar);
  setTimeout(continuar, 2500); // se alguma conexão segurar, segue assim mesmo
}

app.post('/api/parear', (req, res) => {
  if (!mesmaOrigem(req)) return res.status(403).json({ erro: 'Origem não permitida.' });
  if (!podeTentar(ipDe(req))) return res.status(429).json({ erro: 'Muitas tentativas. Espere um minuto.' });
  const { token, erro } = parear(req.body?.codigo, req.body?.nome);
  if (erro === 'fechado') return res.status(403).json({ erro: 'Abra a página Parear celular no PC e tente de novo.' });
  if (!token) return res.status(401).json({ erro: 'Código errado ou vencido.' });
  log('[pareamento] novo aparelho pareado');
  logDetalhe(`[pareamento] nome: ${req.body?.nome || 'Celular'}`);
  res.json({ token });
});

// O app usa isto para saber se precisa parear de novo.
app.post('/api/verificar', (req, res) => {
  if (!mesmaOrigem(req)) return res.status(403).json({ erro: 'Origem não permitida.' });
  if (!podeTentar(ipDe(req))) return res.status(429).json({ erro: 'Muitas tentativas.' });
  res.json({ valido: Boolean(autenticar(req.body?.token)) });
});

// ---- App (PWA compilado) --------------------------------------------------
const pastaApp = path.join(pastaRaiz, 'app', 'dist');
if (existsSync(pastaApp)) {
  app.use(express.static(pastaApp, { index: false, maxAge: '1h', setHeaders(res, arquivo) {
    if (arquivo.endsWith('sw.js') || arquivo.endsWith('.webmanifest')) res.setHeader('Cache-Control', 'no-cache');
  } }));
  app.get('*', (req, res) => res.sendFile(path.join(pastaApp, 'index.html'), { headers: { 'Cache-Control': 'no-cache' } }));
} else {
  app.get('/', (req, res) => res.send('App ainda não compilado. Rode "npm run build" na pasta do projeto.'));
}

// ---- WebSocket ------------------------------------------------------------
// O token NÃO vai na URL (URLs aparecem em logs e históricos). O app abre a
// conexão e manda {tipo:'auth', token} como primeira mensagem; sem isso em
// 5 segundos, a conexão é fechada.
const servidor = http.createServer(app);
const wss = new WebSocketServer({ noServer: true, maxPayload: 16 * 1024 });

function aoPedirUpgrade(req, socket, head) {
  const url = new URL(req.url, 'http://x');
  if (url.pathname !== '/ws' || !mesmaOrigem(req)) {
    socket.write('HTTP/1.1 403 Forbidden\r\n\r\n');
    return socket.destroy();
  }
  wss.handleUpgrade(req, socket, head, (ws) => wss.emit('connection', ws, req));
}
servidor.on('upgrade', aoPedirUpgrade);

const enviar = (ws, msg) => { if (ws.readyState === 1) ws.send(JSON.stringify(msg)); };
const paraTodos = (msg) => {
  const s = JSON.stringify(msg);
  for (const ws of wss.clients) if (ws.readyState === 1 && ws.dispositivo) ws.send(s);
};
const autenticados = () => [...wss.clients].filter((ws) => ws.dispositivo).length;

async function boasVindas(ws) {
  enviar(ws, { tipo: 'autenticado' });
  enviar(ws, { tipo: 'config', config: configPublica() });
  const { midia, audio } = estadoAtual();
  enviar(ws, { tipo: 'midia', midia, capaMudou: true });
  enviar(ws, { tipo: 'audio', audio });
  enviar(ws, { tipo: 'pc', pc: await fotoDoPC() });
}

wss.on('connection', (ws, req) => {
  ws.vivo = true;
  ws.dispositivo = null;
  ws.on('pong', () => { ws.vivo = true; });
  const prazo = setTimeout(() => { if (!ws.dispositivo) ws.close(4000, 'sem autenticação'); }, 5_000);

  ws.on('message', (dados) => {
    let msg;
    try { msg = JSON.parse(String(dados)); } catch { return; }

    if (!ws.dispositivo) {
      // O token tem 256 bits: adivinhar é inviável, então não precisa de limite aqui.
      if (msg?.tipo !== 'auth') return ws.close(4001, 'token inválido');
      const id = autenticar(msg.token);
      if (!id) return ws.close(4001, 'token inválido');
      ws.dispositivo = id;
      clearTimeout(prazo);
      boasVindas(ws);
      return;
    }

    switch (msg?.tipo) {
      case 'acao': executarAcao(String(msg.acao)); break;
      case 'midia': comandoMidia(String(msg.comando), msg.valor); break;
      case 'atalho': abrirAtalho(String(msg.id)); break;
    }
  });
  ws.on('close', () => clearTimeout(prazo));
});

// Mantém só conexões vivas (o iPhone some sem avisar quando a tela apaga).
setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.vivo) { ws.terminate(); continue; }
    ws.vivo = false;
    ws.ping();
  }
}, 15_000);

setInterval(async () => {
  if (autenticados() === 0) return;
  paraTodos({ tipo: 'pc', pc: await fotoDoPC() });
}, 1_500);

aoMudarMidia((msg) => {
  // A capa só vai junto quando mudou, para não pesar a rede.
  if (msg.tipo === 'midia' && !msg.capaMudou) {
    const { capa, ...semCapa } = msg.midia;
    return paraTodos({ tipo: 'midia', midia: semCapa, capaMudou: false });
  }
  paraTodos(msg);
});

aoMudarConfig(() => paraTodos({ tipo: 'config', config: configPublica() }));

// ---- Início ----------------------------------------------------------------
await iniciarColeta(() => config().temperatura.libreHardwareMonitorUrl);
iniciarHelperMidia();

const porta = Number(process.env.PORT) || config().porta || 3000;
const soTailscale = config().acesso === 'tailscale';
const endereco = soTailscale ? '127.0.0.1' : '0.0.0.0';
servidor.listen(porta, endereco, () => {
  log(`\nGlimpad rodando na porta ${porta} (${soTailscale ? 'só pelo Tailscale' : 'rede local'})`);
  if (soTailscale) {
    garantirTailscaleServe(porta).then((e) => {
      if (e.ok) log(`[tailscale] celular acessa por: ${e.endereco ?? 'https://<nome-do-pc>.ts.net'}`);
      else log(`[tailscale] PROBLEMA: ${e.mensagem}${e.link ? `\n            ${e.link}` : ''}`);
    });
  }
  log(`Para parear o celular, abra no PC: http://localhost:${porta}/parear`);
  // Nos dois modos: a porta criptografada da rede local só atende o app Android (certificado fixado + pareamento).
  iniciarHttpsLocal(porta + 1);
  log(`Para editar atalhos e opções:      http://localhost:${porta}/admin\n`);
});

// HTTPS na rede local, na porta seguinte, para o app Android (que confia só neste certificado).
async function iniciarHttpsLocal(portaTls) {
  try {
    const { key, cert } = await certificadoDoPC();
    const seguro = https.createServer({ key, cert }, app);
    seguro.on('upgrade', aoPedirUpgrade);
    seguro.on('error', (e) => log(`[https] não consegui abrir a porta ${portaTls}: ${e.message}`));
    seguro.listen(portaTls, '0.0.0.0', () => {
      tls.porta = portaTls;
      tls.impressao = impressaoDoCertificado(cert);
      log(`[https] app Android: conexão criptografada na porta ${portaTls}`);
    });
  } catch (e) {
    log(`[https] não consegui preparar o certificado: ${e.message}`);
  }
}
