# Site do Painel do PC: brief para aprovação

Status: **rascunho, aguardando aprovação**. Nada do site é construído antes de este documento ser aprovado pelo João, pela Impeccable (`shape` + `new-work`) e pelas skills do Emil (`emil-design-eng`, `choreograph`).

Fontes: `PRODUCT.md`, README, `PRIVACIDADE.md`, `SECURITY.md`, releases do GitHub. Composição da página inicial escolhida na rodada de decisão da Impeccable: **Antes e depois** (esboço em `.impeccable/mocks/decision/antes-depois.html`).

## 1. Para quem e para quê

- **Quem chega:** usuário comum de Windows, curioso, vindo de um link ou de uma busca. Nunca abriu um terminal. Usa iPhone na maioria; Android ainda não é atendido.
- **Modo da página inicial:** Persuade (convencer e levar ao download). Documentação, novidades e privacidade: Read (entender).
- **O que ele precisa entender em segundos:** o celular que já fica na mesa vira um painel do PC; é grátis, open source, sem conta e sem nuvem; o próximo passo é baixar.
- **Sucesso:** clicar em "Baixar para Windows" e conseguir instalar e parear sem pedir ajuda.

## 2. Prova, não promessa

- A prova é o próprio painel funcionando: as telas reais do app (prints do João; até lá, capturas do modo demo marcadas "exemplo").
- O antes e depois tem que ser **honesto**. Contagens verificáveis no Windows 11, sem exagero de comercial de TV:

| Tarefa | Antes (teclado e mouse) | Com o painel |
|---|---|---|
| Pausar a música durante um jogo | Alt+Tab até o app de música, pausar, Alt+Tab de volta (3 passos) | 1 toque |
| Suspender o PC | Iniciar > Energia > Suspender (3 cliques) | 2 toques (o segundo confirma) |
| Abrir um programa | Iniciar, digitar o nome, Enter (3 passos) | 1 toque |
| Ver a temperatura da GPU | Ctrl+Shift+Esc > Desempenho > GPU (3 passos, com o jogo minimizado) | 0 toques: está na tela |

  Nota de rodapé na própria seção: "Teclados com teclas de mídia já pausam a música com um toque."
- **Proibido inventar:** depoimentos, número de downloads ou usuários, avaliações, imprensa, benchmarks.

## 3. Mapa do site

Todas as páginas em português (`/`) e inglês (`/en/`), com troca de idioma que mantém a página atual.

| Rota | Modo | Conteúdo |
|---|---|---|
| `/` | Persuade | Página inicial (seção 4) |
| `/download` | Persuade | Versão atual (lida das releases no build), botão que baixa o `.exe` direto do GitHub Releases, tamanho, SHA-256 e como conferir, passo a passo do aviso "O Windows protegeu o computador", requisitos, versões anteriores, "Android: em breve" |
| `/docs/...` | Read | Documentação com menu lateral (seção 5) |
| `/novidades` | Read | Lista de versões gerada no build a partir das releases do GitHub |
| `/privacidade` | Read | `PRIVACIDADE.md` + a tabela "O que sai do seu PC" |
| `/seguranca` | Read | `SECURITY.md`: o que é protegido e como avisar de uma falha |
| `/teste` | Read | **Área fechada** pelo Cloudflare Access (código por e-mail): versão de teste, o que testar, como avisar de erros |
| `404` | Read | Página não encontrada com links para início e docs |

## 4. Página inicial, de cima para baixo

1. **Primeira tela: antes e depois.** Título, quatro abas de tarefa (tabela da seção 2), duas colunas: à esquerda os passos com teclado e mouse; à direita o celular deitado mostrando a tela real do painel para aquela tarefa. Botão "Baixar para Windows" com versão, tamanho e "grátis, open source, sem conta" visível sem rolar.
2. **As quatro telas:** Início, Apps & Sites, PC, Música, cada uma com o print real e uma frase.
3. **Instalar em três passos** (versão curta da escolha "A instalação é a página"): baixar, parear pelo QR, adicionar à tela de início. Link para `/download` e `/docs`.
4. **O que sai do seu PC:** a tabela da privacidade (doação do livro-caixa): cada linha com "nada" e o link para a linha exata do `PRIVACIDADE.md`; só a capa em alta resolução aparece em índigo, como opcional e desligada.
5. **Open source:** licença MIT, link para o GitHub, como contribuir, como avisar de erros.
6. **Fechamento:** o botão de download de novo, com requisitos (Windows 10 ou 11, iPhone com Safari).
7. **Rodapé:** links das páginas, troca de idioma, versão atual, licença.

