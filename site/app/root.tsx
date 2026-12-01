import { Links, Meta, Outlet, Scripts, ScrollRestoration, useLocation } from "react-router";
import "./app.css";
import { Moldura } from "./componentes/Moldura";
import { idiomaDoCaminho } from "./lib/idioma";
import NaoEncontrada from "./rotas/nao-encontrada";
import { versaoAtual } from "./lib/releases";

// Roda no build: a versão do rodapé vem da release mais recente.
export async function loader() {
  return { versao: (await versaoAtual()).numero };
}

export const links = () => [
  { rel: "preload", href: "/fontes/bricolage.woff2", as: "font", type: "font/woff2", crossOrigin: "anonymous" as const },
  // O mesmo ícone do app (app/public).
  { rel: "icon", href: "/icone.svg", type: "image/svg+xml" },
  { rel: "icon", href: "/icone-192.png", type: "image/png", sizes: "192x192" },
  { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const idioma = idiomaDoCaminho(useLocation().pathname);
  return (
    <html lang={idioma === "en" ? "en" : "pt-BR"}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="color-scheme" content="dark" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return (
    <Moldura>
      <Outlet />
    </Moldura>
  );
}

// Endereço que não existe: a mesma página do 404.
export function ErrorBoundary() {
  return (
    <Moldura>
      <NaoEncontrada />
    </Moldura>
  );
}
