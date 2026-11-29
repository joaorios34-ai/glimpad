// Busca a capa em alta resolução pela API pública de busca do iTunes (sem chave).
// O Windows/Chrome só entregam uma miniatura; esta é usada por cima dela.

const cache = new Map(); // "titulo|artista" -> url ou null

const normalizar = (s) =>
  String(s ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\(.*?\)|\[.*?\]|- .*remaster.*$|feat\..*$|ft\..*$/g, '')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const primeiroArtista = (artista) => normalizar(String(artista ?? '').split(/,|&| e | x |feat\.|ft\./i)[0]);

export async function buscarCapaHD(titulo, artista) {
  if (!titulo) return null;
  const chave = `${titulo}|${artista}`;
  if (cache.has(chave)) return cache.get(chave);

  let url = null;
  try {
    const termo = encodeURIComponent(`${primeiroArtista(artista)} ${normalizar(titulo)}`.trim());
    const resposta = await fetch(`https://itunes.apple.com/search?term=${termo}&entity=song&limit=10&country=BR`, {
      signal: AbortSignal.timeout(4000),
    });
    if (resposta.ok) {
      const { results = [] } = await resposta.json();
      const art = primeiroArtista(artista);
      const tit = normalizar(titulo);
      // Prefere o resultado em que artista e título batem; senão, só o artista.
      const certo =
        results.find((r) => normalizar(r.artistName).includes(art) && normalizar(r.trackName).startsWith(tit.slice(0, 12))) ??
        results.find((r) => art && normalizar(r.artistName).includes(art));
      if (certo?.artworkUrl100) url = certo.artworkUrl100.replace(/\/\d+x\d+bb\.(jpg|png)$/, '/1000x1000bb.jpg');
    }
  } catch {
    url = null; // sem internet ou demorou: fica com a miniatura
  }

  cache.set(chave, url);
  if (cache.size > 300) cache.delete(cache.keys().next().value);
  return url;
}
