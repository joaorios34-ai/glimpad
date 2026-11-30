# Glimpad

O painel do seu PC no celular: controle e acompanhe o PC pelo iPhone, no estilo do PhoneBox/DeskDoc.

> Antes chamado **Painel do PC**. Quem já tem o Painel do PC instalado pode rodar o instalador do Glimpad por cima: ele traz a configuração e os aparelhos pareados e remove a instalação antiga.

- **app/**: PWA em React + Vite + Tailwind + shadcn/ui (o que aparece no iPhone).
- **server/**: servidor Node (Express + WebSocket) que roda no PC.
- **config.json**: atalhos, modo noturno e proteção de tela. Pode editar com o servidor rodando: ele recarrega sozinho.

## Instalar pelo instalador (mais fácil)

Baixe o `Glimpad-Instalador-x.y.z.exe` na página de Releases e execute. Ele já traz o Node.js, não pede senha de administrador e cria no Menu Iniciar os atalhos Iniciar, Parar, Administração e Parear celular. Também pode ligar o painel junto com o Windows.

Ao atualizar, rode o instalador novo por cima: o `config.json` e os aparelhos pareados são mantidos. Na primeira vez, o Windows pode mostrar "O Windows protegeu o computador", porque o instalador não tem assinatura digital paga; clique em **Mais informações > Executar assim mesmo**. Confira o arquivo pelo SHA-256 publicado junto.

Para gerar o instalador você mesmo (Linux ou GitHub Actions): `bash scripts/instalador/construir.sh`.

## Instalar pelo código (para quem vai mexer)

### O que precisa no PC

- **Windows 10 ou 11**
- **Node.js 20 ou mais novo** (https://nodejs.org)
- **Opcional, para temperaturas e uso da GPU:** [LibreHardwareMonitor](https://github.com/LibreHardwareMonitor/LibreHardwareMonitor)
  1. Abra como administrador.
  2. Em *Options*, ligue **Remote Web Server** (porta 8085), **Start Minimized**, **Minimize To Tray** e **Run On Windows Startup**.
  3. Sem ele, o painel funciona normal e mostra "sem sensor" nas temperaturas.

## Instalar e rodar

Na pasta do projeto:

```bash
npm install
npm run build
npm start
```

Na primeira vez, o Windows pergunta se o Node pode usar a rede: permita em **redes privadas**.

## Parear o iPhone

1. No PC, abra `http://localhost:3000/parear`. Aparece um **QR code** e um código de 6 dígitos. Escaneie o QR code com a câmera do celular: o painel abre e pareia sozinho. Se preferir, siga os passos abaixo.
2. No iPhone, abra no Safari o endereço do painel: `https://nome-do-pc.algumacoisa.ts.net` (Tailscale, recomendado) ou `http://IP-DO-PC:3000` (modo rede local).
3. Digite o código. Ele vale **5 minutos** e **uma vez só**.

A mesma página `/parear` lista os aparelhos pareados, com a data do último uso, e tem um botão para **remover** cada um. O aparelho removido é desconectado na hora.

## Virar app no iPhone (PWA)

No Safari, toque em **Compartilhar > Adicionar à Tela de Início**. O painel abre em tela cheia, com ícone próprio.

### HTTPS com Tailscale (recomendado)

Com o Tailscale você ganha HTTPS, acessa o painel fora de casa e ninguém do seu Wi-Fi consegue falar com o servidor:

1. Instale o Tailscale no PC e no iPhone e entre na mesma conta.
2. No `config.json`, coloque `"acesso": "tailscale"`. O servidor passa a escutar só no próprio PC.
3. No PC, num terminal: `tailscale serve --bg 3000`
4. Use o endereço que ele mostrar (`https://nome-do-pc.algumacoisa.ts.net`) no iPhone e adicione à tela de início por ele.

## Iniciar junto com o Windows

Clique com o botão direito em `scripts/instalar-inicializacao.ps1` > **Executar com o PowerShell**.
O servidor passa a subir escondido, com log em `server/data/log.txt`.
Para desfazer: `scripts/remover-inicializacao.ps1`.

## Painel de administração

O botão **Reiniciar servidor** (no topo) reinicia o painel sem precisar do terminal; ele aparece também depois de salvar uma mudança de porta ou de modo de acesso.

No PC, abra `http://localhost:3000/admin`. Ali você adiciona, edita, reordena (arrastando) e remove atalhos, escolhe ícone e cor com prévia, e ajusta modo noturno, proteção de tela, privacidade e conexão. Ao salvar, o celular atualiza na hora. A página só abre no próprio PC, e cada salvamento guarda o anterior em `config.json.bak`.

## config.json

Tudo do painel de administração fica neste arquivo, que também pode ser editado à mão:

```jsonc
{
  "porta": 3000,
  "acesso": "rede-local",      // ou "tailscale": escuta só no PC, entra pelo tailscale serve
  "capaEmAltaResolucao": false, // true = busca a capa grande no iTunes (manda o nome da música à Apple)
  "logDetalhado": false,        // true = mostra músicas e aparelhos no terminal
  "nomeDoPC": "",              // vazio = usa o nome do Windows
  "atalhos": [
    {
      "id": "chrome",           // único, sem espaços
      "nome": "Chrome",
      "tipo": "app",            // "app" ou "site" (separa as colunas da tela Apps & Sites)
      "alvo": "C:\\...\\chrome.exe", // programa, pasta ou endereço
      "abrirNo": "pc",          // "pc" (padrão) ou "celular" (só sites: abre no Safari do iPhone)
      "icone": "globe",         // veja a lista abaixo
      "cor": "#0369a1",
      "noInicio": true          // aparece na fileira da tela Início (até 6)
    }
  ],
  "modoNoturno": { "ativo": true, "inicio": "23:00", "fim": "07:00" },
  "protecaoDeTela": { "moverPixels": true, "escurecerAposMinutos": 5 },
  "temperatura": { "libreHardwareMonitorUrl": "http://localhost:8085/data.json" }
}
```

Ícones disponíveis: `globe`, `folder`, `printer`, `flask`, `shopping-bag`, `sparkles`, `gauge`, `terminal`, `code`, `music`, `film`, `mail`, `chat`, `game`, `calendar`, `camera`, `box`.
Para adicionar outros, edite `app/src/components/icones.tsx` (ícones do [Lucide](https://lucide.dev)) e rode `npm run build`.

## Segurança e privacidade

Resumo: tudo fica no seu PC e no seu celular, sem telemetria. Detalhes em [PRIVACIDADE.md](PRIVACIDADE.md) e [SECURITY.md](SECURITY.md).

- Só aparelhos pareados usam o painel. O PC guarda apenas o hash do token.
- O celular só manda o **nome** da ação ou o **id** do atalho; o que roda vem do `config.json`.
- **Suspender** e **Desligar** pedem um segundo toque.
- O seu `config.json` está no `.gitignore`: ele nunca vai para o GitHub. Quem baixa o projeto começa pelo `config.exemplo.json`.

## Desenvolvimento

```bash
npm run dev:server   # servidor com recarga automática
npm run dev:app      # app com hot reload em http://localhost:5173 (só no PC)
```

O servidor do Vite fica só no próprio PC de propósito: o proxy dele repassa `/api` a partir do 127.0.0.1, e aberto na rede deixaria qualquer aparelho entrar no `/admin`. Para testar no celular, use `npm run build` e entre pelo endereço do Tailscale.

Para adicionar mais componentes do shadcn: `cd app && npx shadcn@latest add <componente>`.

## Problemas comuns

- **"a execução de scripts foi desabilitada"** ao rodar `npm`: use `npm.cmd` no lugar de `npm`, ou rode uma vez `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`.
- **Player ou volume não aparecem:** com o servidor parado, rode `npm.cmd run testar-midia` e toque uma música. Devem aparecer linhas como `{"tipo":"midia",...}` e `{"tipo":"audio",...}`. Se aparecer `{"tipo":"erro",...}`, a mensagem diz o que falhou. Com o servidor rodando, os erros do helper também aparecem no terminal como `[midia] erro no helper -> ...`.

## Observações

- **Suspender:** se a hibernação estiver ligada no Windows, o comando pode hibernar em vez de suspender. Para desligar a hibernação: `powercfg /h off` num terminal como administrador.
- **Música:** funciona com qualquer app que aparece no controle de mídia do Windows (Spotify, navegador, Media Player…). Capa, aleatório e repetir dependem do que cada app informa.
