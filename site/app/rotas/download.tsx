import { Check, Download as IconeDownload, QrCode } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { useIdioma } from "~/componentes/Moldura";
import { BlocoCelular, Copiar } from "~/componentes/interativos";
import { Botao, Conteudo, GITHUB } from "~/componentes/ui";
import { link, type Idioma } from "~/lib/idioma";
import { APK_TESTE, dataPorExtenso, tamanhoMB, versaoAtual } from "~/lib/releases";
import type { Route } from "./+types/download";

export async function loader() {
  return { v: await versaoAtual() };
}

const t = {
  pt: {
    titulo: "Baixar o Glimpad para Windows",
    abertura: "Um instalador só, que já traz tudo o que precisa e não pede senha de administrador.",
    versao: "Versão",
    recente: "Mais recente",
    publicada: "Publicada em",
    extras: "grátis, open source, sem conta",
    baixar: "Baixar para Windows",
    github: "O arquivo vem do GitHub, onde o código do projeto está publicado. Ao clicar, o seu navegador acessa github.com.",
    mudou: "O que mudou nesta versão →",
    codigo: "Ver o código no GitHub →",
    notaCelular: "Mande este link para o computador por mensagem ou e-mail e baixe por lá. O instalador não funciona no iPhone.",
    precisa: "Você vai precisar de",
    requisitos: ["PC com Windows 10 ou 11 (64 bits)", "iPhone com Safari", "Celular no mesmo Wi-Fi do PC, ou no Tailscale para usar fora de casa"],
    android: "Android 8 ou mais novo, com o app do Glimpad",
    androidTitulo: "App para Android",
    androidTexto: "No Android, o Glimpad é um app próprio, que conversa com o PC sempre por conexão criptografada: pelo Wi-Fi de casa ou pelo Tailscale. Baixe direto no celular.",
    androidBaixar: "Baixar o app para Android",
    androidTeste: "Versão de teste: a cada atualização, desinstale a anterior antes de instalar e pareie de novo.",
    androidPassos: [
      ["Permitir a instalação", "Ao abrir o arquivo baixado, o Android avisa que o navegador não pode instalar apps. Toque em Configurações, ligue Permitir desta fonte e volte."],
      ["Instalar", "Toque em Instalar. Se o Play Protect perguntar, toque em Mais detalhes e em Instalar mesmo assim: o app não está na Play Store, mas o código é aberto."],
      ["Ler o QR code", "No PC, abra Parear celular pelo Menu Iniciar. No app, toque em Ler o QR code e aponte para a tela do PC. A primeira vez pede permissão para a câmera: a imagem não sai do celular."],
    ],
    androidGuia: "Guia completo do Android →",
    opcional: "Opcional: o LibreHardwareMonitor (grátis) para ver as temperaturas.",
    avisosTitulo: "Os avisos que podem aparecer no PC, e o que fazer",
    avisosTexto: "São normais para um programa novo, sem assinatura digital paga, que conversa com o celular pela rede. O código é aberto e o arquivo pode ser conferido no fim da página.",
    avisosTextoCelular: "São normais para um programa novo, sem assinatura digital paga, que conversa com o celular pela rede. O código é aberto.",
    passos: [
      ["No navegador", 'Se o navegador disser que o arquivo "não é baixado com frequência", clique nos três pontinhos e em Manter. Se vier mais um aviso, clique em Mostrar mais e em Manter mesmo assim.'],
      ["Primeiro aviso do Windows", "Clique em Mais informações."],
      ["Depois do clique", "Aparece o botão Executar assim mesmo. Clique nele e a instalação começa."],
      ["Firewall do Windows", "Na primeira vez que o Glimpad liga, o Windows pergunta se o Node.js (o motor do Glimpad) pode usar a rede. Marque Redes privadas e clique em Permitir acesso. Sem isso, o celular não conecta."],
    ],
    ilustracao: "As imagens do aviso são ilustrações; no seu Windows as cores e o texto podem variar um pouco.",
    instalou: "Instalou? Agora é parear o celular.",
    instalouTexto: "No fim da instalação o PC abre a página com o QR code. O passo a passo completo está na documentação.",
    guia: "Guia: parear o celular →",
    conferir: "Para quem quer conferir o arquivo (opcional)",
    conferirTexto: "Depois de baixar, abra o PowerShell (aperte a tecla Windows, digite PowerShell e Enter), cole o comando abaixo e aperte Enter. Se aparecer True, o arquivo é exatamente o que foi publicado. Se aparecer False, apague o arquivo e baixe de novo.",
    shaPublicado: "SHA-256 publicado:",
    erroVermelho: 'Se aparecer um erro em vermelho, o arquivo foi salvo com outro nome, como "(1).exe", ou em outra pasta. Troque o caminho no comando e rode de novo.',
  },
  en: {
    titulo: "Download Glimpad for Windows",
    abertura: "A single installer that brings everything it needs and doesn't ask for an administrator password.",
    versao: "Version",
    recente: "Latest",
    publicada: "Published on",
    extras: "free, open source, no account",
    baixar: "Download for Windows",
    github: "The file comes from GitHub, where the project's code is published. When you click, your browser goes to github.com.",
    mudou: "What changed in this version →",
    codigo: "See the code on GitHub →",
    notaCelular: "Send this link to your computer by message or email and download it there. The installer doesn't run on iPhone.",
    precisa: "You will need",
    requisitos: ["A PC with Windows 10 or 11 (64-bit)", "An iPhone with Safari", "The phone on the same Wi-Fi as the PC, or on Tailscale to use it away from home"],
    android: "Android 8 or newer, with the Glimpad app",
    androidTitulo: "App for Android",
    androidTexto: "On Android, Glimpad is its own app, and it always talks to the PC over an encrypted connection: through your home Wi-Fi or Tailscale. Download it right on the phone.",
    androidBaixar: "Download the Android app",
    androidTeste: "Test version: for each update, uninstall the previous one first and pair again.",
    androidPassos: [
      ["Allow the install", "When you open the downloaded file, Android warns that the browser can't install apps. Tap Settings, turn on Allow from this source and go back."],
      ["Install", "Tap Install. If Play Protect asks, tap More details and Install anyway: the app isn't on the Play Store, but the code is open."],
      ["Scan the QR code", "On the PC, open Parear celular (pair phone) from the Start menu. In the app, tap Ler o QR code (scan the QR code) and point it at the PC screen. The first time it asks for the camera: the image never leaves the phone."],
    ],
    androidGuia: "Full Android guide →",
    opcional: "Optional: LibreHardwareMonitor (free) to see temperatures.",
    avisosTitulo: "The warnings you may see on the PC, and what to do",
    avisosTexto: "They are normal for a new program without a paid digital signature that talks to your phone over the network. The code is open and the file can be verified at the end of this page.",
    avisosTextoCelular: "They are normal for a new program without a paid digital signature that talks to your phone over the network. The code is open.",
    passos: [
      ["In the browser", 'If the browser says the file "isn\'t commonly downloaded", click the three dots and Keep. If another warning shows up, click Show more and Keep anyway.'],
      ["First Windows warning", "Click More info."],
      ["After the click", "The Run anyway button shows up. Click it and the installation starts."],
      ["Windows Firewall", "The first time Glimpad starts, Windows asks whether Node.js (Glimpad's engine) may use the network. Check Private networks and click Allow access. Without that, the phone can't connect."],
    ],
    ilustracao: "The warnings are illustrations; on your Windows the colors and text may vary a little.",
    instalou: "Installed? Now pair your phone.",
    instalouTexto: "At the end of the installation the PC opens the page with the QR code. The full walkthrough is in the docs.",
    guia: "Guide: pair your phone →",
    conferir: "If you want to verify the file (optional)",
    conferirTexto: "After downloading, open PowerShell (press the Windows key, type PowerShell and Enter), paste the command below and press Enter. If it prints True, the file is exactly the one that was published. If it prints False, delete the file and download it again.",
    shaPublicado: "Published SHA-256:",
    erroVermelho: 'If a red error shows up, the file was saved with another name, like "(1).exe", or in another folder. Fix the path in the command and run it again.',
  },
} as const;

