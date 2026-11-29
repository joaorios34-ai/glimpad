// Rede (Wi-Fi ou cabo) e dispositivos Bluetooth do PC.
import { execFile } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import si from 'systeminformation';

const scriptBluetooth = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'helpers', 'bluetooth.ps1');
const ehWindows = process.platform === 'win32';

function rodar(comando, args, timeout = 8000) {
  return new Promise((resolve) => {
    execFile(comando, args, { windowsHide: true, timeout, encoding: 'latin1', maxBuffer: 1024 * 1024 }, (erro, saida) => {
      resolve(erro ? '' : saida);
    });
  });
}

// Funciona com o Windows em português ou inglês.
function campo(texto, nomes) {
  for (const nome of nomes) {
    const m = texto.match(new RegExp(`^\\s*${nome}\\s*:\\s*(.+)$`, 'mi'));
    if (m) return m[1].trim();
  }
  return null;
}

async function lerWifi() {
  if (!ehWindows) return null;
  const texto = await rodar('netsh', ['wlan', 'show', 'interfaces']);
  if (!texto) return null;
  const estado = campo(texto, ['Estado', 'State']) ?? '';
  if (!/conectad|connected/i.test(estado) || /desconectad|disconnected/i.test(estado)) return null;
  const sinal = parseInt(campo(texto, ['Sinal', 'Signal']) ?? '', 10);
  const taxa = parseFloat((campo(texto, ['Taxa de recep..o \\(Mbps\\)', 'Taxa de recebimento \\(Mbps\\)', 'Receive rate \\(Mbps\\)']) ?? '').replace(',', '.'));
  return {
    nome: campo(texto, ['SSID']),
    sinal: Number.isFinite(sinal) ? sinal : null,
    padrao: campo(texto, ['Tipo de r.dio', 'Radio type']),
    velocidadeMbps: Number.isFinite(taxa) ? taxa : null,
  };
}

async function lerRede() {
  const [wifi, padrao, interfaces] = await Promise.all([
    lerWifi(),
    si.networkInterfaceDefault().catch(() => null),
    si.networkInterfaces().catch(() => []),
  ]);
  const lista = Array.isArray(interfaces) ? interfaces : [interfaces];
  const principal = lista.find((i) => i.iface === padrao) ?? lista.find((i) => i.ip4 && !i.internal);
  if (wifi) return { tipo: 'wifi', ...wifi, ip: principal?.ip4 ?? null };
  if (principal?.ip4) {
    return {
      tipo: principal.type === 'wireless' ? 'wifi' : 'cabo',
      nome: principal.type === 'wireless' ? principal.ifaceName : 'Cabo (Ethernet)',
      sinal: null,
      padrao: null,
      velocidadeMbps: principal.speed ?? null,
      ip: principal.ip4,
    };
  }
  return { tipo: 'desconectado', nome: null, sinal: null, padrao: null, velocidadeMbps: null, ip: null };
}

async function lerBluetooth() {
  if (!ehWindows) return [];
  const saida = await rodar('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', scriptBluetooth], 15000);
  try {
    const lista = JSON.parse(Buffer.from(saida, 'latin1').toString('utf8').trim() || '[]');
    return (Array.isArray(lista) ? lista : [lista])
      .filter((d) => d && d.nome)
      .sort((a, b) => Number(b.conectado) - Number(a.conectado) || a.nome.localeCompare(b.nome));
  } catch {
    return [];
  }
}

let rede = null;
let bluetooth = [];

export function estadoRede() {
  if (process.env.PAINEL_DEMO) {
    return {
      rede: { tipo: 'wifi', nome: 'Casa 5G', sinal: 72, padrao: '802.11ac', velocidadeMbps: 433, ip: '192.168.0.15' },
      bluetooth: [
        { nome: 'JBL Tune 510BT', conectado: true, bateria: 64 },
        { nome: 'MX Master 3', conectado: true, bateria: 15 },
        { nome: 'Xbox Wireless Controller', conectado: true, bateria: null },
      ],
    };
  }
  return { rede, bluetooth };
}

export async function iniciarRede() {
  const atualizarRede = async () => { rede = await lerRede(); };
  const atualizarBluetooth = async () => { bluetooth = await lerBluetooth(); };
  await Promise.all([atualizarRede(), atualizarBluetooth()]);
  setInterval(atualizarRede, 10_000);
  setInterval(atualizarBluetooth, 15_000);
}
