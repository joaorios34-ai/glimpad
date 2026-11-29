// Lê o config.json da raiz do projeto e recarrega quando o arquivo muda.
import { readFileSync, writeFileSync, renameSync, watchFile, existsSync, copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import os from 'node:os';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const caminhoConfig = path.join(raiz, 'config.json');
export const pastaRaiz = raiz;

const padrao = {
  porta: 3000,
  // "rede-local": o celular acessa pelo IP do PC no Wi-Fi.
  // "tailscale": o servidor só escuta no próprio PC; o acesso é pelo
  //   "tailscale serve" (HTTPS). Ninguém no Wi-Fi consegue falar com ele direto.
  acesso: 'rede-local',
  // Envia nome da música e artista para a busca do iTunes, atrás da capa grande.
  capaEmAltaResolucao: false,
  // Mostra nomes de músicas e aparelhos no terminal (útil para achar problemas).
  logDetalhado: false,
  nomeDoPC: '',
  // Endereço que o celular usa (aparece no QR code). Vazio = descobre sozinho.
  enderecoDoCelular: '',
  atalhos: [],
  modoNoturno: { ativo: true, inicio: '23:00', fim: '07:00' },
  protecaoDeTela: { moverPixels: true, escurecerAposMinutos: 5 },
  // Mantém o painel sempre deitado, mesmo com a rotação do celular travada em retrato.
  // lado: para que lado você deita o celular ("esquerda" ou "direita").
  orientacao: { travarHorizontal: true, lado: 'esquerda' },
  temperatura: { libreHardwareMonitorUrl: 'http://localhost:8085/data.json' },
};

// Primeira vez (ou config apagado): cria o config.json a partir do exemplo.
const caminhoExemplo = path.join(raiz, 'config.exemplo.json');
if (!existsSync(caminhoConfig) && existsSync(caminhoExemplo)) {
  copyFileSync(caminhoExemplo, caminhoConfig);
  console.log('[config] config.json criado a partir do config.exemplo.json');
}

let atual = null;
atual = carregar();
const ouvintes = new Set();

function carregar() {
  try {
    const lido = JSON.parse(readFileSync(caminhoConfig, 'utf8'));
    const cfg = { ...padrao, ...lido };
    cfg.modoNoturno = { ...padrao.modoNoturno, ...lido.modoNoturno };
    cfg.protecaoDeTela = { ...padrao.protecaoDeTela, ...lido.protecaoDeTela };
    cfg.orientacao = { ...padrao.orientacao, ...lido.orientacao };
    cfg.temperatura = { ...padrao.temperatura, ...lido.temperatura };
    cfg.nomeDoPC = cfg.nomeDoPC || os.hostname();
    cfg.atalhos = (cfg.atalhos || []).filter((a) => a && a.id && a.alvo);
    return cfg;
  } catch (erro) {
    console.error('[config] Não consegui ler o config.json:', erro.message);
    return atual ?? { ...padrao, nomeDoPC: os.hostname() };
  }
}

watchFile(caminhoConfig, { interval: 1500 }, () => {
  atual = carregar();
  console.log('[config] config.json recarregado');
  for (const fn of ouvintes) fn(atual);
});

export function config() {
  return atual;
}

export function aoMudarConfig(fn) {
  ouvintes.add(fn);
}

// Só o que o celular precisa ver (sem caminhos de arquivos do PC).
export function configPublica() {
  const c = atual;
  return {
    nomeDoPC: c.nomeDoPC,
    atalhos: c.atalhos.map((a) => ({
      id: a.id,
      nome: a.nome,
      tipo: a.tipo,
      icone: a.icone,
      cor: a.cor,
      noInicio: !!a.noInicio,
      abrirNo: a.abrirNo === 'celular' ? 'celular' : 'pc',
      // O endereço de sites é mostrado na tela e usado quando abre no celular.
      endereco: a.tipo === 'site' ? a.alvo : undefined,
    })),
    modoNoturno: c.modoNoturno,
    protecaoDeTela: c.protecaoDeTela,
    orientacao: c.orientacao,
  };
}

// ---- Painel de administração ------------------------------------------------
// Devolve o config como está no arquivo (com os padrões preenchidos), para editar.
export function configEditavel() {
  let lido = {};
  try { lido = JSON.parse(readFileSync(caminhoConfig, 'utf8')); } catch { /* usa padrões */ }
  return {
    ...padrao,
    ...lido,
    modoNoturno: { ...padrao.modoNoturno, ...lido.modoNoturno },
    protecaoDeTela: { ...padrao.protecaoDeTela, ...lido.protecaoDeTela },
    orientacao: { ...padrao.orientacao, ...lido.orientacao },
    temperatura: { ...padrao.temperatura, ...lido.temperatura },
    atalhos: lido.atalhos ?? [],
  };
}

const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const COR = /^#[0-9a-fA-F]{6}$/;
const texto = (v, max) => String(v ?? '').trim().slice(0, max);

/** Confere o que veio do painel. Devolve { erros } ou { config } pronto para salvar. */
export function validarConfig(e) {
  const erros = [];
  if (!e || typeof e !== 'object') return { erros: ['Configuração inválida.'] };

  const porta = Number(e.porta);
  if (!Number.isInteger(porta) || porta < 1024 || porta > 65535) erros.push('A porta precisa ser um número entre 1024 e 65535.');
  if (!['rede-local', 'tailscale'].includes(e.acesso)) erros.push('Modo de acesso inválido.');

  const ids = new Set();
  const atalhos = (Array.isArray(e.atalhos) ? e.atalhos : []).slice(0, 60).map((a, i) => {
    const nome = texto(a?.nome, 30);
    const n = nome || `Atalho ${i + 1}`;
    let id = texto(a?.id, 40).toLowerCase().replace(/[^a-z0-9-]/g, '');
    if (!id) id = n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `atalho-${i + 1}`;
    while (ids.has(id)) id += '-2';
    ids.add(id);
    const tipo = a?.tipo === 'site' ? 'site' : 'app';
    const alvo = texto(a?.alvo, 500);
    if (!nome) erros.push(`O atalho ${i + 1} está sem nome.`);
    if (!alvo) erros.push(`"${n}" está sem ${tipo === 'site' ? 'endereço' : 'programa'}.`);
    if (tipo === 'site' && alvo && !/^https?:\/\//i.test(alvo)) erros.push(`O endereço de "${n}" precisa começar com http:// ou https://.`);
    if (a?.cor && !COR.test(a.cor)) erros.push(`A cor de "${n}" é inválida.`);
    const atalho = { id, nome, tipo, alvo, icone: texto(a?.icone, 30) || 'box', cor: COR.test(a?.cor) ? a.cor : '#334155', noInicio: Boolean(a?.noInicio) };
    if (tipo === 'site' && a?.abrirNo === 'celular') atalho.abrirNo = 'celular';
    return atalho;
  });
  if (atalhos.filter((a) => a.noInicio).length > 6) erros.push('Na tela Início cabem no máximo 6 atalhos.');

  const mn = e.modoNoturno ?? {};
  if (!HORA.test(mn.inicio ?? '') || !HORA.test(mn.fim ?? '')) erros.push('Os horários do modo noturno precisam estar no formato 23:00.');
  const minutos = Number(e.protecaoDeTela?.escurecerAposMinutos);
  if (!Number.isFinite(minutos) || minutos < 0 || minutos > 240) erros.push('O tempo para escurecer precisa ficar entre 0 e 240 minutos.');
  const urlTemp = texto(e.temperatura?.libreHardwareMonitorUrl, 200);
  if (urlTemp && !/^https?:\/\//i.test(urlTemp)) erros.push('O endereço do LibreHardwareMonitor precisa começar com http://.');
  const enderecoCel = texto(e.enderecoDoCelular, 200);
  if (enderecoCel && !/^https?:\/\/[^\s/]+/i.test(enderecoCel)) erros.push('O endereço do celular precisa começar com http:// ou https://.');

  if (erros.length) return { erros };

  // Mantém chaves que o painel não conhece (por exemplo, opções futuras ou feitas à mão).
  let original = {};
  try { original = JSON.parse(readFileSync(caminhoConfig, 'utf8')); } catch { /* novo */ }
  return {
    config: {
      ...original,
      porta,
      acesso: e.acesso,
      capaEmAltaResolucao: Boolean(e.capaEmAltaResolucao),
      logDetalhado: Boolean(e.logDetalhado),
      nomeDoPC: texto(e.nomeDoPC, 40),
      enderecoDoCelular: enderecoCel,
      atalhos,
      modoNoturno: { ativo: Boolean(mn.ativo), inicio: mn.inicio, fim: mn.fim },
      protecaoDeTela: { moverPixels: Boolean(e.protecaoDeTela?.moverPixels), escurecerAposMinutos: Math.round(minutos) },
      orientacao: { travarHorizontal: e.orientacao?.travarHorizontal !== false, lado: e.orientacao?.lado === 'direita' ? 'direita' : 'esquerda' },
      temperatura: { libreHardwareMonitorUrl: urlTemp || padrao.temperatura.libreHardwareMonitorUrl },
    },
  };
}

/** Salva com segurança: guarda uma cópia do anterior e grava num arquivo temporário antes. */
export function salvarConfig(novo) {
  if (existsSync(caminhoConfig)) copyFileSync(caminhoConfig, caminhoConfig + '.bak');
  const temporario = caminhoConfig + '.tmp';
  writeFileSync(temporario, JSON.stringify(novo, null, 2) + '\n');
  renameSync(temporario, caminhoConfig);
  const anterior = atual;
  atual = carregar();
  for (const fn of ouvintes) fn(atual);
  return { precisaReiniciar: anterior.porta !== atual.porta || anterior.acesso !== atual.acesso };
}
