# Privacidade

Versão curta: **o Glimpad não tem servidor nosso, não tem conta e não tem telemetria.** Ele roda inteiro no seu PC e conversa só com os celulares que você parear.

## O que fica guardado, e onde

| Dado | Onde fica | Para quê |
|---|---|---|
| Suas configurações e atalhos (`config.json`) | Só no seu PC | Montar as telas do app |
| Aparelhos pareados (`server/data/dispositivos.json`) | Só no seu PC | Saber quem pode entrar. Guarda o nome do aparelho, as datas e um **hash** do token, nunca o token em si |
| Token de acesso | Só no celular (armazenamento do app) | Entrar sem parear toda vez |
| Uso de CPU, RAM, temperatura, rede, Bluetooth, música tocando | Em lugar nenhum: é lido na hora, mandado ao celular e descartado | Mostrar na tela |

Nada disso é enviado para nós ou para terceiros.

## A única exceção (desligada por padrão)

Se você ligar `"capaEmAltaResolucao": true` no `config.json`, o PC manda **o nome da música e do artista** para a busca pública do iTunes (Apple), para baixar a capa em alta resolução. A Apple recebe esse pedido como receberia de qualquer navegador, junto com o IP da sua internet. Com a opção desligada, a capa vem só do próprio Windows.

## O que não fazemos

- Não há analytics, rastreamento, anúncios ou relatório de erros automático.
- O app não pede localização, contatos nem microfone. Só o app Android pede a câmera, e só para ler o QR code da página Parear celular: a leitura é feita no próprio aparelho, sem serviço do Google, e nenhuma imagem sai do celular. No Android 17 ou mais novo, ele também pede "Dispositivos por perto", que o Android exige para falar com o PC pelo Wi-Fi; o app só usa essa permissão para se conectar ao endereço do QR code, sem procurar outros aparelhos na rede.
- Os logs do terminal não mostram nomes de músicas nem de aparelhos, a não ser que você ligue `"logDetalhado": true` para investigar um problema.

## Apagar tudo

Apague a pasta `server/data` no PC (remove todos os pareamentos) e desinstale o app ou limpe os dados do site no celular. Para remover um aparelho só, use a página `http://localhost:3000/parear` no PC.

## Dúvidas

Abra uma *issue* no repositório. Se mudarmos algo nesta política, a mudança aparece no histórico deste arquivo.
