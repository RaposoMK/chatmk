// ==== URL-KONFIGURATION ====
const URL_PARAMS = new URLSearchParams(window.location.search);

function urlParam(...names) {
  for (const name of names) {
    for (const key of URL_PARAMS.keys()) {
      if (key.toLowerCase() === name.toLowerCase()) return URL_PARAMS.get(key);
    }
  }
  return null;
}

function urlParamPresent(...names) {
  for (const name of names) {
    for (const key of URL_PARAMS.keys()) {
      if (key.toLowerCase() === name.toLowerCase()) return true;
    }
  }
  return false;
}

function urlBoolean(names, fallback) {
  const value = urlParam(...names);
  if (value === null) return urlParamPresent(...names) ? true : fallback;
  if (/[01]/.test(value) && value.length === 1) return value === "1";
  return !["false", "0", "off", "no", "não", "nao"].includes(value.toLowerCase());
}

function normalizedChannel(value) {
  return String(value || "")
    .trim()
    .replace(/^https?:\/\/(?:www\.)?twitch\.tv\//i, "")
    .split(/[\/?#]/)[0]
    .replace(/^@/, "")
    .toLowerCase();
}

function splitUrlList(value) {
  if (value === null) return undefined;
  return [...new Set(String(value).split(/[\r\n|,]/).map(item => item.trim()).filter(Boolean))];
}

const URL_CONFIG = {};
const twitchFromUrl = urlParam("twitch", "twitchChannel");
if (twitchFromUrl !== null) URL_CONFIG.TWITCH_CHANNEL = normalizedChannel(twitchFromUrl);

for (const [urlName, configName] of [
  ["twitchOAuth", "TWITCH_OAUTH"], ["oauth", "TWITCH_OAUTH"],
  ["twitchUsername", "TWITCH_USERNAME"], ["username", "TWITCH_USERNAME"],
  ["seventvUserId", "SEVENTV_USER_ID"], ["bttvUserId", "BTTV_TWITCH_USER_ID"],
  ["ffzChannel", "FFZ_CHANNEL"]
]) {
  const value = urlParam(urlName);
  if (value !== null) URL_CONFIG[configName] = value;
}

const maxMessages = urlParam("maxMessages", "max");
const fontSize = urlParam("fontSize", "chatFontSize");
const fontFamily = urlParam("fontFamily", "chatFontFamily");
const fontWeight = urlParam("fontWeight", "chatFontWeight");
const twitchColor = urlParam("twitchColor", "twitchMessageColor");
if (maxMessages !== null) URL_CONFIG.MAX_MESSAGES = Number(maxMessages);
if (fontSize !== null) URL_CONFIG.CHAT_FONT_SIZE = Number(fontSize);
if (fontFamily !== null) URL_CONFIG.CHAT_FONT_FAMILY = fontFamily.toLowerCase();
if (fontWeight !== null) URL_CONFIG.CHAT_FONT_WEIGHT = Number(fontWeight);
if (twitchColor !== null) URL_CONFIG.TWITCH_MESSAGE_COLOR = twitchColor;

if (urlParamPresent("7tv", "seventv", "steventv")) URL_CONFIG.ENABLE_7TV = urlBoolean(["7tv", "seventv", "steventv"], true);
if (urlParamPresent("bttv", "betterttv", "bettertv")) URL_CONFIG.ENABLE_BTTV = urlBoolean(["bttv", "betterttv", "bettertv"], true);
if (urlParamPresent("ffz", "frankerfacez")) URL_CONFIG.ENABLE_FFZ = urlBoolean(["ffz", "frankerfacez"], true);
if (urlParam("enableMe") !== null) URL_CONFIG.ENABLE_ME = urlBoolean(["enableMe"], true);
if (urlParam("enableAnnouncements") !== null) URL_CONFIG.ENABLE_ANNOUNCEMENTS = urlBoolean(["enableAnnouncements"], true);
if (urlParam("enableBits") !== null) URL_CONFIG.ENABLE_BITS = urlBoolean(["enableBits"], true);
if (urlParam("enableSubscriptions") !== null) URL_CONFIG.ENABLE_SUBSCRIPTIONS = urlBoolean(["enableSubscriptions"], true);
if (urlParam("enableFirstMessage") !== null) URL_CONFIG.ENABLE_FIRST_MESSAGE = urlBoolean(["enableFirstMessage"], true);

if (urlParam("textShadow") !== null) URL_CONFIG.ENABLE_TEXT_SHADOW = urlBoolean(["textShadow"], false);
if (urlParam("hideBadges") !== null) URL_CONFIG.HIDE_BADGES = urlBoolean(["hideBadges"], false);
if (urlParam("hideSubBadges") !== null) URL_CONFIG.HIDE_SUB_BADGES = urlBoolean(["hideSubBadges"], false);
if (urlParam("hideGlobalBadge") !== null) URL_CONFIG.HIDE_GLOBAL_BADGE = urlBoolean(["hideGlobalBadge"], false);
if (urlParam("hidePlatform") !== null) URL_CONFIG.HIDE_PLATFORM = urlBoolean(["hidePlatform"], false);
if (urlParam("blockLinks") !== null) URL_CONFIG.BLOCK_LINKS = urlBoolean(["blockLinks"], false);

// Prévia no navegador: fundo escuro para o texto branco aparecer (no OBS o fundo continua transparente).
if (urlBoolean(["preview"], false) && typeof document !== "undefined" && document.body) {
  document.body.style.backgroundColor = "#1b1d26";
}
if (urlParam("blockPrefixCommands") !== null) URL_CONFIG.BLOCK_ALL_PREFIX_COMMANDS = urlBoolean(["blockPrefixCommands"], false);

const blockedUsers = splitUrlList(urlParam("blockedUsers", "blockUsers"));
const blockedCommands = splitUrlList(urlParam("blockedCommands", "blockCommands"));
if (blockedUsers !== undefined) URL_CONFIG.BLOCKED_USERS = blockedUsers;
if (blockedCommands !== undefined) URL_CONFIG.BLOCKED_COMMANDS = blockedCommands;

const OVERLAY_CONFIG = URL_CONFIG;

const TWITCH_CHANNEL       = OVERLAY_CONFIG.TWITCH_CHANNEL || "";
const TWITCH_OAUTH         = OVERLAY_CONFIG.TWITCH_OAUTH || "";
const TWITCH_USERNAME      = OVERLAY_CONFIG.TWITCH_USERNAME || TWITCH_CHANNEL;

const SEVENTV_USER_ID      = OVERLAY_CONFIG.SEVENTV_USER_ID || "";
const BTTV_TWITCH_USER_ID  = OVERLAY_CONFIG.BTTV_TWITCH_USER_ID || "";
const FFZ_CHANNEL          = OVERLAY_CONFIG.FFZ_CHANNEL || TWITCH_CHANNEL;
const ENABLE_7TV           = OVERLAY_CONFIG.ENABLE_7TV !== false;
const ENABLE_BTTV          = OVERLAY_CONFIG.ENABLE_BTTV !== false;
const ENABLE_FFZ           = OVERLAY_CONFIG.ENABLE_FFZ !== false;
const ENABLE_ME            = OVERLAY_CONFIG.ENABLE_ME !== false;
const ENABLE_ANNOUNCEMENTS = OVERLAY_CONFIG.ENABLE_ANNOUNCEMENTS !== false;
const ENABLE_BITS          = OVERLAY_CONFIG.ENABLE_BITS !== false;
const ENABLE_SUBSCRIPTIONS = OVERLAY_CONFIG.ENABLE_SUBSCRIPTIONS !== false;
const ENABLE_FIRST_MESSAGE = OVERLAY_CONFIG.ENABLE_FIRST_MESSAGE !== false;

function configuredColor(value, fallback) {
  const color = String(value || "").trim();
  return /^#[0-9a-f]{6}$/i.test(color) ? color : fallback;
}

const TWITCH_MESSAGE_COLOR = configuredColor(OVERLAY_CONFIG.TWITCH_MESSAGE_COLOR, "#ffffff");
const ENABLE_TEXT_SHADOW   = OVERLAY_CONFIG.ENABLE_TEXT_SHADOW === true;

const FONT_FAMILY_STACKS = Object.freeze({
  system: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  arial: "Arial, Helvetica, sans-serif",
  verdana: "Verdana, Geneva, sans-serif",
  tahoma: "Tahoma, Geneva, sans-serif",
  trebuchet: "'Trebuchet MS', Arial, sans-serif",
  georgia: "Georgia, 'Times New Roman', serif",
  courier: "'Courier New', Courier, monospace"
});
// limite de msg
const configuredFontSize = Number(OVERLAY_CONFIG.CHAT_FONT_SIZE);
const CHAT_FONT_SIZE = Number.isInteger(configuredFontSize) && configuredFontSize >= 12 && configuredFontSize <= 48 ? configuredFontSize : 20;
const CHAT_FONT_FAMILY = FONT_FAMILY_STACKS[OVERLAY_CONFIG.CHAT_FONT_FAMILY] || FONT_FAMILY_STACKS.system;
const configuredFontWeight = Number(OVERLAY_CONFIG.CHAT_FONT_WEIGHT);
const CHAT_FONT_WEIGHT = Number.isInteger(configuredFontWeight) && configuredFontWeight >= 300 && configuredFontWeight <= 900 && configuredFontWeight % 100 === 0
  ? configuredFontWeight
  : 800;

// ====== Anzeige ======
const configuredMaxMessages = Number(OVERLAY_CONFIG.MAX_MESSAGES);
const MAX_MESSAGES = Number.isInteger(configuredMaxMessages) && configuredMaxMessages > 0
  ? configuredMaxMessages
  : 20;
const HIDE_BADGES = Object.prototype.hasOwnProperty.call(OVERLAY_CONFIG, "HIDE_BADGES")
  ? OVERLAY_CONFIG.HIDE_BADGES === true
  : OVERLAY_CONFIG.SHOW_BADGES === false;
const SHOW_BADGES = !HIDE_BADGES;
const HIDE_SUB_BADGES = OVERLAY_CONFIG.HIDE_SUB_BADGES === true;
const HIDE_GLOBAL_BADGE = OVERLAY_CONFIG.HIDE_GLOBAL_BADGE === true;
const HIDE_PLATFORM = OVERLAY_CONFIG.HIDE_PLATFORM === true;

// ==== State ====
const chatBox = document.getElementById("chat");
chatBox.style.fontSize = `${CHAT_FONT_SIZE}px`;
chatBox.style.fontFamily = CHAT_FONT_FAMILY;
chatBox.style.fontWeight = String(CHAT_FONT_WEIGHT);
let emoteMap = {};
let twitchEmoteCache = {};
let twitchBadgeMap = {};
let twitchBadgeRoomId = "";
let twitchBadgeLoadPromise = null;
let sevenTvTwitchUserId = "";
let sevenTvChannelLoadPromise = null;
let bttvTwitchUserId = "";
let bttvChannelLoadPromise = null;
let redemptionRelayUnavailableNoticeShown = false;
const recentRedemptions = new Map();
const chatCreditRoles = new Map();

async function loadChatCredits() {
  if (typeof fetch !== "function") return;

  try {
    const response = await fetch("credits.json", { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const credits = await response.json();
    for (const username of credits.dev || []) {
      chatCreditRoles.set(String(username).toLowerCase(), "dev");
    }
    for (const username of credits.apoiadores || []) {
      chatCreditRoles.set(String(username).toLowerCase(), "apoiador");
    }
    applyChatCreditBadges();
  } catch (error) {
    console.warn("[Créditos] Não foi possível carregar credits.json:", error);
  }
}

function applyChatCreditBadges() {
  chatBox.querySelectorAll(".message[data-user]").forEach(message => {
    const username = message.dataset.user;
    const userElement = message.querySelector(".username");
    if (!userElement || message.querySelector(".credit-badge")) return;

    const badgeHtml = getChatCreditBadgeHtml(username);
    if (!badgeHtml) return;
    userElement.insertAdjacentHTML("afterend", badgeHtml);
  });
}

function getChatCreditBadgeHtml(username) {
  const role = chatCreditRoles.get(String(username || "").toLowerCase());
  if (!role) return "";
  const label = role === "dev" ? "Dev" : "Apoiador";
  return `<img class="credit-badge" src="img/${role}.png" alt="${label}" title="${label}">`;
}

// ===== Twitch-Badges laden =====
function resolvePendingTwitchBadges() {
  document.querySelectorAll("[data-twitch-badge-key]").forEach(element => {
    const badge = twitchBadgeMap[element.dataset.twitchBadgeKey];
    if (!badge) return;

    element.src = badge.imageUrl;
    element.alt = badge.title;
    element.title = badge.title;
    element.classList.remove("twitch-badge-pending");
    element.removeAttribute("data-twitch-badge-key");
  });
}

function indexTwitchBadgeSets(data) {
  const badgeSets = Array.isArray(data) ? data : [data];

  badgeSets.forEach(set => {
    if (!set?.set_id || !Array.isArray(set.versions)) return;

    set.versions.forEach(version => {
      const imageUrl = version?.image_url_2x || version?.image_url_1x;
      if (!version?.id || !imageUrl) return;

      twitchBadgeMap[`${set.set_id}/${version.id}`] = {
        imageUrl,
        title: version.title || set.set_id
      };
    });
  });

  resolvePendingTwitchBadges();
}

async function loadTwitchBadges(roomId) {
  const normalizedRoomId = String(roomId || "").trim();
  if (!SHOW_BADGES || !normalizedRoomId) return;
  if (twitchBadgeRoomId === normalizedRoomId && twitchBadgeLoadPromise) {
    return twitchBadgeLoadPromise;
  }

  twitchBadgeRoomId = normalizedRoomId;
  twitchBadgeMap = {};
  twitchBadgeLoadPromise = (async () => {
    const requests = [
      fetch(`https://api.ivr.fi/v2/twitch/badges/channel?id=${encodeURIComponent(normalizedRoomId)}`),
      fetch("https://api.ivr.fi/v2/twitch/badges/global")
    ];
    const results = await Promise.allSettled(requests);
    let loadedSets = 0;

    for (const result of results) {
      if (result.status !== "fulfilled" || !result.value.ok) continue;

      try {
        const data = await result.value.json();
        indexTwitchBadgeSets(data);
        loadedSets++;
      } catch (error) {
        console.warn("[Twitch] Badge-Antwort konnte nicht gelesen werden:", error);
      }
    }

    if (loadedSets > 0) {
      console.log("[Twitch] Badge-Katalog geladen");
    } else {
      console.warn("[Twitch] Badge-Katalog nicht verfügbar; Chat läuft ohne dynamische Badges weiter");
    }
  })().catch(error => {
    console.warn("[Twitch] Badge-Katalog konnte nicht geladen werden:", error);
  });

  return twitchBadgeLoadPromise;
}

// ===== 7TV laden =====
function index7TVEmotes(emotes, label, targetMap = emoteMap) {
  if (!Array.isArray(emotes)) return;

  emotes.forEach(e => {
    targetMap[e.name] = `https:${e.data.host.url}/4x.webp`;
  });
  console.log(`[7TV] ${label} geladen:`, emotes.length);
}

async function load7TVUser() {
  try {
    const res = await fetch(`https://7tv.io/v3/users/${SEVENTV_USER_ID}`);
    const data = await res.json();
    index7TVEmotes(data?.connections?.[0]?.emote_set?.emotes, "Manuelles User-Set");
  } catch (err) {
    console.warn("[7TV] Fehler User-Set:", err);
  }
}

async function load7TVTwitchUser(twitchUserId) {
  const normalizedUserId = String(twitchUserId || "").trim();
  if (!normalizedUserId) return;
  if (sevenTvTwitchUserId === normalizedUserId && sevenTvChannelLoadPromise) {
    return sevenTvChannelLoadPromise;
  }

  sevenTvTwitchUserId = normalizedUserId;
  sevenTvChannelLoadPromise = (async () => {
    try {
      const res = await fetch(`https://7tv.io/v3/users/twitch/${encodeURIComponent(normalizedUserId)}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();
      index7TVEmotes(data?.emote_set?.emotes, "Channel-Emotes");
    } catch (err) {
      console.warn("[7TV] Fehler Channel:", err);
    }
  })();

  return sevenTvChannelLoadPromise;
}

async function load7TVGlobal() {
  try {
    const res = await fetch("https://7tv.io/v3/emote-sets/global");
    const data = await res.json();
    if (data?.emotes) {
      data.emotes.forEach(e => {
        emoteMap[e.name] = `https:${e.data.host.url}/4x.webp`;
      });
      console.log("[7TV] Globale Emotes geladen:", data.emotes.length);
    }
  } catch (err) {
    console.warn("[7TV] Fehler Global:", err);
  }
}

// ===== BTTV laden =====
async function loadBTTVGlobal() {
  try {
    const res = await fetch("https://api.betterttv.net/3/cached/emotes/global");
    const data = await res.json();
    data.forEach(e => {
      emoteMap[e.code] = `https://cdn.betterttv.net/emote/${e.id}/3x`;
    });
    console.log("[BTTV] Globale Emotes geladen:", data.length);
  } catch (err) {
    console.warn("[BTTV] Fehler Global:", err);
  }
}

async function loadBTTVChannel(twitchUserId) {
  const normalizedUserId = String(twitchUserId || "").trim();
  if (!normalizedUserId) return;
  if (bttvTwitchUserId === normalizedUserId && bttvChannelLoadPromise) {
    return bttvChannelLoadPromise;
  }

  bttvTwitchUserId = normalizedUserId;
  bttvChannelLoadPromise = (async () => {
    try {
      const res = await fetch(`https://api.betterttv.net/3/cached/users/twitch/${encodeURIComponent(normalizedUserId)}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();
      (data.channelEmotes || []).forEach(e => {
        emoteMap[e.code] = `https://cdn.betterttv.net/emote/${e.id}/3x`;
      });
      (data.sharedEmotes || []).forEach(e => {
        emoteMap[e.code] = `https://cdn.betterttv.net/emote/${e.id}/3x`;
      });
      console.log("[BTTV] Channel-Emotes geladen");
    } catch (err) {
      console.warn("[BTTV] Fehler Channel:", err);
    }
  })();

  return bttvChannelLoadPromise;
}

function loadAutomaticTwitchChannelEmotes(roomId) {
  if (ENABLE_7TV && !SEVENTV_USER_ID) load7TVTwitchUser(roomId);
  if (ENABLE_BTTV && !BTTV_TWITCH_USER_ID) loadBTTVChannel(roomId);
}

// ===== FFZ laden =====
function normalizeFfzUrl(url) {
  return url.startsWith("//") ? `https:${url}` : url;
}

async function loadFFZChannel(channelName) {
  try {
    const res = await fetch(`https://api.frankerfacez.com/v1/room/${channelName}`);
    const data = await res.json();
    if (data.sets) {
      let count = 0;
      for (const set of Object.values(data.sets)) {
        set.emoticons.forEach(e => {
          const urls = e.urls || {};
          const url = urls["4"] || urls["2"] || urls["1"];
          if (url) {
            emoteMap[e.name] = normalizeFfzUrl(url);
            count++;
          }
        });
      }
      console.log(`[FFZ] Channel-Emotes geladen: ${count}`);
    }
  } catch (err) {
    console.warn("[FFZ] Fehler Channel:", err);
  }
}

async function loadFFZGlobal() {
  try {
    const res = await fetch("https://api.frankerfacez.com/v1/set/global");
    const data = await res.json();
    if (data.sets) {
      let count = 0;
      for (const set of Object.values(data.sets)) {
        set.emoticons.forEach(e => {
          const urls = e.urls || {};
          const url = urls["4"] || urls["2"] || urls["1"];
          if (url) {
            emoteMap[e.name] = normalizeFfzUrl(url);
            count++;
          }
        });
      }
      console.log(`[FFZ] Globale Emotes geladen: ${count}`);
    }
  } catch (err) {
    console.warn("[FFZ] Fehler Global:", err);
  }
}

// ===== Text/Emotes =====
function renderTextWithTwitch(text, twitchEmotes) {
  if (!text) return "";
  let output = "";
  let lastIndex = 0;

  if (twitchEmotes && Object.keys(twitchEmotes).length > 0) {
    const positions = [];
    for (const emoteId in twitchEmotes) {
      twitchEmotes[emoteId].forEach(pos => {
        const [start, end] = pos.split("-").map(Number);
        positions.push({ emoteId, start, end });
      });
    }
    positions.sort((a, b) => a.start - b.start);

    positions.forEach(({ emoteId, start, end }) => {
      if (lastIndex < start) {
        output += renderText7TV_BTTV(text.substring(lastIndex, start));
      }
      const emoteUrl = getTwitchEmoteUrl(emoteId);
      output += `<img class="emote" src="${emoteUrl}" alt="emote">`;
      lastIndex = end + 1;
    });

    if (lastIndex < text.length) {
      output += renderText7TV_BTTV(text.substring(lastIndex));
    }
    return output;
  }
  return renderText7TV_BTTV(text);
}

function renderText7TV_BTTV(text, providerMap = emoteMap) {
  if (!text) return "";
  const parts = text.split(/\s+/);
  return parts.map(part => {
    if (Object.prototype.hasOwnProperty.call(providerMap, part)) {
      return `<img class="emote" src="${providerMap[part]}" alt="${part}">`;
    }
    return escapeHtml(part);
  }).join(" ");
}

function getTwitchEmoteUrl(id) {
  if (!twitchEmoteCache[id]) {
    twitchEmoteCache[id] = `https://static-cdn.jtvnw.net/emoticons/v2/${id}/default/dark/3.0`;
  }
  return twitchEmoteCache[id];
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, s =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s])
  );
}

function parseTwitchTags(rawTags) {
  const tags = {};

  String(rawTags || "").split(";").forEach(tag => {
    if (!tag) return;
    const separatorIndex = tag.indexOf("=");
    const key = separatorIndex === -1 ? tag : tag.substring(0, separatorIndex);
    const value = separatorIndex === -1 ? "" : tag.substring(separatorIndex + 1);
    if (key) tags[key] = value;
  });

  return tags;
}

// Zerlegt eine IRC-Zeile in "@tags :prefix COMMAND params :trailing". Das Kommando
// darf nur aus diesem Feld gelesen werden: Nachrichtentexte, Anzeigenamen und Tags
// wie reply-parent-msg-body enthalten beliebigen Text und dürfen kein Ereignis auslösen.
const IRC_LINE_PATTERN = /^(?:@(\S*) )?(?::(\S*) )?([A-Za-z0-9]+)(?: (.*))?$/;

function parseIrcLine(line) {
  const match = IRC_LINE_PATTERN.exec(String(line || ""));
  if (!match) return null;

  const [, rawTags = "", prefix = "", command = "", rawParams = ""] = match;
  const trailingIndex = rawParams.startsWith(":") ? 0 : rawParams.indexOf(" :");
  const middle = trailingIndex === -1 ? rawParams : rawParams.slice(0, trailingIndex);
  const trailing = trailingIndex === -1 ? "" : rawParams.slice(trailingIndex === 0 ? 1 : trailingIndex + 2);

  return {
    tags: parseTwitchTags(rawTags),
    prefix,
    command: command.toUpperCase(),
    params: middle.trim() ? middle.trim().split(" ") : [],
    trailing,
    // Moderationsereignisse stammen immer vom Server, nie von einem Nutzer-Prefix.
    fromServer: prefix === "tmi.twitch.tv"
  };
}

function twitchBadgeImage(src, alt) {
  return `<img class="badge" src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" title="${escapeHtml(alt)}">`;
}

function pendingTwitchBadgeImage(type, version) {
  const key = `${type}/${version}`;
  return `<img class="badge twitch-badge-pending" data-twitch-badge-key="${escapeHtml(key)}" alt="">`;
}

function buildTwitchBadgesHtml(tags) {
  if (!SHOW_BADGES || !tags.badges) return "";

  const badges = new Map();
  tags.badges.split(",").forEach(badge => {
    const [type, version = "0"] = badge.split("/");
    if (type) badges.set(type, version);
  });

  let roleBadgeHtml = "";
  const rolePriority = [
    "broadcaster",
    "lead_moderator",
    "moderator",
    "vip",
    "artist-badge",
    "staff",
    "admin",
    "global_mod"
  ];

  for (const type of rolePriority) {
    if (!badges.has(type)) continue;

    const version = badges.get(type);
    const dynamicBadge = twitchBadgeMap[`${type}/${version}`];
    if (dynamicBadge) {
      roleBadgeHtml = twitchBadgeImage(dynamicBadge.imageUrl, dynamicBadge.title);
    } else if (type === "lead_moderator") {
      roleBadgeHtml = twitchBadgeImage("img/twitch_lead_mod.png", "Lead Moderator");
    } else if (type === "moderator") {
      roleBadgeHtml = twitchBadgeImage("img/twitch_mod.png", "Moderator");
    } else if (type === "vip") {
      roleBadgeHtml = twitchBadgeImage("img/twitch_vip.png", "VIP");
    } else {
      roleBadgeHtml = pendingTwitchBadgeImage(type, version);
    }
    break;
  }

  let subBadgeHtml = "";
  if (!HIDE_SUB_BADGES) {
    const subType = badges.has("founder") ? "founder" : badges.has("subscriber") ? "subscriber" : "";
    if (subType) {
      const version = badges.get(subType);
      const dynamicBadge = twitchBadgeMap[`${subType}/${version}`];
      if (dynamicBadge) {
        subBadgeHtml = twitchBadgeImage(dynamicBadge.imageUrl, dynamicBadge.title);
      } else {
        subBadgeHtml = pendingTwitchBadgeImage(subType, version);
      }
    }
  }

  let globalBadgeHtml = "";
  if (!HIDE_GLOBAL_BADGE) {
    const reservedTypes = new Set([...rolePriority, "subscriber", "founder"]);
    for (const [type, version] of badges) {
      if (reservedTypes.has(type)) continue;

      const dynamicBadge = twitchBadgeMap[`${type}/${version}`];
      if (dynamicBadge) {
        globalBadgeHtml = twitchBadgeImage(dynamicBadge.imageUrl, dynamicBadge.title);
      } else {
        globalBadgeHtml = pendingTwitchBadgeImage(type, version);
      }
      break;
    }
  }

  return roleBadgeHtml + subBadgeHtml + globalBadgeHtml;
}

function decodeTwitchTag(value) {
  return String(value || "").replace(/\\([snr:\\])/g, (_, escaped) => ({
    s: " ", n: "\n", r: "\r", ":": ";", "\\": "\\"
  })[escaped]);
}

function getTwitchMessagePresentation(tags, text) {
  const actionMatch = /^\u0001ACTION ([\s\S]*)\u0001$/.exec(String(text || ""));
  const messageId = tags["msg-id"] || "";
  const announcement = ENABLE_ANNOUNCEMENTS && (messageId === "announcement" || messageId.startsWith("announcement-"));
  const requestedColor = String(tags["msg-param-color"] || "blue").toLowerCase();
  const allowedColors = new Set(["blue", "green", "orange", "purple", "primary"]);
  const parsedBits = Number(tags.bits);

  return {
    text: actionMatch ? actionMatch[1] : String(text || ""),
    action: ENABLE_ME && Boolean(actionMatch),
    announcement,
    announcementColor: allowedColors.has(requestedColor) ? requestedColor : "blue",
    bits: ENABLE_BITS && Number.isSafeInteger(parsedBits) && parsedBits > 0 ? parsedBits : 0,
    messagePrefix: ENABLE_BITS && Number.isSafeInteger(parsedBits) && parsedBits > 0 ? `enviou ${parsedBits} Bits: ` : "",
    firstMessage: false
  };
}

function getTwitchUserNoticePresentation(tags, trailing = "") {
  const eventType = tags["msg-id"] || "";
  let user = tags["display-name"] || tags["msg-param-displayName"] || tags["msg-param-login"] || "Alguém";
  const planCode = tags["msg-param-sub-plan"] || "";
  const plan = ({ "1000": "Tier 1", "2000": "Tier 2", "3000": "Tier 3", Prime: "Prime" })[planCode] || "uma assinatura";
  const months = Number(tags["msg-param-cumulative-months"] || tags["msg-param-months"]);
  const recipient = tags["msg-param-recipient-display-name"] || tags["msg-param-recipient-user-name"];
  let notice;

  if (eventType === "raid") {
    user = tags["msg-param-displayName"] || tags["msg-param-login"] || user;
    const viewers = Number(tags["msg-param-viewerCount"]);
    notice = `chegou em raid${Number.isFinite(viewers) && viewers > 0 ? ` com ${viewers} espectadores` : ""}.`;
  } else if (eventType === "sub" || eventType === "resub" || eventType === "primepaidupgrade") {
    notice = `${eventType === "resub" || eventType === "primepaidupgrade" ? "renovou a assinatura" : "se inscreveu"} (${plan}${months > 0 ? `, ${months} ${months === 1 ? "mês" : "meses"}` : ""}).`;
  } else if (eventType === "subgift" || eventType === "anonsubgift") {
    notice = recipient
      ? `presenteou ${recipient} com uma assinatura (${plan}).`
      : `presenteou a comunidade com uma assinatura (${plan}).`;
  } else if (eventType === "giftpaidupgrade") {
    const gifter = tags["msg-param-sender-name"] || "alguém";
    notice = `agradeceu o presente de ${gifter} (${plan}).`;
  } else if (eventType === "anongiftpaidupgrade") {
    notice = "agradeceu uma assinatura recebida de presente (uma assinatura).";
  } else if (["submysterygift", "anonsubmysterygift"].includes(eventType)) {
    const count = Number(tags["msg-param-mass-gift-count"] || 1);
    notice = `presenteou a comunidade com ${count} ${count === 1 ? "assinatura" : "assinaturas"}.`;
  } else {
    notice = decodeTwitchTag(tags["system-msg"]) || String(trailing || "Evento da Twitch.");
  }

  const message = decodeTwitchTag(trailing).trim();
  return {
    user,
    text: message ? `${notice} ${message}` : notice,
    eventType
  };
}

function buildTwitchUserNotice(tags, trailing = "") {
  const notice = getTwitchUserNoticePresentation(tags, trailing);
  return `${notice.user} ${notice.text}`;
}

function buildChannelPointRedemption(event) {
  const rewardTitle = String(event?.reward?.title || "resgate de pontos").trim();
  const rewardCost = Number(event?.reward?.cost);
  const costLabel = Number.isSafeInteger(rewardCost) && rewardCost >= 0
    ? ` (${rewardCost} pontos)`
    : "";
  const userInput = String(event?.user_input || "").trim();
  return `Resgatou ${rewardTitle}${costLabel}${userInput ? `: ${userInput}` : ""}`;
}

function channelRedemptionKey(user, userInput, rewardId) {
  return JSON.stringify([
    String(user || "").toLowerCase(),
    String(userInput || "").trim().toLowerCase(),
    String(rewardId || "")
  ]);
}

function rememberRedemption(key) {
  const now = Date.now();
  recentRedemptions.set(key, now);
  for (const [recentKey, timestamp] of recentRedemptions) {
    if (now - timestamp > 15000) recentRedemptions.delete(recentKey);
  }
}

window.addTwitchRedemption = event => {
  const user = String(event?.user_name || "Viewer");
  const userInput = String(event?.user_input || "").trim();
  const redemptionKey = channelRedemptionKey(user, userInput, event?.reward?.id);
  const existing = [...chatBox.querySelectorAll("[data-redemption-key]")]
    .find(element => element.dataset.redemptionKey === redemptionKey);

  if (existing) {
    const messageText = existing.querySelector(".message-text");
    const username = existing.querySelector(".username");
    if (messageText) messageText.textContent = buildChannelPointRedemption(event);
    if (username && !existing.querySelector(".redemption-label")) {
      const label = document.createElement("span");
      label.className = "message-event-label redemption-label";
      label.textContent = "RESGATE";
      existing.insertBefore(label, username);
    }
    existing.classList.add("message-redemption");
  } else {
    addMessage(user, buildChannelPointRedemption(event), "Twitch", null, "#f5c84c", "", null, {
      redemption: true,
      redemptionKey
    });
  }
  rememberRedemption(redemptionKey);
};

function appendChatElement(element) {
  chatBox.appendChild(element);
  chatBox.scrollTop = chatBox.scrollHeight;
  const limitedNodes = Array.from(chatBox.childNodes).filter(node => {
    const classes = String(node.className || "").split(/\s+/);
    return classes.includes("message") || (classes.includes("system-notice") && !classes.includes("connection-notice"));
  });
  while (limitedNodes.length > MAX_MESSAGES) {
    chatBox.removeChild(limitedNodes.shift());
  }
}

function addSystemNotice(text, kind = "event") {
  const notice = document.createElement("div");
  const safeKind = /^[a-z0-9-]+$/i.test(kind) ? kind : "event";
  notice.className = `system-notice ${safeKind}`;
  notice.textContent = text;
  appendChatElement(notice);
}

function connectRedemptionRelay() {
  const socket = new WebSocket("ws://127.0.0.1:8765");
  socket.onmessage = event => {
    try {
      const payload = JSON.parse(event.data);
      if (payload.type === "redemption") window.addTwitchRedemption(payload.event);
      if (payload.type === "status" && payload.status === "connected") {
        redemptionRelayUnavailableNoticeShown = false;
        addSystemNotice("Resgates de pontos conectados.", "redemption-status");
      } else if (payload.type === "status" && payload.status === "error") {
        addSystemNotice(`Resgates indisponíveis: ${payload.message || "verifique a autorização."}`, "redemption-status-error");
      }
    } catch (error) {
      console.warn("[Resgates] Evento do relay inválido:", error);
    }
  };
  socket.onerror = () => {
    if (!redemptionRelayUnavailableNoticeShown) {
      console.info("[Resgates] Relay local indisponível; os resgates não serão exibidos.");
      // O aviso no chat só aparece para quem usa o relay (&relay=1 na URL).
      if (urlBoolean(["relay"], false)) {
        addSystemNotice("Resgates de pontos indisponíveis. Inicie o relay local.", "redemption-status-error");
      }
      redemptionRelayUnavailableNoticeShown = true;
    }
  };
  socket.onclose = () => {
    setTimeout(connectRedemptionRelay, 5000);
  };
}

// ===== Resgates direto da Twitch (EventSub no navegador, sem relay) =====
// O token vem no fragmento da URL (#rt=...), que não é enviado a nenhum servidor.
function readRedemptionToken() {
  try {
    const hash = String(window.location?.hash || "").replace(/^#/, "");
    return String(new URLSearchParams(hash).get("rt") || "").replace(/^oauth:/i, "").trim();
  } catch {
    return "";
  }
}

function connectDirectRedemptions(token) {
  const EVENTSUB_URL = "wss://eventsub.wss.twitch.tv/ws";
  const REDEMPTION_TYPE = "channel.channel_points_custom_reward_redemption.add";
  let upstream = null;
  let reconnectTimer = null;
  let reconnectDelay = 1000;
  let identity = null;
  let stopped = false;

  const fatal = message => Object.assign(new Error(message), { fatal: true });

  function report(message) {
    addSystemNotice(`Resgates indisponíveis: ${message}`, "redemption-status-error");
  }

  async function validateToken() {
    const response = await fetch("https://id.twitch.tv/oauth2/validate", {
      headers: { Authorization: `OAuth ${token}` }
    });
    if (response.status === 401) {
      throw fatal("o token expirou ou foi revogado. Autorize de novo no editor e gere uma nova URL.");
    }
    if (!response.ok) throw new Error(`não foi possível validar o token (HTTP ${response.status}).`);

    const info = await response.json();
    if (!Array.isArray(info.scopes) || !info.scopes.includes("channel:read:redemptions")) {
      throw fatal("o token precisa do escopo channel:read:redemptions.");
    }
    if (String(info.login || "").toLowerCase() !== TWITCH_CHANNEL) {
      throw fatal(`o token pertence a ${info.login || "outra conta"}, não ao canal ${TWITCH_CHANNEL}.`);
    }
    return info;
  }

  async function subscribe(sessionId) {
    const response = await fetch("https://api.twitch.tv/helix/eventsub/subscriptions", {
      method: "POST",
      headers: {
        "Client-Id": identity.client_id,
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        type: REDEMPTION_TYPE,
        version: "1",
        condition: { broadcaster_user_id: identity.user_id },
        transport: { method: "websocket", session_id: sessionId }
      })
    });
    if (response.status === 401 || response.status === 403) {
      throw fatal("a Twitch recusou a autorização. Autorize de novo no editor e gere uma nova URL.");
    }
    if (!response.ok) throw new Error(`falha ao assinar os resgates (HTTP ${response.status}).`);
  }

  function scheduleReconnect() {
    if (stopped || reconnectTimer) return;
    const delay = reconnectDelay;
    reconnectDelay = Math.min(reconnectDelay * 2, 30000);
    reconnectTimer = setTimeout(() => {
      reconnectTimer = null;
      open();
    }, delay);
  }

  function open(url = EVENTSUB_URL, isTransfer = false, previous = null) {
    const socket = new WebSocket(url);
    upstream = socket;
    let keepaliveTimer = null;
    const armKeepalive = seconds => {
      clearTimeout(keepaliveTimer);
      keepaliveTimer = setTimeout(() => socket.close(), (Number(seconds) || 10) * 1000 + 5000);
    };

    socket.onmessage = message => {
      void (async () => {
        let envelope;
        try {
          envelope = JSON.parse(message.data);
        } catch {
          return;
        }
        const type = envelope.metadata?.message_type;
        if (type === "session_welcome") {
          reconnectDelay = 1000;
          armKeepalive(envelope.payload.session.keepalive_timeout_seconds);
          if (previous && previous.readyState === 1) previous.close();
          if (!isTransfer) {
            identity = await validateToken();
            await subscribe(envelope.payload.session.id);
          }
          addSystemNotice("Resgates de pontos conectados.", "redemption-status");
        } else if (type === "session_keepalive") {
          armKeepalive(envelope.payload?.session?.keepalive_timeout_seconds);
        } else if (type === "session_reconnect") {
          open(envelope.payload.session.reconnect_url, true, socket);
        } else if (type === "notification" && envelope.metadata?.subscription_type === REDEMPTION_TYPE) {
          const event = envelope.payload.event || {};
          window.addTwitchRedemption({
            user_name: event.user_name,
            user_input: event.user_input,
            reward: { id: event.reward?.id, title: event.reward?.title, cost: event.reward?.cost }
          });
        } else if (type === "revocation") {
          stopped = true;
          report(`a Twitch revogou a assinatura (${envelope.payload?.subscription?.status || "motivo desconhecido"}). Autorize de novo no editor.`);
          socket.close();
        }
      })().catch(error => {
        if (error.fatal) stopped = true;
        report(error.message);
        socket.close();
      });
    };
    socket.onerror = () => {};
    socket.onclose = () => {
      clearTimeout(keepaliveTimer);
      if (socket === upstream) scheduleReconnect();
    };
  }

  open();
}

function showConnectionNotice(text, state) {
  let notice = chatBox.querySelector(".connection-notice");
  if (!notice) {
    notice = document.createElement("div");
    chatBox.appendChild(notice);
  }
  notice.className = `system-notice connection-notice ${state}`;
  notice.textContent = text;
  chatBox.scrollTop = chatBox.scrollHeight;
}

function addMessage(user, text, platform, twitchEmotes = null, nameColor = "#fff", badgesHtml = "", msgId = null, presentation = {}) {
  // --- Filter: blockierte User ---
  if (OVERLAY_CONFIG.BLOCKED_USERS && OVERLAY_CONFIG.BLOCKED_USERS.map(u => u.toLowerCase()).includes(user.toLowerCase())) {
    return;
  }

  // --- Filter: Commands blockieren ---
  // 1) Alle Nachrichten blocken, die mit "!" beginnen
  if (OVERLAY_CONFIG.BLOCK_ALL_PREFIX_COMMANDS && text && text.trim().startsWith("!")) {
    return;
  }

  // 2) Einzelne Commands blockieren
  if (OVERLAY_CONFIG.BLOCKED_COMMANDS && text) {
    const lowered = text.toLowerCase().trim();
    for (const cmd of OVERLAY_CONFIG.BLOCKED_COMMANDS) {
      if (lowered.startsWith(cmd.toLowerCase())) {
        return;
      }
    }
  }

  // ✅ --- Filter: Links blockieren ---
  if (OVERLAY_CONFIG.BLOCK_LINKS && text && /(https?:\/\/|www\.)/i.test(text)) {
    return;
  }

  // ---------------------------------------

  const el = document.createElement("div");
  el.className = "message";
  if (ENABLE_TEXT_SHADOW) el.classList.add("text-shadow-enabled");
  if (presentation.action) el.classList.add("message-action");
  if (presentation.bits) el.classList.add("message-bits");
  if (presentation.firstMessage) el.classList.add("message-first");
  if (presentation.subscription) el.classList.add("message-subscription");
  if (presentation.redemption) el.classList.add("message-redemption");
  if (presentation.redemptionKey) el.dataset.redemptionKey = presentation.redemptionKey;
  if (presentation.announcement) {
    el.classList.add("message-announcement", `announcement-${presentation.announcementColor}`);
  }
  el.dataset.user = user.toLowerCase();
  if (msgId) el.dataset.msgId = msgId;
  const renderedText = escapeHtml(presentation.messagePrefix || "") + renderTextWithTwitch(text, twitchEmotes);

  const messageColor = TWITCH_MESSAGE_COLOR;
  const safeNameColor = configuredColor(nameColor, "#ffffff");
  const eventLabel = presentation.announcement
    ? '<span class="message-event-label announcement-label">ANÚNCIO</span>'
    : presentation.redemption
      ? '<span class="message-event-label redemption-label">RESGATE</span>'
      : "";
  const creditBadgeHtml = getChatCreditBadgeHtml(user);
  const usernameHtml = presentation.action
    ? `<span class="username" style="color:${safeNameColor}">${escapeHtml(user)}</span>${creditBadgeHtml}`
    : `<span class="username" style="color:${safeNameColor}">${escapeHtml(user)}:</span>${creditBadgeHtml}`;

  el.innerHTML =
  `   ${SHOW_BADGES ? badgesHtml : ""}
   ${eventLabel}
   ${usernameHtml}
   <span class="message-text" style="color:${messageColor}">${renderedText}</span>`;

  appendChatElement(el);
}


// ===== Twitch verbinden =====
function connectTwitch() {
  const ws = new WebSocket("wss://irc-ws.chat.twitch.tv:443");
  showConnectionNotice(`Em conexão com ${TWITCH_CHANNEL}...`, "connecting");
  const nickname = TWITCH_OAUTH
    ? TWITCH_USERNAME
    : `justinfan${Math.floor(Math.random() * 900000 + 100000)}`;

  ws.onopen = () => {
    ws.send("CAP REQ :twitch.tv/tags twitch.tv/commands twitch.tv/membership");
    ws.send(`PASS ${TWITCH_OAUTH || "SCHMOOPIIE"}`);
    ws.send(`NICK ${nickname}`);
    ws.send(`JOIN #${TWITCH_CHANNEL}`);
    showConnectionNotice(`Conectado ao canal ${TWITCH_CHANNEL}.`, "connected");
    console.log(`[Twitch] Verbunden (${TWITCH_OAUTH ? "OAuth" : "anonym"})`);
  };
  
    ws.onmessage = (event) => {
    const lines = event.data.trim().split("\r\n");

    for (const line of lines) {
      const message = parseIrcLine(line);
      if (!message) continue;
      const tags = message.tags;

      // PING
      if (message.command === "PING") {
        ws.send("PONG :tmi.twitch.tv");
        continue;
      }

      // CLEARMSG (einzelne Nachricht gelöscht)
      if (message.command === "CLEARMSG" && message.fromServer) {
        const targetMsgId = tags["target-msg-id"];
        if (targetMsgId) {
          const el = [...document.querySelectorAll("[data-msg-id]")]
            .find(element => element.dataset.msgId === targetMsgId);
          if (el) el.remove();
        }
        continue;
      }

      // ROOMSTATE liefert die Twitch-Kanal-ID für den Badge-Katalog.
      if (message.command === "ROOMSTATE" && message.fromServer) {
        if (tags["room-id"]) {
          loadTwitchBadges(tags["room-id"]);
          loadAutomaticTwitchChannelEmotes(tags["room-id"]);
        }
        continue;
      }

      // CLEARCHAT (Ban / Timeout / /clear)
      if (message.command === "CLEARCHAT" && message.fromServer) {
        const username = message.trailing.trim().toLowerCase();

        if (username) {
          [...document.querySelectorAll("[data-user]")]
            .filter(element => element.dataset.user === username)
            .forEach(el => el.remove());
        } else {
          chatBox.innerHTML = "";
        }
        continue;
      }

      if (message.command === "USERNOTICE" && message.fromServer) {
        const eventType = tags["msg-id"] || "event";
        const notice = getTwitchUserNoticePresentation(tags, message.trailing);
        const subscriptionTypes = new Set([
          "sub", "resub", "primepaidupgrade", "subgift", "anonsubgift",
          "submysterygift", "anonsubmysterygift", "giftpaidupgrade", "anongiftpaidupgrade"
        ]);
        if (subscriptionTypes.has(eventType)) {
          if (!ENABLE_SUBSCRIPTIONS) continue;
          addMessage(
            notice.user,
            notice.text,
            "Twitch",
            null,
            tags.color || "#ffffff",
            buildTwitchBadgesHtml(tags),
            tags.id || null,
            { subscription: true }
          );
        } else {
          addSystemNotice(`${notice.user} ${notice.text}`, eventType);
        }
        continue;
      }

      // PRIVMSG (normale Nachricht)
      if (message.command === "PRIVMSG") {
        if (tags["room-id"]) {
          loadTwitchBadges(tags["room-id"]);
          loadAutomaticTwitchChannelEmotes(tags["room-id"]);
        }

        const user = tags["display-name"] || message.prefix.split("!")[0];
        const presentation = getTwitchMessagePresentation(tags, message.trailing);
        presentation.firstMessage = ENABLE_FIRST_MESSAGE && tags["first-msg"] === "1";
        const text = presentation.text;
        const msgId = tags["id"] || null;
        if (tags["custom-reward-id"] && text) {
          const redemptionKey = channelRedemptionKey(user, text, tags["custom-reward-id"]);
          const seenAt = recentRedemptions.get(redemptionKey);
          if (seenAt && Date.now() - seenAt <= 15000) {
            recentRedemptions.delete(redemptionKey);
            continue;
          }
          presentation.redemptionKey = redemptionKey;
        }

        let twitchEmotes = null;
        if (tags["emotes"]) {
          twitchEmotes = {};
          tags["emotes"].split("/").forEach(e => {
            const [id, positions] = e.split(":");
            twitchEmotes[id] = positions.split(",");
          });
        }

        const badgesHtml = buildTwitchBadgesHtml(tags);

        addMessage(user, text, "Twitch", twitchEmotes, tags["color"] || "rgb(151, 151, 151)", badgesHtml, msgId, presentation);
      }
    }
  };

  ws.onerror = () => {
    showConnectionNotice(`Falha na conexão com ${TWITCH_CHANNEL}.`, "connection-error");
  };
  ws.onclose = () => {
    showConnectionNotice(`Conexão encerrada com ${TWITCH_CHANNEL}.`, "connection-error");
  };
}


// ===== Start =====
(async () => {
  void loadChatCredits();

  if (ENABLE_7TV) {
    if (SEVENTV_USER_ID) await load7TVUser();
    await load7TVGlobal();
  }
  if (ENABLE_BTTV) {
    await loadBTTVGlobal();
    if (BTTV_TWITCH_USER_ID) await loadBTTVChannel(BTTV_TWITCH_USER_ID);
  }
  if (ENABLE_FFZ) {
    await loadFFZGlobal();
    if (FFZ_CHANNEL) await loadFFZChannel(FFZ_CHANNEL);
  }

  if (TWITCH_CHANNEL) {
    connectTwitch();
    const redemptionToken = readRedemptionToken();
    if (redemptionToken && typeof fetch === "function") connectDirectRedemptions(redemptionToken);
    else connectRedemptionRelay();
  } else {
    console.warn("[Twitch] Nenhum canal configurado");
    addSystemNotice("Nenhum canal na URL. Gere a URL na página de configuração (index.html).", "redemption-status-error");
  }

})();
