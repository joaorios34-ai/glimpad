import { ChevronDown } from "lucide-react";
import { Link, NavLink, useLocation } from "react-router";
import { useIdioma } from "~/componentes/Moldura";
import { Conteudo, GITHUB } from "~/componentes/ui";
import { docsEn } from "~/conteudo/docs-en";
import { docsPt } from "~/conteudo/docs-pt";
import { gruposDoc, paginasDoc } from "~/lib/docs";
import { link, type Idioma } from "~/lib/idioma";
import { ancora, Markdown } from "~/lib/markdown";
import type { Route } from "./+types/docs";

const t = {
  pt: { docs: "Documentação", nesta: "Nesta página", anterior: "Anterior", proximo: "Próximo", corrigir: "Corrigir esta página no GitHub →", indiceTitulo: "Documentação", indiceTexto: "Do download ao primeiro toque, e tudo o que dá para ajustar depois." },
  en: { docs: "Docs", nesta: "On this page", anterior: "Previous", proximo: "Next", corrigir: "Fix this page on GitHub →", indiceTitulo: "Documentation", indiceTexto: "From download to the first tap, and everything you can adjust afterwards." },
} as const;

const conteudo = { pt: docsPt, en: docsEn };

function slugDoCaminho(caminho: string): string | null {
  const m = /\/docs\/([^/]+)\/?$/.exec(caminho);
  return m ? m[1] : null;
}

export function meta({ location }: Route.MetaArgs) {
  const idioma: Idioma = location.pathname.startsWith("/en") ? "en" : "pt";
  const slug = slugDoCaminho(location.pathname);
  const pagina = paginasDoc.find((p) => p.slug === slug);
  if (!pagina) return [{ title: `${t[idioma].indiceTitulo} · Glimpad` }, { name: "description", content: t[idioma].indiceTexto }];
  return [{ title: `${pagina[idioma]} · Glimpad` }, { name: "description", content: conteudo[idioma][pagina.slug].resumo }];
}

