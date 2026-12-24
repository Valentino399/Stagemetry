/* ==========================================================
   Stagemetry v5.26 — Controles Táctiles Mobile-First Pro
   - Multitouch robusto por pointerId + refcount por tecla
     (cero botones trabados al soltar, pausar o perder foco!)
   - Deslizamiento fluido entre Izquierda <-> Derecha en modo Botones
   - Modo alternativo: Deslizador Táctil Proporcional de Dirección
   - Personalización completa guardada en localStorage:
     tamaño (pequeño/mediano/grande), transparencia (35%-100%),
     modo dirección (botones/deslizador), distribución (estándar/
     invertido/compacto) y restauración a valores predeterminados.
   - Guía inicial limpia de controles + destello sutil en 1ra pasada.
   ========================================================== */
(function () {
  "use strict";
  window.CMR = window.CMR || {};

  // Clave original conservada intacta (compatibilidad 100% con v5.4-v5.25!)
  var KEY_MODE  = "chrono_v5_touch_mode";       // auto | on | off
  var KEY_PREFS = "chrono_v526_touch_prefs";    // preferencias nuevas v5.26
  var KEY_GUIDE = "chrono_v526_guide_seen";     // guía inicial vista

  var DEFAULT_PREFS = {
    size: "medium",        // small | medium | large
    opacity: 82,           // 35..100
    steerStyle: "buttons", // buttons | slider
    layout: "standard",    // standard | swapped | compact
    showHints: true
  };

  var rootEl = null;
  var guideEl = null;
  var mode = "auto";
  var prefs = Object.assign({}, DEFAULT_PREFS);
  var visible = false;
  var rotateDismissed = false;
  var guideShownSession = false;
  var firstHintActive = false;
  var firstHintTimer = null;

  // Estado multitouch estricto por pointerId
  var activePointers = {}; // pointerId -> { kind, key, el }
  var keyCounts = {};      // key -> count
  var sliderPointerId = null;
  var sliderEl = null;
  var sliderThumbEl = null;
  var sliderFillEl = null;
  var leftBtnEl = null;
  var rightBtnEl = null;
  var cachedGuideSeen = false;

  try {
    var savedM = localStorage.getItem(KEY_MODE);
    if (savedM === "on" || savedM === "off" || savedM === "auto") mode = savedM;
    var rawP = localStorage.getItem(KEY_PREFS);
    if (rawP) {
      var parsed = JSON.parse(rawP);
      if (parsed && typeof parsed === "object") {
        if (parsed.size === "small" || parsed.size === "medium" || parsed.size === "large") prefs.size = parsed.size;
        if (typeof parsed.opacity === "number" && isFinite(parsed.opacity)) prefs.opacity = Math.max(35, Math.min(100, Math.round(parsed.opacity)));
        if (parsed.steerStyle === "buttons" || parsed.steerStyle === "slider") prefs.steerStyle = parsed.steerStyle;
        if (parsed.layout === "standard" || parsed.layout === "swapped" || parsed.layout === "compact") prefs.layout = parsed.layout;
        if (typeof parsed.showHints === "boolean") prefs.showHints = parsed.showHints;
      }
    }
    cachedGuideSeen = localStorage.getItem(KEY_GUIDE) === "1";
  } catch (e) {}

  function savePrefs() {
    try { localStorage.setItem(KEY_PREFS, JSON.stringify(prefs)); } catch (e) {}
  }

  function deviceHasTouch() {
    var coarse = false;
    try { coarse = !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches); } catch (e) {}
    return coarse || (navigator.maxTouchPoints || 0) > 0 || ("ontouchstart" in window);
  }

  function wanted(m, hasTouch) {
    if (m === "on") return true;
    if (m === "off") return false;
    return !!hasTouch;
  }

  var HOLD = [
    { id: "left",  cls: "cr-tc-left",  key: "ArrowLeft",  label: "Girar a la izquierda", glyph: '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="square"><polyline points="15 5 8 12 15 19"/></svg>', sub: "IZQ" },
    { id: "right", cls: "cr-tc-right", key: "ArrowRight", label: "Girar a la derecha",   glyph: '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="square"><polyline points="9 5 16 12 9 19"/></svg>', sub: "DER" },
    { id: "brake", cls: "cr-tc-brake", key: "ArrowDown",  label: "Frenar / Reversa",     glyph: "FRENO", sub: "REV" },
    { id: "gas",   cls: "cr-tc-gas",   key: "ArrowUp",    label: "Acelerar",             glyph: "GAS",   sub: "ACEL" },
    { id: "hand",  cls: "cr-tc-hand",  key: "Space",      label: "Freno de mano",        glyph: "MANO",  sub: "DRIFT" }
  ];
  var TAP = [
    { id: "pause",     cls: "cr-tc-pause",  ev: "input:pause",      label: "Pausar carrera",   glyph: "II",     title: "Pausa" },
    { id: "camera",    cls: "cr-tc-camera", ev: "input:cameraNext", label: "Cambiar cámara",   glyph: "CÁM",    title: "Cambiar cámara" },
    { id: "reset",     cls: "cr-tc-reset",  ev: "input:resetCar",   label: "Volver al camino", glyph: "VOLVER", title: "Reposicionar auto en pista" },
    { id: "flashback", cls: "cr-tc-fb",     ev: "input:flashback",  label: "Flashback",        glyph: "FB",     title: "Flashback (rebobinar)" }
  ];

  function setInputKey(code, down) {
    if (window.CMR.Input && window.CMR.Input.setKey) window.CMR.Input.setKey(code, down);
  }
  function setInputSteer(val) {
    if (window.CMR.Input && window.CMR.Input.setTouchSteer) window.CMR.Input.setTouchSteer(val);
  }

  function pressKeyRef(code) {
    keyCounts[code] = (keyCounts[code] || 0) + 1;
    setInputKey(code, true);
  }
  function releaseKeyRef(code) {
    if (!keyCounts[code]) return;
    keyCounts[code]--;
    if (keyCounts[code] <= 0) {
      keyCounts[code] = 0;
      setInputKey(code, false);
    }
  }

  function dismissFirstHints() {
    if (!firstHintActive) return;
    firstHintActive = false;
    if (firstHintTimer) { clearTimeout(firstHintTimer); firstHintTimer = null; }
    if (rootEl) rootEl.classList.remove("cr-tc-first-hint");
  }

  function triggerFirstHints() {
    if (!prefs.showHints || !rootEl) return;
    firstHintActive = true;
    rootEl.classList.add("cr-tc-first-hint");
    if (firstHintTimer) clearTimeout(firstHintTimer);
    firstHintTimer = setTimeout(dismissFirstHints, 5500);
  }

  function resetSliderVisual() {
    if (sliderThumbEl) sliderThumbEl.style.left = "50%";
    if (sliderFillEl) {
      sliderFillEl.style.left = "50%";
      sliderFillEl.style.width = "0%";
    }
    if (sliderEl) sliderEl.classList.remove("is-down");
  }

  function releaseAll() {
    for (var pid in activePointers) {
      if (!Object.prototype.hasOwnProperty.call(activePointers, pid)) continue;
      var rec = activePointers[pid];
      if (rec && rec.el) rec.el.classList.remove("is-down");
      if (rec && rec.key) setInputKey(rec.key, false);
    }
    activePointers = {};
    keyCounts = {};
    for (var i = 0; i < HOLD.length; i++) setInputKey(HOLD[i].key, false);
    sliderPointerId = null;
    setInputSteer(null);
    resetSliderVisual();
    if (rootEl) {
      var act = rootEl.querySelectorAll(".is-down");
      for (var j = 0; j < act.length; j++) act[j].classList.remove("is-down");
    }
  }

  function applyPrefsToDom() {
    if (!rootEl) return;
    rootEl.setAttribute("data-tc-size", prefs.size);
    rootEl.setAttribute("data-tc-layout", prefs.layout);
    rootEl.setAttribute("data-tc-steer", prefs.steerStyle);
    rootEl.style.setProperty("--tc-alpha", (prefs.opacity / 100).toFixed(2));
    document.body.setAttribute("data-tc-layout", prefs.layout);
    document.body.setAttribute("data-tc-size", prefs.size);
  }

  function updateSliderFromClientX(clientX) {
    if (!sliderEl) return;
    var rect = sliderEl.getBoundingClientRect();
    if (!rect.width) return;
    var norm = ((clientX - rect.left) / rect.width) * 2 - 1; // -1..+1
    norm = Math.max(-1, Math.min(1, norm));
    // Zona muerta suave en el centro (8%) para rectas estables
    var dz = 0.08;
    var out = 0;
    if (Math.abs(norm) > dz) {
      var s = norm < 0 ? -1 : 1;
      out = s * Math.pow((Math.abs(norm) - dz) / (1 - dz), 1.15);
    }
    setInputSteer(out);
    var pct = 50 + norm * 42;
    if (sliderThumbEl) sliderThumbEl.style.left = pct.toFixed(1) + "%";
    if (sliderFillEl) {
      if (norm >= 0) {
        sliderFillEl.style.left = "50%";
        sliderFillEl.style.width = (norm * 46).toFixed(1) + "%";
      } else {
        var w = (-norm * 46);
        sliderFillEl.style.left = (50 - w).toFixed(1) + "%";
        sliderFillEl.style.width = w.toFixed(1) + "%";
      }
    }
  }

  function releasePointer(pid) {
    var rec = activePointers[pid];
    if (!rec) return;
    if (rec.el) rec.el.classList.remove("is-down");
    if (rec.key) releaseKeyRef(rec.key);
    delete activePointers[pid];
  }

  function bindSteerButtonSlide(btn, def) {
    function down(e) {
      e.preventDefault();
      dismissFirstHints();
      try { btn.setPointerCapture(e.pointerId); } catch (err) {}
      if (activePointers[e.pointerId]) releasePointer(e.pointerId);
      activePointers[e.pointerId] = { kind: "steer_btn", key: def.key, el: btn };
      btn.classList.add("is-down");
      pressKeyRef(def.key);
    }
    function move(e) {
      var rec = activePointers[e.pointerId];
      if (!rec || rec.kind !== "steer_btn") return;
      e.preventDefault();
      if (!leftBtnEl || !rightBtnEl) return;
      var lR = leftBtnEl.getBoundingClientRect();
      var rR = rightBtnEl.getBoundingClientRect();
      var midX = (lR.right + rR.left) * 0.5;
      var wantRight = e.clientX > midX;
      var targetBtn = wantRight ? rightBtnEl : leftBtnEl;
      var targetKey = wantRight ? "ArrowRight" : "ArrowLeft";
      if (rec.key !== targetKey) {
        if (rec.el) rec.el.classList.remove("is-down");
        releaseKeyRef(rec.key);
        rec.key = targetKey;
        rec.el = targetBtn;
        targetBtn.classList.add("is-down");
        pressKeyRef(targetKey);
      }
    }
    function up(e) {
      e.preventDefault();
      releasePointer(e.pointerId);
    }
    btn.addEventListener("pointerdown", down);
    btn.addEventListener("pointermove", move);
    btn.addEventListener("pointerup", up);
    btn.addEventListener("pointercancel", up);
    btn.addEventListener("lostpointercapture", up);
  }

  function bindHold(el, def) {
    if (def.id === "left" || def.id === "right") {
      bindSteerButtonSlide(el, def);
      return;
    }
    function down(e) {
      e.preventDefault();
      dismissFirstHints();
      try { el.setPointerCapture(e.pointerId); } catch (err) {}
      if (activePointers[e.pointerId]) releasePointer(e.pointerId);
      activePointers[e.pointerId] = { kind: "hold", key: def.key, el: el };
      el.classList.add("is-down");
      pressKeyRef(def.key);
    }
    function up(e) {
      e.preventDefault();
      releasePointer(e.pointerId);
    }
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("lostpointercapture", up);
  }

  function bindTap(el, def) {
    var tapPid = null;
    el.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      tapPid = e.pointerId;
      try { el.setPointerCapture(e.pointerId); } catch (err) {}
      el.classList.add("is-down");
    });
    function cancelTap() {
      tapPid = null;
      el.classList.remove("is-down");
    }
    el.addEventListener("pointerup", function (e) {
      e.preventDefault();
      var valid = (tapPid === e.pointerId);
      cancelTap();
      if (!valid) return;
      if (def.ev === "input:pause") releaseAll();
      if (window.CMR.Events) window.CMR.Events.emit(def.ev);
    });
    el.addEventListener("pointercancel", cancelTap);
    el.addEventListener("lostpointercapture", cancelTap);
  }

  function bindSlider() {
    if (!sliderEl) return;
    function down(e) {
      e.preventDefault();
      dismissFirstHints();
      sliderPointerId = e.pointerId;
      try { sliderEl.setPointerCapture(e.pointerId); } catch (err) {}
      sliderEl.classList.add("is-down");
      updateSliderFromClientX(e.clientX);
    }
    function move(e) {
      if (e.pointerId !== sliderPointerId) return;
      e.preventDefault();
      updateSliderFromClientX(e.clientX);
    }
    function up(e) {
      if (e.pointerId !== sliderPointerId) return;
      e.preventDefault();
      sliderPointerId = null;
      setInputSteer(null);
      resetSliderVisual();
    }
    sliderEl.addEventListener("pointerdown", down);
    sliderEl.addEventListener("pointermove", move);
    sliderEl.addEventListener("pointerup", up);
    sliderEl.addEventListener("pointercancel", up);
    sliderEl.addEventListener("lostpointercapture", up);
  }

  function build() {
    if (rootEl) return;
    rootEl = document.createElement("div");
    rootEl.id = "cr-touch-controls";
    rootEl.setAttribute("aria-label", "Controles táctiles");

    var html = [
      '<div class="cr-tc-rotate" id="cr-tc-rotate">',
      '  <span>Girá el celular en horizontal para mayor visión del tramo</span>',
      '  <button type="button" class="cr-tc-rotate-x" id="btn-tc-rot-x" aria-label="Ocultar aviso">&times;</button>',
      '</div>',
      '<div class="cr-tc-top-bar">',
      '  <button type="button" class="cr-tc-btn cr-tc-small cr-tc-pause" data-tc-tap="0" aria-label="Pausar carrera" title="Pausa">II</button>',
      '  <button type="button" class="cr-tc-btn cr-tc-small cr-tc-camera" data-tc-tap="1" aria-label="Cambiar cámara" title="Cambiar cámara">CÁM</button>',
      '  <button type="button" class="cr-tc-btn cr-tc-small cr-tc-reset" data-tc-tap="2" aria-label="Volver al camino" title="Reposicionar auto">VOLVER</button>',
      '  <button type="button" class="cr-tc-btn cr-tc-small cr-tc-fb" id="cr-tc-fb" data-tc-tap="3" aria-label="Flashback" title="Flashback">FB 3</button>',
      '</div>',
      '<div class="cr-tc-steer-zone" id="cr-tc-steer-zone">',
      '  <div class="cr-tc-steer-btns">',
      '    <button type="button" class="cr-tc-btn cr-tc-left" data-tc-hold="0" aria-label="Girar a la izquierda"><span class="cr-tc-ic">' + HOLD[0].glyph + '</span><small>IZQ</small></button>',
      '    <button type="button" class="cr-tc-btn cr-tc-right" data-tc-hold="1" aria-label="Girar a la derecha"><span class="cr-tc-ic">' + HOLD[1].glyph + '</span><small>DER</small></button>',
      '  </div>',
      '  <div class="cr-tc-slider" id="cr-tc-slider" role="slider" aria-label="Dirección táctil proporcional">',
      '    <div class="cr-tc-slider-track">',
      '      <span class="cr-tc-slider-lbl l">&#9664;</span>',
      '      <i class="cr-tc-slider-center"></i>',
      '      <div class="cr-tc-slider-fill" id="cr-tc-slider-fill"></div>',
      '      <div class="cr-tc-slider-thumb" id="cr-tc-slider-thumb"></div>',
      '      <span class="cr-tc-slider-lbl r">&#9654;</span>',
      '    </div>',
      '    <small class="cr-tc-slider-cap">DESLIZÁ PARA DOBLAR</small>',
      '  </div>',
      '</div>',
      '<div class="cr-tc-pedal-zone">',
      '  <button type="button" class="cr-tc-btn cr-tc-hand" data-tc-hold="4" aria-label="Freno de mano"><span>MANO</span><small>DRIFT</small></button>',
      '  <div class="cr-tc-pedals-row">',
      '    <button type="button" class="cr-tc-btn cr-tc-brake" data-tc-hold="2" aria-label="Frenar"><span>FRENO</span><small>REV</small></button>',
      '    <button type="button" class="cr-tc-btn cr-tc-gas" data-tc-hold="3" aria-label="Acelerar"><span>GAS</span><small>ACEL</small></button>',
      '  </div>',
      '</div>'
    ].join("\n");

    rootEl.innerHTML = html;
    document.body.appendChild(rootEl);

    sliderEl      = document.getElementById("cr-tc-slider");
    sliderThumbEl = document.getElementById("cr-tc-slider-thumb");
    sliderFillEl  = document.getElementById("cr-tc-slider-fill");
    leftBtnEl     = rootEl.querySelector(".cr-tc-left");
    rightBtnEl    = rootEl.querySelector(".cr-tc-right");

    var holds = rootEl.querySelectorAll("[data-tc-hold]");
    for (var h = 0; h < holds.length; h++) {
      bindHold(holds[h], HOLD[parseInt(holds[h].getAttribute("data-tc-hold"), 10)]);
    }
    var taps = rootEl.querySelectorAll("[data-tc-tap]");
    for (var t = 0; t < taps.length; t++) {
      bindTap(taps[t], TAP[parseInt(taps[t].getAttribute("data-tc-tap"), 10)]);
    }
    bindSlider();

    var rotX = document.getElementById("btn-tc-rot-x");
    if (rotX) {
      rotX.addEventListener("pointerup", function (e) {
        e.preventDefault();
        rotateDismissed = true;
        var b = document.getElementById("cr-tc-rotate");
        if (b) b.classList.add("is-dismissed");
      });
    }

    rootEl.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    applyPrefsToDom();
  }

  function closeGuide(markSeen) {
    if (guideEl && guideEl.parentNode) guideEl.parentNode.removeChild(guideEl);
    guideEl = null;
    if (markSeen) {
      cachedGuideSeen = true;
      try { localStorage.setItem(KEY_GUIDE, "1"); } catch (e) {}
    }
    var eng = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
    if (eng && eng.setPaused && isDriving()) eng.setPaused(false);
    triggerFirstHints();
  }

  function openGuide() {
    if (guideEl) return;
    releaseAll();
    var eng = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
    if (eng && eng.setPaused && isDriving()) eng.setPaused(true);

    guideEl = document.createElement("div");
    guideEl.id = "cr-mobile-guide";
    guideEl.className = "cr-mguide-backdrop";
    guideEl.innerHTML = [
      '<div class="cr-mguide-card" role="dialog" aria-label="Guía rápida de controles móviles">',
      '  <div class="cr-mguide-head">',
      '    <div><small>STAGEMETRY // GUÍA RÁPIDA</small><h3>CONTROLES TÁCTILES</h3></div>',
      '    <span class="cr-mguide-badge">2 PULGARES</span>',
      '  </div>',
      '  <div class="cr-mguide-grid">',
      '    <div class="cr-mguide-item"><b>&#9664; &#9654; PULGAR IZQUIERDO</b><span>Doblar a izquierda o derecha. Podés deslizar el pulgar entre ambos botones o cambiar a Deslizador Táctil en Configuración.</span></div>',
      '    <div class="cr-mguide-item"><b>GAS / FRENO / MANO</b><span>Acelerá y frená con el pulgar derecho. Mantené <b>MANO</b> en horquillas para cruzar la cola y derrapar.</span></div>',
      '    <div class="cr-mguide-item"><b>II · CÁM · VOLVER</b><span>Arriba a la izquierda tenés Pausa, cambio de cámara (exterior/capó/cabina) y reposición rápida al camino.</span></div>',
      '  </div>',
      '  <div class="cr-mguide-foot">',
      '    <small>Personalizá tamaño, transparencia y distribución en <b>Configuración &rarr; Controles Móviles</b>.</small>',
      '    <button type="button" class="cr-mguide-btn" id="btn-mguide-go">¡A CORRER!</button>',
      '  </div>',
      '</div>'
    ].join("\n");
    document.body.appendChild(guideEl);

    var goBtn = document.getElementById("btn-mguide-go");
    if (goBtn) {
      goBtn.addEventListener("click", function () { closeGuide(true); });
    }
  }

  function isDriving() {
    var C = window.CMR;
    if (C.Menus && C.Menus.isMenuOpen && C.Menus.isMenuOpen()) return false;
    if (C.Menus && C.Menus.isPauseOpen && C.Menus.isPauseOpen()) return false;
    if (C.GarageSetup && C.GarageSetup.isOpen && C.GarageSetup.isOpen()) return false;
    if (C.Championship && C.Championship.isOverlayOpen && C.Championship.isOverlayOpen()) return false;
    if (C.StageManager && C.StageManager.isFinishModalOpen && C.StageManager.isFinishModalOpen()) return false;
    if (C.StageManager && C.StageManager.isStageModalOpen && C.StageManager.isStageModalOpen()) return false;
    if (C.PhotoMode && C.PhotoMode.isOpen && C.PhotoMode.isOpen()) return false;
    if (C.TVReplay && C.TVReplay.isPlaying && C.TVReplay.isPlaying()) return false;
    if (C.Flashback && C.Flashback.isOpen && C.Flashback.isOpen()) return false;
    if (C.SaveManager && C.SaveManager.isPanelOpen && C.SaveManager.isPanelOpen()) return false;
    if (C.SplitScreen && C.SplitScreen.isActive && C.SplitScreen.isActive()) return false;
    if (guideEl) return false;
    return true;
  }

  function sync() {
    var show = wanted(mode, deviceHasTouch()) && isDriving();
    if (show === visible) return;
    visible = show;
    if (show) {
      build();
      applyPrefsToDom();
      if (rotateDismissed) {
        var rb = document.getElementById("cr-tc-rotate");
        if (rb) rb.classList.add("is-dismissed");
      }
      if (!cachedGuideSeen && !guideShownSession && prefs.showHints) {
        guideShownSession = true;
        setTimeout(function () {
          if (isDriving() && wanted(mode, deviceHasTouch())) openGuide();
        }, 420);
      }
    } else {
      releaseAll();
    }
    document.body.classList.toggle("cr-touch-on", show);
  }

  function setMode(m) {
    if (m !== "on" && m !== "off" && m !== "auto") return;
    mode = m;
    try { localStorage.setItem(KEY_MODE, m); } catch (e) {}
    sync();
  }

  function setPrefs(partial) {
    if (!partial || typeof partial !== "object") return;
    if (partial.size === "small" || partial.size === "medium" || partial.size === "large") prefs.size = partial.size;
    if (typeof partial.opacity === "number" && isFinite(partial.opacity)) prefs.opacity = Math.max(35, Math.min(100, Math.round(partial.opacity)));
    if (partial.steerStyle === "buttons" || partial.steerStyle === "slider") {
      releaseAll();
      prefs.steerStyle = partial.steerStyle;
    }
    if (partial.layout === "standard" || partial.layout === "swapped" || partial.layout === "compact") prefs.layout = partial.layout;
    if (typeof partial.showHints === "boolean") prefs.showHints = partial.showHints;
    savePrefs();
    applyPrefsToDom();
  }

  function resetPrefs() {
    releaseAll();
    mode = "auto";
    prefs = Object.assign({}, DEFAULT_PREFS);
    try { localStorage.setItem(KEY_MODE, mode); } catch (e) {}
    savePrefs();
    applyPrefsToDom();
    sync();
  }

  window.CMR.TouchControls = {
    wanted: wanted,
    getMode: function () { return mode; },
    setMode: setMode,
    getPrefs: function () { return Object.assign({}, prefs); },
    setPrefs: setPrefs,
    resetPrefs: resetPrefs,
    openGuide: openGuide,
    releaseAll: releaseAll,
    isVisible: function () { return visible; },
    sync: sync
  };

  if (!window.CMR.Events) return;
  window.CMR.Events.on("engine:ready", function () {
    sync();
    setInterval(sync, 200);
    window.addEventListener("touchstart", function () { sync(); }, { passive: true });
    window.addEventListener("blur", releaseAll);
    window.addEventListener("pagehide", releaseAll);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) releaseAll();
    });
  });
  function syncFbTouchBtn(st) {
    var btn = document.getElementById("cr-tc-fb");
    if (!btn) return;
    var info = st || ((window.CMR.Flashback && window.CMR.Flashback.getState) ? window.CMR.Flashback.getState() : { remaining: 3 });
    var rem = (info.remaining !== undefined) ? info.remaining : 3;
    btn.textContent = "FB " + rem;
    btn.classList.toggle("is-empty", rem <= 0);
  }
  window.CMR.Events.on("engine:pauseChanged", function (st) {
    if (st && (st.paused || st.photo || st.replay || st.flashback)) releaseAll();
    sync();
  });
  window.CMR.Events.on("flashback:changed", syncFbTouchBtn);
  window.CMR.Events.on("stage:loaded", function () {
    releaseAll();
    syncFbTouchBtn();
    setTimeout(sync, 60);
  });
})();