Termos técnicos (Tailscale, PWA, pareamento) ganham uma definição curta ao lado na primeira vez que aparecem (doação da revista).

## 5. Documentação (`/docs`)

Menu lateral fixo no computador, lista recolhível no celular. Conteúdo reescrito a partir do README, em Markdown dentro do site, nos dois idiomas:

- **Começar:** Instalar · Parear o celular · Virar app no iPhone
- **Usar:** As quatro telas · Atalhos · Música · Modo noturno e proteção de tela
- **Configurar:** Página de administração · `config.json` · Temperaturas (LibreHardwareMonitor)
- **Fora de casa:** Tailscale com HTTPS
- **Ajuda:** Problemas comuns · Desinstalar e apagar tudo

## 6. Movimento (revisado pelas skills do Emil)

Regras gerais:
- Mesma família de molas do app (`mola` e `molaSuave` em `app/src/lib/animacoes.ts`), para site e app terem o mesmo peso.
- Entradas e saídas com ease-out forte (`cubic-bezier(0.23, 1, 0.32, 1)`); nunca ease-in.
- Só `transform` e `opacity`. Hover só em `(hover: hover) and (pointer: fine)`.
- `prefers-reduced-motion`: sem deslocamento, só opacidade; a sequência do antes e depois pula direto para o estado final.

**Primeira tela, ao carregar (vista uma vez por visita):**

| Elemento | Papel | Começa | Duração | Movimento | Relação |
|---|---|---|---|---|---|
| Título | Principal | 0 ms | 500 ms | opacidade + sobe 12 px | — |
| Abas de tarefa | Apoio | 90 ms | 400 ms | opacidade + sobe 6 px | Sobrepõe o título |
| Coluna "antes" e celular | Apoio | 150 ms | 450 ms | opacidade + sobe 8 px | Juntos: são o mesmo momento |
| Botão de download | Apoio | 150 ms | 400 ms | só opacidade | Junto com as colunas; clicável desde o primeiro quadro |
| Fundo, menu | Parados | — | — | — | — |

**Interação assinatura, ao trocar de aba (algumas vezes por visita):**
1. Conteúdo das duas colunas troca por crossfade, 200 ms, ease-out, sem stagger (`popLayout`). Entra do lado da aba de onde o usuário veio.
2. Os passos "antes" são riscados em sequência (causa e efeito: cada passo leva ao próximo): 60 ms entre eles, encurtando, cada traço em 180 ms. Começa junto com o crossfade, não depois.
3. No último traço, o botão correspondente no celular "aperta" com a mola do app (`toque`: escala 0,94), sincronizado com o fim do último traço.
4. Trocar de aba no meio para tudo e começa a nova sem empilhar. Repetir a mesma aba não reanima.

**Luz e rolagem (aprovado pelo João em 30/11/2026, rascunho em `.impeccable/mocks/cinema/primeira-tela.html`, quadros na página Início do Figma):**
- **Luz:** atrás do celular há uma luz na parede e um reflexo na mesa, na cor da tarefa (música: roxo da capa; programa: azul do atalho; temperatura: laranja; suspender: quase apagada, e o monitor desliga). A troca é só de opacidade entre camadas já coloridas, 700 ms, ease-out forte. Sem `filter: blur` (o degradê radial já é suave). A tela do celular troca em 300 ms. Com "reduzir movimento" a troca continua, porque é só opacidade e ajuda a entender.
- **Rolagem:** a primeira tela fica fixa por cerca de 1,4 altura de tela. Pela animação por rolagem do CSS (`animation-timeline`), a câmera aproxima do celular (só `transform`, mapeamento linear com a rolagem), os passos do "antes" são riscados em sequência, o botão do celular aperta (escala 0,94) e o "antes" dá lugar ao "Com o Glimpad". Isso substitui o risco em sequência ao trocar de aba: os riscos agora seguem a rolagem.
- **Sem suporte ou com "reduzir movimento":** sem câmera e sem fixar a tela; os passos aparecem riscados e o "depois" visível. Suporte conferido em 30/11/2026: Safari 26 em diante e Chrome/Edge 115 em diante têm `animation-timeline: view()`; Safari 18 e anteriores e o Firefox (sem a opção ligada) caem no estado parado. No CSS, `animation-timeline` vem **depois** do atalho `animation`, senão é zerado. No Safari a animação por rolagem ainda pode não ser acelerada pela placa de vídeo: medir no iPhone.
- **Celular:** nada fica fixo, porque a primeira tela é mais alta que o iPhone com as barras do Safari (uns 660 px). Os primeiros 440 px de rolagem da página (`scroll(root)`) guiam a câmera (1,3x), os riscos e o toque; o "antes" fica embaixo da cena; o botão principal é "Mandar o link para o PC". No computador, o efeito liga a partir de 600 px de altura (cobre o notebook 1366x768), e não mais 700.

