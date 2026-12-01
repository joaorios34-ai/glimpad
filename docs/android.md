# App Android (APK): plano

Status: **aprovado pelo João em 30/11/2026**. Decisões:
- APK com Capacitor (versão 9), com a interface do app dentro dele.
- Identificador do app: `com.glimpad.app` (o João pretende comprar o domínio glimpad.com). Não muda depois: trocar faria o Android tratar como outro app.
- O celular chega ao PC **sempre criptografado**: pelo Tailscale (HTTPS) ou pela rede local com HTTPS e certificado fixado.
- No iPhone, nada muda; quando a conexão pela rede local é sem criptografia, o app avisa na tela (feito).
- Não há aparelho Android para testar. O notebook do PC principal está com pouco espaço: o Android Studio e o emulador ficam em **outra máquina do João**. O APK é compilado no GitHub Actions (não precisa do Android Studio para gerar), baixado nessa outra máquina e testado no emulador. Depois, alguém da família testa pela área `/teste` do site.
- No emulador da outra máquina dá para testar o caminho do Tailscale (pelo endereço `.ts.net` ou o IP 100.x do PC). O HTTPS da rede local só dá para testar com as duas máquinas no mesmo Wi-Fi.

## Por que a interface vai dentro do APK
Servida pelo PC, ela ficaria presa ao endereço de cada PC e não teria os recursos nativos (tela acesa, orientação, leitura de QR, conexão com certificado fixado).

## Etapas
1. **Servidor: HTTPS na rede local.**
   - Na primeira vez, o PC gera um certificado próprio (com SAN para os IPs da rede local) e guarda em `server/data` (dado do PC, nunca no repositório nem no instalador).
   - Uma porta HTTPS nova, só para o app Android, ao lado da atual.
   - O `/parear` passa a ter, no QR code, o endereço HTTPS e a **impressão SHA-256 do certificado**.
   - A origem do app Android entra na lista de origens aceitas. O resto da segurança não muda (token na primeira mensagem, código de 5 minutos e uma vez só, `soNoPC` no admin).
2. **App: transporte em código nativo.**
   - O navegador interno do Android não tem um jeito documentado de aceitar um certificado próprio no WebSocket (há relatos de falha). Por isso a conexão abre em código nativo (OkHttp, com o certificado fixado pela impressão do QR) e repassa as mensagens para a interface.
   - No Tailscale, o certificado é público e válido: usa o caminho normal.
   - `conexao.tsx` ganha uma camada de transporte: WebSocket do navegador (iPhone e PC) ou o nativo (Android).
3. **Primeira abertura no Android:** ler o QR code da página Parear celular (endereço, código e impressão). Sem câmera: digitar o endereço do Tailscale e o código.
4. **Tela acesa e orientação:** plugins do Capacitor. Conferir antes a compatibilidade com o Capacitor 9 (o `@capacitor-community/keep-awake` está na 8.0.1).
5. **Build e assinatura no GitHub Actions**, junto com o instalador a cada tag `v*`. A chave de assinatura é gerada pelo João e fica só nos Secrets (`*.jks`/`*.keystore` já estão no `.gitignore`).
6. **Site:** trocar "Android: em breve" pelo download do APK e uma página na documentação.

## Riscos a conferir antes de codar cada etapa
- Biblioteca de QR e plugin de tela acesa compatíveis com o Capacitor 9.
- Android 14+ e permissões de rede local.
- Privacidade: a leitura do QR é feita no aparelho; nada sai para a internet. Atualizar o `PRIVACIDADE.md` se algo mudar.

## Andamento
- 30/11/2026: etapa 1 (HTTPS local no servidor) e etapa 2 (projeto Capacitor, plugin ConexaoSegura, pareamento pelo endereço do Tailscale e APK de teste no Actions, workflow `App Android`) prontas. Ainda não testado em aparelho ou emulador.
- Leitor de QR com jsQR (no próprio aparelho). O ML Kit do Google foi descartado porque manda diagnósticos e métricas de uso ao Google, contra a regra "sem telemetria".
- Tela acesa pelo `FLAG_KEEP_SCREEN_ON` na MainActivity (sem plugin). Orientação: o app já desenha deitado quando o aparelho está em pé (`orientacao.tsx`), sem mudança.
- 01/12/2026, primeiro teste no emulador (Android 17): o pareamento pela rede local esgotava o tempo. Com `targetSdk` 37, o Android 17 bloqueia a rede local sem a permissão `ACCESS_LOCAL_NETWORK` (grupo "Dispositivos por perto"). O plugin agora pede essa permissão antes de conectar pela rede local; pelo Tailscale ela não é pedida.
- 01/12/2026: chave de assinatura definitiva nos Secrets (backup fora do GitHub, com o João) e teste completo no emulador (Android 17) pela rede local. Site com o download, o guia e a privacidade do Android já no main (PR #15). Primeira versão com o APK: 1.0.9.
