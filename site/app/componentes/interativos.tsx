// Peças que só funcionam com JavaScript. Sem ele, a página continua legível e os links continuam funcionando.
import { useEffect, useState, type ReactNode } from "react";
import { Check, Monitor, Share2 } from "lucide-react";
import type { Idioma } from "~/lib/idioma";

/** Botão Copiar: troca para "Copiado" por 2 segundos. */
export function Copiar({ texto, idioma, rotulo }: { texto: string; idioma: Idioma; rotulo?: string }) {
  const [copiado, setCopiado] = useState(false);
  useEffect(() => {
    if (!copiado) return;
    const t = setTimeout(() => setCopiado(false), 2000);
    return () => clearTimeout(t);
  }, [copiado]);
  return (
    <button type="button"
      onClick={() => navigator.clipboard.writeText(texto).then(() => setCopiado(true))}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-sm border px-3 py-2 text-sm font-medium transition-transform duration-150 active:scale-[0.97] ${copiado ? "border-sucesso text-sucesso" : "border-borda-forte text-texto hover:border-texto-fraco"}`}
      aria-live="polite">
      {copiado && <Check className="size-3.5" aria-hidden />}
      {copiado ? (idioma === "pt" ? "Copiado" : "Copied") : rotulo ?? (idioma === "pt" ? "Copiar" : "Copy")}
    </button>
  );
}

const textosCelular = {
  pt: { titulo: "O Glimpad se instala no PC", mandar: "Mandar o link para o PC", copiar: "Copiar o link", baixar: "Baixar o .exe mesmo assim →" },
  en: { titulo: "Glimpad installs on the PC", mandar: "Send the link to your PC", copiar: "Copy the link", baixar: "Download the .exe anyway →" },
} as const;

/** No celular, no lugar do botão de baixar: mandar o link para o PC. */
/** Dentro de um cartão, sem moldura própria (só uma linha em cima); "solto" quando fica sozinho na página. */
export function BlocoCelular({ idioma, nota, linkExe, solto = false }: { idioma: Idioma; nota: ReactNode; linkExe: string; solto?: boolean }) {
  const x = textosCelular[idioma];
  const [podeCompartilhar, setPode] = useState(false);
  useEffect(() => setPode(typeof navigator.share === "function"), []);
  return (
    <div className={solto ? "rounded-md border border-borda bg-card p-4" : "border-t border-borda pt-4"}>
      <p className="flex items-center gap-2 font-medium text-texto"><Monitor className="size-[18px]" aria-hidden /> {x.titulo}</p>
      <p className="mt-2 text-sm text-texto-suave">{nota}</p>
      <div className="mt-3 flex flex-col gap-2.5">
        {podeCompartilhar && (
          <button type="button" onClick={() => navigator.share({ url: location.href, title: "Glimpad" }).catch(() => {})}
            className="inline-flex items-center justify-center gap-2.5 rounded-md bg-primaria-forte px-5 py-3.5 text-[17px] font-semibold text-white transition-transform duration-150 active:scale-[0.97]">
            <Share2 className="size-5" aria-hidden /> {x.mandar}
          </button>
        )}
        <CopiarLargo idioma={idioma} rotulo={x.copiar} />
      </div>
      <a href={linkExe} className="mt-3 block text-sm text-texto-fraco hover:text-texto-suave">{x.baixar}</a>
    </div>
  );
}

/** Versão curta para a primeira tela do celular: compartilha se der, senão copia o link. */
export function BotaoMandar({ idioma }: { idioma: Idioma }) {
  const x = textosCelular[idioma];
  const [copiado, setCopiado] = useState(false);
  useEffect(() => {
    if (!copiado) return;
    const t = setTimeout(() => setCopiado(false), 2000);
    return () => clearTimeout(t);
  }, [copiado]);
  const mandar = () => {
    if (typeof navigator.share === "function") navigator.share({ url: location.href, title: "Glimpad" }).catch(() => {});
    else navigator.clipboard.writeText(location.href).then(() => setCopiado(true));
  };
  return (
    <button type="button" onClick={mandar} aria-live="polite"
      className="inline-flex w-full items-center justify-center gap-2.5 rounded-md bg-primaria-forte px-5 py-3.5 text-base font-semibold text-white transition-transform duration-150 active:scale-[0.97]">
      {copiado ? <Check className="size-5" aria-hidden /> : <Share2 className="size-5" aria-hidden />}
      {copiado ? (idioma === "pt" ? "Link copiado" : "Link copied") : x.mandar}
    </button>
  );
}

function CopiarLargo({ idioma, rotulo }: { idioma: Idioma; rotulo: string }) {
  const [copiado, setCopiado] = useState(false);
  useEffect(() => {
    if (!copiado) return;
    const t = setTimeout(() => setCopiado(false), 2000);
    return () => clearTimeout(t);
  }, [copiado]);
  return (
    <button type="button" onClick={() => navigator.clipboard.writeText(location.href).then(() => setCopiado(true))}
      className={`inline-flex items-center justify-center gap-2 rounded-md border bg-card px-5 py-3.5 text-[17px] font-semibold transition-transform duration-150 active:scale-[0.97] ${copiado ? "border-sucesso text-sucesso" : "border-borda-forte text-texto"}`}
      aria-live="polite">
      {copiado && <Check className="size-4" aria-hidden />}
      {copiado ? (idioma === "pt" ? "Link copiado" : "Link copied") : rotulo}
    </button>
  );
}
