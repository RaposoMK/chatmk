(function () {
  "use strict";

  const defaults = {
    TWITCH_CHANNEL: "",
    ENABLE_7TV: true,
    ENABLE_BTTV: true,
    ENABLE_FFZ: true,
    ENABLE_ME: true,
    ENABLE_ANNOUNCEMENTS: true,
    ENABLE_BITS: true,
    ENABLE_SUBSCRIPTIONS: true,
    ENABLE_FIRST_MESSAGE: true,
    MAX_MESSAGES: 20,
    CHAT_FONT_SIZE: 20,
    CHAT_FONT_FAMILY: "system",
    CHAT_FONT_WEIGHT: 800,
    TWITCH_MESSAGE_COLOR: "#FFFFFF",
    ENABLE_TEXT_SHADOW: false,
    HIDE_BADGES: false,
    HIDE_SUB_BADGES: false,
    HIDE_GLOBAL_BADGE: false,
    HIDE_PLATFORM: false,
    BLOCKED_USERS: [],
    BLOCK_ALL_PREFIX_COMMANDS: false,
    BLOCKED_COMMANDS: [],
    BLOCK_LINKS: false
  };

  const search = new URLSearchParams(window.location.search);
  const queryValue = name => search.get(name);
  const queryBool = (name, fallback = false) => !search.has(name)
    ? fallback
    : !["false", "0", "off", "no"].includes(String(queryValue(name)).toLowerCase());
  const loadedConfig = search.has("twitch") ? {
    TWITCH_CHANNEL: queryValue("twitch"),
    ENABLE_7TV: queryBool("7tv", true),
    ENABLE_BTTV: queryBool("bttv", true),
    ENABLE_FFZ: queryBool("ffz", true),
    ENABLE_ME: queryBool("enableMe", true),
    ENABLE_ANNOUNCEMENTS: queryBool("enableAnnouncements", true),
    ENABLE_BITS: queryBool("enableBits", true),
    ENABLE_SUBSCRIPTIONS: queryBool("enableSubscriptions", true),
    ENABLE_FIRST_MESSAGE: queryBool("enableFirstMessage", true),
    MAX_MESSAGES: Number(queryValue("max")) || defaults.MAX_MESSAGES,
    CHAT_FONT_SIZE: Number(queryValue("fontSize")) || defaults.CHAT_FONT_SIZE,
    CHAT_FONT_FAMILY: queryValue("fontFamily") || defaults.CHAT_FONT_FAMILY,
    CHAT_FONT_WEIGHT: Number(queryValue("fontWeight")) || defaults.CHAT_FONT_WEIGHT,
    TWITCH_MESSAGE_COLOR: queryValue("twitchColor") || defaults.TWITCH_MESSAGE_COLOR,
    ENABLE_TEXT_SHADOW: queryBool("textShadow"),
    HIDE_BADGES: queryBool("hideBadges"),
    HIDE_SUB_BADGES: queryBool("hideSubBadges"),
    HIDE_GLOBAL_BADGE: queryBool("hideGlobalBadge"),
    HIDE_PLATFORM: queryBool("hidePlatform"),
    BLOCKED_USERS: (queryValue("blockedUsers") || "").split(",").filter(Boolean),
    BLOCK_ALL_PREFIX_COMMANDS: queryBool("blockPrefixCommands"),
    BLOCKED_COMMANDS: (queryValue("blockedCommands") || "").split(",").filter(Boolean),
    BLOCK_LINKS: queryBool("blockLinks")
  } : {};
  const values = { ...defaults, ...loadedConfig };

  const elements = {
    form: document.getElementById("config-form"),
    loadState: document.getElementById("load-state"),
    twitchChannel: document.getElementById("twitch-channel"),
    enable7TV: document.getElementById("enable-7tv"),
    enableBTTV: document.getElementById("enable-bttv"),
    enableFFZ: document.getElementById("enable-ffz"),
    enableMe: document.getElementById("enable-me"),
    enableAnnouncements: document.getElementById("enable-announcements"),
    enableBits: document.getElementById("enable-bits"),
    enableSubscriptions: document.getElementById("enable-subscriptions"),
    enableFirstMessage: document.getElementById("enable-first-message"),
    maxMessages: document.getElementById("max-messages"),
    chatFontSize: document.getElementById("chat-font-size"),
    chatFontSizeValue: document.getElementById("chat-font-size-value"),
    chatFontFamily: document.getElementById("chat-font-family"),
    chatFontWeight: document.getElementById("chat-font-weight"),
    chatFontWeightValue: document.getElementById("chat-font-weight-value"),
    chatPreview: document.getElementById("chat-preview"),
    twitchMessageColor: document.getElementById("twitch-message-color"),
    twitchMessageColorHex: document.getElementById("twitch-message-color-hex"),
    enableTextShadow: document.getElementById("enable-text-shadow"),
    hideBadges: document.getElementById("hide-badges"),
    hideSubBadges: document.getElementById("hide-sub-badges"),
    hideGlobalBadge: document.getElementById("hide-global-badge"),
    hidePlatform: document.getElementById("hide-platform"),
    blockedUsers: document.getElementById("blocked-users"),
    blockedCommands: document.getElementById("blocked-commands"),
    blockedCommandsHint: document.getElementById("blocked-commands-hint"),
    blockPrefixCommands: document.getElementById("block-prefix-commands"),
    blockLinks: document.getElementById("block-links"),
    overlayUrl: document.getElementById("overlay-url"),
    copyUrl: document.getElementById("copy-url"),
    saveStatus: document.getElementById("save-status")
  };

  function normalizeChannel(value) {
    let channel = String(value || "").trim();
    channel = channel.replace(/^https?:\/\/(?:www\.)?twitch\.tv\//i, "");
    channel = channel.split(/[/?#]/)[0].replace(/^@/, "");
    return channel.toLowerCase();
  }

  function linesToArray(value) {
    return [...new Set(String(value || "")
      .split(/\r?\n|,/)
      .map(item => item.trim())
      .filter(Boolean))];
  }

  function arrayToLines(value) {
    return Array.isArray(value) ? value.join("\n") : "";
  }

  function normalizedHexColor(value) {
    const color = String(value || "").trim();
    return /^#[0-9a-f]{6}$/i.test(color) ? color.toUpperCase() : null;
  }

  function readHexColor(input, label) {
    const color = normalizedHexColor(input.value);
    if (!color) throw new Error(`${label} deve ser informada como cor hexadecimal no formato #RRGGBB.`);
    return color;
  }

  const supportedFontFamilies = new Set(["system", "arial", "verdana", "tahoma", "trebuchet", "georgia", "courier"]);
  const fontFamilyStacks = {
    system: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    arial: "Arial, Helvetica, sans-serif",
    verdana: "Verdana, Geneva, sans-serif",
    tahoma: "Tahoma, Geneva, sans-serif",
    trebuchet: "'Trebuchet MS', Arial, sans-serif",
    georgia: "Georgia, 'Times New Roman', serif",
    courier: "'Courier New', Courier, monospace"
  };

  function fontWeightLabel(value) {
    return ({
      300: "Fina",
      400: "Normal",
      500: "Média",
      600: "Semi-negrito",
      700: "Negrito",
      800: "Extra negrito",
      900: "Muito negrito"
    })[value] || "Extra negrito";
  }

  function syncTypographyOutputs() {
    const fontSize = Number(elements.chatFontSize.value);
    const fontWeight = Number(elements.chatFontWeight.value);
    elements.chatFontSizeValue.textContent = `${fontSize} px`;
    elements.chatFontWeightValue.textContent = `${fontWeightLabel(fontWeight)} (${fontWeight})`;
  }

  function syncPreview() {
    const preview = elements.chatPreview;
    const fontSize = Number(elements.chatFontSize.value);
    const fontWeight = Number(elements.chatFontWeight.value);
    preview.style.fontSize = `${fontSize}px`;
    preview.style.fontFamily = fontFamilyStacks[elements.chatFontFamily.value] || fontFamilyStacks.system;
    preview.style.fontWeight = String(fontWeight);
    preview.classList.toggle("text-shadow-enabled", elements.enableTextShadow.checked);

    const platformColors = {
      twitch: normalizedHexColor(elements.twitchMessageColorHex.value) || elements.twitchMessageColor.value
    };
    preview.querySelectorAll("[data-preview-platform]").forEach(message => {
      const text = message.querySelector(".preview-message-text");
      if (text) text.style.color = platformColors[message.dataset.previewPlatform] || "#FFFFFF";
    });
    preview.querySelectorAll(".preview-platform-icon").forEach(icon => {
      icon.hidden = elements.hidePlatform.checked;
    });
    preview.querySelectorAll(".preview-role-badge").forEach(badge => {
      badge.hidden = elements.hideBadges.checked;
    });
    preview.querySelectorAll(".preview-sub-badge").forEach(badge => {
      badge.hidden = elements.hideBadges.checked || elements.hideSubBadges.checked;
    });
    preview.querySelectorAll(".preview-global-badge").forEach(badge => {
      badge.hidden = elements.hideBadges.checked || elements.hideGlobalBadge.checked;
    });
  }

  function bindColorInputs(picker, textInput) {
    picker.addEventListener("input", () => {
      textInput.value = picker.value.toUpperCase();
    });
    textInput.addEventListener("input", () => {
      const color = normalizedHexColor(textInput.value);
      if (color) picker.value = color.toLowerCase();
    });
    textInput.addEventListener("blur", () => {
      const color = normalizedHexColor(textInput.value);
      if (color) textInput.value = color;
    });
  }

  function setSaveStatus(message, kind) {
    elements.saveStatus.textContent = message;
    elements.saveStatus.className = `save-status${kind ? ` status-${kind}` : ""}`;
  }

  function setLoadState(message, kind) {
    elements.loadState.textContent = message;
    elements.loadState.className = `state-pill${kind ? ` state-${kind}` : ""}`;
  }

  function syncBlockedCommandsAvailability() {
    const blockAllCommands = elements.blockPrefixCommands.checked;
    elements.blockedCommands.disabled = blockAllCommands;
    elements.blockedCommandsHint.textContent = blockAllCommands
      ? "Desativado porque todos os comandos com ! estão bloqueados."
      : "Um comando com prefixo por linha.";
  }

  function applyMode() {
    document.body.dataset.editorMode = "local";
    document.title = "ChatMK – Configuração";
  }

  function populateForm() {
    elements.twitchChannel.value = values.TWITCH_CHANNEL || "";
    elements.enable7TV.checked = values.ENABLE_7TV !== false;
    elements.enableBTTV.checked = values.ENABLE_BTTV !== false;
    elements.enableFFZ.checked = values.ENABLE_FFZ !== false;
    elements.enableMe.checked = values.ENABLE_ME !== false;
    elements.enableAnnouncements.checked = values.ENABLE_ANNOUNCEMENTS !== false;
    elements.enableBits.checked = values.ENABLE_BITS !== false;
    elements.enableSubscriptions.checked = values.ENABLE_SUBSCRIPTIONS !== false;
    elements.enableFirstMessage.checked = values.ENABLE_FIRST_MESSAGE !== false;
    elements.maxMessages.value = values.MAX_MESSAGES || 20;
    const chatFontSize = Number(values.CHAT_FONT_SIZE);
    const chatFontWeight = Number(values.CHAT_FONT_WEIGHT);
    elements.chatFontSize.value = Number.isInteger(chatFontSize) && chatFontSize >= 12 && chatFontSize <= 48 ? chatFontSize : 20;
    elements.chatFontFamily.value = supportedFontFamilies.has(values.CHAT_FONT_FAMILY) ? values.CHAT_FONT_FAMILY : "system";
    elements.chatFontWeight.value = Number.isInteger(chatFontWeight) && chatFontWeight >= 300 && chatFontWeight <= 900 && chatFontWeight % 100 === 0
      ? chatFontWeight
      : 800;
    syncTypographyOutputs();

    const twitchMessageColor = normalizedHexColor(values.TWITCH_MESSAGE_COLOR) || "#FFFFFF";
    elements.twitchMessageColor.value = twitchMessageColor.toLowerCase();
    elements.twitchMessageColorHex.value = twitchMessageColor;
    elements.enableTextShadow.checked = Boolean(values.ENABLE_TEXT_SHADOW);
    elements.hideBadges.checked = Object.prototype.hasOwnProperty.call(loadedConfig, "HIDE_BADGES")
      ? Boolean(loadedConfig.HIDE_BADGES)
      : loadedConfig.SHOW_BADGES === false;
    elements.hideSubBadges.checked = Boolean(values.HIDE_SUB_BADGES);
    elements.hideGlobalBadge.checked = Boolean(values.HIDE_GLOBAL_BADGE);
    elements.hidePlatform.checked = Boolean(values.HIDE_PLATFORM);
    elements.blockedUsers.value = arrayToLines(values.BLOCKED_USERS);
    elements.blockedCommands.value = arrayToLines(values.BLOCKED_COMMANDS);
    elements.blockPrefixCommands.checked = Boolean(values.BLOCK_ALL_PREFIX_COMMANDS);
    elements.blockLinks.checked = Boolean(values.BLOCK_LINKS);
    syncBlockedCommandsAvailability();
    syncPreview();

    const hasUrlConfiguration = Object.keys(loadedConfig).length > 0;
    setLoadState(hasUrlConfiguration ? "URL carregada" : "Nova configuração", hasUrlConfiguration ? "success" : "neutral");
    if (hasUrlConfiguration) {
      setSaveStatus("Configuração carregada da URL.", "success");
    } else {
      setSaveStatus("Pronta para gerar URL.", "neutral");
    }
  }

  function buildConfig() {
    const twitchChannel = normalizeChannel(elements.twitchChannel.value);
    const maxMessages = Number(elements.maxMessages.value);
    const chatFontSize = Number(elements.chatFontSize.value);
    const chatFontFamily = elements.chatFontFamily.value;
    const chatFontWeight = Number(elements.chatFontWeight.value);

    if (!twitchChannel) throw new Error("Informe o canal da Twitch.");
    if (!/^[a-z0-9_]{1,25}$/.test(twitchChannel)) {
      throw new Error("O canal da Twitch contém caracteres inválidos.");
    }
    if (!Number.isInteger(maxMessages) || maxMessages < 1 || maxMessages > 200) {
      throw new Error("A quantidade máxima de mensagens deve estar entre 1 e 200.");
    }
    if (!Number.isInteger(chatFontSize) || chatFontSize < 12 || chatFontSize > 48) {
      throw new Error("O tamanho da fonte deve estar entre 12 e 48 pixels.");
    }
    if (!supportedFontFamilies.has(chatFontFamily)) {
      throw new Error("A fonte selecionada é inválida.");
    }
    if (!Number.isInteger(chatFontWeight) || chatFontWeight < 300 || chatFontWeight > 900 || chatFontWeight % 100 !== 0) {
      throw new Error("O peso da fonte é inválido.");
    }

    const config = {
      TWITCH_CHANNEL: twitchChannel,
      ENABLE_7TV: elements.enable7TV.checked,
      ENABLE_BTTV: elements.enableBTTV.checked,
      ENABLE_FFZ: elements.enableFFZ.checked,
      MAX_MESSAGES: maxMessages,
      CHAT_FONT_SIZE: chatFontSize,
      CHAT_FONT_FAMILY: chatFontFamily,
      CHAT_FONT_WEIGHT: chatFontWeight,
      TWITCH_MESSAGE_COLOR: readHexColor(elements.twitchMessageColorHex, "A cor das mensagens da Twitch"),
      ENABLE_TEXT_SHADOW: elements.enableTextShadow.checked,
      HIDE_BADGES: elements.hideBadges.checked,
      HIDE_SUB_BADGES: elements.hideSubBadges.checked,
      HIDE_GLOBAL_BADGE: elements.hideGlobalBadge.checked,
      HIDE_PLATFORM: elements.hidePlatform.checked,
      BLOCKED_USERS: linesToArray(elements.blockedUsers.value),
      BLOCK_ALL_PREFIX_COMMANDS: elements.blockPrefixCommands.checked,
      BLOCKED_COMMANDS: linesToArray(elements.blockedCommands.value),
      BLOCK_LINKS: elements.blockLinks.checked
    };

    return config;
  }

  function buildOverlayUrl(config) {
    const parameters = new URLSearchParams({
      twitch: config.TWITCH_CHANNEL,
      "7tv": String(config.ENABLE_7TV),
      bttv: String(config.ENABLE_BTTV),
      ffz: String(config.ENABLE_FFZ),
      enableMe: String(config.ENABLE_ME),
      enableAnnouncements: String(config.ENABLE_ANNOUNCEMENTS),
      enableBits: String(config.ENABLE_BITS),
      enableSubscriptions: String(config.ENABLE_SUBSCRIPTIONS),
      enableFirstMessage: String(config.ENABLE_FIRST_MESSAGE),
      max: String(config.MAX_MESSAGES),
      fontSize: String(config.CHAT_FONT_SIZE),
      fontFamily: config.CHAT_FONT_FAMILY,
      fontWeight: String(config.CHAT_FONT_WEIGHT),
      twitchColor: config.TWITCH_MESSAGE_COLOR,
      textShadow: String(config.ENABLE_TEXT_SHADOW),
      hideBadges: String(config.HIDE_BADGES),
      hideSubBadges: String(config.HIDE_SUB_BADGES),
      hideGlobalBadge: String(config.HIDE_GLOBAL_BADGE),
      hidePlatform: String(config.HIDE_PLATFORM),
      blockedUsers: config.BLOCKED_USERS.join(","),
      blockPrefixCommands: String(config.BLOCK_ALL_PREFIX_COMMANDS),
      blockedCommands: config.BLOCKED_COMMANDS.join(","),
      blockLinks: String(config.BLOCK_LINKS)
    });
    const url = new URL("chat.html", window.location.href);
    url.search = parameters.toString();
    return url.href;
  }

  function handleSubmit(event) {
    event.preventDefault();

    try {
      elements.overlayUrl.value = buildOverlayUrl(buildConfig());
      elements.copyUrl.disabled = false;
      setSaveStatus("URL gerada. Use-a como endereço da fonte de navegador no OBS.", "success");
    } catch (error) {
      setSaveStatus(error.message || "Não foi possível gerar a URL.", "error");
    }
  }

  async function copyUrl() {
    if (!elements.overlayUrl.value) return;
    try {
      await navigator.clipboard.writeText(elements.overlayUrl.value);
    } catch {
      elements.overlayUrl.select();
      document.execCommand("copy");
    }
    setSaveStatus("URL copiada.", "success");
  }

  elements.form.addEventListener("submit", handleSubmit);
  elements.copyUrl.addEventListener("click", copyUrl);
  elements.blockPrefixCommands.addEventListener("change", syncBlockedCommandsAvailability);
  bindColorInputs(elements.twitchMessageColor, elements.twitchMessageColorHex);
  elements.chatFontSize.addEventListener("input", () => {
    syncTypographyOutputs();
    syncPreview();
  });
  elements.chatFontWeight.addEventListener("input", () => {
    syncTypographyOutputs();
    syncPreview();
  });
  elements.chatFontFamily.addEventListener("change", syncPreview);
  [elements.twitchMessageColor, elements.twitchMessageColorHex]
    .forEach(input => input.addEventListener("input", syncPreview));
  [elements.enableTextShadow, elements.hideBadges, elements.hideSubBadges, elements.hideGlobalBadge, elements.hidePlatform]
    .forEach(input => input.addEventListener("change", syncPreview));
  elements.twitchChannel.addEventListener("blur", () => {
    elements.twitchChannel.value = normalizeChannel(elements.twitchChannel.value);
  });

  applyMode();
  populateForm();
})();
