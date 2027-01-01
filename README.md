# ChatMK

Overlay de chat da Twitch para o OBS, com editor para gerar a URL. Tudo fica em **um único arquivo: `index.html`**. A lista de apoiadores fica em `apoiadores.txt` e o ícone da aba em `test/favicon.ico`.

> Baseado no [multi-chat-overlay](https://github.com/romestylez/multi-chat-overlay) de **romestylez**. Veja [Créditos e licença](#créditos-e-licença).

## Como usar

1. Baixe o `index.html` (ou clone o repositório) e abra no navegador. Você vê o **editor**.
2. Informe o canal, escolha fonte, cores e o que mostrar (bits, assinaturas, anúncios, 7TV, BetterTTV, FrankerFaceZ…).
3. A URL é montada na hora, enquanto você mexe nas opções. Clique em **Copiar URL**.
4. No OBS, adicione uma **Fonte de navegador** e cole a URL. O fundo é transparente.

O mesmo arquivo faz as duas coisas: sem parâmetros ele abre o editor; com `?twitch=canal` (ou `?kick=canal`) na URL ele abre o chat. Para voltar a editar uma URL já gerada, acrescente `&editor=1` no final dela.

### Emblemas e paints de 7TV, BetterTTV e FrankerFaceZ

Com **Usar 7TV**, **Usar BetterTTV** e **Usar FrankerFaceZ** ligados no editor, o chat também mostra os emblemas desses serviços ao lado dos emblemas da Twitch (e do emblema de dev/apoiador), e aplica o **paint** do 7TV (cor ou degradê do nome) em quem tiver um. Os dados são buscados em segundo plano, uma vez por usuário. Se algum serviço estiver fora do ar, a mensagem aparece normalmente, só sem o item. **Ocultar emblemas** também esconde esses emblemas.

#### Emblemas do Chatterino, Homies, Moddex, JilChat, DankChat, Chatlee e BadgeHQ

- **Chatterino** (`&chatterino=false` desliga): emblemas públicos de `api.chatterino.com/badges`.
- **Chatterino Homies** (`&homies=false` desliga): emblemas personalizados de `chatterinohomies.com/api/badges/list`, atualizados a cada 5 minutos (o emblema de apoiador do Homies não está nessa API).
- **Moddex** (`&moddex=false` desliga): emblemas de `api.moddex.tv/v1/chat-badges`, atualizados a cada 5 minutos.
- **Chatlee** (`&chatlee=false` desliga): lista pública no formato do Chatterino em `api.chatlee.lol/api/chatlee/badges/chatterino`, atualizada a cada 5 minutos. Emblemas por Chatlee (chatlee.lol).
- **DankChat** (`&dankchat=false` desliga): lista `[{ type, url, users }]` do serviço do projeto dankchat-api, lida de `api.flxrs.com/api/badges` (endereço público que não consegui confirmar; dá para trocar em `DANKCHAT_BADGES_URL`).
- **JilChat** (`&jilchat=false` desliga): consulta `api.jil.chat/v1/badges/user/{id}` uma vez por pessoa e mostra só o emblema ativo (o que ela escolheu).
- **BadgeHQ** (`&badgehq=false` desliga): emblemas de `www.badgehq.xyz/api/v1/badges` (até 2 por pessoa), atualizados a cada 5 minutos. Também respeita o que cada pessoa configurou no BadgeHQ: provedores ocultos (`hidden`) e ordem dos emblemas (`orders`), valendo para 7TV, BetterTTV, FrankerFaceZ, Chatterino, Homies, Moddex, JilChat, DankChat, Chatlee e BadgeHQ.

Outros serviços de emblemas (Chatty, DankChat, Chatsen, FFZ:AP, Homies etc.) ainda não foram adicionados: a API do BadgeHQ só entrega os emblemas do próprio BadgeHQ.

### Ver o chat no navegador

No OBS o fundo é transparente. Numa aba comum o fundo fica branco e o texto do chat também, então ele some. Use o botão **Abrir prévia** do editor ou acrescente `&preview=1` na URL para ver com fundo escuro.

## Publicar (GitHub Pages)

1. Coloque o `index.html` na raiz do repositório (que precisa ser público no plano gratuito).
2. Em **Settings → Pages**, escolha **Deploy from a branch**, a branch `main` e a pasta `/ (root)`.
3. O site fica em `https://SEU_USUARIO.github.io/NOME_DO_REPOSITORIO/`. Abra esse endereço para usar o editor.

## Fazer a sua própria versão

Não precisa instalar nada. Edite o `index.html` em qualquer editor de texto. Ele tem seções comentadas, nesta ordem:

| Parte | O que é |
|---|---|
| `<style id="css-config">` | estilo do editor |
| `<style id="css-overlay">` | estilo do chat |
| corpo da página (`#configmk`, `#chat`) | tela do editor e área do chat |
| `<script id="credits">` | lista de nomes que ganham o emblema **dev** no chat (troque pelos seus ou deixe a lista vazia). Os apoiadores ficam em `apoiadores.txt` |
| `<script id="js-overlay">` | código do chat |
| `<script id="js-config">` | código do editor |

Os emblemas de moderador, VIP, dev e apoiador estão embutidos no começo do `js-overlay`, em `BUILT_IN_IMAGES`. Para usar outra imagem, troque o endereço `data:...` por um link.

### Apoiadores

Para dar o emblema de apoiador a alguém, abra o `apoiadores.txt`, escreva o nome de usuário da Twitch em uma linha nova e salve. Linhas que começam com `#` são comentários. O chat lê esse arquivo toda vez que abre, então não precisa gerar a URL de novo; no GitHub Pages a lista nova leva 1 ou 2 minutos para valer. O arquivo só é lido quando a página é aberta por um endereço `https://` (como o do GitHub Pages). Abrindo o `index.html` direto do disco, o chat funciona normal, só sem o emblema de apoiador.

Se você usava a URL antiga com `chat.html`, gere de novo no editor ou troque `chat.html` por `index.html` na URL.

## Animação das mensagens

No editor, **Animação das mensagens novas**: Dramático (padrão), Simples, Arrastar ou Desligado (`&animation=drama|simple|drag|off`). Funciona com ou sem sombra no texto. Os movimentos e as durações estão no começo do CSS do chat (`@keyframes aniSimples`, `aniDrama`, `aniArrastar` e as classes `.anim-*`).

## Chat da Kick (junto com a Twitch)

Dá para mostrar a Twitch, a Kick ou as duas na mesma lista. Quando as duas estão ligadas, cada mensagem mostra de onde veio. A opção **Diferenciar Twitch e Kick** do editor escolhe entre bolinha colorida (roxa = Twitch, verde = Kick), logo da plataforma ou desligada (`&platformMark=color|logo|off`).

1. No editor, preencha **Nome do canal na Kick** e o **ID da sala da Kick**.
2. O ID da sala é um número que a Kick usa no lugar do nome. O botão **Buscar o ID sozinho** tenta descobri-lo; a Kick costuma bloquear essa busca. Se bloquear, abra o link ao lado do botão, procure `"chatroom":{"id":` e cole o número no campo. O ID não muda de uma live para outra.
3. Na URL, isso vira `kick=canal&kickChatroom=ID`.

O que aparece: mensagens (com resposta `@usuario`), emotes da Kick, emblemas de streamer, moderador, VIP, inscrito, fundador, OG, verificado e presenteador (imagens da CDN da Twitch), novas assinaturas, presentes de assinatura, e mensagens removidas quando a Kick apaga ou bane. Os emotes 7TV, BetterTTV e FrankerFaceZ já carregados também funcionam no texto da Kick.

Limites: não existem Bits na Kick; Kicks (presentes), seguidores e resgates da Kick não aparecem (a Kick só entrega isso pela API oficial, que exige servidor). A leitura usa o WebSocket público que o próprio site kick.com usa, que **não é uma API oficial**: se a Kick mudar algo, esta parte pode parar. Se a chave do WebSocket mudar de novo, o chat tenta pedir a atual à Kick; se ainda assim falhar, dá para testar uma com `&kickKey=CHAVE` na URL.

## Resgates de pontos do canal

O chat público da Twitch não informa todos os resgates. Para mostrá-los é preciso a autorização da conta dona do canal (escopo `channel:read:redemptions`). Cada resgate aparece como uma mensagem normal: `usuário: RESGATE Resgatou recompensa (pontos): mensagem`. Recompensas em que o espectador digita um texto aparecem pelo chat mesmo sem autorização.

### Opção A: direto no navegador (sem relay)

Abra **Opções avançadas** no fim do editor. Há duas formas:

- **Client ID de aplicativo Twitch.** Registre um aplicativo no [console de desenvolvedor da Twitch](https://dev.twitch.tv/console/apps) e cadastre como **OAuth Redirect URL** o endereço mostrado no editor (a própria página, por exemplo `https://raposomk.github.io/chatmk/`). Cole o Client ID, clique em **Autorizar com a Twitch** e entre com a conta do canal. Quem não consegue criar o aplicativo pode pedir a alguém que o crie: o Client ID não é segredo e o token vai direto para o seu navegador.
- **Colar um token pronto.** Gere um token com o escopo `channel:read:redemptions` (e só ele) em um gerador de terceiros, por exemplo twitchtokengenerator.com, e cole no editor. Só faça isso se confiar no serviço.

Depois, a URL passa a terminar em `#rt=...`, que é o token. Quem tiver a URL consegue ler os resgates do canal, então não a mostre na live. O fragmento depois do `#` não é enviado a nenhum servidor. Os tokens expiram: quando o chat avisar, autorize de novo e gere outra URL.

### Opção B: relay local (Node)

Sem `#rt=` na URL, o overlay tenta o relay local em `ws://127.0.0.1:8765`. O aviso "Inicie o relay local" só aparece no chat se a URL tiver `&relay=1`. O relay guarda o token na sua máquina e nunca na URL do OBS.

1. Registre o aplicativo, cadastre `http://localhost` como OAuth Redirect URL e autorize a conta do canal em:
   `https://id.twitch.tv/oauth2/authorize?client_id=SEU_CLIENT_ID&redirect_uri=http%3A%2F%2Flocalhost&response_type=token&scope=channel%3Aread%3Aredemptions`
   Copie o `access_token` do fragmento da URL final.
2. Crie um arquivo `.env` ao lado do `redemption-relay.js`:
   ```
   TWITCH_CLIENT_ID=seu_client_id
   TWITCH_ACCESS_TOKEN=seu_token
   TWITCH_CHANNEL=nome_do_canal
   ```
   O canal precisa ser o da conta que autorizou o token. Não envie o `.env` para o GitHub (ele já está no `.gitignore`).
3. Rode `npm install` e depois `npm run start:redemptions`. Deixe aberto enquanto usa o overlay; o OBS deve rodar na mesma máquina.

## Testes

`npm install` e depois `npm test` (testes do overlay, que leem o código direto do `index.html`).

## Arquivos

- `index.html`: editor e overlay (é o único arquivo necessário para usar).
- `apoiadores.txt`: lista de apoiadores, um nome por linha (opcional).
- `test/favicon.ico`: ícone da aba do navegador.
- `LICENSE`: texto da licença AGPL-3.0.
- `redemption-relay.js`, `package.json`, `package-lock.json`: relay opcional dos resgates e dependências dele.
- `test/`: testes (`soundlabs.html` é uma página de teste de alertas sonoros).
- `README.md`: este guia.

## Créditos e licença

O ChatMK é baseado no [**multi-chat-overlay**](https://github.com/romestylez/multi-chat-overlay), criado por **romestylez**. Obrigado pelo projeto original.

Como obra derivada, o ChatMK é distribuído sob a mesma licença do original, a **GNU Affero General Public License v3.0 (AGPL-3.0)**. O texto completo está em [`LICENSE`](LICENSE). Na prática, quem usar, modificar ou publicar este projeto (inclusive hospedando uma versão modificada na web) precisa manter a mesma licença, manter estes créditos e disponibilizar o código-fonte da sua versão. O `index.html` já inclui no cabeçalho e no rodapé do editor o link para o projeto original e para o código-fonte.

**Modificações feitas neste projeto (2026):** editor e overlay juntos em um único `index.html`, resgates de pontos direto no navegador via EventSub, emblemas e paints de 7TV, BetterTTV e FrankerFaceZ, emblema de dev/apoiador junto dos outros emblemas, correção das opções de mensagens na URL gerada e página de configuração reescrita do zero (HTML, CSS e JS próprios, layout simples com caixas de marcar).
