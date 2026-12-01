import { Link } from "react-router";
import { useIdioma } from "~/componentes/Moldura";
import { Coluna, GITHUB, Titulo } from "~/componentes/ui";
import { link } from "~/lib/idioma";
import type { Route } from "./+types/privacidade";

type Linha = { dado: string; onde: string; internet: string; excecao?: boolean };

const t = {
  pt: {
    titulo: "Privacidade",
    curta: "Versão curta:",
    abertura: " o Glimpad não tem servidor nosso, não tem conta e não tem telemetria. Ele roda inteiro no seu PC e conversa só com os celulares que você parear.",
    tabelaTitulo: "O que fica guardado e o que sai do PC",
    colunas: ["Dado", "Onde fica", "Vai para a internet?"],
    legendaCelular: "Em cada linha: o dado, onde ele fica e, em negrito, se vai para a internet.",
    linhas: [
      { dado: "Configurações e atalhos", onde: "Só no seu PC", internet: "Não" },
      { dado: "Aparelhos pareados", onde: "Só no seu PC, com uma impressão da chave (hash), nunca a chave", internet: "Não" },
      { dado: "Chave de acesso do celular", onde: "Só no celular", internet: "Não" },
      { dado: "CPU, RAM, temperatura, rede, Bluetooth, música tocando", onde: "Lido na hora, mostrado no celular e descartado", internet: "Não: em casa, vai só pelo seu Wi-Fi" },
      { dado: "Fora de casa, pelo Tailscale (opcional)", onde: "Os mesmos dados, a caminho do seu celular", internet: "Passa, criptografado de ponta a ponta: só os seus aparelhos leem" },
      { dado: "Analytics, anúncios, relatório de erros", onde: "Não existem", internet: "Não" },
      { dado: "Capa em alta resolução", onde: "Desligada por padrão", internet: "Só se você ligar: nome da música para a Apple", excecao: true },
    ] as Linha[],
    nada: "Nada disso é enviado para nós ou para terceiros.",
    excecao: "A única exceção",
    excecaoRotulo: "Desligada por padrão",
    excecaoTitulo: "Capa em alta resolução",
    excecaoTexto: "Se você ligar esta opção, o PC manda o nome da música e do artista para a busca pública do iTunes (Apple), para baixar a capa em alta. A Apple recebe o pedido como receberia de qualquer navegador, junto com o IP da sua internet. Desligada, a capa vem só do próprio Windows.",
    naoFazemos: "O que não fazemos",
    naoItens: [
      "Não há analytics, rastreamento, anúncios nem relatório de erros automático.",
      "O app não pede localização, contatos nem microfone. Só o app Android pede a câmera, para ler o QR code do pareamento: a leitura é feita no próprio celular, sem serviço do Google, e nenhuma imagem sai do aparelho.",
      "Os registros do PC não mostram nomes de músicas nem de aparelhos, a não ser que você ligue o registro detalhado para investigar um problema.",
    ],
    site: "Este site",
    siteTexto: "Sem cookies (só o de login da área de teste), sem analytics e sem scripts de terceiros. Ele fica hospedado no Cloudflare, que vê o IP de quem visita, como qualquer hospedagem. O botão de download leva ao GitHub, onde o arquivo está publicado.",
    apagar: "Apagar tudo",
    apagarTexto: "Desinstale o Glimpad pelo Windows e escolha apagar os dados, ou apague a pasta server\\data (remove todos os pareamentos). No celular, remova o app da Tela de Início ou limpe os dados do site. Para remover um aparelho só, use a página Parear celular no PC.",
    mudancas: "Mudanças nesta política",
    mudancasTexto: "Toda mudança aparece no histórico do arquivo PRIVACIDADE.md no GitHub.",
    historico: "Ver o histórico →",
    segTitulo: "Como o Glimpad se protege",
    segTexto: "Pareamento, chaves, rede e como avisar de uma falha.",
    seg: "Segurança →",
  },
  en: {
    titulo: "Privacy",
    curta: "Short version:",
    abertura: " Glimpad has no server of ours, no account and no telemetry. It runs entirely on your PC and only talks to the phones you pair.",
    tabelaTitulo: "What is stored and what leaves the PC",
    colunas: ["Data", "Where it lives", "Goes to the internet?"],
    legendaCelular: "On each line: the data, where it lives and, in bold, whether it goes to the internet.",
    linhas: [
      { dado: "Settings and shortcuts", onde: "Only on your PC", internet: "No" },
      { dado: "Paired devices", onde: "Only on your PC, with a fingerprint of the key (hash), never the key", internet: "No" },
      { dado: "Phone access key", onde: "Only on the phone", internet: "No" },
      { dado: "CPU, RAM, temperature, network, Bluetooth, music playing", onde: "Read on the spot, shown on the phone and discarded", internet: "No: at home it only goes over your Wi-Fi" },
      { dado: "Away from home, through Tailscale (optional)", onde: "The same data, on its way to your phone", internet: "It passes, end-to-end encrypted: only your devices can read it" },
      { dado: "Analytics, ads, error reports", onde: "They don't exist", internet: "No" },
      { dado: "High-resolution cover art", onde: "Off by default", internet: "Only if you turn it on: song name to Apple" , excecao: true },
    ] as Linha[],
    nada: "None of this is sent to us or to third parties.",
    excecao: "The only exception",
    excecaoRotulo: "Off by default",
    excecaoTitulo: "High-resolution cover art",
    excecaoTexto: "If you turn this option on, the PC sends the song and artist name to the public iTunes search (Apple) to download the high-resolution cover. Apple gets the request as it would from any browser, along with your internet IP. When it's off, the cover comes only from Windows itself.",
    naoFazemos: "What we don't do",
    naoItens: [
      "No analytics, tracking, ads or automatic error reports.",
      "The app doesn't ask for location, contacts or microphone. Only the Android app asks for the camera, to scan the pairing QR code: it is read on the phone itself, with no Google service, and no image leaves the device.",
      "The PC logs don't show song or device names, unless you turn on detailed logging to investigate a problem.",
    ],
    site: "This site",
    siteTexto: "No cookies (only the sign-in one for the test area), no analytics and no third-party scripts. It is hosted on Cloudflare, which sees visitors' IP, like any hosting. The download button takes you to GitHub, where the file is published.",
    apagar: "Delete everything",
    apagarTexto: "Uninstall Glimpad from Windows and choose to delete the data, or delete the server\\data folder (removes all pairings). On the phone, remove the app from the Home Screen or clear the site data. To remove a single device, use the Pair phone page on the PC.",
    mudancas: "Changes to this policy",
    mudancasTexto: "Every change shows up in the history of PRIVACIDADE.md on GitHub.",
    historico: "See the history →",
    segTitulo: "How Glimpad protects itself",
    segTexto: "Pairing, keys, network and how to report an issue.",
    seg: "Security →",
  },
} as const;