**Abaixo da dobra:** cada seção aparece uma vez ao entrar na tela (opacidade + sobe 8 px, 400 ms). Um container por entrada: os filhos não ganham stagger.

**O que não se mexe, e por quê:**
- Menu e rodapé: aparecem em todas as páginas; animar cansa.
- Linhas da tabela de privacidade: é leitura; movimento atrapalharia.
- Texto da documentação e das novidades: modo Read.
- Dados do download (versão, tamanho, SHA-256): são fatos para conferir.
- Nenhum loop de atenção na página inicial.

**Para conferir na gravação:** se os traços do "antes" leem como uma onda, não como fila; se o aperto no celular cai junto com o último traço.

## 7. Restrições

- **Stack:** Vite + React + Tailwind v4 + shadcn + motion, em `site/`, reaproveitando os tokens do app (`app/src/index.css`).
- **Páginas estáticas:** cada rota sai pronta em HTML no build (para busca e para funcionar sem JavaScript). A ferramenta de pré-renderização ainda vai ser escolhida.
- **Privacidade do site:** nenhum analytics, nenhum script de terceiros, nenhuma fonte de fora (se houver fonte, ela é hospedada no próprio site). As novidades e a versão vêm do GitHub **no build**, não no navegador do visitante. O botão de download leva ao GitHub, e isso é dito na página `/download`.
- **Hospedagem:** Cloudflare Pages; `/teste` protegido pelo Cloudflare Access.
- **Acessibilidade:** contraste AA no tema escuro, navegação por teclado nas abas, foco visível, textos alternativos nos prints.
- **Celular:** a página inicial funciona em 390 px de largura; no celular, as duas colunas do antes e depois ficam uma sobre a outra.

## 8. Decisões

Respondidas em 29/11/2026:
- **Fonte:** texto na fonte do sistema (SF no iPhone e no Mac, Segoe UI no Windows); **títulos em Bricolage Grotesque** (OFL), hospedada no próprio site, escolhida no mostruário entre ela, Schibsted Grotesk e Unbounded. Usar o eixo de tamanho óptico (`opsz`): perto de 72 nos títulos grandes, perto de 36 nos menores. Só os pesos usados vão no arquivo final.
- **Avisar erros em `/teste`:** botão que abre o e-mail do testador com assunto, versão e Windows já preenchidos. O endereço de destino **nunca entra no repositório**: vem de uma variável de ambiente do Cloudflare Pages no build e só pode aparecer no HTML da rota `/teste` (protegida pelo Access), nunca num JavaScript ou CSS compartilhado entre as páginas. O build falha se encontrar o endereço fora de `/teste`.
- **Notas em inglês:** cada release passa a ter as notas em português e inglês, separadas por um marcador; o site separa as duas no build.

Ainda em aberto:
1. Domínio do site.
2. Prints reais do painel e foto do celular na mesa (o João fornece; até lá, modo demo marcado "exemplo").

## 8b. Design no Figma

Arquivo: https://www.figma.com/design/2u9erhqGlaveXB7k8oApcP (páginas Fundamentos, Início, Outras páginas). **Desenho aprovado pelo João em 30/11/2026** (Início, Outras páginas e Movimento). O João pediu para ser avisado antes de o código realmente começar.

Críticas da Impeccable na página Início (só revisão de design; o detector roda no código): 21/32 → 24/36 → **24/32 (75%, Bom)**, em `.impeccable/critique/`.

Pendentes da 3ª crítica resolvidos em 30/11/2026 (só falta a foto real da cena):
- Fatos do download e aviso do Windows num bloco só sob o botão; SHA-256 saiu da primeira tela (fica no /download). Paddings da comparação reduzidos: no 1366 ela termina em 648 px (guia de 650).
- Celular: o "depois" (mini player) vem logo abaixo das abas.
- Quatro telas em grade 2x2, miniaturas com 592 px de largura; "Política ›" removida das linhas.
- Cena: o toque apertado é no botão de pausar. Passo 1 mostra o aviso do Windows em duas telas; passo 3 ganhou ilustração do Compartilhar > Adicionar à Tela de Início (também no celular). "Fechar" só esconde o guia; o download continua.