export default function Docs() {
  const idioma = useIdioma();
  const { pathname } = useLocation();
  const slug = slugDoCaminho(pathname);
  const x = t[idioma];
  const indice = paginasDoc.findIndex((p) => p.slug === slug);
  const pagina = paginasDoc[indice];
  const grupo = gruposDoc.find((g) => g.paginas.some((p) => p.slug === slug));

  const menu = (
    <nav aria-label={x.docs} className="space-y-6">
      {gruposDoc.map((g) => (
        <div key={g.pt}>
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-texto-fraco">{g[idioma]}</p>
          <ul>
            {g.paginas.map((p) => (
              <li key={p.slug}>
                <NavLink to={link(idioma, `/docs/${p.slug}`)}
                  className={({ isActive }) => `flex min-h-11 items-center rounded-[10px] px-3 text-sm lg:min-h-0 lg:py-[7px] ${isActive ? "border border-borda bg-card font-medium text-texto" : "border border-transparent text-texto-suave hover:text-texto"}`}>
                  {p[idioma]}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <Conteudo className="pb-20 pt-4 lg:pt-10">
      {/* Celular: lista recolhida no topo. */}
      <details className="group mb-6 lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between rounded-md border border-borda bg-card px-4 py-3 group-open:rounded-b-none [&::-webkit-details-marker]:hidden">
          <span>
            <span className="block text-xs font-semibold uppercase tracking-[0.08em] text-texto-fraco">{x.docs}</span>
            <span className="block font-medium">{pagina ? `${grupo?.[idioma]} › ${pagina[idioma]}` : x.indiceTitulo}</span>
          </span>
          <ChevronDown className="size-5 text-texto-suave transition-transform group-open:rotate-180" aria-hidden />
        </summary>
        <div className="rounded-b-md border border-t-0 border-borda bg-card px-3 pb-4 pt-3">{menu}</div>
      </details>

      <div className="lg:grid lg:grid-cols-[232px_minmax(0,720px)_200px] lg:gap-14">
        <aside className="hidden lg:block">{menu}</aside>
        {pagina ? <Artigo idioma={idioma} slug={pagina.slug} grupo={grupo?.[idioma] ?? ""} indice={indice} /> : <Indice idioma={idioma} />}
        {pagina && <NestaPagina idioma={idioma} md={conteudo[idioma][pagina.slug].md} />}
      </div>
    </Conteudo>
  );
}

function Indice({ idioma }: { idioma: Idioma }) {
  const x = t[idioma];
  return (
    <article>
      <h1 className="font-titulo text-[30px] font-bold leading-[1.1] md:text-[44px]">{x.indiceTitulo}</h1>
      <p className="mt-3 text-[19px] leading-[1.5] text-texto-suave">{x.indiceTexto}</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {gruposDoc.map((g) => (
          <div key={g.pt} className="rounded-lg border border-borda bg-card p-5">
            <h2 className="font-titulo text-xl font-semibold">{g[idioma]}</h2>
            <ul className="mt-2 space-y-1">
              {g.paginas.map((p) => (
                <li key={p.slug}><Link to={link(idioma, `/docs/${p.slug}`)} className="flex min-h-11 items-center text-primaria-clara hover:underline">{p[idioma]}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </article>
  );
}

function Artigo({ idioma, slug, grupo, indice }: { idioma: Idioma; slug: string; grupo: string; indice: number }) {
  const x = t[idioma];
  const artigo = conteudo[idioma][slug];
  const pagina = paginasDoc[indice];
  const anterior = paginasDoc[indice - 1];
  const proximo = paginasDoc[indice + 1];
  return (
    <article className="min-w-0">
      <p className="hidden text-sm text-texto-fraco lg:block">{grupo}  ›  {pagina[idioma]}</p>
      <h1 className="font-titulo text-[30px] font-bold leading-[1.1] lg:mt-3 lg:text-[44px]">{pagina[idioma]}</h1>
      <p className="mt-3 text-base leading-[1.55] text-texto-suave lg:text-[19px] lg:leading-[1.5]">{artigo.resumo}</p>
      {artigo.definicao && (
        <div className="mt-6 rounded-md border border-borda bg-card px-5 py-4">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-primaria-clara">{artigo.definicao.rotulo}</p>
          <p className="mt-1.5 text-texto-suave">{artigo.definicao.texto}</p>
        </div>
      )}
      <div className="mt-8 [&_h2]:mt-10 [&_h2:first-child]:mt-0 [&_li]:text-texto"><Markdown texto={artigo.md} /></div>

      <nav className="mt-12 grid gap-3 sm:grid-cols-2" aria-label={`${x.anterior} / ${x.proximo}`}>
        {anterior ? (
          <Link to={link(idioma, `/docs/${anterior.slug}`)} className="rounded-lg border border-borda px-[18px] py-3.5 hover:border-borda-forte">
            <span className="block text-sm text-texto-fraco">{x.anterior}</span>
            <span className="block font-medium">← {anterior[idioma]}</span>
          </Link>
        ) : <span />}
        {proximo && (
          <Link to={link(idioma, `/docs/${proximo.slug}`)} className="rounded-lg border border-borda px-[18px] py-3.5 text-right hover:border-borda-forte">
            <span className="block text-sm text-texto-fraco">{x.proximo}</span>
            <span className="block font-medium">{proximo[idioma]} →</span>
          </Link>
        )}
      </nav>
      <a href={`${GITHUB}/blob/main/site/app/conteudo/docs-${idioma}.ts`} className="mt-5 inline-block text-sm text-primaria-clara hover:underline">{x.corrigir}</a>
    </article>
  );
}

function NestaPagina({ idioma, md }: { idioma: Idioma; md: string }) {
  const titulos = [...md.matchAll(/^## (.*)$/gm)].map((m) => m[1]);
  return (
    <aside className="hidden lg:block">
      <div className="sticky top-6">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-texto-fraco">{t[idioma].nesta}</p>
        <ul className="mt-2.5 space-y-2.5 text-sm">
          {titulos.map((ti) => <li key={ti}><a href={`#${ancora(ti)}`} className="text-texto-suave hover:text-texto">{ti}</a></li>)}
        </ul>
      </div>
    </aside>
  );
}
