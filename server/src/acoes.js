// Ações do sistema e atalhos. O celular só manda o NOME da ação ou o ID do
// atalho; o que é executado vem sempre daqui ou do config.json.
import { spawn } from 'node:child_process';
import { config } from './config.js';

function rodar(comando, args) {
  if (process.platform !== 'win32') {
    console.log('[acao] (simulado fora do Windows):', comando, args.join(' '));
    return;
  }
  const p = spawn(comando, args, { detached: true, stdio: 'ignore', windowsHide: true });
  p.on('error', (e) => console.warn('[acao] falhou:', e.message));
  p.unref();
}

export const ACOES_DO_SISTEMA = {
  bloquear: () => rodar('rundll32.exe', ['user32.dll,LockWorkStation']),
  suspender: () => rodar('rundll32.exe', ['powrprof.dll,SetSuspendState', '0,1,0']),
  desligar: () => rodar('shutdown.exe', ['/s', '/t', '5']),
};

export function executarAcao(nome) {
  const fn = ACOES_DO_SISTEMA[nome];
  if (!fn) return false;
  console.log(`[acao] ${nome}`);
  fn();
  return true;
}

export function abrirAtalho(id) {
  const atalho = config().atalhos.find((a) => a.id === id);
  if (!atalho || atalho.abrirNo === 'celular') return false;
  if (config().logDetalhado) console.log(`[atalho] abrindo ${atalho.nome}`);
  // explorer.exe abre tanto programas quanto endereços (no navegador padrão).
  rodar('explorer.exe', [atalho.alvo]);
  return true;
}
