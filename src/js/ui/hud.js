/* ==========================================================
   STAGEMETRY v4.3 — HUD Broadcast (Inspiración DiRT Rally + WRC)
   - CERO cajas rectangulares genéricas en pantalla.
   - Clúster Dual-Dial negro translúcido (abajo a la derecha):
     * Anillo exterior de 36 segmentos radiales de RPM (blanco -> rojo)
       con aguja roja recorriendo el borde (centro 100% despejado).
     * Marcha gigante centrada + KM/H digital nítido debajo.
     * Testigos integrados de Motor, Suspensión/Chasis y Freno de Mano (!).
     * Sub-esfera superpuesta de Turbo Boost (BAR) con aguja propia.
     * Arcos perimetrales de acelerador y freno abrazando el bisel.
   - Radar GPS circular flotante sin marco pesado (abajo a la izquierda)
     con los 5 esquemas de color configurables desde 07 CONFIG:
     NEGRO, VERDE, AMARILLO, ROJO y BLANCO.
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var hudLite = false, hudFrame = 0, hudDtAcc = 0, hudSlowAcc = 0, hudMapPending = false, _mapPt = [0, 0];
  var cachedBestStageId = null, cachedBestText = "";
  var lastTimeStr = "", lastProgStr = "", lastLapVal = -1;
  var mobCluster = null;
  var lastMobKmh = -1, lastMobGear = "", lastMobBar = "";
  var dialCanvas = null, dialCtx = null;
  var mapCanvas = null, mapCtx = null;
  var mapBoxEl = null;
  var mapBounds = null, cachedPts = null, cachedIsClosed = false;
  var radarGpsMode = true;
  var smoothMapZoom = 1.18;
  var dom = {};
  var smoothRpm = 1150, smoothBoost = 0, shiftFlash = 0;

  var MAP_THEMES = {
    black: {
      id: "black", label: "NEGRO",
      discBg: "rgba(6, 7, 10, 0.82)",
      rim: "rgba(255, 255, 255, 0.34)",
      accent: "#ffffff",
      text: "#ffffff",
      grid: "rgba(255, 255, 255, 0.10)",
      roadOutline: "rgba(0, 0, 0, 0.92)",
      roadAhead: "#ffffff",
      roadDone: "#e02828",
      arrowFill: "#ffffff",
      arrowStroke: "#e02828",
      northBg: "#ffffff",
      northText: "#06070a",
      finishCol: "#f2c744"
    },
    green: {
      id: "green", label: "VERDE",
      discBg: "rgba(7, 16, 11, 0.66)",
      rim: "rgba(34, 197, 94, 0.48)",
      accent: "#22c55e",
      text: "#dcfce7",
      grid: "rgba(34, 197, 94, 0.16)",
      roadOutline: "rgba(3, 10, 6, 0.88)",
      roadAhead: "#22c55e",
      roadDone: "#15803d",
      arrowFill: "#ffffff",
      arrowStroke: "#22c55e",
      northBg: "#0d2215",
      northText: "#4ade80",
      finishCol: "#f4c41c"
    },
    yellow: {
      id: "yellow", label: "AMARILLO",
      discBg: "rgba(16, 13, 7, 0.66)",
      rim: "rgba(244, 196, 28, 0.50)",
      accent: "#f4c41c",
      text: "#fef9c3",
      grid: "rgba(244, 196, 28, 0.16)",
      roadOutline: "rgba(10, 8, 3, 0.88)",
      roadAhead: "#f4c41c",
      roadDone: "#b45309",
      arrowFill: "#ffffff",
      arrowStroke: "#d97706",
      northBg: "#211b09",
      northText: "#facc15",
      finishCol: "#ffffff"
    },
    red: {
      id: "red", label: "ROJO",
      discBg: "rgba(18, 8, 9, 0.66)",
      rim: "rgba(224, 40, 40, 0.52)",
      accent: "#e02828",
      text: "#fee2e2",
      grid: "rgba(224, 40, 40, 0.17)",
      roadOutline: "rgba(10, 3, 4, 0.88)",
      roadAhead: "#ef4444",
      roadDone: "#7f1d1d",
      arrowFill: "#ffffff",
      arrowStroke: "#e02828",
      northBg: "#260d10",
      northText: "#f87171",
      finishCol: "#f4c41c"
    },
    white: {
      id: "white", label: "BLANCO",
      discBg: "rgba(246, 244, 238, 0.86)",
      rim: "rgba(22, 24, 28, 0.42)",
      accent: "#16181c",
      text: "#16181c",
      grid: "rgba(22, 24, 28, 0.14)",
      roadOutline: "rgba(255, 255, 255, 0.92)",
      roadAhead: "#16181c",
      roadDone: "#c81e1e",
      arrowFill: "#c81e1e",
      arrowStroke: "#16181c",
      northBg: "#16181c",
      northText: "#f6f4ee",
      finishCol: "#c81e1e"
    }
  };

  function getActiveMapTheme() {
    var key = (window.CMR.VisualFX && window.CMR.VisualFX.getMapColor) ? window.CMR.VisualFX.getMapColor() : "black";
    return MAP_THEMES[key] || MAP_THEMES.black;
  }

  function formatTime(sec) {
    if (sec === null || sec === undefined || isNaN(sec)) return "--:--.--";
    var m = Math.floor(sec / 60);
    var s = Math.floor(sec % 60);
    var cs = Math.floor((sec - Math.floor(sec)) * 100);
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s + "." + (cs < 10 ? "0" : "") + cs;
  }

  function injectHudStyles() {
    if (document.getElementById("cmr-v2-p4-hud-styles")) return;
    var s = document.createElement("style");
    s.id = "cmr-v2-p4-hud-styles";
    s.textContent = [
      ".hud-bottom-right .cluster-panel { display: none !important; }",
      ".cmr-analog-wrap { position: fixed; right: 20px; bottom: 16px; width: 278px; height: 256px; pointer-events: none; filter: drop-shadow(0 8px 22px rgba(0,0,0,0.58)); }",

      /* Radar GPS circular flotante con aro brújula y collar inferior limpio */
      ".cmr-minimap-box { position: fixed; left: 22px; bottom: 16px; width: 188px; height: 210px; background: transparent !important; border: none !important; box-shadow: none !important; padding: 0; display: flex; flex-direction: column; align-items: center; filter: drop-shadow(0 6px 18px rgba(0,0,0,0.52)); }",
      ".cmr-mm-dist-pill { margin-top: 4px; padding: 3px 12px; background: rgba(10, 12, 16, 0.84); border-top: 2px solid #e02828; font-family: var(--font-mono); font-size: 11px; font-weight: 900; letter-spacing: 1.1px; color: #f4f2ec; display: inline-flex; align-items: center; gap: 8px; z-index: 2; }",
      ".cmr-mm-dist-pill span.mode { color: #e02828; font-size: 9px; letter-spacing: 1.3px; }"
    ].join("\n");
    document.head.appendChild(s);
  }

  function applyMapThemeToBox() {
    if (!mapBoxEl) return;
    var th = getActiveMapTheme();
    var pill = mapBoxEl.querySelector(".cmr-mm-dist-pill");
    if (pill) {
      pill.style.borderTopColor = th.accent;
      pill.style.background = (th.id === "white") ? "rgba(246,244,238,0.94)" : "rgba(10,12,16,0.84)";
      pill.style.color = th.text;
      var mSpan = pill.querySelector("span.mode");
      if (mSpan) mSpan.style.color = th.accent;
    }
  }

  function buildAnalogWidgets() {
    var hud = document.getElementById("hud-root");
    if (!hud) return;

    if (!document.getElementById("cmr-analog-wrap")) {
      var wrap = document.createElement("div");
      wrap.id = "cmr-analog-wrap";
      wrap.className = "cmr-analog-wrap";
      dialCanvas = document.createElement("canvas");
      // v5.5 — En celular o nivel Bajo el tablero se dibuja a resolución simple (la mitad de píxeles por lado)
      hudLite = !!(window.CMR.Perf && window.CMR.Perf.isLite());
      dialCanvas.width = hudLite ? 278 : 556; dialCanvas.height = hudLite ? 256 : 512;
      dialCanvas.style.width = "278px"; dialCanvas.style.height = "256px";
      wrap.appendChild(dialCanvas);
      hud.appendChild(wrap);
      dialCtx = dialCanvas.getContext("2d");
      if (hudLite) dialCtx.scale(0.5, 0.5);
    }

    if (!document.getElementById("cmr-minimap-box")) {
      var mb = document.createElement("div");
      mb.id = "cmr-minimap-box";
      mb.className = "cmr-minimap-box";
      mb.style.pointerEvents = "auto";
      mb.style.cursor = "pointer";
      mb.title = "Clic o tecla [M]: alternar RADAR GPS / MAPA COMPLETO";

      mapCanvas = document.createElement("canvas");
      mapCanvas.width = hudLite ? 188 : 376; mapCanvas.height = hudLite ? 188 : 376;
      mapCanvas.style.width = "188px"; mapCanvas.style.height = "188px";
      mb.appendChild(mapCanvas);

      var pill = document.createElement("div");
      pill.className = "cmr-mm-dist-pill";
      pill.innerHTML = '<span class="mode" id="mm-mode-lbl">GPS</span><span id="mm-dist">0.00 KM</span>';
      mb.appendChild(pill);

      mb.addEventListener("click", function () {
        radarGpsMode = !radarGpsMode;
        var ml = document.getElementById("mm-mode-lbl");
        if (ml) ml.textContent = radarGpsMode ? "GPS" : "TRAMO";
      });

      hud.appendChild(mb);
      mapBoxEl = mb;
      mapCtx = mapCanvas.getContext("2d");
      if (hudLite) mapCtx.scale(0.5, 0.5);
      applyMapThemeToBox();
    }

    var tel = document.getElementById("telemetry-panel");
    if (tel) tel.classList.add("hidden");

    // v5.26 — Clúster digital compacto motorsport exclusivo para modo móvil (bajo perfil, cero obstrucción del camino!)
    if (!document.getElementById("cmr-mob-cluster")) {
      var mc = document.createElement("div");
      mc.id = "cmr-mob-cluster";
      mc.className = "cmr-mob-cluster";
      mc.innerHTML = [
        '<div class="cmc-rpm-track"><div class="cmc-rpm-fill" id="cmc-rpm-fill"></div></div>',
        '<div class="cmc-main">',
        '  <div class="cmc-gear" id="cmc-gear">1</div>',
        '  <div class="cmc-spd-col"><strong id="cmc-spd">0</strong><span>KM/H</span></div>',
        '  <div class="cmc-meta-col">',
        '    <div class="cmc-turbo" id="cmc-turbo">0.0 BAR</div>',
        '    <div class="cmc-in-bars">',
        '      <i class="cmc-in-b"><b id="cmc-in-brk"></b></i>',
        '      <i class="cmc-in-s"><b id="cmc-in-str"></b></i>',
        '      <i class="cmc-in-g"><b id="cmc-in-gas"></b></i>',
        '      <em class="cmc-in-h" id="cmc-in-hbk">P</em>',
        '    </div>',
        '  </div>',
        '</div>'
      ].join("");
      hud.appendChild(mc);
      mobCluster = {
        root: mc,
        rpmFill: document.getElementById("cmc-rpm-fill"),
        gear: document.getElementById("cmc-gear"),
        spd: document.getElementById("cmc-spd"),
        turbo: document.getElementById("cmc-turbo"),
        brk: document.getElementById("cmc-in-brk"),
        str: document.getElementById("cmc-in-str"),
        gas: document.getElementById("cmc-in-gas"),
        hbk: document.getElementById("cmc-in-hbk")
      };
    }

    if (!document.getElementById("hud-fb-badge")) {
      var bcastStage = hud.querySelector(".cr-bcast-stage");
      var bcastTag = bcastStage ? bcastStage.querySelector(".cr-bcast-tag") : null;
      if (bcastStage && bcastTag) {
        var row = bcastTag.parentElement;
        if (!row || !row.classList.contains("cr-bcast-tag-row")) {
          row = document.createElement("div");
          row.className = "cr-bcast-tag-row";
          bcastStage.insertBefore(row, bcastTag);
          row.appendChild(bcastTag);
        }
        var fb = document.createElement("button");
        fb.type = "button";
        fb.id = "hud-fb-badge";
        fb.className = "cr-fb-hud";
        fb.title = "Flashback [B] / [Backspace]";
        fb.setAttribute("aria-label", "Flashback");
        fb.innerHTML = '<span class="cr-fb-lbl">FB</span><span class="cr-fb-pips" id="hud-fb-pips"><i class="on"></i><i class="on"></i><i class="on"></i></span><strong id="hud-fb-cnt">3/3</strong>';
        fb.addEventListener("click", function () {
          if (window.CMR.Flashback && window.CMR.Flashback.open) window.CMR.Flashback.open();
        });
        row.appendChild(fb);
      }
    }

    var ids = ["hud-lap", "hud-time", "hud-best", "hud-progress", "mm-dist"];
    for (var i = 0; i < ids.length; i++) dom[ids[i]] = document.getElementById(ids[i]);
  }

  function syncFlashbackHud(st) {
    var badge = document.getElementById("hud-fb-badge");
    if (!badge) return;
    var info = st || ((window.CMR.Flashback && window.CMR.Flashback.getState) ? window.CMR.Flashback.getState() : { remaining: 3, max: 3, available: false });
    var rem = (info.remaining !== undefined) ? info.remaining : 3;
    var mx = (info.max !== undefined) ? info.max : 3;
    var cntEl = document.getElementById("hud-fb-cnt");
    if (cntEl) cntEl.textContent = rem + "/" + mx;
    var pipsEl = document.getElementById("hud-fb-pips");
    if (pipsEl) {
      var pips = pipsEl.children;
      for (var i = 0; i < pips.length; i++) {
        pips[i].classList.toggle("on", i < rem);
      }
    }
    badge.classList.toggle("is-empty", rem <= 0);
    badge.classList.toggle("is-ready", !!info.available && rem > 0);
  }

  function updateMobileCluster(phys, input) {
    if (!mobCluster || !phys) return;
    var kmh = Math.round(phys.speedKmh || 0);
    if (kmh !== lastMobKmh) {
      lastMobKmh = kmh;
      mobCluster.spd.textContent = String(kmh);
    }
    var gStr = (phys.gear === -1) ? "R" : (phys.gear === 0 ? "N" : String(phys.gear || 1));
    if (gStr !== lastMobGear) {
      lastMobGear = gStr;
      mobCluster.gear.textContent = gStr;
    }
    var maxR = (phys.spec && phys.spec.maxRpm) ? phys.spec.maxRpm : 8200;
    var redR = (phys.spec && phys.spec.redlineRpm) ? phys.spec.redlineRpm : 7600;
    var rpm = phys.rpm || 1100;
    var rpmPct = Math.max(4, Math.min(100, (rpm / maxR) * 100));
    mobCluster.rpmFill.style.width = rpmPct.toFixed(1) + "%";
    mobCluster.rpmFill.classList.toggle("red", rpm >= redR * 0.90);
    mobCluster.rpmFill.classList.toggle("warn", rpm >= redR * 0.72 && rpm < redR * 0.90);

    var barStr = (phys.turboBar || 0).toFixed(1) + " BAR";
    if (barStr !== lastMobBar) {
      lastMobBar = barStr;
      mobCluster.turbo.textContent = barStr;
    }
    if (input) {
      mobCluster.gas.style.width = Math.round(Math.max(0, Math.min(1, input.throttle || 0)) * 100) + "%";
      mobCluster.brk.style.width = Math.round(Math.max(0, Math.min(1, input.brake || 0)) * 100) + "%";
      var st = Math.max(-1, Math.min(1, input.steer || 0));
      if (st >= 0) {
        mobCluster.str.style.left = "50%";
        mobCluster.str.style.width = (st * 50).toFixed(0) + "%";
      } else {
        var sw = -st * 50;
        mobCluster.str.style.left = (50 - sw).toFixed(0) + "%";
        mobCluster.str.style.width = sw.toFixed(0) + "%";
      }
      mobCluster.hbk.classList.toggle("on", (input.handbrake || 0) > 0.2);
    }
  }

  function cacheTrackGeometry(track) {
    if (!track || !track.pts || !track.pts.length) return;
    cachedPts = track.pts;
    cachedIsClosed = !!(track.closed || track.isCircuit);
    var minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (var i = 0; i < cachedPts.length; i++) {
      var p = cachedPts[i].pos;
      if (p.x < minX) minX = p.x; if (p.x > maxX) maxX = p.x;
      if (p.z < minZ) minZ = p.z; if (p.z > maxZ) maxZ = p.z;
    }
    mapBounds = {
      cx: (minX + maxX) * 0.5,
      cz: (minZ + maxZ) * 0.5,
      span: Math.max(maxX - minX, maxZ - minZ, 20),
      totalLength: track.totalLength || 2200
    };
  }

  // Helper: dibuja ícono vectorial Check-Engine dentro del velocímetro (como DiRT Rally!)
  function drawEngineIcon(ctx, x, y, col, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = col;
    ctx.fillStyle = col;
    ctx.lineWidth = 2.6;
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(-14, -6); ctx.lineTo(-8, -6); ctx.lineTo(-5, -10); ctx.lineTo(8, -10);
    ctx.lineTo(11, -5); ctx.lineTo(15, -5); ctx.lineTo(15, 7); ctx.lineTo(9, 7);
    ctx.lineTo(6, 10); ctx.lineTo(-9, 10); ctx.lineTo(-14, 5); ctx.closePath();
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-2, -14); ctx.lineTo(6, -14); ctx.moveTo(2, -14); ctx.lineTo(2, -10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-18, -3); ctx.lineTo(-18, 4); ctx.moveTo(-18, 0.5); ctx.lineTo(-14, 0.5); ctx.stroke();
    ctx.restore();
  }

  // Helper: dibuja ícono vectorial de Suspensión / Chasis dentro del velocímetro
  function drawSuspIcon(ctx, x, y, col, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.6;
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(-9, -12); ctx.lineTo(9, -12);
    ctx.moveTo(0, -12); ctx.lineTo(0, -7);
    ctx.lineTo(-6, -4); ctx.lineTo(6, 0); ctx.lineTo(-6, 4); ctx.lineTo(6, 8); ctx.lineTo(0, 10);
    ctx.lineTo(0, 13);
    ctx.moveTo(-9, 13); ctx.lineTo(9, 13);
    ctx.stroke();
    ctx.restore();
  }

  // ==========================================================
  // CLÚSTER DUAL-DIAL DIRT RALLY / WRC EN NEGRO TRANSLÚCIDO
  // ==========================================================
  function drawAnalogDial(phys, input, dt) {
    if (!dialCtx) return;
    var ctx = dialCtx;
    var W = 556, H = 512;
    // Dial principal ligeramente a la izquierda-arriba para alojar la sub-esfera Turbo BAR abajo-derecha!
    var cx = 252, cy = 248, R = 210;

    smoothRpm += (phys.rpm - smoothRpm) * Math.min(1, dt * 18);
    smoothBoost += (phys.turboBar - smoothBoost) * Math.min(1, dt * 12);
    shiftFlash += dt * 20;

    var dmg = (window.CMR.DamageSystem && window.CMR.DamageSystem.getState) ? window.CMR.DamageSystem.getState() : null;
    var engHp = dmg ? Math.min(dmg.engine, dmg.turbo) : 100;
    var susHp = dmg ? Math.min(dmg.suspension, dmg.steering, dmg.brakes) : 100;

    ctx.clearRect(0, 0, W, H);

    // 1. Base Dark Studio Obsidiana (#06070a) con gradiente cacheado por contexto
    var bgGrad = ctx._smDialGrad;
    if (!bgGrad) {
      bgGrad = ctx.createRadialGradient(cx, cy - 24, 18, cx, cy, R + 8);
      bgGrad.addColorStop(0.00, "rgba(14, 16, 22, 0.92)");
      bgGrad.addColorStop(0.75, "rgba(7, 9, 13, 0.88)");
      bgGrad.addColorStop(1.00, "rgba(6, 7, 10, 0.82)");
      ctx._smDialGrad = bgGrad;
    }
    ctx.beginPath();
    ctx.arc(cx, cy, R + 4, 0, Math.PI * 2);
    ctx.fillStyle = bgGrad;
    ctx.fill();

    // Doble aro hairline nítido estilo estudio LED
    ctx.beginPath();
    ctx.arc(cx, cy, R + 4, 0, Math.PI * 2);
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, R - 44, 0, Math.PI * 2);
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.10)";
    ctx.stroke();

    // 2. Anillo radial LED SEGMENTADO DE RPM (40 barras limpias: blanco LED -> rojo corte!)
    var startAng = (132 * Math.PI) / 180;
    var sweepAng = (234 * Math.PI) / 180;
    var redlineRpm = phys.spec.redlineRpm || 7800;
    var maxDialRpm = redlineRpm > 9200 ? 11000 : (redlineRpm > 8200 ? 10000 : 9000);
    var redlineFrac = redlineRpm / maxDialRpm;
    var rpmFrac = Math.max(0, Math.min(1, smoothRpm / maxDialRpm));
    var nearRed = smoothRpm > (redlineRpm - 320);

    var segCount = 40;
    var segStep = sweepAng / segCount;
    var rSegIn = R - 38;
    var rSegOut = R - 7;

    for (var s = 0; s < segCount; s++) {
      var sf = (s + 0.5) / segCount;
      var a0 = startAng + s * segStep + 0.011;
      var a1 = startAng + (s + 1) * segStep - 0.011;
      var isLit = sf <= rpmFrac;
      var isRed = sf >= redlineFrac;

      ctx.beginPath();
      ctx.arc(cx, cy, (rSegIn + rSegOut) * 0.5, a0, a1);
      ctx.lineWidth = (rSegOut - rSegIn);
      if (isLit) {
        if (isRed) {
          ctx.strokeStyle = (nearRed && Math.sin(shiftFlash) < 0) ? "#ffffff" : "#e02828";
        } else {
          ctx.strokeStyle = "#ffffff";
        }
      } else {
        ctx.strokeStyle = isRed ? "rgba(224, 40, 40, 0.30)" : "rgba(255, 255, 255, 0.12)";
      }
      ctx.stroke();
    }

    // Numerales condensados 0..maxDialRpm/1000
    var maxDialK = Math.round(maxDialRpm / 1000);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (var n = 0; n <= maxDialK; n++) {
      var nf = n / maxDialK;
      var nAng = startAng + nf * sweepAng;
      var rNum = R - 62;
      ctx.font = "800 24px 'Barlow Condensed', 'Arial Narrow', Arial, sans-serif";
      ctx.fillStyle = (nf >= redlineFrac) ? "#ff4c4c" : "rgba(255, 255, 255, 0.90)";
      ctx.fillText(String(n), cx + Math.cos(nAng) * rNum, cy + Math.sin(nAng) * rNum);
    }

    // Aguja fina LED blanca/roja sobre el anillo de RPM
    var needleAng = startAng + rpmFrac * sweepAng;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(needleAng);
    ctx.beginPath();
    ctx.moveTo(rSegIn - 10, -4.2);
    ctx.lineTo(rSegOut + 6, -2.0);
    ctx.lineTo(rSegOut + 6,  2.0);
    ctx.lineTo(rSegIn - 10,  4.2);
    ctx.closePath();
    // Halo suave sin shadowBlur (evita blur por software en Canvas2D cada frame)
    ctx.lineWidth = 6;
    ctx.strokeStyle = nearRed ? "rgba(224, 40, 40, 0.32)" : "rgba(255, 255, 255, 0.28)";
    ctx.stroke();
    ctx.fillStyle = nearRed ? "#e02828" : "#ffffff";
    ctx.fill();
    ctx.restore();

    // 3. Arcos exteriores de ACELERADOR (blanco LED) y FRENO (rojo rally)
    var thrVal = Math.max(0, Math.min(1, input.throttle || 0));
    var brkVal = Math.max(0, Math.min(1, input.brake || 0));
    var outerR = R + 14;
    ctx.beginPath(); ctx.arc(cx, cy, outerR, (132 * Math.PI) / 180, (195 * Math.PI) / 180);
    ctx.lineWidth = 6; ctx.strokeStyle = "rgba(255,255,255,0.14)"; ctx.stroke();
    if (thrVal > 0.02) {
      ctx.beginPath(); ctx.arc(cx, cy, outerR, (132 * Math.PI) / 180, ((132 + 63 * thrVal) * Math.PI) / 180);
      ctx.lineWidth = 6; ctx.strokeStyle = "#ffffff"; ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(cx, cy, outerR, (202 * Math.PI) / 180, (242 * Math.PI) / 180);
    ctx.lineWidth = 6; ctx.strokeStyle = "rgba(255,255,255,0.14)"; ctx.stroke();
    if (brkVal > 0.02) {
      ctx.beginPath(); ctx.arc(cx, cy, outerR, (202 * Math.PI) / 180, ((202 + 40 * brkVal) * Math.PI) / 180);
      ctx.lineWidth = 6; ctx.strokeStyle = "#e02828"; ctx.stroke();
    }

    // 4. CENTRO DARK STUDIO: MARCHA GIGANTE + PASTILLA BLANCA KM/H (firma visual del Garaje!)
    var gearStr = phys.gear === -1 ? "R" : String(phys.gear);
    ctx.font = "800 112px 'Barlow Condensed', 'Arial Narrow', Arial, sans-serif";
    ctx.fillStyle = (phys.gear === -1) ? "#ff4242" : (nearRed ? "#ff4242" : "#ffffff");
    ctx.fillText(gearStr, cx, cy - 26);

    ctx.fillStyle = nearRed ? "#e02828" : "#ffffff";
    ctx.fillRect(cx - 48, cy + 28, 96, 3);

    var spdStr = String(Math.round(phys.speedKmh || 0));
    while (spdStr.length < 3) spdStr = "0" + spdStr;
    ctx.font = "700 50px 'IBM Plex Mono', Consolas, monospace";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(spdStr, cx, cy + 68);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(cx - 39, cy + 95, 78, 25);
    ctx.font = "800 18px 'Barlow Condensed', Arial, sans-serif";
    ctx.fillStyle = "#06070a";
    ctx.fillText("KM/H", cx, cy + 108);

    // Testigo de Freno de Mano / ABS / Modo arriba de la marcha o abajo
    if (input.handbrake > 0.12) {
      ctx.fillStyle = "#e02828";
      ctx.beginPath(); ctx.arc(cx, cy - 102, 16, 0, Math.PI * 2); ctx.fill();
      ctx.font = "900 16px Consolas, monospace"; ctx.fillStyle = "#ffffff";
      ctx.fillText("!", cx, cy - 101);
    } else {
      ctx.font = "800 13px Consolas, monospace";
      ctx.fillStyle = "rgba(244, 242, 236, 0.56)";
      ctx.fillText((phys.handlingMode || "PRO") + (phys.absEnabled ? " • ABS" : ""), cx, cy - 100);
    }

    // Testigos mecánicos integrados a izquierda (Motor) y derecha (Suspensión/Chasis) de la marcha
    var engCol = engHp < 52 ? "#ff3b3b" : (engHp < 85 ? "#f4c41c" : "#ffffff");
    var engAlp = engHp < 96 ? 1.0 : 0.20;
    drawEngineIcon(ctx, cx - 76, cy - 8, engCol, engAlp);

    var susCol = susHp < 52 ? "#ff3b3b" : (susHp < 85 ? "#f4c41c" : "#ffffff");
    var susAlp = susHp < 96 ? 1.0 : 0.20;
    drawSuspIcon(ctx, cx + 76, cy - 8, susCol, susAlp);

    // 5. SUB-ESFERA SUPERPUESTA DE TURBO BOOST (BAR) abajo a la derecha (exacto ítem 11 DiRT Rally!)
    var bx = cx + 158, by = cy + 146, bR = 72;
    ctx.beginPath();
    ctx.arc(bx, by, bR + 4, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(6, 7, 10, 0.95)";
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.34)";
    ctx.stroke();

    var bStart = (135 * Math.PI) / 180;
    var bSweep = (250 * Math.PI) / 180;
    var boostNorm = Math.max(0, Math.min(1, smoothBoost / 1.85));

    // Arco de presión en sub-esfera
    ctx.beginPath(); ctx.arc(bx, by, bR - 11, bStart, bStart + bSweep);
    ctx.lineWidth = 7; ctx.strokeStyle = "rgba(255,255,255,0.14)"; ctx.stroke();
    if (boostNorm > 0.02) {
      ctx.beginPath(); ctx.arc(bx, by, bR - 11, bStart, bStart + bSweep * boostNorm);
      ctx.lineWidth = 7; ctx.strokeStyle = boostNorm > 0.78 ? "#e02828" : "#f4f2ec"; ctx.stroke();
    }

    // Marcas 0, 1, 2 BAR
    for (var t = 0; t <= 8; t++) {
      var ta = bStart + (t / 8) * bSweep;
      var maj = (t % 4 === 0);
      ctx.beginPath();
      ctx.moveTo(bx + Math.cos(ta) * (bR - (maj ? 22 : 16)), by + Math.sin(ta) * (bR - (maj ? 22 : 16)));
      ctx.lineTo(bx + Math.cos(ta) * (bR - 6),               by + Math.sin(ta) * (bR - 6));
      ctx.lineWidth = maj ? 2.5 : 1.4;
      ctx.strokeStyle = (t >= 7) ? "#e02828" : "rgba(244,242,236,0.75)";
      ctx.stroke();
    }
    ctx.font = "900 14px Consolas, monospace";
    ctx.fillStyle = "#f4f2ec";
    ctx.fillText("0", bx - 30, by + 24);
    ctx.fillText("1", bx,      by - 32);
    ctx.fillText("2", bx + 30, by + 24);

    ctx.font = "900 13px Consolas, monospace";
    ctx.fillStyle = "#c4cbd6";
    ctx.fillText("BAR", bx, by + 36);

    // Aguja roja de la sub-esfera Turbo
    var bAng = bStart + boostNorm * bSweep;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(bAng);
    ctx.beginPath();
    ctx.moveTo(-10, -2.5); ctx.lineTo(bR - 14, -1); ctx.lineTo(bR - 14, 1); ctx.lineTo(-10, 2.5);
    ctx.closePath();
    ctx.fillStyle = "#e02828";
    ctx.fill();
    ctx.restore();
    ctx.beginPath(); ctx.arc(bx, by, 7, 0, Math.PI * 2);
    ctx.fillStyle = "#242933"; ctx.fill();
    ctx.strokeStyle = "#f4f2ec"; ctx.lineWidth = 1.5; ctx.stroke();
  }

  // ==========================================================
  // RADAR GPS CIRCULAR FLOTANTE (5 COLORES CONFIGURABLES)
  // ==========================================================
  function drawMinimap(phys, trackInfo) {
    if (!mapCtx || !cachedPts || !mapBounds) return;
    var th = getActiveMapTheme();
    var ctx = mapCtx, W = 376, H = 376, cx = 188, cy = 188, R = 160;
    ctx.clearRect(0, 0, W, H);

    var prog = trackInfo ? (trackInfo.progress || 0) : 0;
    // Usar rawU (0..1 sobre TODO el spline pts) + búsqueda local exacta para que la línea roja termine JUSTO en la flecha del auto!
    var rawU = (trackInfo && trackInfo.rawU !== undefined) ? trackInfo.rawU : prog;
    var guessIdx = Math.max(0, Math.min(cachedPts.length - 1, Math.round(rawU * (cachedPts.length - 1))));
    var bestIdx = guessIdx;
    var bestD2 = Infinity;
    var sLo = Math.max(0, guessIdx - 24);
    var sHi = Math.min(cachedPts.length - 1, guessIdx + 24);
    for (var si = sLo; si <= sHi; si++) {
      var sp0 = cachedPts[si].pos;
      var d2 = (sp0.x - phys.pos.x) * (sp0.x - phys.pos.x) + (sp0.z - phys.pos.z) * (sp0.z - phys.pos.z);
      if (d2 < bestD2) { bestD2 = d2; bestIdx = si; }
    }
    // Determinar si estamos justo antes o después de cachedPts[bestIdx] usando el vector tangente
    var endIdx = bestIdx;
    var ndBest = cachedPts[bestIdx];
    if (ndBest && ndBest.tan) {
      var relDot = (phys.pos.x - ndBest.pos.x) * ndBest.tan.x + (phys.pos.z - ndBest.pos.z) * ndBest.tan.z;
      if (relDot < 0 && endIdx > 0) endIdx--;
    }

    // 1. Aro exterior graduado de brújula (24 ticks radiales estilo instrumento de navegación WRC)
    ctx.save();
    for (var tk = 0; tk < 24; tk++) {
      var tkAng = (tk / 24) * Math.PI * 2 - (radarGpsMode ? (phys.heading || 0) : 0);
      var isCard = (tk % 6 === 0);
      var r0 = R + 3;
      var r1 = R + (isCard ? 12 : 7);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(tkAng) * r0, cy + Math.sin(tkAng) * r0);
      ctx.lineTo(cx + Math.cos(tkAng) * r1, cy + Math.sin(tkAng) * r1);
      ctx.lineWidth = isCard ? 2.6 : 1.4;
      ctx.strokeStyle = isCard ? th.accent : th.rim;
      ctx.stroke();
    }

    // 2. Disco circular translúcido limpio con bisel fino
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fillStyle = th.discBg;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = th.rim;
    ctx.stroke();

    // Recorte interior al círculo
    ctx.beginPath();
    ctx.arc(cx, cy, R - 2.5, 0, Math.PI * 2);
    ctx.clip();

    if (radarGpsMode) {
      var spd = phys.speedKmh || 0;
      var targetZoom = Math.max(0.76, Math.min(1.62, 1.62 - (spd / 185.0) * 0.86));
      smoothMapZoom += (targetZoom - smoothMapZoom) * 0.10;

      var anchorX = cx;
      var anchorY = cy + 44;
      var sinH = Math.sin(phys.heading || 0);
      var cosH = Math.cos(phys.heading || 0);

      function toGps(wx, wz) {
        var dx = wx - phys.pos.x;
        var dz = wz - phys.pos.z;
        var fwd   =  dx * sinH + dz * cosH;
        var right = -dx * cosH + dz * sinH;
        _mapPt[0] = anchorX + right * smoothMapZoom;
        _mapPt[1] = anchorY - fwd * smoothMapZoom;
        return _mapPt;
      }

      // Cono sutil de visión delantera (gradiente cacheado por contexto + tema)
      var coneKey = th.id === "white" ? "w" : "d";
      var coneGrad = (ctx._smConeKey === coneKey && ctx._smConeGrad) ? ctx._smConeGrad : null;
      if (!coneGrad) {
        coneGrad = ctx.createRadialGradient(anchorX, anchorY, 8, anchorX, anchorY, 155);
        coneGrad.addColorStop(0.0, (th.id === "white") ? "rgba(200,30,30,0.16)" : "rgba(255,255,255,0.11)");
        coneGrad.addColorStop(1.0, "rgba(255,255,255,0.00)");
        ctx._smConeKey = coneKey;
        ctx._smConeGrad = coneGrad;
      }
      ctx.fillStyle = coneGrad;
      ctx.beginPath();
      ctx.moveTo(anchorX, anchorY);
      ctx.arc(anchorX, anchorY, 165, -Math.PI * 0.72, -Math.PI * 0.28);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = th.grid;
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(anchorX, anchorY, 64 * smoothMapZoom, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(anchorX, anchorY, 132 * smoothMapZoom, 0, Math.PI * 2); ctx.stroke();

      var nLoop = Math.max(1, cachedPts.length - 1);
      if (cachedIsClosed) {
        ctx.beginPath();
        ctx.moveTo(anchorX, anchorY);
        var fwdSteps = Math.min(nLoop, 220);
        for (var fC = 1; fC <= fwdSteps; fC++) {
          var pFC = toGps(cachedPts[(endIdx + fC) % nLoop].pos.x, cachedPts[(endIdx + fC) % nLoop].pos.z);
          ctx.lineTo(pFC[0], pFC[1]);
        }
        ctx.lineCap = "round"; ctx.lineJoin = "round";
        ctx.lineWidth = 15; ctx.strokeStyle = th.roadOutline; ctx.stroke();
        ctx.lineWidth = 8.5; ctx.strokeStyle = th.roadAhead;  ctx.stroke();

        ctx.beginPath();
        var backSteps = Math.min(nLoop - 1, 120);
        for (var bC = backSteps; bC >= 0; bC--) {
          var pBC = toGps(cachedPts[(endIdx - bC + nLoop) % nLoop].pos.x, cachedPts[(endIdx - bC + nLoop) % nLoop].pos.z);
          if (bC === backSteps) ctx.moveTo(pBC[0], pBC[1]); else ctx.lineTo(pBC[0], pBC[1]);
        }
        ctx.lineTo(anchorX, anchorY);
        ctx.lineWidth = 13; ctx.strokeStyle = th.roadOutline; ctx.stroke();
        ctx.lineWidth = 8.5; ctx.strokeStyle = th.roadDone; ctx.stroke();

        var sfG = toGps(cachedPts[0].pos.x, cachedPts[0].pos.z);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(sfG[0] - 8, sfG[1] - 8, 16, 16);
      } else {
        var winBack = Math.max(0, endIdx - 115);
        var winFwd  = Math.min(cachedPts.length - 1, endIdx + 185);
        var nextIdx = Math.min(cachedPts.length - 1, endIdx + 1);
        ctx.beginPath();
        ctx.moveTo(anchorX, anchorY);
        for (var f = nextIdx; f <= winFwd; f++) {
          var pF = toGps(cachedPts[f].pos.x, cachedPts[f].pos.z);
          ctx.lineTo(pF[0], pF[1]);
        }
        ctx.lineCap = "round"; ctx.lineJoin = "round";
        ctx.lineWidth = 15; ctx.strokeStyle = th.roadOutline; ctx.stroke();
        ctx.lineWidth = 8.5; ctx.strokeStyle = th.roadAhead;  ctx.stroke();
        if (endIdx >= winBack) {
          ctx.beginPath();
          for (var b = winBack; b <= endIdx; b++) {
            var pB = toGps(cachedPts[b].pos.x, cachedPts[b].pos.z);
            if (b === winBack) ctx.moveTo(pB[0], pB[1]); else ctx.lineTo(pB[0], pB[1]);
          }
          ctx.lineTo(anchorX, anchorY);
          ctx.lineWidth = 13; ctx.strokeStyle = th.roadOutline; ctx.stroke();
          ctx.lineWidth = 8.5; ctx.strokeStyle = th.roadDone; ctx.stroke();
        }
        if (winFwd >= cachedPts.length - 2) {
          var finG = toGps(cachedPts[cachedPts.length - 1].pos.x, cachedPts[cachedPts.length - 1].pos.z);
          ctx.fillStyle = th.finishCol;
          ctx.fillRect(finG[0] - 8, finG[1] - 8, 16, 16);
        }
      }

      // 3A. Marcador de rival extra (ej. P1/P2 en pantalla dividida)
      var _ex = drawMinimap._extra;
      if (_ex && _ex.phys && _ex.phys.pos) {
        var epG = toGps(_ex.phys.pos.x, _ex.phys.pos.z);
        ctx.beginPath();
        ctx.arc(epG[0], epG[1], 7.0, 0, Math.PI * 2);
        ctx.fillStyle = _ex.color || "#0ea5e9";
        ctx.fill();
        ctx.lineWidth = 2.0;
        ctx.strokeStyle = "#ffffff";
        ctx.stroke();
      }

      // 3B. Puntos de los 10 rivales IA en circuitos
      if (window.CMR.CircuitAI && window.CMR.CircuitAI.getRacers) {
        var aiListG = window.CMR.CircuitAI.getRacers();
        for (var aiG = 0; aiG < aiListG.length; aiG++) {
          var ag = aiListG[aiG];
          var apG = toGps(ag.x, ag.z);
          ctx.beginPath();
          ctx.arc(apG[0], apG[1], 5.5, 0, Math.PI * 2);
          ctx.fillStyle = "#facc15";
          ctx.fill();
          ctx.lineWidth = 1.6;
          ctx.strokeStyle = "#0a0c10";
          ctx.stroke();
        }
      }

      // 4. Flecha del vehículo
      ctx.save();
      ctx.translate(anchorX, anchorY);
      ctx.beginPath();
      ctx.moveTo(0, -17); ctx.lineTo(11, 12); ctx.lineTo(0, 6); ctx.lineTo(-11, 12);
      ctx.closePath();
      ctx.fillStyle = th.arrowFill;
      ctx.strokeStyle = th.arrowStroke;
      ctx.lineWidth = 3.2;
      ctx.fill(); ctx.stroke();
      ctx.restore();
    } else {
      // MODO MAPA COMPLETO DEL TRAMO dentro del disco circular
      var scale = (R * 1.56) / mapBounds.span;
      function toScr(x, z) {
        _mapPt[0] = cx + (x - mapBounds.cx) * scale;
        _mapPt[1] = cy - (z - mapBounds.cz) * scale;
        return _mapPt;
      }

      ctx.beginPath();
      for (var i = 0; i < cachedPts.length; i += 2) {
        var pt = toScr(cachedPts[i].pos.x, cachedPts[i].pos.z);
        if (i === 0) ctx.moveTo(pt[0], pt[1]); else ctx.lineTo(pt[0], pt[1]);
      }
      if (cachedIsClosed) ctx.closePath();
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.lineWidth = 10; ctx.strokeStyle = th.roadOutline; ctx.stroke();
      ctx.lineWidth = 6;  ctx.strokeStyle = th.roadAhead;   ctx.stroke();

      var meFull = toScr(phys.pos.x, phys.pos.z);
      var meFullX = meFull[0], meFullY = meFull[1];
      if (endIdx > 1) {
        ctx.beginPath();
        for (var j = 0; j <= endIdx; j += 2) {
          var pt2 = toScr(cachedPts[j].pos.x, cachedPts[j].pos.z);
          if (j === 0) ctx.moveTo(pt2[0], pt2[1]); else ctx.lineTo(pt2[0], pt2[1]);
        }
        ctx.lineTo(meFullX, meFullY);
        ctx.lineWidth = 6; ctx.strokeStyle = th.roadDone; ctx.stroke();
      }

      var finIdxM = cachedIsClosed ? 0 : (cachedPts.length - 1);
      var finPt = toScr(cachedPts[finIdxM].pos.x, cachedPts[finIdxM].pos.z);
      ctx.fillStyle = cachedIsClosed ? "#ffffff" : th.finishCol; ctx.fillRect(finPt[0] - 6, finPt[1] - 6, 12, 12);

      if (window.CMR.CircuitAI && window.CMR.CircuitAI.getRacers) {
        var aiListF = window.CMR.CircuitAI.getRacers();
        for (var aiF = 0; aiF < aiListF.length; aiF++) {
          var af = aiListF[aiF];
          var apF = toScr(af.x, af.z);
          ctx.beginPath();
          ctx.arc(apF[0], apF[1], 4.2, 0, Math.PI * 2);
          ctx.fillStyle = "#facc15";
          ctx.fill();
          ctx.lineWidth = 1.2;
          ctx.strokeStyle = "#0a0c10";
          ctx.stroke();
        }
      }

      var _exF = drawMinimap._extra;
      if (_exF && _exF.phys && _exF.phys.pos) {
        var epF = toScr(_exF.phys.pos.x, _exF.phys.pos.z);
        ctx.beginPath();
        ctx.arc(epF[0], epF[1], 5.5, 0, Math.PI * 2);
        ctx.fillStyle = _exF.color || "#0ea5e9";
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = "#ffffff";
        ctx.stroke();
      }
      var me = toScr(phys.pos.x, phys.pos.z);
      ctx.save(); ctx.translate(me[0], me[1]); ctx.rotate(phys.heading);
      ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(8, 10); ctx.lineTo(0, 5); ctx.lineTo(-8, 10); ctx.closePath();
      ctx.fillStyle = th.arrowFill; ctx.strokeStyle = th.arrowStroke; ctx.lineWidth = 2.8;
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // Indicador de Norte (N) de alta nitidez sobre el aro de la brújula
    if (radarGpsMode) {
      var nAng = -phys.heading;
      var nx = cx + Math.sin(nAng) * (R + 2);
      var ny = cy - Math.cos(nAng) * (R + 2);
      ctx.beginPath(); ctx.arc(nx, ny, 15, 0, Math.PI * 2);
      ctx.fillStyle = th.northBg; ctx.fill();
      ctx.lineWidth = 2.5; ctx.strokeStyle = th.accent; ctx.stroke();
      ctx.fillStyle = th.northText;
      ctx.font = "900 14px Consolas, monospace";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("N", nx, ny + 1);
    }

    if (dom["mm-dist"] && !drawMinimap._skipDom) {
      var cStH = (cachedIsClosed && window.CMR.StageManager && window.CMR.StageManager.getCircuitState) ? window.CMR.StageManager.getCircuitState() : null;
      var remM = (1 - prog) * mapBounds.totalLength;
      if (cachedIsClosed && cStH && cStH.lap <= 1 && !cStH.passedS1 && prog > 0.85) {
        remM += mapBounds.totalLength;
      }
      // v5.119 — En circuitos, distancia restante de TODA la carrera (vueltas elegidas), no solo de la vuelta actual.
      if (cachedIsClosed && cStH && cStH.isCircuit && cStH.totalLaps > cStH.lap) {
        remM += (cStH.totalLaps - cStH.lap) * mapBounds.totalLength;
      }
      var remKm = Math.max(0, remM / 1000);
      dom["mm-dist"].textContent = remKm.toFixed(2) + " KM";
    }
  }

  window.addEventListener("keydown", function (e) {
    if (e.repeat) return;
    var tag = (document.activeElement && document.activeElement.tagName) ? document.activeElement.tagName.toUpperCase() : "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (e.code === "KeyM") {
      radarGpsMode = !radarGpsMode;
      var ml = document.getElementById("mm-mode-lbl");
      if (ml) ml.textContent = radarGpsMode ? "GPS" : "TRAMO";
    }
  });

  function drawDialTo(targetCtx, phys, input, dt, animState) {
    if (!targetCtx || !phys) return;
    var prevCtx = dialCtx, prevRpm = smoothRpm, prevBoost = smoothBoost, prevFlash = shiftFlash;
    dialCtx = targetCtx;
    if (animState) {
      smoothRpm = animState.rpm !== undefined ? animState.rpm : (phys.rpm || 1150);
      smoothBoost = animState.boost !== undefined ? animState.boost : (phys.turboBar || 0);
      shiftFlash = animState.flash || 0;
    }
    try {
      drawAnalogDial(phys, input || { throttle: 0, brake: 0, handbrake: 0 }, dt || 0.016);
      if (animState) {
        animState.rpm = smoothRpm;
        animState.boost = smoothBoost;
        animState.flash = shiftFlash;
      }
    } finally {
      dialCtx = prevCtx;
      smoothRpm = prevRpm;
      smoothBoost = prevBoost;
      shiftFlash = prevFlash;
    }
  }

  function drawMinimapTo(targetCtx, phys, trackInfo, extraRacerPhys, extraColor) {
    if (!targetCtx || !phys || !cachedPts || !mapBounds) return;
    var prevCtx = mapCtx;
    mapCtx = targetCtx;
    drawMinimap._extra = extraRacerPhys ? { phys: extraRacerPhys, color: extraColor || "#0ea5e9" } : null;
    drawMinimap._skipDom = true;
    try {
      drawMinimap(phys, trackInfo);
    } finally {
      drawMinimap._extra = null;
      drawMinimap._skipDom = false;
      mapCtx = prevCtx;
    }
  }

  window.CMR.CustomHud = {
    MAP_THEMES: MAP_THEMES,
    applyMapTheme: applyMapThemeToBox,
    drawDialTo: drawDialTo,
    drawMinimapTo: drawMinimapTo,
    getTotalLength: function () { return mapBounds ? mapBounds.totalLength : 0; },
    update: function (dt, phys, input, trackInfo, meta) {
      hudSlowAcc += dt;
      var doSlow = (hudSlowAcc >= 0.055);
      if (doSlow) {
        hudSlowAcc = 0;
        hudMapPending = true;
        var stDef = window.CMR.StageManager ? window.CMR.StageManager.getCurrentStageDef() : null;
        var cState = (window.CMR.StageManager && window.CMR.StageManager.getCircuitState)
          ? window.CMR.StageManager.getCircuitState() : null;
        var isCircHud = !!(cState && cState.isCircuit);
        var displayTime = isCircHud ? cState.lapTime : (stDef ? window.CMR.StageManager.getStageTime() : meta.lapTime);

        var tStr = formatTime(displayTime);
        if (dom["hud-time"] && tStr !== lastTimeStr) { lastTimeStr = tStr; dom["hud-time"].textContent = tStr; }
        var lapDisp = isCircHud ? (cState.lap + "/" + cState.totalLaps) : meta.lap;
        if (dom["hud-lap"] && lapDisp !== lastLapVal) { lastLapVal = lapDisp; dom["hud-lap"].textContent = lapDisp; }
        var pStr = isCircHud
          ? ("VUELTA " + cState.lap + "/" + cState.totalLaps)
          : (Math.round((trackInfo.progress || 0) * 100) + "%");
        if (dom["hud-progress"] && pStr !== lastProgStr) { lastProgStr = pStr; dom["hud-progress"].textContent = pStr; }

        if (dom["hud-best"]) {
          if (isCircHud) {
            var totT = window.CMR.StageManager ? window.CMR.StageManager.getStageTime() : 0;
            var bestTxtC = cState.bestLap !== null
              ? ("MEJ " + formatTime(cState.bestLap) + " · TOT " + formatTime(totT))
              : ("TOT " + formatTime(totT));
            if (bestTxtC !== cachedBestText) { cachedBestText = bestTxtC; dom["hud-best"].textContent = bestTxtC; }
          } else if (stDef) {
            if (cachedBestStageId !== stDef.id) {
              cachedBestStageId = stDef.id;
              var rec = (window.CMR.Storage && window.CMR.Storage.getBestTime)
                ? window.CMR.Storage.getBestTime(stDef.id)
                : null;
              cachedBestText = rec ? formatTime(rec) : ("ORO " + formatTime((window.CMR.Storage && window.CMR.Storage.getTargetTimes) ? window.CMR.Storage.getTargetTimes(stDef).gold : stDef.targetTimes.gold));
              dom["hud-best"].textContent = cachedBestText;
            }
          } else {
            cachedBestStageId = null;
            dom["hud-best"].textContent = formatTime(meta.bestLap);
          }
        }
      }

      // v5.26 — En modo táctil móvil: clúster digital liviano (cero canvas 556px oculto!) + minimapa a 20Hz -> ahorro CPU real!
      hudFrame++; hudDtAcc += dt;
      var touchOn = document.body.classList.contains("cr-touch-on");
      var isMobHud = touchOn || !!(window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile());
      if (touchOn) {
        if ((hudFrame & 1) === 0) updateMobileCluster(phys, input);
        if (hudMapPending) {
          drawMinimap(phys, trackInfo);
          hudMapPending = false;
        }
        hudDtAcc = 0;
        return;
      }
      if (isMobHud) {
        if ((hudFrame & 1) === 0) {
          drawAnalogDial(phys, input, hudDtAcc);
          hudDtAcc = 0;
        } else if (hudMapPending) {
          drawMinimap(phys, trackInfo);
          hudMapPending = false;
        }
        return;
      }
      if (window.CMR.Perf && window.CMR.Perf.isLite() && (hudFrame & 1)) return;
      drawAnalogDial(phys, input, hudDtAcc);
      if (hudMapPending) {
        drawMinimap(phys, trackInfo);
        hudMapPending = false;
      }
      hudDtAcc = 0;
    }
  };

  window.CMR.Events.on("engine:ready", function (ctx) {
    injectHudStyles();
    buildAnalogWidgets();
    syncFlashbackHud();
    if (ctx && ctx.track) cacheTrackGeometry(ctx.track);
  });
  window.CMR.Events.on("flashback:changed", function (st) {
    syncFlashbackHud(st);
  });
  window.CMR.Events.on("stage:loaded", function (data) {
    cachedBestStageId = null;
    cachedBestText = "";
    lastProgStr = "";
    if (data && data.track) cacheTrackGeometry(data.track);
    var tagSpan = document.querySelector(".cr-bcast-tag span");
    if (tagSpan) {
      var isC = !!(data && ((data.track && data.track.isCircuit) || (data.stageDef && data.stageDef.isCircuit)));
      tagSpan.textContent = isC ? "EN PISTA" : "EN TRAMO";
    }
  });
  window.CMR.Events.on("gfx:settingsChanged", function () {
    applyMapThemeToBox();
  });
  // v5.119 — Al cambiar la dificultad se recalcula el tiempo de referencia mostrado.
  window.CMR.Events.on("settings:difficultyChanged", function () {
    cachedBestStageId = null;
    cachedBestText = "";
  });
})();
