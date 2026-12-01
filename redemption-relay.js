"use strict";

require("dotenv").config();

const WebSocket = require("ws");

const EVENTSUB_URL = "wss://eventsub.wss.twitch.tv/ws";
const PORT = Number(process.env.PORT) || 8765;
const CLIENT_ID = String(process.env.TWITCH_CLIENT_ID || "").trim();
const ACCESS_TOKEN = String(process.env.TWITCH_ACCESS_TOKEN || "").replace(/^oauth:/i, "").trim();
const CHANNEL = String(process.env.TWITCH_CHANNEL || "").trim().replace(/^@/, "").toLowerCase();
const relay = new WebSocket.Server({ host: "127.0.0.1", port: PORT });
const clients = new Set();
let lastRelayStatus = { type: "status", status: "waiting" };

let upstream = null;
let reconnectTimer = null;
let reconnectDelay = 1000;
let stopping = false;

function logError(message) {
  console.error(`[Resgates] ${message}`);
  broadcast({ type: "status", status: "error", message });
}

function broadcast(payload) {
  if (payload.type === "status") lastRelayStatus = payload;
  const serialized = JSON.stringify(payload);
  for (const client of clients) {
    if (client.readyState === WebSocket.OPEN) client.send(serialized);
  }
}

async function validateBroadcasterToken() {
  if (!CLIENT_ID || !ACCESS_TOKEN || !CHANNEL) {
    throw new Error("Configure TWITCH_CLIENT_ID, TWITCH_ACCESS_TOKEN e TWITCH_CHANNEL no arquivo .env.");
  }

  const response = await fetch("https://id.twitch.tv/oauth2/validate", {
    headers: { Authorization: `OAuth ${ACCESS_TOKEN}` }
  });
  if (!response.ok) throw new Error(`O token Twitch não foi validado (HTTP ${response.status}).`);

  const token = await response.json();
  if (token.client_id !== CLIENT_ID) throw new Error("TWITCH_CLIENT_ID não corresponde ao Client ID do token.");
  if (String(token.login || "").toLowerCase() !== CHANNEL) {
    throw new Error("O token precisa pertencer à mesma conta definida em TWITCH_CHANNEL.");
  }
  if (!token.scopes?.includes("channel:read:redemptions")) {
    throw new Error("O token precisa do escopo channel:read:redemptions.");
  }

  return token.user_id;
}

async function createRedemptionSubscription(sessionId, broadcasterId) {
  const response = await fetch("https://api.twitch.tv/helix/eventsub/subscriptions", {
    method: "POST",
    headers: {
      "Client-ID": CLIENT_ID,
      Authorization: `Bearer ${ACCESS_TOKEN}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      type: "channel.channel_points_custom_reward_redemption.add",
      version: "1",
      condition: { broadcaster_user_id: broadcasterId },
      transport: { method: "websocket", session_id: sessionId }
    })
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Não foi possível assinar os resgates EventSub (HTTP ${response.status}): ${body}`);
  }
}

function forwardRedemption(event) {
  broadcast({
    type: "redemption",
    event: {
      user_name: event.user_name,
      user_input: event.user_input,
      reward: {
        title: event.reward?.title,
        cost: event.reward?.cost
      }
    }
  });
}

function scheduleReconnect() {
  if (stopping || reconnectTimer) return;
  const delay = reconnectDelay;
  reconnectDelay = Math.min(reconnectDelay * 2, 30000);
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    connectEventSub();
  }, delay);
}

function connectEventSub(url = EVENTSUB_URL, isSessionTransfer = false, previousSocket = null) {
  const socket = new WebSocket(url);
  upstream = socket;
  let keepaliveTimer = null;

  const armKeepaliveTimer = seconds => {
    clearTimeout(keepaliveTimer);
    keepaliveTimer = setTimeout(() => socket.close(), seconds * 1000 + 5000);
  };

  socket.on("message", raw => {
    void (async () => {
      let envelope;
      try {
        envelope = JSON.parse(raw.toString());
      } catch {
        return;
      }

      const messageType = envelope.metadata?.message_type;
      if (messageType === "session_welcome") {
        reconnectDelay = 1000;
        armKeepaliveTimer(envelope.payload.session.keepalive_timeout_seconds);
        if (previousSocket?.readyState === WebSocket.OPEN) previousSocket.close();
        if (!isSessionTransfer) {
          const broadcasterId = await validateBroadcasterToken();
          await createRedemptionSubscription(envelope.payload.session.id, broadcasterId);
        }
        broadcast({ type: "status", status: "connected" });
        console.log(`[Resgates] EventSub conectado para ${CHANNEL}.`);
      } else if (messageType === "session_keepalive") {
        armKeepaliveTimer(envelope.payload?.session?.keepalive_timeout_seconds || 10);
      } else if (messageType === "session_reconnect") {
        connectEventSub(envelope.payload.session.reconnect_url, true, socket);
      } else if (messageType === "notification" && envelope.metadata?.subscription_type === "channel.channel_points_custom_reward_redemption.add") {
        forwardRedemption(envelope.payload.event);
      } else if (messageType === "revocation") {
        logError(`A assinatura foi revogada: ${envelope.payload.subscription.status}.`);
      }
    })().catch(error => {
      logError(error.message);
      socket.close();
    });
  });

  socket.on("error", error => {
    if (socket === upstream) console.warn(`[Resgates] EventSub: ${error.message}`);
  });
  socket.on("close", () => {
    clearTimeout(keepaliveTimer);
    if (socket === upstream) scheduleReconnect();
  });
}

relay.on("connection", client => {
  clients.add(client);
  client.on("close", () => clients.delete(client));
  client.send(JSON.stringify(lastRelayStatus));
});

relay.on("listening", async () => {
  console.log(`[Resgates] Relay local em ws://127.0.0.1:${PORT}`);
  try {
    const broadcasterId = await validateBroadcasterToken();
    connectEventSub();
    console.log(`[Resgates] Canal autorizado: ${CHANNEL} (${broadcasterId}).`);
  } catch (error) {
    logError(error.message);
  }
});

relay.on("error", error => {
  console.error(`[Resgates] Não foi possível abrir o relay local: ${error.message}`);
  process.exitCode = 1;
});

process.on("SIGINT", () => {
  stopping = true;
  clearTimeout(reconnectTimer);
  upstream?.close();
  relay.close(() => process.exit(0));
});