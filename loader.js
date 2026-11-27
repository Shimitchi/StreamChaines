(function () {
  "use strict";

  // IMPORTANT : Remplacez par l'URL exacte de votre GitHub Pages (identique à websiteURL dans package.json)
  var PORTAL_URL = "https://Shimitchi.github.io/StreamChaines/";

  // Raccourcis de zapping rapide (alignés avec channels.js)
  var QUICK_CHANNELS = [
    { id: "tf1", num: 1, name: "TF1", url: "https://www.tf1.fr/tf1/direct", match: "tf1.fr/tf1" },
    { id: "france2", num: 2, name: "France 2", url: "https://www.france.tv/france-2/direct.html", match: "france-2" },
    { id: "france3", num: 3, name: "France 3", url: "https://www.france.tv/france-3/direct.html", match: "france-3" },
    { id: "france4", num: 4, name: "France 4", url: "https://www.france.tv/france-4/direct.html", match: "france-4" },
    { id: "france5", num: 5, name: "France 5", url: "https://www.france.tv/france-5/direct.html", match: "france-5" },
    { id: "m6", num: 6, name: "M6", url: "https://www.m6.fr/m6/direct", match: "m6.fr/m6" },
    { id: "arte", num: 7, name: "Arte", url: PORTAL_URL + "?ch=arte", match: "arte.tv" },
    { id: "lcp", num: 8, name: "LCP", url: PORTAL_URL + "?ch=lcp", match: "lcp.fr" },
    { id: "w9", num: 9, name: "W9", url: "https://www.m6.fr/w9/direct", match: "m6.fr/w9" },
    { id: "tmc", num: 10, name: "TMC", url: "https://www.tf1.fr/tmc/direct", match: "tf1.fr/tmc" },
    { id: "tfx", num: 11, name: "TFX", url: "https://www.tf1.fr/tfx/direct", match: "tf1.fr/tfx" },
    { id: "gulli", num: 12, name: "Gulli", url: "https://www.m6.fr/gulli/direct", match: "m6.fr/gulli" },
    { id: "bfmtv", num: 13, name: "BFM TV", url: PORTAL_URL + "?ch=bfmtv", match: "bfmtv.com" },
    { id: "cnews", num: 14, name: "CNews", url: "https://www.cnews.fr/le-direct", match: "cnews.fr" },
    { id: "lci", num: 15, name: "LCI", url: "https://www.tf1info.fr/direct/", match: "tf1info.fr" },
    { id: "franceinfo", num: 16, name: "franceinfo", url: PORTAL_URL + "?ch=franceinfo", match: "francetvinfo.fr" },
    { id: "tf1sf", num: 20, name: "TF1 Séries Films", url: "https://www.tf1.fr/tf1-series-films/direct", match: "tf1-series-films" },
    { id: "lequipe", num: 21, name: "L'Équipe", url: "https://www.lequipe.fr/tv/", match: "lequipe.fr" },
    { id: "6ter", num: 22, name: "6ter", url: "https://www.m6.fr/6ter/direct", match: "m6.fr/6ter" },
    { id: "rmcstory", num: 23, name: "RMC Story", url: "https://www.rmcbfmplay.com/chaine/rmc-story", match: "rmc-story" },
    { id: "rmcdecouverte", num: 24, name: "RMC Découverte", url: "https://www.rmcbfmplay.com/chaine/rmc-decouverte", match: "rmc-decouverte" }
  ];

  // Exclut les domaines de connexion/SSO pour ne pas perturber les formulaires d'auth
  var host = (window.location.hostname || "").toLowerCase();
  var isAuthDomain = /^(login|auth|accounts|oauth|signin|sso|id)\./i.test(host) ||
    host.indexOf("login.microsoftonline.com") !== -1 ||
    host.indexOf("accounts.google.com") !== -1;

  function isPortalPage() {
    if (window.location.href.indexOf(PORTAL_URL) === 0) return true;
    return !!document.getElementById("portal-view");
  }

  function exitTizenApp() {
    try {
      if (window.tizen && window.tizen.application) {
        window.tizen.application.getCurrentApplication().exit();
      }
    } catch (e) {}
  }

  function registerTizenKeys() {
    try {
      if (window.tizen && window.tizen.tvinputdevice) {
        var keysToRegister = ["Return", "ColorF0Red", "ColorF1Green", "ChannelUp", "ChannelDown"];
        keysToRegister.forEach(function (k) {
          try {
            window.tizen.tvinputdevice.registerKey(k);
          } catch (err) {}
        });
      }
    } catch (e) {}
  }

  registerTizenKeys();

  function isTypingTarget(el) {
    if (!el) return false;
    var tag = el.tagName;
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
  }

  // Curseur virtuel GPU-accéléré (translate3d + veille rAF) pour interagir avec les players web tiers
  var cursorState = {
    enabled: false,
    x: 960,
    y: 540,
    vx: 0,
    vy: 0,
    rafId: null,
    el: null
  };

  function ensureCursorEl() {
    if (cursorState.el) return cursorState.el;
    var el = document.createElement("div");
    el.id = "sc-virtual-cursor";
    el.style.cssText =
      "position:fixed;top:0;left:0;width:24px;height:24px;border-radius:50%;" +
      "background:rgba(56,189,248,0.9);border:3px solid #ffffff;" +
      "box-shadow:0 2px 10px rgba(0,0,0,0.6);pointer-events:none;z-index:2147483647;" +
      "will-change:transform;display:none;";
    document.body.appendChild(el);
    cursorState.el = el;
    return el;
  }

  function renderCursorFrame() {
    if (!cursorState.enabled || (cursorState.vx === 0 && cursorState.vy === 0)) {
      cursorState.rafId = null;
      return;
    }
    var maxW = window.innerWidth - 12;
    var maxH = window.innerHeight - 12;
    cursorState.x = Math.max(0, Math.min(maxW, cursorState.x + cursorState.vx));
    cursorState.y = Math.max(0, Math.min(maxH, cursorState.y + cursorState.vy));
    if (cursorState.el) {
      cursorState.el.style.transform =
        "translate3d(" + cursorState.x + "px," + cursorState.y + "px,0)";
    }
    cursorState.rafId = window.requestAnimationFrame(renderCursorFrame);
  }

  function toggleVirtualCursor(forceState) {
    var el = ensureCursorEl();
    cursorState.enabled = typeof forceState === "boolean" ? forceState : !cursorState.enabled;
    el.style.display = cursorState.enabled ? "block" : "none";
    el.style.transform = "translate3d(" + cursorState.x + "px," + cursorState.y + "px,0)";
    if (!cursorState.enabled) {
      cursorState.vx = 0;
      cursorState.vy = 0;
    }
  }

  function clickAtCursor() {
    if (!cursorState.enabled) return;
    var target = document.elementFromPoint(cursorState.x, cursorState.y);
    if (target) {
      target.click();
      if (typeof target.focus === "function") target.focus();
    }
  }

  // Overlay de zapping sur les sites tiers (TF1, France.tv, M6, etc.)
  var overlayEl = null;
  var overlayVisible = false;

  function buildOverlay() {
    if (overlayEl) return overlayEl;

    var bar = document.createElement("div");
    bar.id = "sc-zapping-overlay";
    bar.style.cssText =
      "position:fixed;left:24px;right:24px;bottom:24px;z-index:2147483646;" +
      "background:rgba(11,14,20,0.95);border:2px solid #38bdf8;border-radius:16px;" +
      "padding:16px 20px;color:#f1f5f9;font-family:sans-serif;display:none;" +
      "box-shadow:0 12px 36px rgba(0,0,0,0.75);";

    var header = document.createElement("div");
    header.style.cssText =
      "display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;gap:12px;";

    var title = document.createElement("div");
    title.innerHTML =
      "<strong style='font-size:18px;color:#38bdf8;'>StreamChaines</strong> " +
      "<span style='font-size:13px;color:#94a3b8;margin-left:8px;'>Touche Rouge : Curseur · Retour : Fermer menu</span>";

    var actions = document.createElement("div");
    actions.style.cssText = "display:flex;gap:10px;";

    var btnPortal = createOverlayBtn("⊞ Grille TNT", "#0284c7", function () {
      window.location.href = PORTAL_URL;
    });
    var btnFullscreen = createOverlayBtn("⛶ Plein écran", "#0f766e", function () {
      setOverlayVisible(false);
      triggerVideoFullscreen(true);
    });
    var btnCursor = createOverlayBtn("⌖ Curseur", "#334155", function () {
      toggleVirtualCursor();
    });
    var btnExit = createOverlayBtn("✕ Quitter", "#991b1b", function () {
      exitTizenApp();
    });

    actions.appendChild(btnPortal);
    actions.appendChild(btnFullscreen);
    actions.appendChild(btnCursor);
    actions.appendChild(btnExit);
    header.appendChild(title);
    header.appendChild(actions);

    var row = document.createElement("div");
    row.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;";

    QUICK_CHANNELS.forEach(function (ch) {
      var b = createOverlayBtn(ch.num + ". " + ch.name, "#1e293b", function () {
        window.location.href = ch.url;
      });
      row.appendChild(b);
    });

    bar.appendChild(header);
    bar.appendChild(row);
    document.body.appendChild(bar);
    overlayEl = bar;
    return bar;
  }

  function createOverlayBtn(label, bg, onClick) {
    var btn = document.createElement("button");
    btn.textContent = label;
    btn.style.cssText =
      "background:" + bg + ";color:#ffffff;border:2px solid #475569;border-radius:8px;" +
      "padding:8px 14px;font-size:15px;font-weight:600;cursor:pointer;outline:none;";
    btn.addEventListener("focus", function () {
      btn.style.borderColor = "#38bdf8";
      btn.style.transform = "scale(1.04)";
    });
    btn.addEventListener("blur", function () {
      btn.style.borderColor = "#475569";
      btn.style.transform = "none";
    });
    btn.addEventListener("click", onClick);
    return btn;
  }

  function setOverlayVisible(show) {
    var bar = buildOverlay();
    overlayVisible = show;
    bar.style.display = show ? "block" : "none";
    if (show) {
      var firstBtn = bar.querySelector("button");
      if (firstBtn) firstBtn.focus();
    }
  }

  // Zapping direct P+/P- et saisie numérique 0-9 sur les sites tiers
  var digitState = { buffer: "", timer: null, osdEl: null };

  function showToast(text, durationMs) {
    if (!document.body) return;
    var existing = document.getElementById("sc-toast");
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
    var toast = document.createElement("div");
    toast.id = "sc-toast";
    toast.textContent = text;
    toast.style.cssText =
      "position:fixed;top:20px;right:24px;z-index:2147483645;" +
      "background:rgba(11,14,20,0.92);color:#f1f5f9;border:1px solid #38bdf8;" +
      "padding:10px 16px;border-radius:10px;font-family:sans-serif;font-size:15px;" +
      "pointer-events:none;transition:opacity 0.35s ease;";
    document.body.appendChild(toast);
    setTimeout(function () {
      toast.style.opacity = "0";
      setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 380);
    }, durationMs || 3500);
  }

  function getCurrentChannelIndex() {
    var href = window.location.href.toLowerCase();
    for (var i = 0; i < QUICK_CHANNELS.length; i++) {
      if (href.indexOf(QUICK_CHANNELS[i].match) !== -1) return i;
    }
    return -1;
  }

  function zapRelativeChannel(delta) {
    var idx = getCurrentChannelIndex();
    var nextIdx = idx === -1
      ? 0
      : (idx + delta + QUICK_CHANNELS.length) % QUICK_CHANNELS.length;
    var target = QUICK_CHANNELS[nextIdx];
    showToast("Zapping → " + target.num + ". " + target.name, 2000);
    window.location.href = target.url;
  }

  function handleThirdPartyDigit(digit) {
    if (!document.body) return;
    if (!digitState.osdEl) {
      var el = document.createElement("div");
      el.id = "sc-digit-osd";
      el.style.cssText =
        "position:fixed;top:24px;right:28px;z-index:2147483647;" +
        "background:rgba(11,14,20,0.94);border:2px solid #38bdf8;color:#ffffff;" +
        "font-family:sans-serif;font-size:36px;font-weight:800;" +
        "padding:10px 22px;border-radius:12px;pointer-events:none;";
      document.body.appendChild(el);
      digitState.osdEl = el;
    }
    digitState.buffer += digit;
    digitState.osdEl.textContent = digitState.buffer;
    digitState.osdEl.style.display = "block";

    clearTimeout(digitState.timer);
    digitState.timer = setTimeout(function () {
      var num = parseInt(digitState.buffer, 10);
      digitState.buffer = "";
      digitState.osdEl.style.display = "none";
      var found = null;
      for (var i = 0; i < QUICK_CHANNELS.length; i++) {
        if (QUICK_CHANNELS[i].num === num) {
          found = QUICK_CHANNELS[i];
          break;
        }
      }
      if (found) {
        showToast("Zapping → " + found.num + ". " + found.name, 2000);
        window.location.href = found.url;
      } else {
        showToast("Chaîne " + num + " non configurée", 2000);
      }
    }, 1100);
  }

  // Auto-play & plein écran ciblé sur la vidéo principale des lecteurs web
  function findMainVideo() {
    var videos = document.querySelectorAll("video");
    var best = null;
    var bestArea = 0;
    for (var i = 0; i < videos.length; i++) {
      var v = videos[i];
      var rect = v.getBoundingClientRect();
      var area = rect.width * rect.height;
      if (area > bestArea) {
        bestArea = area;
        best = v;
      }
    }
    return best;
  }

  function triggerVideoFullscreen(fromUserGesture) {
    var video = findMainVideo();
    if (!video) {
      if (fromUserGesture) showToast("Lecteur vidéo introuvable", 2000);
      return false;
    }
    if (video.paused) {
      video.play().catch(function () {});
    }
    if (document.fullscreenElement || document.webkitFullscreenElement) return true;

    var target = video;
    var req = target.requestFullscreen || target.webkitRequestFullscreen;
    if (typeof req === "function") {
      try {
        var res = req.call(target);
        if (res && typeof res.catch === "function") {
          res.catch(function () {
            if (fromUserGesture) applyCssVideoStage(video);
          });
        }
        return true;
      } catch (e) {
        if (fromUserGesture) applyCssVideoStage(video);
      }
    } else if (fromUserGesture) {
      applyCssVideoStage(video);
    }
    return false;
  }

  function applyCssVideoStage(video) {
    if (!video) return;
    video.style.position = "fixed";
    video.style.inset = "0";
    video.style.width = "100vw";
    video.style.height = "100vh";
    video.style.zIndex = "2147483640";
    video.style.background = "#000000";
    video.style.objectFit = "contain";
  }

  function startAutoVideoHelper() {
    var attempts = 0;
    var timer = setInterval(function () {
      attempts++;
      var video = findMainVideo();
      if (video && (video.readyState >= 1 || video.videoWidth > 0)) {
        if (video.paused) {
          video.play().catch(function () {});
        }
        triggerVideoFullscreen(false);
        clearInterval(timer);
        return;
      }
      if (attempts >= 15) {
        clearInterval(timer);
      }
    }, 1000);
  }

  function initDomFeatures() {
    if (isAuthDomain || isPortalPage()) return;
    showToast("StreamChaines · Retour: Zapper · Vert: Plein écran · Rouge: Curseur", 4000);
    startAutoVideoHelper();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initDomFeatures);
  } else {
    initDomFeatures();
  }

  // Gestion globale des touches télécommande
  window.addEventListener("keydown", function (e) {
    if (isTypingTarget(document.activeElement)) return;

    var portal = isPortalPage();

    // Touche Retour Tizen (10009)
    if (e.keyCode === 10009) {
      if (portal) {
        var playerView = document.getElementById("player-view");
        var customModal = document.getElementById("custom-modal");
        var playerClosed = !playerView || playerView.classList.contains("hidden");
        var modalClosed = !customModal || customModal.classList.contains("hidden");
        if (playerClosed && modalClosed) {
          e.preventDefault();
          exitTizenApp();
        }
        return;
      }

      if (!isAuthDomain) {
        e.preventDefault();
        e.stopPropagation();
        setOverlayVisible(!overlayVisible);
      }
      return;
    }

    if (portal || isAuthDomain) return;

    // Touches numériques 0-9 : zapping direct depuis les sites tiers
    if (e.key >= "0" && e.key <= "9") {
      e.preventDefault();
      handleThirdPartyDigit(e.key);
      return;
    }

    // Channel Up (427) / Channel Down (428) : zapping direct P+ / P-
    if (e.keyCode === 427) {
      e.preventDefault();
      zapRelativeChannel(1);
      return;
    }
    if (e.keyCode === 428) {
      e.preventDefault();
      zapRelativeChannel(-1);
      return;
    }

    // Touche Verte (404) ou touche 'F' : force le plein écran sur la vidéo
    if (e.keyCode === 404 || e.key === "f" || e.key === "F") {
      e.preventDefault();
      triggerVideoFullscreen(true);
      return;
    }

    // Touche Rouge (403) ou touche 'C' : bascule le curseur virtuel sur les sites tiers
    if (e.keyCode === 403 || e.key === "c" || e.key === "C") {
      e.preventDefault();
      toggleVirtualCursor();
      return;
    }

    // Déplacement du curseur virtuel s'il est actif (et que l'overlay est fermé)
    if (cursorState.enabled && !overlayVisible) {
      var speed = 14;
      if (e.keyCode === 37) { e.preventDefault(); cursorState.vx = -speed; }
      else if (e.keyCode === 39) { e.preventDefault(); cursorState.vx = speed; }
      else if (e.keyCode === 38) { e.preventDefault(); cursorState.vy = -speed; }
      else if (e.keyCode === 40) { e.preventDefault(); cursorState.vy = speed; }
      else if (e.keyCode === 13) { e.preventDefault(); clickAtCursor(); return; }

      if ((cursorState.vx !== 0 || cursorState.vy !== 0) && !cursorState.rafId) {
        cursorState.rafId = window.requestAnimationFrame(renderCursorFrame);
      }
    }
  }, true);

  window.addEventListener("keyup", function (e) {
    if (!cursorState.enabled) return;
    if (e.keyCode === 37 || e.keyCode === 39) cursorState.vx = 0;
    if (e.keyCode === 38 || e.keyCode === 40) cursorState.vy = 0;
  }, true);
})();
