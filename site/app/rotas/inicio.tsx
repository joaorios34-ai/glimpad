import { Download, Share2 } from "lucide-react";
import { Link } from "react-router";
import { useIdioma } from "~/componentes/Moldura";
import { PrimeiraTela } from "~/componentes/PrimeiraTela";
import { BlocoCelular } from "~/componentes/interativos";
import { Botao, Conteudo, GITHUB } from "~/componentes/ui";
import { link, type Idioma } from "~/lib/idioma";
import { tamanhoMB, versaoAtual } from "~/lib/releases";
import type { Route } from "./+types/inicio";

export async function loader() {
  const v = await versaoAtual();
  if (!v.instalador) throw new Error("A release mais recente não tem o instalador.");
  return { numero: v.numero, bytes: v.instalador.bytes, url: v.instalador.url, nome: v.instalador.nome };
}

const t = {
  pt: {
    meta: "Glimpad: o painel do seu PC no celular",
    descricao: "Controle e acompanhe o PC pelo iPhone deitado ao lado do monitor. Grátis, open source, sem conta e sem nuvem.",
    telasRotulo: "O painel",
    telasTitulo: "Quatro telas, tudo o que você usa no dia a dia.",
    telasTexto: "O celular fica deitado ao lado do monitor, com a tela sempre acesa e sem deixar marcas.",
    telas: [
      ["inicio", "Início", "Hora, música tocando, temperaturas e seus atalhos favoritos."],
      ["apps", "Apps & Sites", "Programas, pastas e sites que você escolhe no PC, com ícone e cor."],
      ["pc", "PC", "Uso e temperatura de CPU, GPU, RAM e disco, Wi-Fi, Bluetooth e energia. As temperaturas pedem o LibreHardwareMonitor, que é grátis."],
      ["musica", "Música", "Capa, controles e volume de qualquer app de música do Windows."],
    ],
    exemplo: "Exemplo · dados de demonstração",
    instalarRotulo: "Começar",
    instalarTitulo: "Três passos e o celular vira o painel do seu PC.",
    instalarTexto: "Uns cinco minutos do download ao primeiro toque.",
    passos: [
      ["Baixe e instale", "Um instalador para Windows que já traz tudo o que precisa e não pede senha de administrador."],
      ["Pareie pelo QR", "No fim da instalação, o PC abre sozinho a página com o QR code. Aponte a câmera do iPhone para ele e o celular entra."],
      ["Ponha na tela de início", "No Safari, Compartilhar > Adicionar à Tela de Início. Abre em tela cheia, como um app, e fica sempre aceso."],
    ],
    passo1Nota: "O aviso aparece em duas telas porque o instalador ainda não tem assinatura digital paga. O código é aberto, e o arquivo pode ser conferido na página de download.",
    passo2Notas: ["O celular precisa estar no mesmo Wi-Fi do PC, ou no Tailscale (uma rede privada grátis para usar fora de casa).", "Se o Windows perguntar sobre o Firewall, permita em redes privadas."],
    windows: { titulo: "O Windows protegeu o computador", mais: "① Mais informações", app: "Aplicativo", executar: "② Executar assim mesmo" },
    ios: { compartilhar: "① Compartilhar", adicionar: "②  Adicionar à Tela de Início" },
    baixar: "Baixar para Windows",
    guia: "Guia completo na documentação →",
    fora: "Fora de casa? Use o Tailscale →",
    privRotulo: "Privacidade",
    privTitulo: "O que vai para a internet: praticamente nada.",
    privTexto: "Sem conta, sem nuvem, sem telemetria. O painel conversa só com os celulares que você parear.",
    linhas: [
      ["Suas configurações e atalhos", "Ficam só no seu PC", "nada"],
      ["Aparelhos pareados", "O PC guarda só uma impressão (hash) de cada acesso", "nada"],
      ["CPU, RAM, temperatura, rede, Bluetooth", "Lidos na hora e mostrados no seu celular. Fora de casa, pelo Tailscale, vão criptografados", "nada"],
      ["A música que está tocando", "Lida na hora e descartada", "nada"],
      ["Analytics, anúncios, relatórios de erro", "Nenhum tipo de rastreamento", "não existem"],
    ],
    capa: ["Capa em alta resolução", "Opcional e desligada: busca a capa no iTunes se você ligar", "nome da música → Apple"],
    politica: "Política de privacidade completa →",
    abertoRotulo: "Open source",
    abertoTitulo: "Grátis e com o código aberto.",
    abertoTexto: "Licença MIT. Você pode ler cada linha, conferir o que o painel faz e ajudar a melhorar.",
    colunas: [
      ["Ler o código", "Servidor em Node e app em React.", "github.com/joaorios34-ai/glimpad", GITHUB],
      ["Avisar de um erro", "Conte o que aconteceu e a versão.", "Abrir um aviso no GitHub →", `${GITHUB}/issues/new`],
      ["Falha de segurança?", "Avise em particular, sem expor ninguém.", "Como avisar →", "/seguranca"],
    ],
    fimTitulo: "Seu celular já está ao lado do PC. Falta o painel.",
    fimFatos: "Uns cinco minutos do download ao primeiro toque · não pede senha de administrador · Windows 10 ou 11 e iPhone com Safari",
    fimAviso: "O Windows vai avisar que não conhece o instalador. É normal: Mais informações > Executar assim mesmo.",
    notaCelular: "O instalador é para Windows. Mande o link para você mesmo e abra no PC.",
  },
  en: {
    meta: "Glimpad: your PC's panel on your phone",
    descricao: "Control and monitor your PC from an iPhone lying next to the monitor. Free, open source, no account and no cloud.",
    telasRotulo: "The panel",
    telasTitulo: "Four screens, everything you use every day.",
    telasTexto: "The phone lies next to the monitor, with the screen always on and without burn-in.",
    telas: [
      ["inicio", "Home", "The time, the music playing, temperatures and your favorite shortcuts."],
      ["apps", "Apps & Sites", "Programs, folders and sites you choose on the PC, with icon and color."],
      ["pc", "PC", "CPU, GPU, RAM and disk usage and temperature, Wi-Fi, Bluetooth and power. Temperatures need LibreHardwareMonitor, which is free."],
      ["musica", "Music", "Cover, controls and volume for any music app on Windows."],
    ],
    exemplo: "Example · demo data",
    instalarRotulo: "Get started",
    instalarTitulo: "Three steps and your phone becomes your PC's panel.",
    instalarTexto: "About five minutes from download to the first tap.",
    passos: [
      ["Download and install", "One Windows installer that brings everything it needs and doesn't ask for an administrator password."],
      ["Pair with the QR code", "At the end of the installation, the PC opens the page with the QR code by itself. Point the iPhone camera at it and the phone is in."],
      ["Add it to the Home Screen", "In Safari, Share > Add to Home Screen. It opens full screen, like an app, and stays on."],
    ],
    passo1Nota: "The warning comes in two screens because the installer doesn't have a paid digital signature yet. The code is open, and the file can be verified on the download page.",
    passo2Notas: ["The phone has to be on the same Wi-Fi as the PC, or on Tailscale (a free private network to use it away from home).", "If Windows asks about the Firewall, allow it on private networks."],
    windows: { titulo: "Windows protected your PC", mais: "① More info", app: "App", executar: "② Run anyway" },
    ios: { compartilhar: "① Share", adicionar: "②  Add to Home Screen" },
    baixar: "Download for Windows",
    guia: "Full guide in the docs →",
    fora: "Away from home? Use Tailscale →",
    privRotulo: "Privacy",
    privTitulo: "What goes to the internet: almost nothing.",
    privTexto: "No account, no cloud, no telemetry. The panel only talks to the phones you pair.",
    linhas: [
      ["Your settings and shortcuts", "Stay only on your PC", "nothing"],
      ["Paired devices", "The PC keeps only a fingerprint (hash) of each access", "nothing"],
      ["CPU, RAM, temperature, network, Bluetooth", "Read on the spot and shown on your phone. Away from home, through Tailscale, they go encrypted", "nothing"],
      ["The music playing", "Read on the spot and discarded", "nothing"],
      ["Analytics, ads, error reports", "No tracking of any kind", "don't exist"],
    ],
    capa: ["High-resolution cover art", "Optional and off: fetches the cover from iTunes if you turn it on", "song name → Apple"],
    politica: "Full privacy policy →",
    abertoRotulo: "Open source",
    abertoTitulo: "Free and open source.",
    abertoTexto: "MIT license. You can read every line, check what the panel does and help improve it.",
    colunas: [
      ["Read the code", "Node server and React app.", "github.com/joaorios34-ai/glimpad", GITHUB],
      ["Report a bug", "Tell what happened and the version.", "Open an issue on GitHub →", `${GITHUB}/issues/new`],
      ["Security issue?", "Report it privately, without exposing anyone.", "How to report →", "/seguranca"],
    ],
    fimTitulo: "Your phone is already next to the PC. It just needs the panel.",
    fimFatos: "About five minutes from download to the first tap · no administrator password · Windows 10 or 11 and iPhone with Safari",
    fimAviso: "Windows will warn that it doesn't know the installer. That's normal: More info > Run anyway.",
    notaCelular: "The installer is for Windows. Send the link to yourself and open it on the PC.",
  },
} as const;

