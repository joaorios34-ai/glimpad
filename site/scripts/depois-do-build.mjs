// Depois do build:
// 1. copia a página 404 para /404.html (o Cloudflare Pages mostra esse arquivo para endereço inexistente);
// 2. trava: o e-mail da área de teste só pode aparecer nos arquivos da rota /teste;
// 3. trava: nada de script, fonte ou estilo carregado de outro site.
import { copyFileSync, existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const RAIZ = "build/client";
const falhas = [];

if (!existsSync(`${RAIZ}/404/index.html`)) falhas.push("Faltou a página 404 no build.");
else copyFileSync(`${RAIZ}/404/index.html`, `${RAIZ}/404.html`);

function arquivos(pasta) {
  return readdirSync(pasta).flatMap((n) => {
    const c = join(pasta, n);
    return statSync(c).isDirectory() ? arquivos(c) : [c];
  });
}
const todos = arquivos(RAIZ).map((c) => ({ caminho: relative(RAIZ, c).split(sep).join("/"), conteudo: readFileSync(c) }));

const email = process.env.GLIMPAD_EMAIL_TESTE?.trim();
if (email) {
  const permitido = (c) => /^(en\/)?teste(\/index\.html|\.data)$/.test(c);
  for (const { caminho, conteudo } of todos) {
    if (conteudo.includes(email) && !permitido(caminho)) falhas.push(`O e-mail de teste apareceu fora de /teste: ${caminho}`);
  }
}

// Recursos de fora: <script src>, <link href> e @import/url() apontando para outro host.
const externo = /(<script[^>]+src=["']https?:|<link[^>]+href=["']https?:|@import\s+url\(["']?https?:|url\(["']?https?:)/i;
for (const { caminho, conteudo } of todos) {
  if (/\.(html|css)$/.test(caminho) && externo.test(conteudo.toString())) falhas.push(`Recurso de outro site em ${caminho}`);
}

if (falhas.length) {
  console.error(falhas.join("\n"));
  process.exit(1);
}
console.log(`Build conferido: ${todos.length} arquivos, 404.html pronto${email ? ", e-mail só em /teste" : ""}.`);
