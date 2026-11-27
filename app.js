(function () {
  "use strict";

  var CUSTOM_STORAGE_KEY = "streamchaines_custom_channels_v1";
  var PORTAL_URL_KEY = "streamchaines_portal_url";

  // Sauvegarde l'URL du portail pour que loader.js puisse y revenir depuis TF1/M6/France.tv
  try {
    var cleanUrl = window.location.href.split("#")[0];
    localStorage.setItem(PORTAL_URL_KEY, cleanUrl);
  } catch (e) {}

  var state = {
    category: "all",
    channels: [],
    currentChannel: null,
    hlsInstance: null,
    osdTimer: null,
    digitBuffer: "",
    digitTimer: null,
    focusedEl: null
  };

  var els = {
    portalView: document.getElementById("portal-view"),
    grid: document.getElementById("channels-grid"),
    tabs: document.getElementById("category-tabs"),
    clock: document.getElementById("clock"),
    digitOsd: document.getElementById("digit-osd"),
    playerView: document.getElementById("player-view"),
    video: document.getElementById("hls-video"),
    playerStatus: document.getElementById("player-status"),
    playerStatusText: document.getElementById("player-status-text"),
    playerOsd: document.getElementById("player-osd"),
    osdNumber: document.getElementById("osd-number"),
    osdName: document.getElementById("osd-name"),
    osdMode: document.getElementById("osd-mode"),
    btnPrev: document.getElementById("btn-prev-ch"),
    btnNext: document.getElementById("btn-next-ch"),
    btnOpenWeb: document.getElementById("btn-open-web"),
    btnBackGrid: document.getElementById("btn-back-grid"),
    btnAddCustom: document.getElementById("btn-add-custom"),
    customModal: document.getElementById("custom-modal"),
    customName: document.getElementById("custom-name"),
    customNumber: document.getElementById("custom-number"),
    customUrl: document.getElementById("custom-url"),
    btnCancelCustom: document.getElementById("btn-cancel-custom"),
    btnSaveCustom: document.getElementById("btn-save-custom")
  };

  function loadCustomChannels() {
    try {
      var raw = localStorage.getItem(CUSTOM_STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveCustomChannels(list) {
    try {
      localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(list));
    } catch (e) {}
  }

  function getAllChannels() {
    var base = Array.isArray(window.STREAM_CHANNELS) ? window.STREAM_CHANNELS : [];
    var custom = loadCustomChannels();
    return base.concat(custom).sort(function (a, b) {
      return (a.number || 999) - (b.number || 999);
    });
  }

  function updateClock() {
    var now = new Date();
    var hh = String(now.getHours()).padStart(2, "0");
    var mm = String(now.getMinutes()).padStart(2, "0");
    els.clock.textContent = hh + ":" + mm;
  }

  function setFocus(el) {
    if (!el) return;
    if (state.focusedEl) {
      state.focusedEl.classList.remove("is-focused");
    }
    state.focusedEl = el;
    el.classList.add("is-focused");
    try {
      el.focus({ preventScroll: false });
    } catch (e) {
      try { el.focus(); } catch (err) {}
    }
    try {
      if (typeof el.scrollIntoView === "function") {
        el.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    } catch (e) {
      try { el.scrollIntoView(false); } catch (err) {}
    }
  }

  function renderGrid() {
    state.channels = getAllChannels();
    var filtered = state.channels.filter(function (ch) {
      if (state.category === "all") return true;
      return ch.category === state.category;
    });

    els.grid.innerHTML = "";
    if (filtered.length === 0) {
      var empty = document.createElement("p");
      empty.style.color = "#94a3b8";
      empty.style.fontSize = "18px";
      empty.textContent = "Aucune chaîne dans cette catégorie. Utilisez « + Flux HLS » pour en ajouter.";
      els.grid.appendChild(empty);
      return;
    }

    filtered.forEach(function (ch) {
      var card = document.createElement("button");
      card.className = "channel-card focusable";
      card.setAttribute("data-channel-id", ch.id);

      var modeClass = ch.mode === "hls" ? "hls" : "web";
      var modeLabel = ch.mode === "hls" ? "HLS" : "WEB";

      card.innerHTML =
        '<div class="channel-card-top">' +
          '<span class="channel-badge" style="background:' + (ch.color || "#334155") + '">' + escapeHtml(ch.badge || ch.name.slice(0, 4)) + '</span>' +
          '<span class="channel-number">' + (ch.number || "") + '</span>' +
        '</div>' +
        '<div class="channel-card-bottom">' +
          '<span class="channel-name">' + escapeHtml(ch.name) + '</span>' +
          '<span class="channel-mode-tag ' + modeClass + '">' + modeLabel + '</span>' +
        '</div>';

      card.addEventListener("click", function () {
        launchChannel(ch);
      });

      els.grid.appendChild(card);
    });

    var firstCard = els.grid.querySelector(".channel-card");
    if (firstCard) {
      setFocus(firstCard);
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function launchChannel(ch) {
    if (!ch) return;
    state.currentChannel = ch;

    // Enregistre la chaîne active pour l'overlay TizenBrew si on bascule sur un site web
    try {
      localStorage.setItem("streamchaines_active_channel", ch.id);
    } catch (e) {}

    if (ch.mode === "hls" && ch.streamUrl) {
      openHlsPlayer(ch);
    } else if (ch.webUrl) {
      openWebChannel(ch);
    }
  }

  function openWebChannel(ch) {
    stopHlsPlayer();
    window.location.href = ch.webUrl;
  }

  function openHlsPlayer(ch) {
    els.portalView.classList.add("hidden");
    els.playerView.classList.remove("hidden");
    els.playerStatus.classList.remove("hidden");
    els.playerStatusText.textContent = "Connexion à " + ch.name + "...";

    els.osdNumber.textContent = ch.number || "";
    els.osdName.textContent = ch.name;
    els.osdMode.textContent = "Lecteur intégré (HLS)";
    els.btnOpenWeb.style.display = ch.webUrl ? "inline-block" : "none";

    showPlayerOsd();
    setFocus(els.btnBackGrid);

    if (state.hlsInstance) {
      state.hlsInstance.destroy();
      state.hlsInstance = null;
    }

    var video = els.video;
    if (window.Hls && window.Hls.isSupported()) {
      var hls = new window.Hls({
        enableWorker: true,
        lowLatencyMode: false,
        maxBufferLength: 30
      });
      state.hlsInstance = hls;
      hls.loadSource(ch.streamUrl);
      hls.attachMedia(video);
      hls.on(window.Hls.Events.MANIFEST_PARSED, function () {
        els.playerStatus.classList.add("hidden");
        video.play().catch(function () {});
      });
      hls.on(window.Hls.Events.ERROR, function (event, data) {
        if (data && data.fatal) {
          els.playerStatus.classList.remove("hidden");
          els.playerStatusText.textContent =
            "Flux HLS indisponible pour " + ch.name + ". Cliquez sur « Site officiel » ou Retour.";
          setFocus(ch.webUrl ? els.btnOpenWeb : els.btnBackGrid);
        }
      });
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = ch.streamUrl;
      video.onloadedmetadata = function () {
        els.playerStatus.classList.add("hidden");
        video.play().catch(function () {});
      };
      video.onerror = function () {
        els.playerStatus.classList.remove("hidden");
        els.playerStatusText.textContent = "Impossible de lire ce flux.";
      };
    } else {
      els.playerStatusText.textContent = "HLS non supporté sur ce navigateur.";
    }
  }

  function stopHlsPlayer() {
    if (state.hlsInstance) {
      state.hlsInstance.destroy();
      state.hlsInstance = null;
    }
    els.video.pause();
    els.video.removeAttribute("src");
    els.video.load();
    els.playerView.classList.add("hidden");
    els.portalView.classList.remove("hidden");
  }

  function closeHlsPlayerToGrid() {
    stopHlsPlayer();
    var target = state.currentChannel
      ? els.grid.querySelector('[data-channel-id="' + state.currentChannel.id + '"]')
      : null;
    setFocus(target || els.grid.querySelector(".channel-card"));
  }

  function showPlayerOsd() {
    els.playerOsd.classList.remove("osd-hidden");
    clearTimeout(state.osdTimer);
    state.osdTimer = setTimeout(function () {
      els.playerOsd.classList.add("osd-hidden");
    }, 5000);
  }

  function zapRelative(delta) {
    if (!state.currentChannel || state.channels.length === 0) return;
    var idx = state.channels.findIndex(function (c) {
      return c.id === state.currentChannel.id;
    });
    if (idx === -1) idx = 0;
    var nextIdx = (idx + delta + state.channels.length) % state.channels.length;
    launchChannel(state.channels[nextIdx]);
  }

  function handleDigitInput(digit) {
    state.digitBuffer += digit;
    els.digitOsd.textContent = state.digitBuffer;
    els.digitOsd.classList.remove("hidden");

    clearTimeout(state.digitTimer);
    state.digitTimer = setTimeout(function () {
      var num = parseInt(state.digitBuffer, 10);
      state.digitBuffer = "";
      els.digitOsd.classList.add("hidden");
      var found = state.channels.find(function (c) {
        return c.number === num;
      });
      if (found) {
        launchChannel(found);
      }
    }, 1100);
  }

  // Navigation spatiale D-pad (flèches)
  function getVisibleFocusables(container) {
    return Array.prototype.slice.call(container.querySelectorAll(".focusable")).filter(function (el) {
      return el.offsetParent !== null && !el.disabled;
    });
  }

  function moveFocusSpatial(direction) {
    var scope = !els.customModal.classList.contains("hidden")
      ? els.customModal
      : !els.playerView.classList.contains("hidden")
      ? els.playerOsd
      : els.portalView;

    var candidates = getVisibleFocusables(scope);
    if (candidates.length === 0) return;

    var current = state.focusedEl && candidates.indexOf(state.focusedEl) !== -1
      ? state.focusedEl
      : document.activeElement;

    if (!current || candidates.indexOf(current) === -1) {
      setFocus(candidates[0]);
      return;
    }

    var rect = current.getBoundingClientRect();
    var cx = rect.left + rect.width / 2;
    var cy = rect.top + rect.height / 2;

    var best = null;
    var bestScore = Infinity;

    candidates.forEach(function (el) {
      if (el === current) return;
      var r = el.getBoundingClientRect();
      var ex = r.left + r.width / 2;
      var ey = r.top + r.height / 2;
      var dx = ex - cx;
      var dy = ey - cy;

      if (direction === "left" && dx >= -8) return;
      if (direction === "right" && dx <= 8) return;
      if (direction === "up" && dy >= -8) return;
      if (direction === "down" && dy <= 8) return;

      var primary = (direction === "left" || direction === "right") ? Math.abs(dx) : Math.abs(dy);
      var secondary = (direction === "left" || direction === "right") ? Math.abs(dy) : Math.abs(dx);
      var score = primary + secondary * 2.2;

      if (score < bestScore) {
        bestScore = score;
        best = el;
      }
    });

    if (best) {
      setFocus(best);
    }
  }

  // Événements UI
  els.tabs.addEventListener("click", function (e) {
    var btn = e.target.closest(".tab-btn");
    if (!btn) return;
    els.tabs.querySelectorAll(".tab-btn").forEach(function (b) {
      b.classList.remove("active");
    });
    btn.classList.add("active");
    state.category = btn.getAttribute("data-category");
    renderGrid();
  });

  els.btnPrev.addEventListener("click", function () { zapRelative(-1); });
  els.btnNext.addEventListener("click", function () { zapRelative(1); });
  els.btnOpenWeb.addEventListener("click", function () {
    if (state.currentChannel && state.currentChannel.webUrl) {
      openWebChannel(state.currentChannel);
    }
  });
  els.btnBackGrid.addEventListener("click", closeHlsPlayerToGrid);

  els.btnAddCustom.addEventListener("click", function () {
    els.customModal.classList.remove("hidden");
    els.customName.focus();
  });
  els.btnCancelCustom.addEventListener("click", function () {
    els.customModal.classList.add("hidden");
    setFocus(els.btnAddCustom);
  });
  els.btnSaveCustom.addEventListener("click", function () {
    var name = els.customName.value.trim();
    var url = els.customUrl.value.trim();
    var num = parseInt(els.customNumber.value, 10) || 99;
    if (!name || !url) return;

    var list = loadCustomChannels();
    list.push({
      id: "custom_" + Date.now(),
      number: num,
      name: name,
      category: "custom",
      mode: "hls",
      streamUrl: url,
      webUrl: "",
      color: "#0ea5e9",
      badge: name.slice(0, 4).toUpperCase()
    });
    saveCustomChannels(list);
    els.customName.value = "";
    els.customNumber.value = "";
    els.customUrl.value = "";
    els.customModal.classList.add("hidden");
    renderGrid();
  });

  // Clavier / Télécommande Samsung (capture sur window pour fiabilité maximale sur Tizen)
  function handleKeyDown(e) {
    var activeTag = document.activeElement ? document.activeElement.tagName : "";
    var isTyping = activeTag === "INPUT" || activeTag === "TEXTAREA";
    var code = e.keyCode || e.which;
    var key = e.key || "";

    // Touche Retour Tizen (10009) ou Escape
    if (code === 10009 || key === "Escape" || key === "GoBack" || key === "XF86Back") {
      if (!els.customModal.classList.contains("hidden")) {
        e.preventDefault();
        els.customModal.classList.add("hidden");
        setFocus(els.btnAddCustom);
        return;
      }
      if (!els.playerView.classList.contains("hidden")) {
        e.preventDefault();
        closeHlsPlayerToGrid();
        return;
      }
      // Sur la grille : laisse loader.js gérer la sortie propre de l'app Tizen
      return;
    }

    if (isTyping) return;

    // Touches numériques 0-9 pour zapping direct
    if (key >= "0" && key <= "9") {
      e.preventDefault();
      handleDigitInput(key);
      return;
    }

    if (!els.playerView.classList.contains("hidden")) {
      showPlayerOsd();
    }

    if (code === 37 || key === "ArrowLeft" || key === "Left") {
      e.preventDefault();
      moveFocusSpatial("left");
    } else if (code === 38 || key === "ArrowUp" || key === "Up") {
      e.preventDefault();
      moveFocusSpatial("up");
    } else if (code === 39 || key === "ArrowRight" || key === "Right") {
      e.preventDefault();
      moveFocusSpatial("right");
    } else if (code === 40 || key === "ArrowDown" || key === "Down") {
      e.preventDefault();
      moveFocusSpatial("down");
    } else if (code === 13 || key === "Enter") {
      if (state.focusedEl) {
        e.preventDefault();
        state.focusedEl.click();
      }
    } else if (code === 427) {
      if (!els.playerView.classList.contains("hidden")) {
        e.preventDefault();
        zapRelative(1);
      }
    } else if (code === 428) {
      if (!els.playerView.classList.contains("hidden")) {
        e.preventDefault();
        zapRelative(-1);
      }
    }
  }

  window.addEventListener("keydown", handleKeyDown, true);

  // Lancement direct via paramètre ?ch=tf1 si appelé depuis l'overlay
  function checkQueryLaunch() {
    var params = new URLSearchParams(window.location.search);
    var chId = params.get("ch");
    if (!chId) return;
    var found = state.channels.find(function (c) { return c.id === chId; });
    if (found && found.mode === "hls") {
      launchChannel(found);
    }
  }

  try { window.focus(); } catch (e) {}
  updateClock();
  setInterval(updateClock, 30000);
  renderGrid();
  checkQueryLaunch();
})();
