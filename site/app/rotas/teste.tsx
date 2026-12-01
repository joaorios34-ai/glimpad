import { useState } from "react";
import { Check, MessageCircle, Smartphone } from "lucide-react";
import { Link } from "react-router";
import { useIdioma } from "~/componentes/Moldura";
import { BlocoCelular, Copiar } from "~/componentes/interativos";
import { Botao, Coluna, Titulo } from "~/componentes/ui";
import { link } from "~/lib/idioma";
import { tamanhoMB, versaoAtual } from "~/lib/releases";
import type { Route } from "./+types/teste";

// Área de teste aberta. Erros e "funcionou" viram avisos (issues) no GitHub, já preenchidos.
export async function loader() {
  const v = await versaoAtual();
  return {
    numero: v.numero,
    instalador: v.instalador,
    android: v.android,
  };
}

const t = {
  pt: {
    titulo: "Obrigado por testar o Glimpad",
    abertura: "Use antes de todo mundo e conte o que deu errado. Leva uns 15 minutos.",
    versao: "Versão",
    mesma: "a mesma do site, até sair uma versão só de teste",
    baixar: "Baixar a versão de teste",
    porCima: "Já tem instalado? Rode por cima: configuração e aparelhos pareados continuam.",
    notaCelular: "Mande este link para o computador e baixe por lá.",
    android: "No Android, o app é baixado direto no celular:",
    androidBaixar: "Baixar o app para Android",
    oQue: "O que testar",
    guia: 'Marque para se guiar. Nada fica guardado no site: os itens marcados só entram no aviso de "funcionou".',
    tarefas: [
      ["Instalar e parear pelo QR code", "Do download até o painel abrir no celular, sem pedir ajuda."],
      ["iPhone: adicionar à Tela de Início", "No Safari: Compartilhar > Adicionar à Tela de Início."],
      ["Android: instalar o app e parear", "Baixe o app no celular, permita a instalação e toque em Ler o QR code, apontando para a página Parear celular do PC. No Android 17 ou mais novo, permita Dispositivos por perto."],
      ["Android: voltar sozinho", "Com o app aberto, feche o Glimpad no PC e abra de novo: em poucos segundos o app deve reconectar sem você mexer."],
      ["Pausar e pular música", "Com Spotify, YouTube no navegador ou outro player tocando."],
      ["Abrir um atalho", "Qualquer programa ou site da tela Apps & Sites."],
      ["Ver o Bluetooth", "Fone ou controle ligado aparece como conectado? Este é o que mais precisa de teste."],
      ["Deixar a tela acesa", "Painel aberto por 10 minutos: a tela do celular não deve apagar."],
    ],
    avisos: "Os avisos do Windows estão explicados no Download.",
    certo: "Testou e deu tudo certo?",
    certoTexto: "Avise também: o botão abre um aviso no GitHub com o que você marcou, é só enviar.",
    funcionou: "Testei, funcionou",
    erro: "Achou um erro?",
    erroTexto: "O botão abre um aviso no GitHub com a versão já preenchida. Conte o que aconteceu, qual Windows você usa (10 ou 11) e qual celular. Um print da tela ajuda muito.",
    avisar: "Avisar de um erro",
    copiar: "Copiar o texto",
    semApp: "Precisa de uma conta no GitHub, que é grátis. Sem conta? Copie o texto e mande para quem te indicou o Glimpad.",
    corpoErro: "Windows (10 ou 11): \nCelular: \nO que você fez, o que esperava e o que aconteceu:\n",
    assuntoErro: (v: string) => `[Glimpad ${v}] Erro: `,
    assuntoOk: (v: string) => `[Glimpad ${v}] Funcionou`,
    corpoOk: (itens: string[]) => `Testei e funcionou:\n${itens.map((i) => `- ${i}`).join("\n") || "- (nada marcado)"}\n\nWindows (10 ou 11): \nCelular: \n`,
  },
  en: {
    titulo: "Thanks for testing Glimpad",
    abertura: "Use it before everyone else and tell us what went wrong. It takes about 15 minutes.",
    versao: "Version",
    mesma: "the same as the site, until there is a test-only version",
    baixar: "Download the test version",
    porCima: "Already installed? Run it over the old one: settings and paired devices are kept.",
    notaCelular: "Send this link to your computer and download it there.",
    android: "On Android, download the app right on the phone:",
    androidBaixar: "Download the Android app",
    oQue: "What to test",
    guia: 'Check items to keep track. Nothing is stored on the site: checked items only go into the "it works" report.',
    tarefas: [
      ["Install and pair with the QR code", "From download to the panel opening on the phone, without asking for help."],
      ["iPhone: add to Home Screen", "In Safari: Share > Add to Home Screen."],
      ["Android: install the app and pair", "Download the app on the phone, allow the install and tap Read QR code, pointing at the PC's Pair phone page. On Android 17 or newer, allow Nearby devices."],
      ["Android: reconnect on its own", "With the app open, close Glimpad on the PC and open it again: within a few seconds the app should reconnect by itself."],
      ["Pause and skip music", "With Spotify, YouTube in the browser or another player playing."],
      ["Open a shortcut", "Any program or site on the Apps & Sites screen."],
      ["Check Bluetooth", "Do headphones or a controller show as connected? This one needs testing the most."],
      ["Keep the screen on", "Panel open for 10 minutes: the phone screen should not turn off."],
    ],
    avisos: "The Windows warnings are explained on the Download page.",
    certo: "Tested and everything worked?",
    certoTexto: "Let us know too: the button opens a GitHub issue with what you checked, just submit it.",
    funcionou: "I tested it, it works",
    erro: "Found a bug?",
    erroTexto: "The button opens a GitHub issue with the version already filled in. Tell what happened, which Windows you use (10 or 11) and which phone. A screenshot helps a lot.",
    avisar: "Report a bug",
    copiar: "Copy the text",
    semApp: "You need a GitHub account, which is free. No account? Copy the text and send it to whoever told you about Glimpad.",
    corpoErro: "Windows (10 or 11): \nPhone: \nWhat you did, what you expected and what happened:\n",
    assuntoErro: (v: string) => `[Glimpad ${v}] Bug: `,
    assuntoOk: (v: string) => `[Glimpad ${v}] It works`,
    corpoOk: (itens: string[]) => `I tested it and it works:\n${itens.map((i) => `- ${i}`).join("\n") || "- (nothing checked)"}\n\nWindows (10 or 11): \nPhone: \n`,
  },
} as const;

