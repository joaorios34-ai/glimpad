// Coleta o uso do PC e guarda um histórico curto para os gráficos.
import si from 'systeminformation';
import { lerTemperaturas } from './temps.js';
import { iniciarRede, estadoRede } from './rede.js';

const TAMANHO_HISTORICO = 40;
const historico = { cpu: [], gpu: [], ram: [], disco: [] };

const empurrar = (lista, valor) => {
  lista.push(Math.round(valor ?? 0));
  if (lista.length > TAMANHO_HISTORICO) lista.shift();
};

let fixo = null; // nomes do hardware (lidos uma vez)
let lento = { disco: null, bateria: null, gpuCargaSi: null };
let temps = null;

async function lerFixos() {
  const [cpu, graficos] = await Promise.all([si.cpu(), si.graphics().catch(() => ({ controllers: [] }))]);
  const gpu = graficos.controllers?.[0];
  fixo = {
    cpuNome: [cpu.manufacturer, cpu.brand].filter(Boolean).join(' '),
    gpuNome: gpu?.model ?? 'GPU',
  };
}

async function lerLentos() {
  const [discos, bateria, graficos] = await Promise.all([
    si.fsSize().catch(() => []),
    si.battery().catch(() => null),
    si.graphics().catch(() => ({ controllers: [] })),
  ]);
  const c = discos.find((d) => /^c:?$/i.test(d.mount) || /^c:/i.test(d.fs)) ?? discos[0];
  lento.disco = c ? { usado: c.used, total: c.size, uso: c.use } : null;
  lento.bateria = bateria?.hasBattery
    ? { nivel: bateria.percent, carregando: bateria.isCharging, naTomada: bateria.acConnected }
    : null;
  const util = graficos.controllers?.[0]?.utilizationGpu;
  lento.gpuCargaSi = typeof util === 'number' ? util : null;
}

let lendoAgora = false;
let ultimaFoto = null;

export async function iniciarColeta(obterUrlTemperatura) {
  await lerFixos().catch(() => { fixo = { cpuNome: 'CPU', gpuNome: 'GPU' }; });
  await lerLentos().catch(() => {});
  setInterval(() => lerLentos().catch(() => {}), 10_000);
  setInterval(async () => { temps = await lerTemperaturas(obterUrlTemperatura()); }, 3_000);
  temps = await lerTemperaturas(obterUrlTemperatura());
  await iniciarRede().catch((e) => console.warn('[rede]', e.message));
}

export async function fotoDoPC() {
  if (lendoAgora && ultimaFoto) return ultimaFoto;
  lendoAgora = true;
  try {
    const [carga, mem, redes, tempo] = await Promise.all([
      si.currentLoad(),
      si.mem(),
      si.networkStats().catch(() => []),
      Promise.resolve(si.time()),
    ]);
    const cpu = carga.currentLoad;
    const ram = (mem.active / mem.total) * 100;
    const gpu = temps?.gpuCarga ?? lento.gpuCargaSi;
    empurrar(historico.cpu, cpu);
    empurrar(historico.ram, ram);
    empurrar(historico.gpu, gpu ?? 0);
    empurrar(historico.disco, lento.disco?.uso ?? 0);
    const rede = redes.reduce((acc, r) => ({ baixando: acc.baixando + (r.rx_sec || 0), enviando: acc.enviando + (r.tx_sec || 0) }), { baixando: 0, enviando: 0 });

    ultimaFoto = {
      cpu: { uso: cpu, temp: temps?.cpuTemp ?? null, nome: fixo?.cpuNome, historico: [...historico.cpu] },
      gpu: { uso: gpu, temp: temps?.gpuTemp ?? null, nome: fixo?.gpuNome, historico: [...historico.gpu] },
      ram: { uso: ram, usado: mem.active, total: mem.total, historico: [...historico.ram] },
      disco: lento.disco ? { ...lento.disco, temp: temps?.discoTemp ?? null, historico: [...historico.disco] } : null,
      rede,
      conexao: estadoRede().rede,
      bluetooth: estadoRede().bluetooth,
      bateria: lento.bateria,
      ligadoHaSegundos: tempo.uptime,
      temperaturaDisponivel: temps !== null,
    };
    return ultimaFoto;
  } finally {
    lendoAgora = false;
  }
}
