// Mantém o helper PowerShell rodando e repassa o estado do player e do volume.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import readline from 'node:readline';
import { buscarCapaHD } from './capas.js';
import { config } from './config.js';

const script = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'helpers', 'midia.ps1');

let processo = null;
let estadoMidia = { ativo: false };
let capaAtual = null;
let estadoAudio = { volume: null, mudo: false };
let faixaAtual = '';
let capaHD = null;
const ouvintes = new Set();

const avisar = (msg) => { for (const fn of ouvintes) fn(msg); };

export function aoMudarMidia(fn) {
  ouvintes.add(fn);
}

export function estadoAtual() {
  return { midia: { ...estadoMidia, capa: capaAtual }, audio: estadoAudio };
}

let encerrando = false;

/** Para o ajudante de vez (usado ao reiniciar o servidor). */
export function pararHelperMidia() {
  encerrando = true;
  try { processo?.stdin.end(); processo?.kill(); } catch { /* já parou */ }
}

export function iniciarHelperMidia() {
  if (process.platform !== 'win32') {
    console.warn('[midia] Fora do Windows: player e volume desativados.');
    return;
  }
  processo = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', script], {
    windowsHide: true,
    stdio: ['pipe', 'pipe', 'pipe'],
  });
  readline.createInterface({ input: processo.stdout }).on('line', (linha) => {
    let msg;
    try { msg = JSON.parse(linha); } catch { return; }
    if (msg.tipo === 'midia') {
      if ('capa' in msg) {
        capaAtual = msg.capa ?? null;
        if (config().logDetalhado) {
          console.log(capaAtual ? `[midia] capa recebida (${Math.round(capaAtual.length / 1024)} KB) — ${msg.titulo}` : `[midia] faixa sem capa — ${msg.titulo ?? ''}`);
        }
      }
      if (!msg.ativo) capaAtual = null;
      const { capa, tipo, ...resto } = msg;
      // Música nova: procura a capa em alta resolução (uma vez por faixa).
      const faixa = msg.ativo ? `${msg.titulo}|${msg.artista}` : '';
      if (faixa !== faixaAtual) {
        faixaAtual = faixa;
        capaHD = null;
        if (faixa && config().capaEmAltaResolucao) {
          buscarCapaHD(msg.titulo, msg.artista).then((url) => {
            if (faixaAtual !== faixa || !url) return;
            capaHD = url;
            estadoMidia = { ...estadoMidia, capaHD };
            if (config().logDetalhado) console.log(`[midia] capa em alta resolução encontrada — ${msg.titulo}`);
            avisar({ tipo: 'midia', midia: { ...estadoMidia, capa: capaAtual }, capaMudou: false });
          });
        }
      }
      estadoMidia = { ...resto, capaHD };
      avisar({ tipo: 'midia', midia: { ...estadoMidia, capa: capaAtual }, capaMudou: 'capa' in msg || !msg.ativo });
    } else if (msg.tipo === 'audio') {
      estadoAudio = { volume: msg.volume, mudo: msg.mudo };
      avisar({ tipo: 'audio', audio: estadoAudio });
    } else if (msg.tipo === 'erro') {
      console.warn('[midia] erro no helper ->', msg.mensagem);
    } else if (msg.tipo === 'pronto') {
      console.log('[midia] helper do player e do volume iniciado');
    }
  });
  processo.stderr.on('data', (d) => console.warn('[midia]', String(d).trim()));
  processo.on('exit', (codigo) => {
    if (encerrando) return;
    console.warn(`[midia] helper parou (código ${codigo}); reiniciando em 3 s`);
    processo = null;
    setTimeout(iniciarHelperMidia, 3000);
  });
}

const COMANDOS = new Set(['tocar-pausar', 'proxima', 'anterior', 'aleatorio', 'repetir', 'mudo']);

export function comandoMidia(cmd, valor) {
  if (!processo) return;
  if (cmd === 'volume') {
    const v = Math.max(0, Math.min(100, Number(valor)));
    if (Number.isFinite(v)) processo.stdin.write(`volume ${(v / 100).toFixed(2)}\n`);
    return;
  }
  if (COMANDOS.has(cmd)) processo.stdin.write(`${cmd}\n`);
}
