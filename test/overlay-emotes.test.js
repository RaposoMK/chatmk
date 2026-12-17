const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

function loadOverlay(search, exportsSource) {
  const chat = {
    style: {},
    childNodes: [],
    querySelectorAll: () => [],
    appendChild(node) { this.childNodes.push(node); },
    removeChild(node) { this.childNodes.splice(this.childNodes.indexOf(node), 1); },
    querySelector(selector) {
      const wanted = selector.startsWith(".") ? selector.slice(1) : null;
      return this.childNodes.find(node => wanted && String(node.className).split(/\s+/).includes(wanted)) || null;
    }
  };
  const document = {
    baseURI: "https://multichat.example/chat",
    getElementById: () => chat,
    querySelectorAll: () => [],
    createTextNode: text => ({ type: "text", text: String(text) }),
    createElement: tagName => ({ type: tagName, className: "", src: "", alt: "", title: "", textContent: "" })
  };
  class MockWebSocket {
    constructor(url) {
      this.url = url;
      this.sent = [];
      MockWebSocket.instances.push(this);
    }
    send(message) { this.sent.push(message); }
  }
  MockWebSocket.instances = [];
  const context = {
    URL,
    URLSearchParams,
    console,
    document,
    setTimeout,
    clearTimeout,
    setInterval: () => 0,
    clearInterval: () => {},
    WebSocket: MockWebSocket
  };
  context.window = { ...context, location: { origin: "https://multichat.example", search } };
  context.globalThis = context;

  const filename = path.join(__dirname, "..", "index.html");
  const html = fs.readFileSync(filename, "utf8");
  const overlayScript = html.match(/<script type="text\/plain" id="js-overlay">([\s\S]*?)<\/script>/);
  assert.ok(overlayScript, "bloco js-overlay não encontrado em index.html");
  const credits = html.match(/<script type="application\/json" id="credits">([\s\S]*?)<\/script>/);
  context.__credits = credits ? credits[1] : "";
  const source = `${overlayScript[1]}\n${exportsSource}`;
  vm.runInNewContext(source, context, { filename });
  return context.__overlayTest;
}

test("overlay reads Twitch channel and settings from URL parameters", () => {
  const overlay = loadOverlay(
    "?twitch=Cellbit&max=35&fontSize=24&blockedUsers=bot,nightbot&blockLinks=true&7tv=false&bttv=false&ffz=false",
    "globalThis.__overlayTest = { config: OVERLAY_CONFIG, channel: TWITCH_CHANNEL, chat: document.getElementById('chat'), socket: WebSocket.instances.find(socket => socket.url.includes('irc-ws')) };"
  );

  assert.equal(overlay.channel, "cellbit");
  assert.equal(overlay.config.MAX_MESSAGES, 35);
  assert.equal(overlay.config.CHAT_FONT_SIZE, 24);
  assert.deepEqual(Array.from(overlay.config.BLOCKED_USERS), ["bot", "nightbot"]);
  assert.equal(overlay.config.BLOCK_LINKS, true);
  assert.equal(overlay.chat.childNodes[0].textContent, "Em conexão com cellbit...");
  overlay.socket.onopen();
  assert.equal(overlay.chat.childNodes[0].textContent, "Conectado ao canal cellbit.");
});

