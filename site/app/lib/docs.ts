// Menu da documentação. Os mesmos endereços nos dois idiomas; só os nomes mudam.
export type PaginaDoc = { slug: string; pt: string; en: string };
export type GrupoDoc = { pt: string; en: string; paginas: PaginaDoc[] };

export const gruposDoc: GrupoDoc[] = [
  {
    pt: "Começar", en: "Get started",
    paginas: [
      { slug: "instalar", pt: "Instalar", en: "Install" },
      { slug: "parear", pt: "Parear o celular", en: "Pair your phone" },
      { slug: "virar-app", pt: "Virar app no iPhone", en: "Add to iPhone Home Screen" },
      { slug: "android", pt: "App para Android", en: "Android app" },
    ],
  },
  {
    pt: "Usar", en: "Use",
    paginas: [
      { slug: "quatro-telas", pt: "As quatro telas", en: "The four screens" },
      { slug: "atalhos", pt: "Atalhos", en: "Shortcuts" },
      { slug: "musica", pt: "Música", en: "Music" },
      { slug: "modo-noturno", pt: "Modo noturno e proteção de tela", en: "Night mode and screen saver" },
    ],
  },
  {
    pt: "Configurar", en: "Configure",
    paginas: [
      { slug: "administracao", pt: "Página de administração", en: "Admin page" },
      { slug: "config-json", pt: "config.json", en: "config.json" },
      { slug: "temperaturas", pt: "Temperaturas", en: "Temperatures" },
    ],
  },
  {
    pt: "Fora de casa", en: "Away from home",
    paginas: [{ slug: "tailscale", pt: "Tailscale com HTTPS", en: "Tailscale with HTTPS" }],
  },
  {
    pt: "Ajuda", en: "Help",
    paginas: [
      { slug: "problemas", pt: "Problemas comuns", en: "Common problems" },
      { slug: "desinstalar", pt: "Desinstalar e apagar tudo", en: "Uninstall and delete everything" },
    ],
  },
];

export const paginasDoc = gruposDoc.flatMap((g) => g.paginas);
