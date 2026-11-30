// Versões lidas das releases do GitHub NO BUILD (nunca no navegador de quem visita).
// Se o GitHub não responder, o build falha: melhor do que publicar dado velho ou inventado.
import type { Idioma } from "./idioma";

const API = "https://api.github.com/repos/joaorios34-ai/glimpad/releases?per_page=30";

export type Versao = {
  numero: string; // "1.0.6"
  data: string; // ISO
  url: string; // página da release
  instalador: { nome: string; bytes: number; url: string } | null;
  android: { nome: string; bytes: number; url: string } | null; // APK assinado, quando a versão tiver
  sha256: string | null;
  notas: Record<Idioma, string>; // Markdown de cada idioma
};

type ReleaseApi = {
  tag_name: string;
  published_at: string;
  html_url: string;
  draft: boolean;
  prerelease: boolean;
  body: string | null;
  assets: { name: string; size: number; browser_download_url: string }[];
};

let cache: Promise<Versao[]> | null = null;

export function versoes(): Promise<Versao[]> {
  cache ??= buscar();
  return cache;
}

export async function versaoAtual(): Promise<Versao> {
  const [atual] = await versoes();
  if (!atual) throw new Error("Nenhuma release publicada no GitHub.");
  return atual;
}

async function buscar(): Promise<Versao[]> {
  const cabecalhos: Record<string, string> = { Accept: "application/vnd.github+json" };
  // No GitHub Actions o token evita o limite de pedidos; localmente é opcional.
  if (process.env.GITHUB_TOKEN) cabecalhos.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const r = await fetch(API, { headers: cabecalhos });
  if (!r.ok) throw new Error(`GitHub respondeu ${r.status} ao listar as releases.`);
  const lista = ((await r.json()) as ReleaseApi[]).filter((x) => !x.draft && !x.prerelease);
  return Promise.all(lista.map(converter));
}

async function converter(r: ReleaseApi): Promise<Versao> {
  const exe = r.assets.find((a) => a.name.endsWith(".exe"));
  const sha = r.assets.find((a) => a.name.endsWith(".exe.sha256"));
  const apk = r.assets.find((a) => a.name.endsWith(".apk"));
  let sha256: string | null = null;
  if (sha) {
    const t = await fetch(sha.browser_download_url);
    if (!t.ok) throw new Error(`Não consegui ler ${sha.name}.`);
    sha256 = (await t.text()).trim().split(/\s+/)[0]?.toLowerCase() ?? null;
    if (!sha256 || !/^[0-9a-f]{64}$/.test(sha256)) throw new Error(`${sha.name} não tem um SHA-256 válido.`);
  }
  return {
    numero: r.tag_name.replace(/^v/, ""),
    data: r.published_at,
    url: r.html_url,
    instalador: exe ? { nome: exe.name, bytes: exe.size, url: exe.browser_download_url } : null,
    android: apk ? { nome: apk.name, bytes: apk.size, url: apk.browser_download_url } : null,
    sha256,
    notas: separarNotas(r.body ?? ""),
  };
}

/** As notas trazem "<!-- lang:pt -->" e "<!-- lang:en -->". Sem marcador, tudo é português. */
export function separarNotas(corpo: string): Record<Idioma, string> {
  const partes = corpo.split(/<!--\s*lang:(pt|en)\s*-->/);
  if (partes.length === 1) return { pt: corpo.trim(), en: "" };
  const notas: Record<Idioma, string> = { pt: "", en: "" };
  for (let i = 1; i < partes.length; i += 2) notas[partes[i] as Idioma] = partes[i + 1].trim();
  return notas;
}

export function tamanhoMB(bytes: number, idioma: Idioma): string {
  const mb = (bytes / 1024 / 1024).toFixed(1);
  return `${idioma === "pt" ? mb.replace(".", ",") : mb} MB`;
}

export function dataPorExtenso(iso: string, idioma: Idioma): string {
  return new Date(iso).toLocaleDateString(idioma === "pt" ? "pt-BR" : "en-US", {
    day: "numeric", month: "long", year: "numeric", timeZone: "America/Sao_Paulo",
  });
}

/** APK de teste (pré-lançamento "android-teste"), usado enquanto a versão não traz o APK assinado. */
export const APK_TESTE = "https://github.com/joaorios34-ai/glimpad/releases/download/android-teste/glimpad-android-teste.apk";
