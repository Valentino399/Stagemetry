/* ==========================================================
   STAGEMETRY v4.16 — Copiloto Auténtico Estilo COLIN MCRAE RALLY 2005
   - Dos perfiles reales estilo CMR 2005 seleccionables en 1 clic:
       1) `cmr_es` (CMR 2005 ESPAÑOL): notas secas, urgentes y cortas
          ("Sesenta, derecha cuatro, no cortes, para izquierda tres se cierra").
       2) `cmr_uk` (CMR 2005 UK — NICKY GRIST): notas británicas míticas
          ("Sixty, four right, don't cut, into three left tightens, over crest!").
   - Priorización estricta de voces masculinas Neuronales/Naturales y
     corrección del bug de corte en Chrome/Edge (referencia `activeUtt` + defer).
   - Intercomunicador Stilo/Peltor con clic PTT + ducking fuerte de motor (-44%).
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var STORAGE_VOICE_KEY  = "chrono_rally_codriver_voice_v2";
  var STORAGE_TIMING_KEY = "chrono_rally_codriver_timing_v1";
  var STORAGE_STYLE_KEY  = "chrono_rally_codriver_style_v1";

  var voiceEnabled = true;
  var coDriverStyle = "cmr_es"; // "cmr_es" | "cmr_uk"
  var availableVoices = [];
  var selectedVoiceIdx = 0;
  var selectedVoice = null;
  var callTiming = "normal"; // "early" | "normal" | "late"

  var activeNotes = [];
  var totalLength = 2200;
  var ribbonEl = null;
  var currentNoteIdx = -1;
  var lastSpokenTime = 0;
  var impactCallCooldown = 0;
  var isSpeakingNow = false;
  var duckFailsafeTimer = null;
  var speakDeferTimer = null;
  var activeUtterance = null; // Evita garbage collection prematuro en Chrome!
  var currentCarSpeedKmh = 80;

  try {
    var savedTiming = localStorage.getItem(STORAGE_TIMING_KEY);
    if (savedTiming === "early" || savedTiming === "normal" || savedTiming === "late") callTiming = savedTiming;
    var savedStyle = localStorage.getItem(STORAGE_STYLE_KEY);
    if (savedStyle === "cmr_es" || savedStyle === "cmr_uk") coDriverStyle = savedStyle;
  } catch (e) {}

  var SEV_COLORS = {
    "-1": "#ea580c",
    0: "#2d8cff",
    1: "#c81e1e",
    2: "#e84a18",
    3: "#f59e0b",
    4: "#facc15",
    5: "#a3e635",
    6: "#22c55e"
  };

  function scoreVoiceForStyle(v, style) {
    var lang = String(v.lang || "").toLowerCase();
    var name = String(v.name || "").toLowerCase();
    var isUK = (style === "cmr_uk");

    if (isUK) {
      if (lang.indexOf("en") !== 0) return -1;
    } else {
      if (lang.indexOf("es") !== 0) return -1;
    }

    var score = 10;
    if (name.indexOf("natural") >= 0 || name.indexOf("neural") >= 0) score += 130;
    if (name.indexOf("google") >= 0) score += 105;
    if (name.indexOf("online") >= 0) score += 45;

    if (isUK) {
      // Prioridad absoluta: Reino Unido / Escocia / Gales Masculino (estilo Nicky Grist CMR 2005!)
      if (lang.indexOf("en-gb") === 0) score += 65;
      else if (lang.indexOf("en-ie") === 0 || lang.indexOf("en-au") === 0) score += 30;

      var ukMales = ["ryan", "george", "thomas", "arthur", "daniel", "oliver", "alfie", "male", "david", "guy", "andrew", "brian", "christopher"];
      var ukFemales = ["libby", "sonia", "maisie", "susan", "hazel", "zira", "jenny", "aria", "female", "kate", "serena"];
      for (var i = 0; i < ukMales.length; i++) if (name.indexOf(ukMales[i]) >= 0) { score += 75; break; }
      for (var j = 0; j < ukFemales.length; j++) if (name.indexOf(ukFemales[j]) >= 0) { score -= 55; break; }
    } else {
      // Prioridad absoluta: Español Masculino seco y firme (estilo CMR 2005!)
      if (lang.indexOf("es-es") === 0) score += 38;
      else if (lang.indexOf("es-ar") === 0) score += 36;
      else if (lang.indexOf("es-mx") === 0 || lang.indexOf("es-419") === 0) score += 22;

      var esMales = ["alvaro", "álvaro", "tomas", "tomás", "jorge", "pablo", "diego", "raul", "raúl", "dario", "darío", "alonso", "arnau", "saul", "saúl", "emilio", "gonzalo", "male"];
      var esFemales = ["helena", "sabina", "laura", "elvira", "elena", "dalia", "paloma", "female", "monica", "paulina"];
      for (var m = 0; m < esMales.length; m++) if (name.indexOf(esMales[m]) >= 0) { score += 80; break; }
      for (var f = 0; f < esFemales.length; f++) if (name.indexOf(esFemales[f]) >= 0) { score -= 60; break; }
    }
    if (name.indexOf("espeak") >= 0) score -= 60;
    return score;
  }

  function refreshVoices(keepSaved) {
    if (!window.speechSynthesis) return null;
    var raw = window.speechSynthesis.getVoices() || [];
    if (!raw.length) return null;

    var scored = [];
    for (var i = 0; i < raw.length; i++) {
      var sc = scoreVoiceForStyle(raw[i], coDriverStyle);
      if (sc >= 0) scored.push({ voice: raw[i], score: sc });
    }
    scored.sort(function (a, b) { return b.score - a.score; });

    availableVoices = scored.map(function (it) { return it.voice; });
    if (!availableVoices.length) {
      selectedVoice = null;
      return null;
    }

    selectedVoiceIdx = 0;
    if (keepSaved !== false) {
      var savedName = null;
      try { savedName = localStorage.getItem(STORAGE_VOICE_KEY + "_" + coDriverStyle); } catch (e) {}
      if (savedName) {
        for (var j = 0; j < availableVoices.length; j++) {
          if (availableVoices[j].name === savedName) { selectedVoiceIdx = j; break; }
        }
      }
    }
    selectedVoice = availableVoices[selectedVoiceIdx];
    return selectedVoice;
  }

  if (window.speechSynthesis) {
    refreshVoices(true);
    window.speechSynthesis.onvoiceschanged = function () { refreshVoices(true); };
  }

  function getSelectedVoiceLabel() {
    if (!selectedVoice) refreshVoices(true);
    if (!selectedVoice) return (coDriverStyle === "cmr_uk") ? "UK DEFAULT" : "SISTEMA (ES)";
    var nm = String(selectedVoice.name || "")
      .replace("Microsoft ", "")
      .replace("Online (Natural) - ", "★ ")
      .replace("Online (Natural)", "★")
      .replace("English (United Kingdom)", "UK")
      .replace("Spanish ", "")
      .replace("Español ", "")
      .trim();
    return nm.length > 26 ? (nm.slice(0, 25) + "…") : nm;
  }

  function cycleStyle() {
    coDriverStyle = (coDriverStyle === "cmr_es") ? "cmr_uk" : "cmr_es";
    try { localStorage.setItem(STORAGE_STYLE_KEY, coDriverStyle); } catch (e) {}
    refreshVoices(true);
    testVoiceSample();
    return coDriverStyle;
  }

  function cycleVoice() {
    refreshVoices(true);
    if (availableVoices.length > 1) {
      selectedVoiceIdx = (selectedVoiceIdx + 1) % availableVoices.length;
      selectedVoice = availableVoices[selectedVoiceIdx];
      try { localStorage.setItem(STORAGE_VOICE_KEY + "_" + coDriverStyle, selectedVoice.name); } catch (e) {}
    }
    testVoiceSample();
    return getSelectedVoiceLabel();
  }

  function testVoiceSample() {
    var sample = (coDriverStyle === "cmr_uk")
      ? "Sixty, four right, don't cut, into three left tightens, over crest"
      : "Sesenta, derecha cuatro, no cortes, para izquierda tres se cierra, rasante";
    speak(sample, true, true);
  }

  function setIntercomVisual(on) {
    isSpeakingNow = !!on;
    var badge = document.getElementById("cmr-cd-comms");
    if (badge) badge.classList.toggle("live", isSpeakingNow);
  }

  function endIntercomSession(withSquelch) {
    if (duckFailsafeTimer) { clearTimeout(duckFailsafeTimer); duckFailsafeTimer = null; }
    setIntercomVisual(false);
    if (window.CMR.SoundEngine) {
      if (window.CMR.SoundEngine.setIntercomActive) window.CMR.SoundEngine.setIntercomActive(false);
      if (withSquelch && !window.CMR.SoundEngine.isMuted() && window.CMR.SoundEngine.playRadioClick) {
        window.CMR.SoundEngine.playRadioClick(true);
      }
    }
  }

  function speak(text, priority, allowInMenu) {
    if (!voiceEnabled || !window.speechSynthesis || !text) return;
    if (!allowInMenu) {
      var engCtx = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
      if (engCtx && engCtx.isPaused && engCtx.isPaused()) return;
      if (window.CMR.TVReplay && window.CMR.TVReplay.isPlaying && window.CMR.TVReplay.isPlaying()) return;
    }

    var now = performance.now();
    if (!priority && now - lastSpokenTime < 680) return;
    lastSpokenTime = now;

    if (speakDeferTimer) { clearTimeout(speakDeferTimer); speakDeferTimer = null; }

    var doFire = function () {
      try {
        if (!selectedVoice) refreshVoices(true);
        if (window.CMR.SoundEngine && !window.CMR.SoundEngine.isMuted()) {
          if (window.CMR.SoundEngine.playRadioClick) window.CMR.SoundEngine.playRadioClick(false);
          if (window.CMR.SoundEngine.setIntercomActive) window.CMR.SoundEngine.setIntercomActive(true);
        }
        setIntercomVisual(true);

        var utt = new SpeechSynthesisUtterance(text);
        activeUtterance = utt;
        if (selectedVoice) utt.voice = selectedVoice;
        utt.lang = selectedVoice ? selectedVoice.lang : (coDriverStyle === "cmr_uk" ? "en-GB" : "es-ES");

        // Cadencia seca, grave y urgente estilo Colin McRae Rally 2005!
        var spdFactor = Math.max(0, Math.min(1, (currentCarSpeedKmh - 50) / 145));
        var vLow = selectedVoice ? String(selectedVoice.name || "").toLowerCase() : "";
        var isNatural = (vLow.indexOf("natural") >= 0 || vLow.indexOf("neural") >= 0 || vLow.indexOf("google") >= 0);
        utt.rate  = (isNatural ? 1.22 : 1.28) + spdFactor * 0.14;
        utt.pitch = isNatural ? 0.88 : 0.80;
        utt.volume = 1.0;

        utt.onstart = function () {
          setIntercomVisual(true);
          if (window.CMR.SoundEngine && window.CMR.SoundEngine.setIntercomActive) {
            window.CMR.SoundEngine.setIntercomActive(true);
          }
        };
        utt.onend = function () { activeUtterance = null; endIntercomSession(true); };
        utt.onerror = function () { activeUtterance = null; endIntercomSession(false); };

        if (duckFailsafeTimer) clearTimeout(duckFailsafeTimer);
        duckFailsafeTimer = setTimeout(function () { endIntercomSession(false); }, 4200);

        window.speechSynthesis.speak(utt);
      } catch (e) {
        endIntercomSession(false);
      }
    };

    if (priority) {
      try { window.speechSynthesis.cancel(); } catch (e2) {}
      endIntercomSession(false);
      // Defer mínimo de 28ms evita que Chrome/Edge descarte el nuevo speak() justo tras cancel()!
      speakDeferTimer = setTimeout(doFire, 28);
    } else {
      doFire();
    }
  }

  function formatDistanceCall(distM) {
    if (coDriverStyle === "cmr_uk") {
      if (distM < 32) return "";
      if (distM < 46) return "Thirty";
      if (distM < 68) return "Fifty";
      if (distM < 92) return "Eighty";
      if (distM < 118) return "One hundred";
      if (distM < 155) return "One twenty";
      return "Two hundred";
    }
    if (distM < 32) return "";
    if (distM < 46) return "Treinta";
    if (distM < 68) return "Cincuenta";
    if (distM < 92) return "Ochenta";
    if (distM < 118) return "Cien";
    if (distM < 155) return "Ciento veinte";
    return "Doscientos";
  }

  // Notas auténticas Colin McRae Rally 2005 (Nicky Grist UK & CMR 2005 Español!)
  function formatNoteText(note, prevNote) {
    if (!note) return "";
    var hashBit = Math.abs(Math.round((note.dist || 0) * 0.17)) % 3;

    if (coDriverStyle === "cmr_uk") {
      if (note.type === "roundabout") {
        var rbEn = (note.exit === "right") ? "Roundabout, first exit right"
          : ((note.exit === "left") ? "Roundabout, third exit left"
          : ((note.exit === "donut") ? "Caution, full roundabout, donut left" : "Roundabout, second exit straight"));
        return note.overpass ? (rbEn + ", under bridge") : rbEn;
      }
      if (note.type === "bumps") return (note.bumpKind === "baden") ? "Caution, big dip, brake" : "Bad bumps, keep middle";
      if (note.type === "jump") return "Big jump, keep middle";
      var sideEn = (note.dir === "left") ? "left" : "right";
      if (note.type === "hairpin" || note.severity === 1) return "Hairpin " + sideEn + ", handbrake";
      var numWords = { 2: "Two", 3: "Three", 4: "Four", 5: "Five", 6: "Six" };
      var baseEn = (numWords[note.severity] || "Four") + " " + sideEn;
      if (note.tightens) baseEn += ", tightens";
      else if (note.opens) baseEn += ", opens";
      else if (note.severity === 2) baseEn += (hashBit === 0 ? ", brake" : ", don't cut");
      else if (note.severity === 3) baseEn += (hashBit === 0 ? ", don't cut" : "");
      else if (note.severity === 4) baseEn += (hashBit === 0 ? ", long" : "");
      else if (note.severity === 6) baseEn += (hashBit === 0 ? ", flat out" : ", long");
      if (note.narrow && note.severity <= 4) baseEn += ", narrows";
      if (note.jump) baseEn += ", over jump";
      else if (note.crest) baseEn += ", over crest";
      if (prevNote && prevNote.dir && prevNote.dir !== note.dir && note.severity <= 3 && (note.dist - prevNote.dist) < 95) {
        baseEn = "Caution, " + baseEn.toLowerCase();
      }
      return baseEn;
    }

    // CMR 2005 Español (corto, seco, ritmo real de copiloto!)
    if (note.type === "roundabout") {
      var rbEs = (note.exit === "right") ? "Rotonda, primera salida derecha"
        : ((note.exit === "left") ? "Rotonda, tercera salida izquierda"
        : ((note.exit === "donut") ? "Ojo, rotonda completa, giro largo" : "Rotonda, segunda salida recto"));
      return note.overpass ? (rbEs + ", bajo puente") : rbEs;
    }
    if (note.type === "bumps") return (note.bumpKind === "baden") ? "Ojo, badén, frena" : "Baches fuertes, centro";
    if (note.type === "jump") return "Rasante, salto grande, centro";
    var side = (note.dir === "left") ? "Izquierda" : "Derecha";
    if (note.type === "hairpin" || note.severity === 1) return "Horquilla " + side.toLowerCase() + ", freno de mano";

    var txt = "";
    var numEs = { 2: "dos", 3: "tres", 4: "cuatro", 5: "cinco", 6: "seis" };
    txt = side + " " + (numEs[note.severity] || "cuatro");
    if (note.tightens) txt += ", se cierra";
    else if (note.opens) txt += ", abre";
    else if (note.severity === 2) txt += (hashBit === 0 ? ", frena fuerte" : ", no cortes");
    else if (note.severity === 3) txt += (hashBit === 0 ? ", no cortes" : "");
    else if (note.severity === 4) txt += (hashBit === 0 ? ", larga" : "");
    else if (note.severity === 6) txt += (hashBit === 0 ? ", a fondo" : ", larga");
    if (note.narrow && note.severity <= 4) txt += ", estrecha";
    if (note.jump) txt += ", sobre salto";
    else if (note.crest) txt += ", rasante";
    if (prevNote && prevNote.dir && prevNote.dir !== note.dir && note.severity <= 3 && (note.dist - prevNote.dist) < 95) {
      txt = "Ojo, " + txt.toLowerCase();
    }
    return txt;
  }

  function buildArrowSvg(note, size) {
    size = size || 62;
    var bgCol = SEV_COLORS[note.severity] || "#facc15";
    var ink = (note.severity === 3 || note.severity === 4 || note.severity === 5) ? "#14161a" : "#ffffff";
    if (note.type === "roundabout") {
      var exitPath = (note.exit === "right")
        ? "M34 58 L34 48 A14 14 0 0 0 48 34 L57 34"
        : ((note.exit === "left" || note.exit === "donut")
            ? "M34 58 L34 48 A14 14 0 1 0 20 34 L11 34"
            : "M34 58 L34 48 A14 14 0 0 0 34 20 L34 11");
      var exitHead = (note.exit === "right")
        ? '<polygon points="62,34 52,27 52,41" fill="#facc15"/>'
        : ((note.exit === "left" || note.exit === "donut")
            ? '<polygon points="6,34 16,27 16,41" fill="#facc15"/>'
            : '<polygon points="34,6 27,16 41,16" fill="#facc15"/>');
      var rbLbl = (note.exit === "donut") ? "360°" : (note.overpass ? "PUENTE" : "ROTONDA");
      return '<svg viewBox="0 0 68 68" width="' + size + '" height="' + size + '">' +
        '<rect x="3" y="3" width="62" height="62" rx="4" fill="#1d4ed8" stroke="rgba(0,0,0,0.42)" stroke-width="2.5"/>' +
        '<circle cx="34" cy="34" r="14" fill="none" stroke="rgba(255,255,255,0.34)" stroke-width="4.5"/>' +
        '<path d="' + exitPath + '" fill="none" stroke="#ffffff" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/>' +
        exitHead +
        '<text x="34" y="63" text-anchor="middle" font-family="Barlow Condensed, Arial Narrow, sans-serif" font-weight="900" font-size="11" fill="#fef08a">' + rbLbl + '</text>' +
        '</svg>';
    }
    if (note.type === "bumps") {
      var isBaden = (note.bumpKind === "baden");
      var wavePath = isBaden
        ? "M10 38 Q22 38 34 52 Q46 38 58 38"
        : "M10 46 Q18 28 26 46 Q34 28 42 46 Q50 28 58 46";
      var tagTxt = isBaden ? "BADÉN" : "BACHES";
      return '<svg viewBox="0 0 68 68" width="' + size + '" height="' + size + '">' +
        '<rect x="3" y="3" width="62" height="62" rx="4" fill="#ea580c" stroke="rgba(0,0,0,0.42)" stroke-width="2.5"/>' +
        '<path d="' + wavePath + '" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<text x="34" y="23" text-anchor="middle" font-family="Barlow Condensed, Arial Narrow, sans-serif" font-weight="900" font-size="13" fill="#fef08a">' + tagTxt + '</text>' +
        '</svg>';
    }
    if (note.type === "jump") {
      return '<svg viewBox="0 0 68 68" width="' + size + '" height="' + size + '">' +
        '<rect x="3" y="3" width="62" height="62" rx="4" fill="' + bgCol + '" stroke="rgba(0,0,0,0.42)" stroke-width="2.5"/>' +
        '<path d="M10 49 Q26 47 34 30 L42 30 Q50 47 58 49" fill="none" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round"/>' +
        '<polygon points="34,11 24,25 44,25" fill="#facc15"/>' +
        '</svg>';
    }
    var flip = note.dir === "left" ? ' transform="translate(68,0) scale(-1,1)"' : "";
    var pathD = "", head = "";
    if (note.type === "hairpin" || note.severity === 1) {
      pathD = "M22 54 L22 24 C22 12 48 12 48 25 L48 40";
      head  = '<polygon points="48,53 39,38 57,38" fill="' + ink + '"/>';
    } else if (note.severity === 2) {
      pathD = "M23 54 L23 24 L44 24";
      head  = '<polygon points="56,24 41,15 41,33" fill="' + ink + '"/>';
    } else if (note.severity === 3) {
      pathD = "M24 54 L24 35 Q24 20 45 20";
      head  = '<polygon points="57,20 42,11 42,29" fill="' + ink + '"/>';
    } else if (note.severity === 4) {
      pathD = "M25 54 L25 36 Q25 25 45 16";
      head  = '<polygon points="55,12 39,11 46,25" fill="' + ink + '"/>';
    } else {
      pathD = "M29 54 Q29 33 42 18";
      head  = '<polygon points="48,10 33,17 46,26" fill="' + ink + '"/>';
    }
    var sevTxt = (note.type === "hairpin" || note.severity === 1) ? "H" : String(note.severity);
    var numX = (note.dir === "left") ? 53 : 15;
    return '<svg viewBox="0 0 68 68" width="' + size + '" height="' + size + '">' +
      '<rect x="3" y="3" width="62" height="62" rx="4" fill="' + bgCol + '" stroke="rgba(0,0,0,0.38)" stroke-width="2.5"/>' +
      '<rect x="3" y="57" width="62" height="8" rx="1" fill="rgba(0,0,0,0.28)"/>' +
      '<g' + flip + '>' +
      '<path d="' + pathD + '" fill="none" stroke="' + ink + '" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      head + '</g>' +
      '<text x="' + numX + '" y="52" text-anchor="middle" font-family="Barlow Condensed, Arial Narrow, sans-serif" font-weight="900" font-size="22" fill="' + ink + '">' + sevTxt + '</text>' +
      '</svg>';
  }

  function buildFallbackNotes(track) {
    if (!track || !track.pts || !track.pts.length) return [];
    var pts = track.pts, len = track.totalLength || 2200, notes = [], lastD = -100;
    for (var i = 6; i < pts.length - 6; i += 4) {
      var d = pts[i].u * len;
      if (d - lastD < 95) continue;
      var c = pts[i].curvature || 0;
      if (Math.abs(c) > 0.12) {
        var sev = Math.abs(c) > 0.34 ? 2 : (Math.abs(c) > 0.22 ? 3 : 4);
        notes.push({ u: pts[i].u, dist: d, type: "turn", dir: c > 0 ? "right" : "left", severity: sev, jump: false, spoken: false });
        lastD = d;
      }
    }
    return notes;
  }

  function injectStyles() {
    if (document.getElementById("cmr-v2-codriver-styles")) return;
    var s = document.createElement("style");
    s.id = "cmr-v2-codriver-styles";
    s.textContent = [
      ".codriver-ribbon { position: fixed; top: 44px; left: 50%; transform: translateX(-50%); display: flex; align-items: flex-start; gap: 10px; z-index: 210; pointer-events: none; }",
      ".cd-plaque { display: flex; flex-direction: column; align-items: center; filter: drop-shadow(0 6px 14px rgba(0,0,0,0.62)); transition: transform 0.14s ease, opacity 0.2s ease; }",
      ".cd-plaque.pulse { transform: scale(1.09); }",
      ".cd-plaque.next { opacity: 0.78; margin-top: 8px; }",
      ".cd-dist-pill { margin-top: 3px; padding: 1px 8px; background: rgba(12, 14, 18, 0.84); color: #f6f4ee; font-family: var(--font-mono); font-size: 11px; font-weight: 900; letter-spacing: 0.8px; }",
      ".cd-plaque.next .cd-dist-pill { font-size: 9px; padding: 1px 6px; color: #cfd5e0; }",
      ".cd-comms-dot { width: 28px; height: 3px; margin-top: 3px; background: rgba(255,255,255,0.16); transition: background 0.12s, box-shadow 0.12s; }",
      ".cd-comms-dot.live { background: #22c55e; box-shadow: 0 0 8px #22c55e; }",
      ".hud-toast { top: 138px !important; }",
      ".split-banner { top: 138px !important; }"
    ].join("\n");
    document.head.appendChild(s);
  }

  function ensureRibbon() {
    if (ribbonEl) return;
    var hud = document.getElementById("hud-root");
    if (!hud) return;
    ribbonEl = document.createElement("div");
    ribbonEl.id = "cmr-codriver-ribbon";
    ribbonEl.className = "codriver-ribbon hidden";
    hud.appendChild(ribbonEl);
  }

  function renderRibbon(curr, distM, next, pulse) {
    ensureRibbon();
    if (!ribbonEl) return;
    if (!curr) { ribbonEl.classList.add("hidden"); return; }
    ribbonEl.classList.remove("hidden");
    var dRound = Math.max(0, Math.round(distM / 5) * 5);
    var distTxt = dRound > 0 ? (dRound + "M") : (curr.jump ? "SALTO" : "AHORA");
    var html = '<div class="cd-plaque' + (pulse ? ' pulse' : '') + '">' +
      buildArrowSvg(curr, 64) +
      '<span class="cd-dist-pill">' + distTxt + '</span>' +
      '<span id="cmr-cd-comms" class="cd-comms-dot' + (isSpeakingNow ? ' live' : '') + '"></span></div>';

    if (next) {
      var gap = Math.max(10, Math.round((next.dist - curr.dist) / 10) * 10);
      html += '<div class="cd-plaque next">' +
        buildArrowSvg(next, 42) +
        '<span class="cd-dist-pill">+' + gap + 'M</span></div>';
    }
    ribbonEl.innerHTML = html;
  }

  var circuitSilent = false;
  function loadNotesFromTrack(track) {
    if (!track) return;
    circuitSilent = !!(track.isCircuit || track.closed || (track.stageDef && (track.stageDef.isCircuit || track.stageDef.closed)));
    if (circuitSilent) {
      activeNotes = [];
      currentNoteIdx = -1;
      endIntercomSession(false);
      if (ribbonEl) ribbonEl.classList.add("hidden");
      return;
    }
    totalLength = track.totalLength || 2200;
    var src = (track.paceNotes && track.paceNotes.length) ? track.paceNotes : buildFallbackNotes(track);
    activeNotes = src.map(function (n) { return Object.assign({}, n, { spoken: false }); });
    currentNoteIdx = -1;
    endIntercomSession(false);
    if (ribbonEl) ribbonEl.classList.add("hidden");
  }

  function onFrame(payload) {
    if (!payload || !activeNotes.length) return;
    if (impactCallCooldown > 0) impactCallCooldown -= payload.dt;
    var phys = payload.physics, info = payload.trackInfo;
    if (!info || !phys) return;
    currentCarSpeedKmh = phys.speedKmh || 0;

    var curDist = (info.progress || 0) * totalLength;
    var timingMult = (callTiming === "early") ? 1.28 : ((callTiming === "late") ? 0.78 : 1.0);
    var lookahead = Math.max(82, Math.min(230, (64 + phys.speedMs * 2.80) * timingMult));

    var upIdx = -1;
    for (var i = 0; i < activeNotes.length; i++) {
      if (activeNotes[i].dist >= curDist - 12) { upIdx = i; break; }
    }
    if (upIdx === -1) { renderRibbon(null, 0, null, false); return; }

    var note = activeNotes[upIdx];
    var prevNote = (upIdx > 0) ? activeNotes[upIdx - 1] : null;
    var distTo = note.dist - curDist;
    var nextNote = (upIdx + 1 < activeNotes.length) ? activeNotes[upIdx + 1] : null;

    var sevLead = (note.severity === 1) ? 28 : ((note.severity === 2) ? 14 : 0);
    if (distTo <= lookahead + sevLead) {
      var justSpoken = false;
      if (!note.spoken) {
        note.spoken = true;
        justSpoken = true;

        var dPrefix = formatDistanceCall(distTo);
        var mainCall = formatNoteText(note, prevNote);
        var phrase = dPrefix ? (dPrefix + ", " + mainCall.toLowerCase()) : mainCall;

        if (nextNote && !nextNote.spoken) {
          var gapM = nextNote.dist - note.dist;
          if (gapM < 125) {
            var gapWord = formatDistanceCall(gapM);
            var intoWord = (coDriverStyle === "cmr_uk") ? ", into " : ", para ";
            var andWord  = (coDriverStyle === "cmr_uk") ? ", and " : ", y ";
            var connector = (gapM < 58) ? intoWord : (gapWord ? (", " + gapWord.toLowerCase() + ", ") : andWord);
            phrase += connector + formatNoteText(nextNote, note).toLowerCase();
            if (gapM < 64) nextNote.spoken = true;
          }
        }
        speak(phrase, false, false);
      }
      renderRibbon(note, distTo, nextNote, justSpoken || upIdx !== currentNoteIdx);
      currentNoteIdx = upIdx;
    } else {
      renderRibbon(null, 0, null, false);
    }
  }

  function toggleVoice() {
    voiceEnabled = !voiceEnabled;
    if (!voiceEnabled && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      endIntercomSession(false);
    }
    var ctx = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
    if (ctx && ctx.showToast) ctx.showToast(voiceEnabled ? "COPILOTO: ON [B]" : "COPILOTO: OFF [B]");
    window.CMR.Events.emit("codriver:voiceChanged", voiceEnabled);
  }

  function cycleTiming() {
    var order = ["early", "normal", "late"];
    callTiming = order[(order.indexOf(callTiming) + 1) % order.length];
    try { localStorage.setItem(STORAGE_TIMING_KEY, callTiming); } catch (e) {}
    return callTiming;
  }

  window.addEventListener("keydown", function (e) { if (!e.repeat && e.code === "KeyB") toggleVoice(); });

  window.CMR.CoDriver = {
    isVoiceEnabled: function () { return voiceEnabled; },
    setVoiceEnabled: function (v) { voiceEnabled = !!v; if (!voiceEnabled) endIntercomSession(false); },
    toggleVoice: toggleVoice,
    getStyle: function () { return coDriverStyle; },
    getStyleLabel: function () { return coDriverStyle === "cmr_uk" ? "NOTAS BRITÁNICAS (INGLÉS)" : "NOTAS SECAS (ESPAÑOL)"; },
    cycleStyle: cycleStyle,
    cycleVoice: cycleVoice,
    testVoiceSample: testVoiceSample,
    getVoiceLabel: getSelectedVoiceLabel,
    getVoiceCount: function () { refreshVoices(true); return availableVoices.length; },
    getTiming: function () { return callTiming; },
    cycleTiming: cycleTiming,
    speak: speak
  };

  window.CMR.Events.on("engine:ready", function (ctx) {
    injectStyles();
    ensureRibbon();
    if (ctx && ctx.track) loadNotesFromTrack(ctx.track);
  });
  window.CMR.Events.on("stage:loaded", function (data) {
    if (data && data.track) {
      loadNotesFromTrack(data.track);
      if (data.stageDef && !circuitSilent && !data.preserved) {
        var firstNote = (activeNotes && activeNotes.length) ? activeNotes[0] : null;
        var launchHint = (firstNote && firstNote.dist < 220)
          ? (", " + formatDistanceCall(firstNote.dist) + ", " + formatNoteText(firstNote, null).toLowerCase())
          : "";
        var goCall = (coDriverStyle === "cmr_uk") ? "Three, two, one, GO" : "Tres, dos, uno, YA";
        setTimeout(function () { speak(goCall + launchHint, true, false); }, 420);
      }
    }
  });
  window.CMR.Events.on("stage:split", function (d) {
    if (circuitSilent) return;
    if (coDriverStyle === "cmr_uk") {
      if (d.diff <= 0) speak("Green split, good pace", false, false);
      else speak("Slightly down, push on", false, false);
    } else {
      if (d.diff <= 0) speak("Parcial verde, buen ritmo", false, false);
      else speak("Algo atrás, apretá", false, false);
    }
  });
  window.CMR.Events.on("stage:finish", function () {
    if (circuitSilent) return;
    speak(coDriverStyle === "cmr_uk" ? "Over finish, well done, slow down for stop" : "Meta, buen tramo, frena para el control", true, false);
  });
  window.CMR.Events.on("physics:impact", function (d) {
    if (circuitSilent) return;
    if (d.speed > 13 && impactCallCooldown <= 0) {
      impactCallCooldown = 7.5;
      speak(coDriverStyle === "cmr_uk" ? "Watch out, heavy hit" : "Ojo, golpe fuerte", false, false);
    }
  });
  window.CMR.Events.on("engine:pauseChanged", function () {
    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
    endIntercomSession(false);
  });
  window.CMR.Events.on("engine:frame", onFrame);
})();
