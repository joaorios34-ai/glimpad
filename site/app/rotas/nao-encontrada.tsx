import { ArrowRight, House } from "lucide-react";
import { Link } from "react-router";
import { useIdioma } from "~/componentes/Moldura";
import { Botao } from "~/componentes/ui";
import { link } from "~/lib/idioma";

const t = {
  pt: {
    rotulo: "Erro 404",
    titulo: "Esta página não existe",
    texto: "O endereço pode estar digitado errado, ou a página mudou de lugar. Tente por aqui:",
    inicio: "Ir para o início",
    docs: "Ver a documentação",
    talvez: "Talvez você procure",
    atalhos: [["/download", "Baixar para Windows →"], ["/docs/parear", "Parear o celular →"], ["/novidades", "Novidades →"]],
  },
  en: {
    rotulo: "Error 404",
    titulo: "This page doesn't exist",
    texto: "The address may be mistyped, or the page has moved. Try one of these:",
    inicio: "Go to the home page",
    docs: "Read the docs",
    talvez: "Maybe you're looking for",
    atalhos: [["/download", "Download for Windows →"], ["/docs/parear", "Pair your phone →"], ["/novidades", "What's new →"]],
  },
} as const;

export function meta({ location }: { location: { pathname: string } }) {
  const x = location.pathname.startsWith("/en") ? t.en : t.pt;
  return [{ title: `${x.titulo} · Glimpad` }, { name: "robots", content: "noindex" }];
}

export default function NaoEncontrada() {
  const idioma = useIdioma();
  const x = t[idioma];
  return (
    <div className="mx-auto w-full max-w-[880px] px-4 pb-20 pt-16 md:px-0 md:pb-36 md:pt-28">
      <div className="max-w-[640px]">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-texto-fraco">{x.rotulo}</p>
        <h1 className="mt-4 font-titulo text-[30px] font-bold leading-[1.1] md:text-[44px]">{x.titulo}</h1>
        <p className="mt-4 text-[19px] leading-[1.5] text-texto-suave">{x.texto}</p>
        <div className="mt-6 flex flex-col gap-3 md:flex-row">
          <Botao para={link(idioma, "/")} icone={<House className="size-5" aria-hidden />}>{x.inicio}</Botao>
          <Botao para={link(idioma, "/docs")} tipo="secundario" icone={<ArrowRight className="size-5" aria-hidden />}>{x.docs}</Botao>
        </div>
        <p className="mt-10 text-xs font-semibold uppercase tracking-[0.08em] text-texto-fraco">{x.talvez}</p>
        <ul className="mt-3 flex flex-col gap-3 text-sm md:flex-row md:gap-5">
          {x.atalhos.map(([para, nome]) => <li key={para}><Link to={link(idioma, para)} className="text-primaria-clara hover:underline">{nome}</Link></li>)}
        </ul>
      </div>
    </div>
  );
}