export function meta({ location }: Route.MetaArgs) {
  const x = location.pathname.startsWith("/en") ? t.en : t.pt;
  return [{ title: `${x.titulo} · Glimpad` }, { name: "description", content: x.curta + x.abertura }];
}

export default function Privacidade() {
  const idioma = useIdioma();
  const x = t[idioma];
  const roxo = "bg-primaria/12";
  return (
    <Coluna>
      <Titulo>{x.titulo}</Titulo>
      <p className="mt-3 text-[19px] leading-[1.5] text-texto-suave"><strong className="font-normal text-texto">{x.curta}</strong>{x.abertura}</p>

      <h2 className="mt-10 font-titulo text-xl font-semibold">{x.tabelaTitulo}</h2>
      <p className="mt-2 text-sm text-texto-fraco md:hidden">{x.legendaCelular}</p>
      <div className="mt-4 overflow-hidden rounded-lg border border-borda bg-card" role="table">
        <div role="row" className="hidden gap-5 px-[22px] py-3.5 text-xs font-semibold uppercase tracking-[0.08em] text-texto-fraco md:grid md:grid-cols-[250px_250px_1fr]">
          {x.colunas.map((c) => <span role="columnheader" key={c}>{c}</span>)}
        </div>
        {x.linhas.map((l, i) => (
          <div role="row" key={l.dado} className={`grid gap-1 px-5 py-3.5 text-sm md:grid-cols-[250px_250px_1fr] md:gap-5 md:px-[22px] ${i ? "border-t" : "md:border-t"} border-borda ${l.excecao ? roxo : ""}`}>
            <span role="cell" className="font-semibold text-texto md:font-normal">{l.dado}</span>
            <span role="cell" className="text-texto-suave">{l.onde}</span>
            <span role="cell" className={`font-semibold ${l.excecao ? "text-primaria-clara" : "text-texto"}`}>
              {l.internet}
            </span>
          </div>
        ))}
      </div>
      <p className="mt-4 text-texto-suave">{x.nada}</p>

      <h2 className="mt-10 font-titulo text-xl font-semibold">{x.excecao}</h2>
      <div className={`mt-4 rounded-md border border-primaria ${roxo} px-[22px] py-[18px]`}>
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-primaria-clara">{x.excecaoRotulo}</p>
        <p className="mt-2 font-titulo text-xl font-semibold">{x.excecaoTitulo}</p>
        <p className="mt-2 text-texto-suave">{x.excecaoTexto}</p>
      </div>

      <h2 className="mt-10 font-titulo text-xl font-semibold">{x.naoFazemos}</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-texto-suave marker:text-texto-fraco">
        {x.naoItens.map((f) => <li key={f}>{f}</li>)}
      </ul>

      <h2 className="mt-10 font-titulo text-xl font-semibold">{x.site}</h2>
      <p className="mt-3 text-texto-suave">{x.siteTexto}</p>

      <h2 className="mt-10 font-titulo text-xl font-semibold">{x.apagar}</h2>
      <p className="mt-3 text-texto-suave">{x.apagarTexto}</p>

      <h2 className="mt-10 font-titulo text-xl font-semibold">{x.mudancas}</h2>
      <p className="mt-3 text-texto-suave">{x.mudancasTexto}</p>
      <a href={`${GITHUB}/commits/main/PRIVACIDADE.md`} className="mt-2 inline-block text-sm text-primaria-clara hover:underline">{x.historico}</a>

      <Link to={link(idioma, "/seguranca")} className="mt-10 flex flex-col gap-2 rounded-md border border-borda px-[22px] py-[18px] hover:border-borda-forte md:flex-row md:items-center md:justify-between">
        <span>
          <span className="block font-medium text-texto">{x.segTitulo}</span>
          <span className="block text-sm text-texto-suave">{x.segTexto}</span>
        </span>
        <span className="font-medium text-primaria-clara">{x.seg}</span>
      </Link>
    </Coluna>
  );
}
