// Serve o build no próprio PC, do jeito do Cloudflare Pages: /pasta -> /pasta/index.html e 404.html no resto.
// Uso: node scripts/servir-build.mjs  (só 127.0.0.1)
import { createServer } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { join, extname, normalize } from "node:path";

const RAIZ = join(import.meta.dirname, "..", "build", "client");
const TIPOS = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".txt": "text/plain; charset=utf-8", ".data": "text/x-script" };
const PORTA = Number(process.env.PORTA ?? 4173);

createServer((req, res) => {
  const caminho = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([\\/])+/, "");
  let arquivo = join(RAIZ, caminho);
  if (!arquivo.startsWith(RAIZ)) { res.writeHead(400); return res.end(); }
  if (existsSync(arquivo) && statSync(arquivo).isDirectory()) arquivo = join(arquivo, "index.html");
  let status = 200;
  if (!existsSync(arquivo)) { arquivo = join(RAIZ, "404.html"); status = 404; }
  res.writeHead(status, { "Content-Type": TIPOS[extname(arquivo)] ?? "application/octet-stream" });
  res.end(readFileSync(arquivo));
}).listen(PORTA, "127.0.0.1", () => console.log(`http://127.0.0.1:${PORTA}`));
