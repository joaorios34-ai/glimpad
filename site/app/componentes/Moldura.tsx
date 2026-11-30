import type { ReactNode } from "react";
import { Link, NavLink, useLocation, useRouteLoaderData } from "react-router";
import { Download, Folder, Layers, Menu, Monitor, ShieldCheck, X } from "lucide-react";
import { caminhoNoIdioma, idiomaDoCaminho, link, type Idioma } from "~/lib/idioma";
import { GITHUB, IconeGithub } from "./ui";

const textos = {
  pt: {
    menu: [["/download", "Download", Download], ["/docs", "Documentação", Folder], ["/novidades", "Novidades", Layers], ["/privacidade", "Privacidade e segurança", ShieldCheck]],
    rodape: [["/download", "Download"], ["/docs", "Documentação"], ["/novidades", "Novidades"], ["/privacidade", "Privacidade"], ["/seguranca", "Segurança"]],
    licenca: "licença MIT",
    versao: "versão",
    abrir: "Abrir o menu",
    fechar: "Fechar o menu",
  },
  en: {
    menu: [["/download", "Download", Download], ["/docs", "Docs", Folder], ["/novidades", "What's new", Layers], ["/privacidade", "Privacy and security", ShieldCheck]],
    rodape: [["/download", "Download"], ["/docs", "Docs"], ["/novidades", "What's new"], ["/privacidade", "Privacy"], ["/seguranca", "Security"]],
    licenca: "MIT license",
    versao: "version",
    abrir: "Open menu",
    fechar: "Close menu",
  },
} as const;

export function useIdioma(): Idioma {
  return idiomaDoCaminho(useLocation().pathname);
}

export function Moldura({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const idioma = idiomaDoCaminho(pathname);
  const t = textos[idioma];
  const raiz = useRouteLoaderData("root") as { versao: string } | undefined;
  // "Privacidade e segurança" fica ativo nas duas páginas.
  const ativo = (para: string) =>
    pathname === link(idioma, para) || pathname.startsWith(link(idioma, para) + "/") ||
    (para === "/privacidade" && pathname === link(idioma, "/seguranca"));

  return (
    <>
      <header className="mx-auto flex h-16 max-w-[1440px] items-center gap-6 px-4 md:h-[84px] md:px-[72px]">
        <Link to={link(idioma, "/")} className="flex items-center gap-2.5 font-semibold">
          <span className="grid size-8 place-items-center rounded-sm border border-borda bg-card"><Monitor className="size-4" aria-hidden /></span>
          Glimpad
        </Link>
        <nav className="ml-auto hidden items-center gap-7 text-[15px] font-medium lg:flex">
          {t.menu.map(([para, nome]) => (
            <NavLink key={para} to={link(idioma, para)} className={ativo(para) ? "text-texto" : "text-texto-suave hover:text-texto"} aria-current={ativo(para) ? "page" : undefined}>
              {nome}
            </NavLink>
          ))}
          <a href={GITHUB} className="flex items-center gap-1.5 text-texto-suave hover:text-texto"><IconeGithub /> GitHub</a>
        </nav>
        <TrocaIdioma idioma={idioma} caminho={pathname} />
        {/* Menu do celular: <details> funciona mesmo sem JavaScript. */}
        <details className="group lg:hidden">
          <summary className="grid size-10 cursor-pointer list-none place-items-center rounded-sm [&::-webkit-details-marker]:hidden" aria-label={t.abrir}>
            <Menu className="size-5 group-open:hidden" aria-hidden />
            <X className="hidden size-5 group-open:block" aria-hidden />
          </summary>
          <div className="fixed inset-x-0 bottom-0 top-16 z-50 bg-fundo px-4 pt-2">
            {t.menu.map(([para, nome, Icone]) => (
              <Link key={para} to={link(idioma, para)} className={`flex h-[52px] items-center gap-3 rounded-sm px-3 font-medium ${ativo(para) ? "bg-card text-texto" : "text-texto-suave"}`}>
                <Icone className="size-[18px]" aria-hidden /> {nome}
              </Link>
            ))}
            <a href={GITHUB} className="flex h-[52px] items-center gap-3 rounded-sm px-3 font-medium text-texto-suave"><IconeGithub className="size-[18px]" /> GitHub</a>
          </div>
        </details>
      </header>
      <main>{children}</main>
      <footer className="border-t border-borda">
        <div className="mx-auto flex max-w-[1440px] flex-col-reverse gap-3 px-4 py-6 text-sm text-texto-suave md:flex-row md:items-center md:gap-6 md:px-[72px]">
          <span>Glimpad{raiz ? ` · ${t.versao} ${raiz.versao}` : ""} · {t.licenca}</span>
          <nav className="grid grid-cols-2 md:ml-auto md:flex md:gap-6">
            {t.rodape.map(([para, nome]) => (
              <Link key={para} to={link(idioma, para)} className="flex h-11 items-center hover:text-texto md:h-auto">{nome}</Link>
            ))}
            <a href={GITHUB} className="flex h-11 items-center hover:text-texto md:h-auto">GitHub</a>
            <span className="col-span-2 flex h-11 items-center gap-1.5 md:h-auto">
              <Link to={caminhoNoIdioma(pathname, "pt")} lang="pt-BR" className={idioma === "pt" ? "text-texto" : "hover:text-texto"}>Português</Link>
              <span aria-hidden>·</span>
              <Link to={caminhoNoIdioma(pathname, "en")} lang="en" className={idioma === "en" ? "text-texto" : "hover:text-texto"}>English</Link>
            </span>
          </nav>
        </div>
      </footer>
    </>
  );
}

function TrocaIdioma({ idioma, caminho }: { idioma: Idioma; caminho: string }) {
  return (
    <div className="ml-auto flex items-center gap-1.5 rounded-full border border-borda px-3 py-1 text-sm font-medium lg:ml-0">
      <Link to={caminhoNoIdioma(caminho, "pt")} lang="pt-BR" aria-label="Português" aria-current={idioma === "pt" ? "true" : undefined}
        className={idioma === "pt" ? "text-texto" : "text-texto-suave hover:text-texto"}>PT</Link>
      <span className="text-texto-fraco" aria-hidden>·</span>
      <Link to={caminhoNoIdioma(caminho, "en")} lang="en" aria-label="English" aria-current={idioma === "en" ? "true" : undefined}
        className={idioma === "en" ? "text-texto" : "text-texto-suave hover:text-texto"}>EN</Link>
    </div>
  );
}