test("overlay recognizes actions, announcements, bits, subscriptions and raids", () => {
  const overlay = loadOverlay(
    "?twitch=cellbit&7tv=false&bttv=false&ffz=false",
    "globalThis.__overlayTest = { getTwitchMessagePresentation, getTwitchUserNoticePresentation, buildTwitchUserNotice };"
  );

  const action = overlay.getTwitchMessagePresentation({}, "\u0001ACTION acenou\u0001");
  assert.equal(action.action, true);
  assert.equal(action.text, "acenou");

  const announcement = overlay.getTwitchMessagePresentation({ "msg-id": "announcement", "msg-param-color": "purple" }, "A live começou!");
  assert.equal(announcement.announcement, true);
  assert.equal(announcement.announcementColor, "purple");
  assert.equal(overlay.getTwitchMessagePresentation({ "msg-id": "announcement", "msg-param-color": "primary" }, "Aviso").announcementColor, "primary");

  const cheer = overlay.getTwitchMessagePresentation({ bits: "250" }, "Boa live!");
  assert.equal(cheer.bits, 250);
  assert.equal(cheer.messagePrefix, "enviou 250 Bits: ");

  const subscription = overlay.getTwitchUserNoticePresentation({
    "msg-id": "resub",
    "display-name": "viewer",
    "msg-param-sub-plan": "1000",
    "msg-param-cumulative-months": "12"
  });
  assert.deepEqual(JSON.parse(JSON.stringify(subscription)), {
    user: "viewer",
    text: "renovou a assinatura (Tier 1, 12 meses).",
    eventType: "resub"
  });

  const giftedSubscription = overlay.buildTwitchUserNotice({
    "msg-id": "giftpaidupgrade",
    "display-name": "viewer",
    "msg-param-sender-name": "gifter",
    "msg-param-sub-plan": "1000"
  });
  assert.equal(giftedSubscription, "viewer agradeceu o presente de gifter (Tier 1).");

  const giftedSub = overlay.getTwitchUserNoticePresentation({
    "msg-id": "subgift",
    "display-name": "gifter",
    "msg-param-recipient-display-name": "recipient",
    "msg-param-sub-plan": "1000"
  });
  assert.equal(giftedSub.user, "gifter");
  assert.equal(giftedSub.text, "presenteou recipient com uma assinatura (Tier 1).");

  const raid = overlay.buildTwitchUserNotice({
    "msg-id": "raid",
    "msg-param-displayName": "outrocanal",
    "msg-param-viewerCount": "42"
  });
  assert.equal(raid, "outrocanal chegou em raid com 42 espectadores.");
});

test("channel point redemptions render reward and optional message together", () => {
  const overlay = loadOverlay(
    "?twitch=cellbit&7tv=false&bttv=false&ffz=false",
    "globalThis.__overlayTest = { buildChannelPointRedemption };"
  );

  assert.equal(overlay.buildChannelPointRedemption({
    reward: { title: "Escolher música", cost: 500 }
  }), "Resgatou Escolher música (500 pontos)");
  assert.equal(overlay.buildChannelPointRedemption({
    reward: { title: "Mandar salve", cost: 100 },
    user_input: "Oi, chat!"
  }), "Resgatou Mandar salve (100 pontos): Oi, chat!");
});

test("overlay maps dev and supporter names to chat badges", () => {
  const overlay = loadOverlay(
    "?twitch=cellbit&7tv=false&bttv=false&ffz=false",
    "globalThis.__overlayTest = { chatCreditRoles, getChatCreditBadgeHtml };"
  );

  overlay.chatCreditRoles.set("sobrelibras", "dev");
  overlay.chatCreditRoles.set("botspammador_", "apoiador");

  assert.match(overlay.getChatCreditBadgeHtml("SobreLibras"), /class="credit-badge" src="data:image\/png;base64,[^"]+" alt="Dev"/i);
  assert.match(overlay.getChatCreditBadgeHtml("botspammador_"), /class="credit-badge" src="data:image\/png;base64,/);
  assert.equal(overlay.getChatCreditBadgeHtml("outra_pessoa"), "");
});

test("index.html is a single page with editor and overlay; the only local file it uses is the favicon", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  for (const id of ["css-config", "css-overlay", "js-overlay", "js-config", "credits", "configmk", "chat"]) {
    assert.ok(html.includes(`id="${id}"`), `falta id="${id}"`);
  }
  assert.doesNotMatch(html, /<(?:link|img|script|source|a)\b[^>]*\b(?:src|href)="(?!data:|https:\/\/|#|\$\{|test\/favicon\.ico")[^"]+"/, "referência a arquivo local");
  assert.ok(fs.existsSync(path.join(__dirname, "favicon.ico")), "test/favicon.ico não existe");
  assert.doesNotMatch(html, /img\/[a-z_]+\.png/);
});

test("overlay does not run when the editor is requested", () => {
  const overlay = loadOverlay("?twitch=cellbit&editor=1", "globalThis.__overlayTest = { sockets: WebSocket.instances.length };");
  assert.equal(overlay.sockets, 0);
});

