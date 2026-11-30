// Primeira tela: antes e depois, com a luz da tarefa e a câmera guiada pela rolagem (CSS em app.css).
import { useState } from "react";
import { Download, Pause, ShieldCheck } from "lucide-react";
import { Link } from "react-router";
import { BotaoMandar } from "./interativos";
import { Botao } from "./ui";
import { link, type Idioma } from "~/lib/idioma";

type Tarefa = "musica" | "suspender" | "programa" | "temperatura";
const ordem: Tarefa[] = ["musica", "suspender", "programa", "temperatura"];

const t = {
  pt: {
    titulo: "Menos cliques. Seu PC no celular ao lado.",
    abas: { musica: "Pausar a música", suspender: "Suspender o PC", programa: "Abrir um programa", temperatura: "Ver a temperatura" },
    antes: "Com teclado e mouse",
    depois: "Com o Glimpad",
    passos: {
      musica: ["Alt+Tab até o app de música", "Clicar em pausar", "Alt+Tab de volta para o jogo"],
      suspender: ["Abrir o menu Iniciar", "Clicar em Energia", "Clicar em Suspender"],
      programa: ["Abrir o menu Iniciar", "Digitar o nome do programa", "Apertar Enter"],
      temperatura: ["Ctrl+Shift+Esc", "Abrir Desempenho", "Escolher GPU, com o jogo minimizado"],
    },
    resultado: { musica: "1 toque, sem sair do jogo", suspender: "2 toques: o segundo confirma", programa: "1 toque", temperatura: "0 toques: já está na tela" },
    custo: { musica: "Você sai do jogo duas vezes.", suspender: "Três cliques, e o mouse longe de onde você estava.", programa: "Você para o que estava fazendo para procurar.", temperatura: "E o jogo fica minimizado enquanto você olha." },
    nota: { musica: "Teclados com teclas de mídia já pausam a música com um toque.", suspender: "", programa: "", temperatura: "" },
    passosQtd: "3 passos",
    baixar: "Baixar para Windows",
    aviso: "O Windows vai avisar que não conhece o instalador. É normal: ",
    vejaOQue: "veja o que fazer →",
    fatos: (mb: string) => `${mb} · Windows 10 ou 11 + iPhone · grátis, open source · Android em breve`,
    exemplo: "Exemplo · dados de demonstração",
    cenaAlt: "Ilustração: monitor com um jogo e, ao lado, o celular deitado com o painel do Glimpad",
    tela: { nav: ["Início", "Apps & Sites", "PC", "Música"], playlist: "Playlist do dia", suspender: "Suspender o PC?", confirmar: "Toque de novo para confirmar" },
  },
  en: {
    titulo: "Fewer clicks. Your PC on the phone next to it.",
    abas: { musica: "Pause the music", suspender: "Put the PC to sleep", programa: "Open a program", temperatura: "Check the temperature" },
    antes: "With keyboard and mouse",
    depois: "With Glimpad",
    passos: {
      musica: ["Alt+Tab to the music app", "Click pause", "Alt+Tab back to the game"],
      suspender: ["Open the Start menu", "Click Power", "Click Sleep"],
      programa: ["Open the Start menu", "Type the program name", "Press Enter"],
      temperatura: ["Ctrl+Shift+Esc", "Open Performance", "Pick GPU, with the game minimized"],
    },
    resultado: { musica: "1 tap, without leaving the game", suspender: "2 taps: the second confirms", programa: "1 tap", temperatura: "0 taps: it's already on screen" },
    custo: { musica: "You leave the game twice.", suspender: "Three clicks, and the mouse far from where you were.", programa: "You stop what you were doing to search.", temperatura: "And the game stays minimized while you look." },
    nota: { musica: "Keyboards with media keys already pause music with one press.", suspender: "", programa: "", temperatura: "" },
    passosQtd: "3 steps",
    baixar: "Download for Windows",
    aviso: "Windows will warn that it doesn't know the installer. That's normal: ",
    vejaOQue: "see what to do →",
    fatos: (mb: string) => `${mb} · Windows 10 or 11 + iPhone · free, open source · Android coming soon`,
    exemplo: "Example · demo data",
    cenaAlt: "Illustration: a monitor with a game and, next to it, the phone lying sideways with the Glimpad panel",
    tela: { nav: ["Home", "Apps & Sites", "PC", "Music"], playlist: "Daily playlist", suspender: "Put the PC to sleep?", confirmar: "Tap again to confirm" },
  },
} as const;