export function meta({ location }: Route.MetaArgs) {
  const x = location.pathname.startsWith("/en") ? t.en : t.pt;
  return [{ title: `${x.titulo} · Glimpad` }, { name: "description", content: x.abertura }];
}

// Ilustrações dos avisos, desenhadas em HTML (não são prints do Windows).
function Ilustracao({ passo, idioma }: { passo: number; idioma: Idioma }) {
  const en = idioma === "en";
  if (passo === 0)
    return (
      <div className="rounded-[10px] bg-[#f3f4f6] px-4 py-3.5 text-[#111827]" aria-hidden>
        <p className="text-[13px] font-semibold">Downloads</p>
        <p className="mt-1.5 text-xs text-[#374151]">{en ? "Glimpad-Installer isn't commonly downloaded. Make sure you trust it before you open it." : "Glimpad-Instalador não é baixado com frequência. Verifique se você confia nele antes de abrir."}</p>
        <div className="mt-2 flex gap-2 text-xs font-semibold">
          <span className="rounded border border-[#d1d5db] bg-white px-2.5 py-1">···  ①</span>
          <span className="rounded border border-[#d1d5db] bg-white px-2.5 py-1">{en ? "Keep" : "Manter"}  ②</span>
        </div>
      </div>
    );
  if (passo === 3)
    return (
      <div className="rounded-[10px] bg-[#f3f3f3] px-4 py-3.5 text-[#111827]" aria-hidden>
        <p className="text-[13px] font-semibold">{en ? "Windows Defender Firewall has blocked some features of this app" : "O Firewall do Windows Defender bloqueou alguns recursos deste aplicativo"}</p>
        <p className="mt-1.5 text-xs text-[#374151]">{en ? "Name" : "Nome"}: Node.js JavaScript Runtime</p>
        <p className="mt-1.5 text-xs">☑  {en ? "Private networks, such as home" : "Redes privadas, como a de casa"}  ①</p>
        <p className="mt-1 text-xs text-[#6b7280]">☐  {en ? "Public networks" : "Redes públicas"}</p>
        <span className="mt-2 inline-block rounded bg-[#005fb8] px-3 py-1.5 text-xs font-semibold text-white">②  {en ? "Allow access" : "Permitir acesso"}</span>
      </div>
    );
  return (
    <div className="rounded-[10px] bg-[#005ca6] px-[18px] py-4 text-white" aria-hidden>
      <p className="text-[15px] font-semibold">{en ? "Windows protected your PC" : "O Windows protegeu o computador"}</p>
      {passo === 1 ? (
        <>
          <p className="mt-2 text-xs">{en ? "Microsoft Defender SmartScreen prevented an unrecognized app from starting." : "O SmartScreen do Windows impediu que um aplicativo desconhecido fosse iniciado."}</p>
          <p className="mt-2 text-xs underline">① {en ? "More info" : "Mais informações"}</p>
        </>
      ) : (
        <>
          <p className="mt-2 text-xs">{en ? "App" : "Aplicativo"}: Glimpad-Instalador.exe</p>
          <span className="mt-2 inline-block rounded border border-white/80 bg-white/10 px-3 py-1.5 text-xs font-semibold">② {en ? "Run anyway" : "Executar assim mesmo"}</span>
        </>
      )}
    </div>
  );
}