export function meta({ location }: Route.MetaArgs) {
  const x = location.pathname.startsWith("/en") ? t.en : t.pt;
  return [{ title: `${x.titulo} · Glimpad` }, { name: "robots", content: "noindex" }];
}

const aviso = (titulo: string, corpo: string) =>
  `https://github.com/joaorios34-ai/glimpad/issues/new?title=${encodeURIComponent(titulo)}&body=${encodeURIComponent(corpo)}`;

export default function Teste({ loaderData }: Route.ComponentProps) {
  const idioma = useIdioma();
  const x = t[idioma];
  const { numero, instalador, android } = loaderData;
  const [marcados, setMarcados] = useState<boolean[]>(() => x.tarefas.map(() => false));
  const itensMarcados = x.tarefas.filter((_, i) => marcados[i]).map(([nome]) => nome);
  const textoErro = `${x.assuntoErro(numero)}\n\n${x.corpoErro}`;

  return (
    <Coluna>
      <Titulo>{x.titulo}</Titulo>
      <p className="mt-3 text-[19px] leading-[1.5] text-texto-suave">{x.abertura}</p>

      <div className="mt-8 rounded-lg border border-borda bg-card px-5 py-6 md:px-7">
        <p className="font-titulo text-[30px] font-bold leading-none">{x.versao} {numero}</p>
        {instalador && <p className="mt-2 text-sm text-texto-fraco">{instalador.nome} · {tamanhoMB(instalador.bytes, idioma)} · {x.mesma}</p>}
        {instalador && (
          <>
            <div className="mt-4 hidden md:block"><Botao para={instalador.url}>{x.baixar}</Botao></div>
            <div className="mt-4 md:hidden"><BlocoCelular idioma={idioma} nota={x.notaCelular} linkExe={instalador.url} /></div>
          </>
        )}
        <p className="mt-4 text-sm text-texto-suave">{x.porCima}</p>
        {android && (
          <div className="mt-5 border-t border-borda pt-5">
            <p className="text-sm text-texto-suave">{x.android}</p>
            <Botao para={android.url} tipo="secundario" icone={<Smartphone className="size-5" aria-hidden />} className="mt-3 w-full md:w-auto">{x.androidBaixar}</Botao>
            <p className="mt-2 text-sm text-texto-fraco">{android.nome} · {tamanhoMB(android.bytes, idioma)}</p>
          </div>
        )}
      </div>

      <h2 className="mt-12 font-titulo text-xl font-semibold">{x.oQue}</h2>
      <p className="mt-2 text-sm text-texto-fraco">{x.guia}</p>
      <ul className="mt-4 overflow-hidden rounded-lg border border-borda">
        {x.tarefas.map(([nome, desc], i) => (
          <li key={nome} className={i ? "border-t border-borda" : ""}>
            <label className="flex cursor-pointer gap-3.5 px-5 py-4 md:px-[22px]">
              <input type="checkbox" className="peer sr-only" checked={marcados[i]}
                onChange={(e) => setMarcados((m) => m.map((v, k) => (k === i ? e.target.checked : v)))} />
              <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-[6px] border border-borda-forte peer-checked:border-primaria-forte peer-checked:bg-primaria-forte peer-focus-visible:outline-2 peer-focus-visible:outline-primaria-clara" aria-hidden>
                {marcados[i] && <Check className="size-3.5 text-white" />}
              </span>
              <span>
                <span className="block font-medium text-texto">{nome}</span>
                <span className="block text-sm text-texto-suave">
                  {desc}
                  {i === 0 && <> <Link to={link(idioma, "/download")} className="text-primaria-clara hover:underline">{x.avisos}</Link></>}
                </span>
              </span>
            </label>
          </li>
        ))}
      </ul>

      <div className="mt-4 rounded-lg border border-borda px-5 py-5 md:px-7">
        <h2 className="font-titulo text-xl font-semibold">{x.certo}</h2>
        <p className="mt-2 text-texto-suave">{x.certoTexto}</p>
        <Botao para={aviso(x.assuntoOk(numero), x.corpoOk(itensMarcados))} tipo="secundario" icone={<Check className="size-5" aria-hidden />} className="mt-3 w-full md:w-auto">{x.funcionou}</Botao>
      </div>

      <div className="mt-10 rounded-lg border border-primaria bg-card px-5 py-6 md:px-7">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-primaria-clara">{x.erro}</p>
        <p className="mt-3 text-texto">{x.erroTexto}</p>
        <pre className="mt-3 whitespace-pre-wrap rounded-sm border border-borda bg-fundo px-4 py-3 font-mono text-[13px] text-texto-suave">
          <span className="text-texto">{x.assuntoErro(numero)}</span>{"\n"}{x.corpoErro}
        </pre>
        <div className="mt-4 flex flex-col gap-3 md:flex-row">
          <Botao para={aviso(x.assuntoErro(numero), x.corpoErro)} icone={<MessageCircle className="size-5" aria-hidden />}>{x.avisar}</Botao>
          <Copiar texto={textoErro} idioma={idioma} rotulo={x.copiar} />
        </div>
        <p className="mt-4 text-sm text-texto-fraco">{x.semApp}</p>
      </div>
    </Coluna>
  );
}