test("7TV colors and paints become CSS", () => {
  const overlay = loadOverlay(
    "?twitch=cellbit&7tv=false&bttv=false&ffz=false",
    "globalThis.__overlayTest = { sevenTvColor, sevenTvPaintStyle };"
  );

  assert.equal(overlay.sevenTvColor(-16776961), "rgba(255, 0, 0, 1)");
  assert.equal(overlay.sevenTvColor(0x00ff0080), "rgba(0, 255, 0, 0.502)");

  const linear = overlay.sevenTvPaintStyle({
    function: "LINEAR_GRADIENT",
    angle: 90,
    repeat: false,
    stops: [{ at: 0, color: -16776961 }, { at: 1, color: 0x0000ffff }],
    shadows: [{ x_offset: 1, y_offset: 2, radius: 3, color: 255 }]
  });
  assert.equal(linear.image, "linear-gradient(90deg, rgba(255, 0, 0, 1) 0%, rgba(0, 0, 255, 1) 100%)");
  assert.equal(linear.filter, "drop-shadow(1px 2px 3px rgba(0, 0, 0, 1))");

  assert.equal(overlay.sevenTvPaintStyle({ function: "URL", image_url: "http://inseguro.example/x.png" }), null);
  assert.equal(overlay.sevenTvPaintStyle({ function: "URL", image_url: "https://cdn.7tv.app/paint/x.webp" }).size, "cover");
  assert.equal(overlay.sevenTvPaintStyle({ color: -16776961 }).color, "rgba(255, 0, 0, 1)");
  assert.equal(overlay.sevenTvPaintStyle(null), null);
});

test("BetterTTV and FrankerFaceZ badge lists are indexed by Twitch user id", () => {
  const overlay = loadOverlay(
    "?twitch=cellbit&7tv=false&bttv=false&ffz=false",
    "globalThis.__overlayTest = { indexBttvBadges, indexFfzBadges, bttvBadgesByUser, ffzBadgesByUser };"
  );

  overlay.indexBttvBadges([
    { providerId: "123", badge: { description: "Dev", svg: "https://cdn.betterttv.net/badge.svg" } },
    { providerId: "456", badge: { description: "Ruim", svg: "javascript:alert(1)" } }
  ]);
  assert.equal(overlay.bttvBadgesByUser.get("123").title, "Dev");
  assert.equal(overlay.bttvBadgesByUser.has("456"), false);

  overlay.indexFfzBadges({
    badges: [{ id: 1, title: "Dev FFZ", color: "#755000", urls: { 1: "//cdn.frankerfacez.com/badge/1/1", 4: "//cdn.frankerfacez.com/badge/1/4" } }],
    users: { 1: [123, 789], 2: [123] }
  });
  const badges = overlay.ffzBadgesByUser.get("123");
  assert.equal(badges.length, 1);
  assert.equal(badges[0].url, "https://cdn.frankerfacez.com/badge/1/4");
  assert.equal(badges[0].color, "#755000");
  assert.equal(overlay.ffzBadgesByUser.has("789"), true);
});

test("supporters are read from apoiadores.txt, one name per line, and devs keep their role", async () => {
  const overlay = loadOverlay(
    "?twitch=cellbit&7tv=false&bttv=false&ffz=false",
    `globalThis.fetch = async url => {
       globalThis.__fetchedUrl = String(url);
       return { ok: true, text: async () => "# comentario\\n@Fulano\\n  CICLANO  # depois\\n\\nsobrelibras\\n" };
     };
     globalThis.__overlayTest = { loadChatCredits, chatCreditRoles, parseSupporterList, fetchedUrl: () => globalThis.__fetchedUrl };`
  );

  assert.deepEqual(
    [...overlay.parseSupporterList("# c\r\n@Fulano\r\n\r\n  CICLANO  # x\r\n")],
    ["fulano", "ciclano"]
  );

  overlay.chatCreditRoles.set("sobrelibras", "dev");
  await overlay.loadChatCredits();
  assert.equal(overlay.fetchedUrl(), "https://multichat.example/apoiadores.txt");
  assert.equal(overlay.chatCreditRoles.get("fulano"), "apoiador");
  assert.equal(overlay.chatCreditRoles.get("ciclano"), "apoiador");
  assert.equal(overlay.chatCreditRoles.get("sobrelibras"), "dev");
});

test("chat keeps working when apoiadores.txt cannot be loaded", async () => {
  const overlay = loadOverlay(
    "?twitch=cellbit&7tv=false&bttv=false&ffz=false",
    `globalThis.console = { ...console, warn() {} };
     globalThis.fetch = async () => ({ ok: false, status: 404 });
     globalThis.__overlayTest = { loadChatCredits, chatCreditRoles };`
  );
  await overlay.loadChatCredits();
  assert.equal(overlay.chatCreditRoles.size, 0);
});

