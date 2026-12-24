/* ==========================================================
   STAGEMETRY v5.67 — PitStopHD (Boxes F1 de 3.0 segundos)
   - Mecánicos esculpidos y articulados (misma calidad LatheGeometry
     que el piloto/copiloto en cars_hd.js, pero con diseño propio de
     equipo de boxes: overol ignífugo bicolor, casco integral de carbono
     con visera iridio dorada/ámbar, auriculares radio, rodilleras y botas).
   - 11 integrantes animados:
     * 4 pistoleros (gunners) con pistola neumática y LED de estado
     * 4 portadores de neumáticos (carriers) con gomas slick nuevas
     * 2 operarios de gato (jackmen) delantero y trasero con palanca
     * 1 jefe de salida (lollipop) con cartel luminoso STOP / GO!
   - Parada funcional de 3.0 s al entrar al cajón de boxes en circuitos:
     levanta el auto, cambia las 4 ruedas, repara daños, limpia suciedad,
     reproduce sonido de pistola neumática y muestra cronómetro F1 en HUD.
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var PIT_DURATION = 3.0;
  var PIT_SPEED_MS = 60 / 3.6;
  var PIT_AUTO_ENTRY_MS = 86 / 3.6;
  var PIT_AUTO_EXIT_MS = 80 / 3.6;
  var state = {
    hideHudTimer: null,
    active: false,
    mode: "idle",    // idle | entry | stop | exit
    pathDist: 0,
    autoSpeed: 0,
    pathCurve: null,
    pathLen: 236,
    locSide: -1,
    carHW: 1.05,
    carHL: 2.35,
    timer: 0,
    cooldown: 0,
    box: null,       // { x, y, z, yaw, tanX, tanZ, rightX, rightZ, pitSide, roadHW }
    crew: [],
    gantryLights: [],
    lollipopMat: null,
    lollipopTexStop: null,
    lollipopTexGo: null,
    hudEl: null,
    hudTimerEl: null,
    hudPhaseEl: null,
    hudBarEl: null,
    gunPlayed1: false,
    gunPlayed2: false,
    baseBodyY: 0,
    lastCarVisual: null,
    holdX: 0,
    holdZ: 0,
    holdYaw: 0
  };

  var sharedGeos = null;
  var texCache = {};
  var _pitEuler = new THREE.Euler(0, 0, 0, "YXZ");

  function buildLathe(pts2d, segs, sx, sy, sz) {
    var arr = [];
    for (var i = 0; i < pts2d.length; i++) arr.push(new THREE.Vector2(pts2d[i][0], pts2d[i][1]));
    var g = new THREE.LatheGeometry(arr, segs);
    g.scale(sx || 1, sy || 1, sz || 1);
    g.computeVertexNormals();
    return g;
  }

  function ensureGeos() {
    if (sharedGeos) return sharedGeos;
    sharedGeos = {
      torso: buildLathe([
        [0.00, 0.00], [0.115, 0.01], [0.125, 0.09], [0.142, 0.19],
        [0.168, 0.30], [0.162, 0.38], [0.112, 0.43], [0.068, 0.46], [0.00, 0.46]
      ], 12, 1.06, 1.0, 0.68),
      helmet: buildLathe([
        [0.00, -0.095], [0.075, -0.090], [0.106, -0.045], [0.112, 0.015],
        [0.106, 0.068], [0.080, 0.105], [0.040, 0.122], [0.00, 0.126]
      ], 14, 0.92, 1.04, 1.12),
      visor: new THREE.CylinderGeometry(0.110, 0.108, 0.062, 14, 1, true, -Math.PI * 0.42, Math.PI * 0.84),
      earCup: new THREE.CylinderGeometry(0.036, 0.036, 0.028, 10),
      shoulder: new THREE.SphereGeometry(0.064, 10, 8),
      armUp: new THREE.CylinderGeometry(0.042, 0.034, 0.27, 8),
      armLo: new THREE.CylinderGeometry(0.033, 0.026, 0.27, 8),
      glove: new THREE.SphereGeometry(0.036, 8, 6),
      legUp: new THREE.CylinderGeometry(0.066, 0.052, 0.38, 8),
      legLo: new THREE.CylinderGeometry(0.050, 0.038, 0.38, 8),
      kneePad: new THREE.BoxGeometry(0.095, 0.11, 0.065),
      boot: new THREE.BoxGeometry(0.095, 0.085, 0.21),
      belt: new THREE.CylinderGeometry(0.134, 0.134, 0.055, 12),
      stripe: new THREE.BoxGeometry(0.28, 0.055, 0.19),
      // Herramientas
      gunBody: new THREE.BoxGeometry(0.085, 0.11, 0.24),
      gunBarrel: new THREE.CylinderGeometry(0.022, 0.028, 0.18, 8),
      gunHandle: new THREE.BoxGeometry(0.055, 0.15, 0.065),
      gunLed: new THREE.SphereGeometry(0.024, 6, 6),
      tire: new THREE.CylinderGeometry(0.34, 0.34, 0.30, 18),
      rim: new THREE.CylinderGeometry(0.21, 0.21, 0.315, 14),
      tireStripe: new THREE.TorusGeometry(0.28, 0.014, 6, 20),
      jackPad: new THREE.BoxGeometry(0.32, 0.06, 0.36),
      jackHandle: new THREE.CylinderGeometry(0.018, 0.022, 1.25, 6),
      lollipopPole: new THREE.CylinderGeometry(0.016, 0.018, 1.95, 6),
      lollipopSign: new THREE.CylinderGeometry(0.28, 0.28, 0.04, 16)
    };
    sharedGeos.earCup.rotateZ(Math.PI * 0.5);
    sharedGeos.gunBarrel.rotateX(Math.PI * 0.5);
    sharedGeos.tire.rotateZ(Math.PI * 0.5);
    sharedGeos.rim.rotateZ(Math.PI * 0.5);
    sharedGeos.tireStripe.rotateY(Math.PI * 0.5);
    sharedGeos.lollipopSign.rotateX(Math.PI * 0.5);
    return sharedGeos;
  }

  function makeCanvasTex(key, w, h, fn) {
    if (texCache[key]) return texCache[key];
    var c = document.createElement("canvas"); c.width = w; c.height = h;
    fn(c.getContext("2d"), w, h);
    var t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 4;
    t.userData = { keepShared: true };
    texCache[key] = t;
    return t;
  }

  function getLollipopTex(isGo) {
    return makeCanvasTex(isGo ? "lol_go" : "lol_stop", 128, 128, function (ctx, w, h) {
      ctx.fillStyle = isGo ? "#16a34a" : "#dc2626";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 8; ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.fillStyle = "#ffffff"; ctx.font = "900 40px Arial, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(isGo ? "GO!" : "STOP", w * 0.5, h * 0.54);
    });
  }

  function getPitBoxTex() {
    return makeCanvasTex("pit_box_mark_v3", 256, 512, function (ctx, w, h) {
      ctx.clearRect(0, 0, w, h);
      // Marco exterior amarillo de alta visibilidad + borde interior rojo FIA
      ctx.strokeStyle = "#facc15"; ctx.lineWidth = 14;
      ctx.strokeRect(12, 12, w - 24, h - 24);
      ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 6;
      ctx.strokeRect(26, 26, w - 52, h - 52);
      // Marcas transversales de detención de ruedas (eje delantero y trasero)
      ctx.fillStyle = "#facc15";
      ctx.fillRect(34, 96, 56, 12);
      ctx.fillRect(w - 90, 96, 56, 12);
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.fillRect(34, 114, w - 68, 5);
      ctx.fillRect(42, h - 118, w - 84, 5);
      // Líneas guía diagonales de entrada
      ctx.strokeStyle = "#facc15"; ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(28, h - 30); ctx.lineTo(68, h - 98);
      ctx.moveTo(w - 28, h - 30); ctx.lineTo(w - 68, h - 98);
      ctx.stroke();
      // Rótulo nítido
      ctx.fillStyle = "rgba(250,204,21,0.95)";
      ctx.font = "900 44px Arial, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("BOX", w * 0.5, h * 0.43);
      ctx.fillStyle = "#f8fafc";
      ctx.font = "900 24px monospace";
      ctx.fillText("PIT STOP 3.0s", w * 0.5, h * 0.55);
    });
  }

  function getPitSignTex(text, col) {
    return makeCanvasTex("psign_" + text, 256, 64, function (ctx, w, h) {
      ctx.fillStyle = "#0e1117"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = col || "#facc15"; ctx.fillRect(0, 0, w, 8); ctx.fillRect(0, h - 8, w, 8);
      ctx.fillStyle = "#ffffff"; ctx.font = "900 32px Arial, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(text, w * 0.5, h * 0.54);
    });
  }

  // Sonido sintético breve de pistola neumática F1 (Web Audio API)
  function playWheelGunSound() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!window._cmrPitAudioCtx) window._cmrPitAudioCtx = new AC();
      var ac = window._cmrPitAudioCtx;
      if (ac.state === "suspended") ac.resume();
      var now = ac.currentTime;
      var osc = ac.createOscillator();
      var gain = ac.createGain();
      var filt = ac.createBiquadFilter();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(1480, now + 0.08);
      osc.frequency.setValueAtTime(1320, now + 0.16);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.28);
      filt.type = "bandpass"; filt.frequency.setValueAtTime(1100, now); filt.Q.value = 2.2;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.30);
      osc.connect(filt); filt.connect(gain); gain.connect(ac.destination);
      osc.start(now); osc.stop(now + 0.32);
    } catch (e) {}
  }

  // Constructor de mecánico esculpido (misma calidad que copiloto, diseño distinto de boxes!)
  function buildPitMechanic(role) {
    var G = ensureGeos();
    var root = new THREE.Group();

    // Paleta diferenciada por rol (para distinguir a los que cambian ruedas del copiloto y entre sí!)
    var primaryHex = (role === "gunner") ? 0xd41c24 : ((role === "carrier") ? 0x1e2430 : ((role === "jack") ? 0xe8ecf2 : 0x0f172a));
    var accentHex  = (role === "gunner") ? 0xf8fafc : ((role === "carrier") ? 0xfacc15 : ((role === "jack") ? 0xd41c24 : 0x22c55e));
    var helmetHex  = (role === "carrier") ? 0x141820 : ((role === "jack") ? 0xd41c24 : 0x181d26);
    var visorHex   = (role === "carrier") ? 0xf59e0b : 0xfacc15; // visera dorada/ámbar distintiva de pit crew

    var suitMat   = new THREE.MeshStandardMaterial({ color: primaryHex, roughness: 0.72, metalness: 0.08 });
    var darkMat   = new THREE.MeshStandardMaterial({ color: 0x12161d, roughness: 0.82 });
    var accentMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.55 });
    var helmMat   = new THREE.MeshStandardMaterial({ color: helmetHex, roughness: 0.22, metalness: 0.45 });
    var visorMat  = new THREE.MeshStandardMaterial({ color: visorHex, roughness: 0.08, metalness: 0.88 });
    var padMat    = new THREE.MeshStandardMaterial({ color: 0x222834, roughness: 0.60, metalness: 0.25 });
    var metalMat  = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.30, metalness: 0.78 });

    var isCrouch = (role === "gunner");
    var hipY = isCrouch ? 0.56 : 0.86;

    // Piernas (agachado en rodilla para gunners, parado/semi-flexionado para carriers/jack/lollipop)
    for (var s = -1; s <= 1; s += 2) {
      var legGrp = new THREE.Group();
      legGrp.position.set(s * 0.11, hipY, 0);
      var thigh = new THREE.Mesh(G.legUp, darkMat);
      var shin  = new THREE.Mesh(G.legLo, darkMat);
      var knee  = new THREE.Mesh(G.kneePad, accentMat);
      var boot  = new THREE.Mesh(G.boot, padMat);
      if (isCrouch) {
        if (s > 0) {
          thigh.position.set(0, -0.06, 0.16); thigh.rotation.x = Math.PI * 0.42;
          knee.position.set(0, -0.14, 0.32);
          shin.position.set(0, -0.32, 0.30);
          boot.position.set(0, -0.52, 0.36);
        } else {
          thigh.position.set(0, -0.18, -0.02); thigh.rotation.x = 0.08;
          knee.position.set(0, -0.38, 0.02);
          shin.position.set(0, -0.46, -0.16); shin.rotation.x = Math.PI * 0.44;
          boot.position.set(0, -0.50, -0.34);
        }
      } else {
        thigh.position.set(0, -0.20, 0.04); thigh.rotation.x = 0.14;
        knee.position.set(0, -0.40, 0.09);
        shin.position.set(0, -0.60, 0.04); shin.rotation.x = -0.10;
        boot.position.set(0, -0.80, 0.08);
      }
      legGrp.add(thigh, shin, knee, boot);
      root.add(legGrp);
    }

    // Torso esculpido LatheGeometry + cinturón táctico + franja reflectiva
    var torso = new THREE.Group();
    torso.position.set(0, hipY, 0);
    torso.rotation.x = isCrouch ? 0.36 : (role === "jack" ? 0.24 : 0.08);
    var chest = new THREE.Mesh(G.torso, suitMat);
    var belt = new THREE.Mesh(G.belt, padMat); belt.position.y = 0.04;
    var stripe = new THREE.Mesh(G.stripe, accentMat); stripe.position.set(0, 0.28, 0.0);
    var shL = new THREE.Mesh(G.shoulder, accentMat); shL.position.set( 0.17, 0.36, 0);
    var shR = shL.clone(); shR.position.x = -0.17;
    torso.add(chest, belt, stripe, shL, shR);
    root.add(torso);

    // Casco integral de boxes (carbono + visera iridio ámbar/dorada + auriculares radio)
    var head = new THREE.Group();
    head.position.set(0, 0.56, 0.02);
    head.rotation.x = isCrouch ? -0.28 : 0.0;
    var shell = new THREE.Mesh(G.helmet, helmMat);
    var visor = new THREE.Mesh(G.visor, visorMat); visor.position.set(0, 0.01, 0.015);
    var earL = new THREE.Mesh(G.earCup, accentMat); earL.position.set( 0.11, -0.015, 0);
    var earR = earL.clone(); earR.position.x = -0.11;
    var crest = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.025, 0.20), accentMat); crest.position.set(0, 0.12, -0.01);
    head.add(shell, visor, earL, earR, crest);
    torso.add(head);

    // Brazos articulados
    var armL = new THREE.Group(); armL.position.set( 0.17, 0.35, 0);
    var armR = new THREE.Group(); armR.position.set(-0.17, 0.35, 0);
    function fillArm(ag) {
      var u = new THREE.Mesh(G.armUp, suitMat); u.position.set(0, -0.12, 0.04); u.rotation.x = -0.35;
      var l = new THREE.Mesh(G.armLo, darkMat); l.position.set(0, -0.24, 0.18); l.rotation.x = -1.15;
      var gl = new THREE.Mesh(G.glove, accentMat); gl.position.set(0, -0.26, 0.32);
      ag.add(u, l, gl);
    }
    fillArm(armL); fillArm(armR);
    torso.add(armL, armR);

    // Herramienta según rol
    var tool = null, ledMat = null, wheelMesh = null, jackPivot = null, lolMat = null;
    if (role === "gunner") {
      tool = new THREE.Group();
      tool.position.set(0, 0.08, 0.42);
      var gb = new THREE.Mesh(G.gunBody, darkMat);
      var gbar = new THREE.Mesh(G.gunBarrel, metalMat); gbar.position.z = 0.18;
      var gh = new THREE.Mesh(G.gunHandle, padMat); gh.position.set(0, -0.10, -0.04);
      ledMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
      var gled = new THREE.Mesh(G.gunLed, ledMat); gled.position.set(0, 0.07, -0.02);
      tool.add(gb, gbar, gh, gled);
      torso.add(tool);
    } else if (role === "carrier") {
      wheelMesh = new THREE.Group();
      wheelMesh.position.set(0, 0.04, 0.44);
      var tM = new THREE.Mesh(G.tire, darkMat);
      var rM = new THREE.Mesh(G.rim, metalMat);
      var sM1 = new THREE.Mesh(G.tireStripe, new THREE.MeshBasicMaterial({ color: 0xef4444 })); sM1.position.x = 0.155;
      var sM2 = sM1.clone(); sM2.position.x = -0.155;
      wheelMesh.add(tM, rM, sM1, sM2);
      torso.add(wheelMesh);
    } else if (role === "jack") {
      jackPivot = new THREE.Group();
      jackPivot.position.set(0, 0.06, 0.65);
      var jp = new THREE.Mesh(G.jackPad, accentMat);
      var jh = new THREE.Mesh(G.jackHandle, metalMat); jh.position.set(0, 0.56, -0.22); jh.rotation.x = 0.35;
      jackPivot.add(jp, jh);
      root.add(jackPivot);
    } else if (role === "lollipop") {
      var lPole = new THREE.Mesh(G.lollipopPole, metalMat);
      lPole.position.set(0.24, 0.98, 0.30);
      lolMat = new THREE.MeshBasicMaterial({ map: getLollipopTex(false) });
      var lSign = new THREE.Mesh(G.lollipopSign, [padMat, lolMat, lolMat]);
      lSign.position.set(0.24, 1.98, 0.30);
      root.add(lPole, lSign);
    }

    return { root: root, torso: torso, armL: armL, armR: armR, tool: tool, ledMat: ledMat, wheelMesh: wheelMesh, jackPivot: jackPivot, lolMat: lolMat, role: role };
  }

  function ensureHud() {
    if (state.hudEl) return;
    var el = document.createElement("div");
    el.id = "cmr-pitstop-hud";
    el.style.cssText = "position:fixed;top:54px;left:50%;transform:translateX(-50%);z-index:880;display:none;min-width:240px;background:rgba(10,12,18,0.92);border:1px solid rgba(250,204,21,0.55);border-left:4px solid #e02828;padding:10px 18px;font-family:var(--font-display,Arial,sans-serif);color:#fff;text-align:center;box-shadow:0 12px 32px rgba(0,0,0,0.65);pointer-events:none;";
    el.innerHTML = '<div style="font-size:11px;letter-spacing:0.18em;color:#facc15;font-weight:700;">PIT STOP // BOXES F1</div>' +
      '<div id="cmr-pit-timer" style="font-size:38px;font-weight:900;line-height:1.05;font-variant-numeric:tabular-nums;">0.00 s</div>' +
      '<div id="cmr-pit-phase" style="font-size:12px;letter-spacing:0.12em;color:#e2e8f0;margin:2px 0 6px;">CAMBIANDO RUEDAS...</div>' +
      '<div style="height:5px;background:rgba(255,255,255,0.14);width:100%;overflow:hidden;"><div id="cmr-pit-bar" style="height:100%;width:0%;background:#e02828;"></div></div>';
    document.body.appendChild(el);
    state.hudEl = el;
    state.hudTimerEl = el.querySelector("#cmr-pit-timer");
    state.hudPhaseEl = el.querySelector("#cmr-pit-phase");
    state.hudBarEl = el.querySelector("#cmr-pit-bar");
  }

  function resetCrewAndSignals() {
    if (state.mode === "stop" && state.lastCarVisual && state.lastCarVisual.bodyGroup && isFinite(state.baseBodyY)) {
      state.lastCarVisual.bodyGroup.position.y = state.baseBodyY;
    }
    for (var i = 0; i < state.crew.length; i++) {
      var m = state.crew[i];
      if (!m || !m.root) continue;
      m.root.position.x = m.baseX;
      m.root.position.z = m.baseZ;
      if (m.armL) m.armL.rotation.x = 0;
      if (m.armR) m.armR.rotation.x = 0;
      if (m.jackPivot) m.jackPivot.rotation.x = 0;
      if (m.wheelMesh) { m.wheelMesh.visible = true; m.wheelMesh.position.z = 0.44; }
    }
    for (var gi = 0; gi < state.gantryLights.length; gi++) state.gantryLights[gi].color.setHex(0x331414);
    if (state.lollipopMat) { state.lollipopMat.map = getLollipopTex(false); state.lollipopMat.needsUpdate = true; }
  }

  // Detiene cualquier secuencia activa y oculta el HUD SIN borrar la geometría/curva del circuito actual
  function reset() {
    resetCrewAndSignals();
    state.active = false;
    state.mode = "idle";
    state.pathDist = 0;
    state.autoSpeed = 0;
    state.timer = 0;
    state.cooldown = 0;
    state.lastCarVisual = null;
    if (state.hideHudTimer) { clearTimeout(state.hideHudTimer); state.hideHudTimer = null; }
    if (state.hudEl) state.hudEl.style.display = "none";
    if (state.hudBarEl) { state.hudBarEl.style.width = "0%"; state.hudBarEl.style.background = "#e02828"; }
    if (limiterEl) limiterEl.style.display = "none";
  }

  function clear() {
    reset();
    state.pathCurve = null;
    state.box = null;
    state.crew = [];
    state.gantryLights = [];
    state.lollipopMat = null;
  }

  function build(group, pitInfo) {
    clear();
    if (!group || !pitInfo) return;
    state.box = pitInfo;

    var grp = new THREE.Group();
    grp.position.set(pitInfo.x, pitInfo.y, pitInfo.z);
    grp.rotation.y = pitInfo.yaw;

    // 1. Pintura del cajón de boxes en el asfalto
    var mark = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 6.2),
      new THREE.MeshStandardMaterial({ map: getPitBoxTex(), roughness: 0.78, metalness: 0.02, transparent: true, alphaTest: 0.08, polygonOffset: true, polygonOffsetFactor: -4, depthWrite: false })
    );
    mark.rotation.set(-Math.PI * 0.5, 0, Math.PI);
    mark.position.y = 0.049;
    mark.receiveShadow = true;
    grp.add(mark);

    // 2. Pórtico aéreo de mangueras y semáforo de salida (F1 overhead gantry)
    var steelMat = new THREE.MeshStandardMaterial({ color: 0x1a1f28, roughness: 0.45, metalness: 0.65 });
    var locSide = -pitInfo.pitSide; // lado de los garajes en coords locales
    state.locSide = locSide;
    state.useWorldPath = !!(pitInfo.worldPathPts && pitInfo.worldPathPts.length >= 5);
    if (state.useWorldPath) {
      state.pathCurve = new THREE.CatmullRomCurve3(pitInfo.worldPathPts, false, "centripetal", 0.5);
    } else {
      state.pathCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-locSide * 9.2,  0, -168),
        new THREE.Vector3(-locSide * 5.8,  0, -112),
        new THREE.Vector3(-locSide * 2.2,  0, -82),
        new THREE.Vector3(0,               0, -54),
        new THREE.Vector3(0,               0,   0),
        new THREE.Vector3(0,               0,  54),
        new THREE.Vector3(-locSide * 2.2,  0,  78),
        new THREE.Vector3(-locSide * 5.8,  0, 104),
        new THREE.Vector3(-locSide * 9.2,  0, 152)
      ], false, "centripetal", 0.5);
    }
    state.pathLen = state.pathCurve.getLength();
    // Encontrar distancia exacta del cajón de boxes (b.x, b.z) sobre la curva (entrada es más larga que salida)
    var bestU = 0.5, bestD2 = Infinity;
    for (var su = 0; su <= 100; su++) {
      var uu = su / 100;
      var pp = state.pathCurve.getPointAt(uu);
      var wp = state.useWorldPath ? pp : localToWorld(pp.x, pp.z, pitInfo);
      var dd2 = (wp.x - pitInfo.x) * (wp.x - pitInfo.x) + (wp.z - pitInfo.z) * (wp.z - pitInfo.z);
      if (dd2 < bestD2) { bestD2 = dd2; bestU = uu; }
    }
    state.stopDist = bestU * state.pathLen;
    var post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 4.6, 0.24), steelMat);
    post.position.set(locSide * 3.10, 2.3, 0);
    var arm = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.22, 0.28), steelMat);
    arm.position.set(locSide * 0.25, 4.5, 0);
    var sign = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.68, 0.18), new THREE.MeshBasicMaterial({ map: getPitSignTex("BOX // 3.0s", "#facc15") }));
    sign.position.set(0, 4.5, 0.16);
    grp.add(post, arm, sign);
    // Mangueras neumáticas colgando del pórtico aéreo hacia los 4 pistoleros
    var hoseMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.75 });
    var hoseCorners = [[1.55, 1.35], [-1.55, 1.35], [1.55, -1.35], [-1.55, -1.35]];
    for (var hi = 0; hi < hoseCorners.length; hi++) {
      var hc = hoseCorners[hi];
      var hCrv = new THREE.CatmullRomCurve3([
        new THREE.Vector3(hc[0] * 0.85, 4.45, 0),
        new THREE.Vector3(hc[0] * 1.12, 2.75, hc[1] * 0.55),
        new THREE.Vector3(hc[0] * 0.96, 0.95, hc[1])
      ]);
      grp.add(new THREE.Mesh(new THREE.TubeGeometry(hCrv, 10, 0.022, 6, false), hoseMat));
    }

    for (var li = -1; li <= 1; li++) {
      var lMat = new THREE.MeshBasicMaterial({ color: 0x331414 });
      var lm = new THREE.Mesh(new THREE.CircleGeometry(0.14, 10), lMat);
      lm.position.set(li * 0.42, 4.02, -0.10);
      lm.rotation.y = Math.PI;
      grp.add(lm);
      state.gantryLights.push(lMat);
    }

    var isMobPit = !!(window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile());
    if (!window.CMR._mechShadowTex) {
      var msc = document.createElement("canvas"); msc.width = 64; msc.height = 64;
      var msx = msc.getContext("2d");
      var msg = msx.createRadialGradient(32, 32, 4, 32, 32, 30);
      msg.addColorStop(0.0, "rgba(0,0,0,0.68)");
      msg.addColorStop(0.55, "rgba(0,0,0,0.28)");
      msg.addColorStop(1.0, "rgba(0,0,0,0.0)");
      msx.fillStyle = msg; msx.fillRect(0, 0, 64, 64);
      window.CMR._mechShadowTex = new THREE.CanvasTexture(msc);
      window.CMR._mechShadowTex.userData = { keepShared: true };
    }
    var mechShMat = new THREE.MeshBasicMaterial({ map: window.CMR._mechShadowTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    var mechShGeo = new THREE.PlaneGeometry(0.95, 0.95);

    // 3. Crear los 11 mecánicos esculpidos alrededor del cajón (omitido si _noPeople está activo)
    var noPeoplePit = !!(window.CMR && window.CMR._noPeople);
    if (!noPeoplePit) {
    function addMember(role, bx, bz, yaw, ax, az) {
      var m = buildPitMechanic(role);
      var sh = new THREE.Mesh(mechShGeo, mechShMat);
      sh.rotation.x = -Math.PI * 0.5;
      sh.position.y = 0.015;
      m.root.add(sh);
      // Sombra de contacto cubierta por el decal AO (_mechShadowTex) para mantener 60 FPS de noche
      m.baseX = bx; m.baseZ = bz; m.actX = ax; m.actZ = az; m.baseYaw = yaw;
      m.root.position.set(bx, 0.04, bz);
      m.root.rotation.y = yaw;
      grp.add(m.root);
      state.crew.push(m);
      if (role === "lollipop") state.lollipopMat = m.lolMat;
    }

    // 4 Gunners (separados lo justo para no clavarse en la carrocería!)
    addMember("gunner",  2.35,  1.35, -Math.PI * 0.5,  1.88,  1.35);
    addMember("gunner", -2.35,  1.35,  Math.PI * 0.5, -1.88,  1.35);
    addMember("gunner",  2.35, -1.35, -Math.PI * 0.5,  1.88, -1.35);
    addMember("gunner", -2.35, -1.35,  Math.PI * 0.5, -1.88, -1.35);

    // 4 Tire Carriers (con neumáticos slick nuevos, detrás de los gunners)
    addMember("carrier",  2.75,  2.15, -Math.PI * 0.62,  2.26,  1.76);
    addMember("carrier", -2.75,  2.15,  Math.PI * 0.62, -2.26,  1.76);
    addMember("carrier",  2.75, -2.15, -Math.PI * 0.38,  2.26, -1.76);
    addMember("carrier", -2.75, -2.15,  Math.PI * 0.38, -2.26, -1.76);

    // 2 Jackmen: esperan A UN COSTADO del carril (el auto NUNCA los atraviesa!) y entran solo cuando el auto frenó
    addMember("jack", locSide * 1.95,  3.45, Math.PI, 0,  3.10);
    addMember("jack", locSide * 1.95, -3.45, 0,       0, -3.10);

    // 1 Lollipop / jefe de salida (siempre al costado)
    addMember("lollipop", -locSide * 2.05, 3.65, Math.PI + locSide * 0.25, -locSide * 2.05, 3.65);

    // 4. Mecánicos adicionales esculpidos en garajes vecinos (pegados a la pared de garajes)
    var idleRoles = ["carrier", "gunner", "jack"];
    for (var gOff = -3; gOff <= 3; gOff++) {
      if (gOff === 0) continue;
      var im = buildPitMechanic(idleRoles[(gOff + 3) % idleRoles.length]);
      im.root.position.set(locSide * 3.15, 0.04, gOff * 14.0);
      im.root.rotation.y = (locSide > 0) ? -Math.PI * 0.5 : Math.PI * 0.5;
      grp.add(im.root);
    }
    } // fin if (!noPeoplePit)

    group.add(grp);
  }

  function isActive() { return state.active || state.mode !== "idle"; }
  function isAutopilot() { return state.mode !== "idle"; }
  function isStopped() { return state.mode === "stop"; }

  var limiterEl = null;
  function updateLimiter(inPitLane, physics) {
    if (!limiterEl) {
      limiterEl = document.createElement("div");
      limiterEl.id = "cmr-pit-limiter";
      limiterEl.style.cssText = "position:fixed;top:52px;left:50%;transform:translateX(-50%);z-index:875;display:none;background:rgba(202,138,4,0.92);color:#0a0c10;font-family:var(--font-display,Arial,sans-serif);font-size:12px;font-weight:900;letter-spacing:0.14em;padding:4px 12px;border:1px solid #fef08a;pointer-events:none;";
      limiterEl.textContent = "PIT LIMITER · 60 KM/H";
      document.body.appendChild(limiterEl);
    }
    var show = !!(inPitLane && state.mode === "idle");
    limiterEl.style.display = show ? "block" : "none";
    if (show && physics && physics.vel) {
      var maxMs = 60 / 3.6;
      var spd = Math.hypot(physics.vel.x, physics.vel.z);
      if (spd > maxMs) {
        // Frenado progresivo suave en lugar de corte seco en 1 cuadro
        var nextLim = Math.max(maxMs, spd - 22.0 * (1 / 60));
        var sc = nextLim / spd;
        physics.vel.x *= sc;
        physics.vel.z *= sc;
        physics.speedMs = nextLim;
        physics.speedKmh = nextLim * 3.6;
      }
    }
  }

  function localToWorld(lx, lz, b) {
    // local +X = -b.right, local +Z = b.tan
    return {
      x: b.x - b.rightX * lx + b.tanX * lz,
      z: b.z - b.rightZ * lx + b.tanZ * lz
    };
  }

  function applyCarPose(physics, wx, wz, yaw, spdMs, steerVis, input) {
    physics.pos.x = wx;
    physics.pos.z = wz;
    physics.heading = yaw;
    if (physics.quat) {
      _pitEuler.set(0, yaw, 0, "YXZ");
      physics.quat.setFromEuler(_pitEuler);
    }
    var fx = Math.sin(yaw), fz = Math.cos(yaw);
    physics.vel.x = fx * spdMs;
    physics.vel.z = fz * spdMs;
    physics.speedMs = spdMs;
    physics.speedKmh = spdMs * 3.6;
    physics.yawRate = 0;
    var rw = (physics.spec && physics.spec.wheelRadius) ? physics.spec.wheelRadius : 0.34;
    if (physics.wheels) {
      var om = spdMs / rw;
      for (var wi = 0; wi < physics.wheels.length; wi++) physics.wheels[wi].omega = om;
    }
    var idleR = (physics.spec && physics.spec.idleRpm) ? physics.spec.idleRpm : 1150;
    physics.rpm = idleR + (spdMs / PIT_SPEED_MS) * 1850;
    if (physics.gear !== undefined && physics.gear < 0) physics.gear = 1;
    if (input) {
      input.brake = spdMs < 0.2 ? 1.0 : 0.0;
      input.handbrake = 0.0;
      input.steer = Math.max(-1, Math.min(1, steerVis || 0));
    }
  }

  function startPitStop(physics, carVisual) {
    var b = state.box;
    state.active = true;
    state.mode = "stop";
    state.timer = 0;
    state.gunPlayed1 = false;
    state.gunPlayed2 = false;
    state.holdX = b.x;
    state.holdZ = b.z;
    state.holdYaw = b.yaw;
    var sp = physics.spec || {};
    state.carHW = Math.max(1.05, (sp.trackWidth || 1.85) * 0.5 + 0.18);
    state.carHL = Math.max(2.35, (sp.wheelbase || 2.75) * 0.5 + 0.95);
    state.autoSpeed = 0;
    state.lastCarVisual = carVisual || null;
    if (carVisual && carVisual.bodyGroup) state.baseBodyY = carVisual.bodyGroup.position.y;
    ensureHud();
    if (state.hideHudTimer) { clearTimeout(state.hideHudTimer); state.hideHudTimer = null; }
    state.hudEl.style.display = "block";
    state.hudEl.style.borderLeftColor = "#e02828";
    state.hudBarEl.style.background = "#e02828";
    for (var ri = 0; ri < state.crew.length; ri++) {
      var rm = state.crew[ri];
      if (rm.role === "gunner") rm.actX = (rm.baseX > 0 ? 1 : -1) * (state.carHW + 0.55);
      else if (rm.role === "carrier") rm.actX = (rm.baseX > 0 ? 1 : -1) * (state.carHW + 0.92);
      else if (rm.role === "jack") rm.actZ = (rm.baseZ > 0 ? 1 : -1) * (state.carHL + 0.72);
      if (rm.wheelMesh) { rm.wheelMesh.visible = true; rm.wheelMesh.position.z = 0.44; }
      if (rm.ledMat) rm.ledMat.color.setHex(0xf59e0b);
      rm.armL.rotation.x = 0; rm.armR.rotation.x = 0;
      if (rm.jackPivot) rm.jackPivot.rotation.x = 0;
    }
    for (var i = 0; i < state.gantryLights.length; i++) state.gantryLights[i].color.setHex(0xff2424);
    if (state.lollipopMat) { state.lollipopMat.map = getLollipopTex(false); state.lollipopMat.needsUpdate = true; }
  }

  function update(dt, physics, input, carVisual) {
    if (!state.box || !physics) return;
    if (state.cooldown > 0) state.cooldown = Math.max(0, state.cooldown - dt);

    var b = state.box;
    if (state.mode === "idle") {
      if (state.cooldown <= 0 && state.pathCurve) {
        var dx = physics.pos.x - b.x;
        var dz = physics.pos.z - b.z;
        var along = dx * b.tanX + dz * b.tanZ;
        var across = dx * b.rightX + dz * b.rightZ; // + = hacia garajes
        var locX = -across * b.pitSide; // en coords locales de pitGrp
        // 1) Detección en la rampa o recta de entrada a boxes -> activa Piloto Automático!
        var onPitRamp = (along >= -166 && along <= -54 && across * b.pitSide > -7.8 && across * b.pitSide < 5.2);
        var onPitStraight = (along > -54 && along <= -4 && Math.abs(across) < 3.8);
        if (onPitRamp || onPitStraight) {
          var fwdDot = Math.sin(physics.heading || 0) * b.tanX + Math.cos(physics.heading || 0) * b.tanZ;
          if (fwdDot > 0.25) {
            state.mode = "entry";
            state.active = true;
            state.autoSpeed = Math.max(4.0, physics.speedMs || 0);
            state.entryBlend = 0.0;
            state.entryStartX = physics.pos.x;
            state.entryStartZ = physics.pos.z;
            state.entryStartYaw = physics.heading || 0;
            // Buscar el punto real más cercano sobre la curva de entrada para evitar saltos laterales
            var bestEd = 0, bestED2 = Infinity;
            var maxStopD = (state.stopDist || state.pathLen * 0.5) - 2.0;
            for (var es = 0; es <= 48; es++) {
              var eu = (es / 48) * (maxStopD / Math.max(1, state.pathLen));
              var ep = state.pathCurve.getPointAt(Math.max(0, Math.min(1, eu)));
              var ewp = state.useWorldPath ? ep : localToWorld(ep.x, ep.z, b);
              var ed2 = (ewp.x - physics.pos.x) * (ewp.x - physics.pos.x) + (ewp.z - physics.pos.z) * (ewp.z - physics.pos.z);
              if (ed2 < bestED2) { bestED2 = ed2; bestEd = eu * state.pathLen; }
            }
            state.pathDist = Math.max(0, Math.min(maxStopD, bestEd));
            ensureHud();
            if (state.hideHudTimer) { clearTimeout(state.hideHudTimer); state.hideHudTimer = null; }
            state.hudEl.style.display = "block";
            state.hudEl.style.borderLeftColor = "#facc15";
            state.hudBarEl.style.background = "#facc15";
            state.hudTimerEl.textContent = "AUTO";
            state.hudPhaseEl.textContent = "PILOTO AUTOMÁTICO · ENTRANDO A BOXES";
            return;
          }
        }
        // 2) Respaldo: llegada directa al cajón de boxes
        if (physics.speedKmh < 68 && Math.abs(along) < 5.5 && Math.abs(across) < 2.6) {
          startPitStop(physics, carVisual);
        }
      }
      return;
    }

    // Piloto automático: ENTRADA o SALIDA (ritmo ágil hasta el cajón, sin arrastrarse al final)
    if (state.mode === "entry" || state.mode === "exit") {
      var halfLen = state.stopDist || (state.pathLen * 0.5);
      var targetSpd = (state.mode === "entry") ? PIT_AUTO_ENTRY_MS : PIT_AUTO_EXIT_MS;
      var remIn = 0;
      if (state.mode === "entry") {
        remIn = Math.max(0, halfLen - state.pathDist);
        if (remIn <= 10) {
          targetSpd = Math.max(6.2, PIT_SPEED_MS * (remIn / 10));
        } else if (remIn < 22) {
          targetSpd = PIT_SPEED_MS + (PIT_AUTO_ENTRY_MS - PIT_SPEED_MS) * ((remIn - 10) / 12);
        }
      } else {
        var distOut = Math.max(0, state.pathDist - halfLen);
        if (distOut < 8) targetSpd = Math.max(7.5, PIT_AUTO_EXIT_MS * (distOut / 8));
      }
      var curSpd = (state.autoSpeed > 0 || state.mode === "exit") ? state.autoSpeed : (physics.speedMs || 0);
      var nextSpd;
      if (state.mode === "entry" && curSpd > targetSpd) {
        var maxDecel = (remIn < 14) ? 22.0 : 20.0;
        nextSpd = Math.max(targetSpd, curSpd - maxDecel * dt);
      } else {
        var accel = (targetSpd > curSpd) ? 9.0 : 10.0;
        nextSpd = curSpd + (targetSpd - curSpd) * Math.min(1, dt * accel);
      }
      state.autoSpeed = nextSpd;
      state.pathDist += nextSpd * dt;

      if (state.mode === "entry" && state.pathDist >= halfLen - 0.6) {
        state.pathDist = halfLen;
        startPitStop(physics, carVisual);
        return;
      }
      if (state.mode === "exit" && state.pathDist >= state.pathLen - 0.8) {
        state.mode = "idle";
        state.active = false;
        state.cooldown = 18.0;
        if (state.hudEl) {
          state.hudPhaseEl.textContent = "CONTROL DEVUELTO · ¡A FONDO!";
          state.hudEl.style.borderLeftColor = "#22c55e";
          if (state.hideHudTimer) clearTimeout(state.hideHudTimer);
          state.hideHudTimer = setTimeout(function () {
            state.hideHudTimer = null;
            if (state.hudEl && state.mode === "idle") state.hudEl.style.display = "none";
          }, 1200);
        }
        return;
      }

      var uNow = Math.max(0, Math.min(1, state.pathDist / state.pathLen));
      var uAhead = Math.min(1, uNow + 0.015);
      var pNow = state.pathCurve.getPointAt(uNow);
      var tNow = state.pathCurve.getTangentAt(uNow);
      var tAhead = state.pathCurve.getTangentAt(uAhead);
      var wPos = state.useWorldPath ? { x: pNow.x, z: pNow.z } : localToWorld(pNow.x, pNow.z, b);
      var wTanX = state.useWorldPath ? tNow.x : (-b.rightX * tNow.x + b.tanX * tNow.z);
      var wTanZ = state.useWorldPath ? tNow.z : (-b.rightZ * tNow.x + b.tanZ * tNow.z);
      var yaw = Math.atan2(wTanX, wTanZ);
      var steerVis = (Math.atan2(tAhead.x, tAhead.z) - Math.atan2(tNow.x, tNow.z)) * 4.0;
      var outX = wPos.x, outZ = wPos.z, outYaw = yaw;
      if (state.mode === "entry" && (state.entryBlend || 0) < 1.0) {
        state.entryBlend = Math.min(1.0, (state.entryBlend || 0) + dt / 0.65);
        var smB = state.entryBlend * state.entryBlend * (3.0 - 2.0 * state.entryBlend);
        outX = state.entryStartX + (wPos.x - state.entryStartX) * smB;
        outZ = state.entryStartZ + (wPos.z - state.entryStartZ) * smB;
        var dyB = yaw - state.entryStartYaw;
        while (dyB > Math.PI) dyB -= Math.PI * 2;
        while (dyB < -Math.PI) dyB += Math.PI * 2;
        outYaw = state.entryStartYaw + dyB * smB;
      }
      applyCarPose(physics, outX, outZ, outYaw, nextSpd, steerVis, input);

      if (state.hudEl) {
        state.hudTimerEl.textContent = Math.round(nextSpd * 3.6) + " KM/H";
        state.hudBarEl.style.width = (uNow * 100).toFixed(1) + "%";
        state.hudPhaseEl.textContent = (state.mode === "entry") ? "PILOTO AUTOMÁTICO · ENTRANDO A BOXES" : "PILOTO AUTOMÁTICO · SALIENDO DE BOXES";
      }
      return;
    }

    // Durante el Pit Stop: sostener el auto y animar a los 11 mecánicos
    state.timer += dt;
    var t = state.timer;

    var alignK = Math.min(1, dt * 10);
    physics.pos.x += (state.holdX - physics.pos.x) * alignK;
    physics.pos.z += (state.holdZ - physics.pos.z) * alignK;
    if (state.box && physics.pos.y < state.box.y - 0.08) physics.pos.y = state.box.y + 0.05;
    var yawDiff = state.holdYaw - (physics.heading || 0);
    while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
    while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
    physics.heading = (physics.heading || 0) + yawDiff * alignK;
    if (physics.quat) {
      _pitEuler.set(0, physics.heading, 0, "YXZ");
      physics.quat.setFromEuler(_pitEuler);
    }
    physics.vel.x = 0; physics.vel.z = 0;
    physics.speedMs = 0; physics.speedKmh = 0; physics.yawRate = 0;
    if (physics.gear !== undefined) physics.gear = 1;
    if (physics.wheels) {
      for (var wi = 0; wi < physics.wheels.length; wi++) physics.wheels[wi].omega = 0;
    }
    if (input) {
      input.brake = 1.0; input.handbrake = 1.0; input.steer = 0.0;
      if (input.throttle > 0.05) {
        var idleR = (physics.spec && physics.spec.idleRpm) ? physics.spec.idleRpm : 1150;
        var maxR = (physics.spec && physics.spec.redlineRpm) ? physics.spec.redlineRpm * 0.72 : 5800;
        physics.rpm = Math.min(maxR, Math.max(idleR, (physics.rpm || idleR) + dt * 9000 * input.throttle));
      }
    }

    // Factor de acercamiento de la tripulación (0 = espera, 1 = trabajando en el auto)
    var blend = (t < 0.35) ? (t / 0.35) : ((t < 2.65) ? 1.0 : Math.max(0, 1 - (t - 2.65) / 0.30));
    var lift = (t > 0.25 && t < 2.75) ? Math.sin(Math.min(1, (t - 0.25) / 0.25) * Math.PI * 0.5) * (t > 2.55 ? Math.max(0, 1 - (t - 2.55) / 0.20) : 1.0) : 0.0;
    if (carVisual && carVisual.bodyGroup) {
      carVisual.bodyGroup.position.y = state.baseBodyY + lift * 0.14;
    }

    // Sonidos de pistola neumática
    if (!state.gunPlayed1 && t >= 0.42) { state.gunPlayed1 = true; playWheelGunSound(); }
    if (!state.gunPlayed2 && t >= 2.02) { state.gunPlayed2 = true; playWheelGunSound(); }

    // Animar cada mecánico
    var isGun1 = (t >= 0.38 && t <= 1.15);
    var isSwap = (t > 1.15 && t <= 1.98);
    var isGun2 = (t > 1.98 && t <= 2.62);
    for (var ci = 0; ci < state.crew.length; ci++) {
      var m = state.crew[ci];
      m.root.position.x = m.baseX + (m.actX - m.baseX) * blend;
      m.root.position.z = m.baseZ + (m.actZ - m.baseZ) * blend;
      if (m.role === "gunner") {
        var vib = (isGun1 || isGun2) ? Math.sin(t * 75 + ci) * 0.025 : 0;
        if (m.tool) m.tool.position.z = 0.42 + vib;
        if (m.ledMat) m.ledMat.color.setHex(t > 2.55 ? 0x22c55e : ((isGun1 || isGun2) ? 0xf59e0b : 0x64748b));
        m.armL.rotation.x = (t > 2.68) ? -1.4 : vib * 4;
        m.armR.rotation.x = (t > 2.68) ? -1.4 : vib * 4;
      } else if (m.role === "carrier" && m.wheelMesh) {
        var wSlide = isSwap ? Math.sin(((t - 1.15) / 0.83) * Math.PI) * 0.28 : 0;
        m.wheelMesh.position.z = 0.44 + wSlide;
        m.wheelMesh.visible = (t < 2.05);
      } else if (m.role === "jack" && m.jackPivot) {
        m.jackPivot.rotation.x = lift * -0.45;
      }
    }

    // Actualizar HUD
    if (state.hudEl) {
      state.hudTimerEl.textContent = Math.min(PIT_DURATION, t).toFixed(2) + " s";
      state.hudBarEl.style.width = Math.min(100, (t / PIT_DURATION) * 100).toFixed(1) + "%";
      if (t < 0.38) state.hudPhaseEl.textContent = "LEVANTANDO AUTO...";
      else if (isGun1) state.hudPhaseEl.textContent = "AFLOJANDO TUERCAS...";
      else if (isSwap) state.hudPhaseEl.textContent = "CAMBIANDO 4 RUEDAS...";
      else if (isGun2) state.hudPhaseEl.textContent = "APRETANDO TUERCAS...";
      else state.hudPhaseEl.textContent = "¡LISTO! PREPARATE...";
    }

    // Finalizar a los 3.0 segundos -> pasar a Piloto Automático de SALIDA!
    if (t >= PIT_DURATION) {
      state.mode = "exit";
      state.autoSpeed = 0;
      state.pathDist = state.stopDist || (state.pathLen * 0.5);
      if (carVisual && carVisual.bodyGroup) carVisual.bodyGroup.position.y = state.baseBodyY;
      for (var fi = 0; fi < state.crew.length; fi++) {
        var fm = state.crew[fi];
        fm.root.position.x = fm.baseX; fm.root.position.z = fm.baseZ;
        fm.armL.rotation.x = 0; fm.armR.rotation.x = 0;
        if (fm.jackPivot) fm.jackPivot.rotation.x = 0;
        if (fm.wheelMesh) { fm.wheelMesh.visible = true; fm.wheelMesh.position.z = 0.44; }
      }
      if (window.CMR.DamageSystem && window.CMR.DamageSystem.repairAll) window.CMR.DamageSystem.repairAll(false);
      if (carVisual && carVisual.cleanDirt) carVisual.cleanDirt();
      for (var gi = 0; gi < state.gantryLights.length; gi++) state.gantryLights[gi].color.setHex(0x22c55e);
      if (state.lollipopMat) { state.lollipopMat.map = getLollipopTex(true); state.lollipopMat.needsUpdate = true; }
      if (state.hudEl) {
        state.hudTimerEl.textContent = "3.00 s";
        state.hudPhaseEl.textContent = "¡LISTO! SALIENDO EN AUTO...";
        state.hudEl.style.borderLeftColor = "#22c55e";
        state.hudBarEl.style.background = "#22c55e";
      }
    }
  }

  window.CMR.PitStopHD = {
    build: build,
    reset: reset,
    clear: clear,
    dispose: clear,
    update: update,
    updateLimiter: updateLimiter,
    isActive: isActive,
    isAutopilot: isAutopilot,
    isStopped: isStopped
  };
})();
