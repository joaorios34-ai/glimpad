# Segurança

## Como avisar uma falha

**Não abra uma issue pública** para falhas de segurança. Use o botão *Report a vulnerability* na aba **Security** do repositório (aviso privado do GitHub). Tente incluir:

- o que dá para fazer com a falha;
- os passos para reproduzir;
- a versão ou o commit.

A ideia é responder em até 7 dias e publicar a correção antes de divulgar os detalhes. Quem avisar recebe crédito no changelog, se quiser.

## Como o painel se protege

- **Pareamento:** código de 6 dígitos que só aparece no próprio PC, vale 5 minutos e uma vez só, e só é aceito enquanto a página `/parear` está aberta no PC. No máximo 5 tentativas por minuto por IP e 10 erros por código, somando todos os aparelhos: no décimo erro o código é trocado e a página avisa.
- **Tokens:** 256 bits aleatórios; o PC guarda só o hash SHA-256. O token vai na primeira mensagem do WebSocket, nunca na URL.
- **Aparelhos:** a página `/parear` (só acessível pelo próprio PC) lista e remove aparelhos; um aparelho removido é desconectado na hora.
- **Origem:** o servidor recusa WebSocket e chamadas de API vindas de páginas de outros sites.
- **Comandos:** o celular manda só o nome de uma ação ou o id de um atalho; o que roda no PC vem sempre do `config.json`.
- **Rede:** com `"acesso": "tailscale"`, o servidor escuta só no próprio PC e o celular entra pelo `tailscale serve` (HTTPS). No modo `rede-local`, o navegador conversa sem criptografia (o app avisa na tela): use apenas em redes de confiança. Nos dois modos, o PC também abre HTTPS na rede local, na porta seguinte (só para o app Android), com um certificado próprio gerado na primeira vez e guardado em `server/data/tls`; o app Android só confia nesse certificado, pela impressão SHA-256 que recebe no QR code.

## Fora do escopo

- Alguém com acesso ao PC desbloqueado (essa pessoa já controla o PC).
- Usar o modo `rede-local` em Wi-Fi público.

## Versões com suporte

Só a versão mais recente da branch `main` recebe correções.
