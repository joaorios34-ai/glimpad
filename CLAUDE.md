# Glimpad (antes "Painel do PC") — contexto para o Claude

Responda sempre em **português do Brasil**. O alvo principal é Windows no PC e iPhone no celular, com acesso pelo Tailscale (HTTPS pelo `tailscale serve`).

## O que é
Um painel no estilo PhoneBox para controlar e acompanhar o PC pelo celular:
- **app/**: PWA em React + Vite + Tailwind v4 + componentes shadcn escritos à mão, com animações do motion/react.
  - Telas: Início, Apps & Sites, PC, Música.
  - Tela `/admin`, que só abre no PC.
- **server/**: Node (ESM), Express + ws. Entrega o app, conversa por WebSocket e lê os dados do Windows.
- Começou no Macro Deck. A ideia é virar projeto open source no GitHub, com instalador para Windows e, depois, um APK para Android.

## Como rodar e testar
- Desenvolvimento: `npm run dev:server` e `npm run dev:app`. Build: `npm run build`.
- **Fora do Windows**, use `PAINEL_DEMO=1` para ter dados de exemplo de rede e Bluetooth; o player fica desligado.
- Testar o helper de música no Windows: `npm run testar-midia`.
- No PowerShell, use `npm.cmd`, porque o `npm.ps1` é bloqueado pela ExecutionPolicy.

## Arquivos principais
- **`server/src/config.js`**: carrega o `config.json`, preenche os padrões, recarrega quando o arquivo muda.
  - `configPublica()` é o que o celular vê, sem caminhos do PC.
  - `configEditavel`, `validarConfig` e `salvarConfig` servem o `/admin`; o salvamento é atômico e guarda um `.bak`.
- **`server/src/auth.js`**: pareamento.
  - O código vale 5 minutos e uma vez só, e só com a página `/parear` aberta no PC. No máximo 5 tentativas por minuto por IP e 10 erros por código (somando todos): no décimo, o código é trocado e a página avisa.
  - O PC guarda só o SHA-256 do token. `autenticar()` devolve o id do aparelho.
- **`server/src/index.js`**: rotas e WebSocket.
  - O token vai na **primeira mensagem** `{tipo:'auth'}`, nunca na URL.
  - Origin conferida. Código 4001 = token recusado.
  - Rotas de administração usam o middleware `soNoPC`: só localhost (sem X-Forwarded-For), mesma origem, JSON.
  - `/parear` mostra QR code, código e lista de aparelhos.
  - `POST /api/admin/reiniciar` abre uma cópia nova do servidor e sai.
- **`server/src/tls.js`**: nos dois modos, gera o certificado próprio do PC (em `server/data/tls`) para o HTTPS da porta seguinte, usado pelo app Android; a impressão SHA-256 vai no QR (`&tls=porta&fp=impressão&lan=IP do Wi-Fi`).
- **`server/src/endereco.js`**: descobre o endereço que vai no QR.
  - No modo `acesso: "tailscale"`, roda `tailscale serve --bg <porta>` sozinho e guarda o resultado em `estadoTailscale`.
  - No modo rede local, usa o IP do Wi-Fi.
- **`server/helpers/midia.ps1`**: processo PowerShell 5.1 que fica rodando e troca JSON por stdin/stdout. Lê o player pelo SMTC e o volume pelo Core Audio. Armadilhas do PS 5.1:
  - ler stdin com `StreamReader` em `OpenStandardInput`, porque `[Console]::In.ReadLineAsync` trava;
  - `[Math]::Min` com doubles explícitos;
  - capa via `AsStreamForRead` chamado por reflexão.
- **`server/src/capas.js`**: capa em alta pela busca do iTunes. É opcional (`capaEmAltaResolucao`) porque manda o nome da música para a Apple.
- **`app/src/lib/conexao.tsx`**: conexão WebSocket com reconexão automática.
  - O token fica no localStorage **e** num cookie: no iPhone, ao adicionar à Tela de Início, só os cookies passam do Safari para o app.
  - No app Android, a conexão vai pelo `SocketNativo` (`app/src/lib/nativo.ts`). Com o PC no modo Tailscale, alterna entre o Wi-Fi e o `.ts.net` (`reserva`) a cada falha.
- **`app/android/`**: app Android (Capacitor 9, `com.glimpad.app`). Plano e histórico em `docs/android.md`.
  - `ConexaoSeguraPlugin.java` (OkHttp): na rede local, só aceita o certificado com a impressão do QR; no Tailscale, validação normal.
  - Android 17 (`targetSdk` 37): sem `ACCESS_LOCAL_NETWORK`, a rede local só esgota o tempo. O plugin pede a permissão antes de conectar pela rede local.
  - Leitor de QR com jsQR (`LeitorQR.tsx`). O ML Kit foi descartado porque manda métricas ao Google.
  - O workflow `App Android` assina o APK com a chave dos Secrets (`ANDROID_KEYSTORE_*`, `ANDROID_KEY_*`). Push no branch `android` atualiza o pré-lançamento `android-teste`; tag `v*` anexa o APK à release. O backup da chave fica com o João, fora do GitHub: sem ela, nenhuma atualização instala por cima.
  - O Android Studio e o emulador ficam em outra máquina do João; no emulador, o PC é `10.0.2.2`.
- **`app/src/lib/orientacao.tsx`**: quando a tela está em retrato, desenha o painel girado 90°.
  - Use `pontoNoElemento()` para converter toques; o slider é próprio por causa disso.
- **`app/src/hooks/uteis.ts`**: `useTelaAcesa` usa o Wake Lock e, se ele falhar, um vídeo mudo em loop (`public/acordado.mp4`).
- **`scripts/instalador/`**: instalador NSIS. `construir.sh` monta tudo com o Node 22 para Windows do pacote npm `node-win-x64` e confere a assinatura da OpenJS.
  - Instala em `%LOCALAPPDATA%\Programs\Glimpad`, sem pedir administrador. Ao atualizar, mantém o `config.json` e `server\data`.
  - Se achar uma instalação antiga do "Painel do PC" (`%LOCALAPPDATA%\Programs\PainelDoPC`), traz o `config.json` e o `server\data` e só então remove a antiga (função `MigrarDoPainelDoPC` em `glimpad.nsi`).
  - As chaves `painel-pc-token` e `painel-pc-orientacao` no celular mantêm o nome antigo: mudar tiraria o acesso de quem já pareou.
- **`scripts/iniciar-oculto.vbs`**: liga o servidor escondido. A pasta `server\data` é criada pelo VBS; não ponha `if not exist` dentro do `cmd /c`, porque ele engole o resto da linha.

## Regras do projeto
- **Nunca** commitar nem empacotar dados pessoais ou chaves: `config.json`, `config.json.*`, `server/data`, `.env`, `*.jks`/`*.keystore`. Já estão no `.gitignore`.
- **Opção nova de config**: padrão em `config.js` (`padrao`, `carregar`, `configEditavel`, `validarConfig`), exemplo genérico em `config.exemplo.json`, campo no `Admin.tsx`. Se o celular precisar dela, também em `configPublica` e `app/src/lib/tipos.ts`.
- O celular só manda o **nome** de uma ação ou o **id** de um atalho; o que roda no PC sai sempre do `config.json`.
- Sem telemetria. Qualquer coisa que saia do PC precisa ser opcional e constar no `PRIVACIDADE.md`.
- Logs mínimos: nomes de músicas e de aparelhos só com `logDetalhado: true`.
- Visual: tema escuro `#0b1120`, cards do shadcn, ícones do lucide, animações com mola, textos curtos em português.

## Como trabalhar
Adaptado das diretrizes inspiradas em Andrej Karpathy (github.com/multica-ai/andrej-karpathy-skills).
- **Antes de codar:** diga as suposições. Se o pedido tiver mais de uma leitura, mostre as opções em vez de escolher calado.
- **Simples:** o mínimo que resolve o pedido. Nada de opção, abstração ou tratamento de erro que ninguém pediu.
- **Cirúrgico:** mexa só no necessário e siga o estilo do arquivo. Código morto que já existia: avise, não apague.
- **Verificável:** defina antes como saber que deu certo e confira antes de dizer que terminou:
  - código do app: `npm run build` (o `tsc` acusa import e variável sem uso);
  - tela: abrir no Chrome DevTools, conferir o console e tirar print;
  - servidor: subir e testar a rota ou a mensagem do WebSocket.

### Skills de código
- **Antes de qualquer tarefa de codar:** `oh-my-claudecode:minimal-code-discipline`.
- **Mudança grande ou em mais de uma parte ao mesmo tempo:** `oh-my-claudecode:architect` antes de começar. Só quando mexer de verdade em app e servidor juntos ou criar módulo novo; várias telas no mesmo padrão não precisam dele.
- **Ao fechar cada etapa** (uma tela, uma parte do app): `/simplify` só no que a etapa mudou. Não esperar o fim de tudo, para cada passada ser pequena.
- **Mudança muito grande nos arquivos** (mais de ~300 linhas alteradas ou um arquivo reescrito): `oh-my-claudecode:ai-slop-cleaner` no fim, antes do `/code-review`.
- **Ao fim da mudança inteira:** `/code-review` sobre o conjunto, em `medium`; `high` só em mudança de segurança (pareamento, auth, TLS). O `/simplify` cuida das etapas; o `/code-review`, da mudança como um todo.

## Situação atual (01/12/2026)
- Versão 1.0.9 publicada: instalador do Windows e o primeiro APK Android, assinado com a chave definitiva e testado no emulador (Android 17) pela rede local.
- Em uso real pelo instalador e pelo Tailscale (endereço `.ts.net` do próprio PC).
- Já pronto:
  - pareamento por QR (iPhone pelo navegador; Android pelo leitor do app);
  - HTTPS na rede local para o app Android (porta seguinte à do painel), nos dois modos;
  - `/admin` com edição de atalhos, botão de reiniciar o servidor e opção de orientação;
  - painel sempre na horizontal;
  - tela sempre acesa;
  - cards de rede e Bluetooth;
  - PRIVACIDADE.md, SECURITY.md, licença MIT, Dependabot, gitleaks e os workflows que geram o instalador e o APK a cada tag `v*`;
  - site publicado em `https://glimpad.pages.dev` (Cloudflare Pages, build a cada push no `main`, pasta `site/`), aberto, com o download do Android.
- Ainda não confirmado em Windows real: a propriedade "conectado" do Bluetooth (`bluetooth.ps1`).

## Próximos passos combinados
1. ~~**Site de teste da família**~~: publicado em 01/12/2026 em `glimpad.pages.dev`, aberto (sem Cloudflare Access: o projeto é open source). A área `/teste` manda erros e "funcionou" para o GitHub Issues; a família avisa o João direto. Nada de e-mail no site. Release nova ou editada dispara o workflow `Site`, que chama o deploy hook do Pages (segredo `CLOUDFLARE_DEPLOY_HOOK`).
2. ~~**Publicar no GitHub**~~: feito em 29/11/2026. Repositório público `joaorios34-ai/glimpad` (antes `painel-pc`, que redireciona), release v1.0.5 com o instalador. Pendente: o PR #6 do Dependabot (TypeScript 7, Vite 8, Express 5, motion 14, lucide 1.x...) quebra o build e precisa de migração.
2b. **Landing page** em `site/` (mesma stack do app): apresentação, documentação, download apontando para o GitHub Releases e novidades geradas no build a partir das releases.
3. ~~**App Android**~~: feito em 01/12/2026, na 1.0.9.
3b. **Depois do Android, recursos inspirados no Macro Deck**, nesta ordem:
   - grade de widgets editável só no `/admin`: telas criadas e apagadas pelo usuário, colunas e linhas, espaço, `cantos`, `contorno`, auto organização, fundo, widgets com `larg`x`alt` células;
   - presets exportáveis, sem nada que rode no PC;
   - ícones, fontes e papel de parede importados;
   - integrações locais (OBS e apps de live, Steam, Home Assistant, Jellyfin) e depois Spotify e Outlook;
   - app de PC em Tauri.
4. **graphify** (`uv tool install graphifyy --python 3.13`, depois `/graphify .`) para mapear o projeto. O Python 3.15 não funciona, porque o tree-sitter não tem versão pronta para ele.
