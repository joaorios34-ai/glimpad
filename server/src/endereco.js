// Descobre o endereço que o CELULAR usa para chegar no painel (para o QR code).
import os from 'node:os';
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { config } from './config.js';

const caminhosTailscale = [
  'tailscale',
  'C:\\Program Files\\Tailscale\\tailscale.exe',
  'C:\\Program Files (x86)\\Tailscale\\tailscale.exe',
];

let nomeTailscale = null;
let consultadoEm = 0;

function perguntarTailscale(caminho) {
  return new Promise((resolve) => {
    execFile(caminho, ['status', '--json'], { timeout: 4000, windowsHide: true }, (erro, saida) => {
      if (erro) return resolve(null);
      try {
        const nome = JSON.parse(saida)?.Self?.DNSName;
        resolve(nome ? nome.replace(/\.$/, '') : null);
      } catch {
        resolve(null);
      }
    });
  });
}

async function lerNomeTailscale() {
  if (Date.now() - consultadoEm < 60_000) return nomeTailscale;
  consultadoEm = Date.now();
  for (const c of caminhosTailscale) {
    if (c.includes('\\') && !existsSync(c)) continue;
    const nome = await perguntarTailscale(c);
    if (nome) return (nomeTailscale = nome);
  }
  return (nomeTailscale = null);
}

/** IPv4 da rede local (Wi-Fi ou cabo), sem o do Tailscale (100.64.0.0/10). */
export function ipDaRedeLocal() {
  const candidatos = [];
  for (const [nome, lista] of Object.entries(os.networkInterfaces())) {
    for (const i of lista ?? []) {
      if (i.family !== 'IPv4' || i.internal) continue;
      const [a, b] = i.address.split('.').map(Number);
      if (a === 100 && b >= 64 && b <= 127) continue;
      if (/vEthernet|VirtualBox|VMware|WSL|Hyper-V/i.test(nome)) continue;
      const privado = a === 10 || (a === 192 && b === 168) || (a === 172 && b >= 16 && b <= 31);
      candidatos.push({ ip: i.address, nota: (privado ? 2 : 0) + (a === 192 ? 1 : 0) });
    }
  }
  candidatos.sort((x, y) => y.nota - x.nota);
  return candidatos[0]?.ip ?? null;
}

/** Endereço base, ex.: https://meu-pc.tailnet.ts.net ou http://192.168.0.15:3000 */
export async function enderecoParaCelular() {
  const c = config();
  if (c.enderecoDoCelular) return c.enderecoDoCelular.replace(/\/$/, '');
  if (c.acesso === 'tailscale') {
    if (estadoTailscale.endereco) return estadoTailscale.endereco;
    const nome = await lerNomeTailscale();
    return nome ? `https://${nome}` : null;
  }
  const ip = ipDaRedeLocal();
  return ip ? `http://${ip}:${c.porta}` : null;
}

// ---- tailscale serve automático ---------------------------------------------
// No modo "tailscale", o servidor só escuta no próprio PC; o celular chega pelo
// "tailscale serve" (HTTPS). Aqui ele é configurado sozinho ao iniciar.
export const estadoTailscale = { ok: null, mensagem: '', link: null, endereco: null };

function rodarTailscale(args, timeout = 20_000) {
  return new Promise(async (resolve) => {
    for (const c of caminhosTailscale) {
      if (c.includes('\\') && !existsSync(c)) continue;
      const r = await new Promise((res) => {
        execFile(c, args, { timeout, windowsHide: true }, (erro, saida, erroTexto) => {
          if (erro?.code === 'ENOENT') return res(null);
          res({ erro, texto: `${saida ?? ''}${erroTexto ?? ''}`.trim() });
        });
      });
      if (r) return resolve(r);
    }
    resolve({ erro: new Error('nao-instalado'), texto: '' });
  });
}

export async function garantirTailscaleServe(porta) {
  const status = await rodarTailscale(['serve', 'status', '--json'], 8000);
  if (status.erro?.message === 'nao-instalado') {
    Object.assign(estadoTailscale, { ok: false, mensagem: 'Tailscale não encontrado neste PC. Instale e entre na sua conta.', link: 'https://tailscale.com/download' });
    return estadoTailscale;
  }
  try {
    const web = JSON.parse(status.texto || '{}').Web ?? {};
    for (const [host, cfg] of Object.entries(web)) {
      for (const h of Object.values(cfg?.Handlers ?? {})) {
        if (String(h?.Proxy ?? '').match(new RegExp(`:${porta}/?$`))) {
          Object.assign(estadoTailscale, { ok: true, mensagem: '', link: null, endereco: `https://${host.replace(/:443$/, '')}` });
          return estadoTailscale;
        }
      }
    }
  } catch { /* segue e tenta configurar */ }

  const r = await rodarTailscale(['serve', '--bg', String(porta)]);
  const link = r.texto.match(/https:\/\/login\.tailscale\.com\/\S+/)?.[0] ?? null;
  if (!r.erro && !link) {
    const host = r.texto.match(/https:\/\/[^\s/]+\.ts\.net/)?.[0] ?? null;
    Object.assign(estadoTailscale, { ok: true, mensagem: '', link: null, endereco: host });
  } else if (link) {
    Object.assign(estadoTailscale, {
      ok: false,
      mensagem: 'O HTTPS do Tailscale ainda não está ligado na sua conta. Abra o link, ative e reinicie o painel.',
      link,
    });
  } else {
    const resumo = r.texto.split('\n').slice(0, 3).join(' ').slice(0, 300) || r.erro?.message || 'erro desconhecido';
    Object.assign(estadoTailscale, { ok: false, mensagem: `Não consegui ligar o "tailscale serve": ${resumo}`, link: null });
  }
  return estadoTailscale;
}