// Cor da luz atrás do celular, por tarefa.
const luzes: Record<Tarefa, string> = {
  musica: "radial-gradient(closest-side, #7c3aedcc, transparent)",
  programa: "radial-gradient(closest-side, #0369a1d0, transparent)",
  temperatura: "radial-gradient(closest-side, #c2410cc0, transparent)",
  suspender: "radial-gradient(closest-side, #1e293b55, transparent)",
};

export function PrimeiraTela({ idioma, tamanho, urlExe }: { idioma: Idioma; tamanho: string; urlExe: string }) {
  const x = t[idioma];
  const [tarefa, setTarefa] = useState<Tarefa>("musica");

  const abas = (
    <div role="tablist" aria-label={x.titulo} className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
      {ordem.map((k) => (
        <button key={k} role="tab" type="button" aria-selected={tarefa === k} onClick={() => setTarefa(k)}
          className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-transform duration-150 active:scale-[0.97] md:text-[15px] ${tarefa === k ? "border-primaria bg-primaria/12 text-texto" : "border-borda text-texto-suave hover:text-texto"}`}>
          {x.abas[k]}
        </button>
      ))}
    </div>
  );

  const antes = (
    <div className="flex flex-col rounded-lg border border-borda bg-card p-5 md:p-[18px] md:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.08em] text-texto-fraco">{x.antes}</p>
      <p className="mt-1 font-titulo text-[26px] font-bold leading-none md:text-[36px]">{x.passosQtd}</p>
      <ol className="mt-4 space-y-3">
        {x.passos[tarefa].map((p, i) => (
          <li key={`${tarefa}-${i}`} className="flex items-center gap-3 text-texto-suave">
            <span className="grid size-7 shrink-0 place-items-center rounded-[6px] border border-borda-forte text-xs">{i + 1}</span>
            <span className="relative">{p}<span className="passo-risco absolute inset-x-0 top-1/2 h-[1.5px] bg-texto-suave" data-n={i + 1} aria-hidden /></span>
          </li>
        ))}
      </ol>
      <div className="mt-auto border-t border-borda pt-3 max-md:mt-4">
        <p className="text-texto">{x.custo[tarefa]}</p>
        {x.nota[tarefa] && <p className="mt-1 text-sm text-texto-suave">{x.nota[tarefa]}</p>}
      </div>
    </div>
  );

  const depois = (
    <div className="flex flex-col rounded-lg border border-primaria bg-card p-4 md:p-[18px] md:px-[22px]">
      <p className="text-xs font-semibold uppercase tracking-[0.08em] text-primaria-clara">{x.depois}</p>
      <p className="mt-1 font-titulo text-[24px] font-bold leading-[1.05] md:text-[36px]">{x.resultado[tarefa]}</p>
      <Cena idioma={idioma} tarefa={tarefa} />
    </div>
  );

  return (
    <section className="cena-rolagem">
      <div className="cena-palco mx-auto flex max-w-[1440px] flex-col gap-3 px-4 pb-6 pt-2 md:gap-2.5 md:px-[72px] md:pt-3">
        <h1 className="font-titulo text-[30px] font-bold leading-[1.05] tracking-[-0.02em] md:text-[clamp(40px,4.4vw,64px)]">{x.titulo}</h1>
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          {abas}
          <div className="hidden flex-col items-end gap-1.5 md:flex">
            <Botao para={urlExe} icone={<Download className="size-5" aria-hidden />}>{x.baixar}</Botao>
            <p className="text-sm text-texto-suave">{x.fatos(tamanho)}</p>
            <p className="flex items-center gap-1.5 text-sm text-texto-suave">
              <ShieldCheck className="size-3.5" aria-hidden />{x.aviso}
              <Link to={link(idioma, "/download")} className="text-primaria-clara hover:underline">{x.vejaOQue}</Link>
            </p>
          </div>
          <div className="md:hidden"><BotaoMandar idioma={idioma} /></div>
        </div>
        <div className="grid gap-3 md:grid-cols-[1fr_1.75fr] md:gap-4">
          <div className="order-2 md:order-1">{antes}</div>
          <div className="order-1 md:order-2">{depois}</div>
        </div>
      </div>
    </section>
  );
}

function Cena({ idioma, tarefa }: { idioma: Idioma; tarefa: Tarefa }) {
  const x = t[idioma];
  return (
    <div className="cena-quadro relative mt-3 overflow-hidden rounded-[14px]">
      <div className="cena-camera absolute inset-0">
        {/* Foto ilustrativa gerada por IA (origem em /imagens/cena.webp.json). Recorte igual ao do Figma. */}
        <img src="/imagens/cena.webp" alt={x.cenaAlt} width={1672} height={941} decoding="async"
          className="cena-foto absolute max-w-none" />
        {/* Monitor apaga ao suspender. */}
        <div className="cena-monitor cena-luz absolute inset-y-0 left-0 bg-black/85" data-ativa={tarefa === "suspender"} aria-hidden />
        {ordem.map((k) => (
          <div key={k} className="cena-luz pointer-events-none absolute mix-blend-screen" data-ativa={tarefa === k}
            style={{ left: "8%", top: "-20%", width: "80%", height: "140%", background: luzes[k] }} aria-hidden />
        ))}
        {/* Vidro e tela do celular, desenhados por cima da área verde da foto. */}
        <div className="cena-vidro absolute bg-[#05070c]" aria-hidden />
        <div className="cena-tela absolute overflow-hidden bg-fundo [container-type:inline-size]" aria-hidden>
          <TelaDoPainel tarefa={tarefa} idioma={idioma} />
        </div>
      </div>
      <p className="absolute bottom-2 left-2 rounded-full border border-borda-forte bg-fundo/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-texto-suave md:text-[11px]">{x.exemplo}</p>
    </div>
  );
}

/** A tela do app em miniatura. Tamanhos em cqw para acompanhar o tamanho da cena. */
function TelaDoPainel({ tarefa, idioma }: { tarefa: Tarefa; idioma: Idioma }) {
  const x = t[idioma].tela;
  const ativaNav = { musica: 3, suspender: 2, programa: 1, temperatura: 2 }[tarefa];
  return (
    <div className="flex h-full flex-col p-[3cqw] text-[2.6cqw] text-texto">
      <div className="flex gap-[2cqw] text-[2.2cqw] text-texto-suave">
        {x.nav.map((n, i) => <span key={n} className={`rounded-full px-[1.6cqw] py-[0.5cqw] ${i === ativaNav ? "bg-card text-texto" : ""}`}>{n}</span>)}
      </div>
      <div className="relative mt-[2.5cqw] flex-1">
        <div className="cena-estado absolute inset-0 flex items-center gap-[3cqw]" data-ativa={tarefa === "musica"}>
          <div className="aspect-square h-full rounded-[2cqw] bg-gradient-to-br from-[#7c3aed] to-[#6366f1]" />
          <div className="min-w-0 flex-1">
            <p className="text-[4cqw] font-semibold leading-tight">Lo-fi para estudar</p>
            <p className="text-[2.6cqw] text-texto-suave">{x.playlist}</p>
            <div className="mt-[2cqw] h-[0.6cqw] rounded-full bg-borda"><div className="h-full w-[42%] rounded-full bg-texto" /></div>
          </div>
          <div className="cena-toque grid size-[11cqw] shrink-0 place-items-center rounded-full bg-white text-fundo"><Pause className="size-[5cqw]" fill="currentColor" /></div>
        </div>
        <div className="cena-estado absolute inset-0 flex flex-col items-center justify-center gap-[2cqw]" data-ativa={tarefa === "suspender"}>
          <p className="text-[4cqw] font-semibold">{x.suspender}</p>
          <span className="cena-toque rounded-[2cqw] bg-primaria px-[4cqw] py-[1.6cqw] text-[3cqw] font-semibold">{x.confirmar}</span>
        </div>
        <div className="cena-estado absolute inset-0 grid grid-cols-4 gap-[1.6cqw]" data-ativa={tarefa === "programa"}>
          {["#0369a1", "#c2410c", "#7e22ce", "#15803d", "#0f766e", "#1e293b", "#6366f1", "#334155"].map((c, i) => (
            <div key={c} className={`rounded-[2cqw] ${i === 0 ? "cena-toque" : ""}`} style={{ background: c }} />
          ))}
        </div>
        <div className="cena-estado absolute inset-0 grid grid-cols-2 gap-[1.6cqw]" data-ativa={tarefa === "temperatura"}>
          {[["CPU", "52 °C"], ["GPU", "61 °C"], ["RAM", "57%"], ["Disco", "44%"]].map(([n, v]) => (
            <div key={n} className="rounded-[2cqw] bg-card px-[2.4cqw] py-[1.6cqw]">
              <p className="text-[2.6cqw] text-texto-suave">{n}</p>
              <p className="text-[5cqw] font-semibold text-[#fdba74]">{v}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
