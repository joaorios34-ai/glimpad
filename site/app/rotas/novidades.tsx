import { useIdioma } from "~/componentes/Moldura";
import { Coluna, Titulo } from "~/componentes/ui";
import { Markdown } from "~/lib/markdown";
import { dataPorExtenso, versoes } from "~/lib/releases";
import type { Idioma } from "~/lib/idioma";
import type { Route } from "./+types/novidades";

const t = {
  pt: {
    titulo: "O que mudou em cada versão",
    abertura: "Tirado das notas publicadas no GitHub a cada versão. Para atualizar, rode o instalador novo por cima: configuração e aparelhos pareados continuam.",
    recente: "Mais recente",
    baixar: (v: string) => `Baixar a ${v} →`,
    completas: "Notas completas no GitHub →",
    antigas: "Versões anteriores à 1.0.5 não foram publicadas.",
    semIngles: "",
  },
  en: {
    titulo: "What changed in each version",
    abertura: "Taken from the notes published on GitHub with each version. To update, run the new installer over the old one: settings and paired devices are kept.",
    recente: "Latest",
    baixar: (v: string) => `Download ${v} →`,
    completas: "Full notes on GitHub →",
    antigas: "Versions before 1.0.5 were not published.",
    semIngles: "These notes are only available in Portuguese.",
  },
} as const;

// Roda no build.
export async function loader() {
  return { versoes: await versoes() };
}

export function meta({ location }: Route.MetaArgs) {
  const x = location.pathname.startsWith("/en") ? t.en : t.pt;
  return [{ title: `${x.titulo} · Glimpad` }, { name: "description", content: x.abertura }];
}

/** Separa a abertura das seções "## ..."; a seção de quem mexe no código vem recolhida. */
function partes(md: string) {
  const [abertura, ...resto] = md.split(/^## /m);
  const secoes = resto.map((s) => {
    const [titulo, ...corpo] = s.split("\n");
    return { titulo: titulo.trim(), corpo: corpo.join("\n").trim() };
  });
  return { abertura: abertura.trim(), secoes };
}

const ehDeCodigo = (titulo: string) => /código|developers|code/i.test(titulo);
// "Conferir o arquivo" já tem lugar próprio na página de download.
const ehConferencia = (titulo: string) => /conferir|verify/i.test(titulo);

export default function Novidades({ loaderData }: Route.ComponentProps) {
  const idioma = useIdioma();
  const x = t[idioma];
  return (
    <Coluna>
      <Titulo>{x.titulo}</Titulo>
      <p className="mt-3 text-[19px] leading-[1.5] text-texto-suave">{x.abertura}</p>
      <div className="mt-10 space-y-10">
        {loaderData.versoes.map((v, i) => <Versao key={v.numero} v={v} recente={i === 0} idioma={idioma} />)}
      </div>
      <p className="mt-10 text-center text-sm text-texto-fraco">{x.antigas}</p>
    </Coluna>
  );
}

function Versao({ v, recente, idioma }: { v: Route.ComponentProps["loaderData"]["versoes"][number]; recente: boolean; idioma: Idioma }) {
  const x = t[idioma];
  const md = v.notas[idioma] || v.notas.pt;
  const { abertura, secoes: todas } = partes(md);
  const secoes = todas.filter((s) => !ehConferencia(s.titulo));
  return (
    <article className="grid gap-4 md:grid-cols-[168px_1fr] md:gap-8">
      <div>
        <h2 className="font-titulo text-[30px] font-bold leading-none">{v.numero}</h2>
        <p className="mt-1.5 text-sm text-texto-fraco">{dataPorExtenso(v.data, idioma)}</p>
        {recente && <p className="mt-2 inline-block rounded-full border border-sucesso px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.08em] text-sucesso">{x.recente}</p>}
      </div>
      <div className={`rounded-lg border bg-card px-5 py-6 md:px-7 ${recente ? "border-primaria" : "border-borda"}`}>
        {!v.notas[idioma] && x.semIngles && <p className="mb-3 text-sm text-texto-fraco">{x.semIngles}</p>}
        {abertura && <div className="font-titulo text-xl font-semibold [&_p]:text-texto"><Markdown texto={abertura} /></div>}
        {secoes.filter((s) => !ehDeCodigo(s.titulo)).map((s) => (
          <section key={s.titulo} className="mt-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-texto-fraco">{s.titulo}</h3>
            <div className="mt-2"><Markdown texto={s.corpo} /></div>
          </section>
        ))}
        {secoes.filter((s) => ehDeCodigo(s.titulo)).map((s) => (
          <details key={s.titulo} className="mt-4 border-t border-borda pt-3">
            <summary className="cursor-pointer font-medium text-texto-suave">{s.titulo}</summary>
            <div className="mt-3"><Markdown texto={s.corpo} /></div>
          </details>
        ))}
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {v.instalador && <a href={v.instalador.url} className="text-primaria-clara hover:underline">{x.baixar(v.numero)}</a>}
          <a href={v.url} className="text-primaria-clara hover:underline">{x.completas}</a>
        </div>
      </div>
    </article>
  );
}