Lista original (3ª crítica):
- P2: juntar num bloco só, sob o botão, os fatos do download e o aviso do Windows; levar o SHA-256 da primeira tela para `/download`.
- P2: no celular, mostrar o "depois" (mini player) já na primeira tela.
- P3: miniaturas de Apps, PC e Música ilegíveis em "Quatro telas"; "Política ›" repetida 4 vezes na tabela de privacidade.
- Toque apertado aparece no play numa tarefa de pausar; passo 3 sem apoio visual; ilustração do aviso do Windows mostra os dois botões juntos (no real são dois tempos); definir o que "Fechar" faz com o download.
- Cena da primeira tela: imagem gerada no ChatGPT com a tela real encaixada (`.impeccable/mocks/cena/`, origem registrada); trocar pela foto real.

**Outras páginas** (30/11/2026): Download, Docs (artigo de exemplo "Parear o celular"), Novidades, Privacidade, Segurança, Teste e 404, cada uma em 1440 e 390, mais os estados menu aberto, lista da documentação aberta e "Copiado". Crítica da Impeccable: 28/40 (70%, Bom). Corrigido depois dela:
- No celular, Download e Teste trocam o botão de baixar por "Mandar o link para o PC" e "Copiar o link"; o `.exe` fica como link secundário.
- Teste: o e-mail de erro só preenche a versão (Windows e celular ficam para o testador); botão "Copiar o texto" e endereço visível só nessa página; botão "Testei, funcionou"; as caixas não guardam nada.
- Privacidade: uma tabela só, com a coluna "Vai para a internet?"; seção "Este site" (Cloudflare, GitHub, Tailscale); link para Segurança. Na Início, o título virou "O que vai para a internet".
- Download: o SHA-256 é conferido por um comando que responde True ou False.
- Menu do topo: "Privacidade e segurança". Rodapé do celular em duas colunas com linhas de 44 px.

2ª crítica: 27/40 (rodada mais ampla, com estados e recortes da Início). Corrigido depois dela:
- Privacidade: linha "Fora de casa, pelo Tailscale" (passa criptografado); "Sem cookies (só o de login da área de teste)". Na Início, a linha dos sensores cita o Tailscale.
- Download: passo 4 "Firewall do Windows" (Node.js, Redes privadas, Permitir acesso) e ilustração do passo do navegador, em grade 2x2; conferência do hash foi para o fim, como opcional, com o caso "(1).exe"; no celular ela some; "grátis, open source, sem conta" junto da versão. **Conferir num Edge real** os textos "Manter" e "Mostrar mais > Manter mesmo assim" antes do código.
- Consistência: hash sempre "impressão (hash)"; troca de idioma no rodapé como "Português · English"; sobretítulos repetidos removidos; rótulos de botão iguais no computador e no celular.
- Contraste: `cor/texto-fraco` do site passou de `#64748b` para `#7c8aa0` (4,95:1 no card); o app continua com `#64748b`.
- Segurança: a grade de 6 cards virou lista com ícones.
- Docs: exemplo principal de endereço é o da rede local; Teste: o e-mail não preenche Windows nem celular (o navegador não distingue Windows 10 de 11 com segurança).

## 9. Rascunho do contrato de direção (Impeccable)

- **THESIS:** a página prova a economia de passos com tarefas reais e honestas; recusa o "hero com frase, subtítulo e fileira de cards iguais".
- **OWN-WORLD:** o mundo do app: fundo `#0b1120`, cards `#111a2e` com borda `#1e293b`, texto `#e2e8f0` e `#94a3b8`, índigo `#6366f1` só no que é ação ou destaque, raios de 1,1 rem, algarismos tabulares, molas do app.
- **STORY:** o visitante vê uma tarefa que faz todo dia, entende que o celular ao lado faz em um toque, confia porque nada sai do PC, e baixa.
- **FIRST VIEWPORT:** título no topo à esquerda; abas de tarefa logo abaixo; coluna "antes" à esquerda e celular deitado à direita, lado a lado, ocupando a largura; botão de download na faixa inferior, visível sem rolar.
- **FORM:** composição "Antes e depois", posição 6 da lista ordenada, seed:f30cc066601caa6c.
- **FINISH:** unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.
