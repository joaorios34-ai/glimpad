// Duas línguas: português em "/" e inglês em "/en/". A página atual é mantida na troca.
export type Idioma = "pt" | "en";

export function idiomaDoCaminho(caminho: string): Idioma {
  return caminho === "/en" || caminho.startsWith("/en/") ? "en" : "pt";
}

/** Caminho da mesma página no outro idioma. */
export function caminhoNoIdioma(caminho: string, alvo: Idioma): string {
  const semPrefixo = idiomaDoCaminho(caminho) === "en" ? caminho.slice(3) || "/" : caminho;
  if (alvo === "pt") return semPrefixo;
  return semPrefixo === "/" ? "/en" : `/en${semPrefixo}`;
}

/** Link interno no idioma da página. */
export function link(idioma: Idioma, caminho: string): string {
  if (idioma === "pt") return caminho;
  return caminho === "/" ? "/en" : `/en${caminho}`;
}
