/* ==========================================================
   STAGEMETRY v4.0 — Parte 1: Identidad Visual, Pantalla
   "Press START", Menú Espacial 3D con Parallax, Trazado SVG
   en Vivo, Semáforo de Largada y Pausa Industrial [ESC]
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var ctxRef = null;
  var rootEl = null;
  var menuOpen = false;
  var titleScreenOpen = false;
  var pauseOpen = false;
  var confirmOpen = false;      // v5.119: modal de confirmación CANCELAR / ACEPTAR
  var confirmEl = null;
  var confirmOnAccept = null;
  var countdownActive = false;
  var countdownRaf = null;
  var raceLoadingActive = false;
  var suspended = false;
  var cameFromRace = false;
  var activeSection = "home";
  var lastRaceSection = "world_tour";
  var activeSettingsTab = "graphics"; // graphics | driving | audio
  var activeCountryFilter = "all";
  var activeRecordsCountry = "all"; // all | argentina | finland | sweden | spain | monaco
  var vegDirtyReload = false;
  var currentGameMode = "quick";

  var KEY_LAST_STAGE = "cmr04_v2_last_stage";
  var selStageId = (function () {
    try {
      var saved = localStorage.getItem(KEY_LAST_STAGE);
      if (saved && typeof saved === "string") return saved;
    } catch (e) {}
    return "ar_ss1";
  })();

  function setSelectedStage(id) {
    if (!id) return;
    var clean = (id === "proving_ground") ? "proving_ground" : String(id).replace(/_rev$/, "");
    if (clean !== "proving_ground" && window.CMR.StageData && window.CMR.StageData.hasStage && !window.CMR.StageData.hasStage(clean)) return;
    selStageId = clean;
    try { localStorage.setItem(KEY_LAST_STAGE, clean); } catch (e) {}
  }

  function findNextUnlockedStageId(fromId) {
    var SD = window.CMR.StageData;
    if (!SD) return fromId || "ar_ss1";
    var all = SD.getOrderedStages ? SD.getOrderedStages() : (SD.STAGES || []);
    if (!all.length) return fromId || "ar_ss1";
    var cleanFrom = fromId ? String(fromId).replace(/_rev$/, "") : "";
    var fromDef = (cleanFrom && cleanFrom !== "proving_ground" && SD.hasStage && SD.hasStage(cleanFrom)) ? SD.getStageById(cleanFrom) : null;
    var wantCirc = !!(fromDef && (fromDef.isCircuit || fromDef.closed));
    var pool = [];
    for (var i = 0; i < all.length; i++) {
      var isC = !!(all[i].isCircuit || all[i].closed);
      if (isC === wantCirc) pool.push(all[i]);
    }
    if (!pool.length) pool = all;
    var curIdx = -1;
    for (var j = 0; j < pool.length; j++) {
      if (pool[j].id === cleanFrom) { curIdx = j; break; }
    }
    var cr = window.CMR.Career;
    for (var step = 1; step <= pool.length; step++) {
      var cand = pool[(curIdx + step) % pool.length];
      if (!cand) continue;
      if (cr && cr.isStageUnlocked && !cr.isStageUnlocked(cand.id)) continue;
      return cand.id;
    }
    return cleanFrom || pool[0].id;
  }
  var selWeatherId = "day";
  var userLockedWeather = false; // v5.7: si el jugador elige NIEVE/LLUVIA/etc., no se pisa al cambiar de tramo!
  var selStageReversed = false;  // v5.7: sentido IDA / VUELTA aplicable al vuelo a cualquiera de los 20 tramos únicos!
  var selDifficulty = "pro";
  var selChampSeries = "rally_world";

  var menuOrbitRaf = null;
  var menuOrbitAngle = 0.72;
  var parallaxBound = false;
  var parallaxX = 0;
  var parallaxY = 0;

  var NAV_SECTIONS = ["home", "championship", "quick", "timetrial", "events", "vehicles", "records", "settings"];

  function formatTime(sec) {
    if (sec === null || sec === undefined || isNaN(sec)) return "--:--.--";
    var m = Math.floor(sec / 60);
    var s = Math.floor(sec % 60);
    var cs = Math.floor((sec - Math.floor(sec)) * 100);
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s + "." + (cs < 10 ? "0" : "") + cs;
  }

  function medalName(m) {
    return m === "gold" ? "ORO" : (m === "silver" ? "PLATA" : (m === "bronze" ? "BRONCE" : (m === "finished" ? "LLEGÓ" : "—")));
  }

  function playUiTick(high) {
    if (window.CMR.SoundEngine && window.CMR.SoundEngine.playTone) {
      try {
        window.CMR.SoundEngine.playTone(high ? 820 : 540, high ? 0.055 : 0.035, 0.06, 0);
      } catch (e) {}
    }
  }

  /* ----------------------------------------------------------
     v5.119 — Modal de confirmación dedicado (CANCELAR / ACEPTAR)
     Reemplaza el doble clic de REINICIAR TRAMO / SALIR AL MENÚ.
     Vive en su propio nodo sobre <body>, así al cancelar el
     usuario queda exactamente donde estaba (pausa o ajustes).
     ---------------------------------------------------------- */
  function closeConfirm() {
    confirmOpen = false;
    confirmOnAccept = null;
    if (confirmEl && confirmEl.parentNode) confirmEl.parentNode.removeChild(confirmEl);
    confirmEl = null;
  }

  function acceptConfirm() {
    var fn = confirmOnAccept;
    closeConfirm();
    playUiTick(true);
    if (typeof fn === "function") fn();
  }

  function cancelConfirm() {
    if (!confirmOpen) return;
    playUiTick(false);
    closeConfirm();
  }

  // opts: { title, sub, tone: "restart" | "exit", acceptLabel, onAccept }
  function openConfirm(opts) {
    closeConfirm();
    var o = opts || {};
    confirmOpen = true;
    confirmOnAccept = o.onAccept || null;
    if (window.CMR.TouchControls && window.CMR.TouchControls.releaseAll) window.CMR.TouchControls.releaseAll();
    confirmEl = document.createElement("div");
    confirmEl.id = "cr-confirm-root";
    confirmEl.className = "cr-confirm-backdrop";
    confirmEl.innerHTML = [
      '<div class="cr-confirm-card tone-' + (o.tone === "exit" ? "exit" : "restart") + '" role="alertdialog" aria-modal="true" aria-labelledby="cr-confirm-title" aria-describedby="cr-confirm-sub" tabindex="-1">',
      '  <div class="cr-confirm-kicker">STAGEMETRY // CONFIRMAR</div>',
      '  <h3 class="cr-confirm-title" id="cr-confirm-title">' + (o.title || "¿CONFIRMAR?") + '</h3>',
      '  <p class="cr-confirm-sub" id="cr-confirm-sub">' + (o.sub || "") + '</p>',
      '  <div class="cr-confirm-actions">',
      '    <button type="button" class="cr-confirm-btn cancel" id="btn-confirm-cancel"><span>CANCELAR</span><kbd>ESC</kbd></button>',
      '    <button type="button" class="cr-confirm-btn accept" id="btn-confirm-accept"><span>' + (o.acceptLabel || "ACEPTAR") + '</span><kbd>ENTER</kbd></button>',
      '  </div>',
      '</div>'
    ].join("\n");
    document.body.appendChild(confirmEl);
    confirmEl.addEventListener("click", function (e) { if (e.target === confirmEl) cancelConfirm(); });
    document.getElementById("btn-confirm-cancel").addEventListener("click", cancelConfirm);
    document.getElementById("btn-confirm-accept").addEventListener("click", acceptConfirm);
    var card = confirmEl.querySelector(".cr-confirm-card");
    if (card && card.focus) { try { card.focus(); } catch (e) {} }
  }

  // Mientras el modal está abierto captura el teclado: ESC = CANCELAR, ENTER = ACEPTAR.
  // Corta la propagación para que ESC no cierre también el menú de pausa.
  window.addEventListener("keydown", function (e) {
    if (!confirmOpen) return;
    if (e.key === "Tab") return;
    e.stopImmediatePropagation();
    e.preventDefault();
    if (e.repeat) return;
    if (e.key === "Escape" || e.code === "Escape") cancelConfirm();
    else if (e.key === "Enter" || e.code === "Enter" || e.code === "NumpadEnter") acceptConfirm();
  }, true);

  function isRaceInProgress() {
    var SM = window.CMR.StageManager;
    if (!SM) return true;
    if (SM.isStageFinished && SM.isStageFinished()) return false;
    return true;
  }

  /* ----------------------------------------------------------
     v5.119 — Selectores de DIFICULTAD (FÁCIL | MEDIO | DIFÍCIL)
     y VUELTAS (1 | 2 | 3 | 5 | 10), guardados en localStorage.
     ---------------------------------------------------------- */
  function raceDiffButtons() {
    var S = window.CMR.Storage;
    if (!S || !S.DIFFICULTY_ORDER) return "";
    var cur = S.getDifficulty(), h = "";
    for (var i = 0; i < S.DIFFICULTY_ORDER.length; i++) {
      var d = S.DIFFICULTY_DEFS[S.DIFFICULTY_ORDER[i]];
      h += '<button type="button" class="cr-rs-btn diff-' + d.id + (d.id === cur ? ' active' : '') + '" data-pick-gdiff="' + d.id + '" aria-pressed="' + (d.id === cur ? 'true' : 'false') + '" title="' + d.desc + '">' + d.name + '</button>';
    }
    return h;
  }

  function raceLapButtons() {
    var S = window.CMR.Storage;
    if (!S || !S.LAP_OPTIONS) return "";
    var cur = S.getCircuitLaps(), h = "";
    for (var i = 0; i < S.LAP_OPTIONS.length; i++) {
      var n = S.LAP_OPTIONS[i];
      h += '<button type="button" class="cr-rs-btn lap' + (n === cur ? ' active' : '') + '" data-pick-laps="' + n + '" aria-pressed="' + (n === cur ? 'true' : 'false') + '" title="' + n + (n === 1 ? ' vuelta' : ' vueltas') + '">' + n + '</button>';
    }
    return h;
  }

  function raceDiffHint() {
    var S = window.CMR.Storage;
    if (!S || !S.getDifficultyDef) return "";
    var d = S.getDifficultyDef(S.getDifficulty());
    return (d.maxKmh === null) ? ("RIVALES " + d.minKmh + " KM/H A VEL. MÁXIMA REAL") : ("RIVALES " + d.minKmh + "–" + d.maxKmh + " KM/H");
  }

  // Tiempo de referencia ORO ajustado a la dificultad y a las vueltas elegidas.
  function goldFor(stage) {
    if (!stage) return null;
    if (window.CMR.Storage && window.CMR.Storage.getTargetTimes) return window.CMR.Storage.getTargetTimes(stage).gold;
    return stage.targetTimes ? stage.targetTimes.gold : null;
  }

  function syncChampDifficulty() {
    var CH = window.CMR.Championship;
    if (CH && CH.fromGlobalDifficulty) selDifficulty = CH.fromGlobalDifficulty();
  }

  // Iconografía vectorial SVG limpia (cero emojis genéricos)
  var ICONS = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="square"><path d="M3 11L12 3l9 8"/><path d="M5 10v10h14V10"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="square"><path d="M6 4h12v5a6 6 0 0 1-12 0V4z"/><path d="M6 6H3v3a3 3 0 0 0 3 3"/><path d="M18 6h3v3a3 3 0 0 1-3 3"/><path d="M12 15v5"/><path d="M8 20h8"/></svg>',
    flag: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="square"><path d="M4 21V4"/><path d="M4 5h14l-2.5 4.5L18 14H4"/></svg>',
    chrono: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="square"><circle cx="12" cy="13" r="8"/><path d="M9 2h6"/><path d="M12 13l4-4"/><path d="M12 5V2"/></svg>',
    car: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="square"><path d="M3 14l2-5h14l2 5v4H3v-4z"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/><path d="M6 14h12"/></svg>',
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="square"><path d="M4 20h16"/><rect x="6" y="11" width="3" height="9"/><rect x="11" y="6" width="3" height="14"/><rect x="16" y="14" width="3" height="6"/></svg>',
    sliders: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="square"><path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/><rect x="7" y="4" width="3" height="4" fill="currentColor"/><rect x="14" y="10" width="3" height="4" fill="currentColor"/><rect x="9" y="16" width="3" height="4" fill="currentColor"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2.2" stroke-linecap="square"><polygon points="6,4 20,12 6,20" fill="currentColor"/></svg>'
  };

  // Genera un mapa vectorial SVG + perfil de elevación real desde `stage.controlPoints`
  function buildStageTelemetrySvg(stageDef) {
    if (!stageDef || !stageDef.controlPoints || stageDef.controlPoints.length < 4) {
      return '<div style="font-family:var(--font-mono);font-size:10px;color:#8e96a4;">PROVING GROUND // CIRCUITO MIXTO</div>';
    }
    var pts = stageDef.controlPoints;
    var minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    var minY = Infinity, maxY = -Infinity;
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      if (p.x < minX) minX = p.x; if (p.x > maxX) maxX = p.x;
      if (p.z < minZ) minZ = p.z; if (p.z > maxZ) maxZ = p.z;
      if (p.y < minY) minY = p.y; if (p.y > maxY) maxY = p.y;
    }
    var spanX = Math.max(10, maxX - minX);
    var spanZ = Math.max(10, maxZ - minZ);
    var spanY = Math.max(4, maxY - minY);
    var scale = Math.min(180 / spanX, 74 / spanZ);
    var offX = 110 - (spanX * scale) * 0.5;
    var offZ = 44 - (spanZ * scale) * 0.5;

    var pathPts = [];
    var elevPts = [];
    for (var k = 0; k < pts.length; k++) {
      var sx = offX + (pts[k].x - minX) * scale;
      var sz = offZ + (pts[k].z - minZ) * scale;
      pathPts.push(sx.toFixed(1) + "," + sz.toFixed(1));
      var ex = 10 + (k / (pts.length - 1)) * 200;
      var ey = 112 - ((pts[k].y - minY) / spanY) * 18;
      elevPts.push(ex.toFixed(1) + "," + ey.toFixed(1));
    }
    var pStart = pathPts[Math.min(3, pathPts.length - 1)].split(",");
    var pEnd   = pathPts[Math.max(0, pathPts.length - 7)].split(",");

    return [
      '<svg viewBox="0 0 220 124" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" fill="none">',
      '  <line x1="10" y1="24" x2="210" y2="24" stroke="rgba(255,255,255,0.06)" stroke-width="1"/>',
      '  <line x1="10" y1="56" x2="210" y2="56" stroke="rgba(255,255,255,0.06)" stroke-width="1"/>',
      '  <line x1="10" y1="88" x2="210" y2="88" stroke="rgba(255,255,255,0.14)" stroke-width="1"/>',
      '  <polyline points="' + pathPts.join(" ") + '" stroke="rgba(255,255,255,0.22)" stroke-width="5.5" stroke-linejoin="round" stroke-linecap="round"/>',
      '  <polyline points="' + pathPts.join(" ") + '" stroke="#f4f2ec" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>',
      '  <circle cx="' + pStart[0] + '" cy="' + pStart[1] + '" r="3.8" fill="#22c55e"/>',
      '  <circle cx="' + pEnd[0] + '" cy="' + pEnd[1] + '" r="3.8" fill="#e02828"/>',
      '  <polyline points="10,118 ' + elevPts.join(" ") + ' 210,118" fill="rgba(200,30,30,0.24)" stroke="none"/>',
      '  <polyline points="' + elevPts.join(" ") + '" stroke="#e02828" stroke-width="1.8"/>',
      '</svg>'
    ].join("");
  }

  function computeStageElevationStats(stageDef) {
    if (!stageDef || !stageDef.controlPoints || stageDef.controlPoints.length < 2) {
      return { minY: 0, maxY: 0, deltaY: 0 };
    }
    var pts = stageDef.controlPoints;
    var minY = Infinity, maxY = -Infinity;
    for (var i = 0; i < pts.length; i++) {
      if (pts[i].y < minY) minY = pts[i].y;
      if (pts[i].y > maxY) maxY = pts[i].y;
    }
    var netY = pts[pts.length - 1].y - pts[0].y;
    return { minY: Math.round(minY), maxY: Math.round(maxY), deltaY: Math.round(netY) };
  }

  // ==========================================================
  // v5.6 — Selector de tramos en carrusel de pósters
  // ==========================================================
  var scLastScroll = -1;      // posición del carrusel antes de redibujar (para deslizar, no saltar)
  var scLastFilter = "";
  var scTouching = false;
  var scWheelAt = 0;

  function carouselStages(mode) {
    var SC = window.CMR.StageCarousel;
    var all = window.CMR.StageData ? (window.CMR.StageData.getOrderedStages ? window.CMR.StageData.getOrderedStages() : window.CMR.StageData.STAGES) : [];
    var list = SC.filterStages(all, activeCountryFilter);
    var ids = [];
    for (var i = 0; i < list.length; i++) ids.push(list[i].id);
    if (mode !== "timetrial" && activeCountryFilter === "all") ids.push("proving_ground");
    return { list: list, ids: ids };
  }

  function resolveSelectedStageId() {
    if (selStageId === "proving_ground") return "proving_ground";
    var rawSel = String(selStageId || "fi_ss1");
    var cleanId = (rawSel.slice(-4) === "_rev") ? rawSel.slice(0, -4) : rawSel;
    return selStageReversed ? (cleanId + "_rev") : cleanId;
  }

  function renderStageCarousel(mode) {
    var SC = window.CMR.StageCarousel;
    var isTrial = (mode === "timetrial");
    var set = carouselStages(mode);
    if (set.ids.indexOf(selStageId) < 0 && set.ids.length) {
      selStageId = set.ids[0];
      if (!userLockedWeather) {
        var first = window.CMR.StageData.getStageById(selStageId);
        if (first && first.defaultWeather) selWeatherId = first.defaultWeather;
      }
    }
    var stBase = (selStageId !== "proving_ground") ? window.CMR.StageData.getStageById(selStageId) : null;
    var st = (stBase && selStageReversed && window.CMR.StageData.getStageInDirection)
      ? window.CMR.StageData.getStageInDirection(selStageId, true)
      : stBase;
    var ctry = st ? window.CMR.StageData.getCountry(st.country) : null;

    var tabs = "";
    for (var t = 0; t < SC.COUNTRY_TABS.length; t++) {
      var tab = SC.COUNTRY_TABS[t];
      tabs += '<button class="cr-sc-ctab' + (activeCountryFilter === tab[0] ? ' active' : '') + '" data-sa-country="' + tab[0] + '">' + tab[1] + '</button>';
    }

    var cards = "";
    for (var i = 0; i < set.ids.length; i++) {
      var id = set.ids[i];
      var baseItem = (id === "proving_ground") ? null : set.list[i];
      var item = (baseItem && selStageReversed && window.CMR.StageData.getStageInDirection)
        ? window.CMR.StageData.getStageInDirection(baseItem.id, true)
        : baseItem;
      var iCtry = item ? window.CMR.StageData.getCountry(item.country) : null;
      var iBest = (item && window.CMR.Storage) ? window.CMR.Storage.getBestTime(item.id) : null;
      var itemSurf = (item && item.surface) ? item.surface : (iCtry ? iCtry.surface : "gravel");
      var wSelObj = (window.CMR.StageData && window.CMR.StageData.getWeather) ? window.CMR.StageData.getWeather(selWeatherId, item ? item.country : null) : null;
      var effSurfLbl = item
        ? ((wSelObj && wSelObj.surfaceMode === "snow") ? "NIEVE" : ((wSelObj && wSelObj.surfaceMode === "rain" && itemSurf !== "tarmac") ? "BARRO" : SC.surfaceLabel(itemSurf)))
        : "MIXTA";
      var foot = item
        ? '<span>' + (item.approxLengthKm || 5.0) + ' KM · ' + effSurfLbl + '</span>' +
          '<span class="' + (iBest ? 'rec' : 'gold') + '">' + (iBest ? 'RÉCORD ' + formatTime(iBest) : 'ORO ' + formatTime(goldFor(item))) + '</span>'
        : '<span>CIRCUITO · MIXTA</span><span>LIBRE</span>';
      var ribbonTxt = item ? SC.ribbonFor(baseItem) : "PRUEBAS";
      var ribKind = (item && SC.ribbonClassFor) ? SC.ribbonClassFor(baseItem) : "";
      cards += '<div class="cr-sc-card' + (id === selStageId ? ' active' : '') + '" role="button" tabindex="0" data-sc-stage="' + id + '" data-country="' + (item ? item.country : 'test') + '">' +
        '<div class="cr-sc-card-head"><small>' + (baseItem ? baseItem.code : 'TEST') + (selStageReversed && baseItem ? ' · VUELTA' : '') + '</small><strong>' + (baseItem ? baseItem.name : 'PISTA DE PRUEBAS') + '</strong></div>' +
        '<div class="cr-sc-card-body">' + SC.posterSvg(item) + '<i class="cr-sc-ribbon' + (ribKind ? ' ' + ribKind : '') + '">' + ribbonTxt + '</i></div>' +
        '<div class="cr-sc-card-foot">' + foot + '</div>' +
        '</div>';
    }

    var SDm = window.CMR.StageData;
    var pwM = (SDm && SDm.parseWeather) ? SDm.parseWeather(selWeatherId) : { time: "day", cond: "clear" };
    var tOrdM = (SDm && SDm.TIME_ORDER) || ["day", "sunset", "night"];
    var cOrdM = (SDm && SDm.COND_ORDER) || ["clear", "overcast", "fog", "rain", "storm", "snowy", "snow"];
    var tLblM = (SDm && SDm.TIME_LABELS) || { day: "DÍA", sunset: "ATARDECER", night: "NOCHE" };
    var cLblM = (SDm && SDm.COND_LABELS) || { clear: "DESPEJADO", overcast: "NUBLADO", fog: "NEBLINA", rain: "LLUVIA", storm: "TORMENTA", snowy: "NEVADO", snow: "NEVANDO" };
    var wHtml = '<div class="cr-sc-wrow">';
    wHtml += '<button class="cr-sc-wbtn cr-sc-dir' + (selStageReversed ? ' active' : '') + '" id="btn-sc-dir" title="Invertir sentido del tramo">SENTIDO: ' + (selStageReversed ? 'VUELTA' : 'IDA') + '</button>';
    wHtml += '<button class="cr-sc-wbtn' + (!userLockedWeather ? ' active' : '') + '" data-pick-weather="auto" title="Usar el clima original de cada tramo">AUTO</button>';
    wHtml += '<span class="cr-sc-wsep" aria-hidden="true"></span>';
    for (var tiM = 0; tiM < tOrdM.length; tiM++) {
      var tkM = tOrdM[tiM];
      var isActT = userLockedWeather ? (pwM.time === tkM) : false;
      var isDefT = (!userLockedWeather && pwM.time === tkM);
      wHtml += '<button class="cr-sc-wbtn' + (isActT ? ' active' : (isDefT ? ' is-default' : '')) + '" data-pick-time="' + tkM + '">' + tLblM[tkM] + '</button>';
    }
    wHtml += '</div><div class="cr-sc-wrow">';
    for (var ciM = 0; ciM < cOrdM.length; ciM++) {
      var ckM = cOrdM[ciM];
      var isActC = userLockedWeather ? (pwM.cond === ckM) : false;
      var isDefC = (!userLockedWeather && pwM.cond === ckM);
      wHtml += '<button class="cr-sc-wbtn' + (isActC ? ' active' : (isDefC ? ' is-default' : '')) + '" data-pick-cond="' + ckM + '">' + cLblM[ckM] + '</button>';
    }
    wHtml += '</div>';

    // v5.119 — DIFICULTAD siempre visible antes de largar; VUELTAS solo en circuitos cerrados.
    var isCircSel = !!(st && (st.isCircuit || st.closed));
    var raceRow = [
      '  <div class="cr-sc-race">',
      '    <div class="cr-rs-group"><span class="cr-rs-label">DIFICULTAD</span><div class="cr-rs-seg" role="group" aria-label="Dificultad">' + raceDiffButtons() + '</div></div>',
      (isCircSel
        ? '    <div class="cr-rs-group"><span class="cr-rs-label">VUELTAS</span><div class="cr-rs-seg" role="group" aria-label="Vueltas">' + raceLapButtons() + '</div></div>'
        : ''),
      '    <span class="cr-rs-hint">' + (isCircSel ? raceDiffHint() : 'AJUSTA LOS TIEMPOS DE REFERENCIA') + '</span>',
      '  </div>'
    ].join("\n");

    return [
      '<div class="cr-sc" data-country="' + (st ? st.country : 'test') + '">',
      '  <div class="cr-sc-top">',
      '    <div class="cr-sc-crumb">' + (isTrial ? 'CONTRARRELOJ' : 'TRAMO RÁPIDO') + ' <i>/</i> <b>' + (ctry ? ctry.name : 'PISTA DE PRUEBAS') + '</b></div>',
      '    <div class="cr-sc-ctabs">' + tabs + '</div>',
      '  </div>',
      '  <div class="cr-sc-mid">',
      '    <button class="cr-sc-arrow" data-sc-step="-1" aria-label="Tramo anterior">&#8249;</button>',
      '    <div class="cr-sc-track" id="cr-sc-track">' + cards + '</div>',
      '    <button class="cr-sc-arrow" data-sc-step="1" aria-label="Tramo siguiente">&#8250;</button>',
      '  </div>',
      '  <div class="cr-sc-info"><b>' + SC.counter(set.ids, selStageId) + '</b><span>' + (st ? st.subtitle : 'Circuito cerrado con tierra, asfalto, nieve y una recta larga.') + '</span></div>',
      raceRow,
      '  <div class="cr-sc-bar">',
      '    <div class="cr-sc-weather">' + wHtml + '</div>',
      '    <div class="cr-sc-actions">',
      '      <button class="cr-sc-btn run" id="' + (isTrial ? 'btn-start-tt' : 'btn-start-quick') + '">CORRER ETAPA</button>',
      '      <button class="cr-sc-btn" id="btn-open-setup-q">PUESTA A PUNTO</button>',
      '      <button class="cr-sc-btn" id="btn-sa-vehicles">CAMBIAR VEHÍCULO</button>',
      '      <button class="cr-sc-btn" id="btn-rec-back">VOLVER</button>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join("\n");
  }

  function pickCarouselStage(id) {
    if (!id || id === selStageId) return;
    playUiTick(false);
    setSelectedStage(id);
    if (!userLockedWeather && id !== "proving_ground" && window.CMR.StageData) {
      selWeatherId = window.CMR.StageData.getStageById(id).defaultWeather || "day";
    }
    renderMainMenu();
  }

  function stepCarouselStage(delta) {
    if (!window.CMR.StageCarousel) return;
    var set = carouselStages(activeSection);
    pickCarouselStage(window.CMR.StageCarousel.step(set.ids, selStageId, delta));
  }

  function bindStageCarousel() {
    var track = document.getElementById("cr-sc-track");
    if (!track) { scLastScroll = -1; return; }
    var active = track.querySelector(".cr-sc-card.active");
    var target = active ? (active.offsetLeft + active.offsetWidth * 0.5 - track.clientWidth * 0.5) : 0;
    var keep = (scLastScroll >= 0 && scLastFilter === activeCountryFilter + "|" + activeSection);
    track.scrollLeft = keep ? scLastScroll : target;
    if (keep && Math.abs(scLastScroll - target) > 2 && track.scrollTo) {
      try { track.scrollTo({ left: target, behavior: "smooth" }); } catch (e) { track.scrollLeft = target; }
    }
    scLastFilter = activeCountryFilter + "|" + activeSection;
    scLastScroll = target;

    // Si la pantalla cambia de tamaño (giro del celular, barra del navegador), la tarjeta elegida vuelve al centro.
    if (window.ResizeObserver) {
      var roFirst = true;
      new ResizeObserver(function () {
        if (roFirst) { roFirst = false; }
        var a2 = track.querySelector(".cr-sc-card.active");
        if (!a2 || scTouching) return;
        var t2 = a2.offsetLeft + a2.offsetWidth * 0.5 - track.clientWidth * 0.5;
        if (Math.abs(t2 - scLastScroll) > 2 && Math.abs(track.scrollLeft - scLastScroll) < 3) { track.scrollLeft = t2; scLastScroll = t2; }
      }).observe(track);
    }

    var scCards = rootEl.querySelectorAll("[data-sc-stage]"), scArrows = rootEl.querySelectorAll("[data-sc-step]"), bi;
    for (bi = 0; bi < scCards.length; bi++) scCards[bi].addEventListener("click", function () { pickCarouselStage(this.getAttribute("data-sc-stage")); });
    for (bi = 0; bi < scArrows.length; bi++) scArrows[bi].addEventListener("click", function () { stepCarouselStage(parseInt(this.getAttribute("data-sc-step"), 10)); });

    track.addEventListener("wheel", function (e) {
      e.preventDefault();
      var now = Date.now();
      if (now - scWheelAt < 170) return;
      var d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(d) < 4) return;
      scWheelAt = now;
      stepCarouselStage(d > 0 ? 1 : -1);
    }, { passive: false });

    // Deslizar con el dedo: al frenar, queda elegida la tarjeta del centro.
    var settle = null;
    track.addEventListener("touchstart", function () { scTouching = true; }, { passive: true });
    track.addEventListener("scroll", function () {
      scLastScroll = track.scrollLeft;
      if (!scTouching) return;
      if (settle) clearTimeout(settle);
      settle = setTimeout(function () {
        scTouching = false;
        var mid = track.scrollLeft + track.clientWidth * 0.5, bestEl = null, bestD = Infinity;
        var els = track.querySelectorAll(".cr-sc-card");
        for (var i = 0; i < els.length; i++) {
          var dd = Math.abs(els[i].offsetLeft + els[i].offsetWidth * 0.5 - mid);
          if (dd < bestD) { bestD = dd; bestEl = els[i]; }
        }
        if (bestEl) pickCarouselStage(bestEl.getAttribute("data-sc-stage"));
      }, 180);
    }, { passive: true });
  }

  function renderServiceAreaPanel(mode) {
    if (window.CMR.StageCarousel && window.CMR.StageData) return renderStageCarousel(mode);
    var isTrial = (mode === "timetrial");
    if (isTrial && selStageId === "proving_ground") selStageId = "ar_ss1";

    var allStages = window.CMR.StageData ? (window.CMR.StageData.getOrderedStages ? window.CMR.StageData.getOrderedStages() : window.CMR.StageData.STAGES) : [];
    var st = (selStageId !== "proving_ground" && window.CMR.StageData)
      ? window.CMR.StageData.getStageById(selStageId)
      : null;
    var ctry = (st && window.CMR.StageData) ? window.CMR.StageData.getCountry(st.country) : null;
    var best = (st && window.CMR.Storage) ? window.CMR.Storage.getBestTime(st.id) : null;
    var stIsCirc = !!(st && (st.isCircuit || st.closed || st.country === "circuit"));
    var hasG = !!(st && !stIsCirc && window.CMR.Storage && window.CMR.Storage.hasGhost(st.id));
    var elev = computeStageElevationStats(st);
    var deltaStr = (elev.deltaY >= 0 ? "+" : "") + elev.deltaY + "M";

    var nBr = st && st.bridges ? st.bridges.length : 0;
    var nTn = st && st.tunnels ? st.tunnels.length : 0;
    var nFd = st && st.fords ? st.fords.length : 0;
    var nIc = st && st.icePatches ? st.icePatches.length : 0;
    var featParts = [];
    if (nBr) featParts.push(nBr + " PUENTE" + (nBr > 1 ? "S" : ""));
    if (nTn) featParts.push(nTn + " TÚNEL" + (nTn > 1 ? "ES" : ""));
    if (nFd) featParts.push(nFd + " VADO" + (nFd > 1 ? "S" : ""));
    if (nIc) featParts.push(nIc + " HIELO");
    var featSummary = featParts.length ? featParts.join(" • ") : "CIRCUITO MIXTO";

    var cTabs = [
      ["all", "TODOS"], ["argentina", "AR"], ["finland", "FI"],
      ["sweden", "SE"], ["spain", "ES"], ["monaco", "MC"],
      ["uk", "UK"], ["japan", "JP"], ["usa", "US"],
      ["australia", "AU"], ["greece", "GR"], ["germany", "DE"],
      ["portugal", "PT"], ["italy", "IT"]
    ];
    var cTabsHtml = '<div class="cr-country-tabs">';
    for (var ct = 0; ct < cTabs.length; ct++) {
      cTabsHtml += '<button class="cr-country-tab' + (activeCountryFilter === cTabs[ct][0] ? ' active' : '') + '" data-sa-country="' + cTabs[ct][0] + '">' + cTabs[ct][1] + '</button>';
    }
    cTabsHtml += '</div>';

    var listHtml = '<div class="cr-stage-list">';
    for (var i = 0; i < allStages.length; i++) {
      var item = allStages[i];
      if (activeCountryFilter !== "all" && item.country !== activeCountryFilter) continue;
      var iBest = window.CMR.Storage ? window.CMR.Storage.getBestTime(item.id) : null;
      var iIsCirc = !!(item && (item.isCircuit || item.closed || item.country === "circuit"));
      var iGhost = !iIsCirc && window.CMR.Storage && window.CMR.Storage.hasGhost(item.id);
      listHtml += '<div class="cr-stage-row' + (item.id === selStageId ? ' selected' : '') + '" data-pick-stage="' + item.id + '">' +
        '<div class="cr-stage-row-main"><strong>' + item.name + '</strong><span>' + item.code + ' // ' + (item.approxLengthKm || 5.0) + ' KM' + (item.variantLabel ? ' · ' + item.variantLabel : '') + (iGhost ? ' · FANTASMA' : '') + '</span></div>' +
        '<div class="cr-stage-row-right"><b>' + (iBest ? formatTime(iBest) : formatTime(goldFor(item))) + '</b><small>' + (iBest ? 'RÉCORD' : 'ORO') + '</small></div>' +
        '</div>';
    }
    if (!isTrial && activeCountryFilter === "all") {
      listHtml += '<div class="cr-stage-row' + (selStageId === "proving_ground" ? ' selected' : '') + '" data-pick-stage="proving_ground">' +
        '<div class="cr-stage-row-main"><strong>PROVING GROUND MIXTO</strong><span>TEST // GRAVA • ASFALTO • NIEVE</span></div>' +
        '<div class="cr-stage-row-right"><b>LIBRE</b><small>PRUEBAS</small></div>' +
        '</div>';
    }
    listHtml += '</div>';

    var wOrder = window.CMR.StageData ? window.CMR.StageData.WEATHER_ORDER : [];
    var wHtml = '<div class="cr-field-label" style="margin-bottom:5px;">CONDICIÓN CLIMÁTICA</div><div class="cr-weather-row" style="margin-bottom:0;">';
    for (var w = 0; w < wOrder.length; w++) {
      var wd = window.CMR.StageData.getWeather(wOrder[w]);
      wHtml += '<button class="cr-pill-btn' + (wd.id === selWeatherId ? ' active' : '') + '" data-pick-weather="' + wd.id + '">' + wd.name + '</button>';
    }
    wHtml += '</div>';

    return [
      '<div class="cr-sa-grid">',
      '  <div class="cr-sa-hero">',
      '    <div>',
      '      <div class="cr-sa-hero-top">',
      '        <div>',
      '          <div class="cr-sa-country">' + (ctry ? ctry.name + ' // ' + st.code : 'TEST CIRCUIT') + (isTrial ? ' // CONTRARRELOJ' : '') + '</div>',
      '          <div class="cr-sa-stage-name">' + (st ? st.name : 'PROVING GROUND MIXTO') + '</div>',
      '        </div>',
      '        <span class="cr-tag ' + (hasG ? 'ghost' : 'red') + '">' + (hasG ? 'CON FANTASMA' : (ctry ? ctry.surface.toUpperCase() : 'MIXTO')) + '</span>',
      '      </div>',
      '      <div class="cr-sa-sub">' + (st ? st.subtitle : 'Circuito cerrado con secciones de grava, asfalto, nieve y recta de 230 km/h.') + '</div>',
      '      <div class="cr-sa-telemetry-box">',
      '        <div class="cr-sa-svg-header"><span>TRAZADO &amp; ALTIMETRÍA</span><b>' + elev.minY + 'M .. ' + elev.maxY + 'M (' + deltaStr + ')</b></div>',
      '        ' + buildStageTelemetrySvg(st),
      '      </div>',
      '      <div class="cr-sa-metrics">',
      '        <div><span>LONGITUD</span><strong>' + (st ? st.approxLengthKm + ' KM' : 'CIRCUITO') + '</strong></div>',
      '        <div><span>SUPERFICIE</span><strong>' + (ctry ? ctry.surface.toUpperCase() : 'MIXTA') + '</strong></div>',
      '        <div><span>DESNIVEL</span><strong>' + deltaStr + '</strong></div>',
      '        <div><span>CLIMA</span><strong>' + selWeatherId.toUpperCase() + '</strong></div>',
      '      </div>',
      '      <div class="cr-sa-targets">',
      '        <span>' + featSummary + '</span>',
      '        <span>' + (st ? 'ORO <b class="gold">' + formatTime(goldFor(st)) + '</b>' + (best ? ' // TUYO <b class="rec">' + formatTime(best) + '</b>' : '') : 'MODO LIBRE') + '</span>',
      '      </div>',
      '    </div>',
      '    <div class="cr-sa-action-strip">',
      '      <button class="cr-sa-act race" id="' + (isTrial ? 'btn-start-tt' : 'btn-start-quick') + '">' + ICONS.play + (isTrial ? ' CONTRARRELOJ' : ' CORRER TRAMO') + '</button>',
      '      <button class="cr-sa-act" id="btn-open-setup-q">' + ICONS.sliders + ' PUESTA A PUNTO</button>',
      '      <button class="cr-sa-act" id="btn-sa-vehicles">' + ICONS.car + ' VEHÍCULO</button>',
      '    </div>',
      '  </div>',
      '  <div class="cr-sa-right">',
      '    <div class="cr-field-label" style="margin-bottom:5px;">SELECCIONAR ETAPA POR PAÍS</div>',
      '    ' + cTabsHtml,
      '    ' + listHtml,
      '    ' + wHtml,
      '  </div>',
      '</div>'
    ].join("\n");
  }

  // Logotipo vectorial oficial de STAGEMETRY (v6.2.9)
  function buildChronoWordmarkSvg() {
    return '<img class="cr-wordmark-svg" src="assets/logo-wordmark-v3.svg" alt="STAGEMETRY" width="916" height="276" draggable="false" onerror="this.style.display=\x27none\x27;if(this.nextElementSibling)this.nextElementSibling.style.display=\x27block\x27;" /><span class="cr-wordmark-fb" style="display:none">STAGE<b>METRY</b></span>';
  }

  function injectStyles() {
    if (document.getElementById("cmr-v2-p5-styles")) return;
    var s = document.createElement("style");
    s.id = "cmr-v2-p5-styles";
    s.textContent = [
      /* HUD en pista limpio: el menú de pausa se abre directamente con [ESC] */

      /* Delta en vivo del Auto Fantasma dentro del panel del cronómetro */
      ".ghost-delta-row { display: flex; justify-content: space-between; margin-top: 5px; padding-top: 4px; border-top: 1px solid rgba(255,255,255,0.12); font-family: var(--font-mono); font-size: 11px; }",
      ".ghost-delta-row.fast { color: #7ef2ad; }",
      ".ghost-delta-row.slow { color: #ff8585; }",

      ".new-record-banner { background: rgba(200, 30, 30, 0.12); border: 1px solid #c81e1e; border-left: 4px solid #c81e1e; color: #9f1515; text-align: center; font-family: var(--font-mono); font-size: 11px; font-weight: 900; padding: 7px 12px; margin-bottom: 12px; letter-spacing: 1.2px; }",

      /* Semáforo de Largada — Estilo Cronómetro Industrial Stagemetry */
      "#cmr-countdown { position: fixed; inset: 0; z-index: 680; display: flex; flex-direction: column; align-items: center; justify-content: center; pointer-events: none; }",
      ".cd-stage-name { font-family: var(--font-mono); font-size: 13px; font-weight: 800; letter-spacing: 2.2px; color: #f6f4ee; background: #16181c; padding: 7px 18px; border-left: 4px solid #c81e1e; margin-bottom: 14px; text-transform: uppercase; }",
      ".cd-lights { display: flex; gap: 14px; background: rgba(22,24,28,0.94); border: 2px solid rgba(246,244,238,0.22); padding: 12px 22px; margin-bottom: 12px; }",
      ".cd-bulb { width: 26px; height: 26px; border-radius: 50%; background: rgba(255,255,255,0.12); border: 2px solid rgba(255,255,255,0.2); }",
      ".cd-bulb.red { background: #e02828; box-shadow: 0 0 18px rgba(224,40,40,0.85); }",
      ".cd-bulb.green { background: #22c55e; box-shadow: 0 0 22px rgba(34,197,94,0.85); }",
      ".cd-num { font-family: var(--font-display); font-size: 66px; font-weight: 900; font-style: italic; color: #f6f4ee; letter-spacing: 2px; text-shadow: 0 6px 26px rgba(0,0,0,0.82); transition: transform 0.14s ease-out; }",
      ".cd-hint { font-family: var(--font-mono); font-size: 11px; font-weight: 700; letter-spacing: 1.6px; color: rgba(246,244,238,0.82); background: rgba(10,12,16,0.78); padding: 5px 14px; border: 1px solid rgba(255,255,255,0.22); margin-top: 10px; text-transform: uppercase; }",
      "#cmr-race-loader { position: fixed; inset: 0; z-index: 920; background: #07090d; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 24px; color: #f6f4ee; }",
      "#cmr-race-loader.hidden { display: none; }",
      ".rl-kicker { font-family: var(--font-mono); font-size: 11px; font-weight: 700; letter-spacing: 2.2px; color: #e02828; }",
      ".rl-title { font-family: var(--font-display); font-size: clamp(24px, 5vw, 38px); font-weight: 800; font-style: italic; text-transform: uppercase; text-align: center; }",
      ".rl-bar { width: min(320px, 76vw); height: 4px; background: rgba(255,255,255,0.14); overflow: hidden; }",
      ".rl-fill { width: 0%; height: 100%; background: linear-gradient(90deg, #e02828 0%, #ffffff 50%, #e02828 100%); background-size: 200% 100%; animation: crLoadShimmer 1.4s linear infinite; transition: width 0.16s ease-out; }",
      ".rl-status-row { width: min(320px, 76vw); display: flex; align-items: center; justify-content: space-between; gap: 10px; }",
      ".rl-sub { display: inline-flex; align-items: center; gap: 8px; font-family: var(--font-mono); font-size: 11px; color: rgba(246,244,238,0.82); letter-spacing: 1.6px; font-weight: 700; text-transform: uppercase; }",
      ".rl-pct { font-family: var(--font-mono); font-size: 12px; color: #ffffff; font-weight: 800; font-variant-numeric: tabular-nums; }"
    ].join("\n");
    document.head.appendChild(s);
  }

  // Limpia la jerga de tablero ("01 // X", "A // B") de los textos visibles.
  function plainString(t) {
    return t.replace(/^(\s*)\d{2}\s*\/\/\s*/, "$1").replace(/\s*\/\/\s*/g, " · ");
  }
  function plainText(root) {
    if (!root || !document.createTreeWalker) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false), n;
    while ((n = w.nextNode())) {
      if (n.nodeValue.indexOf("//") !== -1) n.nodeValue = plainString(n.nodeValue);
    }
  }

  // Garaje, campeonato y pausa se arman en otros módulos: se limpian al insertarse.
  function watchOverlays() {
    if (!window.MutationObserver) return;
    var SEL = "#cmr-setup-overlay, #cmr-champ-overlay, #ui-overlay-root";
    new MutationObserver(function (list) {
      for (var i = 0; i < list.length; i++) {
        var added = list[i].addedNodes;
        for (var j = 0; j < added.length; j++) {
          var n = added[j];
          var host = n.nodeType === 1 ? n : n.parentNode;
          if (!host || !host.closest || !host.closest(SEL)) continue;
          if (n.nodeType === 3) { if (n.nodeValue.indexOf("//") !== -1) n.nodeValue = plainString(n.nodeValue); }
          else if (n.nodeType === 1) plainText(n);
        }
      }
    }).observe(document.body, { childList: true, subtree: true });
  }

  function applyParallaxTransform() {
    return;
    if (!rootEl) return;
    if (titleScreenOpen) {
      var tp = rootEl.querySelector(".cr-title-plane");
      if (tp) {
        tp.style.transform = "rotateY(" + (parallaxX * 3.2).toFixed(2) + "deg) rotateX(" + (-parallaxY * 2.2).toFixed(2) + "deg)";
      }
    }
  }

  function onMouseMoveParallax(e) {
    if (!menuOpen && !titleScreenOpen) return;
    parallaxX = ((e.clientX / Math.max(1, window.innerWidth)) - 0.5) * 2.0;
    parallaxY = ((e.clientY / Math.max(1, window.innerHeight)) - 0.5) * 2.0;
    applyParallaxTransform();
  }

  function startMenuOrbit() {
    stopMenuOrbit();
    if (!parallaxBound) {
      window.addEventListener("mousemove", onMouseMoveParallax, { passive: true });
      parallaxBound = true;
    }
    var orbitLastT = 0;
    function tick(tNow) {
      if (suspended || (!menuOpen && !titleScreenOpen) || !ctxRef || !ctxRef.renderer) return;
      menuOrbitRaf = requestAnimationFrame(tick);
      if (document.hidden) { orbitLastT = 0; return; }
      if (window.CMR.StudioShowroom) {
        if (titleScreenOpen && window.CMR.StudioShowroom.renderTitleFrame) {
          window.CMR.StudioShowroom.renderTitleFrame(tNow);
          return;
        }
        if (menuOpen && window.CMR.StudioShowroom.renderMenuFrame) {
          window.CMR.StudioShowroom.renderMenuFrame(tNow, activeSection);
          return;
        }
      }
      var oDt = (orbitLastT > 0 && tNow > 0) ? Math.min(0.05, Math.max(0.001, (tNow - orbitLastT) / 1000)) : (1 / 60);
      orbitLastT = tNow || 0;
      menuOrbitAngle += 0.0042 * (oDt * 60);
      var phys = ctxRef.physics;
      var r = 7.2;
      var ang = phys.heading + menuOrbitAngle;
      ctxRef.camera.position.set(
        phys.pos.x + Math.sin(ang) * r,
        phys.pos.y + 2.1,
        phys.pos.z + Math.cos(ang) * r
      );
      ctxRef.camera.lookAt(phys.pos.x, phys.pos.y + 0.42, phys.pos.z);
      ctxRef.renderer.render(ctxRef.scene, ctxRef.camera);
    }
    menuOrbitRaf = requestAnimationFrame(tick);
  }

  function stopMenuOrbit() {
    if (menuOrbitRaf) { cancelAnimationFrame(menuOrbitRaf); menuOrbitRaf = null; }
  }

  function showRaceLoader(title) {
    raceLoadingActive = true;
    var el = document.getElementById("cmr-race-loader");
    if (!el) {
      el = document.createElement("div");
      el.id = "cmr-race-loader";
      document.body.appendChild(el);
    }
    el.innerHTML = '<div class="rl-title">' + (title || "STAGEMETRY") + '</div>' +
      '<div class="rl-bar"><div class="rl-fill" id="cmr-rl-fill"></div></div>' +
      '<div class="rl-status-row"><div class="rl-sub"><span class="cr-load-spin" aria-hidden="true"></span><span>CARGANDO</span></div><div class="rl-pct" id="cmr-rl-pct">0%</div></div>';
    el.classList.remove("hidden");
  }

  function setRaceLoaderProgress(pct) {
    var v = Math.max(0, Math.min(100, Math.round(pct)));
    var fill = document.getElementById("cmr-rl-fill");
    var pctNode = document.getElementById("cmr-rl-pct");
    if (fill) fill.style.width = v + "%";
    if (pctNode) pctNode.textContent = v + "%";
  }

  function hideRaceLoader() {
    raceLoadingActive = false;
    var el = document.getElementById("cmr-race-loader");
    if (el) el.classList.add("hidden");
  }

  function launchStageWithLoader(title, loadFn) {
    if (!ctxRef) { if (loadFn) loadFn(); return; }
    stopMenuOrbit();
    if (countdownRaf) { cancelAnimationFrame(countdownRaf); countdownRaf = null; }
    countdownActive = false;
    if (ctxRef.setStartHold) ctxRef.setStartHold(false);
    ctxRef.setPaused(true);
    showRaceLoader(title);
    setRaceLoaderProgress(12);
    // Pinta la pantalla de carga y avanza el porcentaje entre carga del tramo y calentamiento
    requestAnimationFrame(function () {
      setRaceLoaderProgress(28);
      requestAnimationFrame(function () {
        try {
          if (loadFn) loadFn();
        } catch (eL) {
          console.error("[CMR] Error en launchStageWithLoader:", eL);
        }
        setRaceLoaderProgress(76);
        requestAnimationFrame(function () {
          try {
            if (ctxRef.warmupScene) ctxRef.warmupScene();
          } catch (eW) {
            console.error("[CMR] Error en warmupScene:", eW);
          }
          setRaceLoaderProgress(100);
          setTimeout(function () {
            hideRaceLoader();
            startCountdown(title);
          }, 90);
        });
      });
    });
  }

  function startCountdown(title) {
    if (!ctxRef) return;
    if (countdownRaf) { cancelAnimationFrame(countdownRaf); countdownRaf = null; }
    countdownActive = true;

    // v5.38 — Motor VIVO durante 3-2-1 (freno retenido con `startHold`): la GPU calienta shaders
    // y el piloto puede acelerar en vacío para largar sin ningún tirón ni caída en LARGADA!
    if (ctxRef.setStartHold) ctxRef.setStartHold(true);
    ctxRef.camRig.snapTo(ctxRef.physics);
    ctxRef.setPaused(false);
    if (window.CMR.TouchControls && window.CMR.TouchControls.sync) window.CMR.TouchControls.sync();

    var cdEl = document.getElementById("cmr-countdown");
    if (!cdEl) {
      cdEl = document.createElement("div");
      cdEl.id = "cmr-countdown";
      document.body.appendChild(cdEl);
    }
    var isCircCd = !!(window.CMR.StageManager && window.CMR.StageManager.getCurrentStageDef && (window.CMR.StageManager.getCurrentStageDef() || {}).isCircuit);
    var totalBulbs = isCircCd ? 5 : 3;
    var bulbsHtml = "";
    for (var bi = 0; bi < totalBulbs; bi++) bulbsHtml += '<div class="cd-bulb"></div>';

    var isSplitCd = !!(window.CMR.SplitScreen && window.CMR.SplitScreen.isActive && window.CMR.SplitScreen.isActive());
    cdEl.classList.toggle("ss-cd-mode", isSplitCd);
    document.body.classList.toggle("cr-split-countdown", isSplitCd);
    cdEl.classList.remove("hidden");
    cdEl.innerHTML = '<div class="cd-stage-name">' + (title || "STAGEMETRY") + '</div>' +
      '<div class="cd-lights">' + bulbsHtml + '</div>' +
      '<div class="cd-num" id="cd-num-val" style="color:#f6f4ee;">' + totalBulbs + '</div>' +
      '<div class="cd-hint" id="cd-hint-val">ACELERÁ PARA LARGAR</div>';
    var bulbEls = cdEl.querySelectorAll(".cd-bulb");
    var numEl = document.getElementById("cd-num-val");
    var hintEl = document.getElementById("cd-hint-val");

    var steps = isCircCd ? [
      { n: "5", reds: 1, green: false, freq: 480 },
      { n: "4", reds: 2, green: false, freq: 480 },
      { n: "3", reds: 3, green: false, freq: 480 },
      { n: "2", reds: 4, green: false, freq: 480 },
      { n: "1", reds: 5, green: false, freq: 480 },
      { n: "LARGADA", reds: 0, green: true, freq: 980 }
    ] : [
      { n: "3", reds: 1, green: false, freq: 520 },
      { n: "2", reds: 2, green: false, freq: 520 },
      { n: "1", reds: 3, green: false, freq: 520 },
      { n: "LARGADA", reds: 0, green: true, freq: 980 }
    ];
    var STEP_MS = isCircCd ? 640 : 760;
    var goIdx = steps.length - 1;
    var lastShown = -1;
    var warmFrames = 0;
    var tStart = 0;

    function applyStep(idx) {
      var st = steps[idx];
      for (var b = 0; b < bulbEls.length; b++) {
        bulbEls[b].className = "cd-bulb" + (st.green ? " green" : (b < st.reds ? " red" : ""));
      }
      if (numEl) {
        numEl.textContent = st.n;
        numEl.style.color = st.green ? "#22c55e" : "#f6f4ee";
        numEl.style.transform = st.green ? "scale(1.12)" : "scale(1.0)";
      }
      if (hintEl) hintEl.style.display = st.green ? "none" : "";
      if (window.CMR.Events && window.CMR.Events.emit) {
        window.CMR.Events.emit("race:countdownStep", { reds: st.reds, green: st.green, total: totalBulbs });
      }
      if (window.CMR.SoundEngine && window.CMR.SoundEngine.playTone) {
        window.CMR.SoundEngine.playTone(st.freq, st.green ? 0.28 : 0.12, 0.16, 0);
      }
    }

    function tickCd(now) {
      if (menuOpen || titleScreenOpen || pauseOpen) {
        cdEl.classList.add("hidden");
        document.body.classList.remove("cr-split-countdown");
        countdownActive = false;
        countdownRaf = null;
        if (window.CMR.Events && window.CMR.Events.emit) {
          window.CMR.Events.emit("race:countdownStep", { reds: 0, green: false, total: totalBulbs });
        }
        if (ctxRef.setStartHold) ctxRef.setStartHold(false);
        return;
      }
      // Esperar 2 frames reales renderizados antes de iniciar el reloj para que nunca saltee el "3"
      if (warmFrames < 2) {
        warmFrames++;
        if (warmFrames === 2) tStart = now;
        countdownRaf = requestAnimationFrame(tickCd);
        return;
      }
      var elapsed = now - tStart;
      var idx = Math.min(goIdx, Math.floor(elapsed / STEP_MS));
      if (idx !== lastShown) {
        lastShown = idx;
        applyStep(idx);
        if (idx === goIdx) {
          countdownActive = false;
          if (ctxRef.setStartHold) ctxRef.setStartHold(false);
          countdownRaf = null;
          setTimeout(function () { if (!countdownActive) { cdEl.classList.add("hidden"); document.body.classList.remove("cr-split-countdown"); } }, 620);
          return;
        }
      }
      countdownRaf = requestAnimationFrame(tickCd);
    }
    countdownRaf = requestAnimationFrame(tickCd);
  }

  function launchQuickOrTrial(mode) {
    if (window.CMR.TVReplay && window.CMR.TVReplay.isPlaying && window.CMR.TVReplay.isPlaying()) window.CMR.TVReplay.stop(true);
    currentGameMode = mode;
    if (window.CMR.Championship) window.CMR.Championship.abandon();

    var launchStageId = resolveSelectedStageId();
    var crL = window.CMR.Career;
    if (crL && crL.isStageUnlocked && !crL.isStageUnlocked(launchStageId)) {
      if (window.CMR.CareerUI && window.CMR.CareerUI.notify) {
        window.CMR.CareerUI.notify("TRAMO BLOQUEADO", crL.getStageUnlockReason(launchStageId), "err");
      } else if (ctxRef && ctxRef.showToast) {
        ctxRef.showToast("BLOQUEADO: " + crL.getStageUnlockReason(launchStageId));
      }
      return;
    }
    if (crL && crL.setContext && (!crL.getContext() || crL.getContext().stageId !== launchStageId)) {
      crL.setContext({ type: mode, stageId: launchStageId });
    }
    if (crL && crL.syncSelectedCarWithEngine) crL.syncSelectedCarWithEngine();
    var st = (launchStageId !== "proving_ground" && window.CMR.StageData) ? window.CMR.StageData.getStageById(launchStageId) : null;
    var label = launchStageId === "proving_ground"
      ? "PISTA DE PRUEBAS"
      : ((mode === "timetrial" ? "CONTRARRELOJ // " : "") + (st ? st.code + " — " + st.name : "STAGEMETRY"));

    launchStageWithLoader(label, function () {
      closeMain(true);
      if (crL && crL.syncSelectedCarWithEngine) {
        crL.syncSelectedCarWithEngine();
      } else if (window.CMR.CarSpecs && window.CMR.GarageSetup && window.CMR.GarageSetup.selectCar && ctxRef && ctxRef.physics) {
        var selId = window.CMR.CarSpecs.getSelectedId();
        if (selId && (!ctxRef.physics.spec || ctxRef.physics.spec.id !== selId)) {
          window.CMR.GarageSetup.selectCar(selId, false, true);
        }
      }
      var launchIsCirc = !!(st && (st.isCircuit || st.closed || st.country === "circuit"));
      if (window.CMR.GhostSystem && !launchIsCirc) window.CMR.GhostSystem.setEnabled(true);
      if (window.CMR.StageManager) {
        window.CMR.StageManager.loadStage(launchStageId, selWeatherId, true);
      }
      if (window.CMR.DamageSystem) {
        window.CMR.DamageSystem.setEnabled(mode !== "timetrial");
        window.CMR.DamageSystem.repairAll(true);
      }
    });
  }

  // v5.4 — Evento especial: fija tramo, clima de largada y, si corresponde, el auto
  function launchEvent(eventId) {
    var SE = window.CMR.SpecialEvents;
    if (!SE) return;
    var found = null, all = SE.list();
    for (var i = 0; i < all.length; i++) if (all[i].event.id === eventId) found = all[i];
    if (!found || !found.unlocked) return;
    selStageId = found.event.stageId;
    selStageReversed = false;
    selWeatherId = found.event.steps[0].weather;
    userLockedWeather = true;
    if (window.CMR.Career && window.CMR.Career.setContext) {
      window.CMR.Career.setContext({ type: "event", eventId: eventId, stageId: found.event.stageId, loanCarId: found.event.carId || null });
    }
    if (found.event.carId) {
      var curEvCar = window.CMR.CarSpecs ? window.CMR.CarSpecs.getSelectedId() : null;
      if (curEvCar !== found.event.carId) {
        if (window.CMR.Career && window.CMR.Career.loanCarTemporarily) {
          window.CMR.Career.loanCarTemporarily(found.event.carId);
        } else if (window.CMR.GarageSetup && window.CMR.GarageSetup.selectCar) {
          window.CMR.GarageSetup.selectCar(found.event.carId, true);
        }
      }
    }
    SE.begin(eventId);
    launchQuickOrTrial("quick");
  }

  // ==========================================================
  // PANTALLA DE TÍTULO — STAGEMETRY ("PRESS START")
  // ==========================================================
  function bindCopyAliasButtons(container) {
    if (!container) return;
    var btns = container.querySelectorAll("[data-copy-alias]");
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener("click", function (ev) {
        if (ev && ev.stopPropagation) ev.stopPropagation();
        var btn = this;
        var alias = btn.getAttribute("data-copy-alias");
        if (!alias) return;
        playUiTick(false);
        var lblEl = btn.querySelector("[data-copy-label]") || btn;
        if (!btn._copyOrig) btn._copyOrig = lblEl.textContent || "COPIAR";
        var onCopied = function () {
          if (btn._copyTimer) clearTimeout(btn._copyTimer);
          lblEl.textContent = "COPIADO \u2713";
          btn.classList.add("copied");
          if (ctxRef && ctxRef.showToast) ctxRef.showToast("ALIAS COPIADO: " + alias);
          btn._copyTimer = setTimeout(function () {
            lblEl.textContent = btn._copyOrig || "COPIAR";
            btn.classList.remove("copied");
            btn._copyTimer = null;
          }, 1800);
        };
        var fallbackCopy = function () {
          var ta = document.createElement("textarea");
          ta.value = alias; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
          document.body.appendChild(ta); ta.select();
          try { document.execCommand("copy"); onCopied(); } catch (e) {}
          document.body.removeChild(ta);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(alias).then(onCopied, fallbackCopy);
        } else {
          fallbackCopy();
        }
      });
    }
  }

  function renderTitleScreen() {
    if (!rootEl) return;
    var stages = window.CMR.StageData ? (window.CMR.StageData.getOrderedStages ? window.CMR.StageData.getOrderedStages() : window.CMR.StageData.STAGES) : [];
    var cars   = window.CMR.CarSpecs ? window.CMR.CarSpecs.getAll() : [];
    var prof   = window.CMR.Storage ? window.CMR.Storage.getProfile() : { driverName: "PILOTO", stagesCompleted: 0 };

    rootEl.innerHTML = [
      '<div class="cr-studio-layer title-mode" id="cr-title-screen">',
      '  <div class="cr-title-plane crp-title">',
      '    <div class="cr-wordmark-wrap">' + buildChronoWordmarkSvg() + '</div>',
      '    <div class="crp-title-actions">',
      '      <button class="cr-press-start-btn" id="btn-cr-press-start"><span>Empezar</span></button>',
      '      ' + ((window.CMR.CreditsUI && window.CMR.CreditsUI.renderSupportButton) ? window.CMR.CreditsUI.renderSupportButton("in-title", "DONAR", "btn-cr-title-donate") : ''),
      '    </div>',
      '    ' + ((window.CMR.CreditsUI && window.CMR.CreditsUI.renderAliasChip) ? window.CMR.CreditsUI.renderAliasChip("in-title") : ''),
      '    <p class="crp-title-hint">Enter o un toque en la pantalla</p>',
      '  </div>',
      '  <div class="crp-title-foot">' +
      ((window.CMR.CreditsUI && window.CMR.CreditsUI.renderSocialIcons) ? window.CMR.CreditsUI.renderSocialIcons("in-title") : '') +
      '<a class="crp-sponsor-pill" href="https://www.instagram.com/kamikazedriftteam?lqvp=MTI2cHp1dDdrOXA3cQ==" target="_blank" rel="noopener noreferrer"><span>SPONSOR OFICIAL</span><strong>KAMIKAZE DRIFT TEAM</strong></a>' +
      '<span class="crp-driver-tag">' + prof.driverName + '</span></div>',
      '</div>'
    ].join("\n");

    var btn = document.getElementById("btn-cr-press-start");
    if (btn) {
      btn.addEventListener("click", function () {
        playUiTick(true);
        openMain("home");
        setTimeout(function () {
          if (window.CMR.MusicPlayer && window.CMR.MusicPlayer.showNowPlaying) window.CMR.MusicPlayer.showNowPlaying(true);
        }, 220);
      });
    }
    var donateBtn = document.getElementById("btn-cr-title-donate");
    if (donateBtn) {
      donateBtn.addEventListener("click", function (ev) {
        if (ev && ev.stopPropagation) ev.stopPropagation();
        playUiTick(false);
        openMain("support");
      });
    }
    bindCopyAliasButtons(rootEl);
    var layer = document.getElementById("cr-title-screen");
    if (layer) {
      layer.addEventListener("click", function (ev) {
        if (ev.target && ev.target.closest && ev.target.closest("a, button")) return;
        playUiTick(true);
        openMain("home");
        setTimeout(function () {
          if (window.CMR.MusicPlayer && window.CMR.MusicPlayer.showNowPlaying) window.CMR.MusicPlayer.showNowPlaying(true);
        }, 220);
      });
    }
    applyParallaxTransform();
  }

  function openTitleScreen() {
    pauseOpen = false;
    menuOpen = false;
    titleScreenOpen = true;
    if (window.CMR.SplitScreen && window.CMR.SplitScreen.isActive && window.CMR.SplitScreen.isActive()) {
      window.CMR.SplitScreen.stop();
    }
    if (ctxRef && ctxRef.setPaused) ctxRef.setPaused(true);
    var hud = document.getElementById("hud-root");
    if (hud) hud.classList.add("hidden");
    renderTitleScreen();
    if (window.CMR.StudioShowroom && window.CMR.StudioShowroom.renderTitleFrame) {
      window.CMR.StudioShowroom.renderTitleFrame(0);
    }
    startMenuOrbit();
    if (window.CMR.MusicPlayer && window.CMR.MusicPlayer.setMenuActive) {
      window.CMR.MusicPlayer.setMenuActive(true);
    }
  }

  // ==========================================================
  // COMPONENTES EDITORIALES DEL MENÚ PRINCIPAL ESPACIAL
  // ==========================================================
  function renderCarMiniStrip() {
    var cars = window.CMR.CarSpecs ? window.CMR.CarSpecs.getAll() : [];
    var cur = window.CMR.CarSpecs ? window.CMR.CarSpecs.getSelectedId() : "";
    var h = '<div class="cr-field-label">VEHÍCULO SELECCIONADO (' + cars.length + ' HOMOLOGADOS)</div>' +
            '<div class="cr-cards-grid" style="grid-template-columns:repeat(auto-fill,minmax(195px,1fr));">';
    for (var i = 0; i < cars.length; i++) {
      var c = cars[i];
      h += '<div class="cr-card' + (c.id === cur ? ' selected' : '') + '" data-pick-car="' + c.id + '">' +
           '<div class="cr-card-code"><span>' + (c.category || 'PRO RALLY') + '</span>' +
           (c.specialtyBadge ? '<span class="cr-tag">' + c.specialtyBadge + '</span>' : '') + '</div>' +
           '<h3>' + c.name + '</h3>' +
           '<p>' + (c.speedSummary || c.engineDesc) + '</p></div>';
    }
    return h + '</div>';
  }

  function renderStageAndWeatherPicker(includeTest) {
    var stages = window.CMR.StageData ? (window.CMR.StageData.getOrderedStages ? window.CMR.StageData.getOrderedStages() : window.CMR.StageData.STAGES) : [];
    var h = '<div class="cr-field-label">SELECCIÓN DE TRAMO</div><div class="cr-cards-grid">';
    for (var i = 0; i < stages.length; i++) {
      var st = stages[i];
      var best = window.CMR.Storage ? window.CMR.Storage.getBestTime(st.id) : null;
      var stCardCirc = !!(st && (st.isCircuit || st.closed || st.country === "circuit"));
      var hasG = !stCardCirc && window.CMR.Storage && window.CMR.Storage.hasGhost(st.id);
      var stUnl = !(window.CMR.Career && window.CMR.Career.isStageUnlocked && !window.CMR.Career.isStageUnlocked(st.id));
      var stWhy = stUnl ? '' : (window.CMR.Career ? window.CMR.Career.getStageUnlockReason(st.id) : 'Bloqueado');
      h += '<div class="cr-card' + (st.id === selStageId ? ' selected' : '') + (stUnl ? '' : ' locked') + '" data-pick-stage="' + st.id + '"' + (stUnl ? '' : ' style="opacity:0.62;"') + '>' +
           '<div class="cr-card-code"><span>' + st.code + '</span><span>' + (stUnl ? ((st.approxLengthKm || 5.0) + ' KM' + (hasG ? ' <span class="cr-tag ghost">FANTASMA</span>' : '')) : '<span class="cr-tag" style="background:#e02828;color:#fff;">BLOQUEADO</span>') + '</span></div>' +
           '<h3>' + st.name + '</h3>' +
           '<p>' + (stUnl ? st.subtitle : stWhy) + '</p>' +
           '<div class="cr-rec-line">' + (best ? 'RÉCORD: ' + formatTime(best) : 'OBJETIVO ORO: ' + formatTime(st.targetTimes.gold)) + '</div>' +
           '</div>';
    }
    if (includeTest) {
      h += '<div class="cr-card' + (selStageId === "proving_ground" ? ' selected' : '') + '" data-pick-stage="proving_ground">' +
           '<div class="cr-card-code"><span>TEST</span><span class="cr-tag">CIRCUITO</span></div>' +
           '<h3>PROVING GROUND MIXTO</h3>' +
           '<p>Pista de pruebas cerrada con Grava, Asfalto, Nieve y Recta de alta velocidad.</p></div>';
    }
    h += '</div>';

    var wOrder = window.CMR.StageData ? window.CMR.StageData.WEATHER_ORDER : [];
    h += '<div class="cr-field-label">CONDICIÓN CLIMÁTICA</div><div class="cr-weather-row">';
    for (var w = 0; w < wOrder.length; w++) {
      var wd = window.CMR.StageData.getWeather(wOrder[w]);
      h += '<button class="cr-pill-btn' + (wd.id === selWeatherId ? ' active' : '') + '" data-pick-weather="' + wd.id + '">' + wd.name + '</button>';
    }
    return h + '</div>';
  }

  function renderSectionBody() {
    var prof = window.CMR.Storage ? window.CMR.Storage.getProfile() : { driverName: "PILOTO", stagesCompleted: 0, championshipsWon: 0 };
    var savedChamp = window.CMR.Storage ? window.CMR.Storage.loadChampionship() : null;
    var curStage = (selStageId !== "proving_ground" && window.CMR.StageData)
      ? window.CMR.StageData.getStageById(selStageId)
      : null;
    var curCountry = (curStage && window.CMR.StageData) ? window.CMR.StageData.getCountry(curStage.country) : null;
    var curBest = curStage && window.CMR.Storage ? window.CMR.Storage.getBestTime(curStage.id) : null;

    var surfNamesEs = { gravel: "TIERRA", tarmac: "ASFALTO", snow: "NIEVE" };

    if (activeSection === "credits" && window.CMR.CreditsUI && window.CMR.CreditsUI.render) {
      return window.CMR.CreditsUI.render(false);
    }
    if (activeSection === "support" && window.CMR.CreditsUI && window.CMR.CreditsUI.renderSupportScreen) {
      return window.CMR.CreditsUI.renderSupportScreen(false);
    }
    if (window.CMR.CareerUI && window.CMR.CareerUI.renderSection && window.CMR.Career) {
      var crSecHtml = window.CMR.CareerUI.renderSection(activeSection);
      if (crSecHtml !== null && crSecHtml !== undefined) return crSecHtml;
    }

    if (activeSection === "home") {
      var hCar = window.CMR.CarSpecs ? window.CMR.CarSpecs.getSelected() : { name: "CALDER KESTREL RS PRO", categoryLabel: "PRO RALLY", engineDesc: "2.0L Turbo" };
      var hHp  = (window.CMR.GarageStats && window.CMR.GarageStats.powerHp) ? window.CMR.GarageStats.powerHp(hCar) : 300;
      var hDrv = (window.CMR.Drivetrain && window.CMR.Drivetrain.resolve) ? window.CMR.Drivetrain.resolve(hCar).label.toUpperCase() : "INTEGRAL";
      var curSurfKey = (curStage && curStage.surface) ? curStage.surface : (curCountry ? curCountry.surface : null);
      var hSurf = curSurfKey ? (surfNamesEs[curSurfKey] || curSurfKey.toUpperCase()) : "MIXTA";
      var hStagesTotal = window.CMR.StageData ? window.CMR.StageData.STAGES.length : 20;

      return [
        '<div class="cr9-home" id="cr9-home-stage">',
        '  <div class="cr9-home-left">',
        '    <div class="cr9-car-eyebrow">' + (hCar.categoryLabel || 'PRO RALLY') + ' · ' + hDrv + ' <b>' + hHp + ' HP</b></div>',
        '    <h1 class="cr9-car-hero">' + hCar.name + '</h1>',
        (savedChamp && savedChamp.active
          ? '    <div class="cr9-resume-card"><div class="cr9-resume-info"><small>TEMPORADA ACTIVA</small><strong>ETAPA ' + (savedChamp.stageIndex + 1) + ' / ' + savedChamp.totalStages + '</strong><span>' + savedChamp.difficulty.toUpperCase() + '</span></div><button class="cr9-act primary" id="btn-home-resume">CONTINUAR</button></div>'
          : ''),
        '    <div class="cr9-modes">',
        '      <button class="cr9-mode-btn" data-go-sec="championship"><span class="cr9-m-idx">01</span><div class="cr9-m-txt"><strong>CAMPEONATO MUNDIAL</strong><small>5 rallies · ' + hStagesTotal + ' tramos únicos con asistencia</small></div><i class="cr9-m-arr">&#8594;</i></button>',
        '      <button class="cr9-mode-btn" data-go-sec="quick"><span class="cr9-m-idx">02</span><div class="cr9-m-txt"><strong>TRAMO RÁPIDO</strong><small>Elegí tramo, sentido, clima y auto con daños</small></div><i class="cr9-m-arr">&#8594;</i></button>',
        '      <button class="cr9-mode-btn" data-go-sec="timetrial"><span class="cr9-m-idx">03</span><div class="cr9-m-txt"><strong>CONTRARRELOJ</strong><small>Sin daños, contra el fantasma de tu récord</small></div><i class="cr9-m-arr">&#8594;</i></button>',
        '      <button class="cr9-mode-btn" data-go-sec="events"><span class="cr9-m-idx">04</span><div class="cr9-m-txt"><strong>EVENTOS ESPECIALES</strong><small>Desafíos con clima dinámico en plena pasada</small></div><i class="cr9-m-arr">&#8594;</i></button>',
        '      <button class="cr9-mode-btn" data-go-sec="vehicles"><span class="cr9-m-idx">05</span><div class="cr9-m-txt"><strong>GARAJE 360° &amp; TALLER</strong><small>13 autos, puesta a punto y reparación 3D</small></div><i class="cr9-m-arr">&#8594;</i></button>',
        '    </div>',
        '    <div class="cr6-hub-foot">' + ((window.CMR.CreditsUI && window.CMR.CreditsUI.renderSocialIcons) ? window.CMR.CreditsUI.renderSocialIcons("in-hub", "SEGUINOS") : '') + ((window.CMR.CreditsUI && window.CMR.CreditsUI.renderSupportButton) ? window.CMR.CreditsUI.renderSupportButton("in-hub", "DONACIONES") : '') + '</div>',
        '  </div>',
        '  <div class="cr9-home-right">',
        '    <div class="cr9-orbit-hint">ARRASTRÁ PARA GIRAR 360°</div>',
        '    <div class="cr9-next-card" data-country="' + (curStage ? curStage.country : '') + '">',
        '      <div class="cr9-next-svg">' + buildStageTelemetrySvg(curStage) + '</div>',
        '      <div class="cr9-next-body">',
        '        <div class="cr9-next-kicker">PRÓXIMO TRAMO · ' + (curStage ? curStage.code : 'TEST') + '</div>',
        '        <div class="cr9-next-title">' + (curStage ? curStage.name : 'PISTA DE PRUEBAS') + '</div>',
        '        <div class="cr9-next-pills">',
        '          <span>' + (curStage ? curStage.approxLengthKm + ' KM' : 'CIRCUITO') + '</span>',
        '          <span>' + hSurf + '</span>',
        '          <b>' + (curBest ? 'RÉC ' + formatTime(curBest) : 'ORO ' + (curStage ? formatTime(curStage.targetTimes.gold) : '--:--')) + '</b>',
        '        </div>',
        '        <div class="cr9-next-cta">',
        '          <button class="cr9-act run" id="btn-home-instant">' + ICONS.play + ' LARGAR AHORA</button>',
        '          <button class="cr9-act" data-go-sec="quick">CAMBIAR TRAMO</button>',
        '        </div>',
        '      </div>',
        '    </div>',
        '  </div>',
        '</div>'
      ].join("\n");
    }

    if (activeSection === "championship") {
      var CH = window.CMR.Championship;
      var diffs = CH ? CH.DIFFICULTIES : {};
      var serMap = (CH && CH.SERIES) ? CH.SERIES : {};
      var serOrd = (CH && CH.SERIES_ORDER) ? CH.SERIES_ORDER : [];
      var curSer = serMap[selChampSeries] || serMap.rally_world || { id: "rally_world", name: "MUNDIAL DE RALLY", desc: "" };
      var serHtml = '<div class="cr-seg-group" style="margin-bottom:10px;flex-wrap:wrap;gap:6px;">';
      for (var si0 = 0; si0 < serOrd.length; si0++) {
        var so = serMap[serOrd[si0]];
        if (!so) continue;
        serHtml += '<button type="button" class="cr-seg-btn' + (so.id === selChampSeries ? ' active red' : '') + '" data-pick-series="' + so.id + '">' + so.short + (so.laps ? ' · ' + so.laps + 'V' : '') + '</button>';
      }
      serHtml += '</div>';
      var dKeys = ["novice", "pro", "legend"];
      var dHtml = '<div class="cr9-diff-row">';
      for (var i = 0; i < dKeys.length; i++) {
        var d = diffs[dKeys[i]];
        if (!d) continue;
        dHtml += '<button type="button" class="cr9-diff-card' + (d.id === selDifficulty ? ' selected' : '') + '" data-pick-diff="' + d.id + '">' +
                 '<div class="cr9-diff-top"><span>NIVEL 0' + (i + 1) + '</span><b>ASIST. ' + d.serviceMins + ' MIN</b></div>' +
                 '<strong>' + d.name + '</strong><small>' + d.desc + '</small></button>';
      }
      dHtml += '</div>';

      var useSaved = !!(savedChamp && savedChamp.active && (savedChamp.seriesId || "rally_world") === selChampSeries);
      var calStages = (CH && CH.getSeriesCalendar && !useSaved) ? CH.getSeriesCalendar(selChampSeries) : ((CH && CH.getCalendarStages) ? CH.getCalendarStages(useSaved ? savedChamp : null) : []);
      var activeIdx = useSaved ? savedChamp.stageIndex : 0;
      var countryOrder = [];
      for (var coI = 0; coI < calStages.length; coI++) {
        if (countryOrder.indexOf(calStages[coI].country) < 0) countryOrder.push(calStages[coI].country);
      }
      var goldCount = 0, completedCount = 0;
      var pyrHtml = '<div class="cr9-rally-grid">';
      for (var ci = 0; ci < countryOrder.length; ci++) {
        var cid = countryOrder[ci];
        var cObj = window.CMR.StageData ? window.CMR.StageData.getCountry(cid) : { name: cid.toUpperCase(), surface: "gravel" };
        var cStages = [];
        var isCurrentRally = false;
        for (var si = 0; si < calStages.length; si++) {
          if (calStages[si].country === cid) {
            cStages.push({ st: calStages[si], globalIdx: si });
            if (si === activeIdx) isCurrentRally = true;
          }
        }
        var itemsHtml = "";
        var rallyDone = 0;
        for (var k = 0; k < cStages.length; k++) {
          var stObj = cStages[k].st;
          var gIdx = cStages[k].globalIdx;
          var recObj = window.CMR.Storage ? window.CMR.Storage.getRecord(stObj.id) : null;
          if (recObj) {
            completedCount++;
            rallyDone++;
            if (recObj.medal === "gold") goldCount++;
          }
          var isNextSt = (savedChamp && savedChamp.active && gIdx === activeIdx);
          var medCls = isNextSt ? "next" : (recObj && recObj.medal ? recObj.medal : "");
          var medTxt = isNextSt ? "PRÓX" : (recObj && recObj.medal && recObj.medal !== "none" ? medalName(recObj.medal).slice(0, 3) : "—");
          itemsHtml += '<div class="cr9-rally-st' + (isNextSt ? ' is-next' : '') + '">' +
            '<div class="cr9-rally-st-top"><span>SS' + (k + 1) + '</span><strong>' + stObj.name + '</strong></div>' +
            '<div class="cr9-rally-st-bot"><span>' + (recObj ? formatTime(recObj.time) : formatTime(stObj.targetTimes.gold)) + '</span>' +
            '<i class="cr-medal-dot ' + medCls + '">' + medTxt + '</i></div></div>';
        }
        var heroSt = cStages.length ? cStages[0].st : null;
        var cSurfEs = surfNamesEs[cObj.surface] || String(cObj.surface || "MIXTA").toUpperCase();
        pyrHtml += '<div class="cr9-rally-card' + (isCurrentRally ? ' active-event' : '') + '" data-country="' + cid + '">' +
          '<div class="cr9-rally-flag"></div>' +
          '<div class="cr9-rally-head"><span>RALLY ' + (ci + 1 < 10 ? '0' : '') + (ci + 1) + '</span><b>' + cSurfEs + '</b></div>' +
          '<div class="cr9-rally-name">' + cObj.name + '</div>' +
          '<div class="cr9-rally-map">' + (heroSt ? buildStageTelemetrySvg(heroSt) : '') + '</div>' +
          '<div class="cr9-rally-list">' + itemsHtml + '</div>' +
          '<div class="cr9-rally-foot"><span>' + rallyDone + '/' + cStages.length + ' COMPLETADOS</span></div>' +
          '</div>';
      }
      pyrHtml += '</div>';

      var pctDone = calStages.length ? Math.round((completedCount / calStages.length) * 100) : 0;
      var activeCar = window.CMR.CarSpecs ? window.CMR.CarSpecs.getSelected() : { name: "CALDER KESTREL RS PRO" };

      return [
        '<div class="cr9-screen cr9-champ-screen">',
        '  <div class="cr9-head-row">',
        '    <div><div class="cr9-kicker">TEMPORADA OFICIAL · ' + calStages.length + ' FECHAS' + (curSer.laps ? ' · ' + curSer.laps + ' VUELTAS' : '') + '</div><h2 class="cr9-title">' + curSer.name + '</h2></div>',
        '    <div class="cr9-head-stat"><span>PROGRESO</span><div class="cr9-prog-track"><i style="width:' + pctDone + '%"></i></div><b>' + pctDone + '%</b></div>',
        '  </div>',
        '  ' + serHtml,
        '  ' + dHtml,
        '  ' + pyrHtml,
        '  <div class="cr9-foot-bar">',
        '    <div class="cr9-foot-metrics">',
        '      <span>OROS <b class="gold">' + goldCount + '</b></span>',
        '      <span>TÍTULOS <b class="red">' + (prof.championshipsWon || 0) + '</b></span>',
        '      <span>AUTO <b>' + activeCar.name + '</b></span>',
        '    </div>',
        '    <div class="cr9-foot-btns">',
        '      <button class="cr9-act" id="btn-ch-vehicles">' + ICONS.car + ' CAMBIAR AUTO</button>',
        (savedChamp && savedChamp.active ? '      <button class="cr9-act primary" id="btn-ch-resume">CONTINUAR ETAPA ' + (savedChamp.stageIndex + 1) + '/' + savedChamp.totalStages + '</button>' : ''),
        '      <button class="cr9-act run" id="btn-ch-start">' + ICONS.play + ' EMPEZAR TEMPORADA</button>',
        '    </div>',
        '  </div>',
        '</div>'
      ].join("\n");
    }

    if (activeSection === "quick") {
      return renderServiceAreaPanel("quick");
    }

    if (activeSection === "events") {
      var evList = window.CMR.SpecialEvents ? window.CMR.SpecialEvents.list() : [];
      var evCards = "";
      for (var ei = 0; ei < evList.length; ei++) {
        var it = evList[ei], ev = it.event;
        var wChips = "";
        for (var wi = 0; wi < ev.steps.length; wi++) {
          var wObj = window.CMR.StageData ? window.CMR.StageData.getWeather(ev.steps[wi].weather) : null;
          var wShort = (window.CMR.StageCarousel && window.CMR.StageCarousel.weatherShort)
            ? window.CMR.StageCarousel.weatherShort(ev.steps[wi].weather, wObj ? wObj.name : ev.steps[wi].weather)
            : (wObj ? wObj.name : ev.steps[wi].weather);
          if (wi > 0) wChips += '<i class="cr9-w-arr">&#8594;</i>';
          wChips += '<span class="cr9-w-chip">' + wShort + '</span>';
        }
        var evCar = (ev.carId && window.CMR.CarSpecs) ? window.CMR.CarSpecs.getById(ev.carId) : null;
        var needM = ev.medalsNeeded || 0;
        var sqHtml = "";
        if (!it.unlocked && needM > 0) {
          var sqs = "";
          for (var sq = 0; sq < needM; sq++) sqs += '<i class="' + (sq < it.medalsHave ? 'on' : '') + '"></i>';
          sqHtml = '<div class="cr9-ev-lockbar"><p>' + sqs + '</p><span>' + it.medalsHave + '/' + needM + ' MEDALLAS</span></div>';
        }
        var evState = !it.unlocked
          ? sqHtml
          : (it.best
              ? '<span class="cr9-ev-status ' + (it.best.beatTarget ? 'won' : '') + '">TU TIEMPO <b>' + formatTime(it.best.time) + '</b>' + (it.best.beatTarget ? ' · SUPERADO' : '') + '</span>'
              : '<span class="cr9-ev-status">DISPONIBLE · SIN CORRER</span>');
        var evPoster = (window.CMR.StageCarousel && window.CMR.StageCarousel.posterSvg)
          ? window.CMR.StageCarousel.posterSvg(it.stage)
          : buildStageTelemetrySvg(it.stage);
        evCards += '<div class="cr9-ev-card' + (it.unlocked ? '' : ' locked') + '" data-country="' + (it.stage ? it.stage.country : '') + '">' +
          '<div class="cr9-ev-map">' + evPoster + '</div>' +
          '<div class="cr9-ev-info">' +
          '  <div class="cr9-ev-top"><span>' + it.stage.code.split(" // ").join(" · ") + ' · ' + it.stage.name + '</span><b>OBJ. ' + formatTime(it.target) + '</b></div>' +
          '  <h3>' + ev.name + '</h3>' +
          '  <p>' + ev.desc + '</p>' +
          '  <div class="cr9-ev-weather">' + wChips + (evCar ? '<span class="cr9-w-chip car">' + evCar.name + '</span>' : '') + '</div>' +
          '  <div class="cr9-ev-foot">' + evState +
          (it.unlocked ? '<button class="cr9-act run" data-run-event="' + ev.id + '">' + ICONS.play + ' LARGAR</button>' : '<span class="cr9-lock-pill">BLOQUEADO</span>') +
          '  </div>' +
          '</div></div>';
      }
      return [
        '<div class="cr9-screen cr9-events-screen">',
        '  <div class="cr9-head-row">',
        '    <div><div class="cr9-kicker">DESAFÍOS DE CLIMA CAMBIANTE</div><h2 class="cr9-title">EVENTOS ESPECIALES</h2></div>',
        '    <div class="cr9-head-desc">El clima cambia en plena pasada. Ganás bajando el tiempo objetivo; tus medallas desbloquean nuevos desafíos.</div>',
        '  </div>',
        '  <div class="cr9-ev-grid">' + (evCards || '<p>No hay eventos disponibles.</p>') + '</div>',
        '  <div class="cr9-foot-bar">',
        '    <div class="cr9-foot-metrics"><span>EVENTOS ACTIVOS <b>' + evList.length + '</b></span></div>',
        '    <div class="cr9-foot-btns"><button class="cr9-act" id="btn-set-back">VOLVER A INICIO</button></div>',
        '  </div>',
        '</div>'
      ].join("\n");
    }

    if (activeSection === "timetrial") {
      return renderServiceAreaPanel("timetrial");
    }

    if (activeSection === "settings") {
      var gCfg = (window.CMR.VisualFX && window.CMR.VisualFX.getSettings)
        ? window.CMR.VisualFX.getSettings()
        : { quality: "HIGH", vegetationDensity: 100, shadows: "MEDIUM", drawDistance: "HIGH", particlesLevel: 100, sunGlare: true };
      var curQ = gCfg.quality || "HIGH";
      var vegPct = (gCfg.vegetationDensity !== undefined) ? gCfg.vegetationDensity : 100;
      var vegLabel = vegPct === 100 ? "MÁXIMA"
        : (vegPct === 0 ? "SIN VEGETACIÓN"
        : (vegPct >= 70 ? "DENSA" : (vegPct >= 35 ? "EQUILIBRADA" : "MÍNIMA")));

      var subTabsHtml = [
        '<div class="cr-subtabs">',
        '  <button class="cr-subtab' + (activeSettingsTab === "graphics" ? " active" : "") + '" data-set-tab="graphics">GRÁFICOS</button>',
        '  <button class="cr-subtab' + (activeSettingsTab === "driving"  ? " active" : "") + '" data-set-tab="driving">MANEJO</button>',
        '  <button class="cr-subtab' + (activeSettingsTab === "audio"    ? " active" : "") + '" data-set-tab="audio">SONIDO</button>',
        '  <button class="cr-subtab' + (activeSettingsTab === "mobile"   ? " active" : "") + '" data-set-tab="mobile">MÓVIL Y APP</button>',
        '  <button class="cr-subtab' + (activeSettingsTab === "controls" ? " active" : "") + '" data-set-tab="controls">CONTROLES</button>',
        '  <button class="cr-subtab' + (activeSettingsTab === "savedata" ? " active" : "") + '" data-set-tab="savedata">SAVE DATA</button>',
        '  <button class="cr-subtab' + (activeSettingsTab === "credits"  ? " active" : "") + '" data-set-tab="credits">CRÉDITOS</button>',
        '  <button class="cr-subtab is-support' + (activeSettingsTab === "support"  ? " active" : "") + '" data-set-tab="support">DONACIONES</button>',
        '</div>'
      ].join("");

      var tabContent = "";
      if (activeSettingsTab === "graphics") {
        var vegSteps = [0, 25, 50, 75, 100];
        var vegBtns = "";
        for (var vs = 0; vs < vegSteps.length; vs++) {
          var vVal = vegSteps[vs];
          vegBtns += '<button class="cr-step-btn' + (vegPct === vVal ? ' active' : '') + '" data-veg-preset="' + vVal + '">' + vVal + '%</button>';
        }
        var crowdNow = (typeof gCfg.crowdDensity === "number") ? gCfg.crowdDensity : 1;
        var curMapCol = gCfg.mapColor || "black";
        var mapOpts = [
          ["black",  "NEGRO",    "#111317"],
          ["green",  "VERDE",    "#22c55e"],
          ["yellow", "AMARILLO", "#f4c41c"],
          ["red",    "ROJO",     "#e02828"],
          ["white",  "BLANCO",   "#f6f4ee"]
        ];
        var mapBtns = "";
        for (var mc = 0; mc < mapOpts.length; mc++) {
          var mo = mapOpts[mc];
          mapBtns += '<button class="cr-map-col-btn' + (curMapCol === mo[0] ? ' active' : '') + '" data-set-mapcol="' + mo[0] + '">' +
                     '<span class="cr-map-swatch" style="background:' + mo[2] + ';"></span><span>' + mo[1] + '</span></button>';
        }

        tabContent = [
          '<div class="cr-veg-panel">',
          '  <div class="cr-veg-head">',
          '    <h3>VEGETACIÓN Y ROCAS</h3>',
          '    <div class="cr-veg-readout" id="cr-veg-val">' + vegPct + '% <small id="cr-veg-desc">' + vegLabel + '</small></div>',
          '  </div>',
          '  <div class="cr-range-wrap">',
          '    <input type="range" id="rng-veg-density" class="cr-range" min="0" max="100" step="5" value="' + vegPct + '" style="--val:' + vegPct + '%;" />',
          '  </div>',
          '  <div class="cr-veg-presets">',
          '    <div class="cr-veg-steps">' + vegBtns + '</div>',
          '    <button class="cr-btn' + (vegDirtyReload ? ' primary' : '') + '" id="btn-apply-veg">' + (cameFromRace ? (vegDirtyReload ? 'APLICAR SIN REINICIAR' : 'RECARGAR SIN REINICIAR') : (vegDirtyReload ? 'APLICAR CAMBIOS AL TRAMO' : 'RECARGAR TRAMO')) + '</button>',
          '  </div>',
          '  <div class="cr-veg-note"><strong>En 0%</strong> se quitan árboles, arbustos, pastos y rocas de adorno para que el juego corra más fluido. El camino, los ríos, los muros, las cintas, el público y el helicóptero <strong>no cambian</strong>.</div>',
          '</div>',
          '<div class="cr-settings-list">',
          '  <div class="cr-setting-row cr-setting-wide"><div><strong>COLOR DEL MAPA</strong><span>Color del mapa que se ve mientras manejás</span></div>',
          '    <div class="cr-map-col-group">' + mapBtns + '</div>',
          '  </div>',
          '  <div class="cr-setting-row cr-setting-wide"><div><strong>CALIDAD GRÁFICA [F2]</strong><span>Cambia nitidez, sombras, distancia, vegetación, polvo y público (hasta ULTRA)</span></div>',
          '    <div class="cr-seg-group">',
          '      <button class="cr-seg-btn' + (curQ === "LOW" ? " active red" : "") + '" data-set-qual="LOW">BAJO</button>',
          '      <button class="cr-seg-btn' + (curQ === "MEDIUM" ? " active red" : "") + '" data-set-qual="MEDIUM">MEDIO</button>',
          '      <button class="cr-seg-btn' + (curQ === "HIGH" ? " active red" : "") + '" data-set-qual="HIGH">ALTO</button>',
          '      <button class="cr-seg-btn' + (curQ === "ULTRA" ? " active red" : "") + '" data-set-qual="ULTRA">ULTRA</button>',
          '    </div>',
          '  </div>',
          '  <div class="cr-setting-row cr-setting-wide"><div><strong>RESOLUCIÓN (WEB Y MÓVIL)</strong><span>Nitidez HD real del canvas · Actual: ' + (function () { var ri = (window.CMR.VisualFX && window.CMR.VisualFX.getRenderResolutionInfo) ? window.CMR.VisualFX.getRenderResolutionInfo() : null; return ri ? (ri.width + ' × ' + ri.height + ' px (' + ri.pixelRatio.toFixed(2) + '×)') : 'AUTO'; })() + '</span></div>',
          '    <div class="cr-seg-group">',
          '      <button class="cr-seg-btn' + ((gCfg.resolution || "AUTO") === "AUTO" ? " active red" : "") + '" data-set-res="AUTO">AUTO</button>',
          '      <button class="cr-seg-btn' + (gCfg.resolution === "720P" ? " active red" : "") + '" data-set-res="720P">720P HD</button>',
          '      <button class="cr-seg-btn' + (gCfg.resolution === "900P" ? " active red" : "") + '" data-set-res="900P">900P</button>',
          '      <button class="cr-seg-btn' + (gCfg.resolution === "1080P" ? " active red" : "") + '" data-set-res="1080P">1080P FHD</button>',
          '      <button class="cr-seg-btn' + (gCfg.resolution === "NATIVE" ? " active red" : "") + '" data-set-res="NATIVE">NATIVA</button>',
          '    </div>',
          '  </div>',
          '  <div class="cr-setting-row"><div><strong>ESCALADO AUTO-FPS (DRS)</strong><span>Ajusta la resolución automáticamente en celular si los FPS bajan de 52</span></div>',
          '    <div class="cr-seg-group">',
          '      <button class="cr-seg-btn' + (gCfg.autoDrs !== false ? " active red" : "") + '" data-set-drs="1">ON</button>',
          '      <button class="cr-seg-btn' + (gCfg.autoDrs === false ? " active red" : "") + '" data-set-drs="0">OFF</button>',
          '    </div>',
          '  </div>',
          '  <div class="cr-setting-row cr-setting-wide"><div><strong>DISTANCIA DE DIBUJADO</strong><span>Hasta dónde se ven el terreno y los árboles</span></div>',
          '    <div class="cr-seg-group">',
          '      <button class="cr-seg-btn' + (gCfg.drawDistance === "LOW" ? " active red" : "") + '" data-set-dist="LOW">CORTA</button>',
          '      <button class="cr-seg-btn' + (gCfg.drawDistance === "MEDIUM" ? " active red" : "") + '" data-set-dist="MEDIUM">MEDIA</button>',
          '      <button class="cr-seg-btn' + (gCfg.drawDistance === "HIGH" ? " active red" : "") + '" data-set-dist="HIGH">LARGA</button>',
          '      <button class="cr-seg-btn' + (gCfg.drawDistance === "ULTRA" ? " active red" : "") + '" data-set-dist="ULTRA">MÁXIMA</button>',
          '    </div>',
          '  </div>',
          '  <div class="cr-setting-row"><div><strong>PÚBLICO</strong><span>Cantidad de gente al costado del camino (se aplica al recargar el tramo)</span></div>',
          '    <div class="cr-seg-group">',
          '      <button class="cr-seg-btn' + (crowdNow <= 0.5 ? " active red" : "") + '" data-set-crowd="0.35">POCO</button>',
          '      <button class="cr-seg-btn' + (crowdNow > 0.5 && crowdNow < 0.9 ? " active red" : "") + '" data-set-crowd="0.65">MEDIO</button>',
          '      <button class="cr-seg-btn' + (crowdNow >= 0.9 ? " active red" : "") + '" data-set-crowd="1">COMPLETO</button>',
          '    </div>',
          '  </div>',
          '  <div class="cr-setting-row cr-setting-wide"><div><strong>SOMBRAS</strong><span>Sol, auto, rocas, árboles y faros del auto en tiempo real</span></div>',
          '    <div class="cr-seg-group">',
          '      <button class="cr-seg-btn' + ((gCfg.shadows === "OFF" || gCfg.shadows === false) ? " active red" : "") + '" data-set-shadows="OFF">OFF</button>',
          '      <button class="cr-seg-btn' + (gCfg.shadows === "LOW" ? " active red" : "") + '" data-set-shadows="LOW">BAJAS</button>',
          '      <button class="cr-seg-btn' + ((gCfg.shadows === "MEDIUM" || gCfg.shadows === true) ? " active red" : "") + '" data-set-shadows="MEDIUM">MEDIAS</button>',
          '      <button class="cr-seg-btn' + (gCfg.shadows === "HIGH" ? " active red" : "") + '" data-set-shadows="HIGH">ALTAS</button>',
          '    </div>',
          '  </div>',
          '  <div class="cr-setting-row"><div><strong>POLVO Y HUMO</strong><span>Polvo de ripio, nieve levantada y humo</span></div>',
          '    <div class="cr-seg-group">',
          '      <button class="cr-seg-btn' + (gCfg.particlesLevel === 100 ? " active red" : "") + '" data-set-part="100">100%</button>',
          '      <button class="cr-seg-btn' + (gCfg.particlesLevel === 50 ? " active" : "") + '" data-set-part="50">50%</button>',
          '      <button class="cr-seg-btn' + (gCfg.particlesLevel === 0 ? " active" : "") + '" data-set-part="0">OFF</button>',
          '    </div>',
          '  </div>',
          '  <div class="cr-setting-row"><div><strong>DESTELLO DEL SOL</strong><span>Encandila cuando manejás de frente al sol</span></div>',
          '    <div class="cr-seg-group">',
          '      <button class="cr-seg-btn' + (gCfg.sunGlare ? " active red" : "") + '" data-set-glare="1">ON</button>',
          '      <button class="cr-seg-btn' + (!gCfg.sunGlare ? " active" : "") + '" data-set-glare="0">OFF</button>',
          '    </div>',
          '  </div>',
          '</div>'
        ].join("\n");
      } else if (activeSettingsTab === "driving") {
        var curHandling = (ctxRef && ctxRef.physics) ? ctxRef.physics.handlingMode : "PRO";
        var curTrans = (ctxRef && ctxRef.physics) ? ctxRef.physics.transmission : "AUTO";
        var curAbs = !!(ctxRef && ctxRef.physics && ctxRef.physics.absEnabled);
        var curGhost = !(window.CMR.GhostSystem && window.CMR.GhostSystem.isEnabled && !window.CMR.GhostSystem.isEnabled());
        var eyeInfo = (window.CMR.CockpitsHD && window.CMR.CockpitsHD.getActiveEyeInfo) ? window.CMR.CockpitsHD.getActiveEyeInfo() : null;

        var cockpitDebugHtml = "";
        if (eyeInfo && eyeInfo.eye) {
          var ec = eyeInfo.eye;
          var pctX = ((ec.x + 0.60) / 1.25 * 100).toFixed(1);
          var pctY = ((ec.y - 0.75) / 0.90 * 100).toFixed(1);
          var pctZ = ((ec.z + 0.65) / 1.10 * 100).toFixed(1);
          var pctP = ((ec.pitchDeg + 18) / 28 * 100).toFixed(1);
          var pctF = ((ec.fov - 48) / 40 * 100).toFixed(1);
          cockpitDebugHtml = [
            '<div class="cr-veg-panel" style="margin-top:4px;">',
            '  <div class="cr-veg-head">',
            '    <h3>POSICIÓN DE LA VISTA DESDE ADENTRO · ' + eyeInfo.carName + '</h3>',
            '    <button class="cr-btn primary" id="btn-set-live-cockpit">AJUSTAR MANEJANDO [F4]</button>',
            '  </div>',
            '  <div class="cr-setup-grid" style="margin-bottom:10px;">',
            '    <div class="cr-setup-box"><div class="cr-setup-box-head"><span>IZQUIERDA / DERECHA</span><strong id="cfg-eye-vx">' + ec.x.toFixed(3) + '</strong></div><input type="range" class="cr-range" data-eye-prop="x" min="-0.60" max="0.65" step="0.005" value="' + ec.x + '" style="--val:' + pctX + '%;" /></div>',
            '    <div class="cr-setup-box"><div class="cr-setup-box-head"><span>ALTURA</span><strong id="cfg-eye-vy">' + ec.y.toFixed(3) + '</strong></div><input type="range" class="cr-range" data-eye-prop="y" min="0.75" max="1.65" step="0.005" value="' + ec.y + '" style="--val:' + pctY + '%;" /></div>',
            '    <div class="cr-setup-box"><div class="cr-setup-box-head"><span>ADELANTE / ATRÁS</span><strong id="cfg-eye-vz">' + ec.z.toFixed(3) + '</strong></div><input type="range" class="cr-range" data-eye-prop="z" min="-0.65" max="0.45" step="0.005" value="' + ec.z + '" style="--val:' + pctZ + '%;" /></div>',
            '    <div class="cr-setup-box"><div class="cr-setup-box-head"><span>INCLINACIÓN</span><strong id="cfg-eye-vp">' + ec.pitchDeg.toFixed(1) + '°</strong></div><input type="range" class="cr-range" data-eye-prop="pitchDeg" min="-18" max="10" step="0.2" value="' + ec.pitchDeg + '" style="--val:' + pctP + '%;" /></div>',
            '    <div class="cr-setup-box"><div class="cr-setup-box-head"><span>CAMPO DE VISIÓN</span><strong id="cfg-eye-vf">' + Math.round(ec.fov) + '°</strong></div><input type="range" class="cr-range" data-eye-prop="fov" min="48" max="88" step="1" value="' + ec.fov + '" style="--val:' + pctF + '%;" /></div>',
            '  </div>',
            '  <div style="display:flex;gap:8px;flex-wrap:wrap;">',
            '    <button class="cr-btn" id="btn-eye-save">GUARDAR POSICIÓN</button>',
            '    <button class="cr-btn" id="btn-eye-reset">VOLVER A LA ORIGINAL</button>',
            '  </div>',
            '</div>'
          ].join("\n");
        }

        tabContent = [
          '<div class="cr-settings-list">',
          '  <div class="cr-setting-row cr-rs-row"><div><strong>DIFICULTAD DE LOS RIVALES</strong><span>' + raceDiffHint() + ' · también ajusta los tiempos de referencia y el campeonato</span></div><div class="cr-rs-seg" role="group" aria-label="Dificultad">' + raceDiffButtons() + '</div></div>',
          '  <div class="cr-setting-row cr-rs-row"><div><strong>VUELTAS EN CIRCUITOS</strong><span>Cantidad de vueltas de las carreras en circuito cerrado (se aplica al largar)</span></div><div class="cr-rs-seg" role="group" aria-label="Vueltas">' + raceLapButtons() + '</div></div>',
          '  <div class="cr-setting-row"><div><strong>TIPO DE MANEJO [Z]</strong><span>PRO: más estable. SIM: la cola se suelta más fácil</span></div><button class="cr-btn" id="btn-set-handling">' + curHandling + '</button></div>',
          '  <div class="cr-setting-row"><div><strong>CAJA DE CAMBIOS</strong><span>Automática o manual (E sube, Q baja)</span></div><button class="cr-btn" id="btn-set-trans">' + curTrans + '</button></div>',
          '  <div class="cr-setting-row"><div><strong>FRENOS ABS [X]</strong><span>Evita que las ruedas se bloqueen al frenar</span></div><button class="cr-btn" id="btn-set-abs">' + (curAbs ? "ACTIVADO" : "DESACTIVADO") + '</button></div>',
          '  <div class="cr-setting-row"><div><strong>AUTO FANTASMA [O]</strong><span>Muestra tu mejor pasada solo en tramos de rally</span></div><button class="cr-btn" id="btn-set-ghost">' + (curGhost ? "ACTIVO" : "OCULTO") + '</button></div>',
          '  <div class="cr-setting-row"><div><strong>FAROS AUXILIARES [L]</strong><span>Luces extra para la noche</span></div><button class="cr-btn" id="btn-set-lights">PRENDER / APAGAR</button></div>',
          '</div>',
          cockpitDebugHtml
        ].join("\n");
      } else if (activeSettingsTab === "audio") {
        var isMuted = (window.CMR.SoundEngine && window.CMR.SoundEngine.isMuted) ? window.CMR.SoundEngine.isMuted() : false;
        var volPct = (window.CMR.SoundEngine && window.CMR.SoundEngine.getVolume) ? Math.round(window.CMR.SoundEngine.getVolume() * 100) : 76;
        var ambPct = (window.CMR.SoundEngine && window.CMR.SoundEngine.getAmbientVolume) ? Math.round(window.CMR.SoundEngine.getAmbientVolume() * 100) : 85;
        var musMod = window.CMR.MusicPlayer || null;
        var musPct = (musMod && musMod.getVolume) ? Math.round(musMod.getVolume() * 100) : 45;
        var musOn = (musMod && musMod.isEnabled) ? musMod.isEnabled() : true;
        var musLbl = (musMod && musMod.getCurrentTrackLabel) ? musMod.getCurrentTrackLabel() : "Sin pistas";
        var voiceOn = (window.CMR.CoDriver && window.CMR.CoDriver.isVoiceEnabled) ? window.CMR.CoDriver.isVoiceEnabled() : true;
        var voiceLbl = (window.CMR.CoDriver && window.CMR.CoDriver.getVoiceLabel) ? window.CMR.CoDriver.getVoiceLabel() : "SISTEMA (ES)";
        var styleLbl = (window.CMR.CoDriver && window.CMR.CoDriver.getStyleLabel) ? window.CMR.CoDriver.getStyleLabel() : "NOTAS SECAS (ESPAÑOL)";
        var timingId = (window.CMR.CoDriver && window.CMR.CoDriver.getTiming) ? window.CMR.CoDriver.getTiming() : "normal";
        var timingLbl = timingId === "early" ? "TEMPRANO" : (timingId === "late" ? "TARDE" : "NORMAL");
        tabContent = [
          '<div class="cr-veg-panel">',
          '  <div class="cr-veg-head">',
          '    <h3>VOLUMEN DEL MOTOR Y LOS EFECTOS</h3>',
          '    <div class="cr-veg-readout" style="color:var(--cr-ink);" id="cr-vol-val">' + volPct + '%</div>',
          '  </div>',
          '  <div class="cr-range-wrap">',
          '    <input type="range" id="rng-master-vol" class="cr-range" min="0" max="100" step="5" value="' + volPct + '" style="--val:' + volPct + '%;" />',
          '  </div>',
          '</div>',
          '<div class="cr-veg-panel" style="border-left-color:var(--cr-red);">',
          '  <div class="cr-veg-head">',
          '    <h3>VOLUMEN DEL AMBIENTE (PÚBLICO, VIENTO, BENGALAS)</h3>',
          '    <div class="cr-veg-readout" style="color:var(--cr-red);" id="cr-amb-val">' + ambPct + '%</div>',
          '  </div>',
          '  <div class="cr-range-wrap">',
          '    <input type="range" id="rng-ambient-vol" class="cr-range" min="0" max="100" step="5" value="' + ambPct + '" style="--val:' + ambPct + '%;" />',
          '  </div>',
          '</div>',
          '<div class="cr-veg-panel" style="border-left-color:#facc15;">',
          '  <div class="cr-veg-head">',
          '    <h3>VOLUMEN DE LA MÚSICA (MENÚ)</h3>',
          '    <div class="cr-veg-readout" style="color:#facc15;" id="cr-mus-val">' + musPct + '%</div>',
          '  </div>',
          '  <div class="cr-range-wrap">',
          '    <input type="range" id="rng-music-vol" class="cr-range" min="0" max="100" step="5" value="' + musPct + '" style="--val:' + musPct + '%;" />',
          '  </div>',
          '</div>',
          '<div class="cr-settings-list">',
          '  <div class="cr-setting-row"><div><strong>MÚSICA DEL MENÚ</strong><span>' + String(musLbl).split("<").join("") + '</span></div><div style="display:flex;gap:6px;"><button class="cr-btn" id="btn-set-music-next">SIGUIENTE</button><button class="cr-btn" id="btn-set-music">' + (musOn ? "ACTIVA" : "SILENCIADA") + '</button></div></div>',
          '  <div class="cr-setting-row"><div><strong>SONIDO DEL JUEGO [U]</strong><span>Motor, público y ambiente</span></div><button class="cr-btn" id="btn-set-sfx">' + (isMuted ? "SILENCIADO" : "ACTIVO") + '</button></div>',
          '  <div class="cr-setting-row"><div><strong>VOZ DEL COPILOTO [B]</strong><span>El motor baja de volumen cuando habla</span></div><button class="cr-btn" id="btn-set-codriver">' + (voiceOn ? "ACTIVADA" : "SILENCIADA") + '</button></div>',
          '  <div class="cr-setting-row"><div><strong>ESTILO DE COPILOTO</strong><span>' + styleLbl + '</span></div><button class="cr-btn" id="btn-set-cd-style">ESPAÑOL / INGLÉS</button></div>',
          '  <div class="cr-setting-row"><div><strong>VOZ</strong><span>' + String(voiceLbl).split("<").join("") + '</span></div><div style="display:flex;gap:6px;"><button class="cr-btn" id="btn-set-voice-next">CAMBIAR VOZ</button><button class="cr-btn" id="btn-set-voice-test">PROBAR</button></div></div>',
          '  <div class="cr-setting-row"><div><strong>CUÁNDO CANTA LAS NOTAS</strong><span>Con cuánta anticipación avisa cada curva</span></div><button class="cr-btn" id="btn-set-cd-timing">' + timingLbl + '</button></div>',
          '</div>'
        ].join("\n");
      } else if (activeSettingsTab === "mobile") {
        var tcMod = window.CMR.TouchControls;
        var tMode = (tcMod && tcMod.getMode) ? tcMod.getMode() : "auto";
        var tPrefs = (tcMod && tcMod.getPrefs) ? tcMod.getPrefs() : { size: "medium", opacity: 82, steerStyle: "buttons", layout: "standard", showHints: true };
        var pwa = window.CMR.PWA || null;
        var isFsNow = !!(pwa && pwa.isFullscreen && pwa.isFullscreen());
        var fsSupp = !!(pwa && pwa.isFullscreenSupported && pwa.isFullscreenSupported());
        var pwaInst = !!(pwa && pwa.isInstalled && pwa.isInstalled());
        var pwaCan = !!(pwa && pwa.canInstall && pwa.canInstall());
        var isIos = /iPad|iPhone|iPod/.test(navigator.userAgent || "");
        var installCtrlHtml = pwaInst
          ? '<span class="cr-tag" style="border-color:#22c55e;color:#22c55e;">APP INSTALADA</span>'
          : (pwaCan
              ? '<button class="cr-btn primary" id="btn-pwa-install">INSTALAR APP</button>'
              : '<span style="font-family:var(--font-mono);font-size:10px;color:var(--cr-muted);">' + (isIos ? 'Compartir → Agregar a inicio' : 'Menú ⋮ de Chrome → Instalar app') + '</span>');
        tabContent = [
          '<div class="cr-settings-list">',
          '  <div class="cr-setting-row cr-setting-wide"><div><strong>PANTALLA COMPLETA</strong><span>Oculta la barra del navegador y bloquea orientación horizontal en celular</span></div>',
          '    <div class="cr-seg-group">',
          (fsSupp
            ? '      <button class="cr-btn' + (isFsNow ? '' : ' primary') + '" id="btn-toggle-fullscreen">' + (isFsNow ? 'SALIR DE PANTALLA COMPLETA' : 'ACTIVAR PANTALLA COMPLETA') + '</button>'
            : '      <span style="font-family:var(--font-mono);font-size:10px;color:var(--cr-muted);">Usá Instalar app en Safari iOS</span>'),
          '    </div>',
          '  </div>',
          '  <div class="cr-setting-row cr-setting-wide"><div><strong>INSTALAR COMO APP (PWA)</strong><span>Agregá Stagemetry a tu pantalla de inicio sin barra del navegador</span></div>',
          '    <div class="cr-seg-group">' + installCtrlHtml + '</div>',
          '  </div>',
          '  <div class="cr-setting-row cr-setting-wide"><div><strong>ACTIVAR CONTROLES TÁCTILES</strong><span>Muestra botones de conducción en celular o tablet</span></div>',
          '    <div class="cr-seg-group">',
          '      <button class="cr-seg-btn' + (tMode === "auto" ? " active red" : "") + '" data-set-touch="auto">AUTOMÁTICO</button>',
          '      <button class="cr-seg-btn' + (tMode === "on"   ? " active red" : "") + '" data-set-touch="on">ACTIVADO</button>',
          '      <button class="cr-seg-btn' + (tMode === "off"  ? " active red" : "") + '" data-set-touch="off">DESACTIVADO</button>',
          '    </div>',
          '  </div>',
          '  <div class="cr-setting-row cr-setting-wide"><div><strong>TAMAÑO DE BOTONES</strong><span>Adapta el tamaño táctil de dirección y pedales (60–88 px)</span></div>',
          '    <div class="cr-seg-group">',
          '      <button class="cr-seg-btn' + (tPrefs.size === "small"  ? " active red" : "") + '" data-tc-size="small">PEQUEÑO</button>',
          '      <button class="cr-seg-btn' + (tPrefs.size === "medium" ? " active red" : "") + '" data-tc-size="medium">MEDIANO</button>',
          '      <button class="cr-seg-btn' + (tPrefs.size === "large"  ? " active red" : "") + '" data-tc-size="large">GRANDE</button>',
          '    </div>',
          '  </div>',
          '  <div class="cr-setting-row cr-setting-wide"><div><strong>TIPO DE DIRECCIÓN TÁCTIL</strong><span>Botones clásicos ◀ ▶ con deslizamiento o deslizador proporcional</span></div>',
          '    <div class="cr-seg-group">',
          '      <button class="cr-seg-btn' + (tPrefs.steerStyle === "buttons" ? " active red" : "") + '" data-tc-steer="buttons">BOTONES &#9664; &#9654;</button>',
          '      <button class="cr-seg-btn' + (tPrefs.steerStyle === "slider"  ? " active red" : "") + '" data-tc-steer="slider">DESLIZADOR TÁCTIL</button>',
          '    </div>',
          '  </div>',
          '  <div class="cr-setting-row cr-setting-wide"><div><strong>DISTRIBUCIÓN DE CONTROLES</strong><span>Estándar (Dir. Izq / Pedales Der), Invertido (zurdos) o Compacto</span></div>',
          '    <div class="cr-seg-group">',
          '      <button class="cr-seg-btn' + (tPrefs.layout === "standard" ? " active red" : "") + '" data-tc-layout="standard">ESTÁNDAR</button>',
          '      <button class="cr-seg-btn' + (tPrefs.layout === "swapped"  ? " active red" : "") + '" data-tc-layout="swapped">INVERTIDO</button>',
          '      <button class="cr-seg-btn' + (tPrefs.layout === "compact"  ? " active red" : "") + '" data-tc-layout="compact">COMPACTO</button>',
          '    </div>',
          '  </div>',
          '</div>',
          '<div class="cr-veg-panel" style="margin-top:8px;">',
          '  <div class="cr-veg-head">',
          '    <h3>TRANSPARENCIA DE BOTONES TÁCTILES</h3>',
          '    <div class="cr-veg-readout" id="cr-tc-op-val">' + tPrefs.opacity + '%</div>',
          '  </div>',
          '  <div class="cr-range-wrap">',
          '    <input type="range" id="rng-tc-opacity" class="cr-range" min="35" max="100" step="5" value="' + tPrefs.opacity + '" style="--val:' + ((tPrefs.opacity - 35) / 65 * 100).toFixed(1) + '%;" />',
          '  </div>',
          '  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">',
          '    <button class="cr-btn" id="btn-tc-guide">VER GUÍA DE CONTROLES</button>',
          '    <button class="cr-btn" id="btn-tc-reset">RESTAURAR PREDETERMINADOS</button>',
          '  </div>',
          '</div>'
        ].join("\n");
      } else {
        // CONTROLES (organizados en 3 columnas editoriales, removidos del HUD en pista!)
        var touchMode = (window.CMR.TouchControls && window.CMR.TouchControls.getMode) ? window.CMR.TouchControls.getMode() : "auto";
        tabContent = [
          '<div class="cr-settings-list">',
          '  <div class="cr-setting-row"><div><strong>CONTROLES TÁCTILES</strong><span>Botones en pantalla para manejar desde el celular o la tablet</span></div>',
          '    <div class="cr-seg-group">',
          '      <button class="cr-seg-btn' + (touchMode === "auto" ? " active red" : "") + '" data-set-touch="auto">AUTOMÁTICO</button>',
          '      <button class="cr-seg-btn' + (touchMode === "on" ? " active red" : "") + '" data-set-touch="on">SIEMPRE</button>',
          '      <button class="cr-seg-btn' + (touchMode === "off" ? " active red" : "") + '" data-set-touch="off">NUNCA</button>',
          '    </div>',
          '  </div>',
          '</div>',
          '<div class="cr-controls-grid">',
          '  <div class="cr-ctrl-group">',
          '    <div class="cr-ctrl-head">MANEJO</div>',
          '    <div class="cr-ctrl-row"><span>Acelerar / Frenar</span><div><kbd>W</kbd> <kbd>S</kbd> / <kbd>&uarr;</kbd> <kbd>&darr;</kbd></div></div>',
          '    <div class="cr-ctrl-row"><span>Doblar (o joystick)</span><div><kbd>A</kbd> <kbd>D</kbd> / <kbd>&larr;</kbd> <kbd>&rarr;</kbd></div></div>',
          '    <div class="cr-ctrl-row"><span>Freno de mano</span><div><kbd>ESPACIO</kbd></div></div>',
          '    <div class="cr-ctrl-row"><span>Subir / bajar cambio</span><div><kbd>E</kbd> / <kbd>Q</kbd></div></div>',
          '    <div class="cr-ctrl-row"><span>Tipo de manejo PRO / SIM</span><div><kbd>Z</kbd></div></div>',
          '    <div class="cr-ctrl-row"><span>Frenos ABS</span><div><kbd>X</kbd></div></div>',
          '    <div class="cr-ctrl-row"><span>Volver el auto al camino</span><div><kbd>R</kbd></div></div>',
          '  </div>',
          '  <div class="cr-ctrl-group">',
          '    <div class="cr-ctrl-head">CÁMARAS Y MAPA</div>',
          '    <div class="cr-ctrl-row"><span>Cambiar cámara</span><div><kbd>C</kbd></div></div>',
          '    <div class="cr-ctrl-row"><span>Mirar hacia atrás</span><div><kbd>V</kbd></div></div>',
          '    <div class="cr-ctrl-row"><span>Mapa chico / completo</span><div><kbd>M</kbd></div></div>',
          '    <div class="cr-ctrl-row"><span>Datos del auto en pantalla</span><div><kbd>T</kbd></div></div>',
          '    <div class="cr-ctrl-row"><span>Auto fantasma</span><div><kbd>O</kbd></div></div>',
          '    <div class="cr-ctrl-row"><span>Ajustar vista desde adentro</span><div><kbd>F4</kbd></div></div>',
          '    <div class="cr-ctrl-row"><span>Modo foto / repetición</span><div><kbd>F8</kbd> / <kbd>F9</kbd></div></div>',
          '  </div>',
          '  <div class="cr-ctrl-group">',
          '    <div class="cr-ctrl-head">TALLER Y JUEGO</div>',
          '    <div class="cr-ctrl-row"><span>Pausa / Volver atrás</span><div><kbd>ESC</kbd></div></div>',
          '    <div class="cr-ctrl-row"><span>Garaje y puesta a punto</span><div><kbd>G</kbd></div></div>',
          '    <div class="cr-ctrl-row"><span>Elegir tramo y clima</span><div><kbd>P</kbd></div></div>',
          '    <div class="cr-ctrl-row"><span>Reparar auto al 100%</span><div><kbd>F</kbd></div></div>',
          '    <div class="cr-ctrl-row"><span>Faros auxiliares</span><div><kbd>L</kbd></div></div>',
          '    <div class="cr-ctrl-row"><span>Tramo siguiente</span><div><kbd>N</kbd></div></div>',
          '    <div class="cr-ctrl-row"><span>Sonido / voz del copiloto / calidad gráfica</span><div><kbd>U</kbd> / <kbd>B</kbd> / <kbd>F2</kbd></div></div>',
          '  </div>',
          '</div>'
        ].join("\n");
      }
      if (activeSettingsTab === "savedata") {
        tabContent = '<div id="cr6-settings-savedata"></div>';
      } else if (activeSettingsTab === "credits") {
        tabContent = (window.CMR.CreditsUI && window.CMR.CreditsUI.render) ? window.CMR.CreditsUI.render(true) : '';
      } else if (activeSettingsTab === "support") {
        tabContent = (window.CMR.CreditsUI && window.CMR.CreditsUI.renderSupportScreen) ? window.CMR.CreditsUI.renderSupportScreen(true) : '';
      }

      return [
        '<div class="cr9-screen cr9-settings-screen">',
        '  <div class="cr9-settings-pane">',
        '    <div class="cr9-head-row">',
        '      <div><div class="cr9-kicker">SISTEMA · GRÁFICOS · CONDUCCIÓN · AUDIO</div><h2 class="cr9-title">AJUSTES</h2></div>',
        '    </div>',
        '    ' + subTabsHtml,
        '    <div class="cr9-settings-scroll">' + tabContent + '</div>',
        (cameFromRace
          ? [
              '    <div class="cr9-foot-bar">',
              '      <div class="cr9-foot-btns">',
              '        <button class="cr9-act" id="btn-set-pause">VOLVER A PAUSA</button>',
              '        <button class="cr9-act danger" id="btn-set-exit">SALIR AL MENÚ</button>',
              '      </div>',
              '      <button class="cr9-act run" id="btn-set-resume">' + ICONS.play + (vegDirtyReload ? ' APLICAR Y REANUDAR' : ' REANUDAR CARRERA') + '</button>',
              '    </div>'
            ].join("\n")
          : [
              '    <div class="cr9-foot-bar">',
              '      <button class="cr9-act" id="btn-set-back">VOLVER A INICIO</button>',
              '      <button class="cr9-act run" id="btn-set-drive">' + ICONS.play + ' IR A MANEJAR</button>',
              '    </div>'
            ].join("\n")),
        '  </div>',
        '</div>'
      ].join("\n");
    }

    // RÉCORDS & HISTORIAL — Dossier de Piloto AAA sobre el Estudio 3D
    var stagesAll = window.CMR.StageData ? (window.CMR.StageData.getOrderedStages ? window.CMR.StageData.getOrderedStages() : window.CMR.StageData.STAGES) : [];
    var recGolds = 0, recDone = 0;
    for (var rc0 = 0; rc0 < stagesAll.length; rc0++) {
      var r0 = window.CMR.Storage ? window.CMR.Storage.getRecord(stagesAll[rc0].id) : null;
      if (r0) { recDone++; if (r0.medal === "gold") recGolds++; }
    }
    var recTabs = [["all", "TODOS"], ["argentina", "AR"], ["finland", "FI"], ["sweden", "SE"], ["spain", "ES"], ["monaco", "MC"], ["uk", "UK"], ["japan", "JP"], ["usa", "US"], ["australia", "AU"], ["greece", "GR"], ["germany", "DE"], ["portugal", "PT"], ["italy", "IT"]];
    var recTabsHtml = '<div class="cr9-rec-tabs">';
    for (var rt = 0; rt < recTabs.length; rt++) {
      recTabsHtml += '<button class="crg-pill' + (activeRecordsCountry === recTabs[rt][0] ? ' active' : '') + '" data-rec-country="' + recTabs[rt][0] + '">' + recTabs[rt][1] + '</button>';
    }
    recTabsHtml += '</div>';

    var rows = "";
    for (var sIdx = 0; sIdx < stagesAll.length; sIdx++) {
      var stR = stagesAll[sIdx];
      if (activeRecordsCountry !== "all" && stR.country !== activeRecordsCountry) continue;
      var rec = window.CMR.Storage ? window.CMR.Storage.getRecord(stR.id) : null;
      var stRecCirc = !!(stR && (stR.isCircuit || stR.closed || stR.country === "circuit"));
      var hasG = !stRecCirc && window.CMR.Storage && window.CMR.Storage.hasGhost(stR.id);
      var carLabel = rec && window.CMR.CarSpecs ? window.CMR.CarSpecs.getById(rec.carId).name : "—";
      var mClsR = rec && rec.medal && rec.medal !== "none" ? rec.medal : "";
      rows += '<tr><td><strong>' + stR.code + '</strong> ' + stR.name + (hasG ? ' <span class="cr-tag ghost">FANTASMA</span>' : '') + '</td>' +
        '<td class="mono">' + (rec ? formatTime(rec.time) : "--:--.--") + '</td>' +
        '<td class="mono" style="color:var(--cr-amber);">' + formatTime(stR.targetTimes.gold) + '</td>' +
        '<td>' + carLabel + '</td>' +
        '<td class="mono">' + (mClsR ? '<span class="cr-medal-dot ' + mClsR + '">' + medalName(rec.medal) + '</span>' : '—') + '</td></tr>';
    }
    var hist = window.CMR.Storage ? window.CMR.Storage.getChampionshipHistory() : [];
    var histHtml = hist.length
      ? hist.slice(0, 5).map(function (h) {
          return '<div class="cr9-hist-row"><b>P' + h.position + '</b><span>' + h.difficulty.toUpperCase() + '</span><span>TOTAL ' + formatTime(h.totalTime) + '</span><small>' + h.date + '</small></div>';
        }).join("")
      : '<div class="cr9-hist-empty">Todavía no completaste un Campeonato Mundial.</div>';

    return [
      '<div class="cr9-screen cr9-records-screen">',
      '  <div class="cr9-head-row">',
      '    <div><div class="cr9-kicker">DOSSIER DE PILOTO · TELEMETRÍA Y MEDALLAS</div><h2 class="cr9-title">PLANILLA DE TIEMPOS</h2></div>',
      '    <div class="cr9-driver-strip">',
      '      <input id="inp-driver-name" class="cr-input" value="' + prof.driverName + '" maxlength="16" aria-label="Nombre del piloto" />',
      '      <button class="crg-pill active" id="btn-save-driver">GUARDAR</button>',
      '    </div>',
      '  </div>',
      '  <div class="cr9-rec-kpis">',
      '    <div class="cr9-kpi"><span>TRAMOS CON RÉCORD</span><b>' + recDone + ' / ' + stagesAll.length + '</b></div>',
      '    <div class="cr9-kpi"><span>MEDALLAS ORO</span><b class="gold">' + recGolds + '</b></div>',
      '    <div class="cr9-kpi"><span>TÍTULOS MUNDIALES</span><b class="red">' + (prof.championshipsWon || 0) + '</b></div>',
      '    <div class="cr9-kpi"><span>PASADAS TOTALES</span><b>' + (prof.stagesCompleted || 0) + '</b></div>',
      '  </div>',
      '  ' + recTabsHtml,
      '  <div class="cr9-rec-scroll">',
      '    <table class="cr-table"><thead><tr><th>TRAMO</th><th>TU RÉCORD</th><th>ORO</th><th>AUTO</th><th>MEDALLA</th></tr></thead><tbody>' + rows + '</tbody></table>',
      '    ' + (window.CMR.DriveStats && window.CMR.DriveStats.renderCareerHtml ? window.CMR.DriveStats.renderCareerHtml() : ''),
      '    <div class="cr-field-label" style="margin-top:14px;">HISTORIAL DE CAMPEONATOS</div>',
      '    ' + histHtml,
      '  </div>',
      '  <div class="cr9-foot-bar">',
      '    <div class="cr9-foot-btns">',
      '      <button class="cr9-act" id="btn-rec-save">GUARDAR / CARGAR [F10]</button>',
      '      <button class="cr9-act" id="btn-reset-records">BORRAR RÉCORDS</button>',
      '    </div>',
      '    <button class="cr9-act primary" id="btn-rec-back">VOLVER A INICIO</button>',
      '  </div>',
      '</div>'
    ].join("\n");
  }

  function renderMainMenu() {
    syncChampDifficulty(); // v5.119: la dificultad del campeonato sigue a la global
    if (!rootEl) return;
    var prof = window.CMR.Storage ? window.CMR.Storage.getProfile() : { driverName: "PILOTO", championshipsWon: 0, stagesCompleted: 0 };
    var car  = window.CMR.CarSpecs ? window.CMR.CarSpecs.getSelected() : { name: "CALDER KESTREL RS PRO", category: "PRO RALLY" };
    var st   = (selStageId !== "proving_ground" && window.CMR.StageData) ? window.CMR.StageData.getStageById(selStageId) : null;

    var titleMap = {
      home:         'central de <strong>rally</strong>',
      championship: 'campeonato <strong>mundial</strong>',
      quick:        'tramo <strong>rápido</strong>',
      timetrial:    'contra<strong>rreloj</strong>',
      events:       'eventos <strong>especiales</strong>',
      records:      'planilla de <strong>tiempos</strong>',
      settings:     'puesta a <strong>punto</strong>',
      support:      'apoyar el <strong>proyecto</strong>'
    };

    var raceGroup = ["world_tour", "quick", "world_circuits", "championship", "events", "licenses", "timetrial", "split_screen"];
    var garageGroup = ["dealership", "vehicles", "workshop"];
    var profGroup = ["profile", "records", "savedata"];
    var setGroup = ["settings", "credits", "support"];
    if (raceGroup.indexOf(activeSection) >= 0) lastRaceSection = activeSection;

    var activeTop = "home";
    if (raceGroup.indexOf(activeSection) >= 0) activeTop = "race";
    else if (garageGroup.indexOf(activeSection) >= 0) activeTop = "garage";
    else if (profGroup.indexOf(activeSection) >= 0) activeTop = "profile";
    else if (setGroup.indexOf(activeSection) >= 0) activeTop = "settings";

    var navDefs = [
      ["home",     "Inicio"],
      ["race",     "Correr"],
      ["garage",   "Garaje"],
      ["profile",  "Perfil"],
      ["settings", "Ajustes"]
    ];

    var navHtml = "";
    for (var i = 0; i < navDefs.length; i++) {
      var item = navDefs[i];
      var isAct = (activeTop === item[0]);
      navHtml += '<button class="cr-nav-tab' + (isAct ? ' active' : '') + '" data-nav="' + item[0] + '"><span>' + item[1] + '</span></button>';
    }

    var inRaceSettings = !!(cameFromRace && activeSection === "settings");
    if (window.CMR.SplitScreen && window.CMR.SplitScreen.isActive && window.CMR.SplitScreen.isActive()) {
      if (!inRaceSettings) {
        window.CMR.SplitScreen.stop();
      } else if (window.CMR.SplitScreen.setMenuHidden) {
        window.CMR.SplitScreen.setMenuHidden(true);
      }
    }
    var compactStatusHtml = (window.CMR.CareerUI && window.CMR.CareerUI.renderCompactStatus)
      ? window.CMR.CareerUI.renderCompactStatus()
      : '<button type="button" class="crp-driver" data-nav="profile"><strong>' + prof.driverName + '</strong></button>';

    var headerHtml = inRaceSettings
      ? [
          '  <header class="crp-bar crp-bar-paused">',
          '    <div class="crp-brand"><img class="crp-brand-logo" src="assets/logo-wordmark-v3.svg" alt="STAGEMETRY" width="916" height="276" draggable="false" onerror="this.style.display=\x27none\x27;if(this.nextElementSibling)this.nextElementSibling.style.display=\x27inline\x27;" /><span class="crp-brand-fb" style="display:none">Stage<b>metry</b></span></div>',
          '    <div class="crp-pause-crumb"><span>EN PAUSA</span><i>·</i><strong>AJUSTES</strong></div>',
          '    <div class="crp-pause-hint">ESC · VOLVER A PAUSA</div>',
          '  </header>'
        ].join("\n")
      : [
          '  <header class="crp-bar cr6-unified-bar" data-country="' + (st && st.country ? st.country : '') + '">',
          '    <button type="button" class="crp-brand cr6-brand-btn" data-nav="home" title="Volver a Inicio"><img class="crp-brand-logo" src="assets/logo-wordmark-v3.svg" alt="STAGEMETRY" width="916" height="276" draggable="false" onerror="this.style.display=\x27none\x27;if(this.nextElementSibling)this.nextElementSibling.style.display=\x27inline\x27;" /><span class="crp-brand-fb" style="display:none">Stage<b>metry</b></span></button>',
          '    <nav class="cr-nav-strip cr6-nav-5" aria-label="Navegación principal">' + navHtml + '</nav>',
          '    ' + compactStatusHtml,
          '  </header>'
        ].join("\n");

    var subBarHtml = (!inRaceSettings && window.CMR.CareerUI && window.CMR.CareerUI.renderSubBar)
      ? window.CMR.CareerUI.renderSubBar(activeSection)
      : "";
    rootEl.innerHTML = [
      '<div class="cr-studio-layer crp-shell" id="cr-main-studio" data-section="' + activeSection + '"' + (inRaceSettings ? ' data-from-race="1"' : '') + '>',
      headerHtml,
      subBarHtml,
      '  <div class="cr-main-viewport">',
      '    <div class="cr-spatial-plane">',
      '      <section class="cr-deck">' + renderSectionBody() + '</section>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join("\n");

    plainText(rootEl);
    bindMainMenuEvents();
    bindStageCarousel();
    if (window.CMR.CareerUI && window.CMR.CareerUI.bindEvents) {
      window.CMR.CareerUI.bindEvents(rootEl, renderMainMenu);
    }
    var inlineSd = rootEl.querySelector("#cr6-settings-savedata") || rootEl.querySelector("#cr6-profile-savedata");
    if (inlineSd && window.CMR.SaveManager && window.CMR.SaveManager.mountInline) {
      window.CMR.SaveManager.mountInline(inlineSd);
    }
    var actTab = rootEl.querySelector(".cr-nav-tab.active");
    if (actTab && actTab.scrollIntoView) actTab.scrollIntoView({ block: "nearest", inline: "center" });
  }

  function bindMainMenuEvents() {
    if (!rootEl) return;
    function bindAll(sel, fn) {
      var list = rootEl.querySelectorAll(sel);
      for (var i = 0; i < list.length; i++) list[i].addEventListener("click", fn);
    }
    bindAll("[data-nav]", function () {
      var target = this.getAttribute("data-nav");
      playUiTick(false);
      if (target === "race") target = lastRaceSection || "world_tour";
      if (target === "garage" || target === "vehicles") {
        if (window.CMR.GarageSetup) window.CMR.GarageSetup.open((window.CMR.Career && window.CMR.Career.isCareerMode()) ? "my_vehicles" : "manufacturers", null, { returnTo: "home" });
        return;
      }
      if (target === "workshop") {
        if (window.CMR.GarageSetup) window.CMR.GarageSetup.open("setup", null, { returnTo: "home" });
        return;
      }
      activeSection = target;
      if (window.CMR.Events && window.CMR.Events.emit) window.CMR.Events.emit("menu:sectionChanged", { section: target });
      renderMainMenu();
    });
    bindAll("[data-go-sec]", function () {
      playUiTick(false);
      var sec = this.getAttribute("data-go-sec");
      if (sec === "vehicles") {
        var retV = (activeSection === "dealership") ? "dealership" : "home";
        if (window.CMR.GarageSetup) window.CMR.GarageSetup.open((window.CMR.Career && window.CMR.Career.isCareerMode()) ? "my_vehicles" : "manufacturers", null, { returnTo: retV, returnOnConfirm: "home" });
        return;
      }
      if (sec === "workshop") {
        var retW = (activeSection === "dealership") ? "dealership" : null;
        if (window.CMR.GarageSetup) window.CMR.GarageSetup.open("setup", null, { returnTo: retW });
        return;
      }
      activeSection = sec;
      if (window.CMR.Events && window.CMR.Events.emit) window.CMR.Events.emit("menu:sectionChanged", { section: sec });
      renderMainMenu();
    });
    bindCopyAliasButtons(rootEl);
    bindAll("[data-rec-country]", function () {
      playUiTick(false);
      activeRecordsCountry = this.getAttribute("data-rec-country");
      renderMainMenu();
    });

    // Arrastre 360° del auto en vivo directamente desde la pantalla de Inicio (igual que en el Garaje!)
    var homeStage = document.getElementById("cr9-home-stage");
    if (homeStage && window.CMR.StudioShowroom && window.CMR.StudioShowroom.orbitBy) {
      var dragOn = false, lx = 0, ly = 0;
      homeStage.addEventListener("pointerdown", function (e) {
        if (e.target && e.target.closest && e.target.closest("button, a, input, .cr9-next-card, .cr9-resume-card")) return;
        dragOn = true; lx = e.clientX; ly = e.clientY;
        homeStage.classList.add("is-dragging");
      });
      homeStage.addEventListener("pointermove", function (e) {
        if (!dragOn) return;
        window.CMR.StudioShowroom.orbitBy(e.clientX - lx, e.clientY - ly);
        lx = e.clientX; ly = e.clientY;
      });
      var endDrag = function () {
        if (!dragOn) return;
        dragOn = false;
        homeStage.classList.remove("is-dragging");
        if (window.CMR.StudioShowroom.resumeSpin) window.CMR.StudioShowroom.resumeSpin();
      };
      homeStage.addEventListener("pointerup", endDrag);
      homeStage.addEventListener("pointercancel", endDrag);
      homeStage.addEventListener("pointerleave", endDrag);
    }
    bindAll("[data-pick-car]", function () {
      playUiTick(false);
      if (window.CMR.GarageSetup) window.CMR.GarageSetup.selectCar(this.getAttribute("data-pick-car"));
      renderMainMenu();
    });
    bindAll("[data-pick-stage]", function () {
      playUiTick(false);
      setSelectedStage(this.getAttribute("data-pick-stage"));
      if (!userLockedWeather && selStageId !== "proving_ground" && window.CMR.StageData) {
        selWeatherId = window.CMR.StageData.getStageById(selStageId).defaultWeather || "day";
      }
      renderMainMenu();
    });
    bindAll("[data-pick-weather]", function () {
      playUiTick(false);
      var picked = this.getAttribute("data-pick-weather");
      if (picked === "auto") {
        userLockedWeather = false;
        if (selStageId !== "proving_ground" && window.CMR.StageData) {
          selWeatherId = window.CMR.StageData.getStageById(selStageId).defaultWeather || "day";
        } else {
          selWeatherId = "day";
        }
      } else {
        userLockedWeather = true;
        selWeatherId = picked;
      }
      if (window.CMR.WeatherSystem) window.CMR.WeatherSystem.apply(selWeatherId, true);
      renderMainMenu();
    });
    bindAll("[data-pick-time]", function () {
      playUiTick(false);
      var SD = window.CMR.StageData;
      var pw = (SD && SD.parseWeather) ? SD.parseWeather(selWeatherId) : { time: "day", cond: "clear" };
      userLockedWeather = true;
      selWeatherId = (SD && SD.composeWeather) ? SD.composeWeather(this.getAttribute("data-pick-time"), pw.cond) : this.getAttribute("data-pick-time");
      if (window.CMR.WeatherSystem) window.CMR.WeatherSystem.apply(selWeatherId, true);
      renderMainMenu();
    });
    bindAll("[data-pick-cond]", function () {
      playUiTick(false);
      var SD = window.CMR.StageData;
      var pw = (SD && SD.parseWeather) ? SD.parseWeather(selWeatherId) : { time: "day", cond: "clear" };
      userLockedWeather = true;
      selWeatherId = (SD && SD.composeWeather) ? SD.composeWeather(pw.time, this.getAttribute("data-pick-cond")) : this.getAttribute("data-pick-cond");
      if (window.CMR.WeatherSystem) window.CMR.WeatherSystem.apply(selWeatherId, true);
      renderMainMenu();
    });
    onClick("btn-sc-dir", function () {
      playUiTick(false);
      selStageReversed = !selStageReversed;
      renderMainMenu();
    });
    bindAll("[data-sa-country]", function () {
      playUiTick(false);
      activeCountryFilter = this.getAttribute("data-sa-country");
      renderMainMenu();
    });
    bindAll("[data-run-event]", function () {
      playUiTick(true);
      launchEvent(this.getAttribute("data-run-event"));
    });
    bindAll("[data-pick-series]", function () {
      playUiTick(false);
      selChampSeries = this.getAttribute("data-pick-series");
      renderMainMenu();
    });
    bindAll("[data-pick-diff]", function () {
      playUiTick(false);
      selDifficulty = this.getAttribute("data-pick-diff");
      // v5.119 — novice/pro/legend quedan mapeados con la dificultad global easy/medium/hard
      var CHd = window.CMR.Championship;
      if (CHd && CHd.CHAMP_TO_GLOBAL && window.CMR.Storage && window.CMR.Storage.setDifficulty) {
        window.CMR.Storage.setDifficulty(CHd.CHAMP_TO_GLOBAL[selDifficulty] || "medium");
      }
      renderMainMenu();
    });
    bindAll("[data-pick-gdiff]", function () {
      playUiTick(false);
      if (window.CMR.Storage && window.CMR.Storage.setDifficulty) window.CMR.Storage.setDifficulty(this.getAttribute("data-pick-gdiff"));
      syncChampDifficulty();
      renderMainMenu();
    });
    bindAll("[data-pick-laps]", function () {
      playUiTick(false);
      if (window.CMR.Storage && window.CMR.Storage.setCircuitLaps) window.CMR.Storage.setCircuitLaps(this.getAttribute("data-pick-laps"));
      renderMainMenu();
    });

    function onClick(id, fn) { var el = document.getElementById(id); if (el) el.addEventListener("click", fn); }
    onClick("btn-ch-vehicles", function () { playUiTick(false); if (window.CMR.GarageSetup) window.CMR.GarageSetup.open((window.CMR.Career && window.CMR.Career.isCareerMode()) ? "my_vehicles" : "manufacturers"); });
    onClick("btn-sa-vehicles", function () { playUiTick(false); if (window.CMR.GarageSetup) window.CMR.GarageSetup.open((window.CMR.Career && window.CMR.Career.isCareerMode()) ? "my_vehicles" : "manufacturers"); });
    onClick("btn-rec-save", function () { playUiTick(false); if (window.CMR.SaveManager) window.CMR.SaveManager.togglePanel(); });
    onClick("btn-open-setup-q", function () { playUiTick(false); if (window.CMR.GarageSetup) window.CMR.GarageSetup.open("setup"); });
    onClick("btn-home-instant", function () { playUiTick(true); launchQuickOrTrial("quick"); });
    onClick("btn-start-quick", function () { playUiTick(true); launchQuickOrTrial("quick"); });
    onClick("btn-start-tt", function () { playUiTick(true); launchQuickOrTrial("timetrial"); });
    onClick("btn-home-resume", function () { playUiTick(true); closeMain(); if (window.CMR.Championship) window.CMR.Championship.resumeSaved(); });
    onClick("btn-ch-resume", function () { playUiTick(true); closeMain(); if (window.CMR.Championship) window.CMR.Championship.resumeSaved(); });
    onClick("btn-ch-start", function () {
      playUiTick(true);
      currentGameMode = "championship";
      closeMain();
      if (window.CMR.Championship) {
        window.CMR.Championship.startNew(selDifficulty, window.CMR.CarSpecs ? window.CMR.CarSpecs.getSelectedId() : null, selChampSeries);
      }
    });
    onClick("btn-save-driver", function () {
      playUiTick(true);
      var inp = document.getElementById("inp-driver-name");
      if (inp && window.CMR.Storage) window.CMR.Storage.setDriverName(inp.value);
      renderMainMenu();
    });
    onClick("btn-reset-records", function () {
      playUiTick(false);
      if (window.CMR.Storage) window.CMR.Storage.resetAll();
      renderMainMenu();
    });
    onClick("btn-rec-back", function () { playUiTick(false); activeSection = "home"; renderMainMenu(); });

    // Sub-pestañas y Controles de Configuración (Gráficos, Vegetación 100%->0%, Conducción, Audio)
    bindAll("[data-set-tab]", function () {
      playUiTick(false);
      activeSettingsTab = this.getAttribute("data-set-tab");
      renderMainMenu();
    });

    function reloadCurrentStageForVeg(skipRender) {
      vegDirtyReload = false;
      var SM = window.CMR.StageManager;
      if (SM && SM.getCurrentStageDef) {
        var curDef = SM.getCurrentStageDef();
        var loadedId = SM.getCurrentLoadedId ? SM.getCurrentLoadedId() : null;
        var wNow = window.CMR.WeatherSystem ? window.CMR.WeatherSystem.getCurrentId() : null;
        var preserve = !!cameFromRace;
        var targetId = curDef ? curDef.id : (loadedId === "proving_ground" ? "proving_ground" : (selStageId ? resolveSelectedStageId() : null));
        if (targetId) {
          var effW = (curDef || loadedId === "proving_ground") ? wNow : selWeatherId;
          SM.loadStage(targetId, effW, true, { preserveState: preserve, forceRebuild: true });
        }
        if (ctxRef && ctxRef.setPaused && (menuOpen || titleScreenOpen)) ctxRef.setPaused(true);
        if (ctxRef && ctxRef.showToast && window.CMR.VisualFX) {
          ctxRef.showToast(preserve ? "GRÁFICOS APLICADOS (SIN REINICIAR)" : "CAMBIOS APLICADOS AL TRAMO");
        }
      }
      if (!skipRender) renderMainMenu();
    }

    var vegSlider = document.getElementById("rng-veg-density");
    if (vegSlider) {
      vegSlider.addEventListener("input", function () {
        var v = parseInt(this.value, 10) || 0;
        this.style.setProperty("--val", v + "%");
        if (window.CMR.VisualFX && window.CMR.VisualFX.updateSettings) {
          window.CMR.VisualFX.updateSettings({ vegetationDensity: v }, true);
        }
        vegDirtyReload = true;
        var valEl = document.getElementById("cr-veg-val");
        var lbl = v === 100 ? "MÁXIMA"
          : (v === 0 ? "SIN VEGETACIÓN"
          : (v >= 70 ? "DENSA" : (v >= 35 ? "EQUILIBRADA" : "MÍNIMA")));
        if (valEl) valEl.innerHTML = v + '% <small id="cr-veg-desc">' + lbl + '</small>';
      });
      vegSlider.addEventListener("change", function () {
        playUiTick(false);
        renderMainMenu();
      });
    }

    bindAll("[data-veg-preset]", function () {
      playUiTick(true);
      var v = parseInt(this.getAttribute("data-veg-preset"), 10) || 0;
      if (window.CMR.VisualFX && window.CMR.VisualFX.updateSettings) {
        window.CMR.VisualFX.updateSettings({ vegetationDensity: v }, true);
      }
      reloadCurrentStageForVeg();
    });

    onClick("btn-apply-veg", function () {
      playUiTick(true);
      reloadCurrentStageForVeg();
    });

    bindAll("[data-set-qual]", function () {
      playUiTick(false);
      if (window.CMR.VisualFX && window.CMR.VisualFX.updateSettings) {
        window.CMR.VisualFX.updateSettings({ quality: this.getAttribute("data-set-qual") }, false);
      }
      vegDirtyReload = true;
      renderMainMenu();
    });
    onClick("btn-toggle-fullscreen", function () {
      playUiTick(true);
      if (window.CMR.PWA && window.CMR.PWA.toggleFullscreen) window.CMR.PWA.toggleFullscreen();
      setTimeout(function () { if (menuOpen && activeSection === "settings") renderMainMenu(); }, 180);
    });
    onClick("btn-pwa-install", function () {
      playUiTick(true);
      if (window.CMR.PWA && window.CMR.PWA.promptInstall) {
        window.CMR.PWA.promptInstall().then(function () {
          if (menuOpen && activeSection === "settings") renderMainMenu();
        });
      }
    });
    bindAll("[data-set-touch]", function () {
      playUiTick(false);
      if (window.CMR.TouchControls) window.CMR.TouchControls.setMode(this.getAttribute("data-set-touch"));
      renderMainMenu();
    });
    bindAll("[data-tc-size]", function () {
      playUiTick(false);
      if (window.CMR.TouchControls && window.CMR.TouchControls.setPrefs) {
        window.CMR.TouchControls.setPrefs({ size: this.getAttribute("data-tc-size") });
      }
      renderMainMenu();
    });
    bindAll("[data-tc-steer]", function () {
      playUiTick(false);
      if (window.CMR.TouchControls && window.CMR.TouchControls.setPrefs) {
        window.CMR.TouchControls.setPrefs({ steerStyle: this.getAttribute("data-tc-steer") });
      }
      renderMainMenu();
    });
    bindAll("[data-tc-layout]", function () {
      playUiTick(false);
      if (window.CMR.TouchControls && window.CMR.TouchControls.setPrefs) {
        window.CMR.TouchControls.setPrefs({ layout: this.getAttribute("data-tc-layout") });
      }
      renderMainMenu();
    });
    var tcOpSlider = document.getElementById("rng-tc-opacity");
    if (tcOpSlider) {
      tcOpSlider.addEventListener("input", function () {
        var v = parseInt(this.value, 10) || 80;
        this.style.setProperty("--val", ((v - 35) / 65 * 100).toFixed(1) + "%");
        var lbl = document.getElementById("cr-tc-op-val");
        if (lbl) lbl.textContent = v + "%";
        if (window.CMR.TouchControls && window.CMR.TouchControls.setPrefs) {
          window.CMR.TouchControls.setPrefs({ opacity: v });
        }
      });
    }
    onClick("btn-tc-guide", function () {
      playUiTick(false);
      if (window.CMR.TouchControls && window.CMR.TouchControls.openGuide) {
        window.CMR.TouchControls.openGuide();
      }
    });
    onClick("btn-tc-reset", function () {
      playUiTick(false);
      if (window.CMR.TouchControls && window.CMR.TouchControls.resetPrefs) {
        window.CMR.TouchControls.resetPrefs();
      }
      if (ctxRef && ctxRef.showToast) ctxRef.showToast("CONTROLES MÓVILES RESTAURADOS");
      renderMainMenu();
    });
    bindAll("[data-set-crowd]", function () {
      playUiTick(false);
      if (window.CMR.VisualFX && window.CMR.VisualFX.updateSettings) {
        window.CMR.VisualFX.updateSettings({ crowdDensity: parseFloat(this.getAttribute("data-set-crowd")) }, true);
      }
      vegDirtyReload = true;
      renderMainMenu();
    });
    bindAll("[data-set-res]", function () {
      playUiTick(false);
      if (window.CMR.VisualFX && window.CMR.VisualFX.updateSettings) {
        window.CMR.VisualFX.updateSettings({ resolution: this.getAttribute("data-set-res") }, false);
      }
      renderMainMenu();
    });
    bindAll("[data-set-drs]", function () {
      playUiTick(false);
      if (window.CMR.VisualFX && window.CMR.VisualFX.updateSettings) {
        window.CMR.VisualFX.updateSettings({ autoDrs: this.getAttribute("data-set-drs") === "1" }, true);
      }
      renderMainMenu();
    });
    bindAll("[data-set-dist]", function () {
      playUiTick(false);
      if (window.CMR.VisualFX && window.CMR.VisualFX.updateSettings) {
        window.CMR.VisualFX.updateSettings({ drawDistance: this.getAttribute("data-set-dist") }, true);
      }
      renderMainMenu();
    });
    bindAll("[data-set-shadows]", function () {
      playUiTick(false);
      if (window.CMR.VisualFX && window.CMR.VisualFX.updateSettings) {
        window.CMR.VisualFX.updateSettings({ shadows: this.getAttribute("data-set-shadows") }, true);
      }
      renderMainMenu();
    });
    bindAll("[data-set-part]", function () {
      playUiTick(false);
      if (window.CMR.VisualFX && window.CMR.VisualFX.updateSettings) {
        window.CMR.VisualFX.updateSettings({ particlesLevel: parseInt(this.getAttribute("data-set-part"), 10) }, true);
      }
      renderMainMenu();
    });
    bindAll("[data-set-glare]", function () {
      playUiTick(false);
      if (window.CMR.VisualFX && window.CMR.VisualFX.updateSettings) {
        window.CMR.VisualFX.updateSettings({ sunGlare: this.getAttribute("data-set-glare") === "1" }, true);
      }
      renderMainMenu();
    });
    bindAll("[data-set-mapcol]", function () {
      playUiTick(false);
      var colId = this.getAttribute("data-set-mapcol");
      if (window.CMR.VisualFX && window.CMR.VisualFX.updateSettings) {
        window.CMR.VisualFX.updateSettings({ mapColor: colId }, true);
      }
      if (window.CMR.CustomHud && window.CMR.CustomHud.applyMapTheme) {
        window.CMR.CustomHud.applyMapTheme();
      }
      renderMainMenu();
    });

    // Sliders & acciones integradas de Calibración / Debug Cabina (1P) dentro de 07 CONFIG -> 02 CONDUCCIÓN
    var eyeRanges = rootEl.querySelectorAll("input[data-eye-prop]");
    for (var er = 0; er < eyeRanges.length; er++) {
      eyeRanges[er].addEventListener("input", function () {
        var prop = this.getAttribute("data-eye-prop");
        var v = parseFloat(this.value);
        var min = parseFloat(this.min), max = parseFloat(this.max);
        var pct = Math.max(0, Math.min(100, ((v - min) / Math.max(1e-5, max - min)) * 100));
        this.style.setProperty("--val", pct.toFixed(1) + "%");
        if (window.CMR.CockpitsHD && window.CMR.CockpitsHD.setActiveEyeProp) {
          var res = window.CMR.CockpitsHD.setActiveEyeProp(prop, v);
          var mapIds = { x: "cfg-eye-vx", y: "cfg-eye-vy", z: "cfg-eye-vz", pitchDeg: "cfg-eye-vp", fov: "cfg-eye-vf" };
          var lbl = document.getElementById(mapIds[prop]);
          if (lbl) lbl.textContent = (prop === "fov" ? (Math.round(v) + "°") : (prop === "pitchDeg" ? (v.toFixed(1) + "°") : v.toFixed(3)));
          var sn = document.getElementById("cfg-eye-snippet");
          if (sn && res && res.snippet) sn.textContent = res.snippet;
        }
      });
    }
    onClick("btn-eye-save", function () {
      playUiTick(true);
      if (window.CMR.CockpitsHD && window.CMR.CockpitsHD.saveActiveEye) window.CMR.CockpitsHD.saveActiveEye();
    });
    onClick("btn-eye-copy", function () {
      playUiTick(false);
      if (window.CMR.CockpitsHD && window.CMR.CockpitsHD.copyActiveEye) window.CMR.CockpitsHD.copyActiveEye();
    });
    onClick("btn-eye-reset", function () {
      playUiTick(false);
      if (window.CMR.CockpitsHD && window.CMR.CockpitsHD.resetActiveEye) window.CMR.CockpitsHD.resetActiveEye();
      renderMainMenu();
    });
    onClick("btn-set-live-cockpit", function () {
      playUiTick(true);
      closeMain();
      if (window.CMR.CockpitsHD && window.CMR.CockpitsHD.toggleDebug && !window.CMR.CockpitsHD.isDebugOpen()) {
        window.CMR.CockpitsHD.toggleDebug();
      }
    });

    var volSlider = document.getElementById("rng-master-vol");
    if (volSlider) {
      volSlider.addEventListener("input", function () {
        var v = parseInt(this.value, 10) || 0;
        this.style.setProperty("--val", v + "%");
        if (window.CMR.SoundEngine && window.CMR.SoundEngine.setVolume) {
          window.CMR.SoundEngine.setVolume(v / 100);
        }
        var vel = document.getElementById("cr-vol-val");
        if (vel) vel.textContent = v + "%";
      });
    }

    onClick("btn-set-handling", function () {
      playUiTick(false);
      window.CMR.Events.emit("input:toggleHandlingMode");
      renderMainMenu();
    });
    onClick("btn-set-trans", function () {
      playUiTick(false);
      window.CMR.Events.emit("input:toggleTransmission");
      renderMainMenu();
    });
    onClick("btn-set-abs", function () {
      playUiTick(false);
      window.CMR.Events.emit("input:toggleAbs");
      renderMainMenu();
    });
    onClick("btn-set-ghost", function () {
      playUiTick(false);
      if (window.CMR.GhostSystem) window.CMR.GhostSystem.toggle();
      renderMainMenu();
    });
    onClick("btn-set-lights", function () {
      playUiTick(false);
      if (window.CMR.GarageSetup && window.CMR.GarageSetup.toggleRallyLights) window.CMR.GarageSetup.toggleRallyLights();
    });
    var musSlider = document.getElementById("rng-music-vol");
    if (musSlider) {
      musSlider.addEventListener("input", function () {
        var mv = parseInt(this.value, 10) || 0;
        this.style.setProperty("--val", mv + "%");
        if (window.CMR.MusicPlayer && window.CMR.MusicPlayer.setVolume) {
          window.CMR.MusicPlayer.setVolume(mv / 100);
        }
        var mel = document.getElementById("cr-mus-val");
        if (mel) mel.textContent = mv + "%";
      });
    }
    onClick("btn-set-music", function () {
      playUiTick(false);
      if (window.CMR.MusicPlayer) window.CMR.MusicPlayer.toggleEnabled();
      renderMainMenu();
    });
    onClick("btn-set-music-next", function () {
      playUiTick(false);
      if (window.CMR.MusicPlayer) window.CMR.MusicPlayer.nextTrack(false);
      renderMainMenu();
    });
    onClick("btn-set-sfx", function () {
      playUiTick(false);
      if (window.CMR.SoundEngine) window.CMR.SoundEngine.toggleMute();
      renderMainMenu();
    });
    var ambSlider = document.getElementById("rng-ambient-vol");
    if (ambSlider) {
      ambSlider.addEventListener("input", function () {
        var av = parseInt(this.value, 10) || 0;
        this.style.setProperty("--val", av + "%");
        if (window.CMR.SoundEngine && window.CMR.SoundEngine.setAmbientVolume) {
          window.CMR.SoundEngine.setAmbientVolume(av / 100);
        }
        var ael = document.getElementById("cr-amb-val");
        if (ael) ael.textContent = av + "%";
      });
    }
    onClick("btn-set-codriver", function () {
      playUiTick(false);
      if (window.CMR.CoDriver && window.CMR.CoDriver.toggleVoice) window.CMR.CoDriver.toggleVoice();
      renderMainMenu();
    });
    onClick("btn-set-cd-style", function () {
      playUiTick(false);
      if (window.CMR.CoDriver && window.CMR.CoDriver.cycleStyle) window.CMR.CoDriver.cycleStyle();
      renderMainMenu();
    });
    onClick("btn-set-voice-next", function () {
      playUiTick(false);
      if (window.CMR.CoDriver && window.CMR.CoDriver.cycleVoice) window.CMR.CoDriver.cycleVoice();
      renderMainMenu();
    });
    onClick("btn-set-voice-test", function () {
      playUiTick(false);
      if (window.CMR.CoDriver && window.CMR.CoDriver.testVoiceSample) window.CMR.CoDriver.testVoiceSample();
    });
    onClick("btn-set-cd-timing", function () {
      playUiTick(false);
      if (window.CMR.CoDriver && window.CMR.CoDriver.cycleTiming) window.CMR.CoDriver.cycleTiming();
      renderMainMenu();
    });
    onClick("btn-set-back", function () { playUiTick(false); activeSection = "home"; renderMainMenu(); });
    onClick("btn-set-pause", function () {
      playUiTick(false);
      closeMain(true);
      openPause();
    });
    onClick("btn-set-exit", function () {
      playUiTick(false);
      var doExitSet = function () {
        vegDirtyReload = false;
        cameFromRace = false;
        if (window.CMR.SplitScreen && window.CMR.SplitScreen.isActive && window.CMR.SplitScreen.isActive()) {
          window.CMR.SplitScreen.stop();
        }
        if (window.CMR.Career && window.CMR.Career.restoreLoanedCarIfNeeded) {
          window.CMR.Career.restoreLoanedCarIfNeeded();
          window.CMR.Career.clearContext();
          window.CMR.Career.syncSelectedCarWithEngine();
        }
        activeSection = "home";
        renderMainMenu();
      };
      if (!isRaceInProgress()) { doExitSet(); return; }
      openConfirm({
        tone: "exit",
        title: "¿SALIR AL MENÚ PRINCIPAL?",
        sub: "Se perderá el progreso y el tiempo de la sesión actual.",
        onAccept: doExitSet
      });
    });
    onClick("btn-set-resume", function () {
      playUiTick(true);
      if (vegDirtyReload) reloadCurrentStageForVeg(true);
      closeMain(false);
    });
    onClick("btn-set-drive", function () {
      playUiTick(true);
      if (vegDirtyReload) vegDirtyReload = false;
      var crD = window.CMR.Career;
      if (crD && crD.isCareerMode && crD.isCareerMode()) {
        var profD = crD.getProfile ? crD.getProfile() : null;
        if (profD && profD.tourProgress && profD.tourProgress.tourId && crD.startTour) {
          var resT = crD.startTour(profD.tourProgress.tourId);
          if (resT && resT.ok) return;
          if (window.CMR.CareerUI && window.CMR.CareerUI.notify) {
            window.CMR.CareerUI.notify("REVISÁ LOS REQUISITOS", (resT && resT.error) || "", "err");
          }
          openMain("world_tour", false);
          return;
        }
      }
      var savedChD = (window.CMR.Storage && window.CMR.Storage.loadChampionship) ? window.CMR.Storage.loadChampionship() : null;
      if (savedChD && savedChD.active && window.CMR.Championship && window.CMR.Championship.resumeSaved) {
        closeMain();
        window.CMR.Championship.resumeSaved();
        return;
      }
      launchQuickOrTrial("quick");
    });
  }

  function setSuspended(flag) {
    suspended = !!flag;
    if (rootEl) {
      rootEl.style.display = suspended ? "none" : "";
    }
    if (suspended) {
      stopMenuOrbit();
    } else if (menuOpen || titleScreenOpen) {
      startMenuOrbit();
    }
  }

  function openMain(section, fromRace) {
    if (section) activeSection = section;
    if (fromRace !== undefined) cameFromRace = !!fromRace;
    closeConfirm();
    pauseOpen = false;
    titleScreenOpen = false;
    menuOpen = true;
    suspended = false;
    if (rootEl) rootEl.style.display = "";
    if (ctxRef && ctxRef.setPaused) ctxRef.setPaused(true);
    if (window.CMR.PitStopHD && window.CMR.PitStopHD.reset) window.CMR.PitStopHD.reset();
    if (window.CMR.SplitScreen && window.CMR.SplitScreen.isActive && window.CMR.SplitScreen.isActive()) {
      if (!cameFromRace) window.CMR.SplitScreen.stop();
      else if (window.CMR.SplitScreen.setMenuHidden) window.CMR.SplitScreen.setMenuHidden(true);
    }
    if (!cameFromRace) {
      if (window.CMR.Career && window.CMR.Career.restoreLoanedCarIfNeeded) {
        window.CMR.Career.restoreLoanedCarIfNeeded();
        window.CMR.Career.clearContext();
        window.CMR.Career.syncSelectedCarWithEngine();
      }
      if (window.CMR.SaveManager && window.CMR.SaveManager.saveNow) {
        try { window.CMR.SaveManager.saveNow(false); } catch (eSmM) {}
      }
    }
    var hud = document.getElementById("hud-root");
    if (hud) hud.classList.add("hidden");
    renderMainMenu();
    startMenuOrbit();
    if (window.CMR.MusicPlayer && window.CMR.MusicPlayer.setMenuActive) {
      window.CMR.MusicPlayer.setMenuActive(true);
    }
  }

  function closeMain(keepPaused) {
    if (window.CMR.MusicPlayer && window.CMR.MusicPlayer.setMenuActive) {
      window.CMR.MusicPlayer.setMenuActive(false);
    }
    menuOpen = false;
    titleScreenOpen = false;
    suspended = false;
    cameFromRace = false;
    stopMenuOrbit();
    if (rootEl) {
      rootEl.style.display = "";
      rootEl.innerHTML = "";
    }
    var inSplitClose = !!(window.CMR.SplitScreen && window.CMR.SplitScreen.isActive && window.CMR.SplitScreen.isActive());
    if (inSplitClose && window.CMR.SplitScreen.setMenuHidden) {
      window.CMR.SplitScreen.setMenuHidden(false);
    }
    var hud = document.getElementById("hud-root");
    if (hud && !inSplitClose) {
      hud.classList.remove("hidden");
    }
    if (window.CMR.VisualFX && window.CMR.VisualFX.applyQuality) {
      window.CMR.VisualFX.applyQuality(true);
    }
    if (!keepPaused && ctxRef && ctxRef.setPaused) ctxRef.setPaused(false);
  }

  function openPause() {
    if (menuOpen || titleScreenOpen || countdownActive) return;
    if (window.CMR.GarageSetup && window.CMR.GarageSetup.isOpen()) return;
    if (window.CMR.StageManager && window.CMR.StageManager.isFinishModalOpen && window.CMR.StageManager.isFinishModalOpen()) return;
    if (window.CMR.StageManager && window.CMR.StageManager.isStageModalOpen && window.CMR.StageManager.isStageModalOpen()) return;
    pauseOpen = true;
    closeConfirm();
    if (window.CMR.TouchControls && window.CMR.TouchControls.releaseAll) window.CMR.TouchControls.releaseAll();
    if (ctxRef && ctxRef.setPaused) ctxRef.setPaused(true);
    var hud = document.getElementById("hud-root");
    if (hud) hud.classList.add("cr-hud-paused");

    renderPauseContent();
  }

  function renderPauseContent() {
    if (!pauseOpen || !rootEl) return;
    var inSplitPz = !!(window.CMR.SplitScreen && window.CMR.SplitScreen.isActive && window.CMR.SplitScreen.isActive());
    var modeName = inSplitPz ? "2P PANTALLA DIVIDIDA" : (currentGameMode === "championship" ? "CAMPEONATO" : (currentGameMode === "timetrial" ? "CONTRARRELOJ" : "TRAMO RÁPIDO"));
    var stDef = window.CMR.StageManager ? window.CMR.StageManager.getCurrentStageDef() : null;
    var stTime = window.CMR.StageManager ? window.CMR.StageManager.getStageTime() : 0;
    if (!stDef && ctxRef && ctxRef.getRunSnapshot) {
      var pgSnap = ctxRef.getRunSnapshot();
      if (pgSnap && pgSnap.lapTime > 0) stTime = pgSnap.lapTime;
    }
    var carSpec = window.CMR.CarSpecs ? window.CMR.CarSpecs.getSelected() : { name: "PRO RALLY '04" };
    var dmgSnap = window.CMR.DamageSystem ? window.CMR.DamageSystem.getState() : { overall: 100 };
    var hpVal = dmgSnap.overall !== undefined ? dmgSnap.overall : 100;
    var hpCol = hpVal >= 75 ? "#22c55e" : (hpVal >= 48 ? "#f4c41c" : "#e02828");

    var curVis = window.CMR.Engine ? window.CMR.Engine.getContext().carVisual : (ctxRef && ctxRef.carVisual);
    var lightsOn = !!(curVis && curVis.isLightPodOn && curVis.isLightPodOn());
    var pzIsCirc = !!(stDef && (stDef.isCircuit || stDef.closed || stDef.country === "circuit"));
    var ghostOn = !pzIsCirc && !(window.CMR.GhostSystem && window.CMR.GhostSystem.isEnabled && !window.CMR.GhostSystem.isEnabled());
    var audioOn = !(window.CMR.SoundEngine && window.CMR.SoundEngine.isMuted && window.CMR.SoundEngine.isMuted());

    rootEl.innerHTML = [
      '<div class="cr-pause-backdrop">',
      '  <aside class="cr-pause-card">',
      '    <div class="cr-pause-head">',
      '      <div><div class="cr-pause-kicker">STAGEMETRY // ' + modeName + '</div><h2>EN PAUSA</h2></div>',
      '      <span class="cr-tag red">ESC</span>',
      '    </div>',
      '    <div class="cr-pause-telemetry">',
      '      <div class="cr-pz-stage-name">' + (stDef ? (stDef.code + ' — ' + stDef.name) : 'PROVING GROUND MIXTO') + '</div>',
      '      <div class="cr-pz-stats">',
      '        <div><span>TIEMPO</span><strong>' + formatTime(stTime) + '</strong></div>',
      '        <div><span>VEHÍCULO</span><strong>' + carSpec.name + '</strong></div>',
      '        <div><span>CHASIS</span><strong style="color:' + hpCol + ';">' + hpVal + '%</strong></div>',
      '      </div>',
      '    </div>',
      '    <div class="cr-pause-body">',
      '      <button class="cr-pause-btn primary" id="btn-pz-resume"><span>' + ICONS.play + ' REANUDAR CARRERA</span><span class="cr-pause-key">ESC</span></button>',
      '      <button class="cr-pause-btn" id="btn-pz-restart"><span>' + ICONS.flag + ' REINICIAR TRAMO</span><span class="cr-pause-key">RESET</span></button>',
      '      <div class="cr-pause-sep">TALLER &amp; CÁMARAS</div>',
      (inSplitPz ? '' : '      <button class="cr-pause-btn" id="btn-pz-garage"><span>' + ICONS.car + ' GARAJE Y PUESTA A PUNTO</span><span class="cr-pause-key">G</span></button>'),
      (inSplitPz ? '' : '      <button class="cr-pause-btn" id="btn-pz-repair"><span>' + ICONS.sliders + ' TALLER DE REPARACIÓN 3D</span><span class="cr-pause-key">' + hpVal + '%</span></button>'),
      (inSplitPz ? '' : '      <button class="cr-pause-btn" id="btn-pz-photo"><span>' + ICONS.chrono + ' MODO FOTO PROFESIONAL</span><span class="cr-pause-key">F8</span></button>'),
      (inSplitPz ? '' : '      <button class="cr-pause-btn" id="btn-pz-replay"><span>' + ICONS.chart + ' VER REPETICIÓN TV</span><span class="cr-pause-key">F9</span></button>'),
      '      <div class="cr-pause-sep">AJUSTES RÁPIDOS</div>',
      '      <div class="cr-pz-quick-grid">',
      '        <button class="cr-pz-chip' + (lightsOn ? ' on' : '') + '" id="btn-pz-lights"><span>FAROS [L]</span><strong>' + (lightsOn ? 'ON' : 'OFF') + '</strong></button>',
      '        <button class="cr-pz-chip' + (ghostOn ? ' on' : '') + '"' + (pzIsCirc ? ' disabled style="opacity:0.45;cursor:not-allowed;"' : '') + ' id="btn-pz-ghost"><span>FANTASMA [O]</span><strong>' + (pzIsCirc ? 'SOLO RALLY' : (ghostOn ? 'ON' : 'OFF')) + '</strong></button>',
      '        <button class="cr-pz-chip' + (audioOn ? ' on' : '') + '" id="btn-pz-audio"><span>AUDIO [U]</span><strong>' + (audioOn ? 'ON' : 'MUTE') + '</strong></button>',
      '        <button class="cr-pz-chip' + (!(document.getElementById("telemetry-panel") && document.getElementById("telemetry-panel").classList.contains("hidden")) ? ' on' : '') + '" id="btn-pz-telemetry"><span>TELEMETRÍA [T]</span><strong>' + (!(document.getElementById("telemetry-panel") && document.getElementById("telemetry-panel").classList.contains("hidden")) ? 'ON' : 'OFF') + '</strong></button>',
      '        <button class="cr-pz-chip on" id="btn-pz-mobctrl"><span>MÓVIL</span><strong>AJUSTAR</strong></button>',
      '      </div>',
      '      <button class="cr-pause-btn" id="btn-pz-settings"><span>' + ICONS.sliders + ' CONFIGURACIÓN &amp; CONTROLES</span><span class="cr-pause-key">CONFIG</span></button>',
      '    </div>',
      '    <div class="cr-pause-foot">',
      '      <button class="cr-pause-btn danger" id="btn-pz-main"><span>' + ICONS.home + ' SALIR AL MENÚ PRINCIPAL</span><span class="cr-pause-key">HOME</span></button>',
      '    </div>',
      '  </aside>',
      '</div>'
    ].join("\n");

    document.getElementById("btn-pz-resume").addEventListener("click", function () { closePause(false); });
    var photoBtn = document.getElementById("btn-pz-photo");
    if (photoBtn) photoBtn.addEventListener("click", function () {
      closePause();
      if (window.CMR.PhotoMode && window.CMR.PhotoMode.open) window.CMR.PhotoMode.open();
    });
    var repPzBtn = document.getElementById("btn-pz-replay");
    if (repPzBtn) repPzBtn.addEventListener("click", function () {
      closePause();
      if (window.CMR.TVReplay && window.CMR.TVReplay.start) window.CMR.TVReplay.start();
    });
    document.getElementById("btn-pz-restart").addEventListener("click", function () {
      playUiTick(false);
      var curIsCirc = !!(stDef && (stDef.isCircuit || stDef.closed));
      // v5.119 — Siempre pide confirmación en un modal dedicado (sin doble clic).
      openConfirm({
        tone: "restart",
        title: curIsCirc ? "¿REINICIAR CARRERA?" : "¿REINICIAR TRAMO?",
        sub: "Se perderá el progreso y el tiempo de la sesión actual.",
        onAccept: function () {
          closePause();
          if (window.CMR.SplitScreen && window.CMR.SplitScreen.isActive && window.CMR.SplitScreen.isActive()) {
            window.CMR.SplitScreen.restart();
            return;
          }
          var cur = window.CMR.StageManager ? window.CMR.StageManager.getCurrentStageDef() : null;
          if (cur) {
            var wNowR = window.CMR.WeatherSystem ? window.CMR.WeatherSystem.getCurrentId() : null;
            launchStageWithLoader(cur.code + " — " + cur.name, function () {
              window.CMR.StageManager.loadStage(cur.id, wNowR, true);
            });
          } else {
            window.CMR.Events.emit("input:resetCar");
          }
        }
      });
    });
    var pzGarBtn = document.getElementById("btn-pz-garage");
    if (pzGarBtn) pzGarBtn.addEventListener("click", function () {
      closePause(true);
      if (window.CMR.GarageSetup) window.CMR.GarageSetup.open((window.CMR.Career && window.CMR.Career.isCareerMode()) ? "my_vehicles" : "manufacturers");
    });
    var repCarBtn = document.getElementById("btn-pz-repair");
    if (repCarBtn) repCarBtn.addEventListener("click", function () {
      closePause(true);
      if (window.CMR.GarageSetup) window.CMR.GarageSetup.open("service");
    });
    document.getElementById("btn-pz-settings").addEventListener("click", function () {
      closePause(true);
      openMain("settings", true);
    });
    document.getElementById("btn-pz-lights").addEventListener("click", function () {
      playUiTick(false);
      if (window.CMR.GarageSetup) window.CMR.GarageSetup.toggleRallyLights();
      renderPauseContent();
    });
    var pzGhostBtn = document.getElementById("btn-pz-ghost");
    if (pzGhostBtn && !pzIsCirc) pzGhostBtn.addEventListener("click", function () {
      playUiTick(false);
      if (window.CMR.GhostSystem) window.CMR.GhostSystem.toggle();
      renderPauseContent();
    });
    document.getElementById("btn-pz-audio").addEventListener("click", function () {
      playUiTick(false);
      if (window.CMR.SoundEngine) window.CMR.SoundEngine.toggleMute();
      renderPauseContent();
    });
    var pzTelBtn = document.getElementById("btn-pz-telemetry");
    if (pzTelBtn) pzTelBtn.addEventListener("click", function () {
      playUiTick(false);
      window.CMR.Events.emit("input:toggleTelemetry");
      renderPauseContent();
    });
    var pzMobBtn = document.getElementById("btn-pz-mobctrl");
    if (pzMobBtn) pzMobBtn.addEventListener("click", function () {
      playUiTick(false);
      closePause(true);
      activeSettingsTab = "mobile";
      openMain("settings", true);
    });
    document.getElementById("btn-pz-main").addEventListener("click", function () {
      playUiTick(false);
      // v5.119 — Confirmación SIEMPRE (ya no depende de stTime > 1.5).
      openConfirm({
        tone: "exit",
        title: "¿SALIR AL MENÚ PRINCIPAL?",
        sub: "Se perderá el progreso y el tiempo de la sesión actual.",
        onAccept: function () {
          closePause(true);
          openMain("home", false);
        }
      });
    });
  }

  function closePause(keepPaused) {
    pauseOpen = false;
    closeConfirm();
    var hud = document.getElementById("hud-root");
    if (hud) hud.classList.remove("cr-hud-paused");
    if (rootEl) rootEl.innerHTML = "";
    if (keepPaused !== true && ctxRef && ctxRef.setPaused) ctxRef.setPaused(false);
  }

  function injectHudMenuButton() {
    /* HUD en pista limpio (v4.2): Pausa accesible directamente con [ESC] y controles en 07 CONFIG -> 04 CONTROLES */
  }

  // Navegación fluida por teclado en Pantalla Título y Menú Espacial
  window.addEventListener("keydown", function (e) {
    if (e.repeat) return;
    var activeTag = (document.activeElement && document.activeElement.tagName) ? document.activeElement.tagName.toUpperCase() : "";
    if (activeTag === "INPUT" || activeTag === "TEXTAREA") return;
    if (window.CMR.GarageSetup && window.CMR.GarageSetup.isOpen()) return;

    if (titleScreenOpen) {
      if (e.code === "Enter" || e.code === "Space") {
        e.preventDefault();
        playUiTick(true);
        openMain("home");
        setTimeout(function () {
          if (window.CMR.MusicPlayer && window.CMR.MusicPlayer.showNowPlaying) window.CMR.MusicPlayer.showNowPlaying(true);
        }, 220);
      }
      return;
    }

    if (menuOpen) {
      var tabOrder = ["home", "world_tour", "dealership", "profile", "settings"];
      var groupMap = {
        world_tour: 1, quick: 1, world_circuits: 1, championship: 1, events: 1, licenses: 1, timetrial: 1, split_screen: 1,
        dealership: 2,
        profile: 3, records: 3, savedata: 3,
        settings: 4, credits: 4, support: 4
      };
      var curIdx = (groupMap[activeSection] !== undefined) ? groupMap[activeSection] : 0;

      var onCarousel = (activeSection === "quick" || activeSection === "timetrial") && !!document.getElementById("cr-sc-track");
      if (onCarousel && (e.code === "ArrowRight" || e.code === "ArrowLeft")) {
        e.preventDefault();
        stepCarouselStage(e.code === "ArrowRight" ? 1 : -1);
      } else if (e.code === "ArrowRight") {
        e.preventDefault();
        playUiTick(false);
        activeSection = tabOrder[(curIdx + 1) % tabOrder.length];
        if (activeSection === "world_tour") activeSection = lastRaceSection || "world_tour";
        renderMainMenu();
      } else if (e.code === "ArrowLeft") {
        e.preventDefault();
        playUiTick(false);
        activeSection = tabOrder[(curIdx - 1 + tabOrder.length) % tabOrder.length];
        if (activeSection === "world_tour") activeSection = lastRaceSection || "world_tour";
        renderMainMenu();
      } else if (e.code === "Enter") {
        if (activeSection === "home") {
          var pBtn = document.getElementById("cr6-home-play");
          if (pBtn) { e.preventDefault(); playUiTick(true); pBtn.click(); }
        } else if (activeSection === "championship") {
          e.preventDefault();
          playUiTick(true);
          currentGameMode = "championship";
          closeMain();
          if (window.CMR.Championship) {
            window.CMR.Championship.startNew(selDifficulty, window.CMR.CarSpecs ? window.CMR.CarSpecs.getSelectedId() : null);
          }
        } else if (activeSection === "timetrial") {
          e.preventDefault();
          playUiTick(true);
          launchQuickOrTrial("timetrial");
        } else if (activeSection === "quick") {
          e.preventDefault();
          playUiTick(true);
          launchQuickOrTrial("quick");
        }
      }
    }
  });

  // Guardar récord en Tramo Rápido / Contrarreloj y avanzar al próximo tramo desbloqueado
  window.CMR.Events.on("stage:finish", function (data) {
    if (window.CMR.Championship && window.CMR.Championship.isActive()) return;
    if (!data || !data.stageId) return;

    var crF = window.CMR.Career;
    var isCarF = !(crF && crF.isCareerMode && !crF.isCareerMode());
    if (isCarF && window.CMR.Storage) {
      var carId = window.CMR.CarSpecs ? window.CMR.CarSpecs.getSelectedId() : "hoshino_kaze_wrc98";
      var res = window.CMR.Storage.saveStageResult(data.stageId, data.time, data.splits, carId, currentGameMode);

      if (res.isNewRecord) {
        setTimeout(function () {
          var card = document.querySelector("#cmr-finish-overlay .finish-card");
          if (card && !card.querySelector(".new-record-banner")) {
            var div = document.createElement("div");
            div.className = "new-record-banner";
            div.textContent = "NUEVO RÉCORD PERSONAL";
            card.insertBefore(div, card.firstChild);
          }
        }, 30);
      }
    }

    // Avanzar `selStageId` al siguiente tramo desbloqueado en carreras rápidas / contrarreloj
    var repF = (crF && crF.getLastRewardReport) ? crF.getLastRewardReport() : null;
    var ctxTypeF = (repF && repF.context) ? repF.context.type : null;
    if (ctxTypeF !== "tour" && ctxTypeF !== "license" && ctxTypeF !== "event") {
      var nextId = findNextUnlockedStageId(data.stageId);
      if (nextId && nextId !== selStageId) {
        setSelectedStage(nextId);
        if (!userLockedWeather && nextId !== "proving_ground" && window.CMR.StageData) {
          var nSt = window.CMR.StageData.getStageById(nextId);
          if (nSt && nSt.defaultWeather) selWeatherId = nSt.defaultWeather;
        }
      }
    }
  });

  // ROUTER CENTRAL ÚNICO PARA LA TECLA [ESC] (cero conflictos, cero dobles disparos!)
  window.CMR.Events.on("input:pause", function () {
    // -2. Flashback abierto (o recién cancelado con ESC) -> no abrir pausa
    if (window.CMR.Flashback && ((window.CMR.Flashback.isOpen && window.CMR.Flashback.isOpen()) ||
        (window.CMR.Flashback.wasJustCancelled && window.CMR.Flashback.wasJustCancelled()))) {
      if (window.CMR.Flashback.isOpen && window.CMR.Flashback.isOpen()) window.CMR.Flashback.cancel();
      return;
    }
    // -1. Modal de confirmación abierto -> ESC equivale a CANCELAR (no toca la pausa ni el menú)
    if (confirmOpen) {
      cancelConfirm();
      return;
    }
    // 0. Debug Cabina [F4] abierto en pista -> cerrar
    if (window.CMR.CockpitsHD && window.CMR.CockpitsHD.isDebugOpen && window.CMR.CockpitsHD.isDebugOpen()) {
      playUiTick(false);
      window.CMR.CockpitsHD.toggleDebug();
      return;
    }
    // 1. Gestor de Partida [F10]
    if (window.CMR.SaveManager && window.CMR.SaveManager.isPanelOpen && window.CMR.SaveManager.isPanelOpen()) {
      playUiTick(false);
      window.CMR.SaveManager.closePanel();
      return;
    }
    // 2. Modo Foto Profesional [F8]
    if (window.CMR.PhotoMode && window.CMR.PhotoMode.isOpen && window.CMR.PhotoMode.isOpen()) {
      window.CMR.PhotoMode.close();
      return;
    }
    // 3. Repetición TV [F9]
    if (window.CMR.TVReplay && window.CMR.TVReplay.isPlaying && window.CMR.TVReplay.isPlaying()) {
      window.CMR.TVReplay.stop();
      return;
    }
    // 4. Showroom Vehicles & Setup [G]
    if (window.CMR.GarageSetup && window.CMR.GarageSetup.isOpen && window.CMR.GarageSetup.isOpen()) {
      playUiTick(false);
      if (window.CMR.GarageSetup.handleBack) window.CMR.GarageSetup.handleBack();
      else window.CMR.GarageSetup.close();
      return;
    }
    // 4b. Pantalla de Meta 2P -> salir al lobby 2P
    if (window.CMR.SplitScreen && window.CMR.SplitScreen.isFinishModalOpen && window.CMR.SplitScreen.isFinishModalOpen()) {
      playUiTick(false);
      window.CMR.SplitScreen.stop();
      openMain("split_screen", false);
      return;
    }
    // 5. Pantalla de Meta Alcanzada -> volver limpio al Menú Principal
    if (window.CMR.StageManager && window.CMR.StageManager.isFinishModalOpen && window.CMR.StageManager.isFinishModalOpen()) {
      playUiTick(false);
      if (window.CMR.StageManager.closeFinishModal) window.CMR.StageManager.closeFinishModal();
      openMain("home", false);
      return;
    }
    // 6. Selector de Tramo legado (fallback)
    if (window.CMR.StageManager && window.CMR.StageManager.isStageModalOpen && window.CMR.StageManager.isStageModalOpen()) {
      playUiTick(false);
      window.CMR.StageManager.closeSelector();
      return;
    }
    // 7. Pantalla de Campeonato (Resultados / Service Park / Podio)
    if (window.CMR.Championship && window.CMR.Championship.isOverlayOpen && window.CMR.Championship.isOverlayOpen()) {
      playUiTick(false);
      window.CMR.Championship.handleEscape();
      return;
    }
    // 8. Pantalla de Título -> permanecer en Título
    if (titleScreenOpen) return;

    // 9. Menú Principal Espacial -> retroceder de subsección a Inicio, o reanudar pista / volver a Título
    if (menuOpen) {
      playUiTick(false);
      if (cameFromRace && activeSection === "settings") {
        closeMain(true);
        openPause();
      } else if (activeSection !== "home") {
        activeSection = "home";
        renderMainMenu();
      } else if (cameFromRace) {
        closeMain();
      } else {
        openTitleScreen();
      }
      return;
    }

    // 10. En Pista: alternar Pausa [ESC]
    if (pauseOpen) {
      playUiTick(false);
      closePause();
    } else {
      playUiTick(false);
      openPause();
    }
  });

  window.CMR.Menus = {
    openTitle: openTitleScreen,
    openMain: openMain,
    plainText: plainText,
    plainString: plainString,
    refreshMain: function () { if (menuOpen && !suspended) renderMainMenu(); },
    setSuspended: setSuspended,
    closeMain: closeMain,
    openPause: openPause,
    closePause: closePause,
    startCountdown: startCountdown,
    launchStageWithLoader: launchStageWithLoader,
    isLoading: function () { return raceLoadingActive; },
    isMenuOpen: function () { return menuOpen || titleScreenOpen || pauseOpen; },
    isMainOpen: function () { return menuOpen && !titleScreenOpen && !pauseOpen; },
    isTitleOpen: function () { return titleScreenOpen; },
    isPauseOpen: function () { return pauseOpen; },
    isCountdownActive: function () { return countdownActive; },
    getActiveSection: function () { return activeSection; },
    setSelectedStage: setSelectedStage,
    getNextUnlockedStageId: findNextUnlockedStageId,
    openConfirm: openConfirm,
    closeConfirm: closeConfirm,
    isConfirmOpen: function () { return confirmOpen; }
  };

  window.CMR.Events.on("engine:ready", function (ctx) {
    ctxRef = ctx;
    rootEl = document.getElementById("ui-overlay-root");
    injectStyles();
    injectHudMenuButton();
    watchOverlays();
    if (selStageId !== "proving_ground" && window.CMR.StageData && window.CMR.StageData.hasStage && !window.CMR.StageData.hasStage(selStageId)) {
      selStageId = "ar_ss1";
    }
    // Abrir la Pantalla de Título inmediatamente mientras aún cubre el Boot Screen (CERO flash de la pista/HUD!)
    openTitleScreen();
  });
})();