test("apoiadores.txt in the repository lists the current supporter", () => {
  const text = fs.readFileSync(path.join(__dirname, "..", "apoiadores.txt"), "utf8");
  const overlay = loadOverlay(
    "?twitch=cellbit&7tv=false&bttv=false&ffz=false",
    "globalThis.__overlayTest = { parseSupporterList };"
  );
  assert.ok(overlay.parseSupporterList(text).includes("botspammador_"));
});


test("Kick: emotes [emote:ID:nome] viram imagens e o texto é escapado", () => {
  const overlay = loadOverlay(
    "?kick=xqc&kickChatroom=123&7tv=false&bttv=false&ffz=false",
    "globalThis.__overlayTest = { renderKickText, buildKickBadgesHtml, kickPlainText, config: OVERLAY_CONFIG };"
  );
  assert.equal(overlay.config.KICK_CHANNEL, "xqc");
  assert.equal(overlay.config.KICK_CHATROOM_ID, "123");

  const html = overlay.renderKickText("oi [emote:2506823:azzzjh] <b>x</b>");
  assert.match(html, /<img class="emote" src="https:\/\/files\.kick\.com\/emotes\/2506823\/fullsize" alt="azzzjh">/);
  assert.ok(!html.includes("<b>"), "HTML da mensagem precisa ser escapado");
  assert.equal(overlay.kickPlainText("a [emote:1:pog] b"), "a pog b");

  const badges = overlay.buildKickBadgesHtml([{ type: "moderator" }, { type: "vip" }, { type: "subscriber", text: "Sub" }, { type: "sub_gifter" }, { type: "desconhecido" }]);
  assert.match(badges, /title="Moderador"/);
  assert.match(badges, /title="VIP"/);
  assert.match(badges, /title="Inscrito"/);
  assert.match(badges, /title="Presenteador de assinaturas"/);
  assert.equal((badges.match(/<img/g) || []).length, 4, "tipo desconhecido não gera emblema");
  assert.match(badges, /static-cdn\.jtvnw\.net\/badges\/v1\/f1d8486f-eb2e-4553-b44f-4d614617afc1\/3/);
  assert.equal(overlay.buildKickBadgesHtml(null), "");
});

test("Kick: conecta no Pusher, entra nos canais da sala e responde ao ping", async () => {
  const overlay = loadOverlay(
    "?kick=xqc&kickChatroom=777&7tv=false&bttv=false&ffz=false",
    "globalThis.__overlayTest = { sockets: WebSocket.instances };"
  );
  await new Promise(resolve => setTimeout(resolve, 20));
  const socket = overlay.sockets.find(item => item.url.includes("pusher.com"));
  assert.ok(socket, "o chat da Kick deveria abrir o WebSocket do Pusher");
  assert.match(socket.url, /^wss:\/\/ws-us2\.pusher\.com\/app\/34bf7a0ff419a2a775b9\?protocol=7/);
  assert.ok(!overlay.sockets.some(item => item.url.includes("irc-ws")), "sem canal da Twitch não conecta na Twitch");

  socket.onmessage({ data: JSON.stringify({ event: "pusher:connection_established", data: "{}" }) });
  const channels = socket.sent.map(text => JSON.parse(text)).filter(m => m.event === "pusher:subscribe").map(m => m.data.channel);
  assert.deepEqual([...channels], ["chatrooms.777.v2", "chatroom_777"]);

  socket.onmessage({ data: JSON.stringify({ event: "pusher:ping", data: "{}" }) });
  assert.ok(socket.sent.some(text => JSON.parse(text).event === "pusher:pong"));
});

test("Kick: ?kick=canal sozinho liga o modo overlay e a chave pode ser trocada pela URL", async () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  assert.match(html, /params\.has\("twitch"\) \|\| params\.has\("kick"\)/);
  const overlay = loadOverlay(
    "?kick=xqc&kickChatroom=1&kickKey=abc123&7tv=false&bttv=false&ffz=false",
    "globalThis.__overlayTest = { sockets: WebSocket.instances };"
  );
  await new Promise(resolve => setTimeout(resolve, 20));
  assert.match(overlay.sockets.find(item => item.url.includes("pusher.com")).url, /\/app\/abc123\?/);
});
