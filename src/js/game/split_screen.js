/* ==========================================================
   STAGEMETRY v6.1 — Split-Screen Local Multiplayer (2P)
   - Horizontal layout: P1 (top) / P2 (bottom), single WebGL canvas.
   - Always runs in free-play mode (all 30 cars & 56 tracks unlocked,
     zero impact on Career SC, XP, records, or licenses).
   - Independent timing, lap/progress tracking, HUD, off-track recovery,
     optional 2-sphere P1-vs-P2 collision, and winner modal.
   ========================================================== */
(function () {
  "use strict";
  window.CMR = window.CMR || {};

  var active = false;
  var finishModalOpen = false;
  var prevGameMode = "career";
  var prevCarId = null;

  var config = {
    car1Id: "akira_gr_rally1",
    car2Id: "haneul_n20_rally1",
    stageId: "ar_ss1",
    weatherId: "day",
    laps: 3,
    collisions: true,
    shadows: false,
    resolution: "hd"
  };

  var raceTime = 0;
  var firstFinishTime = null;
  var GRACE_AFTER_FIRST = 15.0;
  var p1State = null;
  var p2State = null;
  var offTrackCd2 = 0;
  var hudEl = null;
  var hudDom = null;
  var dialCtx1 = null, dialCtx2 = null;
  var mapCtx1 = null, mapCtx2 = null;
  var dialAnim1 = { rpm: 1150, boost: 0, flash: 0 };
  var dialAnim2 = { rpm: 1150, boost: 0, flash: 0 };
  var modalEl = null;
  var hudTick = 0;
  var lastSavedHudDisplay = "";

  var CAM_SHORT = {
    chase: "PERSEC.",
    cockpit: "CABINA",
    hood: "CAPÓ",
    bumper: "PARACH.",
    orbit: "CINEM."
  };

  function makeRacerState(totalLaps) {
    return {
      lap: 1,
      totalLaps: totalLaps || 1,
      passedS1: false,
      passedS2: false,
      prevSigned: -1,
      crossCooldown: 0,
      progress: 0,
      maxProgress: 0,
      finished: false,
      finishTime: null,
      dnf: false
    };
  }

  function formatTime(sec) {
    if (sec === null || sec === undefined || !isFinite(sec)) return "--:--.--";
    var s = Math.max(0, sec);
    var m = Math.floor(s / 60);
    var r = Math.floor(s % 60);
    var cs = Math.floor((s - Math.floor(s)) * 100);
    return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r + "." + (cs < 10 ? "0" : "") + cs;
  }

  function shortCarName(spec) {
    if (!spec || !spec.name) return "AUTO";
    var n = String(spec.name).trim();
    return n.length > 22 ? n.slice(0, 21) + "…" : n;
  }

  function ensureConfigValid() {
    var cars = (window.CMR.CarSpecs && window.CMR.CarSpecs.getAll) ? window.CMR.CarSpecs.getAll() : [];
    if (cars.length) {
      var has1 = cars.some(function (c) { return c.id === config.car1Id; });
      var has2 = cars.some(function (c) { return c.id === config.car2Id; });
      if (!has1) config.car1Id = cars[0].id;
      if (!has2) config.car2Id = cars[Math.min(1, cars.length - 1)].id;
    }
    var stages = (window.CMR.StageData && window.CMR.StageData.STAGES) ? window.CMR.StageData.STAGES : [];
    if (stages.length && !stages.some(function (s) { return s.id === config.stageId; })) {
      config.stageId = stages[0].id;
    }
  }

  function isActive() { return active; }
  function isFinishModalOpen() { return finishModalOpen; }
  function getConfig() { ensureConfigValid(); return Object.assign({}, config); }
  function setConfig(patch) {
    if (!patch || typeof patch !== "object") return;
    Object.assign(config, patch);
    ensureConfigValid();
  }

  // ----------------------------------------------------------
  // SPAWN LADO A LADO EN LÍNEA DE LARGADA (P1 IZQ, P2 DER)
  // ----------------------------------------------------------
  function computeSideBySideSpawns(track) {
    var basePos, heading, halfW = 5.5;
    if (track && track.isCircuit && track.pts && track.pts.length > 8) {
      var pts = track.pts;
      var ref = pts[0];
      var chosen = pts[pts.length - 3];
      var acc = 0;
      for (var i = pts.length - 1; i >= 1; i--) {
        var a = pts[(i + 1) % pts.length];
        var b = pts[i];
        acc += Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z);
        if (acc >= 8.0) { chosen = b; break; }
      }
      basePos = { x: chosen.pos.x, y: chosen.pos.y, z: chosen.pos.z };
      heading = Math.atan2(chosen.tan.x, chosen.tan.z);
      halfW = chosen.halfWidth || track.roadHalfWidth || 7.2;
    } else if (track && track.getStartSpawn) {
      var sp = track.getStartSpawn();
      basePos = { x: sp.x, y: sp.y, z: sp.z };
      heading = sp.heading || 0;
      var q0 = track.query ? track.query(sp.x, sp.z) : null;
      if (q0 && q0.roadHalfWidth) halfW = q0.roadHalfWidth;
    } else {
      basePos = { x: 0, y: 0, z: 0 };
      heading = 0;
    }

    // In Three.js right-handed Y-up: fwd = (sin h, 0, cos h), left = (cos h, 0, -sin h)
    var leftX = Math.cos(heading);
    var leftZ = -Math.sin(heading);
    var lat = Math.min(2.15, Math.max(1.55, halfW - 1.75));

    var p1x = basePos.x + leftX * lat;
    var p1z = basePos.z + leftZ * lat;
    var p2x = basePos.x - leftX * lat;
    var p2z = basePos.z - leftZ * lat;
    var y1 = basePos.y, y2 = basePos.y;
    if (track && track.query) {
      var q1 = track.query(p1x, p1z);
      var q2 = track.query(p2x, p2z);
      if (q1 && isFinite(q1.elevation)) y1 = q1.elevation;
      if (q2 && isFinite(q2.elevation)) y2 = q2.elevation;
    }
    return {
      p1: { x: p1x, y: y1 + 0.06, z: p1z, heading: heading },
      p2: { x: p2x, y: y2 + 0.06, z: p2z, heading: heading }
    };
  }

  function positionCarsAtStart(ctx) {
    if (!ctx || !ctx.track || !ctx.physics || !ctx.physics2) return;
    var sp = computeSideBySideSpawns(ctx.track);
    if (ctx.resetSplitSpawn) {
      ctx.resetSplitSpawn(sp.p1, sp.p2);
    }
    var isCirc = !!(ctx.track && ctx.track.isCircuit);
    var totalLaps = isCirc ? Math.max(1, parseInt(config.laps, 10) || 3) : 1;
    raceTime = 0;
    firstFinishTime = null;
    offTrackCd2 = 0;
    p1State = makeRacerState(totalLaps);
    p2State = makeRacerState(totalLaps);
    dialAnim1 = { rpm: (ctx.physics.spec && ctx.physics.spec.idleRpm) || 1150, boost: 0, flash: 0 };
    dialAnim2 = { rpm: (ctx.physics2.spec && ctx.physics2.spec.idleRpm) || 1150, boost: 0, flash: 0 };
    _hudPrev = Object.create(null);
    hudTick = 0;
    hideFinishModal();
    var q1 = ctx.track && ctx.track.query ? ctx.track.query(ctx.physics.pos.x, ctx.physics.pos.z) : null;
    var q2 = ctx.track && ctx.track.query ? ctx.track.query(ctx.physics2.pos.x, ctx.physics2.pos.z) : null;
    updateHud(ctx, 0.016, q1, q2, null, null, true);
  }

  // ----------------------------------------------------------
  // COLISIÓN SIMPLE P1 vs P2 (2 ESFERAS POR AUTO)
  // ----------------------------------------------------------
  function resolveCarCollision(p1, p2, rig1, rig2) {
    if (!config.collisions || !p1 || !p2) return;
    var dxC = p2.pos.x - p1.pos.x;
    var dzC = p2.pos.z - p1.pos.z;
    if (dxC * dxC + dzC * dzC > 30.0) return;

    var s1 = Math.sin(p1.heading || 0), c1 = Math.cos(p1.heading || 0);
    var s2 = Math.sin(p2.heading || 0), c2 = Math.cos(p2.heading || 0);
    var off = [-1.15, 1.15];
    var minDist = 2.02;
    var maxImp = 0;

    for (var i = 0; i < 2; i++) {
      var ax = p1.pos.x + s1 * off[i], az = p1.pos.z + c1 * off[i];
      for (var j = 0; j < 2; j++) {
        var bx = p2.pos.x + s2 * off[j], bz = p2.pos.z + c2 * off[j];
        var dx = bx - ax, dz = bz - az;
        var d2 = dx * dx + dz * dz;
        if (d2 >= minDist * minDist || d2 < 1e-6) continue;
        var d = Math.sqrt(d2);
        var nx = dx / d, nz = dz / d;
        var pen = (minDist - d) * 0.52;
        p1.pos.x -= nx * pen; p1.pos.z -= nz * pen;
        p2.pos.x += nx * pen; p2.pos.z += nz * pen;

        var rvx = p2.vel.x - p1.vel.x;
        var rvz = p2.vel.z - p1.vel.z;
        var vn = rvx * nx + rvz * nz;
        if (vn < 0) {
          var imp = -vn * 0.62;
          p1.vel.x -= nx * imp; p1.vel.z -= nz * imp;
          p2.vel.x += nx * imp; p2.vel.z += nz * imp;
          if (Math.abs(vn) > maxImp) maxImp = Math.abs(vn);
        }
      }
    }
    if (maxImp > 3.0) {
      var shk = Math.min(0.28, maxImp * 0.015);
      if (rig1 && rig1.addShake) rig1.addShake(shk, 0.16);
      if (rig2 && rig2.addShake) rig2.addShake(shk, 0.16);
    }
  }

  // ----------------------------------------------------------
  // PROGRESO, META Y AUTO-RETORNO P2
  // ----------------------------------------------------------
  function updateRacerProgress(st, phys, info, track, dt) {
    if (!st || !phys || !track || st.finished) return;
    if (track.isCircuit) {
      if (st.crossCooldown > 0) st.crossCooldown = Math.max(0, st.crossCooldown - dt);
      var rawU = (info && info.rawU !== undefined) ? info.rawU : ((info && info.progress) || 0);
      if (rawU >= 0.22 && rawU <= 0.48 && !st.passedS1) st.passedS1 = true;
      if (st.passedS1 && rawU >= 0.55 && rawU <= 0.82 && !st.passedS2) st.passedS2 = true;

      var sfPos = track.finishArchPos || track.finishPos || (track.pts && track.pts[0] && track.pts[0].pos);
      var sfTan = track.finishArchTan || (track.pts && track.pts[0] && track.pts[0].tan);
      if (sfPos && sfTan) {
        var rx = phys.pos.x - sfPos.x, rz = phys.pos.z - sfPos.z;
        var signedNow = rx * sfTan.x + rz * sfTan.z;
        var latNow = Math.abs(-rx * sfTan.z + rz * sfTan.x);
        var crossed = (st.passedS1 && st.passedS2 && st.crossCooldown <= 0 &&
                       st.prevSigned < 0 && signedNow >= 0 &&
                       signedNow <= 26.0 && latNow <= ((track.roadHalfWidth || 7.4) + 14.0));
        st.prevSigned = signedNow;
        if (crossed) {
          st.crossCooldown = 4.0;
          st.passedS1 = false;
          st.passedS2 = false;
          if (st.lap >= st.totalLaps) {
            st.finished = true;
            st.finishTime = raceTime;
            st.progress = 1.0;
            if (firstFinishTime === null) firstFinishTime = raceTime;
            return;
          }
          st.lap++;
        }
      }
      var dispU = (st.lap <= 1 && !st.passedS1 && rawU > 0.85) ? 0 : rawU;
      st.progress = Math.max(0, Math.min(0.999, ((st.lap - 1) + dispU) / st.totalLaps));
    } else {
      var prog = (info && info.progress) ? info.progress : 0;
      if (prog > st.maxProgress) st.maxProgress = prog;
      st.progress = Math.max(0, Math.min(0.999, st.maxProgress));
      var crossedRally = false;
      if (raceTime >= 5.0 && st.maxProgress >= 0.90) {
        var ap = track.finishArchPos || track.finishPos;
        var at = track.finishArchTan;
        if (ap && at) {
          var arx = phys.pos.x - ap.x, arz = phys.pos.z - ap.z;
          var spast = arx * at.x + arz * at.z;
          var alat = Math.abs(-arx * at.z + arz * at.x);
          if (spast >= 0 && spast <= 34.0 && alat <= ((track.roadHalfWidth || 6.0) + 14.0)) crossedRally = true;
        }
        if (prog >= 0.992) crossedRally = true;
      }
      if (crossedRally) {
        st.finished = true;
        st.finishTime = raceTime;
        st.progress = 1.0;
        if (firstFinishTime === null) firstFinishTime = raceTime;
      }
    }
  }

  function dampFinishedCar(phys, dt) {
    if (!phys) return;
    var damp = Math.max(0, 1.0 - dt * 2.2);
    phys.vel.x *= damp;
    phys.vel.z *= damp;
    phys.speedMs = Math.hypot(phys.vel.x, phys.vel.z);
    phys.speedKmh = phys.speedMs * 3.6;
  }

  function checkOffTrackP2(ctx, info2, dt) {
    var track = ctx.track;
    if (!track || track.isCircuit || !track.pts || track.pts.length < 3) return;
    if (offTrackCd2 > 0) { offTrackCd2 -= dt; return; }
    if (!info2 || info2.inTunnel || info2.inBridge || info2.inPitLane || info2.inRoundabout) return;
    var distEdge = (info2.distToCenter || 0) - (info2.roadHalfWidth || 5.0);
    if (distEdge > 10.0) {
      offTrackCd2 = 1.6;
      resetPlayer2(ctx);
    }
  }

  function resetPlayer2(ctx) {
    if (!ctx || !ctx.track || !ctx.physics2 || !ctx.track.pts || !ctx.track.pts.length) return;
    var info = ctx.track.query(ctx.physics2.pos.x, ctx.physics2.pos.z);
    var uRes = (ctx.track.isCircuit && info && info.rawU !== undefined) ? info.rawU : ((info && info.progress) || 0);
    var maxIdx = ctx.track.isCircuit ? Math.max(1, ctx.track.pts.length - 1) : ctx.track.pts.length;
    var idx = ((Math.floor(uRes * maxIdx) % maxIdx) + maxIdx) % maxIdx;
    var nd = ctx.track.pts[idx];
    if (nd && nd.pos && nd.tan) {
      ctx.physics2.reset(nd.pos.x, nd.pos.y + 0.08, nd.pos.z, Math.atan2(nd.tan.x, nd.tan.z));
      if (ctx.camRig2 && ctx.camRig2.snapTo) ctx.camRig2.snapTo(ctx.physics2, ctx.carVisual2);
    }
  }

  function update(dt, ctx, info1, info2, in1, in2) {
    if (!active || !ctx || !p1State || !p2State) return;
    var hold = !!(ctx.isStartHold && ctx.isStartHold());

    if (!hold && !finishModalOpen) {
      raceTime += dt;
      resolveCarCollision(ctx.physics, ctx.physics2, ctx.camRig, ctx.camRig2);
      updateRacerProgress(p1State, ctx.physics, info1, ctx.track, dt);
      updateRacerProgress(p2State, ctx.physics2, info2, ctx.track, dt);
      checkOffTrackP2(ctx, info2, dt);

      if (p1State.finished) dampFinishedCar(ctx.physics, dt);
      if (p2State.finished) dampFinishedCar(ctx.physics2, dt);

      var bothDone = p1State.finished && p2State.finished;
      var graceExpired = (firstFinishTime !== null) && ((raceTime - firstFinishTime) >= GRACE_AFTER_FIRST);
      if (bothDone || graceExpired) {
        if (!p1State.finished) p1State.dnf = true;
        if (!p2State.finished) p2State.dnf = true;
        showFinishModal(ctx);
      }
    }

    hudTick++;
    updateHud(ctx, dt, info1, info2, in1, in2);
  }

  // ----------------------------------------------------------
  // HUD DOBLE COMPACTO (ARRIBA P1 / ABAJO P2)
  // ----------------------------------------------------------
  function buildPaneHtml(num, tagCls, hints) {
    var p = "P" + num;
    var k = "ss-p" + num + "-";
    return [
      '<div class="ss-pane ' + tagCls + '">',
      '  <div class="ss-top">',
      '    <div class="cr-bcast-stage ss-bcast-stage">',
      '      <div class="cr-bcast-tag ss-bcast-tag"><span class="ss-tag-pill ' + tagCls + '">' + p + '</span><span id="' + k + 'mode">EN TRAMO</span><strong id="' + k + 'prog">0%</strong></div>',
      '      <div class="cr-bcast-name ss-bcast-name"><span class="cr-ss-plate" id="' + k + 'pos">1°</span><span class="ss-car-nm" id="' + k + 'car"></span><span class="ss-cam-nm" id="' + k + 'cam"></span></div>',
      '    </div>',
      '    <div class="ss-banner hidden" id="' + k + 'banner"></div>',
      '    <div class="cr-bcast-timer ss-bcast-timer">',
      '      <div class="cr-bcast-time-strip ss-time-strip ' + tagCls + '"><div class="time-value" id="' + k + 'time">00:00.00</div></div>',
      '      <div class="split-row ss-split-row"><span>POS <strong id="' + k + 'pos-r">1/2</strong></span><span class="ss-gap" id="' + k + 'gap">LÍDER</span></div>',
      '    </div>',
      '  </div>',
      '  <div class="ss-bot">',
      '    <div class="ss-radar-wrap">',
      '      <canvas id="' + k + 'map" class="ss-map-cv" width="188" height="188"></canvas>',
      '      <div class="ss-hints">' + hints + '</div>',
      '    </div>',
      '    <div class="ss-dial-wrap">',
      '      <canvas id="' + k + 'dial" class="ss-dial-cv" width="278" height="256"></canvas>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join("\n");
  }

  function buildHud() {
    if (hudEl) return;
    hudEl = document.createElement("div");
    hudEl.id = "cmr-ss-hud";
    hudEl.className = "ss-hud hidden";
    hudEl.innerHTML = [
      buildPaneHtml("1", "p1", "WASD · ESP · C · R"),
      '<div class="ss-divider">',
      '  <div class="ss-shared-prog" id="ss-shared-prog">',
      '    <div class="stage-prog-track ss-prog-track">',
      '      <i class="ss-pip p2-pip" id="ss-pip2"></i>',
      '      <i class="ss-pip p1-pip" id="ss-pip1"></i>',
      '    </div>',
      '    <svg class="stage-prog-flag" viewBox="0 0 16 16" fill="none"><rect x="1" y="1" width="14" height="14" stroke="#fff" stroke-width="1.2" fill="#06070a"/><rect x="2" y="2" width="4" height="4" fill="#fff"/><rect x="10" y="2" width="4" height="4" fill="#fff"/><rect x="6" y="6" width="4" height="4" fill="#fff"/><rect x="2" y="10" width="4" height="4" fill="#fff"/><rect x="10" y="10" width="4" height="4" fill="#fff"/></svg>',
      '  </div>',
      '</div>',
      buildPaneHtml("2", "p2", "FLECHAS · R-SH · . · BACK")
    ].join("\n");
    document.body.appendChild(hudEl);
    hudDom = {};
    var ids = [
      "ss-p1-mode","ss-p1-prog","ss-p1-pos","ss-p1-car","ss-p1-cam","ss-p1-banner","ss-p1-time","ss-p1-pos-r","ss-p1-gap",
      "ss-p2-mode","ss-p2-prog","ss-p2-pos","ss-p2-car","ss-p2-cam","ss-p2-banner","ss-p2-time","ss-p2-pos-r","ss-p2-gap",
      "ss-pip1","ss-pip2"
    ];
    for (var i = 0; i < ids.length; i++) hudDom[ids[i]] = document.getElementById(ids[i]);

    var d1 = document.getElementById("ss-p1-dial");
    var d2 = document.getElementById("ss-p2-dial");
    if (d1) { dialCtx1 = d1.getContext("2d"); dialCtx1.scale(0.5, 0.5); }
    if (d2) { dialCtx2 = d2.getContext("2d"); dialCtx2.scale(0.5, 0.5); }
    var m1 = document.getElementById("ss-p1-map");
    var m2 = document.getElementById("ss-p2-map");
    if (m1) { mapCtx1 = m1.getContext("2d"); mapCtx1.scale(0.5, 0.5); }
    if (m2) { mapCtx2 = m2.getContext("2d"); mapCtx2.scale(0.5, 0.5); }
  }

  function showHud(flag) {
    buildHud();
    var spHud = document.getElementById("hud-root");
    if (flag) {
      if (spHud) {
        lastSavedHudDisplay = spHud.style.display;
        spHud.classList.add("hidden");
        spHud.style.display = "none";
      }
      hudEl.style.display = "";
      hudEl.classList.remove("hidden", "paused");
    } else {
      hudEl.classList.add("hidden");
      hudEl.classList.remove("paused");
      hudEl.style.display = "none";
      if (spHud) {
        spHud.style.display = lastSavedHudDisplay || "";
      }
    }
  }

  function setMenuHidden(flag) {
    if (!hudEl) return;
    hudEl.style.display = flag ? "none" : (active ? "" : "none");
  }

  var _idleIn = { throttle: 0, brake: 0, handbrake: 0 };
  var _hudPrev = Object.create(null);
  function setTxt(id, val) {
    if (_hudPrev[id] === val) return;
    _hudPrev[id] = val;
    if (hudDom[id]) hudDom[id].textContent = val;
  }
  function updateHud(ctx, dt, info1, info2, in1, in2, forceAll) {
    if (!hudDom || !ctx || !ctx.physics || !ctx.physics2 || !p1State || !p2State) return;
    var p1 = ctx.physics, p2 = ctx.physics2;

    if (forceAll || (hudTick & 1) === 0) {
      var isCirc = !!(ctx.track && ctx.track.isCircuit);
      var p1Ahead = p1State.finished
        ? (!p2State.finished || p1State.finishTime <= p2State.finishTime)
        : (!p2State.finished && p1State.progress >= p2State.progress);

      var distM = Math.round(Math.hypot(p1.pos.x - p2.pos.x, p1.pos.z - p2.pos.z));
      var gapStr = distM < 4 ? "EMPATE" : ("-" + distM + " M");
      var modeTxt = isCirc ? "EN PISTA" : "EN TRAMO";

      var pairs = [
        ["1", p1State, p1, ctx.camRig, p1Ahead],
        ["2", p2State, p2, ctx.camRig2, !p1Ahead]
      ];
      for (var i = 0; i < 2; i++) {
        var n = pairs[i][0], st = pairs[i][1], ph = pairs[i][2], rig = pairs[i][3], ahead = pairs[i][4];
        var k = "ss-p" + n + "-";
        setTxt(k + "mode", modeTxt);
        setTxt(k + "pos", ahead ? "1°" : "2°");
        setTxt(k + "pos-r", (ahead ? "1" : "2") + "/2");
        setTxt(k + "car", shortCarName(ph.spec));
        var mId = (rig && rig.getMode) ? rig.getMode().id : "chase";
        setTxt(k + "cam", CAM_SHORT[mId] || "");
        setTxt(k + "prog", isCirc ? ("V" + st.lap + "/" + st.totalLaps) : (Math.round(st.progress * 100) + "%"));
        setTxt(k + "time", formatTime(st.finished ? st.finishTime : raceTime));
        setTxt(k + "gap", st.finished ? "META" : (ahead ? "LÍDER" : gapStr));
        var gCls = "ss-gap" + (ahead ? " lead" : "");
        if (_hudPrev[k + "gcls"] !== gCls) { _hudPrev[k + "gcls"] = gCls; hudDom[k + "gap"].className = gCls; }
        var ban = hudDom[k + "banner"];
        var showBan = !!(st.finished && !finishModalOpen);
        if (showBan) {
          var rem = Math.max(0, Math.ceil(GRACE_AFTER_FIRST - (raceTime - (firstFinishTime || raceTime))));
          setTxt(k + "banner", "META · " + formatTime(st.finishTime) + " · ESPERANDO (" + rem + "s)");
        }
        if (_hudPrev[k + "bshow"] !== showBan) { _hudPrev[k + "bshow"] = showBan; ban.classList.toggle("hidden", !showBan); }
      }
      var l1 = (p1State.progress * 100).toFixed(1) + "%";
      var l2 = (p2State.progress * 100).toFixed(1) + "%";
      if (_hudPrev.l1 !== l1) { _hudPrev.l1 = l1; hudDom["ss-pip1"].style.left = l1; }
      if (_hudPrev.l2 !== l2) { _hudPrev.l2 = l2; hudDom["ss-pip2"].style.left = l2; }
    }

    // Diales a ~20 Hz por jugador y radares a ~10 Hz por jugador (escalonados)
    var CH = window.CMR.CustomHud;
    var stepDt = dt || 0.016;
    if (CH && CH.drawDialTo) {
      if (forceAll || (hudTick % 3) === 0) CH.drawDialTo(dialCtx1, p1, in1 || _idleIn, stepDt * 3, dialAnim1);
      if (forceAll || (hudTick % 3) === 1) CH.drawDialTo(dialCtx2, p2, in2 || _idleIn, stepDt * 3, dialAnim2);
    }
    if (CH && CH.drawMinimapTo) {
      if (forceAll || (hudTick % 6) === 0) CH.drawMinimapTo(mapCtx1, p1, info1, p2, "#0ea5e9");
      if (forceAll || (hudTick % 6) === 3) CH.drawMinimapTo(mapCtx2, p2, info2, p1, "#e02828");
    }
  }

  // ----------------------------------------------------------
  // MODAL DE RESULTADOS 2P
  // ----------------------------------------------------------
  function showFinishModal(ctx) {
    finishModalOpen = true;
    if (ctx && ctx.setPaused) ctx.setPaused(true);
    if (!modalEl) {
      modalEl = document.createElement("div");
      modalEl.id = "cmr-ss-finish";
      modalEl.className = "ss-finish-backdrop";
      document.body.appendChild(modalEl);
    }
    var p1Won = p1State.finished && (!p2State.finished || p1State.finishTime <= p2State.finishTime);
    var p2Won = p2State.finished && (!p1State.finished || p2State.finishTime < p1State.finishTime);
    var title = p1Won ? "GANÓ JUGADOR 1" : (p2Won ? "GANÓ JUGADOR 2" : "EMPATE");
    var winCls = p1Won ? "p1" : (p2Won ? "p2" : "");

    var stDef = (window.CMR.StageData && window.CMR.StageData.getStageById) ? window.CMR.StageData.getStageById(config.stageId) : null;
    var c1 = (ctx && ctx.physics && ctx.physics.spec) ? ctx.physics.spec.name : config.car1Id;
    var c2 = (ctx && ctx.physics2 && ctx.physics2.spec) ? ctx.physics2.spec.name : config.car2Id;

    var t1 = p1State.finished ? formatTime(p1State.finishTime) : ("DNF · " + Math.round(p1State.progress * 100) + "%");
    var t2 = p2State.finished ? formatTime(p2State.finishTime) : ("DNF · " + Math.round(p2State.progress * 100) + "%");
    var gapTxt = (p1State.finished && p2State.finished)
      ? ("DIFERENCIA: " + Math.abs(p1State.finishTime - p2State.finishTime).toFixed(2) + " s")
      : "";

    var rows = [
      { id: "P1", cls: "p1", car: c1, time: t1, won: p1Won },
      { id: "P2", cls: "p2", car: c2, time: t2, won: p2Won }
    ];
    if (p2Won) rows.reverse();

    modalEl.innerHTML = [
      '<div class="ss-finish-card ' + winCls + '">',
      '  <div class="ss-fin-kicker">2P PANTALLA DIVIDIDA · ' + (stDef ? stDef.name : config.stageId) + '</div>',
      '  <h2>' + title + '</h2>',
      (gapTxt ? '  <div class="ss-fin-gap">' + gapTxt + '</div>' : ''),
      '  <div class="ss-fin-rows">',
      '    <div class="ss-fin-row ' + (rows[0].won ? 'win ' + rows[0].cls : '') + '"><span class="ss-pos">1°</span><span class="ss-badge ' + rows[0].cls + '">' + rows[0].id + '</span><strong>' + rows[0].car + '</strong><b>' + rows[0].time + '</b></div>',
      '    <div class="ss-fin-row ' + (rows[1].won ? 'win ' + rows[1].cls : '') + '"><span class="ss-pos">2°</span><span class="ss-badge ' + rows[1].cls + '">' + rows[1].id + '</span><strong>' + rows[1].car + '</strong><b>' + rows[1].time + '</b></div>',
      '  </div>',
      '  <div class="ss-fin-actions">',
      '    <button type="button" class="cr6-btn accent" id="ss-btn-rematch">REVANCHA</button>',
      '    <button type="button" class="cr6-btn" id="ss-btn-lobby">CAMBIAR PISTA / AUTOS</button>',
      '    <button type="button" class="cr6-btn" id="ss-btn-home">MENÚ PRINCIPAL</button>',
      '  </div>',
      '</div>'
    ].join("\n");
    modalEl.classList.remove("hidden");

    document.getElementById("ss-btn-rematch").onclick = function () {
      hideFinishModal();
      restart();
    };
    document.getElementById("ss-btn-lobby").onclick = function () {
      stop();
      if (window.CMR.Menus && window.CMR.Menus.openMain) window.CMR.Menus.openMain("split_screen", false);
    };
    document.getElementById("ss-btn-home").onclick = function () {
      stop();
      if (window.CMR.Menus && window.CMR.Menus.openMain) window.CMR.Menus.openMain("home", false);
    };
  }

  function hideFinishModal() {
    finishModalOpen = false;
    if (modalEl) modalEl.classList.add("hidden");
  }

  // ----------------------------------------------------------
  // START / RESTART / STOP
  // ----------------------------------------------------------
  function start(opts) {
    if (opts) setConfig(opts);
    ensureConfigValid();
    var ctx = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
    if (!ctx) return { ok: false, error: "Motor no inicializado." };
    var CS = window.CMR.CarSpecs;
    var SD = window.CMR.StageData;
    var spec1 = CS ? CS.getById(config.car1Id) : null;
    var spec2 = CS ? CS.getById(config.car2Id) : null;
    var st = SD ? SD.getStageById(config.stageId) : null;
    if (!spec1 || !spec2 || !st) return { ok: false, error: "Falta seleccionar auto o pista." };

    if (!active) {
      prevGameMode = (window.CMR.Career && window.CMR.Career.getGameMode) ? window.CMR.Career.getGameMode() : "career";
      prevCarId = CS ? CS.getSelectedId() : null;
    }

    active = true;
    finishModalOpen = false;
    document.body.classList.add("cr-split-active");
    hideFinishModal();

    if (window.CMR.Championship && window.CMR.Championship.abandon) window.CMR.Championship.abandon();
    if (window.CMR.TVReplay && window.CMR.TVReplay.isPlaying && window.CMR.TVReplay.isPlaying()) window.CMR.TVReplay.stop(true);
    if (window.CMR.Career && window.CMR.Career.setGameMode) window.CMR.Career.setGameMode("free");
    if (window.CMR.CircuitAI && window.CMR.CircuitAI.clear) window.CMR.CircuitAI.clear();
    if (window.CMR.GhostSystem && window.CMR.GhostSystem.setEnabled) window.CMR.GhostSystem.setEnabled(false);
    if (window.CMR.Input && window.CMR.Input.setSplitMode) window.CMR.Input.setSplitMode(true);

    var label = "2P · " + st.name;
    var doLoad = function () {
      if (window.CMR.Menus && window.CMR.Menus.closeMain) window.CMR.Menus.closeMain(true);
      showHud(true);
      if (window.CMR.GarageSetup && window.CMR.GarageSetup.selectCar) {
        window.CMR.GarageSetup.selectCar(spec1.id, true);
      } else if (CS) {
        CS.setSelectedId(spec1.id);
      }
      if (window.CMR.StageManager) {
        window.CMR.StageManager.loadStage(st.id, config.weatherId || st.defaultWeather || "day", true, { lapsOverride: config.laps });
      }
      if (window.CMR.CircuitAI && window.CMR.CircuitAI.clear) window.CMR.CircuitAI.clear();
      if (window.CMR.DamageSystem) {
        window.CMR.DamageSystem.setEnabled(false);
        window.CMR.DamageSystem.repairAll(true);
      }
      var freshCtx = window.CMR.Engine.getContext();
      if (freshCtx.enableSplitScreen) {
        freshCtx.enableSplitScreen(spec1, spec2, { shadows: !!config.shadows, resolution: config.resolution || "hd" });
      }
      if (window.CMR.StageManager && window.CMR.StageManager.closeFinishModal) window.CMR.StageManager.closeFinishModal();
      positionCarsAtStart(window.CMR.Engine.getContext());
      if (window.CMR.TouchControls && window.CMR.TouchControls.sync) window.CMR.TouchControls.sync();
    };

    if (window.CMR.Menus && window.CMR.Menus.launchStageWithLoader) {
      window.CMR.Menus.launchStageWithLoader(label, doLoad);
    } else {
      doLoad();
      var fc = window.CMR.Engine.getContext();
      if (fc.setStartHold) fc.setStartHold(false);
      if (fc.setPaused) fc.setPaused(false);
    }
    return { ok: true };
  }

  function restart() {
    if (!active) return;
    start(config);
  }

  function stop() {
    if (!active) return;
    active = false;
    document.body.classList.remove("cr-split-active", "cr-split-countdown");
    hideFinishModal();
    showHud(false);
    if (window.CMR.Input && window.CMR.Input.setSplitMode) window.CMR.Input.setSplitMode(false);
    var ctx = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
    if (ctx && ctx.disableSplitScreen) ctx.disableSplitScreen();
    if (window.CMR.DamageSystem) window.CMR.DamageSystem.setEnabled(true);
    if (window.CMR.Career && window.CMR.Career.setGameMode) window.CMR.Career.setGameMode(prevGameMode || "career");
    if (prevCarId && window.CMR.GarageSetup && window.CMR.GarageSetup.selectCar) {
      window.CMR.GarageSetup.selectCar(prevCarId, true);
    } else if (prevCarId && window.CMR.CarSpecs) {
      window.CMR.CarSpecs.setSelectedId(prevCarId);
    }
    p1State = null;
    p2State = null;
  }

  function setPausedVisual(isPaused) {
    if (!hudEl || !active) return;
    hudEl.classList.toggle("paused", !!isPaused);
  }

  window.CMR.SplitScreen = {
    isActive: isActive,
    isFinishModalOpen: isFinishModalOpen,
    getConfig: getConfig,
    setConfig: setConfig,
    start: start,
    restart: restart,
    stop: stop,
    update: update,
    positionCarsAtStart: positionCarsAtStart,
    resetPlayer2: resetPlayer2,
    setPausedVisual: setPausedVisual,
    setMenuHidden: setMenuHidden,
    hideFinishModal: hideFinishModal
  };

  if (window.CMR.Events && window.CMR.Events.on) {
    window.CMR.Events.on("engine:pauseChanged", function (ev) {
      if (active) setPausedVisual(ev && ev.paused);
    });
  }
})();
