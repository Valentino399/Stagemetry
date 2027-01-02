/* ==========================================================
   Stagemetry v5.122 — 10 Corredores IA HD en Circuitos Cerrados
   - Utiliza los modelos reales esculpidos del garaje (CarsHD, opts.isAi)
     filtrados estrictamente a autos de circuito (gt3, gt, hyper;
     CERO rally, nieve, grupo B, calle ni 4x4).
   - Modo isAi liviano: 0 PointLights/SpotLights extra, sin CockpitsHD,
     sin brazos de suspensión ni castShadow; conserva carrocería HD,
     livery real, alerones, ruedas giratorias, sombra AO y flares.
   - Colisión de 2 esferas (trompa y cola) contra el jugador e IA-vs-IA,
     frenada predictiva en curvas y detrás de autos lentos, evasión
     lateral con signedLat real y seguimiento exacto de POS X/11.
   - v5.119: choques con inercia (latVel / spinVel / spinAngle), salida
     a la escapatoria (runoffLat) con frenado por pasto/leca y polvo,
     recuperación suave al carril, trazada por el interior de la curva
     y dificultad global FÁCIL / MEDIO / DIFÍCIL con velocidades punta
     exactas en km/h (convertidas a m/s).
   - v5.121: frenada por distancia real a cada curva (lookahead largo),
     adelantamientos evaluados a 32–40 m con chequeo de carril libre,
     transición lateral amortiguada, seguimiento progresivo del auto
     de adelante, largada escalonada, sombras/acabado por cercanía y
     tabla de tiempos finales (reales o estimados) de los 11 autos.
   ========================================================== */
