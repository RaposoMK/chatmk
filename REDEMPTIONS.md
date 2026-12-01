# Resgates de pontos do canal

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