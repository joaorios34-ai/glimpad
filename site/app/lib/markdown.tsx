// Markdown mínimo para as notas das releases e para a documentação:
// títulos (##, ###), listas (- e 1.), parágrafos, `código`, **negrito**, [links](url) e blocos ```.
import { Fragment, type ReactNode } from "react";

export function Markdown({ texto }: { texto: string }) {
  const blocos: ReactNode[] = [];
  const linhas = texto.replace(/\r/g, "").split("\n");
  let i = 0;
  while (i < linhas.length) {
    const l = linhas[i];
    if (!l.trim()) { i++; continue; }
    if (l.startsWith("```")) {
      const corpo: string[] = [];
      for (i++; i < linhas.length && !linhas[i].startsWith("```"); i++) corpo.push(linhas[i]);
      i++;
      blocos.push(<pre key={i} className="overflow-x-auto rounded-md border border-borda bg-card px-4 py-3 font-mono text-[13px]"><code>{corpo.join("\n")}</code></pre>);
      continue;
    }
    const titulo = /^(#{2,3})\s+(.*)$/.exec(l);
    if (titulo) {
      const Tag = titulo[1].length === 2 ? "h2" : "h3";
      blocos.push(<Tag key={i} id={ancora(titulo[2])} className="font-titulo text-xl font-semibold text-texto">{inline(titulo[2])}</Tag>);
      i++;
      continue;
    }
    if (/^(-|\d+\.)\s/.test(l)) {
      const numerada = /^\d+\./.test(l);
      const itens: string[] = [];
      while (i < linhas.length && /^(-|\d+\.)\s/.test(linhas[i])) itens.push(linhas[i++].replace(/^(-|\d+\.)\s+/, ""));
      const Lista = numerada ? "ol" : "ul";
      blocos.push(
        <Lista key={i} className={`${numerada ? "list-decimal" : "list-disc"} space-y-2 pl-5 marker:text-texto-fraco`}>
          {itens.map((t, k) => <li key={k}>{inline(t)}</li>)}
        </Lista>,
      );
      continue;
    }
    const par: string[] = [];
    while (i < linhas.length && linhas[i].trim() && !/^(#{2,3}\s|-\s|\d+\.\s|```)/.test(linhas[i])) par.push(linhas[i++]);
    blocos.push(<p key={i}>{inline(par.join(" "))}</p>);
  }
  return <div className="space-y-4 text-texto-suave">{blocos}</div>;
}

export function ancora(t: string): string {
  return t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function inline(t: string): ReactNode {
  const partes = t.split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g);
  return partes.map((p, k) => {
    if (p.startsWith("`")) return <code key={k} className="rounded bg-card px-1.5 py-0.5 font-mono text-[0.9em] text-texto">{p.slice(1, -1)}</code>;
    if (p.startsWith("**")) return <strong key={k} className="font-semibold text-texto">{p.slice(2, -2)}</strong>;
    const a = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(p);
    if (a) return <a key={k} href={a[2]} className="text-primaria-clara hover:underline">{a[1]}</a>;
    return <Fragment key={k}>{p}</Fragment>;
  });
}