(function () {
  "use strict";
  window.CMR = window.CMR || {};
  if (typeof THREE === "undefined") return;

  var AI_COUNT = 10;
  var CIRCUIT_CATS = { circuit: true, gt3: true, gt: true, hyper: true };

  var aiGroup = null;
  var racers = [];
  var activeTrack = null;
  var activeStageId = null;
  var activePts = null;
  var totalLen = 1;
  var roadHW = 7.4;
  var posEl = null;
  var hudTick = 0;
  var lastPlayerPos = AI_COUNT + 1;
  var playerHasCrossedStart = false;
  var isNightMode = false;
  var isDimMode = false;

  // ---- v5.119: física de impacto, escapatoria y dificultad ----
  var KMH = 1 / 3.6;                // km/h -> m/s
  var CAR_MASS_REF = 1300;          // kg de referencia para repartir el impulso
  var RUNOFF_EXTRA = 5.5;           // metros de escapatoria más allá del borde del asfalto
  var LAT_FREE = 0.8;               // |latVel| por encima del cual el auto ya no está "en su carril"
  var MAX_LAT_VEL = 9.0;
  var MAX_SPIN_VEL = 3.4;
  var MAX_SPIN_ANGLE = 2.6;
  var activeDiff = null;
  var impactFxCooldown = 0;
  var _fxPos = new THREE.Vector3();
  var _fxNrm = new THREE.Vector3();

  // ---- v5.121: ritmo, trazada y adelantamientos ----
  var LOOK_DISTS = [0, 24, 48, 76, 108, 144, 184, 230, 285, 350];   // metros por delante donde se mide la curvatura
  var CURV_DEADZONE = 0.0012;       // 1/m: radios mayores a ~830 m se toman a fondo
  var CORNER_GRIP_K = 0.47;         // fracción del agarre usada como aceleración lateral (≈0.9 g fácil · 1.0 g medio · 1.15 g difícil)
  var CURV_UNIT_K = 0.168;          // node.curvature * (CURV_UNIT_K / separación de nodos) = curvatura real en 1/m
  var BRAKE_PLAN_K = 0.42;          // fracción de la frenada máxima usada para planificar la entrada a la curva
  var curvToReal = 0.042;           // se recalcula por circuito al crear la grilla
  var PASS_OFFSET = 3.3;            // separación lateral al adelantar (m)
  var FOLLOW_GAIN = 0.85;           // (m/s) por metro de hueco al seguir a otro auto
  var LAT_CMD_ACCEL = 5.5;          // aceleración lateral voluntaria máxima (m/s²)
  var START_PHASE_DIST = 150;       // metros desde la largada con carriles fijos y más separación
  var SHADOW_NEAR_M = 45;           // sombras completas solo en los rivales cercanos al jugador
  var SHADOW_MAX_CARS = 5;
  var lastResults = null;
  var shadowTick = 0;
  var _shadowOrder = [];

  // ¿El carril `lat` está libre de rivales y del jugador desde un poco atrás hasta `ahead` metros adelante?
  function laneIsFree(selfIdx, r, lat, ahead, playerTotalDist, playerLat) {
    for (var q = 0; q < racers.length; q++) {
      if (q === selfIdx) continue;
      var o = racers[q];
      var dq = o.dist - r.dist;
      if (dq > -7.5 && dq < ahead && Math.abs(o.lat - lat) < 2.45) {
        return false;
      }
    }
    var dp = playerTotalDist - r.dist;
    if (dp > -8.5 && dp < ahead && Math.abs(playerLat - lat) < 2.65) return false;
    return true;
  }

  function getStageTimeNow() {
    var SM = window.CMR.StageManager;
    var t = (SM && SM.getStageTime) ? SM.getStageTime() : 0;
    return (isFinite(t) && t > 0) ? t : 0;
  }

  function getTotalLaps() {
    var SM = window.CMR.StageManager;
    var st = (SM && SM.getCircuitState) ? SM.getCircuitState() : null;
    var n = (st && st.totalLaps >= 1) ? st.totalLaps : 3;
    return Math.max(1, Math.round(n));
  }

  // Sombras y acabado completo solo en los 4–5 rivales más cercanos (o dentro de 45 m) para cuidar los 60 FPS.
  function updateShadowLod(phys) {
    if (!racers.length || !phys || !phys.pos) return;
    _shadowOrder.length = 0;
    for (var i = 0; i < racers.length; i++) {
      var r = racers[i];
      var dx = r.x - phys.pos.x, dz = r.z - phys.pos.z;
      r._d2 = dx * dx + dz * dz;
      _shadowOrder.push(r);
    }
    _shadowOrder.sort(function (a, b) { return a._d2 - b._d2; });
    var near2 = SHADOW_NEAR_M * SHADOW_NEAR_M;
    var isLowEndAi = !!(window.CMR.Perf && window.CMR.Perf.isLowEndMobile && window.CMR.Perf.isLowEndMobile());
    var isMobAi = !!(window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile());
    var shOffAi = !!(window.CMR.VisualFX && window.CMR.VisualFX.getShadowConfig && !window.CMR.VisualFX.getShadowConfig().enabled);
    var maxShadowCars = (isLowEndAi || shOffAi) ? 0 : (isMobAi ? 2 : SHADOW_MAX_CARS);
    for (var k = 0; k < _shadowOrder.length; k++) {
      var rr = _shadowOrder[k];
      var on = (maxShadowCars > 0) && ((k < maxShadowCars && rr._d2 < 140 * 140) || (rr._d2 < near2 && k < maxShadowCars + (isMobAi ? 0 : 2)));
      if (rr.shadowOn !== on) {
        rr.shadowOn = on;
        if (rr.vis && rr.vis.setAiShadows) { try { rr.vis.setAiShadows(on); } catch (e) {} }
      }
    }
  }

  function fmtRaceTime(t) {
    if (!isFinite(t) || t < 0) t = 0;
    var cs = Math.round(t * 100);
    var m = Math.floor(cs / 6000);
    var sec = Math.floor((cs % 6000) / 100);
    var c = cs % 100;
    return (m < 10 ? "0" : "") + m + ":" + (sec < 10 ? "0" : "") + sec + "." + (c < 10 ? "0" : "") + c;
  }

  // Tabla final P1..P11: tiempo real de los rivales que ya cruzaron la meta y tiempo estimado
  // (distancia restante / ritmo medio y actual) para los que siguen en pista. Nunca 0 ni NaN.
  function buildRaceResults(playerTime, playerName, playerNumber) {
    if (!racers.length) return null;
    var laps = getTotalLaps();
    var finishDist = laps * totalLen;
    var pT = (isFinite(playerTime) && playerTime > 0) ? playerTime : getStageTimeNow();
    if (!(pT > 0)) pT = 1;
    var rows = [];
    rows.push({ isPlayer: true, name: playerName || "JUGADOR", number: playerNumber || "", time: pT, estimated: false });
    for (var i = 0; i < racers.length; i++) {
      var r = racers[i];
      var t, est = false;
      if (r.finishTime !== null && isFinite(r.finishTime) && r.finishTime > 0) {
        t = Math.min(r.finishTime, pT - 0.01);
      } else {
        est = true;
        var remaining = Math.max(1.0, finishDist - r.dist);
        var covered = Math.max(1.0, r.dist - r.startDist);
        var avg = covered / pT;                                   // ritmo medio real de toda la carrera
        var pace = avg * 0.75 + Math.max(0, r.speed) * 0.25;      // con algo del ritmo actual
        pace = clampN(pace, Math.max(14.0, r.topSpeed * 0.38), Math.max(15.0, r.speedCap));
        t = pT + remaining / pace;
        if (!isFinite(t) || t <= pT) t = pT + 0.05 + remaining / 30.0;
      }
      rows.push({ isPlayer: false, name: r.name, number: (r.vis && r.vis.spec && r.vis.spec.number) || r.number || String(i + 1), time: t, estimated: est });
    }
    rows.sort(function (a, b) { return a.time - b.time; });
    var lead = rows[0].time;
    for (var k = 0; k < rows.length; k++) {
      rows[k].pos = k + 1;
      rows[k].gap = rows[k].time - lead;
      rows[k].timeText = fmtRaceTime(rows[k].time);
      rows[k].gapText = (k === 0) ? "LÍDER" : ("+" + rows[k].gap.toFixed(3) + "s");
    }
    return rows;
  }

  function escHtml(v) {
    return String(v === undefined || v === null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function renderResultsHtml(rows) {
    rows = rows || lastResults;
    if (!rows || !rows.length) return "";
    var h = '<div class="cr-race-table" id="cmr-race-table"><div class="cr-race-table-head"><span>CLASIFICACIÓN FINAL</span><small>' + rows.length + ' AUTOS</small></div>' +
      '<div class="cr-race-table-scroll"><table><thead><tr><th>POS</th><th>AUTO</th><th>TIEMPO</th><th>DIF.</th></tr></thead><tbody>';
    for (var i = 0; i < rows.length; i++) {
      var w = rows[i];
      h += '<tr class="' + (w.isPlayer ? 'is-player' : '') + (w.pos === 1 ? ' is-leader' : '') + '">' +
        '<td class="pos">P' + w.pos + '</td>' +
        '<td class="car">' + (w.number !== "" ? '<i>#' + escHtml(w.number) + '</i>' : '') + '<span>' + escHtml(w.name) + '</span>' + (w.isPlayer ? '<b>VOS</b>' : '') + '</td>' +
        '<td class="time">' + w.timeText + '</td>' +
        '<td class="gap">' + w.gapText + '</td></tr>';
    }
    return h + '</tbody></table></div></div>';
  }

  var FALLBACK_DIFF = { id: "medium", minKmh: 175, maxKmh: 205, gripMul: 1.08, accelMul: 1.0, brakeDecel: 28.0, brakeLook: 1.0, rubberUp: 1.03, rubberDown: 0.94 };

  function readDifficulty() {
    var S = window.CMR.Storage;
    if (S && S.getActiveDifficultyDef) return S.getActiveDifficultyDef() || FALLBACK_DIFF;
    return FALLBACK_DIFF;
  }

  function clampN(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }

  // Límite físico de la escapatoria de un lado (sign = +1 hacia +right, -1 hacia -right):
  // hasta RUNOFF_EXTRA metros fuera del asfalto, pero nunca atravesando la barrera real del circuito.
  var barrierData = null;
  var BARRIER_CLEARANCE = 1.25;
  function runoffLimit(distInLap, halfWidth, sign) {
    var extra = RUNOFF_EXTRA;
    if (barrierData && barrierData.nWrap > 0) {
      var uB = distInLap / Math.max(1, totalLen);
      var iw = Math.min(barrierData.nWrap - 1, Math.max(0, Math.floor((((uB % 1) + 1) % 1) * barrierData.nWrap)));
      var off = (sign < 0) ? barrierData.left[iw] : barrierData.right[iw];
      if (isFinite(off)) extra = Math.min(extra, off - BARRIER_CLEARANCE);
    }
    return halfWidth + Math.max(-0.6, extra);
  }

  // Velocidad máxima real del auto (ficha de 02_GARAJE_Y_AUTOS) en m/s.
  function realTopSpeedMs(spec) {
    if (spec && typeof spec.topSpeedKmh === "number" && spec.topSpeedKmh > 60) return spec.topSpeedKmh * KMH;
    return estimatePlayerTopSpeedMs(spec);
  }

  // Reparte el pelotón dentro del rango de la dificultad: P1 cerca del tope, P10 cerca del piso,
  // con una leve variación propia de cada auto para que no formen una fila rígida.
  function applyDifficultyToRacer(r, diff) {
    var count = Math.max(2, AI_COUNT);
    var t = 1 - (r.idx / (count - 1));                       // 1 = el más rápido, 0 = el más lento
    t = clampN(t + r.paceJitter, 0, 1);
    var realTop = r.realTopMs;
    var loMs = diff.minKmh * KMH;
    var hiMs = (diff.maxKmh === null || diff.maxKmh === undefined) ? realTop : (diff.maxKmh * KMH);
    hiMs = Math.min(hiMs, realTop);                          // nunca más que la velocidad real del auto
    loMs = Math.min(loMs, hiMs);
    r.topSpeed = loMs + (hiMs - loMs) * t;
    r.speedCap = hiMs;                                       // tope duro de la dificultad (rubber-banding incluido)
    r.accel = r.baseAccel * diff.accelMul;
    r.grip = r.baseGrip * diff.gripMul;
    r.brakeDecel = diff.brakeDecel;
    r.brakeLook = diff.brakeLook;
  }

  function applyDifficulty() {
    activeDiff = readDifficulty();
    for (var i = 0; i < racers.length; i++) applyDifficultyToRacer(racers[i], activeDiff);
  }

  // Convierte un golpe (normal apuntando HACIA el rival, velocidad de cierre en m/s) en inercia lateral y trompo.
  function applyImpact(r, nx, nz, closing, hitFront, otherMass) {
    if (closing <= 0.15) return;
    var massK = clampN((otherMass || CAR_MASS_REF) / Math.max(600, r.mass), 0.6, 1.6);
    var latN = nx * _vRight.x + nz * _vRight.z;              // componente lateral del empujón
    var kick = closing * 0.62 * massK;
    r.latVel = clampN(r.latVel + latN * kick, -MAX_LAT_VEL, MAX_LAT_VEL);
    // Golpe descentrado (trompa o cola): el auto pierde la cola y se cruza.
    var arm = hitFront ? 1 : -1;
    var spinKick = -latN * arm * closing * 0.115 * massK; // trompa empujada hacia +right => yaw negativo
    if (Math.abs(spinKick) > 0.02) r.spinVel = clampN(r.spinVel + spinKick, -MAX_SPIN_VEL, MAX_SPIN_VEL);
    var sev = clampN(closing / 9.0, 0, 1);
    r.recoverTimer = Math.max(r.recoverTimer, 0.55 + sev * 1.9);
    r.overtakeTimer = Math.max(r.overtakeTimer, 0.5);
    if (closing > 3.8 && window.CMR.DamageAdvanced && window.CMR.DamageAdvanced.applyImpact) {
      var engAi = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
      var aiSev = clampN((closing - 3.2) * 2.2, 2, 36);
      window.CMR.DamageAdvanced.applyImpact("ai_" + r.idx, {
        speed: closing,
        severity: aiSev,
        zone: hitFront ? "front" : "rear",
        dotLeft: latN,
        pos: { x: r.x, y: r.y + 0.45, z: r.z },
        normal: { x: nx, y: 0, z: nz },
        vel: { x: Math.sin(r.yaw) * (r.speed || 0), y: 1.4, z: Math.cos(r.yaw) * (r.speed || 0) }
      }, engAi ? engAi.scene : null, r.vis || null, true);
      var aiMods = window.CMR.DamageAdvanced.getDrivingModifiers("ai_" + r.idx);
      r.speedCap = Math.max(r.topSpeed * 0.48, r.topSpeed * aiMods.powerMult * (1.0 - aiMods.lostWheels * 0.22));
    }
  }

  function spawnDust(r, onGrass, amount) {
    var P = window.CMR.ParticlesHD;
    if (!P || !P.spawnPuff) return;
    var rSin = Math.sin(r.yaw), rCos = Math.cos(r.yaw);
    for (var k = 0; k < amount; k++) {
      var sx = r.x - rSin * 1.5 + (Math.random() - 0.5) * 1.4;
      var sz = r.z - rCos * 1.5 + (Math.random() - 0.5) * 1.4;
      if (onGrass) {
        P.spawnPuff(sx, r.y + 0.25, sz, (Math.random() - 0.5) * 1.6, 0.9 + Math.random() * 1.1, (Math.random() - 0.5) * 1.6,
          0.62, 0.55, 0.42, 0.75, 2.6, 0.30, 0.8 + Math.random() * 0.5, 1.3);
      } else {
        P.spawnPuff(sx, r.y + 0.2, sz, (Math.random() - 0.5) * 1.2, 0.6 + Math.random() * 0.8, (Math.random() - 0.5) * 1.2,
          0.86, 0.86, 0.88, 0.65, 2.2, 0.24, 0.7 + Math.random() * 0.4, 1.5);
      }
    }
  }

  // Feedback al jugador: usa el evento estándar physics:impact (camera shake, sonido de choque, chispas y daño).
  function emitPlayerImpact(px, py, pz, nx, nz, closing) {
    if (impactFxCooldown > 0 || closing < 1.2 || !window.CMR.Events) return;
    impactFxCooldown = 0.30;
    _fxPos.set(px, py + 0.45, pz);
    _fxNrm.set(nx, 0, nz);
    try {
      window.CMR.Events.emit("physics:impact", {
        speed: clampN(closing * 0.9, 1.5, 22),          // < 4.2 solo sacude y suena; más fuerte también daña
        pos: _fxPos.clone(),
        normal: _fxNrm.clone(),
        obstacleType: "guardrail",
        material: "guardrail",
        source: "circuit_ai"
      });
    } catch (e) {}
  }

  var _vPos = new THREE.Vector3();
  var _vTan = new THREE.Vector3();
  var _vRight = new THREE.Vector3();
  var _vAhead = new THREE.Vector3();
  var _vTmpTan = new THREE.Vector3();
  var _vTmpRight = new THREE.Vector3();
  var _sampleOut = { halfWidth: 6, curvature: 0, d: 0 };
  var _sampleLook = { halfWidth: 6, curvature: 0, d: 0 };
  var _rSph = [[0, 0], [0, 0]];
  var _pSph = [[0, 0], [0, 0]];

  function sampleNode(pts, distSigned, outPos, outTan, outRight, outSample) {
    var nWrap = pts.length - 1;
    var tot = pts[nWrap].dist || totalLen || 1;
    var d = ((distSigned % tot) + tot) % tot;
    var lo = 0, hi = nWrap;
    while (lo + 1 < hi) {
      var mid = (lo + hi) >> 1;
      if ((pts[mid].dist || 0) <= d) lo = mid;
      else hi = mid;
    }
    var a = pts[lo], b = pts[hi];
    var span = Math.max(1e-4, (b.dist || 0) - (a.dist || 0));
    var t = Math.max(0, Math.min(1, (d - (a.dist || 0)) / span));
    outPos.copy(a.pos).lerp(b.pos, t);
    outTan.copy(a.tan).lerp(b.tan, t).normalize();
    outRight.copy(a.right).lerp(b.right, t).normalize();
    var hwA = a.halfWidth || roadHW, hwB = b.halfWidth || roadHW;
    var cA = a.curvature || 0, cB = b.curvature || 0;
    var res = outSample || _sampleOut;
    res.halfWidth = hwA + (hwB - hwA) * t;
    res.curvature = cA + (cB - cA) * t;
    res.d = d;
    return res;
  }

  function ensurePosHud() {
    if (posEl && document.body.contains(posEl)) return posEl;
    var hud = document.getElementById("hud-root");
    if (!hud) return null;
    var el = document.createElement("div");
    el.id = "cmr-race-pos";
    el.style.cssText = "position:fixed;right:24px;top:92px;z-index:260;display:none;background:rgba(6,7,10,0.90);border:1px solid rgba(255,255,255,0.22);border-top:2px solid #e02828;padding:4px 12px;font-family:var(--font-mono,Consolas,monospace);color:#f8fafc;letter-spacing:1.2px;box-shadow:0 8px 22px rgba(0,0,0,0.55);pointer-events:none;";
    el.innerHTML = '<span style="font-size:10px;color:#94a3b8;font-weight:800;margin-right:6px;">POS</span><strong id="cmr-race-pos-val" style="font-size:18px;font-weight:900;color:#ffffff;">' + (AI_COUNT + 1) + '</strong><span style="font-size:11px;color:#cbd5e1;font-weight:700;">/' + (AI_COUNT + 1) + '</span>';
    hud.appendChild(el);
    posEl = el;
    return posEl;
  }

  function setPosText(val) {
    lastPlayerPos = val;
    var valEl = document.getElementById("cmr-race-pos-val");
    if (valEl) valEl.textContent = String(val);
  }

  function clear() {
    for (var i = 0; i < racers.length; i++) {
      var r = racers[i];
      if (r.vis && r.vis.dispose) {
        try { r.vis.dispose(aiGroup); } catch (e) {}
      }
    }
    if (aiGroup && aiGroup.parent) aiGroup.parent.remove(aiGroup);
    aiGroup = null;
    racers = [];
    activeTrack = null;
    activeStageId = null;
    activePts = null;
    barrierData = null;
    playerHasCrossedStart = false;
    lastResults = null;
    shadowTick = 0;
    if (posEl) posEl.style.display = "none";
  }

  // v5.121 — Luces sincronizadas con el auto del jugador: se encienden cuando el clima activa
  // autoLights (noche, atardecer, lluvia, nevada...), con más intensidad de noche.
  function resolveLightMode(weatherId) {
    var SD = window.CMR.StageData;
    var w = (SD && SD.getWeather) ? SD.getWeather(weatherId) : null;
    isNightMode = w ? (w.time === "night") : (weatherId === "night");
    var auto = w ? (!!w.autoLights || w.time === "sunset") : (weatherId === "sunset" || weatherId === "rain" || weatherId === "snowfall");
    isDimMode = (!isNightMode && auto);
  }

  function setWeather(weatherId) {
    resolveLightMode(weatherId);
    for (var i = 0; i < racers.length; i++) {
      var r = racers[i];
      if (r.vis && r.vis.updateAi) {
        r.vis.updateAi(r.x, r.y, r.z, r.pitch, r.yaw, r.roll, r.bodyPitch, r.steer, r.wheelRot, isNightMode, isDimMode, r.braking);
      }
    }
  }

  // v5.122 — Rivales de circuito: prioriza la categoría `circuit` del garaje (GT3, Time Attack y prototipos).
  // Si el jugador corre con un auto de circuito, los ordena por parecido de velocidad punta para una grilla pareja.
  // Si corre con otra clase (rally, drift, street, off-road) igual enfrenta a los autos de circuito.
  // Si no hay autos de circuito cargados usa el resto del catálogo y, al final, clones (fallback seguro).
  function pickCircuitOpponents(playerSpec) {
    var all = (window.CMR.CarSpecs && window.CMR.CarSpecs.getAll) ? window.CMR.CarSpecs.getAll() : [];
    var pId = playerSpec ? playerSpec.id : "";
    var pTop = (playerSpec && playerSpec.topSpeedKmh) || 0;
    var pIsCircuit = !!(playerSpec && CIRCUIT_CATS[playerSpec.category]);
    var circuit = [], others = [];
    for (var i = 0; i < all.length; i++) {
      var c = all[i];
      if (!c || !c.id || c.id === pId) continue;
      if (CIRCUIT_CATS[c.category]) circuit.push(c);
      else if (c.category !== "offroad") others.push(c);
    }
    if (pIsCircuit && pTop > 0) {
      circuit.sort(function (a, b) {
        return Math.abs((a.topSpeedKmh || 280) - pTop) - Math.abs((b.topSpeedKmh || 280) - pTop);
      });
    }
    var ordered = circuit.length ? circuit.slice() : others.slice();
    var res = ordered.slice(0, AI_COUNT);
    // Fallback seguro si el catálogo tiene pocos autos (base limpia con 1 auto semilla):
    // clona los disponibles con distintos colores y números para no dejar la grilla vacía.
    if (res.length < AI_COUNT && all.length > 0) {
      var aiPalette = [
        [0xe11d28, 0xffffff, 0x11141a],
        [0x1d4ed8, 0xf8fafc, 0xfacc15],
        [0xf59e0b, 0x11141a, 0xffffff],
        [0x10b981, 0x0b0f14, 0xe2e8f0],
        [0xf8fafc, 0x0b0d12, 0xe11d28],
        [0x7c3aed, 0xf8fafc, 0x38bdf8],
        [0x06b6d4, 0x0f172a, 0xfacc15],
        [0xf97316, 0x11141a, 0xffffff],
        [0x64748b, 0xe2e8f0, 0xef4444],
        [0x1e293b, 0x38bdf8, 0xf8fafc]
      ];
      var pool = ordered.length > 0 ? ordered : all;
      var idxC = 0;
      while (res.length < AI_COUNT) {
        var baseCar = pool[idxC % pool.length];
        var pal = aiPalette[idxC % aiPalette.length];
        var clone = Object.assign({}, baseCar, {
          id: baseCar.id + "_ai_" + (idxC + 1),
          number: String(11 + idxC * 7),
          colorPrimary: pal[0],
          colorSecondary: pal[1],
          colorAccent: pal[2],
          ultraDetail: false
        });
        res.push(clone);
        idxC++;
      }
    }
    return res;
  }

  function estimatePlayerTopSpeedMs(spec) {
    if (!spec) return 58.0;
    if (typeof spec.topSpeedKmh === "number" && spec.topSpeedKmh > 120) {
      return Math.max(46, Math.min(96, spec.topSpeedKmh / 3.6));
    }
    var s = String(spec.speedSummary || "");
    var m = s.match(/Asf\s*~?(\d{3})/i) || s.match(/(\d{3})\s*km\/h/i);
    if (m) return Math.max(46, Math.min(96, parseInt(m[1], 10) / 3.6));
    if (spec.category === "hyper") return 88.0;
    if (spec.category === "gt" || spec.category === "gt3") return 78.0;
    if (spec.category === "gravel") return 61.0;
    return 57.0;
  }

  function computePlayerTotalDist(phys, tInfo) {
    var cState = (window.CMR.StageManager && window.CMR.StageManager.getCircuitState)
      ? window.CMR.StageManager.getCircuitState() : null;
    var pLap = (cState && cState.lap >= 1) ? cState.lap : 1;
    var cPassedS1 = !!(cState && cState.passedS1);

    var pRawU = (tInfo && isFinite(tInfo.rawU)) ? tInfo.rawU : 0;
    var pDistInLap = (tInfo && isFinite(tInfo.distAlongSpline)) ? tInfo.distAlongSpline : (pRawU * totalLen);

    if (!playerHasCrossedStart) {
      var s0 = activePts[0];
      if (s0 && s0.pos && s0.tan) {
        var signedToSF = (phys.pos.x - s0.pos.x) * s0.tan.x + (phys.pos.z - s0.pos.z) * s0.tan.z;
        if ((signedToSF >= 0 && signedToSF < 60 && pRawU < 0.25) || (pRawU > 0.12 && pRawU < 0.85) || pLap > 1 || cPassedS1) {
          playerHasCrossedStart = true;
        }
      }
    }

    if (pLap <= 1 && !cPassedS1 && pDistInLap > totalLen * 0.5) {
      pDistInLap -= totalLen;
    } else if (!playerHasCrossedStart && pDistInLap > totalLen * 0.5) {
      pDistInLap -= totalLen;
    }

    // Resguardo extra si estamos en la zona de grilla antes de cruzar la meta
    if (!playerHasCrossedStart && pLap <= 1 && pDistInLap >= 0) {
      var sRef = activePts[0];
      if (sRef && sRef.pos && sRef.tan) {
        var sd = (phys.pos.x - sRef.pos.x) * sRef.tan.x + (phys.pos.z - sRef.pos.z) * sRef.tan.z;
        if (sd < 0 && sd > -160) pDistInLap = sd;
      }
    }

    return (pLap - 1) * totalLen + pDistInLap;
  }

  // v6.2.38 — Reenlaza los rivales existentes al nuevo `track` tras reconstruir gráficos en plena carrera
  // (conserva posiciones, velocidades, vueltas, modelos, colores y daños sin reiniciar a la grilla!)
  function rebindTrack(track, stageDef) {
    if (!track || !track.isCircuit || !track.pts || track.pts.length < 24 || !racers.length) return false;
    var ctx = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
    var oldTotalLen = totalLen;
    activeTrack = track;
    activePts = track.pts;
    var nWrap = activePts.length - 1;
    totalLen = (activePts[nWrap] && activePts[nWrap].dist) ? activePts[nWrap].dist : (track.totalLength || oldTotalLen || 5000);
    roadHW = track.roadHalfWidth || roadHW || 7.4;
    curvToReal = CURV_UNIT_K / clampN(totalLen / Math.max(1, nWrap), 1.5, 12.0);
    var sdB = stageDef || track.stageDef || null;
    if (sdB && sdB.id) activeStageId = sdB.id;
    barrierData = (sdB && sdB._circuitBarrierOff && sdB._circuitBarrierOff.left && sdB._circuitBarrierOff.right) ? sdB._circuitBarrierOff : null;

    var lenScale = (oldTotalLen > 10 && Math.abs(totalLen - oldTotalLen) > 0.5) ? (totalLen / oldTotalLen) : 1.0;
    if (ctx && ctx.scene && aiGroup && aiGroup.parent !== ctx.scene) {
      ctx.scene.add(aiGroup);
    }
    if (aiGroup) aiGroup.visible = true;

    var wNow = (window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrentId)
      ? window.CMR.WeatherSystem.getCurrentId() : "day";
    resolveLightMode(wNow);

    for (var i = 0; i < racers.length; i++) {
      var r = racers[i];
      if (lenScale !== 1.0) {
        r.dist *= lenScale;
        r.startDist *= lenScale;
      }
      var cur = sampleNode(activePts, r.dist, _vPos, _vTan, _vRight);
      r.x = _vPos.x + _vRight.x * r.lat;
      r.z = _vPos.z + _vRight.z * r.lat;
      r.y = _vPos.y + 0.05;
      r.pitch = -Math.asin(Math.max(-0.26, Math.min(0.26, _vTan.y || 0)));
      r.shadowOn = null;
      if (r.vis && window.CMR.VisualFX && window.CMR.VisualFX.upgradeCarMaterials) {
        try { window.CMR.VisualFX.upgradeCarMaterials(r.vis); } catch (eU) {}
      }
      syncRacerVisual(r);
    }
    shadowTick = 0;
    if (ctx && ctx.physics) updateShadowLod(ctx.physics);
    var pEl = ensurePosHud();
    if (pEl) pEl.style.display = "block";
    if (typeof lastPlayerPos === "number") setPosText(lastPlayerPos);
    return true;
  }

  function spawnForTrack(track, stageDef) {
    clear();
    if (!track || !track.isCircuit || !track.pts || track.pts.length < 24) return;
    var ctx = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
    if (!ctx || !ctx.scene) return;

    activeTrack = track;
    activePts = track.pts;
    var nWrap = activePts.length - 1;
    totalLen = (activePts[nWrap] && activePts[nWrap].dist) ? activePts[nWrap].dist : (track.totalLength || 5000);
    roadHW = track.roadHalfWidth || 7.4;
    curvToReal = CURV_UNIT_K / clampN(totalLen / Math.max(1, nWrap), 1.5, 12.0);
    var sdB = stageDef || track.stageDef || null;
    activeStageId = (sdB && sdB.id) ? sdB.id : ((track && track.id) ? track.id : null);
    barrierData = (sdB && sdB._circuitBarrierOff && sdB._circuitBarrierOff.left && sdB._circuitBarrierOff.right) ? sdB._circuitBarrierOff : null;

    var playerSpec = (ctx.physics && ctx.physics.spec)
      ? ctx.physics.spec
      : (window.CMR.CarSpecs ? window.CMR.CarSpecs.getSelected() : null);
    var baseDef = (window.CMR.Config && (window.CMR.Config.BASE_CAR_SPEC || window.CMR.Config.DEFAULT_CAR_SPEC)) || {};
    var baseTopMs = estimatePlayerTopSpeedMs(playerSpec);
    var pool = pickCircuitOpponents(playerSpec);
    if (!pool.length) return;

    var wNow = (window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrentId)
      ? window.CMR.WeatherSystem.getCurrentId() : "day";
    resolveLightMode(wNow);

    aiGroup = new THREE.Group();
    aiGroup.name = "CircuitAIRacers";
    ctx.scene.add(aiGroup);

    var creator = (window.CMR.CarsHD && window.CMR.CarsHD.create)
      ? window.CMR.CarsHD.create
      : (window.CMR.CarBuilder && window.CMR.CarBuilder.create ? window.CMR.CarBuilder.create : null);
    if (!creator) return;

    for (var i = 0; i < AI_COUNT; i++) {
      var rawSpec = pool[i % pool.length];
      var mergedSpec = Object.assign({}, baseDef, rawSpec);
      var vis = creator(mergedSpec, { isAi: true });
      if (!vis || !vis.root) continue;
      aiGroup.add(vis.root);

      // Grilla P1..P10 (jugador larga en P11 = slot 10)
      var backDist = 10.0 + i * 8.0;
      var startDist = -backDist;
      var info = sampleNode(activePts, startDist, _vPos, _vTan, _vRight);
      var lat = ((i % 2 === 0) ? -1 : 1) * (info.halfWidth * 0.38);
      var skill = 1.02 - (i * 0.018); // P1 ~1.02, P10 ~0.858
      var rw = mergedSpec.wheelRadius || 0.34;
      var wx = _vPos.x + _vRight.x * lat;
      var wz = _vPos.z + _vRight.z * lat;
      var wy = _vPos.y + 0.05;
      var yaw0 = Math.atan2(_vTan.x, _vTan.z);
      var pitch0 = -Math.asin(Math.max(-0.26, Math.min(0.26, _vTan.y || 0)));

      var r = {
        idx: i,
        id: mergedSpec.id,
        name: mergedSpec.name || ("AI #" + (i + 1)),
        vis: vis,
        rw: rw,
        dist: startDist,
        lat: lat,
        targetLat: lat,
        lanePref: ((i % 2 === 0) ? -1 : 1) * (0.14 + (i % 3) * 0.14),
        speed: 0,
        topSpeed: baseTopMs * skill,
        speedCap: baseTopMs * skill,
        realTopMs: realTopSpeedMs(mergedSpec),
        baseAccel: (10.8 + Math.max(0, baseTopMs - 52) * 0.20) * (0.94 + skill * 0.09),
        baseGrip: (18.0 + Math.max(0, baseTopMs - 52) * 0.26) * (0.92 + skill * 0.09),
        accel: 10.8,
        grip: 18.0,
        brakeDecel: 28.0,
        brakeLook: 1.0,
        paceJitter: (Math.random() - 0.5) * 0.14,
        apexBias: 0.30 + Math.random() * 0.34,
        mass: (typeof mergedSpec.mass === "number" && mergedSpec.mass > 400) ? mergedSpec.mass : CAR_MASS_REF,
        latVel: 0,
        spinVel: 0,
        spinAngle: 0,
        offTrackTimer: 0,
        recoverTimer: 0,
        dustTick: 0,
        skill: skill,
        // v5.121 — Largada escalonada: cada fila reacciona un poco después que la de adelante.
        launchDelay: 0.08 + i * 0.085 + ((i * 7) % 5) * 0.02,
        launchTimer: 0,
        startDist: startDist,
        gridLat: lat,
        latCmdVel: 0,
        curvS: 0,
        accS: 0,
        finishTime: null,
        shadowOn: null,
        x: wx, y: wy, z: wz,
        pitch: pitch0, yaw: yaw0, roll: 0, bodyPitch: 0,
        steer: 0, wheelRot: 0,
        braking: false,
        overtakeTimer: 0
      };
      if (vis.updateAi) {
        vis.updateAi(r.x, r.y, r.z, r.pitch, r.yaw, 0, 0, 0, 0, isNightMode, isDimMode, false);
      } else {
        vis.root.position.set(r.x, r.y, r.z);
        vis.root.rotation.y = r.yaw;
      }
      racers.push(r);
    }

    if (window.CMR.DamageAdvanced && window.CMR.DamageAdvanced.resetAi) {
      window.CMR.DamageAdvanced.resetAi();
    }
    applyDifficulty();
    impactFxCooldown = 0;
    playerHasCrossedStart = false;
    var pEl = ensurePosHud();
    if (pEl) pEl.style.display = "block";
    setPosText(AI_COUNT + 1);
    hudTick = 0;
    if (window.CMR.LiteMode && window.CMR.LiteMode.refresh) {
      window.CMR.LiteMode.refresh();
    }
  }

  function update(payload) {
    if (window.CMR.TVReplay && window.CMR.TVReplay.isPlaying && window.CMR.TVReplay.isPlaying()) return;
    if (window.CMR.SplitScreen && window.CMR.SplitScreen.isActive && window.CMR.SplitScreen.isActive()) return;
    if (!racers.length || !activePts || !payload || !payload.physics) return;
    var dt = (typeof payload.simDt === "number" && isFinite(payload.simDt))
      ? Math.min(0.05, Math.max(0.0, payload.simDt))
      : Math.min(0.05, payload.dt || 0.016);
    var phys = payload.physics;
    var ctx = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
    var isHold = !!(ctx && ctx.isStartHold && ctx.isStartHold());
    if (dt <= 0 && !isHold) return;

    var tInfo = payload.trackInfo || (activeTrack && activeTrack.query ? activeTrack.query(phys.pos.x, phys.pos.z) : null);
    var playerTotalDist = isHold ? -(10.0 + AI_COUNT * 8.0) : computePlayerTotalDist(phys, tInfo);
    if (!isFinite(playerTotalDist)) playerTotalDist = -(10.0 + AI_COUNT * 8.0);
    var playerLat = (tInfo && isFinite(tInfo.signedLat)) ? tInfo.signedLat : 0;
    var playerSpd = phys.speedMs || 0;
    var pSin = Math.sin(phys.heading || 0), pCos = Math.cos(phys.heading || 0);
    var pFrontX = phys.pos.x + pSin * 1.15, pFrontZ = phys.pos.z + pCos * 1.15;
    var pRearX  = phys.pos.x - pSin * 1.15, pRearZ  = phys.pos.z - pCos * 1.15;
    var playerMass = (phys.spec && typeof phys.spec.mass === "number" && phys.spec.mass > 400) ? phys.spec.mass : CAR_MASS_REF;
    var diff = activeDiff || (activeDiff = readDifficulty());
    if (impactFxCooldown > 0) impactFxCooldown = Math.max(0, impactFxCooldown - dt);
    var finishDistNow = getTotalLaps() * totalLen;
    var stageTimeNow = getStageTimeNow();
    shadowTick -= dt;
    if (shadowTick <= 0) { shadowTick = 0.25; updateShadowLod(phys); }

    for (var i = 0; i < racers.length; i++) {
      var r = racers[i];
      if (isHold) {
        r.launchTimer = 0;
        r.speed = 0;
        r.braking = false;
        r.bodyPitch = 0;
        r.latVel = 0; r.spinVel = 0; r.spinAngle = 0; r.recoverTimer = 0; r.offTrackTimer = 0;
        r.latCmdVel = 0; r.accS = 0; r.finishTime = null;
        if (r.vis && r.vis.updateAi) {
          r.vis.updateAi(r.x, r.y, r.z, r.pitch, r.yaw, r.roll, 0, 0, r.wheelRot, isNightMode, isDimMode, false);
        }
        continue;
      }
      if (r.launchTimer < r.launchDelay) {
        r.launchTimer += dt;
        continue;
      }

      var cur = sampleNode(activePts, r.dist, _vPos, _vTan, _vRight);
      // maxLat: límite que la IA elige para correr. runoffLat: límite físico de la escapatoria.
      var maxLat = Math.max(1.8, cur.halfWidth - 1.45);
      var runoffPos = runoffLimit(cur.d, cur.halfWidth, 1);    // límite físico hacia +right
      var runoffNeg = runoffLimit(cur.d, cur.halfWidth, -1);   // límite físico hacia -right
      var freeBody = (r.recoverTimer > 0 || Math.abs(r.latVel) > LAT_FREE);
      var offTrack = (Math.abs(r.lat) > maxLat + 0.05);
      var onGrass = (Math.abs(r.lat) > cur.halfWidth + 0.4);

      // 1. v5.121 — Curvatura anticipada con frenada por distancia real: para cada punto de la pista
      //    por delante calcula la velocidad de paso y cuánto puede ir AHORA para llegar frenando a tiempo.
      //    Así no frena de más en curvas suaves ni lejanas y entra al ápice con naturalidad.
      var bl = r.brakeLook;
      var startPhase = (r.dist < START_PHASE_DIST);
      var brakeEff = r.brakeDecel * BRAKE_PLAN_K;
      var c1s = 0, c1 = 0, cornerSpd = r.topSpeed;
      var targetSpd = r.topSpeed;
      for (var li = 0; li < LOOK_DISTS.length; li++) {
        var ld = LOOK_DISTS[li] * (li === 0 ? 1 : bl);
        var cS = sampleNode(activePts, r.dist + ld, _vAhead, _vTmpTan, _vTmpRight, _sampleLook).curvature;
        var cA = Math.abs(cS);
        if (li === 1) { c1s = cS; c1 = cA; }
        // Curvatura real (1/m). Antes se usaba un radio ~5 veces más cerrado que el real y los rivales
        // frenaban de más hasta en curvas suaves. Las curvas muy abiertas se toman a fondo.
        var kappa = cA * curvToReal;
        if (kappa <= CURV_DEADZONE) continue;
        var vCorner = Math.max(16.0, Math.sqrt((r.grip * CORNER_GRIP_K) / kappa));
        if (vCorner < cornerSpd) cornerSpd = vCorner;
        var vAllowed = Math.sqrt(vCorner * vCorner + 2 * brakeEff * Math.max(0, ld - 5.0));
        if (vAllowed < targetSpd) targetSpd = vAllowed;
      }

      // 2. Rubber-banding progresivo (rampas suaves sin escalones bruscos); nunca supera el tope de la dificultad.
      if (r.dist > 50) {
        var gap = r.dist - playerTotalDist;
        if (gap > 110) {
          var tdR = clampN((gap - 110) / 130, 0, 1);
          tdR = tdR * tdR * (3 - 2 * tdR);
          targetSpd *= 1.0 + (diff.rubberDown - 1.0) * tdR;
        } else if (gap < -90) {
          var tuR = clampN((-90 - gap) / 130, 0, 1);
          tuR = tuR * tuR * (3 - 2 * tuR);
          targetSpd *= 1.0 + (diff.rubberUp - 1.0) * tuR;
        }
      }
      targetSpd = Math.min(targetSpd, r.speedCap);
      // Ya cruzó la bandera a cuadros: vuelta de enfriamiento.
      if (r.finishTime !== null) targetSpd = Math.min(targetSpd, Math.max(20.0, r.topSpeed * 0.55));

      // 2b. Fuera del asfalto o recuperándose de un golpe: pasto/leca frenan al auto.
      if (onGrass) targetSpd = Math.min(targetSpd, Math.max(9.0, r.topSpeed * 0.42));
      else if (offTrack) targetSpd = Math.min(targetSpd, Math.max(12.0, r.topSpeed * 0.70));
      if (Math.abs(r.spinAngle) > 0.35) targetSpd = Math.min(targetSpd, Math.max(7.0, r.speed * 0.985));

      // 3. v5.121 — Adelantamiento limpio: mira 32–40 m adelante (según velocidad), elige un carril
      //    solo si está libre de rivales y del jugador, y sostiene la maniobra sin volantazos.
      r.overtakeTimer = Math.max(0, r.overtakeTimer - dt);
      var lookDist = clampN(32.0 + (r.speed - 30.0) * 0.20, 32.0, 40.0);
      var desiredLat = r.targetLat;
      // Auto más cercano por delante en la misma línea (rival o jugador)
      var aheadD = 1e9, aheadLat = 0, aheadSpd = 0;
      for (var j = 0; j < racers.length; j++) {
        if (i === j) continue;
        var o = racers[j];
        var dLon = o.dist - r.dist;
        // Si el de adelante va mucho más lento, la evaluación se adelanta según la velocidad de cierre.
        if (dLon > 0.5 && dLon < lookDist + Math.max(0, r.speed - o.speed) * 1.7 && dLon < aheadD && Math.abs(o.lat - r.lat) < 2.55) {
          aheadD = dLon; aheadLat = o.lat; aheadSpd = o.speed;
        }
      }
      var dLonP0 = playerTotalDist - r.dist;
      if (dLonP0 > 0.5 && dLonP0 < lookDist + Math.max(0, r.speed - playerSpd) * 1.7 && dLonP0 < aheadD && Math.abs(playerLat - r.lat) < 2.75) {
        aheadD = dLonP0; aheadLat = playerLat; aheadSpd = playerSpd;
      }
      if (r.overtakeTimer <= 0) {
        // Línea de carrera propia
        var lineLat = r.lanePref * maxLat;
        if (startPhase) lineLat = clampN(r.gridLat, -maxLat, maxLat);   // largada: cada uno en su cajón
        // Trazada: en curvas pronunciadas se cierra hacia el interior (apex), cada rival a su manera.
        // curvature > 0 = la pista dobla hacia +right, así que el interior es lat positivo.
        if (c1 > 0.04) {
          var apexK = clampN((c1 - 0.04) / 0.10, 0, 1) * r.apexBias * (startPhase ? 0.30 : 1);
          var insideLat = (c1s > 0 ? 1 : -1) * maxLat * 0.86;
          lineLat += (insideLat - lineLat) * apexK;
        }
        lineLat = clampN(lineLat, -maxLat, maxLat);

        var wantsPass = (aheadD < 1e8 && !startPhase && r.speed > aheadSpd - 1.5 && targetSpd > aheadSpd + 1.0);
        if (wantsPass) {
          var candA = aheadLat - PASS_OFFSET, candB = aheadLat + PASS_OFFSET;
          var okA = (Math.abs(candA) <= maxLat) && laneIsFree(i, r, candA, lookDist, playerTotalDist, playerLat);
          var okB = (Math.abs(candB) <= maxLat) && laneIsFree(i, r, candB, lookDist, playerTotalDist, playerLat);
          var pick = null;
          if (okA && okB) {
            // Prefiere el interior de la próxima curva; si es recta, el lado que exige menos movimiento.
            if (c1 > 0.03) pick = ((c1s > 0) === (candB > candA)) ? candB : candA;
            else pick = (Math.abs(candA - r.lat) <= Math.abs(candB - r.lat)) ? candA : candB;
          } else if (okA) pick = candA;
          else if (okB) pick = candB;
          if (pick !== null) {
            desiredLat = pick;
            r.overtakeTimer = 1.25;            // sostiene el carril elegido mientras completa la maniobra
          } else {
            desiredLat = r.targetLat;          // sin hueco: se queda detrás y espera
            r.overtakeTimer = 0.30;
          }
        } else if (laneIsFree(i, r, lineLat, 9.0, playerTotalDist, playerLat)) {
          desiredLat = lineLat;                // vuelve a su trazada solo si no encierra a nadie
        } else {
          desiredLat = r.targetLat;
        }
        r.targetLat = clampN(desiredLat, -maxLat, maxLat);
      }

      // Seguimiento progresivo: iguala de a poco la velocidad del auto de adelante según el hueco real
      // (sin recortes bruscos), mientras busca espacio para pasar.
      if (aheadD < 1e8) {
        var safeGap = (startPhase ? 9.5 : 6.8) + r.speed * 0.035;
        var followSpd = aheadSpd + (aheadD - safeGap) * FOLLOW_GAIN;
        if (followSpd < targetSpd) targetSpd = Math.max(5.0, followSpd);
      }

      // 4. Aceleración / frenada y desplazamiento lateral
      var dv = targetSpd - r.speed;
      var spdBefore = r.speed;
      if (dv >= 0) {
        var launchK = startPhase ? (1.0 - r.idx * 0.012) : 1.0;
        r.speed = Math.min(targetSpd, r.speed + r.accel * launchK * dt * (1.0 - 0.34 * (r.speed / Math.max(1, r.topSpeed))));
      } else {
        // Frenada progresiva desde 0 (sin escalón brusco de 5 m/s² que genere tirones al igualar velocidad)
        var brakeNow = Math.min(r.brakeDecel, (-dv) * 3.8 + Math.min(4.0, (-dv) * 1.4));
        r.speed = Math.max(targetSpd, r.speed - brakeNow * dt);
      }
      // Luces de freno con histéresis (no parpadean cuadro a cuadro)
      if (dv < -2.2) r.braking = true;
      else if (dv > -0.6) r.braking = false;
      // Arrastre extra de la superficie mientras pisa pasto/leca o va cruzado.
      if (onGrass) r.speed = Math.max(0, r.speed - 9.0 * dt);
      else if (offTrack) r.speed = Math.max(0, r.speed - 3.0 * dt);
      if (Math.abs(r.spinAngle) > 0.25) r.speed = Math.max(0, r.speed - Math.min(1.4, Math.abs(r.spinAngle)) * 7.5 * dt);
      r.dist += r.speed * dt * Math.max(0.25, Math.cos(clampN(r.spinAngle, -1.3, 1.3)));
      // v5.121 — Tiempo total real al cruzar la bandera a cuadros (se anula si un Flashback lo devuelve atrás).
      if (r.finishTime === null) {
        if (r.dist >= finishDistNow && stageTimeNow > 0) {
          r.finishTime = Math.max(0.01, stageTimeNow - (r.dist - finishDistNow) / Math.max(5.0, r.speed));
        }
      } else if (r.dist < finishDistNow - 0.5) {
        r.finishTime = null;
      }

      // Timers de fuera de pista y de recuperación
      if (offTrack) r.offTrackTimer += dt; else r.offTrackTimer = 0;
      if (r.recoverTimer > 0) r.recoverTimer = Math.max(0, r.recoverTimer - dt);

      // Lateral: dirección voluntaria de la IA + inercia del golpe (latVel)
      var steerAuth = (r.recoverTimer > 0) ? clampN(1 - r.recoverTimer / 1.2, 0.12, 1) : 1;
      if (offTrack && r.recoverTimer <= 0) steerAuth = 0.55;   // vuelve al asfalto suave, sin teletransportarse
      // v5.121 — Transición lateral amortiguada: velocidad lateral objetivo proporcional a la distancia
      // al carril, con tope de velocidad lateral y de aceleración lateral (cero volantazos).
      var latDiff = r.targetLat - r.lat;
      var maxLatSpd = clampN(1.9 + r.speed * 0.028, 1.9, 3.6);
      var wantLatV = clampN(latDiff * 1.9, -maxLatSpd, maxLatSpd);
      var latAcc = LAT_CMD_ACCEL * dt;
      r.latCmdVel += clampN(wantLatV - r.latCmdVel, -latAcc, latAcc);
      var latStep = r.latCmdVel * dt * steerAuth;
      var latDamp = onGrass ? 2.2 : ((r.recoverTimer > 0) ? 1.5 : 4.2);
      r.latVel *= Math.max(0, 1 - dt * latDamp);
      if (Math.abs(r.latVel) < 0.02) r.latVel = 0;
      var useRunoff = (freeBody || offTrack);
      var limPos = useRunoff ? Math.max(maxLat, runoffPos) : maxLat;
      var limNeg = useRunoff ? Math.max(maxLat, runoffNeg) : maxLat;
      var newLat = r.lat + latStep + r.latVel * dt;
      // Contra la barrera: rebota apenas y pierde velocidad (roce con el muro)
      if (newLat > limPos) { newLat = limPos; if (r.latVel > 0) { r.speed *= (1 - Math.min(0.25, r.latVel * 0.03)); r.latVel *= -0.25; } }
      else if (newLat < -limNeg) { newLat = -limNeg; if (r.latVel < 0) { r.speed *= (1 - Math.min(0.25, -r.latVel * 0.03)); r.latVel *= -0.25; } }
      r.lat = newLat;

      // Trompo: spinVel hace girar el auto; al terminar la recuperación corrige el ángulo de a poco.
      r.spinAngle = clampN(r.spinAngle + r.spinVel * dt, -MAX_SPIN_ANGLE, MAX_SPIN_ANGLE);
      r.spinVel *= Math.max(0, 1 - dt * (onGrass ? 1.6 : 2.4));
      if (r.recoverTimer <= 0.6) {
        r.spinAngle *= Math.max(0, 1 - dt * (r.recoverTimer <= 0 ? 3.2 : 1.4));
        if (Math.abs(r.spinAngle) < 0.004) r.spinAngle = 0;
      }

      // Polvo de pasto/leca y humo de neumáticos (solo si ParticlesHD está disponible)
      if (r.speed > 3.5 && (onGrass || Math.abs(r.spinAngle) > 0.3 || Math.abs(r.latVel) > 2.2)) {
        r.dustTick -= dt;
        if (r.dustTick <= 0) {
          r.dustTick = onGrass ? 0.05 : 0.08;
          spawnDust(r, onGrass, onGrass ? 2 : 1);
        }
      }

      var latRate = (latStep / Math.max(0.001, dt));
      // Curvatura filtrada exponencialmente (independiente del framerate)
      r.curvS += (cur.curvature - r.curvS) * (1 - Math.exp(-5.0 * dt));
      var targetSteer = Math.max(-0.42, Math.min(0.42, -latRate * 0.060 + r.curvS * 1.1 + clampN(r.spinAngle * 0.9, -0.42, 0.42)));
      r.steer += (targetSteer - r.steer) * (1 - Math.exp(-7.0 * dt));

      // 5. Posición 3D inicial
      cur = sampleNode(activePts, r.dist, _vPos, _vTan, _vRight);
      r.x = _vPos.x + _vRight.x * r.lat;
      r.z = _vPos.z + _vRight.z * r.lat;
      r.y = _vPos.y + 0.05;
      r.pitch = -Math.asin(Math.max(-0.26, Math.min(0.26, _vTan.y || 0)));
      var slipYaw = clampN(Math.atan2(latRate, Math.max(10.0, r.speed)), -0.14, 0.14);
      var targetYaw = Math.atan2(_vTan.x, _vTan.z) - slipYaw + r.spinAngle;
      var dy = targetYaw - r.yaw;
      while (dy > Math.PI) dy -= Math.PI * 2;
      while (dy < -Math.PI) dy += Math.PI * 2;
      // Con trompo activo la guiñada responde rápido; en manejo normal va filtrada exponencialmente.
      var yawK = (Math.abs(r.spinAngle) > 0.02 || r.recoverTimer > 0) ? 10.0 : 8.0;
      r.yaw += dy * (1 - Math.exp(-yawK * dt));
      var targetRoll = Math.max(-0.09, Math.min(0.09, r.curvS * r.speed * 0.0035 + r.latVel * 0.012 - latRate * 0.004));
      r.roll += (targetRoll - r.roll) * (1 - Math.exp(-5.0 * dt));
      // Cabeceo según la aceleración longitudinal real filtrada (frenar hunde la trompa, acelerar la levanta)
      var accNow = (r.speed - spdBefore) / Math.max(0.001, dt);
      r.accS += (accNow - r.accS) * (1 - Math.exp(-4.0 * dt));
      var targetBodyPitch = clampN(-r.accS * 0.0016, -0.016, 0.028);
      r.bodyPitch += (targetBodyPitch - r.bodyPitch) * (1 - Math.exp(-5.0 * dt));
      r.wheelRot += (r.speed / Math.max(0.25, r.rw)) * dt;

      // 6. Colisión de 2 esferas (trompa + cola) contra el jugador — broad-phase evita crear arrays lejos del jugador
      var hitAny = false;
      if (Math.abs(r.x - phys.pos.x) < 6.5 && Math.abs(r.z - phys.pos.z) < 6.5) {
      var rSin = Math.sin(r.yaw), rCos = Math.cos(r.yaw);
      _rSph[0][0] = r.x + rSin * 1.15; _rSph[0][1] = r.z + rCos * 1.15;
      _rSph[1][0] = r.x - rSin * 1.15; _rSph[1][1] = r.z - rCos * 1.15;
      _pSph[0][0] = pFrontX; _pSph[0][1] = pFrontZ;
      _pSph[1][0] = pRearX;  _pSph[1][1] = pRearZ;
      var rSph = _rSph;
      var pSph = _pSph;
      var minSep = 1.88;
      var minSep2 = minSep * minSep;
      for (var si = 0; si < 2; si++) {
        for (var pi = 0; pi < 2; pi++) {
          var cdx = pSph[pi][0] - rSph[si][0];
          var cdz = pSph[pi][1] - rSph[si][1];
          var cd2 = cdx * cdx + cdz * cdz;
          if (cd2 > 0.00001 && cd2 < minSep2) {
            var cd = Math.sqrt(cd2);
            var pen = minSep - cd;
            var nx = cdx / cd, nz = cdz / cd;
            // Empujar jugador (55%)
            phys.pos.x += nx * pen * 0.55;
            phys.pos.z += nz * pen * 0.55;
            pFrontX += nx * pen * 0.55; pFrontZ += nz * pen * 0.55;
            pRearX  += nx * pen * 0.55; pRearZ  += nz * pen * 0.55;
            // Empujar IA (45%) en coordenadas de spline
            var aiPushX = -nx * pen * 0.45, aiPushZ = -nz * pen * 0.45;
            var pushFwd = aiPushX * _vTan.x + aiPushZ * _vTan.z;
            var pushLat = aiPushX * _vRight.x + aiPushZ * _vRight.z;
            r.dist += pushFwd;
            r.lat = Math.max(-Math.max(maxLat, runoffNeg), Math.min(Math.max(maxLat, runoffPos), r.lat + pushLat));
            r.x += aiPushX; r.z += aiPushZ;
            rSph[0][0] += aiPushX; rSph[0][1] += aiPushZ;
            rSph[1][0] += aiPushX; rSph[1][1] += aiPushZ;
            // Intercambio de velocidad normal
            if (phys.vel) {
              var aiVx = rSin * r.speed, aiVz = rCos * r.speed;
              var relN = (phys.vel.x - aiVx) * nx + (phys.vel.z - aiVz) * nz;
              if (relN < 0) {
                phys.vel.x -= nx * relN * 0.72;
                phys.vel.z -= nz * relN * 0.72;
                var aiImpN = relN * 0.55;
                var aiNewVx = aiVx + nx * aiImpN, aiNewVz = aiVz + nz * aiImpN;
                r.speed = Math.max(2.0, aiNewVx * _vTan.x + aiNewVz * _vTan.z);
                // v5.119 — El impulso normal se vuelve inercia lateral y trompo (si=0 trompa, si=1 cola).
                applyImpact(r, -nx, -nz, -relN, si === 0, playerMass);
                emitPlayerImpact((pSph[pi][0] + rSph[si][0]) * 0.5, phys.pos.y, (pSph[pi][1] + rSph[si][1]) * 0.5, nx, nz, -relN);
              }
            }
            if (pushFwd < -0.02) r.speed = Math.min(r.speed, Math.max(4.0, playerSpd * 0.90));
            hitAny = true;
          }
        }
      }
      } // fin broad-phase P1 vs IA
      if (hitAny) {
        cur = sampleNode(activePts, r.dist, _vPos, _vTan, _vRight);
        r.x = _vPos.x + _vRight.x * r.lat;
        r.z = _vPos.z + _vRight.z * r.lat;
        r.y = _vPos.y + 0.05;
      }
    }

    // 7. Separación par-a-par IA vs IA (evita que los rivales se fusionen entre sí!)
    if (!isHold) {
      for (var a = 0; a < racers.length; a++) {
        var ra = racers[a];
        for (var b = a + 1; b < racers.length; b++) {
          var rb = racers[b];
          var dD = rb.dist - ra.dist;
          var dL = rb.lat - ra.lat;
          if (Math.abs(dD) < 4.55 && Math.abs(dL) < 2.05) {
            if (Math.abs(dL) >= 0.45) {
              var pushL = (2.05 - Math.abs(dL)) * 0.5;
              var sgnL = (dL >= 0) ? 1 : -1;
              ra.lat -= sgnL * pushL;
              rb.lat += sgnL * pushL;
              // v5.119 — Toque lateral IA vs IA: velocidad relativa -> inercia lateral repartida por masa
              var relLat = (ra.latVel - rb.latVel) * sgnL + Math.abs(ra.speed - rb.speed) * 0.12;
              if (relLat > 0.6) {
                var mSum = ra.mass + rb.mass;
                var kA = rb.mass / mSum, kB = ra.mass / mSum;
                ra.latVel = clampN(ra.latVel - sgnL * relLat * 0.9 * kA, -MAX_LAT_VEL, MAX_LAT_VEL);
                rb.latVel = clampN(rb.latVel + sgnL * relLat * 0.9 * kB, -MAX_LAT_VEL, MAX_LAT_VEL);
                var armAB = (dD >= 0) ? 1 : -1;   // b adelante: a recibe el toque en la trompa, b en la cola
                ra.spinVel = clampN(ra.spinVel + sgnL * armAB * relLat * 0.07 * kA, -MAX_SPIN_VEL, MAX_SPIN_VEL);
                rb.spinVel = clampN(rb.spinVel + sgnL * armAB * relLat * 0.07 * kB, -MAX_SPIN_VEL, MAX_SPIN_VEL);
                var recT = 0.35 + clampN(relLat / 6.0, 0, 1) * 1.1;
                ra.recoverTimer = Math.max(ra.recoverTimer, recT);
                rb.recoverTimer = Math.max(rb.recoverTimer, recT);
              }
            } else {
              var pushD = (4.55 - Math.abs(dD)) * 0.5;
              var sgnD = (dD >= 0) ? 1 : -1;
              ra.dist -= sgnD * pushD;
              rb.dist += sgnD * pushD;
              var avgS = (ra.speed + rb.speed) * 0.5;
              // v5.119 — Topetazo: si la diferencia de velocidad es grande, el de adelante pierde la cola.
              var closeAB = (sgnD > 0) ? (ra.speed - rb.speed) : (rb.speed - ra.speed);
              if (closeAB > 2.5) {
                var front = (sgnD > 0) ? rb : ra;
                var offC = (dL >= 0 ? 1 : -1) * (sgnD > 0 ? 1 : -1);
                front.spinVel = clampN(front.spinVel - offC * closeAB * 0.06, -MAX_SPIN_VEL, MAX_SPIN_VEL);
                front.latVel = clampN(front.latVel + offC * closeAB * 0.22, -MAX_LAT_VEL, MAX_LAT_VEL);
                front.recoverTimer = Math.max(front.recoverTimer, 0.4 + clampN(closeAB / 10.0, 0, 1) * 1.2);
              }
              if (sgnD > 0) { ra.speed = Math.min(ra.speed, avgS * 0.94); rb.speed = Math.max(rb.speed, avgS); }
              else { rb.speed = Math.min(rb.speed, avgS * 0.94); ra.speed = Math.max(ra.speed, avgS); }
            }
          }
        }
        if (ra.vis && ra.vis.updateAi) {
          var cFinal = sampleNode(activePts, ra.dist, _vPos, _vTan, _vRight);
          // Límite físico (escapatoria / barrera); la IA vuelve sola a su carril dentro de maxLat
          var mLatBase = Math.max(1.8, cFinal.halfWidth - 1.45);
          var mLatPos = Math.max(mLatBase, runoffLimit(cFinal.d, cFinal.halfWidth, 1));
          var mLatNeg = Math.max(mLatBase, runoffLimit(cFinal.d, cFinal.halfWidth, -1));
          ra.lat = Math.max(-mLatNeg, Math.min(mLatPos, ra.lat));
          ra.x = _vPos.x + _vRight.x * ra.lat;
          ra.z = _vPos.z + _vRight.z * ra.lat;
          ra.y = _vPos.y + 0.05;
          ra.vis.updateAi(ra.x, ra.y, ra.z, ra.pitch, ra.yaw, ra.roll, ra.bodyPitch, ra.steer, ra.wheelRot, isNightMode, isDimMode, ra.braking);
        }
      }
    }

    // 8. Actualizar insignia POS X/11
    if (isHold) {
      if (lastPlayerPos !== racers.length + 1) setPosText(racers.length + 1);
    } else {
      hudTick = (hudTick + 1) & 3;
      if (hudTick === 0) {
        var ahead = 0;
        for (var k = 0; k < racers.length; k++) {
          if (racers[k].dist > playerTotalDist) ahead++;
        }
        var newPos = ahead + 1;
        if (newPos !== lastPlayerPos) setPosText(newPos);
      }
    }
  }

  function syncRacerVisual(r) {
    if (!r || !r.vis) return;
    if (r.vis.updateAi) {
      r.vis.updateAi(r.x, r.y, r.z, r.pitch, r.yaw, r.roll, r.bodyPitch, r.steer, r.wheelRot, isNightMode, isDimMode, r.braking);
    } else if (r.vis.root) {
      r.vis.root.position.set(r.x, r.y, r.z);
      r.vis.root.rotation.y = r.yaw;
    }
  }

  function sanitizeAfterFlashback(phys, trackInfo) {
    if (!racers.length || !activePts || !phys) return;
    var playerTotalDist = computePlayerTotalDist(phys, trackInfo);
    if (!isFinite(playerTotalDist)) playerTotalDist = -(10.0 + AI_COUNT * 8.0);
    var playerLat = (trackInfo && isFinite(trackInfo.signedLat)) ? trackInfo.signedLat : 0;
    var ahead = 0;

    for (var i = 0; i < racers.length; i++) {
      var r = racers[i];
      var cur = sampleNode(activePts, r.dist, _vPos, _vTan, _vRight);
      var maxLat = Math.max(1.8, cur.halfWidth - 1.45);

      // 1. Anti-trompo: limpiar spinVel y alinear si venía cruzado
      r.spinVel = 0;
      if (Math.abs(r.spinAngle) > 0.001) {
        if (Math.abs(r.spinAngle) > 0.15) {
          r.yaw = Math.atan2(_vTan.x, _vTan.z);
        } else {
          r.yaw -= r.spinAngle;
        }
        r.spinAngle = 0;
      }
      r.latVel *= 0.15;
      if (Math.abs(r.latVel) < 0.05) r.latVel = 0;
      r.latCmdVel = 0;
      r.recoverTimer = Math.min(r.recoverTimer, 0.20);

      // 2. Anti-solapamiento con el jugador
      r.x = _vPos.x + _vRight.x * r.lat;
      r.z = _vPos.z + _vRight.z * r.lat;
      r.y = _vPos.y + 0.05;
      var dxP = r.x - phys.pos.x;
      var dzP = r.z - phys.pos.z;
      var distP = Math.hypot(dxP, dzP);
      if (distP < 5.4 || (Math.abs(r.dist - playerTotalDist) < 5.2 && Math.abs(r.lat - playerLat) < 2.5)) {
        var dirL = (r.lat >= playerLat) ? 1 : -1;
        var candLat = playerLat + dirL * 2.85;
        if (Math.abs(candLat) > maxLat) {
          candLat = playerLat - dirL * 2.85;
        }
        r.lat = Math.max(-maxLat, Math.min(maxLat, candLat));
        r.x = _vPos.x + _vRight.x * r.lat;
        r.z = _vPos.z + _vRight.z * r.lat;
        distP = Math.hypot(r.x - phys.pos.x, r.z - phys.pos.z);

        if (distP < 4.9) {
          var behind = (r.dist <= playerTotalDist + 0.4);
          r.dist = behind ? (playerTotalDist - 5.8) : (playerTotalDist + 5.8);
          r.latVel = 0;
          if (behind) {
            r.speed = Math.min(r.speed, Math.max(4.0, (phys.speedMs || 0) * 0.92));
          }
          cur = sampleNode(activePts, r.dist, _vPos, _vTan, _vRight);
          r.x = _vPos.x + _vRight.x * r.lat;
          r.z = _vPos.z + _vRight.z * r.lat;
          r.y = _vPos.y + 0.05;
          r.pitch = -Math.asin(Math.max(-0.26, Math.min(0.26, _vTan.y || 0)));
          r.yaw = Math.atan2(_vTan.x, _vTan.z);
        }
      }

      syncRacerVisual(r);
      if (r.dist > playerTotalDist) ahead++;
    }
    setPosText(ahead + 1);
  }

  function shortAng(a, b) {
    var d = b - a;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  function captureReplayFrame() {
    if (!racers.length) return null;
    var arr = new Float32Array(racers.length * 10);
    for (var i = 0; i < racers.length; i++) {
      var r = racers[i], o = i * 10;
      arr[o]     = r.x;
      arr[o + 1] = r.y;
      arr[o + 2] = r.z;
      arr[o + 3] = r.pitch || 0;
      arr[o + 4] = r.yaw || 0;
      arr[o + 5] = r.roll || 0;
      arr[o + 6] = r.bodyPitch || 0;
      arr[o + 7] = r.steer || 0;
      arr[o + 8] = r.wheelRot || 0;
      arr[o + 9] = r.braking ? 1 : 0;
    }
    return arr;
  }

  function applyReplayFrame(arrA, arrB, k, physRef) {
    if (aiGroup) aiGroup.visible = true;
    if (!racers.length || !arrA) return;
    var canLerp = !!(arrB && arrB.length === arrA.length && k > 0);
    var cnt = Math.min(racers.length, (arrA.length / 10) | 0);
    for (var i = 0; i < cnt; i++) {
      var r = racers[i], o = i * 10;
      if (!r || !r.vis) continue;
      var x, y, z, pitch, yaw, roll, bodyPitch, steer, wheelRot, brk;
      if (canLerp) {
        x = arrA[o] + (arrB[o] - arrA[o]) * k;
        y = arrA[o + 1] + (arrB[o + 1] - arrA[o + 1]) * k;
        z = arrA[o + 2] + (arrB[o + 2] - arrA[o + 2]) * k;
        pitch = arrA[o + 3] + shortAng(arrA[o + 3], arrB[o + 3]) * k;
        yaw   = arrA[o + 4] + shortAng(arrA[o + 4], arrB[o + 4]) * k;
        roll  = arrA[o + 5] + shortAng(arrA[o + 5], arrB[o + 5]) * k;
        bodyPitch = arrA[o + 6] + (arrB[o + 6] - arrA[o + 6]) * k;
        steer     = arrA[o + 7] + (arrB[o + 7] - arrA[o + 7]) * k;
        wheelRot  = arrA[o + 8] + (arrB[o + 8] - arrA[o + 8]) * k;
        brk = (arrA[o + 9] > 0.5) || (arrB[o + 9] > 0.5);
      } else {
        x = arrA[o]; y = arrA[o + 1]; z = arrA[o + 2];
        pitch = arrA[o + 3]; yaw = arrA[o + 4]; roll = arrA[o + 5];
        bodyPitch = arrA[o + 6]; steer = arrA[o + 7]; wheelRot = arrA[o + 8];
        brk = arrA[o + 9] > 0.5;
      }
      r.x = x; r.y = y; r.z = z;
      if (r.vis.root) r.vis.root.visible = true;
      if (r.vis.updateAi) {
        r.vis.updateAi(x, y, z, pitch, yaw, roll, bodyPitch, steer, wheelRot, isNightMode, isDimMode, brk);
      } else if (r.vis.root) {
        r.vis.root.position.set(x, y, z);
        r.vis.root.rotation.y = yaw;
      }
    }
    if (physRef && physRef.pos) {
      shadowTick -= 0.033;
      if (shadowTick <= 0) { shadowTick = 0.25; updateShadowLod(physRef); }
    }
  }

  function saveReplaySnapshot() {
    if (!racers.length) return null;
    var list = [];
    for (var i = 0; i < racers.length; i++) {
      var r = racers[i], copy = {};
      for (var k in r) {
        if (!Object.prototype.hasOwnProperty.call(r, k) || k === "vis" || k === "spec") continue;
        copy[k] = r[k];
      }
      list.push(copy);
    }
    return {
      playerHasCrossedStart: playerHasCrossedStart,
      lastPlayerPos: lastPlayerPos,
      racers: list
    };
  }

  function restoreReplaySnapshot(snap) {
    if (!snap || !snap.racers || !racers.length) return;
    playerHasCrossedStart = !!snap.playerHasCrossedStart;
    if (typeof snap.lastPlayerPos === "number") setPosText(snap.lastPlayerPos);
    var cnt = Math.min(racers.length, snap.racers.length);
    for (var i = 0; i < cnt; i++) {
      var r = racers[i], src = snap.racers[i];
      for (var k in src) {
        if (Object.prototype.hasOwnProperty.call(src, k)) r[k] = src[k];
      }
      syncRacerVisual(r);
    }
    if (aiGroup) aiGroup.visible = true;
  }

  window.CMR.CircuitAI = {
    spawn: spawnForTrack,
    clear: clear,
    setWeather: setWeather,
    getRacers: function () { return racers; },
    captureReplayFrame: captureReplayFrame,
    applyReplayFrame: applyReplayFrame,
    saveReplaySnapshot: saveReplaySnapshot,
    restoreReplaySnapshot: restoreReplaySnapshot,
    hasPlayerCrossedStart: function () { return playerHasCrossedStart; },
    setPlayerCrossedStart: function (v) { playerHasCrossedStart = !!v; },
    syncRacerVisual: syncRacerVisual,
    sanitizeAfterFlashback: sanitizeAfterFlashback,
    applyDifficulty: applyDifficulty,
    getDifficulty: function () { return activeDiff || readDifficulty(); },
    getPlayerPosition: function () { return lastPlayerPos; },
    getTotalRacers: function () { return racers.length ? racers.length + 1 : 0; },
    // v5.121 — Tabla de tiempos finales
    buildRaceResults: buildRaceResults,
    getLastResults: function () { return lastResults; },
    renderResultsHtml: renderResultsHtml,
    formatRaceTime: fmtRaceTime
  };

  if (window.CMR.Events) {
    window.CMR.Events.on("stage:loaded", function (data) {
      if (window.CMR.SplitScreen && window.CMR.SplitScreen.isActive && window.CMR.SplitScreen.isActive()) { clear(); return; }
      if (data && data.track && data.track.isCircuit) {
        var sameId = !activeStageId || !data.id || activeStageId === data.id;
        if (data.preserved && racers.length > 0 && sameId) {
          if (!data.reused || activeTrack !== data.track) {
            rebindTrack(data.track, data.stageDef);
          } else {
            var wRe = (window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrentId) ? window.CMR.WeatherSystem.getCurrentId() : "day";
            setWeather(wRe);
          }
          return;
        }
        spawnForTrack(data.track, data.stageDef);
      } else {
        clear();
      }
    });
    window.CMR.Events.on("weather:changed", function (w) {
      if (w && w.id) setWeather(w.id);
    });
    window.CMR.Events.on("engine:frame", update);
    window.CMR.Events.on("stage:finish", function (data) {
      if (!racers.length || !activeTrack) { lastResults = null; return; }
      var ps = (window.CMR.CarSpecs && window.CMR.CarSpecs.getSelected) ? window.CMR.CarSpecs.getSelected() : null;
      try {
        lastResults = buildRaceResults(data ? data.time : 0, ps ? ps.name : "JUGADOR", ps && ps.number !== undefined ? ps.number : "");
      } catch (e) { lastResults = null; console.error("[CMR] CircuitAI results error:", e); }
    });
    window.CMR.Events.on("settings:difficultyChanged", function () { if (racers.length) applyDifficulty(); });
  }
})();
