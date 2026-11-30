import type { ComponentProps, ReactNode } from "react";
import { Link } from "react-router";

type BotaoProps = {
  para: string;
  tipo?: "primario" | "secundario";
  icone?: ReactNode;
  externo?: boolean;
  className?: string;
  children: ReactNode;
} & Omit<ComponentProps<"a">, "href" | "className" | "children">;

const estilos = {
  primario: "bg-primaria-forte text-white hover:bg-[#4338ca]",
  secundario: "border border-borda-forte bg-card text-texto hover:border-texto-fraco",
};

/** Botão que é um link. O toque encolhe de leve (como no app), só onde há mouse ou toque. */
export function Botao({ para, tipo = "primario", icone, externo, className = "", children, ...resto }: BotaoProps) {
  const cls = `inline-flex items-center justify-center gap-2.5 rounded-md px-5 py-3.5 text-[17px] font-semibold transition-transform duration-150 ease-[var(--saida)] active:scale-[0.97] ${estilos[tipo]} ${className}`;
  const conteudo = <>{icone}<span>{children}</span></>;
  return externo || para.startsWith("http") || para.startsWith("mailto:")
    ? <a href={para} className={cls} {...resto}>{conteudo}</a>
    : <Link to={para} className={cls} {...resto}>{conteudo}</Link>;
}

export function Rotulo({ children, cor = "text-primaria-clara" }: { children: ReactNode; cor?: string }) {
  return <p className={`text-xs font-semibold uppercase tracking-[0.08em] ${cor}`}>{children}</p>;
}

/** Largura e respiro padrão das páginas. */
export function Conteudo({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1440px] px-4 md:px-[72px] ${className}`}>{children}</div>;
}

/** Coluna de leitura (Privacidade, Segurança, Novidades, Teste, 404). */
export function Coluna({ children, largura = "max-w-[880px]" }: { children: ReactNode; largura?: string }) {
  return <div className={`mx-auto w-full ${largura} px-4 pb-20 pt-6 md:px-0 md:pt-10`}>{children}</div>;
}

export function Titulo({ children, nivel = 1 }: { children: ReactNode; nivel?: 1 | 2 }) {
  return nivel === 1
    ? <h1 className="font-titulo text-[30px] font-bold leading-[1.1] tracking-[-0.01em] md:text-[44px] md:leading-[1.06]">{children}</h1>
    : <h2 className="font-titulo text-xl font-semibold leading-[1.25]">{children}</h2>;
}

export function Card({ children, className = "", destaque = false }: { children: ReactNode; className?: string; destaque?: boolean }) {
  return <div className={`rounded-lg border bg-card ${destaque ? "border-primaria" : "border-borda"} ${className}`}>{children}</div>;
}

/** Ícone do GitHub (marcas saíram do lucide 1.x; traço no mesmo estilo). */
export function IconeGithub({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

export const GITHUB = "https://github.com/joaorios34-ai/glimpad";
