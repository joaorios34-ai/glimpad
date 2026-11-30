import { Globe, Lock, QrCode, ShieldCheck, Smartphone, Terminal, Wifi } from "lucide-react";
import { Link } from "react-router";
import { useIdioma } from "~/componentes/Moldura";
import { Botao, Coluna, GITHUB, Titulo } from "~/componentes/ui";
import { link } from "~/lib/idioma";
import type { Route } from "./+types/seguranca";

const t = {
  pt: {
    titulo: "Segurança",
    abertura: "O Glimpad abre uma porta do seu PC para o celular. Aqui está como essa porta é protegida, e como avisar se você achar uma brecha.",
    falha: "Encontrou uma falha de segurança?",
    falhaTexto: "Não abra um relato público no GitHub. Use o aviso privado: só quem cuida do projeto vê. Conte o que dá para fazer com a falha, os passos para reproduzir e a versão. O aviso privado pede uma conta no GitHub, que é grátis.",
    botao: "Avisar pelo GitHub",
    prazo: "A ideia é responder em até 7 dias e publicar a correção antes de divulgar os detalhes. Quem avisar recebe crédito nas novidades, se quiser.",
    protege: "Como o Glimpad se protege",
    itens: [
      [QrCode, "Pareamento", "Código de 6 dígitos que só aparece no próprio PC e só vale com a página Parear celular aberta. Vale 5 minutos e uma vez só; com 10 erros, o código é trocado."],
      [Lock, "Chave do celular", "256 bits aleatórios. O PC guarda só uma impressão (hash SHA-256) dela, e a chave nunca vai no endereço da página."],
      [Smartphone, "Aparelhos", "A lista de aparelhos só abre no próprio PC. Um aparelho removido é desconectado na hora."],
      [Globe, "Origem", "O PC recusa conexões vindas de páginas de outros sites."],
      [Terminal, "Comandos", "O celular manda só o nome de uma ação. O que roda no PC vem sempre da sua configuração."],
      [Wifi, "Rede", "Com o Tailscale, o iPhone conecta pelo HTTPS do Tailscale. Sem ele, o iPhone usa o Wi-Fi sem criptografia (o app avisa): use só em redes de confiança."],
      [Lock, "App Android", "Sempre criptografado: pelo Tailscale ou por uma porta HTTPS do Wi-Fi, com um certificado que o PC cria para si. O app só aceita esse certificado, pela impressão que vem no QR code."],
    ],
    fora: "Fora do escopo",
    foraItens: ["Alguém com acesso ao PC desbloqueado: essa pessoa já controla o PC.", "Usar o modo rede local em Wi-Fi público."],
    suporte: "Versões com suporte",
    suporteAntes: "Só a versão mais recente recebe correções. Veja qual é em ",
    novidades: "Novidades",
  },
  en: {
    titulo: "Security",
    abertura: "Glimpad opens a door from your PC to your phone. Here is how that door is protected, and how to report a hole if you find one.",
    falha: "Found a security issue?",
    falhaTexto: "Don't open a public report on GitHub. Use the private advisory instead: only the maintainers can see it. Tell what the issue allows, the steps to reproduce it and the version. Private advisories need a GitHub account, which is free.",
    botao: "Report on GitHub",
    prazo: "The goal is to reply within 7 days and publish the fix before disclosing the details. Reporters get credit in What's new, if they want.",
    protege: "How Glimpad protects itself",
    itens: [
      [QrCode, "Pairing", "A 6-digit code that only appears on the PC itself and only works while the Pair phone page is open. It lasts 5 minutes and works once; after 10 wrong tries, the code is replaced."],
      [Lock, "Phone key", "256 random bits. The PC stores only a fingerprint (SHA-256 hash) of it, and the key never goes in the page address."],
      [Smartphone, "Devices", "The device list only opens on the PC itself. A removed device is disconnected right away."],
      [Globe, "Origin", "The PC refuses connections coming from pages on other sites."],
      [Terminal, "Commands", "The phone only sends the name of an action. What runs on the PC always comes from your settings."],
      [Wifi, "Network", "With Tailscale, the iPhone connects through Tailscale's HTTPS. Without it, the iPhone uses Wi-Fi without encryption (the app warns you): use it only on networks you trust."],
      [Lock, "Android app", "Always encrypted: through Tailscale or an HTTPS port on Wi-Fi, with a certificate the PC creates for itself. The app only accepts that certificate, by the fingerprint in the QR code."],
    ],
    fora: "Out of scope",
    foraItens: ["Someone with access to the unlocked PC: they already control the PC.", "Using local network mode on public Wi-Fi."],
    suporte: "Supported versions",
    suporteAntes: "Only the latest version gets fixes. See which one it is in ",
    novidades: "What's new",
  },
} as const;

export function meta({ location }: Route.MetaArgs) {
  const x = location.pathname.startsWith("/en") ? t.en : t.pt;
  return [{ title: `${x.titulo} · Glimpad` }, { name: "description", content: x.abertura }];
}

export default function Seguranca() {
  const idioma = useIdioma();
  const x = t[idioma];
  return (
    <Coluna>
      <Titulo>{x.titulo}</Titulo>
      <p className="mt-3 text-[19px] leading-[1.5] text-texto-suave">{x.abertura}</p>

      <div className="mt-8 rounded-lg border border-primaria bg-card p-6 md:px-7">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-primaria-clara">{x.falha}</p>
        <p className="mt-3 max-w-[75ch] text-texto">{x.falhaTexto}</p>
        <Botao para={`${GITHUB}/security/advisories/new`} icone={<ShieldCheck className="size-5" aria-hidden />} className="mt-4 w-full md:w-auto">{x.botao}</Botao>
        <p className="mt-4 text-sm text-texto-fraco">{x.prazo}</p>
      </div>

      <h2 className="mt-12 font-titulo text-xl font-semibold">{x.protege}</h2>
      <ul className="mt-4 overflow-hidden rounded-lg border border-borda">
        {x.itens.map(([Icone, nome, texto], i) => (
          <li key={nome} className={`grid gap-1.5 px-5 py-4 md:grid-cols-[20px_170px_1fr] md:gap-4 md:px-[22px] ${i ? "border-t border-borda" : ""}`}>
            <span className="flex items-center gap-2.5 md:contents">
              <Icone className="size-5 md:mt-0.5" aria-hidden />
              <strong className="font-medium text-texto">{nome}</strong>
            </span>
            <span className="text-sm text-texto-suave">{texto}</span>
          </li>
        ))}
      </ul>

      <h2 className="mt-12 font-titulo text-xl font-semibold">{x.fora}</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-texto-suave marker:text-texto-fraco">
        {x.foraItens.map((f) => <li key={f}>{f}</li>)}
      </ul>

      <h2 className="mt-12 font-titulo text-xl font-semibold">{x.suporte}</h2>
      <p className="mt-3 text-texto-suave">
        {x.suporteAntes}<Link to={link(idioma, "/novidades")} className="text-primaria-clara hover:underline">{x.novidades}</Link>.
      </p>
    </Coluna>
  );
}
