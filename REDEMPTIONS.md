# Resgates de pontos do canal

## Opção A: direto no navegador (sem relay)

O overlay conecta sozinho ao EventSub da Twitch usando uma autorização da conta do canal. Não precisa de Node nem de `.env`.

1. Registre um aplicativo no [console de desenvolvedor da Twitch](https://dev.twitch.tv/console/apps) e copie o Client ID.
2. Em **OAuth Redirect URLs**, cadastre exatamente o endereço mostrado no cartão "Resgates de pontos" do editor (por exemplo `https://raposomk.github.io/chatmk/index.html`).
3. No editor, informe o canal, cole o Client ID e clique em **Autorizar com a Twitch**. Entre com a conta dona do canal e aceite.
4. Clique em **Gerar URL** e use a URL no OBS.

A URL gerada termina em `#rt=...`, o token só de leitura de resgates (`channel:read:redemptions`). O fragmento depois do `#` não é enviado a nenhum servidor, mas quem tiver a URL consegue ler os resgates do canal: não mostre essa URL na live. O token expira; quando o overlay avisar, autorize de novo e gere outra URL. Sem `#rt=` na URL, o overlay usa o relay local (opção B).

### Sem conseguir criar um aplicativo (opções avançadas)

Todas as opções de resgates ficam em **Opções avançadas**, no fim do editor (Client ID de aplicativo ou token pronto). Se você não consegue criar um aplicativo na Twitch, cole um token com o escopo `channel:read:redemptions`, gerado em um serviço de terceiros. Gere a URL de novo depois de salvar o token.

### Ver o chat no navegador

No OBS o fundo é transparente. Em uma aba comum o fundo é branco e o texto do chat também, então ele some. Use o botão **Abrir prévia** do editor, ou acrescente `&preview=1` na URL, para ver com fundo escuro.

## Opção B: relay local

O IRC público da Twitch não informa todos os resgates. O relay local usa EventSub com uma autorização da própria conta do canal e encaminha os eventos ao overlay; o token fica no servidor local, nunca na URL do OBS.

## Preparar

1. Registre um aplicativo no [console de desenvolvedor da Twitch](https://dev.twitch.tv/console/apps) e copie o Client ID.
2. Cadastre `http://localhost` como OAuth Redirect URL no aplicativo. Autorize a conta do canal com o escopo `channel:read:redemptions` usando:

	`https://id.twitch.tv/oauth2/authorize?client_id=SEU_CLIENT_ID&redirect_uri=http%3A%2F%2Flocalhost&response_type=token&scope=channel%3Aread%3Aredemptions`

	Depois da autorização, copie o valor de `access_token` que aparece no fragmento da URL e não compartilhe esse token.
3. Copie `.env.example` para `.env` e preencha `TWITCH_CLIENT_ID`, `TWITCH_ACCESS_TOKEN` e `TWITCH_CHANNEL`. O nome do canal precisa corresponder à conta que autorizou o token.
4. No terminal desta pasta, rode `npm install` e depois `npm run start:redemptions`.
5. Deixe o relay aberto enquanto o overlay estiver em uso. O OBS deve rodar na mesma máquina; o relay só escuta em `127.0.0.1:8765`.

O token é validado no início. Ele precisa pertencer ao canal informado e incluir `channel:read:redemptions`; tokens desse fluxo expiram, então gere outro e atualize `.env` quando necessário.

Cada resgate aparece como uma mensagem normal: `usuário: RESGATE Resgatou recompensa (pontos): mensagem`. A parte após os dois-pontos só aparece quando o resgate inclui texto. ("npm run start:redemptions")