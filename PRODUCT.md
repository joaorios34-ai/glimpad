# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

- O produto: PWA em React + Vite + Tailwind v4 + shadcn (`app/`) e servidor Node com Express + ws (`server/`), distribuído por um instalador NSIS para Windows.
- O site de apresentação (`site/`, ainda não criado): mesma stack do app, por decisão do dono. Hospedagem prevista no Cloudflare Pages.

## Users

- **Principal:** usuário comum de Windows que quer controlar e acompanhar o PC pelo celular e nunca abriu um terminal. Usa iPhone com mais frequência; Android vem depois.
- **Secundário:** desenvolvedores e entusiastas que chegam pelo GitHub.

## Product Purpose

Transformar o celular num painel fixo ao lado do PC: ver como o computador está, abrir programas e sites, controlar a música e bloquear, suspender ou desligar a máquina, sem tocar no teclado. Sucesso é o visitante instalar, parear o celular em poucos minutos e deixar o painel em uso no dia a dia.

## Positioning

- **Grátis e open source:** licença MIT, código no GitHub, sem plano pago.
- **Sem conta e sem nuvem:** tudo fica no PC e no celular. Não há cadastro, telemetria nem servidor de terceiros. As únicas saídas são opcionais e estão no `PRIVACIDADE.md` (por exemplo, a capa em alta resolução pela busca do iTunes).

## Operating Context

- O celular fica deitado na horizontal ao lado do monitor, com a tela sempre acesa, como um segundo painel.
- Instalação pelo `Glimpad-Instalador-x.y.z.exe` (cerca de 23 MB, sem pedir administrador), baixado do GitHub Releases. Na primeira vez o Windows mostra o aviso "O Windows protegeu o computador", porque o instalador não tem assinatura paga.
- Pareamento: o PC mostra um QR code em `localhost:3000/parear`; o celular escaneia e pareia sozinho. Código de 6 dígitos válido por 5 minutos e uma vez só.
- No iPhone, vira app pelo Safari (Compartilhar > Adicionar à Tela de Início). Acesso fora de casa pelo Tailscale, com HTTPS.
- Configuração pela página `/admin`, que só abre no próprio PC.

## Capabilities and Constraints

- **Telas do celular:** Início, Apps & Sites, PC, Música.
- **PC:** uso e temperatura de CPU, GPU, RAM e disco (temperaturas exigem o LibreHardwareMonitor), rede Wi-Fi e aparelhos Bluetooth com bateria.
- **Atalhos:** programas, pastas e sites configurados no PC, com ícone e cor; até 6 na tela Início. Sites podem abrir no PC ou no celular.
- **Ações do sistema:** bloquear, suspender e desligar (suspender e desligar pedem um segundo toque).
- **Música:** qualquer app que aparece no controle de mídia do Windows, com capa, controles e volume.
- **Tela:** modo noturno com relógio, proteção contra marcas (move pixels, escurece sem toque), sempre na horizontal.
- **Segurança:** só aparelhos pareados; o PC guarda apenas o hash do token; o celular só envia o nome da ação ou o id do atalho.
- Só Windows 10 e 11 no PC.
- **Em aberto:** app Android (APK com Capacitor) ainda não existe; a propriedade "conectado" do Bluetooth não foi confirmada em Windows real.

## Brand Commitments

- Nome: **Glimpad** (antes "Painel do PC"; trocado em 30/11/2026). Frase de apoio: "o painel do seu PC no celular". As chaves `painel-pc-token` e `painel-pc-orientacao` no celular mantêm o nome antigo de propósito. Ícone existente: monitor lavanda (`#e0e7ff`) com gráfico em índigo (`#818cf8`) sobre `#0b1120` (`app/public/icone.svg`).
- Textos curtos, em português do Brasil, sem jargão.

## Evidence on Hand

- Código, README, `PRIVACIDADE.md`, `SECURITY.md` e as notas das releases no GitHub.
- O dono vai fornecer prints reais do painel no celular e uma foto do celular na mesa ao lado do PC. Até lá, capturas do modo demo (`PAINEL_DEMO=1`) podem servir, marcadas como exemplo.
- **Não existem:** depoimentos, número de usuários, avaliações, imprensa, benchmarks. Nada disso pode ser inventado.

## Product Principles

- **O PC é dono de tudo:** nada sai da máquina sem o usuário ligar uma opção que diz para onde vai.
- **Instalar tem que ser simples para quem não é técnico:** um instalador, um QR code, pronto.
- **Honestidade sobre limites:** o aviso do Windows, o que é opcional e o que ainda não existe são ditos claramente.
- **Feito para ficar ligado o dia todo:** tela acesa, sem marcas na tela, sem gastar bateria à toa.
