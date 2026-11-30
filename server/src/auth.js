// Pareamento: o PC mostra um código de 6 dígitos (vale 5 minutos e uma vez só);
// o celular digita e recebe um token que fica salvo só nele. No PC fica apenas
// o hash do token, então nem quem abrir o arquivo consegue usar o token.
import { randomBytes, randomInt, createHash, timingSafeEqual } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { pastaRaiz } from './config.js';

const pastaDados = path.join(pastaRaiz, 'server', 'data');
const arquivoDispositivos = path.join(pastaDados, 'dispositivos.json');
export const VALIDADE_CODIGO_MS = 5 * 60_000;
// O pareamento só vale enquanto a página /parear está aberta no PC (ela avisa a cada 2 segundos).
const JANELA_MS = 5 * 60_000;
// Erros de qualquer aparelho somados: no décimo, o código é descartado.
export const MAX_ERROS_POR_CODIGO = 10;

let dispositivos = lerDispositivos();
let paginaVistaEm = 0; // última vez que a página /parear foi aberta ou avisou que segue aberta
let errosNoCodigo = 0;
let codigo = novoCodigo();
const tentativas = new Map(); // ip -> { quantidade, desde }
let codigosDescartados = 0; // para a página do PC avisar que houve tentativas erradas

function lerDispositivos() {
  try {
    const lista = JSON.parse(readFileSync(arquivoDispositivos, 'utf8'));
    // Versões antigas não tinham id.
    return lista.map((d) => ({ id: d.id ?? randomBytes(6).toString('hex'), ...d }));
  } catch {
    return [];
  }
}

function salvar() {
  mkdirSync(pastaDados, { recursive: true });
  writeFileSync(arquivoDispositivos, JSON.stringify(dispositivos, null, 2));
}

function novoCodigo() {
  errosNoCodigo = 0;
  return { valor: String(randomInt(0, 1_000_000)).padStart(6, '0'), expiraEm: Date.now() + VALIDADE_CODIGO_MS };
}

const hash = (token) => createHash('sha256').update(token).digest('hex');

/** Código atual (gera outro se o anterior venceu). */
export function codigoAtual() {
  if (Date.now() > codigo.expiraEm) codigo = novoCodigo();
  return codigo;
}

export function gerarNovoCodigo() {
  codigo = novoCodigo();
  return codigo;
}

/** A página /parear está aberta no PC: libera o pareamento por mais alguns minutos. */
export function paginaAberta() {
  paginaVistaEm = Date.now();
}

/** Quantos códigos foram descartados por erros desde a última vez que a página perguntou. */
export function descartesPorErro() {
  const n = codigosDescartados;
  codigosDescartados = 0;
  return n;
}

export function podeTentar(ip) {
  const agora = Date.now();
  const t = tentativas.get(ip);
  if (!t || agora - t.desde > 60_000) {
    tentativas.set(ip, { quantidade: 1, desde: agora });
    return true;
  }
  t.quantidade += 1;
  return t.quantidade <= 5;
}

/** Devolve { token } ou { erro: 'fechado' | 'errado' }. */
export function parear(codigoDigitado, nome) {
  if (Date.now() - paginaVistaEm > JANELA_MS) return { erro: 'fechado' };
  const atual = codigoAtual();
  const a = Buffer.from(String(codigoDigitado ?? '').padEnd(6, ' ').slice(0, 6));
  const b = Buffer.from(atual.valor);
  if (!timingSafeEqual(a, b)) {
    errosNoCodigo += 1;
    if (errosNoCodigo >= MAX_ERROS_POR_CODIGO) {
      codigo = novoCodigo();
      codigosDescartados += 1;
    }
    return { erro: 'errado' };
  }
  const token = randomBytes(32).toString('hex');
  dispositivos.push({
    id: randomBytes(6).toString('hex'),
    nome: String(nome || 'Celular').replace(/[<>&"']/g, '').slice(0, 40),
    hash: hash(token),
    criadoEm: new Date().toISOString(),
    ultimoUso: new Date().toISOString(),
  });
  salvar();
  codigo = novoCodigo(); // cada código vale uma vez só
  return { token };
}

/** Devolve o id do dispositivo dono do token, ou null. */
export function autenticar(token) {
  if (!token || typeof token !== 'string' || token.length > 200) return null;
  const h = hash(token);
  const d = dispositivos.find((x) => x.hash === h);
  if (!d) return null;
  // Atualiza o "último uso" no máximo uma vez por hora, para não gravar no disco toda hora.
  if (!d.ultimoUso || Date.now() - Date.parse(d.ultimoUso) > 3_600_000) {
    d.ultimoUso = new Date().toISOString();
    salvar();
  }
  return d.id;
}

export function listarDispositivos() {
  return dispositivos.map(({ id, nome, criadoEm, ultimoUso }) => ({ id, nome, criadoEm, ultimoUso }));
}

export function removerDispositivo(id) {
  const antes = dispositivos.length;
  dispositivos = dispositivos.filter((d) => d.id !== id);
  if (dispositivos.length !== antes) salvar();
  return dispositivos.length !== antes;
}
