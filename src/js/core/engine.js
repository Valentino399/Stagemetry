/* ==========================================================
   CMR 04 PRO v2 — Motor 3D Principal (Loop 240Hz + Telemetría Pro)
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var scene, camera, renderer, sunLight;
  var physics, camRig, track, carVisual, textures;
  var splitActive = false;
  var physics2 = null, camRig2 = null, camera2 = null, carVisual2 = null;
  var startHold2X = 0, startHold2Z = 0;
  var savedSplitPixelRatio = null;
  var savedSplitShadowAuto = null;
  var savedSplitShadowEnabled = null;
  var savedSplitSunCast = null;
  var savedSplitShadowSize = null;
  var savedSplitFogDensity = null;
  var splitShadowsWanted = false;
  var splitResMode = "hd"; // hd | auto | perf
  var splitDrsPr = 1.0, splitDrsAccum = 0, splitDrsFrames = 0, splitDrsCool = 0, splitDrsHigh = 0;
  var viewW = window.innerWidth || 1280, viewH = Math.max(1, window.innerHeight || 720);
  var _framePayload = { dt: 0, simDt: 0, physics: null, input: null, trackInfo: null };
  var _ctxApi = null;
  var accumulator = 0;
  var lastTime = 0;
  var paused = false;
  var offTrackCooldown = 0;
  var startHoldActive = false;
  var startHoldX = 0, startHoldZ = 0;
  var photoModeActive = false;
  var photoCamera = null;
  var replayModeActive = false;
  var replayCamera = null;
  var flashbackModeActive = false;
  var contextLost = false;
  var lastTrackInfo = null;
  var lastTrackInfo2 = null;

  var lap = 1, lapTime = 0, bestLap = null, lastProg = 0, passedHalf = false;
  var fpsFrames = 0, fpsAccum = 0, currentFps = 60;
  var shadowFrameTick = 0;
  var drsAccum = 0, drsFrames = 0, drsLowStreak = 0, drsHighStreak = 0, drsScale = 1.0, drsCooldown = 0;
  var panicAccum = 0, panicFrames = 0;
  var bootGovAccum = 0, bootGovFrames = 0, bootGovDone = false;
  var _hudMeta = { lap: 1, lapTime: 0, bestLap: null, fps: 60 };
  var _staticHudInput = { throttle: 0, brake: 0, handbrake: 0, steer: 0 };

  // Polvo base liviano (Parte 2 añade huellas 4x4, piedritas y chispas)
  var dustPool = [], dustCursor = 0;

  var dom = {};
  function cacheDom() {
    var ids = [
      "hud-lap", "hud-time", "hud-best", "hud-progress",
      "hud-surface", "hud-cam-name", "hud-gear-mode",
      "hud-fps", "hud-input-mode", "hud-toast",
      "hud-rpm-fill", "hud-gear", "hud-speed", "hud-rpm", "hud-turbo",
      "hud-thr", "hud-brk", "hud-hbk",
      "telemetry-panel", "controls-help",
      "tel-slip", "tel-g", "tel-pr", "tel-contact", "tel-mode", "tel-abs", "tel-boost", "tel-air", "g-dot"
    ];
    var wKeys = ["fl", "fr", "rl", "rr"];
    for (var w = 0; w < wKeys.length; w++) {
      ids.push("pw-" + wKeys[w], "pw-" + wKeys[w] + "-load", "pw-" + wKeys[w] + "-susp",
               "pw-" + wKeys[w] + "-mm", "pw-" + wKeys[w] + "-slip");
    }
    for (var i = 0; i < ids.length; i++) dom[ids[i]] = document.getElementById(ids[i]);
  }

  var toastTimer = null;
  // v5.0 — Libera de la memoria de video las geometrías, materiales y texturas de un
  // objeto que sale de escena (antes, cada cambio de auto dejaba ~160 geometrías vivas).
  // Si otro objeto comparte el recurso, Three.js lo vuelve a subir al usarlo.
  function releaseObjectGpuResources(root) {
    if (!root || !root.traverse) return;
    var geos = {}, mats = {}, texs = {};
    root.traverse(function (o) {
      if (o.geometry && o.geometry.uuid) geos[o.geometry.uuid] = o.geometry;
      var ml = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      for (var i = 0; i < ml.length; i++) {
        var m = ml[i];
        if (!m || !m.uuid) continue;
        mats[m.uuid] = m;
        for (var key in m) {
          var tv = m[key];
          if (key === "envMap" || !tv || !tv.isTexture) continue;
          if ((tv.userData && tv.userData.keepShared) || tv === window.CMR._carContactShadowTex) continue;
          texs[tv.uuid] = tv;
        }
      }
    });
    var id;
    for (id in geos) { try { geos[id].dispose(); } catch (e1) {} }
    for (id in mats) { try { mats[id].dispose(); } catch (e2) {} }
    for (id in texs) { try { texs[id].dispose(); } catch (e3) {} }
  }

  function showToast(msg) {
    if (!dom["hud-toast"]) return;
    dom["hud-toast"].textContent = msg;
    dom["hud-toast"].classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { dom["hud-toast"].classList.add("hidden"); }, 1800);
  }

  function formatTime(sec) {
    if (sec === null || sec === undefined || isNaN(sec)) return "--:--.--";
    var m = Math.floor(sec / 60);
    var s = Math.floor(sec % 60);
    var cs = Math.floor((sec - Math.floor(sec)) * 100);
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s + "." + (cs < 10 ? "0" : "") + cs;
  }

  function initDustPool() {
    var geo = new THREE.SphereGeometry(0.30, 6, 5);
    for (var i = 0; i < 80; i++) {
      var mat = new THREE.MeshBasicMaterial({ color: 0xc2935b, transparent: true, opacity: 0, depthWrite: false });
      var mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      scene.add(mesh);
      dustPool.push({ mesh: mesh, vel: new THREE.Vector3(), life: 0, maxLife: 0.55 });
    }
  }

  function spawnDust(pos, vel, colorHex, intensity) {
    var p = dustPool[dustCursor];
    dustCursor = (dustCursor + 1) % dustPool.length;
    p.mesh.position.copy(pos);
    p.mesh.material.color.setHex(colorHex);
    p.mesh.material.opacity = Math.min(0.50, 0.20 + intensity * 0.28);
    p.mesh.scale.setScalar(0.5 + Math.random() * 0.4);
    p.mesh.visible = true;
    p.vel.set(vel.x * 0.14 + (Math.random() - 0.5) * 2.0, 1.1 + Math.random() * 1.3, vel.z * 0.14 + (Math.random() - 0.5) * 2.0);
    p.life = 0.001;
    p.maxLife = 0.42 + Math.random() * 0.30;
  }

  function updateDust(dt) {
    for (var i = 0; i < dustPool.length; i++) {
      var p = dustPool[i];
      if (p.life <= 0) continue;
      p.life += dt;
      if (p.life >= p.maxLife) { p.life = 0; p.mesh.visible = false; continue; }
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.scale.addScalar(dt * 2.2);
      p.mesh.material.opacity = (1 - p.life / p.maxLife) * 0.38;
    }
  }

  // v6.2.39 — Alcance dinámico de cámara desde presupuesto del perfil (farDay / farAdverse, sin piso fijo de 1180 m)
  function syncCameraFar() {
    if (!camera) return;
    var wCur = (window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrent) ? window.CMR.WeatherSystem.getCurrent() : null;
    var isAdverse = !!(wCur && (wCur.time === "night" || wCur.precip !== "none" || wCur.cond === "fog" || wCur.cond === "storm"));
    var farBudget = (window.CMR.Perf && window.CMR.Perf.budget)
      ? window.CMR.Perf.budget(isAdverse ? "farAdverse" : "farDay")
      : (isAdverse ? 700 : 840);
    var far = splitActive ? Math.min(farBudget || 700, 580) : Math.max(360, farBudget || 700);
    if (camera.far !== far) { camera.far = far; camera.updateProjectionMatrix(); }
    if (camera2 && camera2.far !== far) { camera2.far = far; camera2.updateProjectionMatrix(); }
  }

  function renderMainFrame() {
    if (!renderer || !scene || !camera) return;
    var w = viewW, h = viewH;
    renderer.setRenderTarget(null);
    if (splitActive && camera2 && camRig2) {
      var hh = Math.max(1, Math.floor(h * 0.5));
      var topH = h - hh;
      var aspTop = w / Math.max(1, topH);
      var aspBot = w / Math.max(1, hh);
      var m1 = (camRig && camRig.getMode) ? camRig.getMode().id : "chase";
      var m2 = (camRig2 && camRig2.getMode) ? camRig2.getMode().id : "chase";

      renderer.setScissorTest(true);

      // Evitar renderizar el shadowMap dos veces en el mismo frame (autoUpdate se desactiva en 2P)
      var prevAutoSh = renderer.shadowMap ? renderer.shadowMap.autoUpdate : false;
      if (renderer.shadowMap) renderer.shadowMap.autoUpdate = false;

      // --- Pass 1: P1 (TOP half) ---
      if (Math.abs(camera.aspect - aspTop) > 0.002) { camera.aspect = aspTop; camera.updateProjectionMatrix(); }
      if (carVisual && carVisual.setCockpitViewForPass) carVisual.setCockpitViewForPass(m1 === "cockpit");
      if (carVisual2 && carVisual2.setCockpitViewForPass) carVisual2.setCockpitViewForPass(false);
      if (window.CMR.SkyDome && window.CMR.SkyDome.updateFollow) window.CMR.SkyDome.updateFollow(camera, 0);
      if (window.CMR.HorizonWorld && window.CMR.HorizonWorld.updateFollow) window.CMR.HorizonWorld.updateFollow(camera, 0);
      if (window.CMR.WeatherSystem && window.CMR.WeatherSystem.syncForCamera) window.CMR.WeatherSystem.syncForCamera(camera);
      if (window.CMR.StageManager && window.CMR.StageManager.syncTunnelLights && physics) window.CMR.StageManager.syncTunnelLights(physics);
      if (window.CMR.CircuitDetailsHD && window.CMR.CircuitDetailsHD.syncLightsForCamera) window.CMR.CircuitDetailsHD.syncLightsForCamera(camera);
      if (window.CMR.LightPool && window.CMR.LightPool.flush) window.CMR.LightPool.flush(camera.position.x, camera.position.z);
      renderer.setViewport(0, hh, w, topH);
      renderer.setScissor(0, hh, w, topH);
      renderer.render(scene, camera);

      // --- Pass 2: P2 (BOTTOM half) — reutiliza el mismo shadowMap ---
      if (renderer.shadowMap) renderer.shadowMap.needsUpdate = false;
      if (Math.abs(camera2.aspect - aspBot) > 0.002) { camera2.aspect = aspBot; camera2.updateProjectionMatrix(); }
      if (carVisual && carVisual.setCockpitViewForPass) carVisual.setCockpitViewForPass(false);
      if (carVisual2 && carVisual2.setCockpitViewForPass) carVisual2.setCockpitViewForPass(m2 === "cockpit");
      if (window.CMR.SkyDome && window.CMR.SkyDome.updateFollow) window.CMR.SkyDome.updateFollow(camera2, 0);
      if (window.CMR.HorizonWorld && window.CMR.HorizonWorld.updateFollow) window.CMR.HorizonWorld.updateFollow(camera2, 0);
      if (window.CMR.WeatherSystem && window.CMR.WeatherSystem.syncForCamera) window.CMR.WeatherSystem.syncForCamera(camera2);
      if (window.CMR.StageManager && window.CMR.StageManager.syncTunnelLights && physics2) window.CMR.StageManager.syncTunnelLights(physics2);
      if (window.CMR.CircuitDetailsHD && window.CMR.CircuitDetailsHD.syncLightsForCamera) window.CMR.CircuitDetailsHD.syncLightsForCamera(camera2);
      if (window.CMR.LightPool && window.CMR.LightPool.flush) window.CMR.LightPool.flush(camera2.position.x, camera2.position.z);
      renderer.setViewport(0, 0, w, hh);
      renderer.setScissor(0, 0, w, hh);
      renderer.render(scene, camera2);
      if (renderer.shadowMap) renderer.shadowMap.autoUpdate = prevAutoSh;

      // Restore full viewport & P1 visibility
      renderer.setScissorTest(false);
      renderer.setViewport(0, 0, w, h);
      if (carVisual && carVisual.setCockpitViewForPass) carVisual.setCockpitViewForPass(m1 === "cockpit");
      if (carVisual2 && carVisual2.setCockpitViewForPass) carVisual2.setCockpitViewForPass(false);
    } else {
      renderer.setScissorTest(false);
      var asp = w / h;
      if (Math.abs(camera.aspect - asp) > 0.002) { camera.aspect = asp; camera.updateProjectionMatrix(); }
      if (window.CMR.LightPool && window.CMR.LightPool.flush) {
        var fxL = (physics && physics.pos) ? physics.pos.x : camera.position.x;
        var fzL = (physics && physics.pos) ? physics.pos.z : camera.position.z;
        window.CMR.LightPool.flush(fxL, fzL);
      }
      renderer.setViewport(0, 0, w, h);
      renderer.render(scene, camera);
    }
  }

  // v6.2.34 — Fuente única de posición del sol con texel-snapping en espacio de luz (elimina shimmering de sombras)
  var _sunDirTmp = new THREE.Vector3();
  var _sunUpTmp = new THREE.Vector3(0, 1, 0);
  var _sunRightTmp = new THREE.Vector3();
  var _sunUpOrtTmp = new THREE.Vector3();
  function updateSunShadowTransform(targetPos) {
    if (!sunLight || !targetPos) return;
    var sunDist = 110.0;
    var sDir = (window.CMR.SkyDome && window.CMR.SkyDome.getSunDirection)
      ? window.CMR.SkyDome.getSunDirection()
      : null;
    if (sDir && sDir.lengthSq() > 0.01) {
      var sy = Math.max(0.20, Math.min(0.96, sDir.y));
      var hLen = Math.hypot(sDir.x, sDir.z);
      var horizScale = Math.sqrt(Math.max(0.05, 1.0 - sy * sy)) / Math.max(0.001, hLen);
      _sunDirTmp.set(sDir.x * horizScale, sy, sDir.z * horizScale).normalize();
    } else {
      _sunDirTmp.set(0.76, 0.34, 0.55).normalize();
    }
    var tx = targetPos.x, ty = targetPos.y, tz = targetPos.z;
    if (sunLight.castShadow && sunLight.shadow && sunLight.shadow.camera && sunLight.shadow.mapSize) {
      var sc = sunLight.shadow.camera;
      var span = Math.max(10.0, (sc.right - sc.left) || 72.0);
      var mSz = Math.max(256, sunLight.shadow.mapSize.width || 1024);
      var texel = span / mSz;
      _sunRightTmp.crossVectors(_sunUpTmp, _sunDirTmp);
      if (_sunRightTmp.lengthSq() < 1e-5) _sunRightTmp.set(1, 0, 0);
      else _sunRightTmp.normalize();
      _sunUpOrtTmp.crossVectors(_sunDirTmp, _sunRightTmp).normalize();
      var u = Math.round((tx * _sunRightTmp.x + ty * _sunRightTmp.y + tz * _sunRightTmp.z) / texel) * texel;
      var v = Math.round((tx * _sunUpOrtTmp.x + ty * _sunUpOrtTmp.y + tz * _sunUpOrtTmp.z) / texel) * texel;
      var w = tx * _sunDirTmp.x + ty * _sunDirTmp.y + tz * _sunDirTmp.z;
      tx = _sunRightTmp.x * u + _sunUpOrtTmp.x * v + _sunDirTmp.x * w;
      ty = _sunRightTmp.y * u + _sunUpOrtTmp.y * v + _sunDirTmp.y * w;
      tz = _sunRightTmp.z * u + _sunUpOrtTmp.z * v + _sunDirTmp.z * w;
    }
    sunLight.target.position.set(tx, ty, tz);
    sunLight.position.set(tx + _sunDirTmp.x * sunDist, ty + _sunDirTmp.y * sunDist, tz + _sunDirTmp.z * sunDist);
  }

  function setupScene() {
    var container = document.getElementById("game-container");
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x9cb9d4);
    scene.fog = new THREE.FogExp2(0x9cb9d4, 0.0024);

    camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.15, 1450);

    // v5.23 / v5.26 — En PC: MSAA activo; en celular: sin 4x MSAA pesado + aviso comprensible si WebGL falla!
    var isMobInit = !!(window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile());
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !isMobInit, powerPreference: "high-performance" });
    } catch (eGl) {
      var bs = document.getElementById("boot-status");
      if (bs) bs.textContent = "Tu navegador no pudo iniciar gráficos 3D (WebGL). Probá recargar o habilitar aceleración por hardware.";
      throw eGl;
    }
    renderer.userData = { antialias: !isMobInit };
    // v5.38 / v6.2.41 — Detectar GPU móvil incluso si WEBGL_debug_renderer_info viene enmascarado
    if (isMobInit && window.CMR.Perf && window.CMR.Perf.setGpuInfo) {
      var gpuStr = "";
      try {
        var glCtx = renderer.getContext();
        var dbgInfo = glCtx && glCtx.getExtension("WEBGL_debug_renderer_info");
        if (dbgInfo) gpuStr = glCtx.getParameter(dbgInfo.UNMASKED_RENDERER_WEBGL) || "";
        if (!gpuStr && glCtx) gpuStr = glCtx.getParameter(glCtx.RENDERER) || "";
      } catch (eGpu) {}
      window.CMR.Perf.setGpuInfo(gpuStr);
    }
    var initQ = (window.CMR.VisualFX && window.CMR.VisualFX.getQuality) ? window.CMR.VisualFX.getQuality() : (isMobInit ? "LOW" : "HIGH");
    var initPr = (window.CMR.QualityProfiles && window.CMR.QualityProfiles.resolvePixelRatio)
      ? window.CMR.QualityProfiles.resolvePixelRatio(initQ, "AUTO", window.devicePixelRatio || 1, window.innerWidth, window.innerHeight)
      : Math.min(window.devicePixelRatio || 1, isMobInit ? 0.85 : 1.25);
    renderer.setPixelRatio(initPr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.90;
    container.appendChild(renderer.domElement);
    renderer.domElement.addEventListener("webglcontextlost", function (ev) {
      ev.preventDefault();
      contextLost = true;
      showToast("Contexto 3D perdido — restaurando...");
    }, false);
    renderer.domElement.addEventListener("webglcontextrestored", function () {
      contextLost = false;
      lastTime = 0;
      if (window.CMR.VisualFX && window.CMR.VisualFX.applyQuality) window.CMR.VisualFX.applyQuality(true);
      if (window.CMR.WeatherSystem && window.CMR.WeatherSystem.apply) window.CMR.WeatherSystem.apply(window.CMR.WeatherSystem.getCurrentId(), true);
      if (renderer.shadowMap) renderer.shadowMap.needsUpdate = true;
      showToast("Gráficos 3D restaurados");
    }, false);
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) lastTime = 0;
    });

    scene.add(new THREE.HemisphereLight(0x8cbce8, 0x3b3126, 0.44));

    sunLight = new THREE.DirectionalLight(0xffe8c0, 2.15);
    // Ángulo lateral natural (~20°) con sombras largas y relleno legible
    sunLight.position.set(84, 38, 60);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    sunLight.shadow.camera.near = 20;
    sunLight.shadow.camera.far = 210;
    var d = 38;
    sunLight.shadow.camera.left = -d; sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;  sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0003;
    sunLight.shadow.normalBias = 0.025;
    scene.add(sunLight);
    scene.add(sunLight.target);
    if (window.CMR.LightPool && window.CMR.LightPool.init) window.CMR.LightPool.init(scene);

    textures = window.CMR.Textures.createRoadTextures();
    textures.chevron = window.CMR.Textures.createChevronTexture();
    textures.banner  = window.CMR.Textures.createBannerTexture("STAGEMETRY // START", "240HZ RIGID-BODY RALLY ENGINE");

    track = window.CMR.ProvingGround.build(scene, textures);
    var initCarSpec = (window.CMR.CarSpecs && window.CMR.CarSpecs.getSelected) ? window.CMR.CarSpecs.getSelected() : undefined;
    physics = new window.CMR.RallyRigidPhysics(initCarSpec);
    var sp = track.getStartSpawn();
    physics.reset(sp.x, sp.y, sp.z, sp.heading);

    if (window.CMR.CarBuilder && window.CMR.CarBuilder.create) {
      carVisual = window.CMR.CarBuilder.create(physics.spec);
    } else {
      carVisual = window.CMR.BaseCarVisual.create(physics.spec);
    }
    scene.add(carVisual.root);

    camRig = new window.CMR.CameraRig(camera);
    camRig.snapTo(physics);
    if (!window.CMR.ParticlesHD) initDustPool();

    syncCameraFar();
    window.CMR.Events.on("gfx:settingsChanged", function () {
      syncCameraFar();
      if (renderer && scene) {
        if (carVisual && carVisual.warmupMirrors) carVisual.warmupMirrors(renderer, scene);
        if (splitActive && carVisual2 && carVisual2.warmupMirrors) carVisual2.warmupMirrors(renderer, scene);
      }
    });
    window.CMR.Events.on("weather:changed", syncCameraFar);

    var resizeTimer = null;
    var lastResizeW = window.innerWidth, lastResizeH = window.innerHeight;
    window.addEventListener("resize", function () {
      var nw = window.innerWidth, nh = window.innerHeight;
      if (isMobInit && nw === lastResizeW && Math.abs(nh - lastResizeH) < 80) return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        var w = window.innerWidth, h = Math.max(1, window.innerHeight);
        viewW = w; viewH = h;
        lastResizeW = w; lastResizeH = h;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        if (window.CMR.VisualFX && window.CMR.VisualFX.applyQuality) {
          window.CMR.VisualFX.applyQuality(true);
        }
        renderer.setSize(w, h);
      }, 120);
    }, { passive: true });
  }

  function bindEvents() {
    var ev = window.CMR.Events;
    ev.on("input:cameraNext", function () {
      var m = camRig.nextMode();
      if (dom["hud-cam-name"]) dom["hud-cam-name"].textContent = "CAM: " + m.name;
      if (paused && track && physics && renderer && scene && camera) {
        try {
          camRig.update(0.016, physics, false, track.query, carVisual);
          renderMainFrame();
        } catch (eCam) {}
      }
    });
    ev.on("input:cameraNextP2", function () {
      if (!splitActive || !camRig2) return;
      camRig2.nextMode();
      if (paused && track && physics2) {
        try {
          camRig2.update(0.016, physics2, false, track.query, carVisual2);
          renderMainFrame();
        } catch (eCam2) {}
      }
    });
    ev.on("input:resetCarP2", function () {
      if (!splitActive || !physics2 || !window.CMR.SplitScreen) return;
      window.CMR.SplitScreen.resetPlayer2(window.CMR.Engine.getContext());
    });
    ev.on("input:resetCar", function () {
      var info = track.query(physics.pos.x, physics.pos.z);
    lastTrackInfo = info;
      var uReset = (track.isCircuit && info.rawU !== undefined) ? info.rawU : (info.progress || 0);
      var maxIdx = track.isCircuit ? Math.max(1, track.pts.length - 1) : track.pts.length;
      var idx = ((Math.floor(uReset * maxIdx) % maxIdx) + maxIdx) % maxIdx;
      var nd = track.pts[idx];
      physics.reset(nd.pos.x, nd.pos.y, nd.pos.z, Math.atan2(nd.tan.x, nd.tan.z));
      camRig.snapTo(physics);
      showToast("AUTO REPOSICIONADO EN PISTA");
    });
    ev.on("input:toggleTransmission", function () {
      physics.transmission = (physics.transmission === "AUTO") ? "MANUAL" : "AUTO";
      if (dom["hud-gear-mode"]) dom["hud-gear-mode"].textContent = "CAMBIO: " + physics.transmission;
      showToast("TRANSMISIÓN: " + physics.transmission);
    });
    ev.on("input:toggleAbs", function () {
      physics.absEnabled = !physics.absEnabled;
      showToast("ABS: " + (physics.absEnabled ? "ACTIVADO" : "DESACTIVADO (RALLY PURO)"));
    });
    ev.on("input:toggleHandlingMode", function () {
      physics.handlingMode = (physics.handlingMode === "PRO") ? "SIM" : "PRO";
      showToast("MANEJO: " + (physics.handlingMode === "PRO" ? "STAGEMETRY PRO (AGARRE EQUILIBRADO)" : "SIM PURO (COLA LIBRE)"));
    });
    ev.on("input:gearUp", function () { if (physics.transmission === "MANUAL") physics.shiftUp(); });
    ev.on("input:gearDown", function () { if (physics.transmission === "MANUAL") physics.shiftDown(); });
    ev.on("input:toggleTelemetry", function () { if (dom["telemetry-panel"]) dom["telemetry-panel"].classList.toggle("hidden"); });
    ev.on("input:toggleHelp", function () { if (dom["controls-help"]) dom["controls-help"].classList.toggle("hidden"); });
    ev.on("input:teleportZone", function (zone) {
      if (!track.getZoneSpawn) return;
      var sp = track.getZoneSpawn(zone);
      physics.reset(sp.x, sp.y, sp.z, sp.heading);
      camRig.snapTo(physics);
      var names = { gravel: "GRAVA + SALTOS", tarmac: "ASFALTO + HORQUILLA", snow: "NIEVE + DERRAPE", speed: "RECTA 230+ KM/H" };
      showToast("SECTOR: " + (names[zone] || zone.toUpperCase()));
    });
    ev.on("physics:impact", function (d) { if (!startHoldActive) camRig.addShake(Math.min(0.40, d.speed * 0.022), 0.24); });
    ev.on("physics:landing", function (d) { if (!startHoldActive) camRig.addShake(Math.min(0.24, d.force * 0.018), 0.16); });
  }

  function updateTelemetry() {
    if (!dom["telemetry-panel"] || dom["telemetry-panel"].classList.contains("hidden")) return;
    dom["tel-slip"].textContent = physics.slipAngleDeg.toFixed(1) + "°";
    dom["tel-g"].textContent = physics.gLat.toFixed(2) + " / " + physics.gLon.toFixed(2);
    dom["tel-pr"].textContent = THREE.MathUtils.radToDeg(physics.pitch).toFixed(1) + "° / " + THREE.MathUtils.radToDeg(physics.roll).toFixed(1) + "°";
    dom["tel-contact"].textContent = physics.groundedCount + " / 4";
    if (dom["tel-mode"]) dom["tel-mode"].textContent = physics.handlingMode + " [Z]";
    dom["tel-abs"].textContent = physics.absEnabled ? "ON [X]" : "OFF [X]";
    dom["tel-boost"].textContent = physics.turboBar.toFixed(2) + " BAR";
    dom["tel-air"].textContent = physics.grounded ? "NO" : physics.airTime.toFixed(2) + "s";

    for (var i = 0; i < physics.wheels.length; i++) {
      var w = physics.wheels[i];
      var k = w.key;
      var card = dom["pw-" + k];
      if (card) {
        card.classList.toggle("air", !w.contact);
        card.classList.toggle("slip", w.contact && w.combinedSlip > 0.35);
      }
      dom["pw-" + k + "-load"].textContent = (w.normalLoad / 1000).toFixed(1) + "kN";
      dom["pw-" + k + "-susp"].style.width = Math.round(w.compressionRatio * 100) + "%";
      dom["pw-" + k + "-mm"].textContent = Math.round(w.compression * 1000) + "mm";
      dom["pw-" + k + "-slip"].textContent = Math.round(Math.min(100, w.combinedSlip * 100)) + "%";
    }

    var gx = Math.max(-1, Math.min(1, -physics.gLat / 1.6)) * 25;
    var gy = Math.max(-1, Math.min(1, -physics.gLon / 1.6)) * 25;
    dom["g-dot"].style.left = (32 + gx) + "px";
    dom["g-dot"].style.top  = (32 + gy) + "px";
  }

  var telemetryAcc = 0, fallbackHudAcc = 0;
  var camVisTick = 0, lastCamVisX = 1e9, lastCamVisZ = 1e9;
  function syncCameraVisibility(cam) {
    if (!cam || !cam.position || !window.CMR.StageManager || !window.CMR.StageManager.syncVisibilityForCamera) return;
    camVisTick++;
    var dx = cam.position.x - lastCamVisX, dz = cam.position.z - lastCamVisZ;
    if ((dx * dx + dz * dz) > 225 || (camVisTick % 4 === 0)) {
      lastCamVisX = cam.position.x;
      lastCamVisZ = cam.position.z;
      window.CMR.StageManager.syncVisibilityForCamera(cam);
    }
  }

  function updateHud(dt, input, trackInfo) {
    if (!(track && track.isCircuit)) {
      if (physics.speedKmh > 2 || lapTime > 0) lapTime += dt;
      var prog = trackInfo.progress || 0;
      if (prog > 0.45 && prog < 0.65) passedHalf = true;
      if (passedHalf && lastProg > 0.85 && prog < 0.15) {
        if (bestLap === null || lapTime < bestLap) {
          bestLap = lapTime;
          showToast("¡MEJOR VUELTA! " + formatTime(bestLap));
        }
        lap++; lapTime = 0; passedHalf = false;
      }
      lastProg = prog;
    } else {
      lastProg = trackInfo.rawU || 0;
    }

    telemetryAcc += dt;
    if (telemetryAcc >= 0.055) {
      telemetryAcc = 0;
      updateTelemetry();
    }

    if (window.CMR.CustomHud && window.CMR.CustomHud.update) {
      _hudMeta.lap = lap;
      _hudMeta.lapTime = lapTime;
      _hudMeta.bestLap = bestLap;
      _hudMeta.fps = currentFps;
      window.CMR.CustomHud.update(dt, physics, input, trackInfo, _hudMeta);
      return;
    }

    fallbackHudAcc += dt;
    if (fallbackHudAcc >= 0.055) {
      fallbackHudAcc = 0;
      if (dom["hud-lap"]) dom["hud-lap"].textContent = lap;
      if (dom["hud-time"]) dom["hud-time"].textContent = formatTime(lapTime);
      if (dom["hud-best"]) dom["hud-best"].textContent = formatTime(bestLap);
      if (dom["hud-progress"]) dom["hud-progress"].textContent = Math.round(prog * 100) + "%";
      if (dom["hud-surface"]) {
        dom["hud-surface"].textContent = physics.surface.label;
        dom["hud-surface"].className = "surface-badge " + physics.surface.id;
      }
      if (dom["hud-fps"]) dom["hud-fps"].textContent = currentFps;
      if (dom["hud-input-mode"]) dom["hud-input-mode"].textContent = input.mode;
    }
    if (dom["hud-speed"]) dom["hud-speed"].textContent = Math.round(physics.speedKmh);
    if (dom["hud-gear"]) dom["hud-gear"].textContent = physics.gear === -1 ? "R" : physics.gear;
    if (dom["hud-rpm"]) dom["hud-rpm"].textContent = Math.round(physics.rpm);
    if (dom["hud-turbo"]) dom["hud-turbo"].textContent = physics.turboBar.toFixed(1) + " BAR";
    if (dom["hud-rpm-fill"]) dom["hud-rpm-fill"].style.width = Math.min(100, (physics.rpm / physics.spec.maxRpm) * 100) + "%";
    if (dom["hud-thr"]) dom["hud-thr"].style.height = Math.round(input.throttle * 100) + "%";
    if (dom["hud-brk"]) dom["hud-brk"].style.height = Math.round(input.brake * 100) + "%";
    if (dom["hud-hbk"]) dom["hud-hbk"].style.height = Math.round(input.handbrake * 100) + "%";
  }

  function loop(now) {
    requestAnimationFrame(loop);
    if (document.hidden || contextLost) { lastTime = 0; return; }
    var hadLast = (lastTime > 0);
    if (!hadLast) lastTime = now;
    var rawDtMs = hadLast ? Math.max(0, now - lastTime) : 16.67;
    var rawFrameDt = Math.min(0.5, Math.max(0.0005, rawDtMs / 1000));
    var frameDt = Math.min(rawFrameDt, window.CMR.Config.MAX_FRAME_DT);
    lastTime = now;

    var perfOv = window.CMR.PerfOverlay;
    var perfOn = !!(perfOv && perfOv.isActive && perfOv.isActive());

    fpsFrames++; fpsAccum += rawFrameDt;
    if (fpsAccum >= 0.4) {
      currentFps = Math.round(fpsFrames / fpsAccum);
      fpsFrames = 0; fpsAccum = 0;
    }

    if (photoModeActive) {
      if (window.CMR.PhotoMode && window.CMR.PhotoMode.update) {
        window.CMR.PhotoMode.update(frameDt);
      }
      var activeCam = photoCamera || camera;
      if (window.CMR.SkyDome && window.CMR.SkyDome.updateFollow) {
        window.CMR.SkyDome.updateFollow(activeCam, 0);
      if (window.CMR.HorizonWorld && window.CMR.HorizonWorld.updateFollow) window.CMR.HorizonWorld.updateFollow(activeCam, 0);
      }
      syncCameraVisibility(activeCam);
      if (window.CMR.LightPool && window.CMR.LightPool.reset) window.CMR.LightPool.reset();
      if (window.CMR.CircuitDetailsHD && window.CMR.CircuitDetailsHD.syncLightsForCamera) window.CMR.CircuitDetailsHD.syncLightsForCamera(activeCam);
      if (window.CMR.LightPool && window.CMR.LightPool.flush) window.CMR.LightPool.flush(activeCam.position.x, activeCam.position.z);
      if (renderer.shadowMap.enabled && !renderer.shadowMap.autoUpdate) renderer.shadowMap.needsUpdate = true;
      if (perfOn) perfOv.beginFrame(renderer);
      renderer.render(scene, activeCam);
      if (perfOn) perfOv.recordFrame(rawDtMs, renderer, scene, activeCam);
      return;
    }

    if (replayModeActive) {
      if (window.CMR.LightPool && window.CMR.LightPool.reset) window.CMR.LightPool.reset();
      if (window.CMR.TVReplay && window.CMR.TVReplay.update) {
        window.CMR.TVReplay.update(frameDt);
      }
      var repCam = replayCamera || camera;
      if (window.CMR.SkyDome && window.CMR.SkyDome.updateFollow) {
        window.CMR.SkyDome.updateFollow(repCam, frameDt);
        if (window.CMR.HorizonWorld && window.CMR.HorizonWorld.updateFollow) window.CMR.HorizonWorld.updateFollow(repCam, frameDt);
      }
      syncCameraVisibility(repCam);
      if (window.CMR.StageManager && window.CMR.StageManager.syncTunnelLights && physics) window.CMR.StageManager.syncTunnelLights(physics);
      if (window.CMR.CircuitDetailsHD && window.CMR.CircuitDetailsHD.syncLightsForCamera) window.CMR.CircuitDetailsHD.syncLightsForCamera(repCam);
      if (window.CMR.LightPool && window.CMR.LightPool.flush) window.CMR.LightPool.flush(repCam.position.x, repCam.position.z);
      shadowFrameTick++;
      if (renderer.shadowMap.enabled && !renderer.shadowMap.autoUpdate && (shadowFrameTick & 1) === 0) {
        renderer.shadowMap.needsUpdate = true;
      }
      if (perfOn) perfOv.beginFrame(renderer);
      renderer.render(scene, repCam);
      if (perfOn) perfOv.recordFrame(rawDtMs, renderer, scene, repCam);
      return;
    }

    if (flashbackModeActive) {
      if (window.CMR.Flashback && window.CMR.Flashback.update) {
        window.CMR.Flashback.update(frameDt);
      }
      var fbNeedsRender = !(window.CMR.Flashback && window.CMR.Flashback.needsRender) || window.CMR.Flashback.needsRender();
      if (!fbNeedsRender) return;
      updateSunShadowTransform(physics.pos);
      if (window.CMR.SkyDome && window.CMR.SkyDome.updateFollow) window.CMR.SkyDome.updateFollow(camera, 0);
      if (window.CMR.HorizonWorld && window.CMR.HorizonWorld.updateFollow) window.CMR.HorizonWorld.updateFollow(camera, 0);
      if (window.CMR.LightPool && window.CMR.LightPool.reset) window.CMR.LightPool.reset();
      if (window.CMR.CircuitDetailsHD && window.CMR.CircuitDetailsHD.syncLightsForCamera) window.CMR.CircuitDetailsHD.syncLightsForCamera(camera);
      if (window.CMR.LightPool && window.CMR.LightPool.flush) window.CMR.LightPool.flush(camera.position.x, camera.position.z);
      shadowFrameTick++;
      var fbSettling = !!(window.CMR.Flashback && window.CMR.Flashback.isSettling && window.CMR.Flashback.isSettling());
      if (renderer.shadowMap.enabled && !renderer.shadowMap.autoUpdate && (fbSettling || (shadowFrameTick & 1) === 0)) {
        renderer.shadowMap.needsUpdate = true;
      }
      if (perfOn) perfOv.beginFrame(renderer);
      renderer.setRenderTarget(null);
      renderer.render(scene, camera);
      if (perfOn) perfOv.recordFrame(rawDtMs, renderer, scene, camera);
      return;
    }

    if (paused) return;

    var input, input2 = null;
    if (splitActive && physics2 && window.CMR.Input.updateSplit) {
      var bothIn = window.CMR.Input.updateSplit(frameDt, physics.speedKmh, physics2.speedKmh);
      input = bothIn.p1;
      input2 = bothIn.p2;
    } else {
      input = window.CMR.Input.update(frameDt, physics.speedKmh);
    }

    // v5.38 — Modo espera en línea de largada: mantiene el 3D vivo a 60 FPS durante 3-2-1,
    // deja acelerar en vacío para largar y retiene el auto clavado en X/Z sin golpes!
    var pitHoldActive = !splitActive && !!(window.CMR.PitStopHD && window.CMR.PitStopHD.isActive && window.CMR.PitStopHD.isActive());
    if (startHoldActive) {
      input.brake = 0.0;
      input.handbrake = 1.0;
      input.steer = 0.0;
      if (input2) { input2.brake = 0.0; input2.handbrake = 1.0; input2.steer = 0.0; }
    } else if (pitHoldActive) {
      var pitIsStopped = !!(window.CMR.PitStopHD && window.CMR.PitStopHD.isStopped && window.CMR.PitStopHD.isStopped());
      input.brake = pitIsStopped ? 1.0 : 0.0;
      input.handbrake = pitIsStopped ? 1.0 : 0.0;
      if (!pitIsStopped) input.throttle = 0.0;
      input.steer = 0.0;
    }

    // Sub-stepping estable: 240 Hz normal, 120 Hz en celular o nivel Bajo (v5.5)
    var fixedDt = window.CMR.Config.FIXED_DT;
    var maxSteps = window.CMR.Config.MAX_SUBSTEPS;
    if (window.CMR.Perf) {
      var stepCfg = window.CMR.Perf.physicsStep();
      fixedDt = stepCfg.fixedDt; maxSteps = stepCfg.maxSubsteps;
    }
    if (splitActive) {
      if (fixedDt < 1 / 120) fixedDt = 1 / 120;
      if (maxSteps > 4) maxSteps = 4;
    }
    accumulator += frameDt;
    var steps = 0;
    while (accumulator >= fixedDt && steps < maxSteps) {
      physics.step(fixedDt, input, track.query);
      if (splitActive && physics2 && input2) physics2.step(fixedDt, input2, track.query);
      accumulator -= fixedDt;
      steps++;
    }
    if (steps >= maxSteps) accumulator = 0;
    var simDt = steps * fixedDt;

    if (startHoldActive) {
      physics.pos.x = startHoldX;
      physics.pos.z = startHoldZ;
      physics.vel.x = 0;
      physics.vel.z = 0;
      physics.speedMs = 0;
      physics.speedKmh = 0;
      physics.yawRate = 0;
      if (physics.gear !== undefined && physics.gear < 1) physics.gear = 1;
      if (input.throttle > 0.05) {
        var idleR = physics.spec.idleRpm || 1150;
        var launchR = (physics.spec.redlineRpm || 7600) * 0.72;
        physics.rpm = Math.min(launchR, physics.rpm + frameDt * 9500 * input.throttle);
        if (physics.rpm < idleR) physics.rpm = idleR;
        physics.turboBar = Math.min(1.6, (physics.turboBar || 0) + frameDt * 2.2 * input.throttle);
      }
      camRig.shakeTime = 0;
      camRig.shakeMag = 0;
      if (splitActive && physics2) {
        physics2.pos.x = startHold2X;
        physics2.pos.z = startHold2Z;
        physics2.vel.x = 0; physics2.vel.z = 0;
        physics2.speedMs = 0; physics2.speedKmh = 0; physics2.yawRate = 0;
        if (physics2.gear !== undefined && physics2.gear < 1) physics2.gear = 1;
        if (input2 && input2.throttle > 0.05) {
          var idleR2 = physics2.spec.idleRpm || 1150;
          var launchR2 = (physics2.spec.redlineRpm || 7600) * 0.72;
          physics2.rpm = Math.min(launchR2, physics2.rpm + frameDt * 9500 * input2.throttle);
          if (physics2.rpm < idleR2) physics2.rpm = idleR2;
        }
        if (camRig2) { camRig2.shakeTime = 0; camRig2.shakeMag = 0; }
      }
    }

    if (window.CMR.LightPool && window.CMR.LightPool.reset) window.CMR.LightPool.reset();
    if (!splitActive && !startHoldActive && window.CMR.PitStopHD && window.CMR.PitStopHD.update) {
      window.CMR.PitStopHD.update(frameDt, physics, input, carVisual);
    }
    if (window.CMR.CircuitDetailsHD && window.CMR.CircuitDetailsHD.update) {
      window.CMR.CircuitDetailsHD.update(frameDt, physics);
    }
    if (!startHoldActive && window.CMR.DamageAdvanced && window.CMR.DamageAdvanced.stepPhysics) {
      var isLiteDmg = !!(window.CMR.Perf && ((window.CMR.Perf.isMobile && window.CMR.Perf.isMobile()) || (window.CMR.Perf.isLowGfx && window.CMR.Perf.isLowGfx())));
      window.CMR.DamageAdvanced.stepPhysics(frameDt, function (gx, gz) {
        var qg = (track && track.query) ? track.query(gx, gz) : null;
        return (qg && isFinite(qg.elevation)) ? qg.elevation : 0;
      }, isLiteDmg, physics, showToast);
    }
    var mId1 = (camRig && camRig.getMode) ? camRig.getMode().id : "chase";
    carVisual.updateVisuals(physics, input, mId1, frameDt);
    camRig.update(frameDt, physics, input.lookBack, track.query, carVisual);
    if (splitActive && physics2 && carVisual2 && camRig2 && input2) {
      var mId2 = camRig2.getMode ? camRig2.getMode().id : "chase";
      carVisual2.updateVisuals(physics2, input2, mId2, frameDt);
      camRig2.update(frameDt, physics2, input2.lookBack, track.query, carVisual2);
    }

    // Consulta única por frame para P1 (reutilizada en auto-retorno, HUD y eventos)
    var info = track.query(physics.pos.x, physics.pos.z);
    lastTrackInfo = info;

    // Auto-retorno al tramo si el auto se aleja más de 10m del borde de la pista en rally (sin muro invisible!)
    if (!startHoldActive && !pitHoldActive && track && !track.isCircuit && track.pts && track.pts.length > 2) {
      if (offTrackCooldown > 0) {
        offTrackCooldown -= frameDt;
      } else {
        var otInfo = info;
        if (otInfo && !otInfo.inTunnel && !otInfo.inBridge && !otInfo.inPitLane && !otInfo.inRoundabout) {
          var distEdge = (otInfo.distToCenter || 0) - (otInfo.roadHalfWidth || 5.0);
          if (distEdge > 10.0) {
            offTrackCooldown = 1.6;
            var uRes = otInfo.progress || 0;
            var maxI = track.pts.length;
            var idxR = Math.max(0, Math.min(maxI - 2, Math.floor(uRes * maxI)));
            var ndR = track.pts[idxR];
            if (ndR && ndR.pos && ndR.tan) {
              physics.reset(ndR.pos.x, ndR.pos.y + 0.08, ndR.pos.z, Math.atan2(ndR.tan.x, ndR.tan.z));
              camRig.snapTo(physics);
              info = track.query(physics.pos.x, physics.pos.z);
              lastTrackInfo = info;
              showToast("FUERA DE PISTA — VOLVIENDO AL TRAMO");
            }
          }
        }
      }
    }

    updateSunShadowTransform(physics.pos);

    // Polvo base solo si GFX4 (ParticlesHD volumétrico) no está instalado
    if (!window.CMR.ParticlesHD && physics.speedKmh > 16) {
      for (var w = 0; w < 4; w++) {
        var wh = physics.wheels[w];
        if (!wh.contact || !wh.surface) continue;
        var prob = wh.surface.id === "tarmac"
          ? (wh.combinedSlip > 0.35 ? 0.35 : 0.0)
          : (wh.combinedSlip > 0.25 ? 0.65 : 0.18);
        if (Math.random() < prob) {
          spawnDust(wh.worldContact, physics.vel, wh.surface.particleColor, wh.combinedSlip);
        }
      }
    }
    updateDust(frameDt);

    var info2 = (splitActive && physics2) ? track.query(physics2.pos.x, physics2.pos.z) : null;
    lastTrackInfo2 = info2;
    if (!splitActive && window.CMR.PitStopHD && window.CMR.PitStopHD.updateLimiter) {
      window.CMR.PitStopHD.updateLimiter(!!(info && info.inPitLane), physics);
    }
    if (splitActive && window.CMR.SplitScreen && window.CMR.SplitScreen.update) {
      window.CMR.SplitScreen.update(frameDt, window.CMR.Engine.getContext(), info, info2, input, input2);
    } else {
      updateHud(frameDt, input, info);
    }

    _framePayload.dt = frameDt;
    _framePayload.simDt = simDt;
    _framePayload.physics = physics;
    _framePayload.input = input;
    _framePayload.trackInfo = info;
    var preEmitX = physics.pos.x, preEmitZ = physics.pos.z;
    window.CMR.Events.emit("engine:frame", _framePayload);
    // v6.2.38 — Si una colisión con IA desplazó phys.pos durante engine:frame, sincronizar visual y cámara en el mismo cuadro
    if (!startHoldActive && !pitHoldActive && (physics.pos.x !== preEmitX || physics.pos.z !== preEmitZ)) {
      var dxE = physics.pos.x - preEmitX, dzE = physics.pos.z - preEmitZ;
      if (dxE * dxE + dzE * dzE < 9.0) {
        if (carVisual && carVisual.chassisGroup) {
          carVisual.chassisGroup.position.x += dxE;
          carVisual.chassisGroup.position.z += dzE;
        }
        if (camera && camera.position) {
          camera.position.x += dxE;
          camera.position.z += dzE;
        }
        if (camRig && camRig.currentPos) {
          camRig.currentPos.x += dxE;
          camRig.currentPos.z += dzE;
        }
        if (camRig && camRig.currentLook) {
          camRig.currentLook.x += dxE;
          camRig.currentLook.z += dzE;
        }
      }
    }

    // v5.26 / v6.2.41 — Cadencia adaptativa de sombras en móvil (30Hz normal, 20Hz Tier 1/chase, 12Hz Tier 2; skip en low-end sin sombras manuales)
    var isMobNow = !!(window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile());
    var isLowEndNow = !!(window.CMR.Perf && window.CMR.Perf.isLowEndMobile && window.CMR.Perf.isLowEndMobile());
    var perfTierNow = (window.CMR.Perf && window.CMR.Perf.getDynamicTier) ? window.CMR.Perf.getDynamicTier() : 0;
    var isChaseMob = !!(isMobNow && camRig.getMode().id === "chase");
    var skipLowEndSh = isLowEndNow && !!(window.CMR.VisualFX && window.CMR.VisualFX.getShadowConfig && !window.CMR.VisualFX.getShadowConfig().enabled);
    var shMod = splitActive ? 4 : (perfTierNow >= 2 ? 5 : ((perfTierNow === 1 || isChaseMob) ? 3 : 2));
    shadowFrameTick++;
    if (!skipLowEndSh && renderer.shadowMap.enabled && !renderer.shadowMap.autoUpdate && (shadowFrameTick % shMod) === 0) {
      renderer.shadowMap.needsUpdate = true;
    }

    // v6.1.5 — DRS suave opcional en 2P (solo activo si splitResMode === "auto"; en "hd" se mantiene nítido)
    if (splitActive && splitResMode === "auto" && !startHoldActive) {
      if (splitDrsCool > 0) splitDrsCool -= rawFrameDt;
      splitDrsAccum += rawFrameDt;
      splitDrsFrames++;
      if (splitDrsAccum >= 1.4) {
        var avg2 = splitDrsFrames / splitDrsAccum;
        if (splitDrsCool <= 0) {
          var next2 = splitDrsPr;
          if (avg2 < 34.0 && splitDrsPr > 0.85) {
            next2 = Math.max(0.85, Math.round((splitDrsPr - 0.05) * 100) / 100);
            splitDrsHigh = 0;
          } else if (avg2 >= 56.0) {
            splitDrsHigh++;
            var ceil2 = Math.max(1.0, Math.min(savedSplitPixelRatio !== null ? savedSplitPixelRatio : 1.15, 1.15));
            if (splitDrsHigh >= 3 && splitDrsPr < ceil2) {
              next2 = Math.min(ceil2, Math.round((splitDrsPr + 0.05) * 100) / 100);
              splitDrsHigh = 0;
            }
          } else {
            splitDrsHigh = 0;
          }
          if (Math.abs(next2 - splitDrsPr) > 0.015) {
            splitDrsPr = next2;
            renderer.setPixelRatio(splitDrsPr);
            splitDrsCool = 4.0;
          }
        }
        splitDrsAccum = 0; splitDrsFrames = 0;
      }
    }

    // v6.2.41 — Gobernador Adaptativo medido con rawFrameDt real (sin clamp de 0.04s)
    if (!splitActive && isMobNow) {
      var allowDrs = !!(renderer.userData && renderer.userData.autoDrs === true);
      if (startHoldActive || paused) {
        panicAccum = 0; panicFrames = 0;
      } else {
        // Fallback rápido de emergencia: si avgFps < 20 durante 2.0s reales, bajar -0.20 y promover a "low"
        panicAccum += rawFrameDt;
        panicFrames++;
        if (panicAccum >= 2.0) {
          var panicFps = panicFrames / panicAccum;
          panicAccum = 0; panicFrames = 0;
          if (panicFps < 20.0) {
            if (window.CMR.Perf.getGpuTier && window.CMR.Perf.getGpuTier() !== "low" && window.CMR.Perf.demoteToLowTier) {
              window.CMR.Perf.demoteToLowTier(true);
            }
            window.CMR.Perf.setDynamicTier(2);
            syncCameraFar();
            if (renderer.shadowMap) renderer.shadowMap.autoUpdate = false;
            if (allowDrs) {
              var pBasePr = (renderer.userData && renderer.userData.basePixelRatio) ? renderer.userData.basePixelRatio : renderer.getPixelRatio();
              var pFloorPr = Math.min(pBasePr, 0.52);
              var pMinScale = Math.min(0.60, pFloorPr / Math.max(0.5, pBasePr));
              drsScale = Math.max(pMinScale, drsScale - 0.20);
              var panicPr = Math.max(pFloorPr, Math.round(pBasePr * drsScale * 100) / 100);
              if (Math.abs(renderer.getPixelRatio() - panicPr) > 0.015) {
                renderer.setPixelRatio(panicPr);
                drsCooldown = 2.0;
              }
            }
            drsAccum = 0; drsFrames = 0; drsLowStreak = 0; drsHighStreak = 0;
            perfTierNow = 2;
          }
        }

        // Fallback temprano en los primeros 3.5s reales si no sostiene 42 FPS
        if (!bootGovDone && window.CMR.Perf.getGpuTier && window.CMR.Perf.getGpuTier() !== "low") {
          bootGovAccum += rawFrameDt;
          bootGovFrames++;
          if (bootGovAccum >= 3.5) {
            bootGovDone = true;
            if ((bootGovFrames / bootGovAccum) < 42.0 && window.CMR.Perf.demoteToLowTier) {
              window.CMR.Perf.demoteToLowTier(true);
              window.CMR.Perf.setDynamicTier(1);
              syncCameraFar();
              if (allowDrs && renderer.userData && renderer.userData.basePixelRatio) {
                var newBase = renderer.userData.basePixelRatio;
                if (renderer.getPixelRatio() > newBase + 0.015) {
                  renderer.setPixelRatio(newBase);
                  drsScale = 1.0;
                  drsCooldown = 2.5;
                }
              }
            }
          }
        }
      }

      if (drsCooldown > 0) drsCooldown -= rawFrameDt;
      drsAccum += rawFrameDt;
      drsFrames++;
      if (drsAccum >= 1.2) {
        var avgFps = drsFrames / drsAccum;
        var basePr = (renderer.userData && renderer.userData.basePixelRatio) ? renderer.userData.basePixelRatio : renderer.getPixelRatio();
        var prevTier = perfTierNow;

        if (avgFps < 39.0 && perfTierNow < 2) {
          window.CMR.Perf.setDynamicTier(2);
          drsHighStreak = 0; drsLowStreak++;
          perfTierNow = 2;
        } else if (avgFps < 48.0 && perfTierNow < 1) {
          window.CMR.Perf.setDynamicTier(1);
          drsHighStreak = 0; drsLowStreak++;
          perfTierNow = 1;
        } else if (avgFps >= 56.5) {
          drsLowStreak = 0;
          drsHighStreak++;
          if (drsHighStreak >= 4 && perfTierNow > 0) {
            window.CMR.Perf.setDynamicTier(perfTierNow - 1);
            perfTierNow = perfTierNow - 1;
            drsHighStreak = 0;
          }
        } else {
          drsLowStreak = (avgFps < 49.0) ? (drsLowStreak + 1) : 0;
          drsHighStreak = 0;
        }
        if (perfTierNow !== prevTier) syncCameraFar();

        if (allowDrs && drsCooldown <= 0 && !startHoldActive) {
          var changed = false;
          var isEntryD = !!(window.CMR.Perf && window.CMR.Perf.isLowEndMobile && window.CMR.Perf.isLowEndMobile());
          var floorPr = Math.min(basePr, isEntryD ? 0.52 : 0.66);
          var minScaleD = Math.min(isEntryD ? 0.60 : 0.68, floorPr / Math.max(0.5, basePr));
          var nextCool = 3.5;
          if (drsLowStreak >= 2 && drsScale > minScaleD) {
            drsScale = Math.max(minScaleD, drsScale - (avgFps < 34.0 ? 0.08 : 0.05));
            drsLowStreak = 0;
            changed = true;
            nextCool = 3.5;
          } else if (avgFps >= (isEntryD ? 56.5 : 57.5) && drsScale < 1.0 && drsHighStreak >= 5) {
            drsScale = Math.min(1.0, drsScale + 0.04);
            drsHighStreak = 0;
            changed = true;
            nextCool = 5.0;
          }
          if (changed) {
            var nextPr = Math.max(floorPr, Math.round(basePr * drsScale * 100) / 100);
            if (Math.abs(renderer.getPixelRatio() - nextPr) >= 0.025) {
              renderer.setPixelRatio(nextPr);
              drsCooldown = nextCool;
            }
          }
        }
        drsAccum = 0; drsFrames = 0;
      }
    }

    if (perfOn) perfOv.beginFrame(renderer);
    if (!splitActive && carVisual && carVisual.renderRearMirror && camRig && camRig.getMode) {
      try {
        carVisual.renderRearMirror(renderer, scene, camRig.getMode().id === "cockpit");
      } catch (eRm) {
        console.warn("[CMR Engine] renderRearMirror error:", eRm);
      }
    }
    renderMainFrame();
    if (perfOn) perfOv.recordFrame(rawDtMs, renderer, scene, camera);
  }

  window.CMR.Engine = {
    init: function () {
      cacheDom();
      window.CMR.Input.init();
      setupScene();
      bindEvents();
      window.CMR.Events.emit("engine:ready", this.getContext());
      requestAnimationFrame(loop);
    },
    getContext: function () {
      if (_ctxApi) return _ctxApi;
      _ctxApi = {
        get scene() { return scene; },
        get camera() { return camera; },
        get renderer() { return renderer; },
        get sunLight() { return sunLight; },
        get physics() { return physics; },
        get camRig() { return camRig; },
        get track() { return track; },
        get carVisual() { return carVisual; },
        get physics2() { return physics2; },
        get camRig2() { return camRig2; },
        get camera2() { return camera2; },
        get carVisual2() { return carVisual2; },
        isSplitScreen: function () { return splitActive; },
        enforceSplitGfx: function () {
          if (!splitActive || !renderer) return;
          if (Math.abs(renderer.getPixelRatio() - splitDrsPr) > 0.01) renderer.setPixelRatio(splitDrsPr);
          if (renderer.shadowMap) {
            renderer.shadowMap.autoUpdate = false;
            renderer.shadowMap.enabled = !!splitShadowsWanted;
            if (splitShadowsWanted) renderer.shadowMap.needsUpdate = true;
          }
          if (sunLight) {
            sunLight.castShadow = !!splitShadowsWanted;
            if (splitShadowsWanted && sunLight.shadow && sunLight.shadow.mapSize.width > 512) {
              sunLight.shadow.mapSize.set(512, 512);
              if (sunLight.shadow.map) { sunLight.shadow.map.dispose(); sunLight.shadow.map = null; }
            }
          }
          if (scene && scene.fog && typeof scene.fog.density === "number" && savedSplitFogDensity !== null) {
            scene.fog.density = Math.max(savedSplitFogDensity, 0.0027);
          }
        },
        enableSplitScreen: function (spec1, spec2, opts) {
          if (!scene || !renderer || !physics) return;
          if (spec1) physics.setSpec(spec1);
          if (carVisual2) {
            var oldR2 = carVisual2.root;
            if (carVisual2.dispose) carVisual2.dispose(scene);
            if (oldR2 && oldR2.parent) oldR2.parent.remove(oldR2);
            releaseObjectGpuResources(oldR2);
            carVisual2 = null;
          }
          physics2 = new window.CMR.RallyRigidPhysics(spec2 || physics.spec, { silentEvents: true });
          if (physics.colliderQuery && physics2.setColliderQuery) physics2.setColliderQuery(physics.colliderQuery);
          if (window.CMR.CarBuilder && window.CMR.CarBuilder.create) {
            carVisual2 = window.CMR.CarBuilder.create(physics2.spec, { noLights: true });
          } else {
            carVisual2 = window.CMR.BaseCarVisual.create(physics2.spec);
          }
          // Disable shadow casting on P2 to keep FPS smooth with dual rendering
          if (carVisual2 && carVisual2.root && carVisual2.root.traverse) {
            carVisual2.root.traverse(function (o) {
              if (o.isMesh) o.castShadow = false;
              if (o.isLight && o.castShadow) o.castShadow = false;
            });
          }
          scene.add(carVisual2.root);
          viewW = window.innerWidth || 1280;
          viewH = Math.max(1, window.innerHeight || 720);
          var w = viewW, hh = Math.max(1, Math.floor(viewH * 0.5));
          camera2 = new THREE.PerspectiveCamera(60, w / hh, 0.15, camera ? camera.far : 1180);
          camRig2 = new window.CMR.CameraRig(camera2);
          camRig2.fovBoost = -8;
          if (camRig) camRig.fovBoost = -8;
          if (savedSplitPixelRatio === null) savedSplitPixelRatio = renderer.getPixelRatio();
          splitResMode = (opts && (opts.resolution === "auto" || opts.resolution === "perf" || opts.resolution === "hd")) ? opts.resolution : "hd";
          var nativeDpr = Math.max(1.0, window.devicePixelRatio || 1.0);
          if (splitResMode === "perf") {
            splitDrsPr = 0.80;
          } else if (splitResMode === "auto") {
            splitDrsPr = Math.max(1.0, Math.min(savedSplitPixelRatio, 1.15));
          } else {
            // HD real: al menos 1.0x nativo (hasta 1.25x si la pantalla lo soporta), sin bajar a borroso
            splitDrsPr = Math.max(1.0, Math.min(nativeDpr, 1.25));
          }
          splitDrsAccum = 0; splitDrsFrames = 0; splitDrsCool = 2.0; splitDrsHigh = 0;
          splitShadowsWanted = !!(opts && opts.shadows === true);
          if (renderer.shadowMap) {
            if (savedSplitShadowAuto === null) savedSplitShadowAuto = renderer.shadowMap.autoUpdate;
            if (savedSplitShadowEnabled === null) savedSplitShadowEnabled = renderer.shadowMap.enabled;
          }
          if (sunLight) {
            if (savedSplitSunCast === null) savedSplitSunCast = sunLight.castShadow;
            if (sunLight.shadow && savedSplitShadowSize === null) savedSplitShadowSize = sunLight.shadow.mapSize.width;
          }
          if (scene && scene.fog && typeof scene.fog.density === "number" && savedSplitFogDensity === null) {
            savedSplitFogDensity = scene.fog.density;
          }
          splitActive = true;
          if (window.CMR.VisualFX && window.CMR.VisualFX.upgradeCarMaterials && carVisual2) {
            window.CMR.VisualFX.upgradeCarMaterials(carVisual2);
          }
          // Sincronizar estado de faros de P2 inmediatamente con P1 / clima activo
          var wantP2Lights = !!(carVisual && carVisual.isLightPodOn && carVisual.isLightPodOn());
          if (!wantP2Lights && window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrent) {
            var curWL = window.CMR.WeatherSystem.getCurrent();
            if (curWL && curWL.autoLights) wantP2Lights = true;
          }
          if (carVisual2 && carVisual2.setLightPod) carVisual2.setLightPod(wantP2Lights);
          this.enforceSplitGfx();
          syncCameraFar();
          if (window.CMR.Events && window.CMR.Events.emit) window.CMR.Events.emit("split:toggled", true);
        },
        disableSplitScreen: function () {
          if (!splitActive && !carVisual2) return;
          splitActive = false;
          if (carVisual2) {
            var oldR2 = carVisual2.root;
            if (carVisual2.dispose) carVisual2.dispose(scene);
            if (oldR2 && oldR2.parent) oldR2.parent.remove(oldR2);
            releaseObjectGpuResources(oldR2);
            carVisual2 = null;
          }
          physics2 = null;
          camRig2 = null;
          camera2 = null;
          lastTrackInfo2 = null;
          if (camRig) camRig.fovBoost = 0;
          if (renderer) {
            renderer.setScissorTest(false);
            var w = window.innerWidth, h = Math.max(1, window.innerHeight);
            renderer.setViewport(0, 0, w, h);
            if (savedSplitPixelRatio !== null) {
              renderer.setPixelRatio(savedSplitPixelRatio);
              savedSplitPixelRatio = null;
            }
            if (renderer.shadowMap) {
              if (savedSplitShadowEnabled !== null) { renderer.shadowMap.enabled = savedSplitShadowEnabled; savedSplitShadowEnabled = null; }
              if (savedSplitShadowAuto !== null) { renderer.shadowMap.autoUpdate = savedSplitShadowAuto; savedSplitShadowAuto = null; }
              renderer.shadowMap.needsUpdate = true;
            }
          }
          if (sunLight) {
            if (savedSplitSunCast !== null) { sunLight.castShadow = savedSplitSunCast; savedSplitSunCast = null; }
            if (sunLight.shadow && savedSplitShadowSize !== null) {
              if (sunLight.shadow.mapSize.width !== savedSplitShadowSize) {
                sunLight.shadow.mapSize.set(savedSplitShadowSize, savedSplitShadowSize);
                if (sunLight.shadow.map) { sunLight.shadow.map.dispose(); sunLight.shadow.map = null; }
              }
              savedSplitShadowSize = null;
            }
          }
          if (scene && scene.fog && typeof scene.fog.density === "number" && savedSplitFogDensity !== null) {
            scene.fog.density = savedSplitFogDensity;
            savedSplitFogDensity = null;
          }
          viewW = window.innerWidth || 1280;
          viewH = Math.max(1, window.innerHeight || 720);
          if (camera) {
            camera.aspect = viewW / viewH;
            camera.updateProjectionMatrix();
          }
          if (window.CMR.Events && window.CMR.Events.emit) window.CMR.Events.emit("split:toggled", false);
        },
        resetSplitSpawn: function (sp1, sp2) {
          if (!track || !physics || !physics2 || !sp1 || !sp2) return;
          var holdIn = { throttle: 0, brake: 1, handbrake: 1, steer: 0 };
          var prevHold = startHoldActive;
          startHoldActive = true;
          physics.reset(sp1.x, sp1.y, sp1.z, sp1.heading);
          physics2.reset(sp2.x, sp2.y, sp2.z, sp2.heading);
          startHoldX = sp1.x; startHoldZ = sp1.z;
          startHold2X = sp2.x; startHold2Z = sp2.z;
          for (var si = 0; si < 4; si++) {
            physics.step(1 / 120, holdIn, track.query);
            physics.pos.x = sp1.x; physics.pos.z = sp1.z; physics.vel.set(0, 0, 0);
            physics2.step(1 / 120, holdIn, track.query);
            physics2.pos.x = sp2.x; physics2.pos.z = sp2.z; physics2.vel.set(0, 0, 0);
          }
          startHoldActive = prevHold;
          if (carVisual && carVisual.updateVisuals) carVisual.updateVisuals(physics, holdIn, camRig ? camRig.getMode().id : "chase");
          if (carVisual2 && carVisual2.updateVisuals) carVisual2.updateVisuals(physics2, holdIn, camRig2 ? camRig2.getMode().id : "chase");
          if (camRig) { camRig.shakeTime = 0; camRig.shakeMag = 0; camRig.snapTo(physics, carVisual); }
          if (camRig2) { camRig2.shakeTime = 0; camRig2.shakeMag = 0; camRig2.snapTo(physics2, carVisual2); }
          renderMainFrame();
        },
        get textures() { return textures; },
        showToast: showToast,
        get lastTrackInfo() { return lastTrackInfo; },
        get lastTrackInfo2() { return lastTrackInfo2; },
        isPaused: function () { return paused; },
        setPaused: function (v) {
          var wasPaused = paused;
          paused = !!v;
          if (wasPaused && !paused) lastTime = 0;
          window.CMR.Events.emit("engine:pauseChanged", { paused: paused, photo: photoModeActive, replay: replayModeActive });
        },
        getRunSnapshot: function () {
          if (!physics) return null;
          return {
            pos: { x: physics.pos.x, y: physics.pos.y, z: physics.pos.z },
            vel: { x: physics.vel.x, y: physics.vel.y, z: physics.vel.z },
            heading: physics.heading || 0,
            pitch: physics.pitch || 0,
            roll: physics.roll || 0,
            yawRate: physics.yawRate || 0,
            gear: physics.gear !== undefined ? physics.gear : 1,
            rpm: physics.rpm || 1150,
            turboBar: physics.turboBar || 0,
            lap: lap, lapTime: lapTime, bestLap: bestLap,
            lastProg: lastProg, passedHalf: passedHalf
          };
        },
        restoreRunSnapshot: function (snap) {
          if (!snap || !physics) return;
          var groundY = snap.pos.y;
          var q = (track && track.query) ? track.query(snap.pos.x, snap.pos.z) : null;
          if (q && isFinite(q.elevation)) {
            var minSafeY = q.elevation + ((physics.spec.suspRestLen || 0.5) - 0.12) + (physics.spec.wheelRadius || 0.33) - (physics.spec.suspAttachY || 0);
            groundY = Math.max(snap.pos.y, minSafeY);
          }
          physics.pos.set(snap.pos.x, groundY, snap.pos.z);
          physics.vel.set(snap.vel.x || 0, Math.max(0, snap.vel.y || 0), snap.vel.z || 0);
          physics.heading = snap.heading || 0;
          physics.pitch = snap.pitch || 0;
          physics.roll = snap.roll || 0;
          physics.yawRate = snap.yawRate || 0;
          physics.gear = snap.gear !== undefined ? snap.gear : 1;
          physics.rpm = snap.rpm || ((physics.spec && physics.spec.idleRpm) ? physics.spec.idleRpm : 1150);
          physics.turboBar = snap.turboBar || 0;
          physics.speedMs = Math.hypot(physics.vel.x, physics.vel.z);
          physics.speedKmh = physics.speedMs * 3.6;
          if (physics.quat) physics.quat.setFromEuler(new THREE.Euler(physics.pitch, physics.heading, physics.roll, "YXZ"));
          lap = snap.lap !== undefined ? snap.lap : 1;
          lapTime = snap.lapTime || 0;
          bestLap = snap.bestLap !== undefined ? snap.bestLap : null;
          lastProg = snap.lastProg || 0;
          passedHalf = !!snap.passedHalf;
          accumulator = 0; lastTime = 0;
          if (q) lastTrackInfo = q;
          var idleIn = { throttle: 0, brake: 0, handbrake: 0, steer: 0 };
          if (carVisual) {
            if (carVisual.chassisGroup) {
              carVisual.chassisGroup.position.copy(physics.pos);
              carVisual.chassisGroup.quaternion.copy(physics.quat);
            }
            if (carVisual.updateVisuals) carVisual.updateVisuals(physics, idleIn);
          }
          if (camRig) { camRig.shakeTime = 0; camRig.shakeMag = 0; camRig.snapTo(physics); }
        },
        isStartHold: function () { return startHoldActive; },
        setStartHold: function (v) {
          startHoldActive = !!v;
          if (startHoldActive && physics) {
            startHoldX = physics.pos.x;
            startHoldZ = physics.pos.z;
            physics.vel.set(0, 0, 0);
            physics.speedMs = 0;
            physics.speedKmh = 0;
            if (splitActive && physics2) {
              startHold2X = physics2.pos.x;
              startHold2Z = physics2.pos.z;
              physics2.vel.set(0, 0, 0);
              physics2.speedMs = 0;
              physics2.speedKmh = 0;
              if (camRig2) { camRig2.shakeTime = 0; camRig2.shakeMag = 0; }
            }
            accumulator = 0;
            lastTime = 0;
            if (camRig) { camRig.shakeTime = 0; camRig.shakeMag = 0; }
          }
        },
        warmupScene: function () {
          if (!renderer || !scene || !camera) return;
          var savedVis = [];
          var savedFc = [];
          var savedLights = [];
          var seenTex = {};
          var focusX = (physics && physics.pos) ? physics.pos.x : 0;
          var focusZ = (physics && physics.pos) ? physics.pos.z : 0;
          var prevShadow = renderer.shadowMap ? renderer.shadowMap.enabled : false;
          var prevAutoSh = renderer.shadowMap ? renderer.shadowMap.autoUpdate : false;
          var prevCamPos = camera.position.clone();
          var prevCamQuat = camera.quaternion.clone();
          var prevCamUp = camera.up.clone();
          var prevCamNear = camera.near;
          var prevCamFar = camera.far;
          var prevCamFov = camera.fov;

          function isNearFocus(obj) {
            if (!obj || !obj.position) return true;
            var dx = obj.position.x - focusX, dz = obj.position.z - focusZ;
            return (dx * dx + dz * dz) <= 62500; // <= 250m
          }

          try {
            if (window.CMR.SkyDome && window.CMR.SkyDome.updateFollow) window.CMR.SkyDome.updateFollow(camera, 0);
            if (window.CMR.HorizonWorld && window.CMR.HorizonWorld.updateFollow) window.CMR.HorizonWorld.updateFollow(camera, 0);

            // 1. Subir texturas y activar temporalmente objetos ocultos y luces con intensity === 0 (sin tocar castShadow ni visible de luces)
            scene.traverse(function (o) {
              if (!o) return;
              if (o.isLight) {
                if ((o.isPointLight || o.isSpotLight) && o.intensity === 0) {
                  savedLights.push({ obj: o, intensity: o.intensity });
                  o.intensity = 0.02;
                }
                return;
              }
              if (o.visible === false) {
                // Evitar forzar miles de chunks lejanos si son mallas de pista/escenario fuera de radio
                var keepTemp = (o.isPoints || o.isLineSegments || o.isSprite || o.isGroup || !o.geometry || isNearFocus(o));
                if (keepTemp) {
                  savedVis.push(o);
                  o.visible = true;
                }
              }
              if (o.frustumCulled && (o.isMesh || o.isInstancedMesh || o.isPoints || o.isSprite || o.isLineSegments)) {
                var isCarTree = false;
                var p = o;
                while (p) {
                  if ((carVisual && p === carVisual.root) || (carVisual2 && p === carVisual2.root)) { isCarTree = true; break; }
                  p = p.parent;
                }
                if (isCarTree || isNearFocus(o)) {
                  savedFc.push(o);
                  o.frustumCulled = false;
                }
              }
              if (o.material) {
                var mats = Array.isArray(o.material) ? o.material : [o.material];
                for (var mi = 0; mi < mats.length; mi++) {
                  var m = mats[mi];
                  if (!m) continue;
                  for (var mk in m) {
                    var tv = m[mk];
                    if (tv && tv.isTexture && tv.uuid && !seenTex[tv.uuid]) {
                      seenTex[tv.uuid] = true;
                      if (renderer.initTexture) {
                        try { renderer.initTexture(tv); } catch (eTex) {}
                      }
                    }
                  }
                  if (m.uniforms) {
                    for (var uk in m.uniforms) {
                      var uv = m.uniforms[uk] && m.uniforms[uk].value;
                      if (uv && uv.isTexture && uv.uuid && !seenTex[uv.uuid]) {
                        seenTex[uv.uuid] = true;
                        if (renderer.initTexture) {
                          try { renderer.initTexture(uv); } catch (eUTex) {}
                        }
                      }
                    }
                  }
                }
              }
            });

            // 2. Forzar visibilidad del cockpit y subgrupos del auto jugador para compilar 100% de sus materiales/shaders
            var carRootsW = [carVisual, carVisual2];
            for (var cw = 0; cw < carRootsW.length; cw++) {
              var cvW = carRootsW[cw];
              if (!cvW || !cvW.root) continue;
              cvW.root.traverse(function (co) {
                if (co.visible === false && !co.isLight) {
                  savedVis.push(co);
                  co.visible = true;
                }
                if (co.frustumCulled) {
                  savedFc.push(co);
                  co.frustumCulled = false;
                }
              });
            }

            if (renderer.shadowMap) {
              renderer.shadowMap.autoUpdate = false;
              renderer.shadowMap.needsUpdate = prevShadow;
            }
            if (physics && physics.pos) updateSunShadowTransform(physics.pos);

            // 3. Compilación y render oculto hacia adelante (con sombras del perfil activo)
            if (renderer.compile) {
              try { renderer.compile(scene, camera); } catch (eC1) {}
            }
            renderer.render(scene, camera);

            // 4. Pasada trasera (180°) para compilar e inicializar props/chunks detrás del auto
            if (physics && physics.pos) {
              var hdW = physics.heading || 0;
              var bx = -Math.sin(hdW), bz = -Math.cos(hdW);
              camera.position.set(physics.pos.x - bx * 6.0, physics.pos.y + 2.2, physics.pos.z - bz * 6.0);
              camera.lookAt(physics.pos.x + bx * 14.0, physics.pos.y + 0.9, physics.pos.z + bz * 14.0);
              camera.updateMatrixWorld(true);
              renderer.render(scene, camera);
            }

            // 5. Ajuste fino #1: compilar variantes SIN sombras (renderer.shadowMap.enabled = false) y calentar espejos
            if (renderer.shadowMap) renderer.shadowMap.enabled = false;
            if (carVisual && carVisual.warmupMirrors) carVisual.warmupMirrors(renderer, scene);
            if (carVisual2 && carVisual2.warmupMirrors) carVisual2.warmupMirrors(renderer, scene);
            if (prevShadow && renderer.compile) {
              try { renderer.compile(scene, camera); } catch (eC2) {}
            }
          } catch (eWarm) {
            console.warn("[CMR Engine] warmupScene partial warning:", eWarm);
          } finally {
            // 6. Restaurar estado exacto inicial
            for (var li = 0; li < savedLights.length; li++) {
              savedLights[li].obj.intensity = savedLights[li].intensity;
            }
            for (var fi = 0; fi < savedFc.length; fi++) {
              savedFc[fi].frustumCulled = true;
            }
            for (var vi = 0; vi < savedVis.length; vi++) {
              savedVis[vi].visible = false;
            }
            if (renderer.shadowMap) {
              renderer.shadowMap.enabled = prevShadow;
              renderer.shadowMap.autoUpdate = prevAutoSh;
              renderer.shadowMap.needsUpdate = prevShadow;
            }
            camera.near = prevCamNear;
            camera.far = prevCamFar;
            camera.fov = prevCamFov;
            camera.position.copy(prevCamPos);
            camera.quaternion.copy(prevCamQuat);
            camera.up.copy(prevCamUp);
            camera.updateProjectionMatrix();
            if (camRig && physics) camRig.snapTo(physics, carVisual);
            if (window.CMR.SkyDome && window.CMR.SkyDome.updateFollow) window.CMR.SkyDome.updateFollow(camera, 0);
            if (window.CMR.HorizonWorld && window.CMR.HorizonWorld.updateFollow) window.CMR.HorizonWorld.updateFollow(camera, 0);
          }
          renderMainFrame();
        },
        resetCarToSpawn: function (skipRender) {
          if (!track || !physics) return;
          if (window.CMR.DamageAdvanced && window.CMR.DamageAdvanced.clearDebris) {
            window.CMR.DamageAdvanced.clearDebris();
          }
          accumulator = 0; lastTime = 0;
          lap = 1; lapTime = 0; lastProg = 0; passedHalf = false;
          var sp0 = track.getStartSpawn();
          physics.reset(sp0.x, sp0.y + 0.06, sp0.z, sp0.heading);
          physics.rpm = (physics.spec && physics.spec.idleRpm) ? physics.spec.idleRpm : 1150;
          var prevHold = startHoldActive;
          startHoldActive = true;
          startHoldX = sp0.x; startHoldZ = sp0.z;
          var holdIn = { throttle: 0, brake: 1, handbrake: 1, steer: 0 };
          for (var si = 0; si < 4; si++) {
            physics.step(1 / 120, holdIn, track.query);
            physics.pos.x = sp0.x; physics.pos.z = sp0.z;
            physics.vel.set(0, 0, 0);
          }
          startHoldActive = prevHold;
          if (physics.gear !== undefined && physics.gear < 1) physics.gear = 1;
          lastTrackInfo = track.query ? track.query(sp0.x, sp0.z) : { progress: 0, elevation: sp0.y };
          if (carVisual && carVisual.updateVisuals) carVisual.updateVisuals(physics, holdIn);
          if (camRig) { camRig.shakeTime = 0; camRig.shakeMag = 0; camRig.snapTo(physics); }
          if (!skipRender && renderer && scene && camera) renderer.render(scene, camera);
        },
        isPhotoMode: function () { return photoModeActive; },
        setPhotoMode: function (active, cam) {
          photoModeActive = !!active;
          photoCamera = active ? (cam || camera) : null;
          if (!active) lastTime = 0;
          window.CMR.Events.emit("engine:pauseChanged", { paused: paused, photo: photoModeActive, replay: replayModeActive });
        },
        isReplayMode: function () { return replayModeActive; },
        setReplayMode: function (active, cam) {
          replayModeActive = !!active;
          replayCamera = active ? (cam || camera) : null;
          if (!active) lastTime = 0;
          window.CMR.Events.emit("engine:pauseChanged", { paused: paused, photo: photoModeActive, replay: replayModeActive, flashback: flashbackModeActive });
        },
        isFlashbackMode: function () { return flashbackModeActive; },
        setFlashbackMode: function (active) {
          flashbackModeActive = !!active;
          accumulator = 0;
          lastTime = 0;
          window.CMR.Events.emit("engine:pauseChanged", { paused: paused, photo: photoModeActive, replay: replayModeActive, flashback: flashbackModeActive });
        },
        getEngineLapMeta: function (out) {
          if (!out) return;
          out.lap = lap;
          out.lapTime = lapTime;
          out.bestLap = bestLap;
          out.lastProg = lastProg;
          out.passedHalf = passedHalf;
        },
        setEngineLapMeta: function (m) {
          if (!m) return;
          lap = m.lap !== undefined ? m.lap : 1;
          lapTime = m.lapTime || 0;
          bestLap = m.bestLap !== undefined ? m.bestLap : null;
          lastProg = m.lastProg || 0;
          passedHalf = !!m.passedHalf;
          accumulator = 0;
          lastTime = 0;
        },
        refreshHudStatic: function () {
          if (!track || !physics) return;
          var inf = track.query ? track.query(physics.pos.x, physics.pos.z) : (lastTrackInfo || { progress: 0 });
          lastTrackInfo = inf;
          if (window.CMR.CustomHud && window.CMR.CustomHud.update) {
            _staticHudInput.steer = physics.steerAngle || 0;
            _hudMeta.lap = lap;
            _hudMeta.lapTime = lapTime;
            _hudMeta.bestLap = bestLap;
            _hudMeta.fps = currentFps;
            window.CMR.CustomHud.update(0.016, physics, _staticHudInput, inf, _hudMeta);
          }
        },
        replaceCarVisual: function (nv) {
          var oldRoot = carVisual ? carVisual.root : null;
          if (carVisual && carVisual.dispose) carVisual.dispose(scene);
          if (oldRoot && oldRoot !== nv.root) {
            if (oldRoot.parent) oldRoot.parent.remove(oldRoot);
            releaseObjectGpuResources(oldRoot);
          }
          carVisual = nv;
          scene.add(carVisual.root);
          if (renderer && renderer.renderLists && renderer.renderLists.dispose) renderer.renderLists.dispose();
        },
        replaceTrack: function (nt) {
          // 1. Asegurar salida limpia de Repetición TV, Modo Foto y Flashback ANTES de cambiar pista
          replayModeActive = false;
          replayCamera = null;
          photoModeActive = false;
          photoCamera = null;
          flashbackModeActive = false;
          if (track && track.dispose) track.dispose();
          if (renderer && renderer.renderLists && renderer.renderLists.dispose) renderer.renderLists.dispose();
          if (window.CMR.Perf && window.CMR.Perf.setDynamicTier) window.CMR.Perf.setDynamicTier(0);
          track = nt;

          // 2. Reiniciar variables de tiempo/progreso/acumulador de física
          accumulator = 0;
          lastTime = 0;
          lap = 1;
          lapTime = 0;
          bestLap = null;
          lastProg = 0;
          passedHalf = false;

          // 3. Apoyar el chasis suavemente sobre el punto 0 (physics.reset ya suma restHeight -> sin caída brusca!)
          var sp = track.getStartSpawn();
          physics.reset(sp.x, sp.y + 0.06, sp.z, sp.heading);
          physics.rpm = (physics.spec && physics.spec.idleRpm) ? physics.spec.idleRpm : 1150;
          var prevHoldR = startHoldActive;
          startHoldActive = true;
          startHoldX = sp.x; startHoldZ = sp.z;
          var settleIn = { throttle: 0, brake: 1, handbrake: 1, steer: 0 };
          for (var siR = 0; siR < 4; siR++) {
            physics.step(1 / 120, settleIn, track.query);
            physics.pos.x = sp.x; physics.pos.z = sp.z;
            physics.vel.set(0, 0, 0);
          }
          startHoldActive = prevHoldR;

          lastTrackInfo = track.query ? track.query(sp.x, sp.z) : { progress: 0, elevation: sp.y };
          if (carVisual) {
            if (carVisual.chassisGroup) {
              carVisual.chassisGroup.position.copy(physics.pos);
              carVisual.chassisGroup.quaternion.copy(physics.quat);
            }
            if (carVisual.updateVisuals) {
              carVisual.updateVisuals(physics, settleIn);
            }
          }
          camRig.shakeTime = 0; camRig.shakeMag = 0;
          camRig.snapTo(physics);
          var menuShowing = !!(window.CMR.Menus && window.CMR.Menus.isMenuOpen && window.CMR.Menus.isMenuOpen());
          var loaderShowing = !!(window.CMR.Menus && window.CMR.Menus.isLoading && window.CMR.Menus.isLoading());
          if (renderer && scene && camera && !menuShowing && !loaderShowing) {
            if (window.CMR.SkyDome && window.CMR.SkyDome.updateFollow) window.CMR.SkyDome.updateFollow(camera, 0);
            if (window.CMR.HorizonWorld && window.CMR.HorizonWorld.updateFollow) window.CMR.HorizonWorld.updateFollow(camera, 0);
            if (renderer.shadowMap.enabled && !renderer.shadowMap.autoUpdate) renderer.shadowMap.needsUpdate = true;
            drsScale = 1.0; drsAccum = 0; drsFrames = 0; drsHighStreak = 0; drsLowStreak = 0;
            panicAccum = 0; panicFrames = 0;
            renderer.render(scene, camera);
          }
        }
      };
      return _ctxApi;
    }
  };
})();
