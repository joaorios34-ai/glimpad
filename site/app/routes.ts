import { type RouteConfig, index, prefix, route } from "@react-router/dev/routes";
import { paginasDoc } from "./lib/docs";

// Cada página existe em português ("/...") e em inglês ("/en/..."), com o mesmo arquivo.
function paginas(id: string) {
  return [
    index("rotas/inicio.tsx", { id: `${id}-inicio` }),
    route("download", "rotas/download.tsx", { id: `${id}-download` }),
    route("docs", "rotas/docs.tsx", { id: `${id}-docs` }),
    ...paginasDoc.map((p) => route(`docs/${p.slug}`, "rotas/docs.tsx", { id: `${id}-docs-${p.slug}` })),
    route("novidades", "rotas/novidades.tsx", { id: `${id}-novidades` }),
    route("privacidade", "rotas/privacidade.tsx", { id: `${id}-privacidade` }),
    route("seguranca", "rotas/seguranca.tsx", { id: `${id}-seguranca` }),
    route("teste", "rotas/teste.tsx", { id: `${id}-teste` }),
    // Gerada no build e copiada para /404.html, que o Cloudflare Pages usa para endereço inexistente.
    route("404", "rotas/nao-encontrada.tsx", { id: `${id}-404` }),
  ];
}

export default [...paginas("pt"), ...prefix("en", paginas("en"))] satisfies RouteConfig;
