import { useIdioma } from "~/componentes/Moldura";

const titulos = { pt: "Menos cliques. Seu PC no celular ao lado.", en: "Fewer clicks. Your PC on the phone next to it." } as const;

export function meta({ location }: { location: { pathname: string } }) {
  const t = location.pathname.startsWith("/en") ? titulos.en : titulos.pt;
  return [{ title: `${t} · Glimpad` }];
}

// Etapa 1: só a estrutura. O conteúdo do Figma entra na etapa 3.
export default function Pagina() {
  const idioma = useIdioma();
  return (
    <section className="mx-auto max-w-[1440px] px-4 py-16 md:px-[72px]">
      <h1 className="font-titulo text-4xl font-bold">{titulos[idioma]}</h1>
    </section>
  );
}