export function meta({ location }: Route.MetaArgs) {
  const x = location.pathname.startsWith("/en") ? t.en : t.pt;
  return [{ title: x.meta }, { name: "description", content: x.descricao }];
}

function Cabecalho({ rotulo, titulo, texto }: { rotulo: string; titulo: string; texto: string }) {
  return (
    <div className="max-w-[1100px]">
      <p className="text-xs font-semibold uppercase tracking-[0.08em] text-primaria-clara">{rotulo}</p>
      <h2 className="mt-3 font-titulo text-[30px] font-bold leading-[1.1] md:text-[44px] md:leading-[1.06]">{titulo}</h2>
      <p className="mt-3 max-w-[760px] text-base text-texto-suave md:text-[19px] md:leading-[1.5]">{texto}</p>
    </div>
  );
}

export default function Inicio({ loaderData }: Route.ComponentProps) {
  const idioma = useIdioma();
  const x = t[idioma];
  const tamanho = tamanhoMB(loaderData.bytes, idioma);
  return (
    <>
      <PrimeiraTela idioma={idioma} tamanho={tamanho} urlExe={loaderData.url} />

      <section className="py-14 md:py-20">
        <Conteudo>
          <Cabecalho rotulo={x.telasRotulo} titulo={x.telasTitulo} texto={x.telasTexto} />
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {x.telas.map(([arquivo, nome, texto]) => (
              <figure key={arquivo} className="rounded-lg border border-borda bg-card p-4 md:p-6">
                <img src={`/imagens/tela-${arquivo}.webp`} alt={nome} width={1184} height={548} loading="lazy" decoding="async" className="w-full rounded-md" />
                <figcaption className="mt-4">
                  <span className="block font-titulo text-xl font-semibold">{nome}</span>
                  <span className="mt-1.5 block text-texto-suave">{texto}</span>
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="mt-4 inline-block rounded-full border border-borda-forte px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-texto-suave">{x.exemplo}</p>
        </Conteudo>
      </section>

      <section className="py-14 md:py-20">
        <Conteudo>
          <Cabecalho rotulo={x.instalarRotulo} titulo={x.instalarTitulo} texto={x.instalarTexto} />
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {x.passos.map(([titulo, texto], i) => (
              <li key={titulo} className="flex flex-col gap-3 rounded-lg border border-borda bg-card p-5 md:p-6">
                <span className={`grid size-11 place-items-center rounded-full border text-lg font-semibold ${i === 0 ? "border-primaria bg-primaria text-white" : "border-borda-forte"}`}>{i + 1}</span>
                <h3 className="font-titulo text-[26px] font-semibold leading-tight">{titulo}</h3>
                <p className="text-texto-suave">{texto}</p>
                {i === 0 && <AvisoWindows idioma={idioma} nome={loaderData.nome} nota={x.passo1Nota} />}
                {i === 1 && (
                  <div className="space-y-2 border-l border-borda-forte pl-3 text-sm text-texto-suave">
                    {x.passo2Notas.map((n) => <p key={n}>{n}</p>)}
                  </div>
                )}
                {i === 2 && <IlustracaoIos idioma={idioma} />}
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center">
            <div className="hidden md:block"><Botao para={loaderData.url} icone={<Download className="size-5" aria-hidden />}>{x.baixar}</Botao></div>
            <Link to={link(idioma, "/docs/instalar")} className="text-primaria-clara hover:underline">{x.guia}</Link>
            <Link to={link(idioma, "/docs/tailscale")} className="text-primaria-clara hover:underline">{x.fora}</Link>
          </div>
        </Conteudo>
      </section>

      <section className="py-14 md:py-20">
        <Conteudo>
          <Cabecalho rotulo={x.privRotulo} titulo={x.privTitulo} texto={x.privTexto} />
          <div className="mt-8 overflow-hidden rounded-lg border border-borda bg-card p-2 md:p-7">
            {x.linhas.map(([dado, detalhe, resposta], i) => (
              <div key={dado} className={`flex items-center gap-4 px-3 py-4 md:px-0 ${i ? "border-t border-borda" : ""}`}>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{dado}</p>
                  <p className="text-sm text-texto-suave">{detalhe}</p>
                </div>
                <span className="shrink-0 text-sm font-semibold text-texto-suave md:text-base">{resposta}</span>
              </div>
            ))}
            <div className="mt-2 flex flex-col gap-1 rounded-md border border-primaria bg-primaria/12 px-4 py-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="font-medium">{x.capa[0]}</p>
                <p className="text-sm text-texto-suave">{x.capa[1]}</p>
              </div>
              <span className="font-semibold text-primaria-clara">{x.capa[2]}</span>
            </div>
          </div>
          <Link to={link(idioma, "/privacidade")} className="mt-4 inline-block text-primaria-clara hover:underline">{x.politica}</Link>
        </Conteudo>
      </section>

      <section className="py-14 md:py-20">
        <Conteudo>
          <Cabecalho rotulo={x.abertoRotulo} titulo={x.abertoTitulo} texto={x.abertoTexto} />
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {x.colunas.map(([titulo, texto, rotulo, para]) => (
              <div key={titulo} className="rounded-lg border border-borda p-5">
                <p className="font-medium">{titulo}</p>
                <p className="mt-1 text-sm text-texto-suave">{texto}</p>
                {para.startsWith("/")
                  ? <Link to={link(idioma, para)} className="mt-3 inline-block text-sm text-primaria-clara hover:underline">{rotulo}</Link>
                  : <a href={para} className="mt-3 inline-block break-all text-sm text-primaria-clara hover:underline">{rotulo}</a>}
              </div>
            ))}
          </div>
        </Conteudo>
      </section>

      <section className="py-16 md:py-24">
        <Conteudo className="flex flex-col items-center text-center">
          <h2 className="max-w-[900px] font-titulo text-[30px] font-bold leading-[1.1] md:text-[44px]">{x.fimTitulo}</h2>
          <div className="mt-6 hidden md:block"><Botao para={loaderData.url} icone={<Download className="size-5" aria-hidden />}>{x.baixar}</Botao></div>
          <div className="mt-6 w-full text-left md:hidden"><BlocoCelular idioma={idioma} nota={x.notaCelular} linkExe={loaderData.url} /></div>
          <p className="mt-4 text-sm text-texto-suave">{x.fimFatos}</p>
          <p className="mt-1 hidden text-sm text-texto-fraco md:block">{x.fimAviso}</p>
        </Conteudo>
      </section>
    </>
  );
}

function AvisoWindows({ idioma, nome, nota }: { idioma: Idioma; nome: string; nota: string }) {
  const w = t[idioma].windows;
  return (
    <>
      <div className="space-y-2" aria-hidden>
        <div className="rounded-[10px] bg-[#005ca6] px-3 py-2.5 text-white">
          <p className="text-sm font-semibold">{w.titulo}</p>
          <p className="mt-1 text-xs underline">{w.mais}</p>
        </div>
        <div className="rounded-[10px] bg-[#005ca6] px-3 py-2.5 text-white">
          <p className="text-sm font-semibold">{w.titulo}</p>
          <p className="mt-1 text-xs">{w.app}: {nome}</p>
          <span className="mt-1.5 inline-block rounded border border-white/80 bg-white/10 px-2.5 py-1 text-xs font-semibold">{w.executar}</span>
        </div>
      </div>
      <p className="text-sm text-texto-fraco">{nota}</p>
    </>
  );
}

function IlustracaoIos({ idioma }: { idioma: Idioma }) {
  const i = t[idioma].ios;
  return (
    <div className="space-y-2 rounded-[14px] bg-[#f2f2f7] p-3 text-black" aria-hidden>
      <div className="flex items-center justify-between rounded-[10px] bg-white px-3 py-2 text-xs text-[#3c3c43]">
        <span>nome-do-pc:3000</span>
        <span className="flex items-center gap-1.5 font-semibold text-[#007aff]">{i.compartilhar} <Share2 className="size-4" /></span>
      </div>
      <div className="flex items-center justify-between rounded-[10px] bg-white px-3 py-2.5 text-[13px]">
        <span>{i.adicionar}</span>
        <span className="grid size-[18px] place-items-center rounded-[4px] border-[1.5px] border-[#3c3c43] text-[13px] font-semibold">+</span>
      </div>
    </div>
  );
}
