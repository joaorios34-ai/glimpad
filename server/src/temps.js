// Temperaturas e carga da GPU via LibreHardwareMonitor (servidor web ligado em
// Options > Remote Web Server). Se ele não estiver rodando, devolve null.

const paraNumero = (valor) => {
  if (typeof valor !== 'string') return null;
  const n = parseFloat(valor.replace(',', '.'));
  return Number.isFinite(n) ? n : null;
};

function tipoDoHardware(no) {
  const img = (no.ImageURL || '').toLowerCase();
  if (img.includes('cpu')) return 'cpu';
  if (img.includes('ati') || img.includes('amd') || img.includes('nvidia') || img.includes('intel') || /gpu|radeon|geforce/i.test(no.Text || '')) {
    if (!img.includes('cpu')) return 'gpu';
  }
  if (img.includes('hdd') || img.includes('nvme') || img.includes('ssd')) return 'disco';
  return null;
}

function coletar(no, hardware, grupo, saida) {
  const tipo = tipoDoHardware(no) ?? hardware;
  const texto = no.Text || '';
  const novoGrupo = /^(temperatures|temperaturas)$/i.test(texto) ? 'temp'
    : /^(load|carga)$/i.test(texto) ? 'carga'
    : grupo;
  if (!no.Children || no.Children.length === 0) {
    const valor = paraNumero(no.Value);
    if (tipo && novoGrupo && valor !== null) saida.push({ tipo, grupo: novoGrupo, nome: texto, valor });
    return;
  }
  for (const filho of no.Children) coletar(filho, tipo, novoGrupo, saida);
}

function escolher(sensores, tipo, grupo, preferidos) {
  const lista = sensores.filter((s) => s.tipo === tipo && s.grupo === grupo);
  for (const re of preferidos) {
    const achou = lista.find((s) => re.test(s.nome));
    if (achou) return achou.valor;
  }
  return lista[0]?.valor ?? null;
}

export async function lerTemperaturas(url) {
  try {
    const resposta = await fetch(url, { signal: AbortSignal.timeout(1500) });
    if (!resposta.ok) return null;
    const dados = await resposta.json();
    const sensores = [];
    coletar(dados, null, null, sensores);
    return {
      cpuTemp: escolher(sensores, 'cpu', 'temp', [/package/i, /tctl|tdie/i, /core/i]),
      gpuTemp: escolher(sensores, 'gpu', 'temp', [/core/i, /gpu/i]),
      gpuCarga: escolher(sensores, 'gpu', 'carga', [/d3d 3d/i, /core/i, /gpu/i]),
      discoTemp: escolher(sensores, 'disco', 'temp', [/temperature/i]),
    };
  } catch {
    return null;
  }
}
