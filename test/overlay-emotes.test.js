const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

function loadOverlay(search, exportsSource) {
  const chat = {
    style: {},
    childNodes: [],
    appendChild(node) { this.childNodes.push(node); },
    removeChild(node) { this.childNodes.splice(this.childNodes.indexOf(node), 1); },
    querySelector(selector) {
      return this.childNodes.find(node => selector === ".connection-notice" && node.className.includes("connection-notice")) || null;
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

  assert.match(overlay.getChatCreditBadgeHtml("SobreLibras"), /class="credit-badge" src="data:image\/svg\+xml,[^"]+" alt="Dev"/i);
  assert.match(overlay.getChatCreditBadgeHtml("botspammador_"), /class="credit-badge" src="data:image\/svg\+xml,/);
  assert.equal(overlay.getChatCreditBadgeHtml("outra_pessoa"), "");
});

test("index.html is a single page with editor and overlay and no external assets", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  for (const id of ["css-config", "css-overlay", "js-overlay", "js-config", "credits", "configmk", "chat"]) {
    assert.ok(html.includes(`id="${id}"`), `falta id="${id}"`);
  }
  assert.doesNotMatch(html, /<(?:link|img|script|source|a)\b[^>]*\b(?:src|href)="(?!data:|https:\/\/|#|\$\{)[^"]+"/, "referência a arquivo local");
  assert.doesNotMatch(html, /img\/[a-z_]+\.png/);
});

test("overlay does not run when the editor is requested", () => {
  const overlay = loadOverlay("?twitch=cellbit&editor=1", "globalThis.__overlayTest = { sockets: WebSocket.instances.length };");
  assert.equal(overlay.sockets, 0);
});
