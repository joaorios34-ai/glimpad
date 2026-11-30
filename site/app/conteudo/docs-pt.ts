// Documentação em português. Fatos tirados do README, do instalador e do config.exemplo.json.
export type Artigo = { resumo: string; definicao?: { rotulo: string; texto: string }; md: string };

export const docsPt: Record<string, Artigo> = {
  instalar: {
    resumo: "Um instalador só, para Windows 10 ou 11. Ele já traz tudo o que precisa e não pede senha de administrador.",
    md: `## Baixar e abrir
1. Baixe o instalador na [página de download](/download).
2. Abra o arquivo. Se o navegador ou o Windows avisarem que não conhecem o programa, a página de download mostra o que fazer em cada aviso.
3. Escolha se o Glimpad deve **iniciar junto com o Windows** (recomendado) e conclua.

## O que o instalador cria
- No Menu Iniciar, a pasta **Glimpad** com: **Iniciar o Glimpad**, **Parar o Glimpad**, **Administração**, **Parear celular**, **Pasta de logs** e **Desinstalar**.
- A instalação fica em \`%LOCALAPPDATA%\\Programs\\Glimpad\`, só para o seu usuário.

## Na primeira vez
O Windows pergunta se o Node.js (o motor do Glimpad) pode usar a rede. Marque **Redes privadas** e clique em **Permitir acesso**. Sem isso, o celular não conecta.

## Atualizar
Rode o instalador novo por cima. A configuração e os aparelhos pareados continuam. Quem tinha o **Painel do PC** (nome antigo) também pode instalar por cima: o instalador traz tudo para a pasta nova e só então remove a antiga.`,
  },
  parear: {
    resumo: "Parear é apresentar o celular ao PC uma vez só. Depois disso, o painel abre direto, sem código e sem senha.",
    definicao: { rotulo: "O que acontece por trás", texto: "O PC entrega ao celular uma chave que só ele reconhece e guarda apenas uma impressão dela (hash), não a chave em si. Nada passa por servidor nosso." },
    md: `## Pelo QR code (mais fácil)
1. No PC, abra pelo Menu Iniciar o atalho **Parear celular**. Aparecem um QR code e um código de 6 dígitos.
2. Aponte a câmera do iPhone para o QR code e toque no aviso que aparecer. O painel abre no Safari e já fica pareado.
3. Para usar como app, com ícone e em tela cheia, siga [Virar app no iPhone](/docs/virar-app).

## Sem câmera: pelo código
1. No iPhone, abra no Safari o endereço que aparece embaixo do QR code. Na rede local ele é parecido com \`http://IP-DO-PC:3000\`; com o Tailscale termina em \`.ts.net\`.
2. Digite o código de 6 dígitos. Ele vale **5 minutos** e funciona **uma vez só**.

## Ver e remover aparelhos
A mesma página lista os aparelhos pareados, com a data do último uso. Remover um aparelho desconecta ele na hora; para voltar, é só parear de novo.`,
  },
  android: {
    resumo: "No Android, o Glimpad é um app próprio. Ele conversa com o PC sempre por conexão criptografada, pelo Wi-Fi de casa ou pelo Tailscale.",
    md: `## O que precisa
- Android 8 ou mais novo.
- O PC com o Glimpad 1.0.8 ou mais novo. A versão 1.0.8 abre a conexão criptografada do Wi-Fi.
- O celular no mesmo Wi-Fi do PC. Para usar fora de casa, o Tailscale no celular e no PC.

## Baixar e instalar
1. No celular, abra a [página de download](/download#android) e toque em **Baixar o app para Android**.
2. Abra o arquivo baixado. O Android avisa que o navegador não pode instalar apps: toque em **Configurações**, ligue **Permitir desta fonte** e volte.
3. Toque em **Instalar**. Se o Play Protect perguntar, toque em **Mais detalhes** e em **Instalar mesmo assim**. O app não está na Play Store, mas o código é aberto.

Depois de instalar, dá para desligar de novo o **Permitir desta fonte**, nas configurações do navegador.

## Parear pelo QR code
1. No PC, abra pelo Menu Iniciar o atalho **Parear celular**.
2. No app, toque em **Ler o QR code** e aponte para a tela do PC.
3. Na primeira vez, o Android pede a câmera: toque em **Permitir**. A leitura é feita no próprio celular, e nenhuma imagem sai do aparelho.

O QR code leva o endereço do PC, o código de 6 dígitos e a **impressão do certificado** do PC. Com ela, o app só aceita conversar com o seu PC.

## Fora de casa, pelo Tailscale
Pareado pelo QR, o app conecta pelo Wi-Fi de casa. Para usar fora de casa, pareie digitando o endereço do Tailscale do PC, que termina em \`.ts.net\`, e o código.

## Tela acesa e deitado
Com o app aberto, a tela não apaga. O painel aparece sempre na horizontal, como no iPhone.`,
  },
  "virar-app": {
    resumo: "No iPhone, o painel vira um app de verdade: ícone na Tela de Início e tela cheia, sem a barra do Safari.",
    md: `## Adicionar à Tela de Início
1. Abra o painel no **Safari** (precisa ser o Safari).
2. Toque em **Compartilhar** e depois em **Adicionar à Tela de Início**.
3. Abra pelo ícone novo. O pareamento feito no Safari continua valendo.

## Tela sempre acesa
Com o painel aberto, a tela do celular não apaga sozinha. Para a tela não marcar, o conteúdo anda alguns pixels de tempos em tempos e escurece depois de alguns minutos parado (veja [Modo noturno e proteção de tela](/docs/modo-noturno)).

## Deitado ao lado do monitor
O painel fica sempre na horizontal, mesmo com o celular em pé, para combinar com o celular deitado na mesa. Dá para mudar isso na [página de administração](/docs/administracao).`,
  },
  "quatro-telas": {
    resumo: "O painel tem quatro telas, trocadas pela barra de cima.",
    md: `## Início
Hora, a música que está tocando, temperaturas e a fileira de atalhos favoritos (até 6).

## Apps & Sites
Os programas, pastas e sites que você escolheu no PC, com ícone e cor, separados em duas colunas: apps e sites.

## PC
Uso e temperatura de CPU, GPU, RAM e disco, o Wi-Fi e os aparelhos Bluetooth. Também tem **Bloquear**, **Suspender** e **Desligar**; suspender e desligar pedem um segundo toque para confirmar.

## Música
Capa, controles e volume de qualquer app de música que apareça no controle de mídia do Windows.`,
  },
  atalhos: {
    resumo: "Atalhos abrem programas, pastas ou sites no PC com um toque. Quem decide o que cada um faz é sempre o PC.",
    md: `## Criar e editar
Na [página de administração](/docs/administracao) você adiciona, edita, reordena (arrastando) e remove atalhos, com prévia do ícone e da cor. Ao salvar, o celular atualiza na hora.

## Tipos
- **App:** um programa ou uma pasta do PC.
- **Site:** um endereço. Ele pode abrir no PC (padrão) ou no Safari do próprio celular.

## Na tela Início
Marque **No início** para o atalho aparecer também na fileira da tela Início (até 6).

## Por que é seguro
O celular manda só o identificador do atalho. O programa ou o endereço que vai abrir vem sempre da configuração guardada no PC.`,
  },
  musica: {
    resumo: "Funciona com qualquer app que aparece no controle de mídia do Windows: Spotify, navegador, Media Player e outros.",
    md: `## O que aparece
Capa, nome da música e do artista, tempo, tocar e pausar, anterior e próxima, e o volume do Windows.

## Capa em alta resolução (opcional)
Por padrão a capa vem do próprio Windows. Se você ligar a opção de capa em alta, o PC manda o nome da música e do artista para a busca pública do iTunes (Apple) para baixar uma capa maior. Ela vem **desligada** e está explicada na [privacidade](/privacidade).

## Se não aparecer
Capa, aleatório e repetir dependem do que cada app informa ao Windows. Veja também [Problemas comuns](/docs/problemas).`,
  },
  "modo-noturno": {
    resumo: "O painel fica ligado o dia inteiro sem marcar a tela e sem iluminar o quarto de noite.",
    md: `## Modo noturno
Num horário escolhido (por padrão das 23:00 às 07:00), o painel escurece.

## Proteção de tela
- **Mover pixels:** o conteúdo anda alguns pixels de tempos em tempos, para a tela não marcar.
- **Escurecer depois de alguns minutos parado:** por padrão, 5 minutos. Um toque acorda.

As duas opções ficam na [página de administração](/docs/administracao).`,
  },
  administracao: {
    resumo: "Tudo do painel se ajusta numa página que só abre no próprio PC.",
    md: `## Abrir
No Menu Iniciar, abra **Glimpad > Administração**. Ela só abre no próprio PC, nunca pelo celular ou por outro aparelho da rede.

## O que dá para mudar
- Atalhos: adicionar, editar, reordenar e remover, com ícone e cor.
- Modo noturno, proteção de tela e orientação do painel.
- Privacidade: capa em alta resolução e registro detalhado.
- Conexão: porta e modo de acesso (rede local ou Tailscale).

## Salvar e reiniciar
Ao salvar, o celular atualiza na hora, e a configuração anterior fica guardada como cópia. Mudanças de porta ou de modo de acesso pedem para reiniciar: o botão **Reiniciar servidor** faz isso sem terminal.`,
  },
  "config-json": {
    resumo: "Tudo o que a página de administração muda fica no arquivo config.json, que também pode ser editado à mão.",
    md: `## Onde fica
Na pasta de instalação, \`%LOCALAPPDATA%\\Programs\\Glimpad\\config.json\`. Pode editar com o Glimpad ligado: ele recarrega sozinho.

## Campos principais
\`\`\`
{
  "porta": 3000,
  "acesso": "rede-local",        // ou "tailscale"
  "capaEmAltaResolucao": false,  // true manda o nome da música à Apple
  "logDetalhado": false,         // true mostra músicas e aparelhos no registro
  "nomeDoPC": "",                // vazio usa o nome do Windows
  "atalhos": [ ... ],
  "modoNoturno": { "ativo": true, "inicio": "23:00", "fim": "07:00" },
  "protecaoDeTela": { "moverPixels": true, "escurecerAposMinutos": 5 },
  "temperatura": { "libreHardwareMonitorUrl": "http://localhost:8085/data.json" }
}
\`\`\`

## Cada atalho
- \`id\`: único, sem espaços.
- \`nome\`, \`icone\` e \`cor\`: como aparece no celular.
- \`tipo\`: \`app\` ou \`site\`.
- \`alvo\`: programa, pasta ou endereço.
- \`abrirNo\`: \`pc\` (padrão) ou \`celular\` (só sites).
- \`noInicio\`: aparece na fileira da tela Início.

Ícones disponíveis: \`globe\`, \`folder\`, \`printer\`, \`flask\`, \`shopping-bag\`, \`sparkles\`, \`gauge\`, \`terminal\`, \`code\`, \`music\`, \`film\`, \`mail\`, \`chat\`, \`game\`, \`calendar\`, \`camera\`, \`box\`.`,
  },
  temperaturas: {
    resumo: "As temperaturas e o uso da GPU vêm do LibreHardwareMonitor, um programa grátis. Sem ele, o painel funciona normal e mostra \"sem sensor\".",
    md: `## Configurar o LibreHardwareMonitor
1. Baixe o [LibreHardwareMonitor](https://github.com/LibreHardwareMonitor/LibreHardwareMonitor) e abra **como administrador**.
2. Em **Options**, ligue **Remote Web Server** (porta 8085), **Start Minimized**, **Minimize To Tray** e **Run On Windows Startup**.
3. Pronto: o Glimpad lê os dados em \`http://localhost:8085/data.json\`, só dentro do próprio PC.`,
  },
  tailscale: {
    resumo: "Com o Tailscale, o painel funciona fora de casa, ganha HTTPS e ninguém do seu Wi-Fi consegue falar com o PC.",
    definicao: { rotulo: "O que é o Tailscale", texto: "Uma rede privada grátis entre os seus aparelhos. O PC e o celular entram na mesma conta e conversam por uma conexão criptografada, de qualquer lugar." },
    md: `## Configurar
1. Instale o Tailscale no PC e no iPhone e entre **na mesma conta** nos dois.
2. Na [página de administração](/docs/administracao), mude o modo de acesso para **Tailscale** e reinicie.
3. O Glimpad liga sozinho o \`tailscale serve\`. A página de administração mostra o endereço, que termina em \`.ts.net\`, ou o que falta fazer.
4. No iPhone, abra esse endereço, pareie de novo e adicione à Tela de Início por ele.

## Se o Glimpad não conseguir ligar sozinho
Num terminal do PC, rode \`tailscale serve --bg 3000\` (troque 3000 pela sua porta, se mudou) e use o endereço que aparecer.`,
  },
  problemas: {
    resumo: "As saídas para os problemas mais comuns.",
    md: `## O celular não conecta
- Confira se o PC e o celular estão no mesmo Wi-Fi, ou os dois no Tailscale.
- Na primeira vez, o Windows pergunta sobre o Firewall: tem de ser **Permitir acesso** em **Redes privadas**. Se clicou em cancelar, procure no Menu Iniciar por **Permitir um aplicativo pelo Firewall do Windows**, clique em **Alterar configurações** e marque **Particular** na linha do Node.js.
- Veja se o Glimpad está ligado: Menu Iniciar > **Glimpad > Iniciar o Glimpad**.

## O código de pareamento não funciona
Ele só vale com a página **Parear celular** aberta no PC, por 5 minutos e uma vez só. Depois de 10 erros, ele é trocado por segurança: use o código que aparece na página.

## Player ou volume não aparecem
A música precisa estar num app que aparece no controle de mídia do Windows. Os erros ficam na **Pasta de logs**, no Menu Iniciar.

## Suspender hiberna em vez de suspender
Se a hibernação estiver ligada no Windows, o comando pode hibernar. Para desligar: \`powercfg /h off\` num terminal como administrador.

## Ainda não resolveu
Abra uma issue no [GitHub](https://github.com/joaorios34-ai/glimpad/issues), contando a versão e o que aconteceu.`,
  },
  desinstalar: {
    resumo: "Remover o Glimpad pelo Windows, com ou sem apagar os seus dados.",
    md: `## Desinstalar
Pelo Menu Iniciar, **Glimpad > Desinstalar**, ou em **Configurações > Aplicativos instalados**.

No fim, o desinstalador pergunta se deve apagar também as suas configurações e os aparelhos pareados. Escolha **Não** se pretende instalar de novo.

## No celular
Remova o ícone da Tela de Início, ou limpe os dados do site no Safari.

## Remover só um aparelho
Abra **Parear celular** no PC e remova o aparelho da lista. Ele é desconectado na hora.`,
  },
};