function Numero({ n }: { n: number }) {
  return <span className="grid size-8 shrink-0 place-items-center rounded-full border border-texto-fraco text-sm">{n}</span>;
}

export default function Download({ loaderData }: Route.ComponentProps) {
  const idioma = useIdioma();
  const x = t[idioma];
  const { v } = loaderData;
  const exe = v.instalador;
  const comando = exe ? `(Get-FileHash "$HOME\\Downloads\\${exe.nome}").Hash -eq "${v.sha256}"` : "";
  return (
    <Conteudo className="pb-20 pt-6 md:pt-10">
      <h1 className="font-titulo text-[30px] font-bold leading-[1.1] md:text-[44px]">{x.titulo}</h1>
      <p className="mt-3 text-[19px] leading-[1.5] text-texto-suave">{x.abertura}</p>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_440px]">
        <div className="rounded-lg border border-primaria bg-card p-5 md:px-8 md:py-7">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-titulo text-[30px] font-bold leading-none">{x.versao} {v.numero}</h2>
            <span className="rounded-full border border-sucesso px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.08em] text-sucesso">{x.recente}</span>
          </div>
          <p className="mt-3 text-texto-suave">
            {x.publicada} {dataPorExtenso(v.data, idioma)}{exe && <> · {exe.nome} · {tamanhoMB(exe.bytes, idioma)}</>} · {x.extras}
          </p>
          {exe && (
            <>
              <div className="mt-4 hidden md:block">
                <Botao para={exe.url} icone={<IconeDownload className="size-5" aria-hidden />}>{x.baixar}</Botao>
                <p className="mt-3 text-sm text-texto-fraco">{x.github}</p>
              </div>
              <div className="mt-4 md:hidden"><BlocoCelular idioma={idioma} nota={x.notaCelular} linkExe={exe.url} /></div>
            </>
          )}
          <div className="mt-3 flex flex-col gap-2 text-sm md:flex-row md:gap-5">
            <Link to={link(idioma, "/novidades")} className="text-primaria-clara hover:underline">{x.mudou}</Link>
            <a href={GITHUB} className="text-primaria-clara hover:underline">{x.codigo}</a>
          </div>
        </div>

        <div className="rounded-lg border border-borda bg-card p-5 md:px-8 md:py-7">
          <h2 className="font-titulo text-xl font-semibold">{x.precisa}</h2>
          <ul className="mt-4 space-y-3">
            {x.requisitos.map((r) => <li key={r} className="flex gap-2.5"><Check className="mt-1 size-4 shrink-0 text-sucesso" aria-hidden />{r}</li>)}
            <li className="flex gap-2.5"><Check className="mt-1 size-4 shrink-0 text-sucesso" aria-hidden />{x.android}</li>
          </ul>
          <p className="mt-4 text-sm text-texto-fraco">{x.opcional}</p>
        </div>
      </div>

      <section id="android" className="mt-14 scroll-mt-6">
        <h2 className="font-titulo text-[30px] font-bold leading-[1.1]">{x.androidTitulo}</h2>
        <p className="mt-3 max-w-[68ch] text-texto-suave">{x.androidTexto}</p>
        <div className="mt-5 flex flex-col gap-2 md:flex-row md:items-center md:gap-5">
          <Botao para={v.android?.url ?? APK_TESTE} tipo={v.android ? "primario" : "secundario"} icone={<IconeDownload className="size-5" aria-hidden />}>{x.androidBaixar}</Botao>
          {v.android ? <span className="text-sm text-texto-suave">{v.android.nome} · {tamanhoMB(v.android.bytes, idioma)}</span> : <span className="text-sm text-texto-suave">{x.androidTeste}</span>}
        </div>
        <ol className="mt-6 grid gap-4 lg:grid-cols-3">
          {x.androidPassos.map(([titulo, texto], i) => (
            <li key={titulo} className="flex flex-col gap-3 rounded-lg border border-borda bg-card p-5 md:p-6">
              <h3 className="flex items-center gap-2.5 font-titulo text-xl font-semibold"><Numero n={i + 1} />{titulo}</h3>
              <p className="text-texto-suave">{texto}</p>
              <div className="mt-auto pt-1"><IlustracaoAndroid passo={i} idioma={idioma} /></div>
            </li>
          ))}
        </ol>
        <Link to={link(idioma, "/docs/android")} className="mt-4 inline-block text-primaria-clara hover:underline">{x.androidGuia}</Link>
      </section>

      <h2 className="mt-14 font-titulo text-[30px] font-bold leading-[1.1]">{x.avisosTitulo}</h2>
      <p className="mt-3 hidden text-texto-suave md:block">{x.avisosTexto}</p>
      <p className="mt-3 text-texto-suave md:hidden">{x.avisosTextoCelular}</p>
      <ol className="mt-6 grid gap-4 lg:grid-cols-2">
        {x.passos.map(([titulo, texto], i) => (
          <li key={titulo} className="flex flex-col gap-3 rounded-lg border border-borda bg-card p-5 md:p-8">
            <h3 className="flex items-center gap-2.5 font-titulo text-xl font-semibold"><Numero n={i + 1} />{titulo}</h3>
            <p className="text-texto-suave">{texto}</p>
            <div className="mt-auto pt-1"><Ilustracao passo={i} idioma={idioma} /></div>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-sm text-texto-fraco">{x.ilustracao}</p>

      <div className="mt-10 flex flex-col gap-3 rounded-lg border border-borda bg-card p-5 md:flex-row md:items-center md:justify-between md:px-8 md:py-6">
        <div>
          <h2 className="font-titulo text-xl font-semibold">{x.instalou}</h2>
          <p className="mt-1 text-texto-suave">{x.instalouTexto}</p>
        </div>
        <Link to={link(idioma, "/docs/parear")} className="shrink-0 font-medium text-primaria-clara hover:underline">{x.guia}</Link>
      </div>

      {exe && v.sha256 && (
        <section className="mt-10 hidden rounded-lg border border-borda bg-card px-8 py-7 md:block">
          <h2 className="font-titulo text-xl font-semibold">{x.conferir}</h2>
          <p className="mt-2 max-w-[68ch] text-texto-suave">{x.conferirTexto}</p>
          <CaixaCodigo texto={comando} idioma={idioma}>{comando}</CaixaCodigo>
          <div className="mt-3 flex items-center gap-3">
            <span className="shrink-0 text-sm text-texto-fraco">{x.shaPublicado}</span>
            <CaixaCodigo texto={v.sha256} idioma={idioma} discreta>{v.sha256}</CaixaCodigo>
          </div>
          <p className="mt-3 text-sm text-texto-suave">{x.erroVermelho}</p>
        </section>
      )}
    </Conteudo>
  );
}

function CaixaCodigo({ texto, idioma, discreta, children }: { texto: string; idioma: Idioma; discreta?: boolean; children: ReactNode }) {
  return (
    <div className={`flex w-full items-center gap-4 rounded-sm bg-fundo px-4 py-2.5 ${discreta ? "" : "mt-4"}`}>
      <code className={`min-w-0 flex-1 break-all font-mono text-[13px] ${discreta ? "text-texto-suave" : "text-texto"}`}>{children}</code>
      <Copiar texto={texto} idioma={idioma} />
    </div>
  );
}

// Telas do Android desenhadas em HTML (não são prints).
function IlustracaoAndroid({ passo, idioma }: { passo: number; idioma: Idioma }) {
  const en = idioma === "en";
  if (passo === 0)
    return (
      <div className="rounded-[18px] bg-[#f1f3f4] px-4 py-3.5 text-[#1f1f1f]" aria-hidden>
        <p className="text-[13px] font-semibold">{en ? "Install unknown apps" : "Instalar apps desconhecidos"}</p>
        <div className="mt-2 flex items-center justify-between rounded-xl bg-white px-3 py-2 text-xs">
          <span>{en ? "Allow from this source" : "Permitir desta fonte"}  ①</span>
          <span className="flex h-5 w-9 items-center justify-end rounded-full bg-[#0b57d0] px-0.5"><span className="size-4 rounded-full bg-white" /></span>
        </div>
      </div>
    );
  if (passo === 1)
    return (
      <div className="rounded-[18px] bg-[#f1f3f4] px-4 py-3.5 text-[#1f1f1f]" aria-hidden>
        <p className="text-[13px] font-semibold">Glimpad</p>
        <p className="mt-1 text-xs text-[#444746]">{en ? "Do you want to install this app?" : "Quer instalar este app?"}</p>
        <p className="mt-2 flex justify-end gap-6 text-xs font-semibold text-[#0b57d0]"><span>{en ? "Cancel" : "Cancelar"}</span><span>{en ? "Install" : "Instalar"}  ②</span></p>
      </div>
    );
  return (
    <div className="flex items-center gap-3 rounded-[18px] border border-borda bg-fundo px-4 py-3.5" aria-hidden>
      <span className="grid size-10 place-items-center rounded-md bg-white text-fundo"><QrCode className="size-7" /></span>
      <span className="text-sm text-texto-suave">{en ? "Scan the QR code" : "Ler o QR code"}  ③</span>
    </div>
  );
}
