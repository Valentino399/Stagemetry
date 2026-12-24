/* ==========================================================
   STAGEMETRY v5.82 — MusicPlayer (Música del Menú en MP3)
   - Reproducción 100% offline con archivos locales en assets/audio/music/.
   - Fade-in suave al entrar al menú y fade-out al largar en pista.
   - Desbloqueo automático tras el primer toque/clic (Chrome/iOS/Android).
   - Persistencia de volumen y estado en localStorage.
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var STORAGE_KEY = "cmr_music_prefs_v1";
  var PLAYLIST = (window.CMR.MusicCredits && window.CMR.MusicCredits.tracks && window.CMR.MusicCredits.tracks.length)
    ? window.CMR.MusicCredits.tracks.map(function (t) {
        return { src: t.src, title: t.title, artist: t.artist, sourceUrl: t.sourceUrl || "" };
      })
    : [
        { src: "assets/audio/music/458_italia.mp3",    title: "458 ITALIA",    artist: "DXCD77" },
        { src: "assets/audio/music/back_to_house.mp3", title: "BACK TO HOUSE", artist: "SLXMY, DXCD77" },
        { src: "assets/audio/music/space_attack.mp3",  title: "SPACE ATTACK",  artist: "Trickert" },
        { src: "assets/audio/music/underground.mp3",   title: "UNDERGROUND",   artist: "Trickert" }
      ];

  var prefs = { volume: 0.45, enabled: true };
  try {
    var raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      var parsed = JSON.parse(raw);
      if (typeof parsed.volume === "number") prefs.volume = Math.max(0, Math.min(1, parsed.volume));
      if (typeof parsed.enabled === "boolean") prefs.enabled = parsed.enabled;
    }
  } catch (e) {}

  function savePrefs() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs)); } catch (e) {}
  }

  var audio = null;
  var trackIdx = PLAYLIST.length > 1 ? Math.floor(Math.random() * PLAYLIST.length) : 0;
  var menuActive = false;
  var unlocked = false;
  var hasUserGesture = false;
  var fadeTimer = null;
  var npEl = null;
  var npTimer = null;
  var lastAnnouncedSrc = "";

  function showNowPlaying(force) {
    if (!prefs.enabled || document.hidden || !PLAYLIST.length) return;
    var item = PLAYLIST[trackIdx];
    if (!item) return;
    if (!force && lastAnnouncedSrc === item.src) return;
    lastAnnouncedSrc = item.src;
    if (!npEl) {
      npEl = document.createElement("div");
      npEl.id = "sm-now-playing";
      npEl.className = "sm-now-playing";
      npEl.innerHTML = '<div class="sm-np-eq" aria-hidden="true"><i></i><i></i><i></i></div>' +
        '<div class="sm-np-text"><small>NOW PLAYING</small><strong id="sm-np-title"></strong><span id="sm-np-artist"></span></div>';
      document.body.appendChild(npEl);
    }
    var tEl = npEl.querySelector("#sm-np-title");
    var aEl = npEl.querySelector("#sm-np-artist");
    if (tEl) tEl.textContent = item.title || "";
    if (aEl) aEl.textContent = item.artist || "";
    npEl.classList.remove("show");
    void npEl.offsetWidth;
    npEl.classList.add("show");
    clearTimeout(npTimer);
    npTimer = setTimeout(function () {
      if (npEl) npEl.classList.remove("show");
    }, 4200);
  }

  function ensureAudio() {
    if (audio) return audio;
    audio = new Audio();
    audio.preload = "none";
    audio.loop = false;
    audio.volume = 0;
    audio.addEventListener("ended", function () {
      if (!menuActive || !prefs.enabled) return;
      nextTrack(true);
    });
    audio.addEventListener("error", function () {
      // Si un archivo falla, saltar al siguiente sin trabar el juego
      if (PLAYLIST.length > 1) {
        trackIdx = (trackIdx + 1) % PLAYLIST.length;
      }
    });
    return audio;
  }

  function clearFade() {
    if (fadeTimer) {
      clearInterval(fadeTimer);
      fadeTimer = null;
    }
  }

  function fadeTo(targetVol, durationMs, onDone) {
    var a = ensureAudio();
    clearFade();
    var startVol = a.volume;
    var diff = targetVol - startVol;
    if (Math.abs(diff) < 0.005 || durationMs <= 0) {
      a.volume = Math.max(0, Math.min(1, targetVol));
      if (onDone) onDone();
      return;
    }
    var steps = Math.max(4, Math.round(durationMs / 35));
    var step = 0;
    fadeTimer = setInterval(function () {
      step++;
      var k = step / steps;
      a.volume = Math.max(0, Math.min(1, startVol + diff * k));
      if (step >= steps) {
        clearFade();
        a.volume = Math.max(0, Math.min(1, targetVol));
        if (onDone) onDone();
      }
    }, 35);
  }

  function loadAndPlay(idx) {
    if (!PLAYLIST.length) return;
    trackIdx = ((idx % PLAYLIST.length) + PLAYLIST.length) % PLAYLIST.length;
    if (!hasUserGesture) return;
    var a = ensureAudio();
    var item = PLAYLIST[trackIdx];
    if (!a.getAttribute("data-src") || a.getAttribute("data-src") !== item.src) {
      a.src = item.src;
      a.setAttribute("data-src", item.src);
    }
    if (!menuActive || !prefs.enabled || document.hidden) return;
    a.volume = 0;
    var p = a.play();
    if (p && typeof p.then === "function") {
      p.then(function () {
        unlocked = true;
        if (menuActive && prefs.enabled) {
          fadeTo(prefs.volume, 650);
          showNowPlaying(true);
        } else { a.pause(); a.volume = 0; }
      }).catch(function () {
        // Bloqueado hasta el primer gesto del usuario
      });
    } else {
      unlocked = true;
      fadeTo(prefs.volume, 650);
      showNowPlaying(true);
    }
  }

  function setMenuActive(active) {
    menuActive = !!active;
    if (menuActive) {
      if (!prefs.enabled || document.hidden || !hasUserGesture) return;
      var a = ensureAudio();
      if (!a.getAttribute("data-src")) {
        loadAndPlay(trackIdx);
      } else if (a.paused) {
        var p = a.play();
        if (p && p.then) {
          p.then(function () {
            unlocked = true;
            if (menuActive && prefs.enabled) {
              fadeTo(prefs.volume, 600);
              showNowPlaying(false);
            }
          }).catch(function () {});
        }
      } else {
        fadeTo(prefs.volume, 450);
      }
    } else {
      if (!audio) return;
      if (npEl) npEl.classList.remove("show");
      fadeTo(0, 680, function () {
        if (!menuActive && audio) audio.pause();
      });
    }
  }

  function nextTrack(auto) {
    if (!PLAYLIST.length) return;
    if (!auto) hasUserGesture = true;
    if (!auto && audio) audio.pause();
    loadAndPlay((trackIdx + 1) % PLAYLIST.length);
  }

  function setVolume(v) {
    prefs.volume = Math.max(0, Math.min(1, Number(v) || 0));
    savePrefs();
    if (audio && menuActive && prefs.enabled && !audio.paused) {
      clearFade();
      audio.volume = prefs.volume;
    }
  }

  function getVolume() { return prefs.volume; }

  function isEnabled() { return prefs.enabled; }

  function toggleEnabled() {
    prefs.enabled = !prefs.enabled;
    savePrefs();
    if (prefs.enabled) {
      hasUserGesture = true;
      if (menuActive) setMenuActive(true);
    } else if (audio) {
      fadeTo(0, 300, function () {
        if (!prefs.enabled && audio) audio.pause();
      });
    }
    return prefs.enabled;
  }

  function getCurrentTrackLabel() {
    var item = PLAYLIST[trackIdx];
    return item ? (item.artist + " — " + item.title) : "Sin pistas";
  }

  var GESTURE_EVENTS = ["pointerdown", "touchstart", "keydown", "click"];
  function onFirstGesture() {
    hasUserGesture = true;
    if (unlocked) {
      GESTURE_EVENTS.forEach(function (ev) { window.removeEventListener(ev, onFirstGesture); });
      return;
    }
    if (menuActive && prefs.enabled && !document.hidden) {
      setMenuActive(true);
    }
  }
  GESTURE_EVENTS.forEach(function (ev) {
    window.addEventListener(ev, onFirstGesture, { passive: true });
  });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      if (audio && !audio.paused) audio.pause();
    } else if (menuActive && prefs.enabled && unlocked) {
      setMenuActive(true);
    }
  });

  window.CMR.MusicPlayer = {
    setMenuActive: setMenuActive,
    nextTrack: nextTrack,
    setVolume: setVolume,
    getVolume: getVolume,
    isEnabled: isEnabled,
    toggleEnabled: toggleEnabled,
    getCurrentTrackLabel: getCurrentTrackLabel,
    getCurrentTrack: function () { return PLAYLIST[trackIdx] ? Object.assign({}, PLAYLIST[trackIdx]) : null; },
    showNowPlaying: showNowPlaying,
    playlist: PLAYLIST
  };
})();
