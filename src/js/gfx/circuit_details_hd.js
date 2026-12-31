/* ==========================================================
   STAGEMETRY v5.59 — CircuitDetailsHD
   Módulo modular de arquitectura y ambientación 3D para circuitos
   internacionales permanentes (Spa-Francorchamps, etc.):
   - Tribunas escalonadas cubiertas y abiertas con cimientos profundos
     y bloques de público de colores (InstancedMesh).
   - Boxes de resistencia secundarios (Endurance Pits) y torre de cronometraje.
   - Puentes peatonales / pasarelas de patrocinadores sobre la pista.
   - Carteles de frenada (150 / 100 / 50 m) y carteles con nombre de curva.
   - Puestos de comisarios (marshal posts) con banderas.
   - Muros de neumáticos (tire walls) rojo/blanco con InstancedMesh.
   - Caminos de servicio y acceso (asfalto secundario apoyado en el terreno).
   - Zona de paddock detrás de boxes (camiones de equipo y carpas).
   - Bosque denso de las Ardenas (pinos/abetos InstancedMesh respetando reserveClear).
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var texCache = {};
  var animState = {
    time: 0, ferris: [], flags: [], beacons: [], ledMat: null,
    crowdLayer: null, standCrowdLayer: null, getGroundY: null,
    nightGroup: null, lampHalos: [], lampHaloPoints: null, lampHaloMat: null, lampBeamGroup: null, lampBeamMatMain: null, lampBeamMatPerim: null, groundPoolMain: null, groundPoolPerim: null, groundPoolMatMain: null, groundPoolMatPerim: null, towerLightPool: [], towerLightSlots: [], lightPoolTick: 0, warmGlows: [], warmGlowPoints: null, warmGlowMat: null, lampPanelMat: null, lampRimMat: null, digiGlowMat: null, digiGlows: [], digiGlowPoints: null, soffitMat: null, ledStripMat: null, vipMat: null, ferrisCabMat: null, haloTick: 0,
    flashes: null, fireworks: null, rcClocks: [], standCrowdTick: 0, standCrowdDt: 0, lastWeather: ""
  };

  function makeGlowSpriteTex() {
    return getSignTexture("circuit_glow_halo_v4", 128, 128, function (ctx, w, h) {
      var g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
      g.addColorStop(0.00, "rgba(255,255,255,1.0)");
      g.addColorStop(0.16, "rgba(255,248,232,0.88)");
      g.addColorStop(0.38, "rgba(255,238,205,0.34)");
      g.addColorStop(0.68, "rgba(218,230,255,0.09)");
      g.addColorStop(1.00, "rgba(0,0,0,0.0)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    });
  }

  function makeSoftWarmGlowTex() {
    return getSignTexture("circuit_warm_glow_v7", 128, 128, function (ctx, w, h) {
      var g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
      g.addColorStop(0.00, "rgba(255,220,155,0.58)");
      g.addColorStop(0.32, "rgba(255,192,110,0.34)");
      g.addColorStop(0.68, "rgba(220,138,52,0.12)");
      g.addColorStop(1.00, "rgba(0,0,0,0.0)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    });
  }

  function makeGroundPoolTex() {
    return getSignTexture("circuit_ground_pool_v9", 128, 128, function (ctx, w, h) {
      var g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
      g.addColorStop(0.00, "rgba(255,242,214,0.92)");
      g.addColorStop(0.28, "rgba(255,228,180,0.52)");
      g.addColorStop(0.60, "rgba(255,210,145,0.18)");
      g.addColorStop(0.86, "rgba(230,180,115,0.04)");
      g.addColorStop(1.00, "rgba(0,0,0,0.0)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    });
  }

  function makeVolumetricBeamMat(colorHex) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(colorHex || 0xffedd0) },
        uOpacity: { value: 0.0 }
      },
      vertexShader: [
        "varying vec2 vUv;",
        "varying vec3 vNormalV;",
        "varying vec3 vViewPos;",
        "void main() {",
        "  vUv = uv;",
        "  vec4 localPos = vec4(position, 1.0);",
        "  vec3 localNor = normal;",
        "  #ifdef USE_INSTANCING",
        "    localPos = instanceMatrix * localPos;",
        "    localNor = mat3(instanceMatrix) * localNor;",
        "  #endif",
        "  vec4 mv = modelViewMatrix * localPos;",
        "  vNormalV = normalMatrix * localNor;",
        "  vViewPos = -mv.xyz;",
        "  gl_Position = projectionMatrix * mv;",
        "}"
      ].join("\n"),
      fragmentShader: [
        "uniform vec3 uColor;",
        "uniform float uOpacity;",
        "varying vec2 vUv;",
        "varying vec3 vNormalV;",
        "varying vec3 vViewPos;",
        "void main() {",
        "  float camDist = length(vViewPos);",
        "  vec3 vDir = vViewPos / max(camDist, 0.0001);",
        "  float ndv = max(dot(normalize(vNormalV), vDir), 0.0);",
        "  float fresnel = pow(max(ndv, 0.0001), 2.35);",
        "  float fadeFar = pow(max(smoothstep(0.0, 0.86, vUv.y), 0.0001), 1.35);",
        "  float fadeNear = smoothstep(1.0, 0.90, vUv.y);",
        "  float nearCam = smoothstep(2.0, 8.5, camDist);",
        "  float alpha = fresnel * fadeFar * fadeNear * nearCam * uOpacity;",
        "  if (alpha < 0.003) discard;",
        "  gl_FragColor = vec4(uColor, alpha);",
        "}"
      ].join("\n"),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
      side: THREE.FrontSide
    });
  }

  function buildDistanceGlowPoints(ptsList, mapTex, colorHex, boostStart, boostSpan, boostBase, boostMax) {
    if (!ptsList || !ptsList.length) return null;
    var n = ptsList.length;
    var posArr = new Float32Array(n * 3);
    var sizeArr = new Float32Array(n);
    for (var i = 0; i < n; i++) {
      var p = ptsList[i];
      posArr[i * 3] = p.x; posArr[i * 3 + 1] = p.y; posArr[i * 3 + 2] = p.z;
      sizeArr[i] = p.s;
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizeArr, 1));
    var mat = new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: mapTex },
        uColor: { value: new THREE.Color(colorHex) },
        uOpacity: { value: 0.0 },
        uScale: { value: Math.max(220.0, (window.innerHeight || 720) * 0.55) },
        uBoostStart: { value: boostStart },
        uBoostSpan: { value: boostSpan },
        uBoostBase: { value: boostBase },
        uBoostMax: { value: boostMax }
      },
      vertexShader: [
        "attribute float aSize;",
        "uniform float uScale;",
        "uniform float uBoostStart;",
        "uniform float uBoostSpan;",
        "uniform float uBoostBase;",
        "uniform float uBoostMax;",
        "void main() {",
        "  vec4 mv = modelViewMatrix * vec4(position, 1.0);",
        "  float dist = max(-mv.z, 1.0);",
        "  float boost = uBoostBase + clamp((dist - uBoostStart) / uBoostSpan, 0.0, uBoostMax);",
        "  gl_PointSize = clamp((aSize * boost * uScale) / dist, 1.0, 260.0);",
        "  gl_Position = projectionMatrix * mv;",
        "}"
      ].join("\n"),
      fragmentShader: [
        "uniform sampler2D uMap;",
        "uniform vec3 uColor;",
        "uniform float uOpacity;",
        "void main() {",
        "  vec4 t = texture2D(uMap, gl_PointCoord);",
        "  float a = t.a * uOpacity;",
        "  if (a < 0.008) discard;",
        "  gl_FragColor = vec4(t.rgb * uColor, a);",
        "}"
      ].join("\n"),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    var ptsObj = new THREE.Points(geo, mat);
    ptsObj.frustumCulled = false;
    ptsObj.visible = false;
    return { points: ptsObj, mat: mat };
  }

  var lastPlacementLog = [];
  function clear() {
    animState.time = 0;
    animState.ferris = [];
    animState.flags = [];
    animState.beacons = [];
    animState.ledMat = null;
    animState.crowdLayer = null;
    animState.standCrowdLayer = null;
    animState.getGroundY = null;
    animState.nightGroup = null;
    animState.lampHalos = [];
    animState.lampHaloPoints = null;
    animState.lampHaloMat = null;
    animState.lampBeamGroup = null;
    animState.lampBeamMatMain = null;
    animState.lampBeamMatPerim = null;
    animState.groundPoolMain = null;
    animState.groundPoolPerim = null;
    animState.groundPoolMatMain = null;
    animState.groundPoolMatPerim = null;
    animState.towerLightPool = [];
    animState.towerLightSlots = [];
    animState.lightPoolTick = 0;
    animState.warmGlows = [];
    animState.warmGlowPoints = null;
    animState.warmGlowMat = null;
    animState.lampPanelMat = null;
    animState.lampRimMat = null;
    animState.digiGlowMat = null;
    animState.digiGlows = [];
    animState.digiGlowPoints = null;
    animState.soffitMat = null;
    animState.ledStripMat = null;
    animState.vipMat = null;
    animState.haloTick = 0;
    animState.ferrisCabMat = null;
    animState.flashes = null;
    animState.fireworks = null;
    animState.rcClocks = [];
    animState.standCrowdTick = 0;
    animState.standCrowdDt = 0;
    animState.lastWeather = "";
  }

  var _syncDirTmp = new THREE.Vector3();
  function updateTowerLightPoolAt(cxP, czP, maxR) {
    var slots = animState.towerLightSlots;
    if (!slots.length || !window.CMR.LightPool || !window.CMR.LightPool.request) return;
    var rLim = maxR || 240.0;
    var maxR2 = rLim * rLim;
    var best0 = -1, best1 = -1, d0 = maxR2, d1 = maxR2;
    for (var siP = 0; siP < slots.length; siP++) {
      var slP = slots[siP];
      var ddx = slP.x - cxP, ddz = slP.z - czP;
      var dd2 = ddx * ddx + ddz * ddz;
      if (dd2 > maxR2) continue;
      if (dd2 < d0) { d1 = d0; best1 = best0; d0 = dd2; best0 = siP; }
      else if (dd2 < d1) { d1 = dd2; best1 = siP; }
    }
    var maxTowerReq = ((window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile()) ||
      (window.CMR.Perf && window.CMR.Perf.budget && window.CMR.Perf.budget("maxPointLights") <= 1)) ? 1 : 2;
    if (best0 >= 0) {
      var s0 = slots[best0];
      var ef0 = Math.max(0.0, Math.min(1.0, (rLim - Math.sqrt(d0)) / 45.0));
      var i0 = (s0.intensity || 1.45) * ef0;
      if (i0 > 0.01) window.CMR.LightPool.request(5, s0.x, s0.y, s0.z, s0.color || 0xffe9c6, i0, s0.dist || 46.0, s0.decay || 1.75);
    }
    if (maxTowerReq > 1 && best1 >= 0) {
      var s1 = slots[best1];
      var ef1 = Math.max(0.0, Math.min(1.0, (rLim - Math.sqrt(d1)) / 45.0));
      var i1 = (s1.intensity || 1.45) * ef1;
      if (i1 > 0.01) window.CMR.LightPool.request(5, s1.x, s1.y, s1.z, s1.color || 0xffe9c6, i1, s1.dist || 46.0, s1.decay || 1.75);
    }
  }

  function syncLightsForCamera(cam) {
    if (!cam) return;
    var wObj = (window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrent) ? window.CMR.WeatherSystem.getCurrent() : null;
    if (!wObj || wObj.time !== "night") return;
    cam.getWorldDirection(_syncDirTmp);
    updateTowerLightPoolAt(cam.position.x + _syncDirTmp.x * 85.0, cam.position.z + _syncDirTmp.z * 85.0, 290.0);
  }

  function update(dt, physics) {
    if (!dt || dt <= 0) return;
    animState.time += dt;
    var t = animState.time;
    for (var i = 0; i < animState.ferris.length; i++) {
      var fw = animState.ferris[i];
      fw.rotor.rotation.z += dt * 0.14;
      var rz = -fw.rotor.rotation.z;
      for (var c = 0; c < fw.cabins.length; c++) fw.cabins[c].rotation.z = rz;
    }
    for (var f = 0; f < animState.flags.length; f++) {
      var fl = animState.flags[f];
      fl.pivot.rotation.y = fl.baseYaw + Math.sin(t * 3.8 + fl.phase) * 0.28 + Math.sin(t * 7.2 + fl.phase * 1.6) * 0.08;
    }
    for (var b = 0; b < animState.beacons.length; b++) {
      var bc = animState.beacons[b];
      var on = Math.sin(t * 9.5 + bc.phase) > 0;
      if (bc.isRed) bc.mat.color.setHex(on ? 0xef4444 : 0x3b0d0d);
      else if (bc.isMed) bc.mat.color.setHex(on ? 0x38bdf8 : 0x0c2d48);
      else bc.mat.color.setHex(on ? 0xfacc15 : 0x422006);
    }
    var engCtxNow = (window.CMR.Engine && window.CMR.Engine.getContext) ? window.CMR.Engine.getContext() : null;
    var isPhotoNow = !!(engCtxNow && engCtxNow.isPhotoMode && engCtxNow.isPhotoMode());
    if (animState.rcClocks && animState.rcClocks.length > 0) {
      for (var rci = 0; rci < animState.rcClocks.length; rci++) {
        var rc = animState.rcClocks[rci];
        rc.timer -= dt;
        if (rc.timer <= 0) {
          rc.timer = 0.35;
          if (!isPhotoNow && physics && rc.x !== undefined) {
            var dRc2 = (physics.pos.x - rc.x) * (physics.pos.x - rc.x) + (physics.pos.z - rc.z) * (physics.pos.z - rc.z);
            if (dRc2 > 102400) continue; // >320m: omitir redibujo Canvas y subida GPU
          }
          var sTot = Math.max(0, t);
          var hh = Math.floor(sTot / 3600) % 24;
          var mm = Math.floor(sTot / 60) % 60;
          var ss = Math.floor(sTot) % 60;
          var cs = Math.floor((sTot - Math.floor(sTot)) * 100);
          rc.draw((hh < 10 ? "0" : "") + hh + ":" + (mm < 10 ? "0" : "") + mm + ":" + (ss < 10 ? "0" : "") + ss,
                  (mm < 10 ? "0" : "") + mm + ":" + (ss < 10 ? "0" : "") + ss + "." + (cs < 10 ? "0" : "") + cs, "GREEN");
        }
      }
    }
    if (animState.ledMat) {
      var pulse = 0.72 + 0.28 * Math.sin(t * 4.2);
      animState.ledMat.color.setRGB(0.16 * pulse, 0.92 * pulse, 0.42 * pulse);
    }
    var wObjC = (window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrent) ? window.CMR.WeatherSystem.getCurrent() : null;
    var wNow = wObjC ? wObjC.id : "day";
    var isNight = !!(wObjC && wObjC.time === "night");
    var isDusk = !!(wObjC && wObjC.time === "sunset");
    var isDark = isNight || isDusk;

    if ((animState.crowdLayer || animState.standCrowdLayer) && physics && window.CMR.CrowdRig && window.CMR.CrowdRig.animateCrowd) {
      var px = physics.pos.x, pz = physics.pos.z;
      var vx = (physics.vel && physics.vel.x) ? physics.vel.x : 0;
      var vz = (physics.vel && physics.vel.z) ? physics.vel.z : 0;
      var spd = physics.speedMs || Math.hypot(vx, vz);
      var rx = -Math.cos(physics.heading || 0), rz = Math.sin(physics.heading || 0);
      var isStorm = !!(wObjC && (wObjC.precip === "rain" || wObjC.precip === "snow"));
      var isMobU = !!(window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile());
      if (animState.crowdLayer) {
        window.CMR.CrowdRig.animateCrowd(animState.crowdLayer, dt, px, pz, vx, vz, spd, rx, rz, isStorm, animState.getGroundY, { maxDistSq: isMobU ? 9025 : 14400, allowFlee: false, reportAudio: false });
      }
      if (animState.standCrowdLayer) {
        animState.standCrowdDt += dt;
        animState.standCrowdTick = (animState.standCrowdTick + 1) & 1;
        if (animState.standCrowdTick === 0) {
          window.CMR.CrowdRig.animateCrowd(animState.standCrowdLayer, animState.standCrowdDt, px, pz, vx, vz, spd, rx, rz, isStorm, null, { maxDistSq: isMobU ? 7225 : 11025, allowFlee: false, reportAudio: false });
          animState.standCrowdDt = 0;
        }
      }
    }

    // Luces nocturnas (LightPool global, halos/glows GPU Points, tribunas cálidas, ventanas VIP y rueda de la fortuna)
    if (animState.lastWeather !== wNow) {
      animState.lastWeather = wNow;
      if (animState.nightGroup) animState.nightGroup.visible = isNight;
      if (window.CMR.CrowdRig && window.CMR.CrowdRig.setNightTint) {
        window.CMR.CrowdRig.setNightTint(animState.crowdLayer, isNight);
        window.CMR.CrowdRig.setNightTint(animState.standCrowdLayer, isNight);
      }
      var haloOp = isNight ? 0.56 : (isDusk ? 0.26 : 0.0);
      if (animState.lampHaloPoints && animState.lampHaloMat) {
        animState.lampHaloMat.uniforms.uOpacity.value = haloOp;
        animState.lampHaloPoints.visible = haloOp > 0.01;
      }
      if (animState.lampBeamGroup) {
        var isFoggy = !!(wObjC && (wObjC.precip !== "none" || wObjC.cond === "fog"));
        var showBeams = isNight || isDusk || isFoggy;
        animState.lampBeamGroup.visible = showBeams;
        if (animState.lampBeamMatMain) {
          animState.lampBeamMatMain.uniforms.uOpacity.value = isNight ? 0.12 : (isDusk ? 0.055 : (isFoggy ? 0.04 : 0.0));
        }
        if (animState.lampBeamMatPerim) {
          animState.lampBeamMatPerim.uniforms.uOpacity.value = isNight ? 0.20 : (isDusk ? 0.09 : (isFoggy ? 0.06 : 0.0));
        }
      }
      if (animState.groundPoolMain && animState.groundPoolMatMain) {
        var gpOn = isNight || isDusk || !!(wObjC && (wObjC.precip !== "none" || wObjC.cond === "fog"));
        animState.groundPoolMain.visible = gpOn;
        animState.groundPoolMatMain.opacity = isNight ? 0.16 : (isDusk ? 0.08 : (gpOn ? 0.06 : 0.0));
      }
      if (animState.groundPoolPerim && animState.groundPoolMatPerim) {
        var gppOn = isNight || isDusk || !!(wObjC && (wObjC.precip !== "none" || wObjC.cond === "fog"));
        animState.groundPoolPerim.visible = gppOn;
        animState.groundPoolMatPerim.opacity = isNight ? 0.44 : (isDusk ? 0.22 : (gppOn ? 0.14 : 0.0));
      }
      animState.lightPoolTick = 0;
      if (animState.warmGlowPoints && animState.warmGlowMat) {
        var wgOp = isNight ? 0.46 : (isDusk ? 0.20 : 0.0);
        animState.warmGlowMat.uniforms.uOpacity.value = wgOp;
        animState.warmGlowPoints.visible = wgOp > 0.01;
      }
      if (animState.lampPanelMat) {
        animState.lampPanelMat.color.setHex(isNight ? 0xfff3d6 : (isDusk ? 0xffe0ad : 0x94a3b8));
      }
      if (animState.lampRimMat) {
        animState.lampRimMat.color.setHex(isNight ? 0xc8a468 : (isDusk ? 0x7c6440 : 0x262c36));
      }
      if (animState.digiGlowPoints && animState.digiGlowMat) {
        var dgOp = isNight ? 0.34 : (isDusk ? 0.16 : 0.0);
        animState.digiGlowMat.uniforms.uOpacity.value = dgOp;
        animState.digiGlowPoints.visible = dgOp > 0.01;
      }
      if (animState.soffitMat) {
        animState.soffitMat.emissiveIntensity = isNight ? 0.58 : (isDusk ? 0.22 : 0.0);
      }
      if (animState.ledStripMat) {
        animState.ledStripMat.color.setHex(isNight ? 0xffe2a3 : (isDusk ? 0xd9a85c : 0x4b5563));
      }
      if (animState.vipMat) {
        animState.vipMat.emissive.setHex(isNight ? 0xffd28a : (isDusk ? 0x6b4c1e : 0x000000));
        animState.vipMat.emissiveIntensity = isNight ? 0.72 : (isDusk ? 0.30 : 0.0);
      }
      if (animState.ferrisCabMat) {
        animState.ferrisCabMat.color.setHex(isNight ? 0xfef08a : 0xf8fafc);
      }
    }

    // Mantener uScale de glows GPU sincronizado si cambia el tamaño de pantalla (escalado por distancia en vertex shader!)
    if (isDark) {
      var uScNow = Math.max(220.0, (window.innerHeight || 720) * 0.55);
      if (animState.lampHaloMat) animState.lampHaloMat.uniforms.uScale.value = uScNow;
      if (animState.warmGlowMat) animState.warmGlowMat.uniforms.uScale.value = uScNow;
      if (animState.digiGlowMat) animState.digiGlowMat.uniforms.uScale.value = uScNow;
    }

    // Solicitar hasta 2 luces de torres al LightPool global cada frame nocturno (LightPool.reset() corre por frame)
    if (isNight && physics && animState.towerLightSlots.length > 0) {
      var hdP = physics.heading || 0;
      updateTowerLightPoolAt(physics.pos.x + Math.sin(hdP) * 55.0, physics.pos.z + Math.cos(hdP) * 55.0, 240.0);
    }

    // Flashes de cámaras en las tribunas y fotógrafos (más intensos de noche y atardecer!)
    if (animState.flashes) {
      var fl = animState.flashes;
      fl.points.visible = true;
      fl.mat.opacity = isNight ? 0.96 : (isDusk ? 0.62 : 0.22);
      fl.mat.size = isNight ? 1.65 : 1.25;
      fl.timer -= dt;
      if (fl.timer <= 0) {
        fl.timer = isNight ? 0.055 : 0.16;
        var posArr = fl.geo.attributes.position.array;
        var src = fl.pool;
        for (var fi = 0; fi < fl.count; fi++) {
          var pick = src[Math.floor(Math.random() * src.length)];
          posArr[fi * 3] = pick[0];
          posArr[fi * 3 + 1] = pick[1];
          posArr[fi * 3 + 2] = pick[2];
        }
        fl.geo.attributes.position.needsUpdate = true;
      }
    }

    // Fuegos artificiales nocturnos bicolores (crisantemo/peonía con estelas radiales y halo de humo teñido)
    if (animState.fireworks) {
      var fw = animState.fireworks;
      var fwNear = isNight;
      if (fwNear && !isPhotoNow && physics && fw.center) {
        var dfx = physics.pos.x - fw.center[0], dfz = physics.pos.z - fw.center[1];
        if (dfx * dfx + dfz * dfz > 462400) fwNear = false; // >680m: pausar simulación y dibujo
      }
      if (fw.points.visible !== fwNear) {
        fw.points.visible = fwNear;
        if (fw.trails) fw.trails.visible = fwNear;
        if (fw.smokeSprites) {
          for (var s0 = 0; s0 < fw.smokeSprites.length; s0++) fw.smokeSprites[s0].visible = fwNear;
        }
      }
      if (fwNear) {
        var fPos = fw.geo.attributes.position.array;
        var fCol = fw.geo.attributes.color.array;
        var tPos = fw.trailGeo ? fw.trailGeo.attributes.position.array : null;
        var tCol = fw.trailGeo ? fw.trailGeo.attributes.color.array : null;
        var cTmp = fw.tmpColor;
        var tipTmp = fw.tipColor;
        for (var bi = 0; bi < fw.bursts.length; bi++) {
          var b = fw.bursts[bi];
          b.age += dt;
          if (b.age >= b.life) {
            b.age = 0;
            b.life = 1.95 + Math.random() * 0.95;
            b.ox = b.baseX + (Math.random() - 0.5) * 14.0;
            b.oy = b.baseY + (Math.random() - 0.5) * 8.0;
            b.oz = b.baseZ + (Math.random() - 0.5) * 14.0;
            b.radius = (b.isBlue ? 17.5 : 22.0) + Math.random() * 5.0;
            var pal = b.isBlue ? fw.bluePal : fw.goldPal;
            cTmp.setHex(pal[Math.floor(Math.random() * pal.length)]);
            tipTmp.setHex(b.isBlue ? 0xe0f2fe : 0xfffbeb);
            b.cr = cTmp.r; b.cg = cTmp.g; b.cb = cTmp.b;
            b.tr = tipTmp.r; b.tg = tipTmp.g; b.tb = tipTmp.b;
            if (fw.smokeSprites && fw.smokeSprites[bi]) fw.smokeSprites[bi].material.color.copy(cTmp);
          }
          var p = b.age / b.life;
          var fade = p < 0.10 ? (p / 0.10) : Math.pow(Math.max(0, 1 - (p - 0.10) / 0.90), 1.35);
          var tPrev = Math.max(0, b.age - 0.24);
          var rNow = b.radius * (1.0 - Math.exp(-b.age * 2.45));
          var rPrev = b.radius * (1.0 - Math.exp(-tPrev * 2.45));
          var gravNow = 3.6 * b.age * b.age;
          var gravPrev = 3.6 * tPrev * tPrev;
          if (fw.smokeSprites && fw.smokeSprites[bi]) {
            var sm = fw.smokeSprites[bi];
            sm.position.set(b.ox, b.oy - gravNow * 0.25, b.oz);
            var smSc = 16.0 + rNow * 1.25;
            sm.scale.set(smSc, smSc, 1);
            sm.material.opacity = fade * 0.28;
          }
          var baseIdx = bi * fw.perBurst;
          for (var pi = 0; pi < fw.perBurst; pi++) {
            var k = baseIdx + pi;
            var dx = fw.dirs[pi * 3], dy = fw.dirs[pi * 3 + 1], dz = fw.dirs[pi * 3 + 2];
            var px = b.ox + dx * rNow;
            var py = b.oy + dy * rNow - gravNow;
            var pz = b.oz + dz * rNow;
            fPos[k * 3] = px; fPos[k * 3 + 1] = py; fPos[k * 3 + 2] = pz;
            // Puntas incandescentes blanco-doradas o blanco-azuladas
            var twinkle = 0.85 + 0.15 * Math.sin(b.age * 28.0 + pi * 3.7);
            var tf = fade * twinkle;
            fCol[k * 3] = (b.cr * 0.50 + b.tr * 0.50) * tf;
            fCol[k * 3 + 1] = (b.cg * 0.50 + b.tg * 0.50) * tf;
            fCol[k * 3 + 2] = (b.cb * 0.50 + b.tb * 0.50) * tf;
            if (tPos && tCol) {
              var k6 = k * 6;
              tPos[k6] = px; tPos[k6 + 1] = py; tPos[k6 + 2] = pz;
              tPos[k6 + 3] = b.ox + dx * rPrev;
              tPos[k6 + 4] = b.oy + dy * rPrev - gravPrev;
              tPos[k6 + 5] = b.oz + dz * rPrev;
              tCol[k6] = b.cr * fade; tCol[k6 + 1] = b.cg * fade; tCol[k6 + 2] = b.cb * fade;
              tCol[k6 + 3] = b.cr * fade * 0.08; tCol[k6 + 4] = b.cg * fade * 0.08; tCol[k6 + 5] = b.cb * fade * 0.08;
            }
          }
        }
        fw.geo.attributes.position.needsUpdate = true;
        fw.geo.attributes.color.needsUpdate = true;
        if (fw.trailGeo) {
          fw.trailGeo.attributes.position.needsUpdate = true;
          fw.trailGeo.attributes.color.needsUpdate = true;
        }
      }
    }
  }

  function getSignTexture(key, w, h, drawFn) {
    if (texCache[key]) return texCache[key];
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    var ctx = c.getContext("2d");
    drawFn(ctx, w, h);
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    tex.userData = { keepShared: true };
    texCache[key] = tex;
    return tex;
  }

  function getBrakeBoardTex(meters) {
    return getSignTexture("brk_" + meters, 128, 128, function (ctx, w, h) {
      ctx.fillStyle = "#f4f6f8"; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#111318"; ctx.lineWidth = 8; ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.fillStyle = (meters === 50) ? "#d41c24" : "#111318";
      ctx.fillRect(10, 10, w - 20, 18);
      ctx.fillStyle = "#111318";
      ctx.font = "900 58px Arial, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(String(meters), w * 0.5, h * 0.62);
    });
  }

  function getCornerSignTex(label) {
    return getSignTexture("crn_" + label, 512, 128, function (ctx, w, h) {
      ctx.fillStyle = "#12151c"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#d41c24"; ctx.fillRect(0, 0, w, 14);
      ctx.fillStyle = "#facc15"; ctx.fillRect(0, h - 10, w, 10);
      ctx.strokeStyle = "rgba(255,255,255,0.28)"; ctx.lineWidth = 4; ctx.strokeRect(2, 2, w - 4, h - 4);
      ctx.fillStyle = "#ffffff";
      ctx.font = "italic 900 44px Arial, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(label, w * 0.5, h * 0.52);
    });
  }

  function getBridgeBannerTex(text, accent) {
    return getSignTexture("brg_" + text + "_" + (accent || ""), 512, 96, function (ctx, w, h) {
      ctx.fillStyle = "#101319"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = accent || "#d41c24"; ctx.fillRect(0, 0, w, 10); ctx.fillRect(0, h - 10, w, 10);
      ctx.fillStyle = "#f4f6f8";
      ctx.font = "900 34px Arial, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(text, w * 0.5, h * 0.52);
    });
  }

  function getStandScreenTex(variant) {
    var key = "stand_tele_scr_v12_" + (variant || 0);
    return getSignTexture(key, 512, 128, function (ctx, w, h) {
      ctx.fillStyle = "#080b12";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, w - 4, h - 4);
      // Cabecera roja deportiva
      ctx.fillStyle = "#b91c1c";
      ctx.fillRect(4, 4, w - 8, 28);
      ctx.fillStyle = "#f8fafc";
      ctx.font = "900 16px 'Arial Black', Arial, sans-serif";
      ctx.textAlign = "left"; ctx.textBaseline = "middle";
      if (variant === 1) {
        ctx.fillText("LIVE TELEMETRY // SECTOR TIMES", 14, 18);
        ctx.textAlign = "right";
        ctx.fillStyle = "#4ade80";
        ctx.font = "900 14px monospace";
        ctx.fillText("TRACK GREEN", w - 14, 18);
        ctx.textAlign = "center";
        var boxes = [
          ["SECTOR 1", "0:41.204", "#fde68a"],
          ["SECTOR 2", "0:58.941", "#38bdf8"],
          ["SPEED TRAP", "284 KM/H", "#f8fafc"],
          ["TRACK / AIR", "16C / 14C", "#4ade80"]
        ];
        var bw = (w - 28) / 4;
        for (var i = 0; i < 4; i++) {
          var bx = 14 + i * bw;
          ctx.fillStyle = "#111827";
          ctx.fillRect(bx + 3, 42, bw - 6, 74);
          ctx.fillStyle = "#94a3b8";
          ctx.font = "700 12px monospace";
          ctx.fillText(boxes[i][0], bx + bw * 0.5, 62);
          ctx.fillStyle = boxes[i][2];
          ctx.font = "900 20px monospace";
          ctx.fillText(boxes[i][1], bx + bw * 0.5, 92);
        }
      } else {
        ctx.fillText("STAGEMETRY // SIM  ·  SPA-FRANCORCHAMPS", 14, 18);
        ctx.textAlign = "right";
        ctx.fillStyle = "#fde68a";
        ctx.font = "900 14px monospace";
        ctx.fillText("FIA TIMING", w - 14, 18);
        var rows = [
          ["1", "BLN", "2:14.820", "#facc15", "2", "ZUF", "+0.342", "#e2e8f0"],
          ["3", "AKR", "+0.715", "#e2e8f0", "4", "BAV", "+1.188", "#e2e8f0"],
          ["5", "MRT", "+1.504", "#cbd5e1", "6", "STR", "+2.019", "#cbd5e1"]
        ];
        ctx.font = "900 18px monospace";
        for (var r = 0; r < rows.length; r++) {
          var ry = 50 + r * 28;
          ctx.fillStyle = (r % 2 === 0) ? "#0f172a" : "#0b1120";
          ctx.fillRect(10, ry - 11, w - 20, 23);
          ctx.textAlign = "left";
          ctx.fillStyle = rows[r][3];
          ctx.fillText("P" + rows[r][0] + "  " + rows[r][1] + "   " + rows[r][2], 22, ry + 1);
          ctx.fillStyle = rows[r][7];
          ctx.fillText("P" + rows[r][4] + "  " + rows[r][5] + "   " + rows[r][6], w * 0.5 + 18, ry + 1);
        }
      }
      // Sutil efecto scanline LED
      ctx.fillStyle = "rgba(0,0,0,0.18)";
      for (var sy = 0; sy < h; sy += 4) ctx.fillRect(0, sy, w, 1);
    });
  }

  function getDigiFlagTex() {
    return getSignTexture("fia_digiflag_v12", 64, 64, function (ctx, w, h) {
      ctx.fillStyle = "#080b10";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#262d3a";
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, w - 4, h - 4);
      // Matriz de diodos LED (se tiñe con ledMat.color)
      ctx.fillStyle = "#ffffff";
      for (var y = 10; y <= 52; y += 8) {
        for (var x = 10; x <= 52; x += 8) {
          ctx.beginPath();
          ctx.arc(x, y, 2.7, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    });
  }

  function getPromenadeConcreteTex() {
    var tex = getSignTexture("spa_promenade_conc_v12", 256, 256, function (ctx, w, h) {
      ctx.fillStyle = "#2c313a";
      ctx.fillRect(0, 0, w, h);
      for (var i = 0; i < 4200; i++) {
        var rx = ((Math.sin(i * 19.3) * 43758.5) % 1); rx = (rx - Math.floor(rx)) * w;
        var ry = ((Math.sin(i * 67.1) * 19341.2) % 1); ry = (ry - Math.floor(ry)) * h;
        var v = (i % 3 === 0) ? 62 : ((i % 3 === 1) ? 34 : 48);
        ctx.fillStyle = "rgba(" + v + "," + (v + 3) + "," + (v + 8) + ",0.35)";
        ctx.fillRect(rx, ry, 2, 2);
      }
      // Juntas de dilatación de losas de hormigón
      ctx.strokeStyle = "rgba(12,15,20,0.48)";
      ctx.lineWidth = 2;
      for (var y = 0; y < h; y += 64) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
      for (var x = 0; x < w; x += 128) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
    });
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  var chronoFascTexCache = null;
  function getStagemetryFasciaTex() {
    if (chronoFascTexCache) return chronoFascTexCache;
    var W = 1024, H = 128;
    var c = document.createElement("canvas"); c.width = W; c.height = H;
    var ctx = c.getContext("2d");
    var blocks = [
      { bg: "#c8161e", fg: "#f8fafc", txt: "STAGEMETRY", sub: "FIA // SPA" },
      { bg: "#ea580c", fg: "#ffffff", txt: "SPA-FRANCORCHAMPS", sub: "ENDURANCE" },
      { bg: "#141821", fg: "#f8fafc", txt: "STAGEMETRY", sub: "SECTOR 1" },
      { bg: "#0b0d12", fg: "#ffffff", txt: "KAMIKAZE", sub: "DRIFT TEAM" }
    ];
    var bw = W / blocks.length;
    for (var i = 0; i < blocks.length; i++) {
      var b = blocks[i];
      ctx.fillStyle = b.bg;
      ctx.fillRect(i * bw, 0, bw + 1, H);
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.fillRect(i * bw, 0, bw, 8);
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.fillRect(i * bw, H - 10, bw, 10);
      ctx.fillStyle = b.fg;
      ctx.font = "900 28px 'Arial Black', Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(b.txt, i * bw + bw * 0.5, H * 0.44, bw - 24);
      ctx.font = "700 15px monospace";
      ctx.fillStyle = (b.txt === "KAMIKAZE") ? "#e11d28" : b.fg;
      ctx.fillText(b.sub, i * bw + bw * 0.5, H * 0.78, bw - 24);
      ctx.fillStyle = "rgba(10,12,16,0.55)";
      ctx.fillRect(i * bw, 0, 5, H);
    }
    var tex = new THREE.CanvasTexture(c);
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    tex.userData = { keepShared: true };
    chronoFascTexCache = tex;
    return tex;
  }

  function getRepeatingBannerTex(text, accent, repX) {
    var r = Math.max(1, Math.round(repX || 1));
    var key = "rbrg_" + text + "_" + (accent || "") + "_" + r;
    if (texCache[key]) return texCache[key];
    var base = getBridgeBannerTex(text, accent);
    var t = base.clone();
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
    t.repeat.set(r, 1);
    t.needsUpdate = true;
    t.userData = { keepShared: true };
    texCache[key] = t;
    return t;
  }

  function getGiantTvTex(title) {
    return getSignTexture("gtv_" + (title || "LIVE"), 256, 128, function (ctx, w, h) {
      ctx.fillStyle = "#0b0f17"; ctx.fillRect(0, 0, w, h);
      // Cielo/pista estilizada de transmisión
      var g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0.0, "#1d3557"); g.addColorStop(0.55, "#457b9d");
      g.addColorStop(0.56, "#2a2e36"); g.addColorStop(1.0, "#161920");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      // Bandas de curva
      ctx.fillStyle = "#d41c24"; ctx.fillRect(0, 82, w, 6);
      ctx.fillStyle = "#facc15"; ctx.fillRect(0, 88, w, 4);
      // Badge LIVE
      ctx.fillStyle = "#d41c24"; ctx.fillRect(10, 10, 56, 20);
      ctx.fillStyle = "#ffffff"; ctx.font = "900 13px Arial"; ctx.textAlign = "center";
      ctx.fillText("LIVE", 38, 25);
      // Ticker inferior
      ctx.fillStyle = "rgba(8,10,14,0.88)"; ctx.fillRect(0, h - 26, w, 26);
      ctx.fillStyle = "#facc15"; ctx.font = "700 13px Consolas, monospace"; ctx.textAlign = "left";
      ctx.fillText("P1 BLN  P2 ZUF  P3 AKR  //  " + (title || "STAGEMETRY TV"), 10, h - 9);
    });
  }

  function getTowerScreenTex(codeTitle) {
    var hdr = String(codeTitle || "STAGEMETRY").slice(0, 10).toUpperCase();
    return getSignTexture("tower_scr_" + hdr, 128, 256, function (ctx, w, h) {
      ctx.fillStyle = "#080a0e"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#d41c24"; ctx.fillRect(0, 0, w, 28);
      ctx.fillStyle = "#ffffff"; ctx.font = "900 18px Arial"; ctx.textAlign = "center";
      ctx.fillText(hdr, w * 0.5, 20, w - 12);
      var rows = ["1  BLN", "2  ZUF", "3  AKR", "4  BAV", "5  MRT", "6  STR", "7  TAU", "8  VNG"];
      ctx.font = "700 18px Consolas, monospace"; ctx.textAlign = "left";
      for (var i = 0; i < rows.length; i++) {
        ctx.fillStyle = (i === 0) ? "#facc15" : "#e2e8f0";
        ctx.fillText(rows[i], 14, 54 + i * 26);
      }
    });
  }

  function getPitGarageTex() {
    return getSignTexture("pit_garage_doors", 512, 128, function (ctx, w, h) {
      ctx.fillStyle = "#1b2029"; ctx.fillRect(0, 0, w, h);
      for (var i = 0; i < 8; i++) {
        var x = i * 64;
        ctx.fillStyle = "#0d1015"; ctx.fillRect(x + 6, 36, 52, 92);
        ctx.strokeStyle = "#3a4252"; ctx.lineWidth = 2; ctx.strokeRect(x + 6, 36, 52, 92);
        for (var y = 48; y < 126; y += 12) {
          ctx.fillStyle = "#222834"; ctx.fillRect(x + 8, y, 48, 3);
        }
        ctx.fillStyle = (i % 2 === 0) ? "#d41c24" : "#facc15";
        ctx.fillRect(x + 6, 18, 52, 10);
      }
    });
  }

  function sampleNodeAtU(pts, u) {
    var n = pts.length - 1;
    var wrapped = ((u % 1) + 1) % 1;
    var idx = Math.min(n - 1, Math.max(0, Math.floor(wrapped * n)));
    return pts[idx];
  }

  function build(group, pts, roadHW, stageDef, colWorld, getGroundY, reserveClear, isClearOfRoad) {
    clear();
    var cfg = stageDef && stageDef.circuitDetails;
    if (!cfg || !pts || pts.length < 20) return;

    var isMob = !!(window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile());
    var dummy = new THREE.Object3D();
    // Registrar localmente todas las zonas despejadas para que el bosque perimetral NUNCA atraviese tribunas ni edificios!
    var localClearZones = [];
    var origReserveClear = reserveClear;
    reserveClear = function (rx, rz, rw, rh) {
      localClearZones.push({ x: rx, z: rz, r: Math.max(rw || 0, rh || 0) });
      if (origReserveClear) origReserveClear(rx, rz, rw, rh);
    };
    function isInsideClearZone(qx, qz, pad) {
      var p = pad || 0;
      for (var zi = 0; zi < localClearZones.length; zi++) {
        var cz = localClearZones[zi];
        var rr = cz.r + p;
        var dx = qx - cz.x, dz = qz - cz.z;
        if (dx * dx + dz * dz <= rr * rr) return true;
      }
      return false;
    }

    var concreteMat = new THREE.MeshStandardMaterial({ color: 0x3b414c, roughness: 0.88 });
    var darkSteelMat = new THREE.MeshStandardMaterial({ color: 0x1a1f28, roughness: 0.52, metalness: 0.62 });
    var roofMat = new THREE.MeshStandardMaterial({ color: 0x8f98a6, roughness: 0.62 });
    var seatMats = [
      new THREE.MeshLambertMaterial({ color: 0xd41c24 }),
      new THREE.MeshLambertMaterial({ color: 0xfacc15 }),
      new THREE.MeshLambertMaterial({ color: 0xe2e8f0 }),
      new THREE.MeshLambertMaterial({ color: 0x2a313e })
    ];
    var secAsphTex = stageDef._circuitPitAsphTex ? stageDef._circuitPitAsphTex.clone() : null;
    if (secAsphTex) { secAsphTex.userData = {}; secAsphTex.repeat.set(1, 2); secAsphTex.needsUpdate = true; }
    var asphMat = new THREE.MeshStandardMaterial({ map: secAsphTex, color: secAsphTex ? 0xffffff : 0x2a2e36, roughness: 0.86, metalness: 0.02 });
    if (Array.isArray(stageDef._circuitWetMats)) {
      stageDef._circuitWetMats.push({ mat: asphMat, dryRough: 0.86, wetRough: 0.24, dryColor: secAsphTex ? 0xffffff : 0x2a2e36, wetColor: 0x707a88 });
    }

    // Helper: push instanced mesh safely
    var _instColTmp = new THREE.Color();
    function addInst(geo, mat, matrices, castSh, colors) {
      if (!matrices.length) return null;
      var inst = new THREE.InstancedMesh(geo, mat, matrices.length);
      for (var i = 0; i < matrices.length; i++) {
        inst.setMatrixAt(i, matrices[i]);
        if (colors && colors[i] !== undefined) inst.setColorAt(i, _instColTmp.setHex(colors[i]));
      }
      inst.instanceMatrix.needsUpdate = true;
      if (colors && inst.instanceColor) inst.instanceColor.needsUpdate = true;
      inst.castShadow = !!(castSh && !isMob);
      inst.receiveShadow = true;
      inst.frustumCulled = false;
      group.add(inst);
      return inst;
    }

    var bOffData = stageDef._circuitBarrierOff || null;
    function getBarrierOffAt(uVal, sideVal) {
      if (!bOffData) return 12.5;
      var iw = Math.min(bOffData.nWrap - 1, Math.max(0, Math.floor((((uVal % 1) + 1) % 1) * bOffData.nWrap)));
      return sideVal < 0 ? bOffData.left[iw] : bOffData.right[iw];
    }
    function addBoxCol(cx, cz, hw, hd, yaw, type) {
      if (!colWorld) return;
      var cs = Math.cos(yaw), sn = Math.sin(yaw);
      var rx = cs * hw, rz = -sn * hw;
      var fx = sn * hd, fz = cs * hd;
      var t = type || "wall";
      colWorld.addSegment(cx - rx - fx, cz - rz - fz, cx + rx - fx, cz + rz - fz, 0.35, t);
      colWorld.addSegment(cx + rx - fx, cz + rz - fz, cx + rx + fx, cz + rz + fz, 0.35, t);
      colWorld.addSegment(cx + rx + fx, cz + rz + fz, cx - rx + fx, cz - rz + fz, 0.35, t);
      colWorld.addSegment(cx - rx + fx, cz - rz + fz, cx - rx - fx, cz - rz - fz, 0.35, t);
    }
    // v5.121 — Colocación segura de estructuras al costado de la pista.
    // La distancia lateral sale SIEMPRE del borde real (halfWidth + barrera FIA + margen) y la huella
    // completa (no solo el centro) se prueba contra TODOS los tramos de la spline: si invade otro tramo
    // cercano (horquillas, rectas paralelas) la estructura se aleja, se acorta o se descarta.
    var placementLog = [];
    stageDef._circuitPlacementLog = placementLog;
    lastPlacementLog = placementLog;
    function footprintClear(nd, side, lat, halfAlong, depth, clearReq) {
      if (!isClearOfRoad) return true;
      var nA = Math.max(2, Math.ceil(halfAlong / 9.0));
      var nD = Math.max(1, Math.ceil(depth / 9.0));
      for (var ia = -nA; ia <= nA; ia++) {
        var al = (ia / nA) * halfAlong;
        for (var id = 0; id <= nD; id++) {
          var dp = lat + (id / nD) * depth;
          var px = nd.pos.x + nd.tan.x * al + nd.right.x * side * dp;
          var pz = nd.pos.z + nd.tan.z * al + nd.right.z * side * dp;
          if (!isClearOfRoad(px, pz, roadHW + clearReq)) return false;
        }
      }
      return true;
    }
    // Devuelve { ok, lat, halfAlong, side } con `lat` = distancia del eje de pista al FRENTE de la huella.
    function resolveTrackside(label, u, side, wantOffset, margin, halfAlong, depth, opts) {
      opts = opts || {};
      var nd = sampleNodeAtU(pts, u);
      var hw = nd.halfWidth || roadHW;
      var sides = opts.allowFlip ? [side, -side] : [side];
      var shrinks = opts.canShrink ? [1.0, 0.78, 0.60] : [1.0];
      for (var sI = 0; sI < sides.length; sI++) {
        var sd = sides[sI];
        var bOff = getBarrierOffAt(u, sd);
        if (!isFinite(bOff)) bOff = 12.5;
        var baseLat = hw + Math.max(wantOffset || 0, bOff + margin);
        var clearReq = Math.max(5.5, Math.min(bOff + margin - 0.8, 13.0));
        // Primero corrimientos chicos y, si no alcanza, una estructura más corta antes que alejarla demasiado.
        for (var step = 0; step <= 9; step++) {
          var lat = baseLat + step * 4.0;
          for (var shI = 0; shI < shrinks.length; shI++) {
            var hA = halfAlong * shrinks[shI];
            if (footprintClear(nd, sd, lat, hA, depth, clearReq)) {
              if (sI > 0 || shI > 0 || step > 0) {
                placementLog.push(label + " u=" + u.toFixed(3) + ": " + (sI > 0 ? "pasada al otro lado, " : "") + (shI > 0 ? ("acortada x" + shrinks[shI] + ", ") : "") + "desplazada +" + (step * 4) + " m");
              }
              return { ok: true, nd: nd, side: sd, lat: lat, halfAlong: hA, scale: shrinks[shI] };
            }
          }
        }
      }
      placementLog.push(label + " u=" + u.toFixed(3) + ": DESCARTADA (cruza otro tramo de la pista)");
      return { ok: false, nd: nd, side: side, lat: hw + (wantOffset || 0), halfAlong: halfAlong, scale: 1 };
    }

    function safeGroundY(gx, gz, fallbackY) {
      var v = getGroundY ? getGroundY(gx, gz) : NaN;
      return isFinite(v) ? v : fallbackY;
    }

    // 1. TRIBUNAS ESCALONADAS CUBIERTAS Y ABIERTAS
    //    Construidas con local +Z = frente (mirando a la pista) y local -Z = fondo (muro trasero/techo).
    //    Usamos `g.lookAt(nd.pos.x, sy, nd.pos.z)` -> 100% imposible que queden al revés!
    var totLenApprox = (stageDef.approxLengthKm || 6.8) * 1000;
    var sNdRef = pts[0];
    var pSideRef = (stageDef.pitSide !== undefined ? (stageDef.pitSide >= 0 ? 1 : -1) : 1);
    function isInPitExclusion(wx, wz, sideVal, padAlong) {
      var limA = Math.max(padAlong || 176.0, 176.0);
      var dA = (wx - sNdRef.pos.x) * sNdRef.tan.x + (wz - sNdRef.pos.z) * sNdRef.tan.z;
      if (Math.abs(dA) >= limA) return false;
      var dX = (wx - sNdRef.pos.x) * sNdRef.right.x + (wz - sNdRef.pos.z) * sNdRef.right.z;
      if (sideVal !== undefined && sideVal !== 0) {
        return (sideVal === pSideRef && Math.abs(dX) < 34.0);
      }
      return (dX * pSideRef > -2.0 && Math.abs(dX) < 34.0);
    }
    var flashPool = [];
    var vipGlassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.82, emissive: 0x000000, emissiveIntensity: 0 });
    animState.vipMat = vipGlassMat;
    animState.nightGroup = new THREE.Group();
    animState.nightGroup.visible = false;
    group.add(animState.nightGroup);
    var glowTex = makeGlowSpriteTex();
    var warmGlowTex = makeSoftWarmGlowTex();
    var sharedLampHaloMat = new THREE.SpriteMaterial({ map: glowTex, color: 0xffecc8, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    var sharedWarmGlowMat = new THREE.SpriteMaterial({ map: warmGlowTex, color: 0xffc978, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    animState.warmGlowMat = sharedWarmGlowMat;
    var haloPts = [], warmPts = [], digiPts = [];
    var beamMainMats = [], beamPerimMats = [];
    var _beamDummy = new THREE.Object3D();
    function addLampHalo(hx, hy, hz, sc) {
      haloPts.push({ x: hx, y: hy, z: hz, s: sc });
    }
    function addWarmGlow(wx, wy, wz, sxG, syG) {
      warmPts.push({ x: wx, y: wy, z: wz, s: Math.max(sxG || 20, syG || 14) * 0.92 });
    }
    var lampBeamGroup = new THREE.Group();
    lampBeamGroup.visible = false;
    group.add(lampBeamGroup);
    var lampBeamMatMain = makeVolumetricBeamMat(0xffedd0);
    var lampBeamMatPerim = makeVolumetricBeamMat(0xfff1d8);
    var sharedBeamGeo = new THREE.CylinderGeometry(0.72, 5.8, 1.0, isMob ? 14 : 24, 1, true);
    sharedBeamGeo.translate(0, -0.5, 0);
    sharedBeamGeo.rotateX(-Math.PI * 0.5);
    animState.lampBeamGroup = lampBeamGroup;
    animState.lampBeamMatMain = lampBeamMatMain;
    animState.lampBeamMatPerim = lampBeamMatPerim;
    function addVolumetricBeam(ox, oy, oz, tx, ty, tz, isPerim, spreadX, spreadY) {
      var lenB = Math.hypot(tx - ox, ty - oy, tz - oz);
      if (lenB < 1.0) return;
      _beamDummy.position.set(ox, oy, oz);
      _beamDummy.lookAt(tx, ty, tz);
      _beamDummy.scale.set(spreadX || 1.25, spreadY || 0.92, lenB);
      _beamDummy.updateMatrix();
      if (isPerim) beamPerimMats.push(_beamDummy.matrix.clone());
      else beamMainMats.push(_beamDummy.matrix.clone());
    }
    // Geometrías y materiales compartidos entre todas las tribunas (1 sola instancia en GPU por circuito)
    var sharedStairMat = new THREE.MeshStandardMaterial({ color: 0x6f7782, roughness: 0.60, metalness: 0.45 });
    var sharedStairStepGeo = new THREE.BoxGeometry(1.55, 0.16, 0.42);
    var sharedSoffitMat = new THREE.MeshStandardMaterial({
      color: 0x5c5346, emissive: 0xc98c36, emissiveIntensity: 0.0, roughness: 0.68, metalness: 0.14
    });
    var sharedLedStripMat = new THREE.MeshBasicMaterial({ color: 0x4b5563, fog: false });
    animState.soffitMat = sharedSoffitMat;
    animState.ledStripMat = sharedLedStripMat;
    var sharedSeatMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.56, metalness: 0.06 });
    var sharedSeatGeo;
    if (!isMob && typeof THREE.ExtrudeGeometry === "function") {
      // Perfil moldeado en L (asiento + respaldo reclinado) orientado hacia +Z (pista)
      var seatShape = new THREE.Shape();
      seatShape.moveTo(-0.22, 0.0);
      seatShape.lineTo(0.24, 0.0);
      seatShape.lineTo(0.24, 0.14);
      seatShape.lineTo(-0.06, 0.14);
      seatShape.lineTo(-0.14, 0.48);
      seatShape.lineTo(-0.24, 0.46);
      seatShape.closePath();
      sharedSeatGeo = new THREE.ExtrudeGeometry(seatShape, { depth: 0.50, bevelEnabled: false, steps: 1 });
      sharedSeatGeo.translate(0, 0, -0.25);
      sharedSeatGeo.rotateY(-Math.PI * 0.5);
      sharedSeatGeo.computeVertexNormals();
    } else {
      sharedSeatGeo = new THREE.BoxGeometry(0.52, 0.42, 0.46);
      sharedSeatGeo.translate(0, 0.21, 0);
    }
    var physElevFn = (typeof stageDef._getPhysicsElevation === "function") ? stageDef._getPhysicsElevation : getGroundY;
    var standCrowdList = [];
    var standCamMats = [];
    var standFanCols = [0xdc2626, 0xfacc15, 0x2563eb, 0xf1f5f9, 0xf97316, 0x10b981, 0x94a3b8, 0x334155, 0xec4899, 0x38bdf8];
    var standSkinCols = [0xf1c27d, 0xe0ac69, 0xc68642, 0xffdbac, 0x8d5524];
    var seatWorldPos = new THREE.Vector3();
    var poolMainBuf = { pos: [], uv: [], idx: [], vc: 0 };
    var poolPerimBuf = { pos: [], uv: [], idx: [], vc: 0 };
    var poolSegs = isMob ? 4 : 7;
    function addConformingGroundPool(buf, cx, cz, yaw, width, length, baseY) {
      var fX = Math.sin(yaw), fZ = Math.cos(yaw);
      var rX = Math.cos(yaw), rZ = -Math.sin(yaw);
      var stride = poolSegs + 1;
      var baseVc = buf.vc;
      for (var iz = 0; iz <= poolSegs; iz++) {
        var v = iz / poolSegs;
        var lz = (v - 0.5) * length;
        for (var ix = 0; ix <= poolSegs; ix++) {
          var u = ix / poolSegs;
          var lx = (u - 0.5) * width;
          var wx = cx + rX * lx + fX * lz;
          var wz = cz + rZ * lx + fZ * lz;
          var py = (physElevFn && isFinite(physElevFn(wx, wz))) ? physElevFn(wx, wz) : NaN;
          var gy = (getGroundY && isFinite(getGroundY(wx, wz))) ? getGroundY(wx, wz) : NaN;
          var wy;
          if (isFinite(py) && isFinite(gy)) wy = Math.max(py, gy) + 0.042;
          else if (isFinite(py)) wy = py + 0.042;
          else if (isFinite(gy)) wy = gy + 0.042;
          else wy = (baseY || 0) + 0.042;
          buf.pos.push(wx, wy, wz);
          buf.uv.push(u, v);
        }
      }
      for (var jz = 0; jz < poolSegs; jz++) {
        var r0 = baseVc + jz * stride;
        var r1 = r0 + stride;
        for (var jx = 0; jx < poolSegs; jx++) {
          buf.idx.push(r0 + jx, r1 + jx, r0 + jx + 1, r0 + jx + 1, r1 + jx, r1 + jx + 1);
        }
      }
      buf.vc += stride * stride;
    }
    var towerLightSlots = [];
    function registerTowerLightSlot(hx, hy, hz, isPerim, opts) {
      var noMerge = !!(opts && opts.noMerge);
      if (!noMerge) {
        var mergeR = (opts && opts.mergeR !== undefined) ? opts.mergeR : (isPerim ? 14.0 : 26.0);
        var mergeR2 = mergeR * mergeR;
        for (var k = 0; k < towerLightSlots.length; k++) {
          var ex = towerLightSlots[k];
          if (ex.isPerim !== !!isPerim || ex.noMerge) continue;
          var dxS = ex.x - hx, dzS = ex.z - hz;
          if (dxS * dxS + dzS * dzS < mergeR2) {
            ex.x = (ex.x + hx) * 0.5;
            ex.z = (ex.z + hz) * 0.5;
            ex.y = Math.max(ex.y, hy);
            ex.intensity = isPerim ? 2.25 : 1.32;
            ex.dist = isPerim ? 52.0 : 44.0;
            return;
          }
        }
      }
      towerLightSlots.push({
        x: hx, y: hy, z: hz,
        isPerim: !!isPerim,
        noMerge: noMerge,
        color: (opts && opts.color) ? opts.color : 0xffe9c6,
        intensity: (opts && opts.intensity !== undefined) ? opts.intensity : (isPerim ? 2.15 : 1.24),
        dist: (opts && opts.dist !== undefined) ? opts.dist : (isPerim ? 52.0 : 44.0),
        decay: (opts && opts.decay !== undefined) ? opts.decay : 1.75
      });
    }
    // Importar slots de los garajes creados en stage_builder.js al pool unificado
    if (Array.isArray(stageDef._pitLightSlots)) {
      for (var psi = 0; psi < stageDef._pitLightSlots.length; psi++) {
        var psl = stageDef._pitLightSlots[psi];
        registerTowerLightSlot(psl.x, psl.y, psl.z, false, { color: psl.color, intensity: psl.intensity, dist: psl.dist, decay: psl.decay, noMerge: true });
      }
    }
    var standBoxes = [];
    function isInsideStandBox(qx, qz, pad) {
      var p = pad || 0;
      for (var bi = 0; bi < standBoxes.length; bi++) {
        var b = standBoxes[bi];
        var dx = qx - b.cx, dz = qz - b.cz;
        var lx = dx * b.cos - dz * b.sin;
        var lz = dx * b.sin + dz * b.cos;
        if (Math.abs(lx) <= b.hl + p && Math.abs(lz) <= b.hd + p) return true;
      }
      return false;
    }
    stageDef._isInsideStandBox = isInsideStandBox;
    var stands = cfg.grandstands || [];
    for (var si = 0; si < stands.length; si++) {
      var st = stands[si];
      var nd = sampleNodeAtU(pts, st.u);
      var side = st.side >= 0 ? 1 : -1;
      var len = st.length || 64;
      var depth = st.depth || 13;
      // v5.121 — Huella completa (largo x fondo) validada contra toda la spline; se aleja o acorta si hace falta.
      var stPlace = resolveTrackside("Tribuna " + (si + 1), st.u, side, st.offset || 18.0, 2.8, len * 0.5, depth, { canShrink: true });
      if (!stPlace.ok) continue;
      len = Math.max(24, len * stPlace.scale);
      var lat = stPlace.lat;
      var sx = nd.pos.x + nd.right.x * side * lat;
      var sz = nd.pos.z + nd.right.z * side * lat;
      var tiers = st.tiers || 6;
      var standH = st.height || 8.4;
      var covered = st.covered !== false;

      var midX = sx + nd.right.x * side * (depth * 0.5);
      var midZ = sz + nd.right.z * side * (depth * 0.5);

      // Muestrear terreno real en el frente y fondo de la tribuna (nunca flotando ni bajo tierra!)
      var yawFace = Math.atan2(nd.pos.x - sx, nd.pos.z - sz);
      var lxVecX = Math.cos(yawFace), lxVecZ = -Math.sin(yawFace);
      var halfL = len * 0.44;
      var yFC = safeGroundY(sx, sz, nd.pos.y);
      var yFL = safeGroundY(sx - lxVecX * halfL, sz - lxVecZ * halfL, yFC);
      var yFR = safeGroundY(sx + lxVecX * halfL, sz + lxVecZ * halfL, yFC);
      var yBC = safeGroundY(sx + nd.right.x * side * depth, sz + nd.right.z * side * depth, yFC);

      // Altura base apoyada en el terreno real del frente, evitando hundirse en laderas traseras o caer demasiado respecto a pista
      var sy = (yFL + yFC * 2.0 + yFR) * 0.25 + (st.yOffset || 0.18);
      if (yBC > sy + standH * 0.42) sy = yBC - standH * 0.34;
      if (sy < nd.pos.y - 2.2) sy = nd.pos.y - 2.2;
      if (sy > nd.pos.y + 8.5) sy = Math.min(sy, yFC + 0.5);

      var tiltZ = Math.atan2(yFR - yFL, Math.max(8, halfL * 2.0));
      tiltZ = Math.max(-0.13, Math.min(0.13, tiltZ));

      var g = new THREE.Group();
      g.position.set(sx, sy, sz);
      g.lookAt(nd.pos.x, sy, nd.pos.z);
      g.rotateZ(tiltZ);

      addBoxCol(midX, midZ, len * 0.5, depth * 0.5, yawFace, "wall");
      standBoxes.push({ cx: midX, cz: midZ, hl: len * 0.5 + 1.2, hd: depth * 0.5 + 0.6, cos: Math.cos(-yawFace), sin: Math.sin(-yawFace) });

      var _cdNoPeople = !!(window.CMR && window.CMR._noPeople);
      // Cimiento profundo (28m para nunca flotar en las laderas!)
      var found = new THREE.Mesh(new THREE.BoxGeometry(len, 28.0, depth + 0.6), concreteMat);
      found.position.set(0, -14.0, -depth * 0.5);
      g.add(found);
      // Muro trasero superior de contención (en -depth)
      var backWall = new THREE.Mesh(new THREE.BoxGeometry(len, standH + 1.6, 0.48), darkSteelMat);
      backWall.position.set(0, (standH + 1.6) * 0.5, -depth);
      g.add(backWall);
      // Esqueleto metálico visto de ingeniería (columnas traseras, soportes frontales bajos y vigas inclinadas laterales)
      var trussColBackGeo = new THREE.BoxGeometry(0.42, standH + 0.8, 0.42);
      var frontColH = Math.max(1.1, standH / tiers);
      var trussColFrontGeo = new THREE.BoxGeometry(0.32, frontColH, 0.32);
      var nTrussCols = Math.max(4, Math.floor(len / 14) + 1);
      for (var tc = 0; tc < nTrussCols; tc++) {
        var txP = -len * 0.48 + (tc / Math.max(1, nTrussCols - 1)) * len * 0.96;
        var tColF = new THREE.Mesh(trussColFrontGeo, darkSteelMat);
        tColF.position.set(txP, frontColH * 0.5, -0.35);
        var tColB = new THREE.Mesh(trussColBackGeo, darkSteelMat);
        tColB.position.set(txP, (standH + 0.8) * 0.5, -depth + 0.35);
        g.add(tColF, tColB);
      }
      // Vigas inclinadas laterales (rakers) acompañando la pendiente real de las gradas (-Z hacia arriba)
      var rakerLen = Math.hypot(standH * 0.96, depth * 0.96);
      var rakerAng = -Math.atan2(depth * 0.96, standH * 0.96);
      var rakerGeo = new THREE.BoxGeometry(0.24, rakerLen, 0.24);
      var rakerL = new THREE.Mesh(rakerGeo, darkSteelMat);
      rakerL.position.set(-len * 0.5 - 0.12, standH * 0.48, -depth * 0.5);
      rakerL.rotation.x = rakerAng;
      var rakerR = rakerL.clone();
      rakerR.position.x = len * 0.5 + 0.12;
      g.add(rakerL, rakerR);
      // Arriostramientos diagonales en cruz (cruces de San Andrés) en la mitad trasera bajo la pendiente
      var bW = depth * 0.48, bH = standH * 0.52;
      var braceLen = Math.hypot(bW, bH);
      var braceAng = Math.atan2(bW, bH);
      var braceGeo = new THREE.BoxGeometry(0.16, braceLen, 0.16);
      var bCross1 = new THREE.Mesh(braceGeo, darkSteelMat);
      bCross1.position.set(-len * 0.5 - 0.18, bH * 0.52, -depth * 0.74);
      bCross1.rotation.x = braceAng;
      var bCross2 = new THREE.Mesh(braceGeo, darkSteelMat);
      bCross2.position.set(-len * 0.5 - 0.18, bH * 0.52, -depth * 0.74);
      bCross2.rotation.x = -braceAng;
      g.add(bCross1, bCross2);

      // Escalera metálica lateral izquierda con zancas laterales, descanso superior, columnas enterradas y barandas dobles con parantes
      var stairMat = sharedStairMat;
      var stairTierH = standH / tiers;
      var stairTierD = depth / tiers;
      var stairTopY = Math.max(0.85, stairTierH);
      var landZ0 = -stairTierD;
      var landZ1 = 0.25;
      var landLenZ = landZ1 - landZ0;
      var landMidZ = (landZ0 + landZ1) * 0.5;
      var stairSpanZ = 3.8;
      var stairZStart = landZ0 - stairSpanZ;
      var stairZEnd = landZ0;
      var stairX = -len * 0.5 - 1.25;
      var stairW = 1.55;
      var stairSteps = 8;
      // Peldaños
      for (var stI = 0; stI < stairSteps; stI++) {
        var stFrac = (stI + 0.5) / stairSteps;
        var stepM = new THREE.Mesh(sharedStairStepGeo, stairMat);
        stepM.position.set(stairX, stFrac * stairTopY, stairZStart + stFrac * stairSpanZ);
        g.add(stepM);
      }
      // Dos zancas (vigas laterales inclinadas) apoyadas desde suelo enterrado hasta el descanso
      var diagLen = Math.hypot(stairSpanZ, stairTopY);
      var stairAng = Math.atan2(stairTopY, stairSpanZ);
      var stringerGeo = new THREE.BoxGeometry(0.10, 0.28, diagLen + 0.55);
      for (var ss = -1; ss <= 1; ss += 2) {
        var sxR = stairX + ss * (stairW * 0.5 - 0.04);
        var strM = new THREE.Mesh(stringerGeo, darkSteelMat);
        strM.position.set(sxR, stairTopY * 0.5 - 0.06, (stairZStart + stairZEnd) * 0.5 - 0.12);
        strM.rotation.x = -stairAng;
        g.add(strM);
        // Barandas tubulares dobles (superior + intermedia)
        var railGeo = new THREE.BoxGeometry(0.06, 0.06, diagLen + 0.12);
        var rTop = new THREE.Mesh(railGeo, stairMat);
        rTop.position.set(sxR, stairTopY * 0.5 + 0.96, (stairZStart + stairZEnd) * 0.5);
        rTop.rotation.x = -stairAng;
        var rMid = new THREE.Mesh(railGeo, stairMat);
        rMid.position.set(sxR, stairTopY * 0.5 + 0.50, (stairZStart + stairZEnd) * 0.5);
        rMid.rotation.x = -stairAng;
        g.add(rTop, rMid);
        // Parantes verticales (base, medio y superior)
        var postGeo = new THREE.BoxGeometry(0.06, 1.02, 0.06);
        for (var piS = 0; piS <= 2; piS++) {
          var pf = piS / 2;
          var pM = new THREE.Mesh(postGeo, stairMat);
          pM.position.set(sxR, pf * stairTopY + 0.48, stairZStart + pf * stairSpanZ);
          g.add(pM);
        }
      }
      // Descanso superior conectado a la primera grada + columnas de soporte enterradas
      var landW = stairW + 0.65;
      var landDeck = new THREE.Mesh(new THREE.BoxGeometry(landW, 0.20, landLenZ), stairMat);
      landDeck.position.set(-len * 0.5 - landW * 0.5 + 0.12, stairTopY - 0.08, landMidZ);
      g.add(landDeck);
      var colH = stairTopY + 2.2;
      var landColGeo = new THREE.BoxGeometry(0.18, colH, 0.18);
      var lc1 = new THREE.Mesh(landColGeo, darkSteelMat); lc1.position.set(stairX - stairW * 0.45, stairTopY - colH * 0.5 - 0.08, landZ0 + 0.15);
      var lc2 = new THREE.Mesh(landColGeo, darkSteelMat); lc2.position.set(stairX - stairW * 0.45, stairTopY - colH * 0.5 - 0.08, landZ1 - 0.15);
      var lc3 = new THREE.Mesh(landColGeo, darkSteelMat); lc3.position.set(stairX + stairW * 0.45, stairTopY - colH * 0.5 - 0.08, landZ0 + 0.15);
      var lc4 = new THREE.Mesh(landColGeo, darkSteelMat); lc4.position.set(stairX + stairW * 0.45, stairTopY - colH * 0.5 - 0.08, landZ1 - 0.15);
      g.add(lc1, lc2, lc3, lc4);
      // Baranda exterior y frontal del descanso superior
      var lRailOutX = stairX - stairW * 0.5 + 0.04;
      var lrSideGeo = new THREE.BoxGeometry(0.06, 0.06, landLenZ);
      var lrFrontGeo = new THREE.BoxGeometry(landW, 0.06, 0.06);
      var lrOutT = new THREE.Mesh(lrSideGeo, stairMat); lrOutT.position.set(lRailOutX, stairTopY + 0.96, landMidZ);
      var lrOutM = new THREE.Mesh(lrSideGeo, stairMat); lrOutM.position.set(lRailOutX, stairTopY + 0.50, landMidZ);
      var lrFrT = new THREE.Mesh(lrFrontGeo, stairMat); lrFrT.position.set(-len * 0.5 - landW * 0.5 + 0.12, stairTopY + 0.96, landZ1 - 0.04);
      var lrFrM = new THREE.Mesh(lrFrontGeo, stairMat); lrFrM.position.set(-len * 0.5 - landW * 0.5 + 0.12, stairTopY + 0.50, landZ1 - 0.04);
      var lrPostF = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.02, 0.06), stairMat); lrPostF.position.set(lRailOutX, stairTopY + 0.48, landZ1 - 0.04);
      var lrPostFI = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.02, 0.06), stairMat); lrPostFI.position.set(-len * 0.5 + 0.05, stairTopY + 0.48, landZ1 - 0.04);
      g.add(lrOutT, lrOutM, lrFrT, lrFrM, lrPostF, lrPostFI);

      // Pasillo frontal longitudinal al pie de la primera fila con baranda metálica
      var frontWalk = new THREE.Mesh(new THREE.BoxGeometry(len - 0.4, 0.35, 1.45), concreteMat);
      frontWalk.position.set(0, 0.55, 0.55);
      var frontRail = new THREE.Mesh(new THREE.BoxGeometry(len - 0.4, 0.95, 0.08), stairMat);
      frontRail.position.set(0, 1.15, 1.22);
      g.add(frontWalk, frontRail);

      // Gradas escalonadas + pasillos verticales de circulación + butacas 100% VACÍAS (InstancedMesh 1 draw call)
      var tierD = depth / tiers;
      var tierH = standH / tiers;
      var aisleEvery = 14;
      var seatCols = Math.max(8, Math.floor((len - 3.0) / 0.66));
      var seatSpacingX = (len - 3.0) / seatCols;
      var seatMatrices = [];
      var seatColors = [];
      var mosaicHex = [0xfacc15, 0xdc2626, 0x2563eb, 0xf97316]; // amarillo, rojo, azul Francia, naranja
      var seatDummy = new THREE.Object3D();
      var seatColorTmp = new THREE.Color();

      for (var t = 0; t < tiers; t++) {
        var hNow = (t + 1) * tierH;
        var zNow = -(t + 0.5) * tierD;
        var step = new THREE.Mesh(new THREE.BoxGeometry(len - 0.6, hNow, tierD), concreteMat);
        step.position.set(0, hNow * 0.5, zNow);
        g.add(step);

        if (!_cdNoPeople && t === 0) g.updateMatrixWorld(true);
        var occThresh = isMob ? 0.78 : 0.48; // ~52% ocupación PC (~22% móvil) -> +FPS y mosaico de butacas visible!
        for (var sc = 0; sc < seatCols; sc++) {
          if (sc > 1 && sc < seatCols - 2 && (sc % aisleEvery) < 2) continue; // pasillo vertical de circulación
          var sxSeat = -len * 0.5 + 1.5 + (sc + 0.5) * seatSpacingX;
          seatDummy.position.set(sxSeat, hNow + 0.01, zNow + tierD * 0.08);
          seatDummy.rotation.set(0, 0, 0);
          seatDummy.scale.set(1, 1, 1);
          seatDummy.updateMatrix();
          seatMatrices.push(seatDummy.matrix.clone());
          var sh = Math.abs(Math.sin(sc * 12.9898 + t * 78.233 + si * 37.719) * 43758.5453);
          var shFrac = sh - Math.floor(sh);
          var cIdx = Math.floor(shFrac * mosaicHex.length);
          seatColors.push(mosaicHex[cIdx]);
          if (!_cdNoPeople && shFrac >= occThresh) {
            var sh2 = Math.abs(Math.sin(sc * 41.3 + t * 19.7 + si * 11.3) * 19341.21);
            var h2 = sh2 - Math.floor(sh2);
            var isStandingFan = (h2 > 0.80);
            var isTakingPhoto = (h2 < 0.38);
            seatWorldPos.set(sxSeat, hNow + 0.02, zNow + tierD * (isStandingFan ? 0.24 : 0.14));
            seatWorldPos.applyMatrix4(g.matrixWorld);
            var fanYaw = yawFace + (h2 - 0.5) * 0.24;
            var fanIdx = standCrowdList.length;
            standCrowdList.push({
              x: seatWorldPos.x, y: seatWorldPos.y, z: seatWorldPos.z,
              yaw: fanYaw, bodyYaw: fanYaw,
              seated: !isStandingFan,
              shirtCol: standFanCols[Math.floor(shFrac * 100) % standFanCols.length],
              skinCol: standSkinCols[fanIdx % standSkinCols.length],
              hasHat: (fanIdx % 3 !== 0),
              hasPhone: isTakingPhoto,
              actStyle: isTakingPhoto ? 3 : ((fanIdx * 5) % 5),
              scale: 0.90 + (h2 * 0.14)
            });
            if (isTakingPhoto) {
              flashPool.push([seatWorldPos.x, seatWorldPos.y + (isStandingFan ? 1.48 : 1.14), seatWorldPos.z]);
              if ((fanIdx % 5) === 0) {
                seatDummy.position.set(sxSeat, hNow + (isStandingFan ? 1.40 : 1.06), zNow + tierD * 0.44);
                seatDummy.rotation.set(0, (h2 - 0.5) * 0.24, 0);
                seatDummy.scale.set(0.14, 0.12, 0.24);
                seatDummy.updateMatrix();
                standCamMats.push(seatDummy.matrix.clone());
              }
            }
          }
        }
      }
      if (seatMatrices.length > 0) {
        var seatInst = new THREE.InstancedMesh(sharedSeatGeo, sharedSeatMat, seatMatrices.length);
        seatInst.receiveShadow = true;
        for (var smi = 0; smi < seatMatrices.length; smi++) {
          seatInst.setMatrixAt(smi, seatMatrices[smi]);
          seatInst.setColorAt(smi, seatColorTmp.setHex(seatColors[smi]));
        }
        seatInst.instanceMatrix.needsUpdate = true;
        if (seatInst.instanceColor) seatInst.instanceColor.needsUpdate = true;
        g.add(seatInst);
      }
      if (standCamMats.length > 0) {
        var camInstG = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), darkSteelMat, standCamMats.length);
        for (var cmi = 0; cmi < standCamMats.length; cmi++) camInstG.setMatrixAt(cmi, standCamMats[cmi]);
        camInstG.instanceMatrix.needsUpdate = true;
        g.add(camInstG);
        standCamMats.length = 0;
      }

      if (covered) {
        var topH = standH + 4.1;
        // Plafón metálico acanalado cálido bajo el techo en voladizo
        var soffitMat = sharedSoffitMat;
        var roof = new THREE.Mesh(new THREE.BoxGeometry(len + 2.4, 0.55, depth + 5.6), [
          darkSteelMat, darkSteelMat, roofMat, soffitMat, darkSteelMat, darkSteelMat
        ]);
        roof.position.set(0, topH, -depth * 0.5 + 1.8);
        roof.rotation.x = -0.10;
        roof.castShadow = !isMob;
        g.add(roof);
        // Doble tira longitudinal LED cálida (3500K, fog: false) bajo el voladizo para verse desde lejos
        var ledStripMat = sharedLedStripMat;
        var ledStripF = new THREE.Mesh(new THREE.BoxGeometry(len - 2.0, 0.16, 0.42), ledStripMat);
        ledStripF.position.set(0, topH - 0.34, 2.2);
        ledStripF.rotation.x = -0.10;
        var ledStripM = new THREE.Mesh(new THREE.BoxGeometry(len - 2.0, 0.16, 0.42), ledStripMat);
        ledStripM.position.set(0, topH - 0.34 - depth * 0.042, -depth * 0.42);
        ledStripM.rotation.x = -0.10;
        g.add(ledStripF, ledStripM);
        // Pantallas electrónicas de telemetría/cronometraje colgadas del techo con tirantes metálicos (fog: false)
        var scrMatA = new THREE.MeshBasicMaterial({ map: getStandScreenTex(0), color: 0xe6eaf0, fog: false });
        var scrMatB = new THREE.MeshBasicMaterial({ map: getStandScreenTex(1), color: 0xe6eaf0, fog: false });
        var scrW = Math.min(14, len * 0.24);
        var scrGeo = new THREE.BoxGeometry(scrW, 1.55, 0.24);
        var scrY = topH - 1.35, scrZ = -depth * 0.30;
        var scr1 = new THREE.Mesh(scrGeo, [darkSteelMat, darkSteelMat, darkSteelMat, darkSteelMat, scrMatA, scrMatA]);
        scr1.position.set(-len * 0.17, scrY, scrZ);
        var scr2 = new THREE.Mesh(scrGeo, [darkSteelMat, darkSteelMat, darkSteelMat, darkSteelMat, scrMatB, scrMatB]);
        scr2.position.set(len * 0.17, scrY, scrZ);
        var hangGeo = new THREE.BoxGeometry(0.08, 0.85, 0.08);
        var hangOffX = scrW * 0.38;
        for (var hs = -1; hs <= 1; hs += 2) {
          var sxC = hs * len * 0.17;
          var hL = new THREE.Mesh(hangGeo, darkSteelMat); hL.position.set(sxC - hangOffX, scrY + 1.05, scrZ);
          var hR = new THREE.Mesh(hangGeo, darkSteelMat); hR.position.set(sxC + hangOffX, scrY + 1.05, scrZ);
          g.add(hL, hR);
        }
        g.add(scr1, scr2);
        // Columnas esbeltas delanteras/medias de soporte del voladizo
        var nCols = Math.max(3, Math.floor(len / 14));
        for (var ci = 0; ci < nCols; ci++) {
          var cxP = -len * 0.46 + (ci / Math.max(1, nCols - 1)) * len * 0.92;
          var col = new THREE.Mesh(new THREE.BoxGeometry(0.38, topH + 0.6, 0.38), darkSteelMat);
          col.position.set(cxP, topH * 0.5, -depth + 0.5);
          g.add(col);
        }
      }

      // Faldón publicitario inferior continuo ("STAGEMETRY")
      var fascTex = getStagemetryFasciaTex().clone();
      fascTex.userData = {};
      fascTex.repeat.set(Math.max(1.5, len / 28), 1);
      fascTex.needsUpdate = true;
      var fascMat = new THREE.MeshStandardMaterial({
        map: fascTex, color: 0xc8cdd6, emissive: 0xffe4b8, emissiveMap: fascTex, emissiveIntensity: 0.14, roughness: 0.62
      });
      var lowerFasc = new THREE.Mesh(new THREE.PlaneGeometry(len - 0.6, 1.15), fascMat);
      lowerFasc.position.set(0, 0.62, 1.32);
      g.add(lowerFasc);
      // Segundo faldón / cenefa a media altura
      var midFasc = new THREE.Mesh(new THREE.PlaneGeometry(len - 1.2, 0.72), fascMat);
      midFasc.position.set(0, standH * 0.52, -depth * 0.52);
      g.add(midFasc);

      if (covered) {
        // Glow cálido suave (fog: false) bajo el techo para que toda tribuna iluminada se vea de lejos en la noche
        var nWg = Math.max(2, Math.min(4, Math.round(len / 34)));
        var gCosW = Math.cos(yawFace), gSinW = Math.sin(yawFace);
        for (var wgi = 0; wgi < nWg; wgi++) {
          var uWg = (nWg === 1) ? 0 : ((wgi / (nWg - 1)) - 0.5) * (len * 0.66);
          var lzWg = -depth * 0.34;
          var wgX = sx + uWg * gCosW + lzWg * gSinW;
          var wgZ = sz - uWg * gSinW + lzWg * gCosW;
          addWarmGlow(wgX, sy + standH + 1.85, wgZ, Math.min(34, (len / nWg) * 1.15), 14.5);
        }
        // Luz puntual cálida centrada DENTRO del voladizo (sin quemar las butacas ni la pista)
        var nPts = (!isMob && len > 72) ? 2 : (!isMob ? 1 : 0);
        for (var gpi = 0; gpi < nPts; gpi++) {
          var uGp = (nPts === 2) ? ((gpi === 0 ? -0.24 : 0.24) * len) : 0;
          var lzGp = -depth * 0.42;
          var gpX = sx + uGp * gCosW + lzGp * gSinW;
          var gpZ = sz - uGp * gSinW + lzGp * gCosW;
          registerTowerLightSlot(gpX, sy + standH + 2.4, gpZ, false, { color: 0xffcf87, intensity: nPts === 2 ? 0.62 : 0.78, dist: Math.max(36, Math.min(58, len * 0.65)), decay: 2.0, noMerge: true });
        }
      }
      group.add(g);

      var stepsR = Math.max(2, Math.ceil(len / 18));
      for (var ri = 0; ri < stepsR; ri++) {
        var offZ = -len * 0.5 + ((ri + 0.5) / stepsR) * len;
        reserveClear(sx + nd.tan.x * offZ, sz + nd.tan.z * offZ, depth + 6.0, depth + 14.0);
      }
    }

    // Instanciar TODO el público articulado de las tribunas en un solo CrowdRig (mismo estilo que rally!)
    if (standCrowdList.length > 0 && window.CMR.CrowdRig && window.CMR.CrowdRig.createInstancedCrowd) {
      var wInitSt = (stageDef.defaultWeather === "rain" || stageDef.defaultWeather === "snowfall");
      animState.standCrowdLayer = window.CMR.CrowdRig.createInstancedCrowd(standCrowdList, group, { includeUmbrellas: false, initStorm: wInitSt, fastMat: true });
    }

    // 1A. EXPLANADA PEATONAL DE HORMIGÓN IZQUIERDA Y ESCALINATA EXTERIOR ANCHA (antes de GOLD 1 · PIT)
    var isSpaArch = !!(cfg.ardennesForest && stands.length > 0 && (stageDef.id === "cr_spa" || (stageDef.name && stageDef.name.indexOf("SPA") >= 0)));
    if (isSpaArch) {
      var leftSide = -pSideRef; // izquierda del piloto (-1 en Spa)
      var promTex = getPromenadeConcreteTex().clone();
      promTex.userData = {};
      promTex.repeat.set(2.6, 52);
      promTex.needsUpdate = true;
      var promMat = new THREE.MeshStandardMaterial({ map: promTex, roughness: 0.90, metalness: 0.02, polygonOffset: true, polygonOffsetFactor: -1 });
      var pPos = [], pUv = [], pIdx = [], pVc = 0;
      var pSteps = 44;
      for (var piP = 0; piP <= pSteps; piP++) {
        var pd = -98.0 + (piP / pSteps) * 204.0;
        var pNdL = sampleNodeAtU(pts, pd / Math.max(400, totLenApprox));
        var phw = pNdL.halfWidth || roadHW;
        var inOff = leftSide * (phw + 4.10);
        var outOff = leftSide * (phw + 14.35);
        var ix = pNdL.pos.x + pNdL.right.x * inOff, iz = pNdL.pos.z + pNdL.right.z * inOff;
        var ox = pNdL.pos.x + pNdL.right.x * outOff, oz = pNdL.pos.z + pNdL.right.z * outOff;
        var iy = safeGroundY(ix, iz, pNdL.pos.y) + 0.028;
        var oy = safeGroundY(ox, oz, pNdL.pos.y) + 0.028;
        pPos.push(ix, iy, iz, ox, oy, oz);
        pUv.push(0, piP / pSteps, 1, piP / pSteps);
        if (piP > 0) {
          if (leftSide < 0) pIdx.push(pVc - 2, pVc, pVc - 1, pVc - 1, pVc, pVc + 1);
          else pIdx.push(pVc - 2, pVc - 1, pVc, pVc - 1, pVc + 1, pVc);
        }
        pVc += 2;
      }
      var pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute("position", new THREE.Float32BufferAttribute(pPos, 3));
      pGeo.setAttribute("uv", new THREE.Float32BufferAttribute(pUv, 2));
      pGeo.setIndex(pIdx); pGeo.computeVertexNormals();
      var pMesh = new THREE.Mesh(pGeo, promMat);
      pMesh.receiveShadow = true;
      group.add(pMesh);

      // Escalinata exterior ancha de hormigón gris con barandas metálicas subiendo al talud arbolado (antes de GOLD 1)
      var st0 = stands[0];
      var st0Dist = st0.u * Math.max(400, totLenApprox);
      var extStairDist = st0Dist - (st0.length || 98) * 0.5 - 12.5;
      var esNd = sampleNodeAtU(pts, extStairDist / Math.max(400, totLenApprox));
      var esLat = (esNd.halfWidth || roadHW) + 14.2;
      var esX = esNd.pos.x + esNd.right.x * leftSide * esLat;
      var esZ = esNd.pos.z + esNd.right.z * leftSide * esLat;
      var esY = safeGroundY(esX, esZ, esNd.pos.y);
      var esGrp = new THREE.Group();
      esGrp.position.set(esX, esY, esZ);
      esGrp.lookAt(esNd.pos.x, esY, esNd.pos.z); // +Z mira hacia la pista, -Z sube al talud
      var esW = 9.2, esRun = 8.4, esRise = 3.8, esSteps = 12;
      var esConcMat = new THREE.MeshStandardMaterial({ color: 0x4b515c, roughness: 0.88 });
      var esStepD = esRun / esSteps, esStepH = esRise / esSteps;
      for (var esi = 0; esi < esSteps; esi++) {
        var curH = (esi + 1) * esStepH + 3.2; // hundido -3.2m en el talud para 0 flotación
        var sm = new THREE.Mesh(new THREE.BoxGeometry(esW, curH, esStepD + 0.04), esConcMat);
        sm.position.set(0, curH * 0.5 - 3.2, -(esi + 0.5) * esStepD);
        sm.receiveShadow = true;
        esGrp.add(sm);
      }
      // Muretes laterales y 3 barandas metálicas tubulares (izquierda, centro, derecha)
      var esDiag = Math.hypot(esRun, esRise);
      var esAng = Math.atan2(esRise, esRun);
      var cheekGeo = new THREE.BoxGeometry(0.32, 0.55, esDiag + 0.4);
      var esRailGeo = new THREE.BoxGeometry(0.06, 0.06, esDiag + 0.15);
      var esPostGeo = new THREE.BoxGeometry(0.06, 0.98, 0.06);
      for (var rIdx = -1; rIdx <= 1; rIdx++) {
        var rxE = (rIdx === 0) ? 0 : rIdx * (esW * 0.5 - 0.16);
        if (rIdx !== 0) {
          var ck = new THREE.Mesh(cheekGeo, esConcMat);
          ck.position.set(rxE, esRise * 0.5 + 0.12, -esRun * 0.5);
          ck.rotation.x = esAng;
          esGrp.add(ck);
        }
        var erT = new THREE.Mesh(esRailGeo, sharedStairMat);
        erT.position.set(rxE, esRise * 0.5 + 0.98, -esRun * 0.5);
        erT.rotation.x = esAng;
        var erM = new THREE.Mesh(esRailGeo, sharedStairMat);
        erM.position.set(rxE, esRise * 0.5 + 0.54, -esRun * 0.5);
        erM.rotation.x = esAng;
        esGrp.add(erT, erM);
        for (var pk = 0; pk <= 3; pk++) {
          var pfE = pk / 3;
          var epM = new THREE.Mesh(esPostGeo, sharedStairMat);
          epM.position.set(rxE, pfE * esRise + 0.50, -pfE * esRun);
          esGrp.add(epM);
        }
      }
      // Descanso superior en el talud
      var esTop = new THREE.Mesh(new THREE.BoxGeometry(esW + 0.4, esRise + 3.2, 2.2), esConcMat);
      esTop.position.set(0, (esRise + 3.2) * 0.5 - 3.2, -esRun - 1.1);
      esTop.receiveShadow = true;
      esGrp.add(esTop);
      group.add(esGrp);

      var esMidX = esX + esNd.right.x * leftSide * (esRun * 0.55);
      var esMidZ = esZ + esNd.right.z * leftSide * (esRun * 0.55);
      var esYaw = Math.atan2(esNd.pos.x - esX, esNd.pos.z - esZ);
      addBoxCol(esMidX, esMidZ, esW * 0.5, esRun * 0.55, esYaw, "wall");
      standBoxes.push({ cx: esMidX, cz: esMidZ, hl: esW * 0.5 + 0.8, hd: esRun * 0.65 + 0.8, cos: Math.cos(-esYaw), sin: Math.sin(-esYaw) });
      reserveClear(esMidX, esMidZ, esRun + 4.0, esW + 6.0);
    }

    // 1B. SEGUNDO EDIFICIO / TRIBUNA BAJA AL FONDO IZQUIERDO (continuidad visual nocturna)
    if (cfg.ardennesForest) {
      var secNd = sampleNodeAtU(pts, 0.045);
      var secLat = (secNd.halfWidth || roadHW) + 22.0;
      var secX = secNd.pos.x - secNd.right.x * secLat;
      var secZ = secNd.pos.z - secNd.right.z * secLat;
      var secY = safeGroundY(secX, secZ, secNd.pos.y);
      var secGrp = new THREE.Group();
      secGrp.position.set(secX, secY, secZ);
      secGrp.lookAt(secNd.pos.x, secY, secNd.pos.z);
      var secBody = new THREE.Mesh(new THREE.BoxGeometry(36, 7.2, 11), darkSteelMat);
      secBody.position.set(0, 3.6, -5.5);
      var secRoof = new THREE.Mesh(new THREE.BoxGeometry(37.2, 0.5, 12.2), roofMat);
      secRoof.position.set(0, 7.45, -5.5);
      var secFascTex = getStagemetryFasciaTex();
      var secFasc = new THREE.Mesh(new THREE.PlaneGeometry(34, 1.05), new THREE.MeshStandardMaterial({ map: secFascTex, emissive: 0xffffff, emissiveMap: secFascTex, emissiveIntensity: 0.14, roughness: 0.65 }));
      secFasc.position.set(0, 1.1, 0.08);
      var secGlowMat = new THREE.MeshBasicMaterial({ color: 0xff9d3b, fog: false });
      addWarmGlow(secX, secY + 5.6, secZ, 22, 10);
      for (var sck = -2; sck <= 2; sck++) {
        var sCol = new THREE.Mesh(new THREE.BoxGeometry(0.45, 7.0, 0.45), darkSteelMat);
        sCol.position.set(sck * 7.5, 3.5, 0.15);
        var sLamp = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.35, 0.25), secGlowMat);
        sLamp.position.set(sck * 7.5, 6.6, 0.32);
        secGrp.add(sCol, sLamp);
      }
      secGrp.add(secBody, secRoof, secFasc);
      group.add(secGrp);
    }

    // 2. ENDURANCE PITS (boxes secundarios en bajada hacia Eau Rouge)
    if (cfg.endurancePits) {
      var ep = cfg.endurancePits;
      var endNd = sampleNodeAtU(pts, ep.u);
      var eSide = ep.side >= 0 ? 1 : -1;
      var eLat = (endNd.halfWidth || roadHW) + 12.5;
      var ex = endNd.pos.x + endNd.right.x * eSide * eLat;
      var ez = endNd.pos.z + endNd.right.z * eSide * eLat;
      var ey = endNd.pos.y;
      var eYaw = Math.atan2(endNd.tan.x, endNd.tan.z);
      var eLen = ep.length || 130;
      // v5.121 — El edificio de boxes de resistencia (fondo ~14 m detrás del carril) no puede invadir otro tramo.
      if (isClearOfRoad) {
        var eTry = [1.0, 0.85, 0.70, 0.55];
        for (var eT = 0; eT < eTry.length; eT++) {
          if (footprintClear(endNd, eSide, eLat + 5.0, eLen * eTry[eT] * 0.5, 9.5, 6.0)) {
            if (eT > 0) { placementLog.push("Boxes de resistencia: acortados x" + eTry[eT]); eLen = Math.max(60, eLen * eTry[eT]); }
            break;
          }
          if (eT === eTry.length - 1) { placementLog.push("Boxes de resistencia: acortados al mínimo"); eLen = Math.max(60, eLen * 0.55); }
        }
      }

      var locESide = -eSide;
      var eHalfDu = (eLen * 0.5) / Math.max(400, totLenApprox);
      var eNdA = sampleNodeAtU(pts, ep.u - eHalfDu);
      var eNdB = sampleNodeAtU(pts, ep.u + eHalfDu);
      var ePitch = -Math.atan2(eNdB.pos.y - eNdA.pos.y, Math.max(10, eLen));

      var eGrp = new THREE.Group();
      eGrp.rotation.order = "YXZ";
      eGrp.position.set(ex, ey, ez);
      eGrp.rotation.y = eYaw;
      eGrp.rotation.x = ePitch;
      var eFound = new THREE.Mesh(new THREE.BoxGeometry(16, 26, eLen), concreteMat);
      eFound.position.set(locESide * 4, -13.0, 0);
      var eAsphTex = stageDef._circuitPitAsphTex ? stageDef._circuitPitAsphTex.clone() : null;
      if (eAsphTex) { eAsphTex.userData = {}; eAsphTex.repeat.set(2, 26); eAsphTex.needsUpdate = true; }
      var eAsphMat = new THREE.MeshStandardMaterial({ map: eAsphTex, color: eAsphTex ? 0xffffff : 0x2a2e36, roughness: 0.86, polygonOffset: true, polygonOffsetFactor: -1 });
      var eAsph = new THREE.Mesh(new THREE.PlaneGeometry(7.5, eLen), eAsphMat);
      eAsph.rotation.x = -Math.PI * 0.5; eAsph.position.y = 0.06;
      // Rampas de entrada/salida afinadas en ambos extremos de Endurance Pits (0 cortes bruscos!)
      var eApronGeo = new THREE.PlaneGeometry(6.8, 28.0);
      var eApronIn = new THREE.Mesh(eApronGeo, eAsphMat);
      eApronIn.rotation.set(-Math.PI * 0.5, 0, locESide * 0.24);
      eApronIn.position.set(-locESide * 3.2, 0.05, -eLen * 0.5 - 12.0);
      var eApronOut = new THREE.Mesh(eApronGeo, eAsphMat);
      eApronOut.rotation.set(-Math.PI * 0.5, 0, -locESide * 0.24);
      eApronOut.position.set(-locESide * 3.2, 0.05, eLen * 0.5 + 12.0);
      eGrp.add(eApronIn, eApronOut);
      var eBldg = new THREE.Mesh(
        new THREE.BoxGeometry(10.0, 6.4, eLen * 0.86),
        new THREE.MeshStandardMaterial({ map: getPitGarageTex(), emissive: 0x2a2114, emissiveIntensity: 0.24, roughness: 0.78 })
      );
      // Iluminación nocturna en los boxes de resistencia para que no se vean como una caja negra
      for (var el = -1; el <= 1; el += 2) {
        var elx = ex + endNd.tan.x * (el * eLen * 0.25);
        var elz = ez + endNd.tan.z * (el * eLen * 0.25);
        var epHitX = elx - endNd.right.x * eSide * 4.2, epHitZ = elz - endNd.right.z * eSide * 4.2;
        addVolumetricBeam(elx, ey + 6.6, elz, epHitX, ey - 1.5, epHitZ, false, 0.85, 0.72);
        addConformingGroundPool(poolMainBuf, epHitX, epHitZ, eYaw, 11.5, 16.0, ey);
        addWarmGlow(elx, ey + 4.8, elz, 26, 12);
        registerTowerLightSlot(elx, ey + 6.5, elz, false, { color: 0xffd699, intensity: 0.72, dist: 42, decay: 2.0, noMerge: true });
      }
      eBldg.position.set(locESide * 8.5, 3.2, 0); eBldg.castShadow = !isMob;
      var eWall = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.15, eLen * 0.86), roofMat);
      eWall.position.set(-locESide * 4.2, 0.55, 0);
      eGrp.add(eFound, eAsph, eBldg, eWall);
      group.add(eGrp);
      if (colWorld) {
        var eBldgX = ex + endNd.right.x * eSide * 8.5;
        var eBldgZ = ez + endNd.right.z * eSide * 8.5;
        addBoxCol(eBldgX, eBldgZ, 5.0, eLen * 0.43, eYaw, "wall");
      }
      for (var er = -3; er <= 3; er++) {
        reserveClear(ex + endNd.tan.x * er * 18, ez + endNd.tan.z * er * 18, 18, 28);
      }
    }

    // 3. TORRE DE CONTROL DE CARRERA (RACE CONTROL TOWER) + TORRE DE CRONOMETRAJE
    function buildRaceControlTower(tt, isMainStraight) {
      var tNd = sampleNodeAtU(pts, tt.u);
      var tSide = tt.side >= 0 ? 1 : -1;
      // v5.121 — Distancia desde el borde real (barrera + margen) con huella de 16 m validada contra toda la pista.
      var tPlace = resolveTrackside(isMainStraight ? "Torre de control" : "Torre de cronometraje", tt.u, tSide, (tt.offset || 24) - 8.0, 2.6, 8.0, 16.0, {});
      if (!tPlace.ok) return;
      var tLatC = tPlace.lat + 8.0;
      var tx = tNd.pos.x + tNd.right.x * tSide * tLatC;
      var tz = tNd.pos.z + tNd.right.z * tSide * tLatC;
      var ty = isFinite(getGroundY(tx, tz)) ? getGroundY(tx, tz) : tNd.pos.y;
      var tGrp = new THREE.Group();
      tGrp.position.set(tx, ty, tz);

      var warmConcMat = new THREE.MeshStandardMaterial({ color: 0x4e4e4c, roughness: 0.88, metalness: 0.04 });
      var shaftTex = getSignTexture("rc_tower_shaft", 256, 512, function (ctx, w, h) {
        ctx.fillStyle = "#52524f"; ctx.fillRect(0, 0, w, h);
        for (var y = 0; y < h; y += 64) {
          ctx.fillStyle = "#5f5e5b"; ctx.fillRect(0, y, w, 4);
          // Ventanas horizontales oscuras en niveles intermedios
          if (y >= 128 && y <= 384) {
            ctx.fillStyle = "#141922"; ctx.fillRect(16, y + 18, w - 32, 24);
            ctx.fillStyle = "rgba(245,208,136,0.22)"; ctx.fillRect(20, y + 22, w - 40, 14);
            for (var mx = 48; mx < w - 20; mx += 44) {
              ctx.fillStyle = "#3a3c42"; ctx.fillRect(mx, y + 18, 4, 24);
            }
          }
        }
        ctx.fillStyle = "#4d4c49";
        ctx.fillRect(0, 0, 12, h); ctx.fillRect(w - 12, 0, 12, h);
      });
      var shaftMat = new THREE.MeshStandardMaterial({ map: shaftTex, roughness: 0.78, metalness: 0.08 });
      // Basamento profundo y fuste estructural en hormigón gris cálido
      var tFound = new THREE.Mesh(new THREE.BoxGeometry(10.8, 18.0, 10.8), warmConcMat);
      tFound.position.y = -3.5;
      var tShaft = new THREE.Mesh(new THREE.BoxGeometry(9.6, 12.8, 9.6), shaftMat);
      tShaft.position.y = 11.4;
      tShaft.castShadow = !isMob;
      // Cornisa intermedia estructural
      var tCornice = new THREE.Mesh(new THREE.BoxGeometry(11.6, 1.85, 11.6), darkSteelMat);
      tCornice.position.y = 18.6;
      tGrp.add(tFound, tShaft, tCornice);

      // Panel electrónico largo de matriz LED negra: "00:00:00 | 00:00.00 | GREEN"
      var rcC = document.createElement("canvas"); rcC.width = 512; rcC.height = 64;
      var rcX = rcC.getContext("2d");
      var rcTex = new THREE.CanvasTexture(rcC);
      if (rcTex) { rcTex.userData = rcTex.userData || {}; rcTex.userData.keepShared = true; }
      rcTex.encoding = THREE.sRGBEncoding; rcTex.anisotropy = 4;
      function drawRcLed(clkStr, lapStr, flagStr) {
        rcX.fillStyle = "#06080d"; rcX.fillRect(0, 0, 512, 64);
        rcX.strokeStyle = "#262d3a"; rcX.lineWidth = 3; rcX.strokeRect(2, 2, 508, 60);
        rcX.fillStyle = "#1f2937";
        rcX.fillRect(178, 8, 3, 48); rcX.fillRect(362, 8, 3, 48);
        rcX.font = "900 28px monospace"; rcX.textAlign = "center"; rcX.textBaseline = "middle";
        rcX.fillStyle = "#f1f5f9"; rcX.fillText(clkStr, 90, 34);
        rcX.fillStyle = "#fde68a"; rcX.fillText(lapStr, 270, 34);
        rcX.fillStyle = "#22c55e"; rcX.fillText(flagStr, 437, 34);
        rcTex.needsUpdate = true;
      }
      drawRcLed("00:00:00", "00:00.00", "GREEN");
      animState.rcClocks.push({ draw: drawRcLed, timer: 0.25, x: tx, z: tz });
      var ledMatRc = new THREE.MeshBasicMaterial({ map: rcTex, fog: false });
      var ledFront = new THREE.Mesh(new THREE.BoxGeometry(11.0, 1.32, 0.22), ledMatRc);
      ledFront.position.set(0, 18.65, 5.88);
      var ledSide = new THREE.Mesh(new THREE.BoxGeometry(11.0, 1.32, 0.22), ledMatRc);
      ledSide.rotation.y = (tSide >= 0) ? Math.PI * 0.5 : -Math.PI * 0.5;
      ledSide.position.set((tSide >= 0) ? 5.88 : -5.88, 18.65, 0);
      tGrp.add(ledFront, ledSide);

      // Cabina superior panorámica octogonal ensanchada (ventanales inclinados antirreflejo)
      var cabTex = getSignTexture("rc_tower_cab_glass", 512, 128, function (ctx, w, h) {
        var g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0.0, "#362b1c");
        g.addColorStop(0.45, "#a87e3c");
        g.addColorStop(0.85, "#f0c97a");
        g.addColorStop(1.0, "#4c3b22");
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#161b24";
        ctx.fillRect(0, 0, w, 10); ctx.fillRect(0, h - 10, w, 10);
        for (var x = 0; x < w; x += 32) {
          ctx.fillRect(x, 0, (x % 64 === 0) ? 5 : 3, h);
        }
      });
      var glassCabMat = new THREE.MeshStandardMaterial({
        map: cabTex, emissive: 0xffffff, emissiveMap: cabTex, emissiveIntensity: 0.52,
        roughness: 0.22, metalness: 0.28
      });
      var tGlass = new THREE.Mesh(new THREE.CylinderGeometry(7.9, 6.4, 4.4, 8), glassCabMat);
      tGlass.position.y = 21.75; tGlass.rotation.y = Math.PI * 0.125;
      var tRoof = new THREE.Mesh(new THREE.CylinderGeometry(8.3, 8.1, 0.95, 8), darkSteelMat);
      tRoof.position.y = 24.4; tRoof.rotation.y = Math.PI * 0.125;
      var tRoofRail = new THREE.Mesh(new THREE.CylinderGeometry(8.15, 8.15, 0.72, 8, 1, true), new THREE.MeshBasicMaterial({ color: 0x334155, wireframe: true }));
      tRoofRail.position.y = 25.22; tRoofRail.rotation.y = Math.PI * 0.125;
      // Mástiles / antenas blancas de radio y telemetría con balizas rojas
      var antWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.35, metalness: 0.25 });
      var antSpecs = [[-3.2, -1.6, 5.2], [0.0, 0.0, 7.6], [3.2, -1.6, 4.8], [-1.6, 2.4, 3.8], [2.2, 2.2, 4.2]];
      for (var ai = 0; ai < antSpecs.length; ai++) {
        var as = antSpecs[ai];
        var ant = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.11, as[2], 6), antWhiteMat);
        ant.position.set(as[0], 24.85 + as[2] * 0.5, as[1]);
        tGrp.add(ant);
        if (ai <= 2) {
          var bMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
          var bMesh = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 6), bMat);
          bMesh.position.set(as[0], 24.9 + as[2], as[1]);
          tGrp.add(bMesh);
          animState.beacons.push({ mat: bMat, phase: ai * 2.1, isRed: true });
        }
      }
      tGrp.add(tGlass, tRoof, tRoofRail);
      addWarmGlow(tx, ty + 21.8, tz, 20, 14);

      if (isMainStraight && pts[0]) {
        // Orientar ligeramente hacia la recta principal / grilla para que el triple LED sea legible de frente
        tGrp.lookAt(pts[0].pos.x - pts[0].tan.x * 38, ty, pts[0].pos.z - pts[0].tan.z * 38);
      } else {
        tGrp.lookAt(tNd.pos.x, ty, tNd.pos.z);
      }
      group.add(tGrp);
      if (colWorld) colWorld.addCircle(tx, tz, 5.2, "wall");
      reserveClear(tx, tz, 11, 20);
    }
    if (cfg.raceControlTower) buildRaceControlTower(cfg.raceControlTower, true);
    if (cfg.timingTower) buildRaceControlTower(cfg.timingTower, false);

    // 4. PUENTES PEATONALES / PASARELAS SOBRE LA PISTA
    var bridges = cfg.bridges || [];
    for (var bi = 0; bi < bridges.length; bi++) {
      var br = bridges[bi];
      var bNd = sampleNodeAtU(pts, br.u);
      var bHW = (bNd.halfWidth || roadHW) + 4.5;
      var bGrp = new THREE.Group();
      bGrp.position.copy(bNd.pos);
      bGrp.rotation.y = Math.atan2(bNd.tan.x, bNd.tan.z);
      var span = bHW * 2.0 + 3.0;
      var deck = new THREE.Mesh(
        new THREE.BoxGeometry(span, 2.2, 3.0),
        new THREE.MeshStandardMaterial({ map: getBridgeBannerTex(br.label || "STAGEMETRY", br.accent || "#d41c24"), roughness: 0.45 })
      );
      deck.position.y = 6.8; deck.castShadow = !isMob;
      var legGeo = new THREE.BoxGeometry(1.8, 16.0, 3.0);
      var legL = new THREE.Mesh(legGeo, concreteMat); legL.position.set(-bHW - 0.8, 0.0, 0);
      var legR = new THREE.Mesh(legGeo, concreteMat); legR.position.set( bHW + 0.8, 0.0, 0);
      bGrp.add(deck, legL, legR);
      group.add(bGrp);
      if (colWorld) {
        var bOffLeg = bHW + 0.8;
        var bYaw = bGrp.rotation.y;
        addBoxCol(bNd.pos.x - bNd.right.x * bOffLeg, bNd.pos.z - bNd.right.z * bOffLeg, 0.95, 1.55, bYaw, "wall");
        addBoxCol(bNd.pos.x + bNd.right.x * bOffLeg, bNd.pos.z + bNd.right.z * bOffLeg, 0.95, 1.55, bYaw, "wall");
      }
    }

    // 5. CARTELES DE FRENADA (150 / 100 / 50 m)
    var brakes = cfg.brakeMarkers || [];
    var brkGeo = new THREE.PlaneGeometry(1.55, 1.55);
    var brkPostGeo = new THREE.CylinderGeometry(0.05, 0.05, 2.4, 5);
    var postMats = [];
    for (var bk = 0; bk < brakes.length; bk++) {
      var bm = brakes[bk];
      var bSide = bm.side >= 0 ? 1 : -1;
      var dists = [150, 100, 50];
      for (var di = 0; di < dists.length; di++) {
        var uOff = dists[di] / Math.max(1000, stageDef.approxLengthKm * 1000 || 6800);
        var mNd = sampleNodeAtU(pts, bm.u - uOff);
        var brkOff = Math.max(2.8, getBarrierOffAt(bm.u - uOff, bSide) - 0.8);
        var mx = mNd.pos.x + mNd.right.x * bSide * ((mNd.halfWidth || roadHW) + brkOff);
        var mz = mNd.pos.z + mNd.right.z * bSide * ((mNd.halfWidth || roadHW) + brkOff);
        if (isInPitExclusion(mx, mz, bSide, 146.0)) continue;
        var my = Math.min(mNd.pos.y, safeGroundY(mx, mz, mNd.pos.y));
        var brkT = getBrakeBoardTex(dists[di]);
        var bMesh = new THREE.Mesh(brkGeo, new THREE.MeshStandardMaterial({ map: brkT, emissive: 0xffffff, emissiveMap: brkT, emissiveIntensity: 0.04, roughness: 0.55, side: THREE.DoubleSide }));
        bMesh.position.set(mx, mNd.pos.y + 1.15, mz);
        bMesh.rotation.y = Math.atan2(mNd.tan.x, mNd.tan.z) + Math.PI;
        group.add(bMesh);
        dummy.position.set(mx, my + 0.15, mz); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        postMats.push(dummy.matrix.clone());
        if (colWorld) colWorld.addCircle(mx, mz, 0.25, "post");
      }
    }

    // 6. CARTELES DE NOMBRE DE CURVA (siempre DETRÁS de la barrera exterior, nunca en medio de la grava!)
    var corners = cfg.cornerSigns || [];
    var crnGeo = new THREE.BoxGeometry(5.6, 1.4, 0.22);
    for (var ci2 = 0; ci2 < corners.length; ci2++) {
      var cs = corners[ci2];
      var cNd = sampleNodeAtU(pts, cs.u);
      var cSide = cs.side >= 0 ? 1 : -1;
      var safeOff = Math.max(cs.offset || 12.0, getBarrierOffAt(cs.u, cSide) + 3.2);
      var cx = cNd.pos.x + cNd.right.x * cSide * ((cNd.halfWidth || roadHW) + safeOff);
      var cz = cNd.pos.z + cNd.right.z * cSide * ((cNd.halfWidth || roadHW) + safeOff);
      var cy = isFinite(getGroundY(cx, cz)) ? Math.max(cNd.pos.y, getGroundY(cx, cz)) : cNd.pos.y;
      var crnT = getCornerSignTex(cs.label);
      var cMesh = new THREE.Mesh(crnGeo, new THREE.MeshStandardMaterial({ map: crnT, emissive: 0xffffff, emissiveMap: crnT, emissiveIntensity: 0.03, roughness: 0.62 }));
      cMesh.position.set(cx, cy + 3.4, cz);
      cMesh.rotation.y = Math.atan2(cNd.tan.x, cNd.tan.z) + Math.PI;
      group.add(cMesh);
      dummy.position.set(cx, cy + 1.6, cz); dummy.rotation.set(0, 0, 0); dummy.scale.set(1.6, 2.3, 1.6); dummy.updateMatrix();
      postMats.push(dummy.matrix.clone());
      if (colWorld) colWorld.addCircle(cx, cz, 0.42, "post");
    }
    addInst(brkPostGeo, darkSteelMat, postMats, false);

    // 7. PUESTOS DE COMISARIOS (MARSHAL POSTS) + BANDERAS (alineados detrás de la barrera suavizada!)
    var mBoxMats = [], mFlagMats = [];
    for (var mi = 0; mi < 16; mi++) {
      var mu = (mi + 0.5) / 16;
      var mNd2 = sampleNodeAtU(pts, mu);
      var mSide2 = (mi % 2 === 0) ? 1 : -1;
      if (isInPitExclusion(mNd2.pos.x, mNd2.pos.z, mSide2, 146.0)) continue;
      var mBarOff = getBarrierOffAt(mu, mSide2) + 2.2;
      var mpx = mNd2.pos.x + mNd2.right.x * mSide2 * ((mNd2.halfWidth || roadHW) + mBarOff);
      var mpz = mNd2.pos.z + mNd2.right.z * mSide2 * ((mNd2.halfWidth || roadHW) + mBarOff);
      var mpy = isFinite(getGroundY(mpx, mpz)) ? Math.max(mNd2.pos.y - 0.1, getGroundY(mpx, mpz)) : mNd2.pos.y;
      var mYaw = Math.atan2(mNd2.tan.x, mNd2.tan.z);
      dummy.position.set(mpx, mpy + 1.1, mpz); dummy.rotation.set(0, mYaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
      mBoxMats.push(dummy.matrix.clone());
      dummy.position.set(mpx, mpy + 2.7, mpz); dummy.rotation.set(0, mYaw + 0.4, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
      mFlagMats.push(dummy.matrix.clone());
      addBoxCol(mpx, mpz, 0.85, 1.05, mYaw, "wall");
    }
    addInst(new THREE.BoxGeometry(1.6, 2.2, 2.0), concreteMat, mBoxMats, false);
    addInst(new THREE.BoxGeometry(0.06, 0.55, 0.9), new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.78 }), mFlagMats, false);

    // 8. MUROS DE NEUMÁTICOS (TIRE WALLS) EN CURVAS FUERTES
    var tireRedMats = [], tireWhtMats = [];
    var nWrap = pts.length - 1;
    var tireStep = isMob ? 3 : 2;
    for (var ti = 0; ti < nWrap; ti += tireStep) {
      var tn = pts[ti];
      if (Math.abs(tn.curvature || 0) < 0.095) continue;
      var outS = tn.curvature > 0 ? -1 : 1;
      if (isInPitExclusion(tn.pos.x, tn.pos.z, outS, 146.0)) continue;
      var tOff = (tn.halfWidth || roadHW) + Math.max(2.6, getBarrierOffAt(ti / nWrap, outS) - 0.62);
      var twx = tn.pos.x + tn.right.x * outS * tOff;
      var twz = tn.pos.z + tn.right.z * outS * tOff;
      var twy = tn.pos.y;
      dummy.position.set(twx, twy + 0.55, twz); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
      if ((Math.floor(ti / 4) % 2) === 0) tireRedMats.push(dummy.matrix.clone());
      else tireWhtMats.push(dummy.matrix.clone());
      if (colWorld) colWorld.addCircle(twx, twz, 0.54, "bale");
    }
    var tc1 = (stageDef.tireColors && stageDef.tireColors[0]) ? new THREE.Color(stageDef.tireColors[0]) : 0xd41c24;
    var tc2 = (stageDef.tireColors && stageDef.tireColors[1]) ? new THREE.Color(stageDef.tireColors[1]) : 0xe6ebf2;
    var tireGeo = new THREE.CylinderGeometry(0.52, 0.52, 1.15, 8);
    addInst(tireGeo, new THREE.MeshLambertMaterial({ color: tc1 }), tireRedMats, false);
    addInst(tireGeo, new THREE.MeshLambertMaterial({ color: tc2 }), tireWhtMats, false);

    // Cinta transportadora blanca (conveyor belt) frente a los muros de neumáticos como en Spa!
    if (stageDef.tireColors) {
      var beltMats = [];
      for (var tiB = 0; tiB < nWrap; tiB += tireStep) {
        var tnB = pts[tiB];
        if (Math.abs(tnB.curvature || 0) < 0.095) continue;
        var outSB = tnB.curvature > 0 ? -1 : 1;
        if (isInPitExclusion(tnB.pos.x, tnB.pos.z, outSB, 146.0)) continue;
        var bOffB = (tnB.halfWidth || roadHW) + Math.max(2.0, getBarrierOffAt(tiB / nWrap, outSB) - 1.18);
        dummy.position.set(tnB.pos.x + tnB.right.x * outSB * bOffB, tnB.pos.y + 0.58, tnB.pos.z + tnB.right.z * outSB * bOffB);
        dummy.rotation.set(0, Math.atan2(tnB.tan.x, tnB.tan.z), 0);
        dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        beltMats.push(dummy.matrix.clone());
      }
      addInst(new THREE.BoxGeometry(0.14, 1.12, 3.8), new THREE.MeshLambertMaterial({ color: 0xf4f6f8 }), beltMats, false);
    }

    // 9. ZONA DE PADDOCK DETRÁS DE BOXES F1 (camiones de equipo + carpas)
    var sNd = pts[0];
    var pSide = (stageDef.pitSide !== undefined ? (stageDef.pitSide >= 0 ? 1 : -1) : 1);
    var pYaw = Math.atan2(sNd.tan.x, sNd.tan.z);
    var padX = sNd.pos.x + sNd.right.x * pSide * (roadHW + 40.0);
    var padZ = sNd.pos.z + sNd.right.z * pSide * (roadHW + 40.0);
    var padTex = stageDef._circuitPitAsphTex ? stageDef._circuitPitAsphTex.clone() : null;
    if (padTex) { padTex.userData = {}; padTex.repeat.set(8, 32); padTex.needsUpdate = true; }
    var padMat = new THREE.MeshStandardMaterial({ map: padTex, color: padTex ? 0xffffff : 0x2a2e36, roughness: 0.88, metalness: 0.02 });
    if (Array.isArray(stageDef._circuitWetMats)) {
      stageDef._circuitWetMats.push({ mat: padMat, dryRough: 0.88, wetRough: 0.26, dryColor: padTex ? 0xffffff : 0x2a2e36, wetColor: 0x707a88 });
    }
    var padMesh = new THREE.Mesh(new THREE.PlaneGeometry(34, 150), padMat);
    padMesh.rotation.x = -Math.PI * 0.5; padMesh.rotation.z = -pYaw;
    padMesh.position.set(padX, sNd.pos.y + 0.02, padZ);
    group.add(padMesh);
    var truckMats = [];
    for (var tr = -3; tr <= 3; tr++) {
      var txp = padX + sNd.tan.x * tr * 19.0 + sNd.right.x * pSide * 4.0;
      var tzp = padZ + sNd.tan.z * tr * 19.0 + sNd.right.z * pSide * 4.0;
      dummy.position.set(txp, sNd.pos.y + 1.9, tzp); dummy.rotation.set(0, pYaw + Math.PI * 0.5, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
      truckMats.push(dummy.matrix.clone());
      addBoxCol(txp, tzp, 1.35, 6.8, pYaw + Math.PI * 0.5, "wall");
      reserveClear(txp, tzp, 16, 26);
    }
    addInst(new THREE.BoxGeometry(2.6, 3.8, 13.5), roofMat, truckMats, true);

    // 10. CAMINOS DE SERVICIO Y ACCESO (calles nuevas perimetrales)
    var srvRoads = cfg.serviceRoads || [];
    for (var sr = 0; sr < srvRoads.length; sr++) {
      var road = srvRoads[sr];
      var rPts = [];
      for (var rp = 0; rp < road.points.length; rp++) {
        var rNd = sampleNodeAtU(pts, road.points[rp].u);
        var rSide = road.points[rp].side >= 0 ? 1 : -1;
        var rLat = (rNd.halfWidth || roadHW) + road.points[rp].offset;
        rPts.push(new THREE.Vector3(rNd.pos.x + rNd.right.x * rSide * rLat, rNd.pos.y, rNd.pos.z + rNd.right.z * rSide * rLat));
      }
      if (rPts.length < 2) continue;
      var rCrv = new THREE.CatmullRomCurve3(rPts, false, "centripetal", 0.5);
      var rSegs = 28;
      var rPos = [], rUv = [], rIdx = [], rVc = 0, rHW = 2.6;
      for (var rs = 0; rs <= rSegs; rs++) {
        var uR = rs / rSegs;
        var edgeFade = Math.min(1, Math.min(uR, 1 - uR) / 0.14);
        var curHW = rHW * (0.28 + 0.72 * edgeFade);
        var pt = rCrv.getPointAt(uR);
        var tnR = rCrv.getTangentAt(uR);
        var tLen = Math.hypot(tnR.x, tnR.z) + 1e-6;
        var rxR = tnR.z / tLen, rzR = -tnR.x / tLen;
        var gyBase = isFinite(getGroundY(pt.x, pt.z)) ? getGroundY(pt.x, pt.z) : pt.y;
        var gy = gyBase + 0.055 * edgeFade - 0.06 * (1 - edgeFade);
        rPos.push(pt.x - rxR * curHW, gy, pt.z - rzR * curHW, pt.x + rxR * curHW, gy, pt.z + rzR * curHW);
        rUv.push(0, rs * 0.9, 1, rs * 0.9);
        if (rs > 0) {
          rIdx.push(rVc - 2, rVc - 1, rVc, rVc - 1, rVc + 1, rVc);
        }
        rVc += 2;
        reserveClear(pt.x, pt.z, 4.5, 8.0);
      }
      var rGeo = new THREE.BufferGeometry();
      rGeo.setAttribute("position", new THREE.Float32BufferAttribute(rPos, 3));
      rGeo.setAttribute("uv", new THREE.Float32BufferAttribute(rUv, 2));
      rGeo.setIndex(rIdx); rGeo.computeVertexNormals();
      group.add(new THREE.Mesh(rGeo, asphMat));
    }

    // 10B. CARTELES PUBLICITARIOS EN BARRERAS + TORRES DE ILUMINACIÓN EN RECTA PRINCIPAL
    var sponsorBrands = [
      ["STAGEMETRY", "#d41c24"], ["NORDGRIP", "#38bdf8"], ["BRENNO BRAKES", "#d41c24"],
      ["VELOX OIL", "#facc15"], ["AEROFLOW", "#22c55e"], ["KRONWHEEL", "#f97316"]
    ];
    var spBoardGeo = new THREE.PlaneGeometry(9.5, 1.05);
    var spStep = isMob ? 18 : 10;
    for (var spI = 0; spI < nWrap; spI += spStep) {
      var spNd = pts[spI];
      var spSide = (spI % (spStep * 2) === 0) ? 1 : -1;
      var spU = spI / nWrap;
      if (isInPitExclusion(spNd.pos.x, spNd.pos.z, spSide, 146.0)) continue;
      var spBOff = getBarrierOffAt(spU, spSide);
      var spBOffPrev = getBarrierOffAt(spU - 0.006, spSide);
      var spBOffNext = getBarrierOffAt(spU + 0.006, spSide);
      if (Math.abs(spBOffNext - spBOffPrev) > 1.0) continue;
      var spLat = (spNd.halfWidth || roadHW) + spBOff - 0.18;
      var spX = spNd.pos.x + spNd.right.x * spSide * spLat;
      var spZ = spNd.pos.z + spNd.right.z * spSide * spLat;
      // Alinear estrictamente a la tangente real de la barrera (0 bordes despegados en curvas!)
      var spNdP = sampleNodeAtU(pts, spU - 0.004);
      var spNdN = sampleNodeAtU(pts, spU + 0.004);
      var bxP = spNdP.pos.x + spNdP.right.x * spSide * ((spNdP.halfWidth || roadHW) + spBOffPrev - 0.18);
      var bzP = spNdP.pos.z + spNdP.right.z * spSide * ((spNdP.halfWidth || roadHW) + spBOffPrev - 0.18);
      var bxN = spNdN.pos.x + spNdN.right.x * spSide * ((spNdN.halfWidth || roadHW) + spBOffNext - 0.18);
      var bzN = spNdN.pos.z + spNdN.right.z * spSide * ((spNdN.halfWidth || roadHW) + spBOffNext - 0.18);
      var barTanYaw = Math.atan2(bxN - bxP, bzN - bzP);
      var sbDef = sponsorBrands[(spI / spStep) % sponsorBrands.length];
      var sbMesh = new THREE.Mesh(spBoardGeo, new THREE.MeshStandardMaterial({ map: getBridgeBannerTex(sbDef[0], sbDef[1]), roughness: 0.72, side: THREE.DoubleSide }));
      sbMesh.position.set(spX, spNd.pos.y + 0.56, spZ);
      sbMesh.rotation.y = barTanYaw + (spSide > 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
      group.add(sbMesh);
    }

    // Torres de iluminación de estadio con doble módulo LED y haz volumétrico Fresnel suave (sin esferas redondas)
    var lampPoleMats = [], lampHouseMats = [], lampPanelMats = [], lampArmMats = [];
    var lFwd = new THREE.Vector3();
    var lRight = new THREE.Vector3();
    function pushStadiumTower(lx, ly, lz, lYaw, heightTop, aimHoriz, isPerim, targetY) {
      dummy.rotation.order = "YXZ";
      dummy.position.set(lx, ly + heightTop - 11.0, lz);
      dummy.rotation.set(0, lYaw, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      lampPoleMats.push(dummy.matrix.clone());

      // Dirección hacia la pista (+Z local del poste) y lateral (+X local)
      lFwd.set(Math.sin(lYaw), 0, Math.cos(lYaw));
      lRight.set(Math.cos(lYaw), 0, -Math.sin(lYaw));

      // Brazo corto superior
      dummy.position.set(lx + lFwd.x * 0.38, ly + heightTop - 0.35, lz + lFwd.z * 0.38);
      dummy.rotation.set(0, lYaw, 0);
      dummy.updateMatrix();
      lampArmMats.push(dummy.matrix.clone());

      // Doble módulo rectangular horizontal inclinado hacia el objetivo en la pista
      var hx = lx + lFwd.x * 0.72, hy = ly + heightTop - 0.15, hz = lz + lFwd.z * 0.72;
      var gY = (targetY !== undefined) ? targetY : ly;
      var dropY = Math.max(4.0, hy - gY);
      var effAimH = aimHoriz || 14.0;
      var tilt = Math.max(0.32, Math.min(1.05, Math.atan2(dropY, effAimH)));
      var fwdCos = Math.cos(tilt), fwdSin = Math.sin(tilt);
      for (var md = -1; md <= 1; md += 2) {
        var mx = hx + lRight.x * md * 0.92;
        var mz = hz + lRight.z * md * 0.92;
        dummy.position.set(mx, hy, mz);
        dummy.rotation.set(tilt, lYaw, 0);
        dummy.updateMatrix();
        lampHouseMats.push(dummy.matrix.clone());
        // Panel LED frontal emisivo (4500K-5000K)
        var px = mx + lFwd.x * fwdCos * 0.24;
        var py = hy - fwdSin * 0.24;
        var pz = mz + lFwd.z * fwdCos * 0.24;
        dummy.position.set(px, py, pz);
        dummy.rotation.set(tilt, lYaw, 0);
        dummy.updateMatrix();
        lampPanelMats.push(dummy.matrix.clone());
      }
      // Haz volumétrico Fresnel suave (estilo faros/helicóptero v5.104) saliendo del cabezal hacia la pista
      var beamOx = hx + lFwd.x * fwdCos * 0.20;
      var beamOy = hy - fwdSin * 0.20;
      var beamOz = hz + lFwd.z * fwdCos * 0.20;
      var beamDist = Math.hypot(effAimH, dropY) * 1.18;
      var beamTx = beamOx + lFwd.x * fwdCos * beamDist;
      var beamTy = beamOy - fwdSin * beamDist;
      var beamTz = beamOz + lFwd.z * fwdCos * beamDist;
      addVolumetricBeam(beamOx, beamOy, beamOz, beamTx, beamTy, beamTz, isPerim, isPerim ? 1.32 : 1.18, 0.90);
      // Pool luminoso conformado al relieve/peralte exacto donde aterriza el haz (0 cortes en pendientes!)
      var hitX = hx + lFwd.x * effAimH;
      var hitZ = hz + lFwd.z * effAimH;
      var hitY = (physElevFn && isFinite(physElevFn(hitX, hitZ))) ? physElevFn(hitX, hitZ) : safeGroundY(hitX, hitZ, gY);
      var poolW = isPerim ? 17.5 : 14.0;
      var poolL = isPerim ? 26.0 : 20.0;
      addConformingGroundPool(isPerim ? poolPerimBuf : poolMainBuf, hitX, hitZ, lYaw, poolW, poolL, Math.max(hitY, gY));
      registerTowerLightSlot(hitX, Math.max(hitY, gY) + 7.2, hitZ, isPerim);
      if (colWorld) colWorld.addCircle(lx, lz, 0.38, "post");
    }

    // Recta principal: lado izquierdo detrás del alambrado FIA + lado boxes (despejando edificio y rampa de salida)
    var lpStep = isMob ? 2 : 1;
    for (var lp = -4; lp <= 7; lp += lpStep) {
      var lNd = sampleNodeAtU(pts, (lp * 22) / Math.max(400, totLenApprox));
      for (var ls = -1; ls <= 1; ls += 2) {
        var isPitTower = (ls === pSideRef);
        var lampLat = isPitTower
          ? ((lNd.halfWidth || roadHW) + (lp <= 4 ? 21.0 : 14.0))
          : ((lNd.halfWidth || roadHW) + 5.2);
        var lx = lNd.pos.x + lNd.right.x * ls * lampLat;
        var lz = lNd.pos.z + lNd.right.z * ls * lampLat;
        var ly = Math.min(lNd.pos.y, safeGroundY(lx, lz, lNd.pos.y));
        var lYaw = Math.atan2(-lNd.right.x * ls, -lNd.right.z * ls);
        var hTop = isPitTower ? 18.8 : 17.6;
        var aimH = isPitTower ? (lp <= 4 ? 25.0 : 18.0) : 13.5;
        pushStadiumTower(lx, ly, lz, lYaw, hTop, aimH, false, lNd.pos.y);
      }
    }
    // Torres del resto del circuito: distribución real 24h de Spa-Francorchamps (zonas icónicas iluminadas; Kemmel/Fagnes/Stavelot a oscuras!)
    var isSpaCirc = !!(stageDef.id === "cr_spa" || (stageDef.name && stageDef.name.indexOf("SPA") >= 0));
    var spaTowerZones = [
      // La Source (T1) — 5 torres
      [0.055, -1, 0], [0.059, 1, 0], [0.062, -1, 0], [0.065, 1, 0], [0.068, -1, 0],
      // Recta y Boxes Endurance — 5 torres
      [0.083, 1, 14.0], [0.089, -1, 0], [0.095, 1, 14.0], [0.101, -1, 0], [0.107, 1, 14.0],
      // Eau Rouge / Raidillon — 5 torres
      [0.128, -1, 0], [0.138, 1, 0], [0.148, -1, 0], [0.158, 1, 0], [0.168, -1, 0],
      // Les Combes — 2 torres de seguridad/TV
      [0.316, -1, 0], [0.326, 1, 0],
      // Bruxelles / Rivage — 2 torres
      [0.425, -1, 0], [0.435, 1, 0],
      // Pouhon — 2 torres
      [0.540, 1, 0], [0.548, -1, 0],
      // Blanchimont salida — 2 torres
      [0.822, 1, 0], [0.830, -1, 0],
      // Bus Stop Chicane — 4 torres
      [0.926, -1, 0], [0.931, 1, 0], [0.937, -1, 0], [0.942, 1, 0]
    ];
    if (isSpaCirc) {
      var stStep = isMob ? 2 : 1;
      for (var sti = 0; sti < spaTowerZones.length; sti += stStep) {
        var zSpec = spaTowerZones[sti];
        var pu = zSpec[0], pS = zSpec[1], extraOff = zSpec[2];
        var pNd = sampleNodeAtU(pts, pu);
        var pOff = Math.max(getBarrierOffAt(pu, pS) + 2.8, extraOff || 0);
        var pLat = (pNd.halfWidth || roadHW) + pOff;
        var plx = pNd.pos.x + pNd.right.x * pS * pLat;
        var plz = pNd.pos.z + pNd.right.z * pS * pLat;
        if (isInPitExclusion(plx, plz, pS, 148.0)) continue;
        if (isClearOfRoad && !isClearOfRoad(plx, plz, roadHW + 4.5)) continue;
        var ply = Math.min(pNd.pos.y, safeGroundY(plx, plz, pNd.pos.y));
        var plYaw = Math.atan2(-pNd.right.x * pS, -pNd.right.z * pS);
        pushStadiumTower(plx, ply, plz, plYaw, 18.2, Math.min(24.0, pLat * 0.94), true, pNd.pos.y);
      }
    } else {
      for (var pl = 0; pl < 10; pl++) {
        var pu = 0.08 + (pl / 10) * 0.84;
        var pNd = sampleNodeAtU(pts, pu);
        var pS = (pl % 2 === 0) ? -1 : 1;
        var pOff = getBarrierOffAt(pu, pS) + 2.8;
        var pLat = (pNd.halfWidth || roadHW) + pOff;
        var plx = pNd.pos.x + pNd.right.x * pS * pLat;
        var plz = pNd.pos.z + pNd.right.z * pS * pLat;
        if (isInPitExclusion(plx, plz, pS, 148.0)) continue;
        if (isClearOfRoad && !isClearOfRoad(plx, plz, roadHW + 4.5)) continue;
        var ply = Math.min(pNd.pos.y, safeGroundY(plx, plz, pNd.pos.y));
        var plYaw = Math.atan2(-pNd.right.x * pS, -pNd.right.z * pS);
        pushStadiumTower(plx, ply, plz, plYaw, 18.0, Math.min(22.0, pLat * 0.92), true, pNd.pos.y);
      }
    }
    // Construir pools luminosos conformados en el suelo (2 draw calls totales, fog: false -> visibles desde lejos!)
    var gpTex = makeGroundPoolTex();
    function buildPoolMesh(buf, colorHex) {
      if (!buf.idx.length) return null;
      var geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(buf.pos, 3));
      geo.setAttribute("uv", new THREE.Float32BufferAttribute(buf.uv, 2));
      geo.setIndex(buf.idx);
      var mat = new THREE.MeshBasicMaterial({
        map: gpTex, color: colorHex, transparent: true, opacity: 0.0,
        blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
        polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4
      });
      var m = new THREE.Mesh(geo, mat);
      m.frustumCulled = false;
      m.receiveShadow = false;
      m.visible = false;
      group.add(m);
      return { mesh: m, mat: mat };
    }
    var gpM = buildPoolMesh(poolMainBuf, 0xffecd0);
    if (gpM) { animState.groundPoolMain = gpM.mesh; animState.groundPoolMatMain = gpM.mat; }
    var gpP = buildPoolMesh(poolPerimBuf, 0xfff0d6);
    if (gpP) { animState.groundPoolPerim = gpP.mesh; animState.groundPoolMatPerim = gpP.mat; }
    dummy.rotation.order = "XYZ";
    var lampPanelMat = new THREE.MeshBasicMaterial({ color: 0x94a3b8, fog: false });
    var lampRimMat = new THREE.MeshBasicMaterial({ color: 0x262c36, fog: false });
    animState.lampPanelMat = lampPanelMat;
    animState.lampRimMat = lampRimMat;
    addInst(new THREE.CylinderGeometry(0.18, 0.34, 22.0, 8), darkSteelMat, lampPoleMats, false);
    addInst(new THREE.BoxGeometry(0.24, 0.24, 0.90), darkSteelMat, lampArmMats, false);
    addInst(new THREE.BoxGeometry(1.62, 0.78, 0.42), darkSteelMat, lampHouseMats, false);
    // Bisel lateral/trasero sutil para que las torres no parezcan apagadas vistas de costado o de espaldas
    addInst(new THREE.BoxGeometry(1.70, 0.14, 0.48), lampRimMat, lampHouseMats, false);
    addInst(new THREE.BoxGeometry(1.46, 0.62, 0.12), lampPanelMat, lampPanelMats, false);

    // v6.2.39: haces volumétricos batcheados en máximo 2 InstancedMesh (en lugar de 50+ meshes sueltos)
    if (beamMainMats.length > 0) {
      var bmMainInst = new THREE.InstancedMesh(sharedBeamGeo, lampBeamMatMain, beamMainMats.length);
      for (var bmi = 0; bmi < beamMainMats.length; bmi++) bmMainInst.setMatrixAt(bmi, beamMainMats[bmi]);
      bmMainInst.instanceMatrix.needsUpdate = true;
      bmMainInst.frustumCulled = false;
      lampBeamGroup.add(bmMainInst);
    }
    if (beamPerimMats.length > 0) {
      var bmPerimInst = new THREE.InstancedMesh(sharedBeamGeo, lampBeamMatPerim, beamPerimMats.length);
      for (var bpi = 0; bpi < beamPerimMats.length; bpi++) bmPerimInst.setMatrixAt(bpi, beamPerimMats[bpi]);
      bmPerimInst.instanceMatrix.needsUpdate = true;
      bmPerimInst.frustumCulled = false;
      lampBeamGroup.add(bmPerimInst);
    }

    // v6.2.39: los slots de torres solicitan cupo dinámico al LightPool global (cero PointLights fijos en el circuito)
    animState.towerLightSlots = towerLightSlots;
    // Resplandor cálido lejano del complejo de boxes y paddock principal (fog: false)
    var pitGlowZs = [-36, 0, 36];
    for (var pgi = 0; pgi < pitGlowZs.length; pgi++) {
      var pgz = pitGlowZs[pgi];
      addWarmGlow(
        sNdRef.pos.x + sNdRef.tan.x * pgz + sNdRef.right.x * pSideRef * (roadHW + 13.5),
        sNdRef.pos.y + 6.8,
        sNdRef.pos.z + sNdRef.tan.z * pgz + sNdRef.right.z * pSideRef * (roadHW + 13.5),
        22, 10
      );
    }
    var pitFillZs = [-34, 34];
    for (var pfi = 0; pfi < pitFillZs.length; pfi++) {
      var pfz = pitFillZs[pfi];
      registerTowerLightSlot(
        sNdRef.pos.x + sNdRef.tan.x * pfz + sNdRef.right.x * pSideRef * (roadHW + 10.5),
        sNdRef.pos.y + 12.0,
        sNdRef.pos.z + sNdRef.tan.z * pfz + sNdRef.right.z * pSideRef * (roadHW + 10.5),
        false, { color: 0xffe4bc, intensity: 0.48, dist: 38, decay: 2.0, noMerge: true }
      );
    }


    // 10C. TRAMPAS DE GRAVA / ARENA RASTRILLADA (LECA CON TEXTURA Y UVs!)
    var gravels = cfg.gravelTraps || [];
    var gravelTex = stageDef._circuitGravelTex || null;
    var gravelMat = gravelTex
      ? new THREE.MeshStandardMaterial({ map: gravelTex, roughness: 0.96, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })
      : new THREE.MeshStandardMaterial({ color: 0xc8b08a, roughness: 0.96, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    var gLatSegs = isMob ? 6 : 8;
    for (var gi = 0; gi < gravels.length; gi++) {
      var gt = gravels[gi];
      var gSide = gt.side >= 0 ? 1 : -1;
      var gSegs = isMob ? 36 : 48;
      var gPos = [], gUv = [], gIdx = [];
      var strideG = gLatSegs + 1;
      for (var gs = 0; gs <= gSegs; gs++) {
        var gu = gt.uStart + (gt.uEnd - gt.uStart) * (gs / gSegs);
        var gNd = sampleNodeAtU(pts, gu);
        var inO = gSide * ((gNd.halfWidth || roadHW) + (gt.inOffset || 2.0));
        var outO = gSide * ((gNd.halfWidth || roadHW) + (gt.outOffset || 14.0));
        for (var gl = 0; gl <= gLatSegs; gl++) {
          var lf = gl / gLatSegs;
          var latO = inO + (outO - inO) * lf;
          var gx = gNd.pos.x + gNd.right.x * latO;
          var gz = gNd.pos.z + gNd.right.z * latO;
          var pyG = (physElevFn && isFinite(physElevFn(gx, gz))) ? physElevFn(gx, gz) : gNd.pos.y;
          var tyG = (getGroundY && isFinite(getGroundY(gx, gz))) ? getGroundY(gx, gz) : pyG;
          var gy = Math.max(pyG, tyG) + 0.048;
          gPos.push(gx, gy, gz);
          gUv.push(lf * 2.5, gs * 1.15);
        }
        if (gs > 0) {
          var rowPrev = (gs - 1) * strideG;
          var rowCur = gs * strideG;
          for (var gl2 = 0; gl2 < gLatSegs; gl2++) {
            if (gSide > 0) {
              gIdx.push(rowPrev + gl2, rowPrev + gl2 + 1, rowCur + gl2, rowPrev + gl2 + 1, rowCur + gl2 + 1, rowCur + gl2);
            } else {
              gIdx.push(rowPrev + gl2, rowCur + gl2, rowPrev + gl2 + 1, rowPrev + gl2 + 1, rowCur + gl2, rowCur + gl2 + 1);
            }
          }
        }
      }
      var gGeo = new THREE.BufferGeometry();
      gGeo.setAttribute("position", new THREE.Float32BufferAttribute(gPos, 3));
      gGeo.setAttribute("uv", new THREE.Float32BufferAttribute(gUv, 2));
      gGeo.setIndex(gIdx); gGeo.computeVertexNormals();
      var gMesh = new THREE.Mesh(gGeo, gravelMat);
      gMesh.receiveShadow = true;
      group.add(gMesh);
    }

    // 10D. CARRIL DE SALIDA DE BOXES PARALELO A EAU ROUGE / RAIDILLON (con líneas blancas)
    if (cfg.pitExitRoad && cfg.pitExitRoad.points && cfg.pitExitRoad.points.length >= 2) {
      var pePts = [];
      for (var pep = 0; pep < cfg.pitExitRoad.points.length; pep++) {
        var peSpec = cfg.pitExitRoad.points[pep];
        var peNd = sampleNodeAtU(pts, peSpec.u);
        var peS = peSpec.side >= 0 ? 1 : -1;
        var isEnd = (pep === 0 || pep === cfg.pitExitRoad.points.length - 1);
        var effOff = isEnd ? -0.35 : peSpec.offset;
        pePts.push(new THREE.Vector3(peNd.pos.x + peNd.right.x * peS * ((peNd.halfWidth || roadHW) + effOff), peNd.pos.y, peNd.pos.z + peNd.right.z * peS * ((peNd.halfWidth || roadHW) + effOff)));
      }
      var peCrv = new THREE.CatmullRomCurve3(pePts, false, "centripetal", 0.5);
      var peTex = getSignTexture("pit_exit_asph", 256, 256, function (ctx, w, h) {
        ctx.fillStyle = "#313640"; ctx.fillRect(0, 0, w, h);
        for (var k = 0; k < 2500; k++) {
          var kx = (Math.sin(k * 13.7) * 43758.5) % 1; kx = (kx - Math.floor(kx)) * w;
          var ky = (Math.sin(k * 41.3) * 19341.2) % 1; ky = (ky - Math.floor(ky)) * h;
          ctx.fillStyle = (k % 2 === 0) ? "rgba(75,80,90,0.35)" : "rgba(32,36,42,0.35)";
          ctx.fillRect(kx, ky, 2, 2);
        }
        ctx.fillStyle = "#e8ecf2";
        ctx.fillRect(8, 0, 10, h);
        ctx.fillRect(w - 18, 0, 10, h);
      });
      peTex.wrapS = THREE.ClampToEdgeWrapping; peTex.wrapT = THREE.RepeatWrapping;
      var peMat = new THREE.MeshStandardMaterial({ map: peTex, roughness: 0.84, metalness: 0.02, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      if (Array.isArray(stageDef._circuitWetMats)) {
        stageDef._circuitWetMats.push({ mat: peMat, dryRough: 0.84, wetRough: 0.22, dryColor: 0xffffff, wetColor: 0x707a88 });
      }
      var peSegs = 56, pePos = [], peUv = [], peIdx = [], peVc = 0, peHW = 2.5;
      for (var pes = 0; pes <= peSegs; pes++) {
        var uP = pes / peSegs;
        var endFade = Math.min(1, Math.min(uP, 1 - uP) / 0.12);
        var curPeHW = peHW * (0.35 + 0.65 * endFade);
        var pP = peCrv.getPointAt(uP);
        var pT = peCrv.getTangentAt(uP);
        var pL = Math.hypot(pT.x, pT.z) + 1e-6;
        var pRx = pT.z / pL, pRz = -pT.x / pL;
        var lx1P = pP.x - pRx * curPeHW, lz1P = pP.z - pRz * curPeHW;
        var lx2P = pP.x + pRx * curPeHW, lz2P = pP.z + pRz * curPeHW;
        var gy1 = safeGroundY(lx1P, lz1P, pP.y) + 0.06;
        var gy2 = safeGroundY(lx2P, lz2P, pP.y) + 0.06;
        pePos.push(lx1P, gy1, lz1P, lx2P, gy2, lz2P);
        peUv.push(0, pes * 0.8, 1, pes * 0.8);
        if (pes > 0) peIdx.push(peVc - 2, peVc - 1, peVc, peVc - 1, peVc + 1, peVc);
        peVc += 2;
        reserveClear(pP.x, pP.z, 5.0, 9.0);
      }
      var peGeo = new THREE.BufferGeometry();
      peGeo.setAttribute("position", new THREE.Float32BufferAttribute(pePos, 3));
      peGeo.setAttribute("uv", new THREE.Float32BufferAttribute(peUv, 2));
      peGeo.setIndex(peIdx); peGeo.computeVertexNormals();
      group.add(new THREE.Mesh(peGeo, peMat));
    }

    // 10E. RUEDA DE LA FORTUNA (FERRIS WHEEL) DETALLADA CON LUCES LED, GÓNDOLAS, PLATAFORMA Y PÚBLICO
    var ferrisCrowdCenter = null;
    if (cfg.ferrisWheel) {
      var fw = cfg.ferrisWheel;
      var fwNd = sampleNodeAtU(pts, fw.u);
      var fwS = fw.side >= 0 ? 1 : -1;
      // v5.121 — Huella de la rueda + plataforma (según su radio) validada contra toda la pista.
      var fwFoot = Math.max(12.0, (fw.radius || 22) * 0.75);
      var fwPlace = resolveTrackside("Rueda de la fortuna", fw.u, fwS, (fw.offset || 65) - fwFoot, 4.0, fwFoot, fwFoot * 2.0, {});
      var fwLatC = fwPlace.lat + fwFoot;
      var fwx = fwNd.pos.x + fwNd.right.x * fwS * fwLatC;
      var fwz = fwNd.pos.z + fwNd.right.z * fwS * fwLatC;
      var fwy = isFinite(getGroundY(fwx, fwz)) ? getGroundY(fwx, fwz) : fwNd.pos.y;
      var fwR = fw.radius || 22;
      var fwGrp = new THREE.Group();
      fwGrp.visible = fwPlace.ok;
      fwGrp.position.set(fwx, fwy, fwz);
      fwGrp.lookAt(fwNd.pos.x, fwy, fwNd.pos.z);

      // Plataforma de embarque y boletería en la base
      var fwDeck = new THREE.Mesh(new THREE.BoxGeometry(22, 1.4, 14), concreteMat);
      fwDeck.position.set(0, 0.4, 0);
      var fwBooth = new THREE.Mesh(
        new THREE.BoxGeometry(3.6, 3.0, 2.8),
        new THREE.MeshStandardMaterial({ color: 0xd41c24, emissive: 0x3b0a0a, emissiveIntensity: 0.4, roughness: 0.6 })
      );
      fwBooth.position.set(-7.5, 2.5, 5.2);
      var fwBoothWin = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.1), new THREE.MeshBasicMaterial({ color: 0xfef08a, fog: false }));
      fwBoothWin.position.set(-7.5, 2.9, 6.62);
      fwGrp.add(fwDeck, fwBooth, fwBoothWin);

      var fwRotor = new THREE.Group();
      fwRotor.position.set(0, fwR + 4, 0);
      var rimGeo = new THREE.TorusGeometry(fwR, 0.45, 8, 32);
      var rim1 = new THREE.Mesh(rimGeo, roofMat); rim1.position.set(0, 0, -1.7);
      var rim2 = new THREE.Mesh(rimGeo, roofMat); rim2.position.set(0, 0,  1.7);
      var innerRim = new THREE.Mesh(new THREE.TorusGeometry(fwR * 0.62, 0.24, 6, 24), darkSteelMat);
      var hubMesh = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 4.2, 14), new THREE.MeshBasicMaterial({ color: 0x38bdf8, fog: false }));
      hubMesh.rotation.x = Math.PI * 0.5;
      fwRotor.add(rim1, rim2, innerRim, hubMesh);

      var spGeo = new THREE.CylinderGeometry(0.14, 0.14, fwR * 2, 5);
      for (var fws = 0; fws < 14; fws++) {
        var sp = new THREE.Mesh(spGeo, roofMat);
        sp.rotation.z = (fws / 14) * Math.PI;
        fwRotor.add(sp);
      }

      // Luces LED decorativas en ambos aros (24 por lado)
      var ledGeo = new THREE.SphereGeometry(0.32, 6, 5);
      var ledCols = [0xfef08a, 0x38bdf8, 0xf87171, 0x4ade80];
      var ledMats = ledCols.map(function (c) { return new THREE.MeshBasicMaterial({ color: c, fog: false }); });
      for (var li = 0; li < 24; li++) {
        var la = (li / 24) * Math.PI * 2;
        var lx = Math.cos(la) * fwR, ly = Math.sin(la) * fwR;
        var lm = ledMats[li % ledMats.length];
        var l1 = new THREE.Mesh(ledGeo, lm); l1.position.set(lx, ly, -1.95);
        var l2 = new THREE.Mesh(ledGeo, lm); l2.position.set(lx, ly,  1.95);
        fwRotor.add(l1, l2);
      }

      var legFwGeo = new THREE.CylinderGeometry(0.45, 0.65, fwR + 6, 6);
      var legFwL = new THREE.Mesh(legFwGeo, darkSteelMat); legFwL.position.set(-7.5, (fwR + 4) * 0.5, 0); legFwL.rotation.z = -0.26;
      var legFwR = new THREE.Mesh(legFwGeo, darkSteelMat); legFwR.position.set( 7.5, (fwR + 4) * 0.5, 0); legFwR.rotation.z =  0.26;
      fwGrp.add(legFwL, legFwR, fwRotor);

      // Góndolas coloridas con ventanas iluminadas y techo
      var cabTex = getSignTexture("ferris_cab_tex", 128, 128, function (ctx, w, h) {
        ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#1e293b"; ctx.fillRect(0, 0, w, 18); // techo
        ctx.fillStyle = "#fef08a"; ctx.fillRect(14, 28, w - 28, 42); // ventana iluminada
        ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 4; ctx.strokeRect(14, 28, w - 28, 42);
        ctx.beginPath(); ctx.moveTo(w * 0.5, 28); ctx.lineTo(w * 0.5, 70); ctx.stroke();
      });
      var cabGeo = new THREE.BoxGeometry(2.3, 2.3, 2.5);
      var cabPalette = [0xef4444, 0x3b82f6, 0xfacc15, 0x14b8a6, 0xf97316, 0xe2e8f0];
      var cabMat = new THREE.MeshBasicMaterial({ map: cabTex, color: 0xf8fafc });
      animState.ferrisCabMat = cabMat;
      var fwCabins = [];
      for (var fwc = 0; fwc < 14; fwc++) {
        var ang = (fwc / 14) * Math.PI * 2;
        var cMatI = new THREE.MeshBasicMaterial({ map: cabTex, color: cabPalette[fwc % cabPalette.length] });
        var cab = new THREE.Mesh(cabGeo, cMatI);
        cab.position.set(Math.cos(ang) * fwR, Math.sin(ang) * fwR, 0);
        fwRotor.add(cab);
        fwCabins.push(cab);
      }
      addWarmGlow(fwx, fwy + fwR + 4, fwz, 34, 34);
      registerTowerLightSlot(fwx, fwy + 8.0, fwz, false, { color: 0xffe0a3, intensity: 1.0, dist: 48, decay: 2.0, noMerge: true });
      animState.ferris.push({ rotor: fwRotor, cabins: fwCabins });
      group.add(fwGrp);
      ferrisCrowdCenter = fwPlace.ok ? { x: fwx, y: fwy, z: fwz } : null;
      if (colWorld && fwPlace.ok) colWorld.addCircle(fwx, fwz, 10.5, "wall");
      reserveClear(fwx, fwz, 26, 36);
    }

    // 10F. CHALET BELGA HISTÓRICO DE L'EAU ROUGE (fachada blanca, techo oscuro a dos aguas)
    if (cfg.chalet) {
      var ch = cfg.chalet;
      var chNd = sampleNodeAtU(pts, ch.u);
      var chS = ch.side >= 0 ? 1 : -1;
      // v5.121 — Huella del chalet (~18 x 12 m) desde el borde real y validada contra toda la pista.
      var chPlace = resolveTrackside("Chalet", ch.u, chS, (ch.offset || 28) - 6.0, 2.6, 9.0, 12.0, {});
      var chLatC = chPlace.lat + 6.0;
      var chx = chNd.pos.x + chNd.right.x * chS * chLatC;
      var chz = chNd.pos.z + chNd.right.z * chS * chLatC;
      var chy = isFinite(getGroundY(chx, chz)) ? getGroundY(chx, chz) : chNd.pos.y;
      var chGrp = new THREE.Group();
      chGrp.visible = chPlace.ok;
      chGrp.position.set(chx, chy, chz);
      chGrp.lookAt(chNd.pos.x, chy, chNd.pos.z);
      var chaletTex = getSignTexture("chalet_belga_v2", 512, 256, function (ctx, w, h) {
        ctx.fillStyle = "#6e6252"; ctx.fillRect(0, 0, w, h);
        // Zócalo de piedra oscura
        ctx.fillStyle = "#2f333a"; ctx.fillRect(0, h - 50, w, 50);
        // Entramado de madera oscura
        ctx.fillStyle = "#2a1c12";
        ctx.fillRect(0, 0, w, 14); ctx.fillRect(0, 118, w, 14);
        for (var vx = 0; vx <= w; vx += 128) ctx.fillRect(vx - 7, 0, 14, h - 50);
        // Ventanas iluminadas cálidas ámbar (sin quemar la pared)
        var winXs = [36, 164, 292, 420];
        for (var wi = 0; wi < winXs.length; wi++) {
          var wx = winXs[wi];
          ctx.fillStyle = "#1c120b"; ctx.fillRect(wx - 4, 34, 60, 56);
          ctx.fillStyle = "#f59e0b"; ctx.fillRect(wx, 38, 52, 48);
          ctx.fillStyle = "#fef08a"; ctx.fillRect(wx + 8, 46, 36, 32);
          ctx.fillStyle = "#1c120b"; ctx.fillRect(wx + 24, 38, 4, 48); ctx.fillRect(wx, 60, 52, 4);
          if (wi === 1) {
            ctx.fillStyle = "#332012"; ctx.fillRect(wx + 4, 146, 48, 60);
            ctx.fillStyle = "#fbbf24"; ctx.fillRect(wx + 16, 158, 24, 18);
          } else {
            ctx.fillStyle = "#1c120b"; ctx.fillRect(wx - 4, 148, 60, 46);
            ctx.fillStyle = "#d97706"; ctx.fillRect(wx, 152, 52, 38);
            ctx.fillStyle = "#1c120b"; ctx.fillRect(wx + 24, 152, 4, 38);
          }
        }
      });
      var chBase = new THREE.Mesh(new THREE.BoxGeometry(14.4, 12, 10.4), concreteMat); chBase.position.y = -5.2;
      var chBody = new THREE.Mesh(
        new THREE.BoxGeometry(14, 6.2, 10),
        new THREE.MeshStandardMaterial({ map: chaletTex, emissive: 0x241908, emissiveIntensity: 0.25, roughness: 0.88 })
      );
      chBody.position.y = 3.1;
      var chRoof = new THREE.Mesh(new THREE.ConeGeometry(9.8, 4.6, 4), new THREE.MeshStandardMaterial({ color: 0x1e242e, roughness: 0.85 }));
      chRoof.position.y = 8.5; chRoof.rotation.y = Math.PI * 0.25; chRoof.scale.set(1.22, 1, 0.86);
      var chDeck = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.4, 3.2), new THREE.MeshStandardMaterial({ color: 0x5c3e26, roughness: 0.9 }));
      chDeck.position.set(0, 0.25, 6.2);
      chGrp.add(chBase, chBody, chRoof, chDeck);
      addWarmGlow(chx, chy + 3.8, chz, 14, 10);
      registerTowerLightSlot(chx, chy + 4.5, chz, false, { color: 0xffd48f, intensity: 0.72, dist: 28, decay: 2.0, noMerge: true });
      group.add(chGrp);
      if (chPlace.ok) addBoxCol(chx, chz, 7.0, 5.0, chGrp.rotation.y, "wall");
      reserveClear(chx, chz, 16, 24);
    }

    // 10G. PANELES LED DE COMISARIOS (DIGI-FLAGS FIA) + MÁSTILES DE CÁMARAS CCTV
    var ledMats = [], cctvMats = [];
    var digiGlowMat = new THREE.SpriteMaterial({
      map: glowTex, color: 0x22c55e, transparent: true, opacity: 0.0,
      blending: THREE.AdditiveBlending, depthWrite: false, fog: false
    });
    animState.digiGlowMat = digiGlowMat;
    for (var li = 0; li < 20; li++) {
      var lU = (li + 0.25) / 20;
      var lNdC = sampleNodeAtU(pts, lU);
      var lSC = (li % 2 === 0) ? -1 : 1;
      var lOffC = (lNdC.halfWidth || roadHW) + getBarrierOffAt(lU, lSC) + 0.55;
      var lpx = lNdC.pos.x + lNdC.right.x * lSC * lOffC;
      var lpz = lNdC.pos.z + lNdC.right.z * lSC * lOffC;
      if (isInPitExclusion(lpx, lpz, lSC, 146.0)) continue;
      if (isClearOfRoad && !isClearOfRoad(lpx, lpz, roadHW + 3.2)) continue;
      var lpy = Math.min(lNdC.pos.y, safeGroundY(lpx, lpz, lNdC.pos.y));
      dummy.position.set(lpx, lpy + 3.1, lpz); dummy.rotation.set(0, Math.atan2(lNdC.tan.x, lNdC.tan.z), 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
      ledMats.push(dummy.matrix.clone());
      digiPts.push({ x: lpx, y: lpy + 3.1, z: lpz, s: 2.3 });
      // Cilindro de 7.4m centrado en lpy + 3.0 -> base en lpy - 0.7m (nunca flota!)
      dummy.position.set(lpx, lpy + 3.0, lpz); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
      cctvMats.push(dummy.matrix.clone());
      if (colWorld) colWorld.addCircle(lpx, lpz, 0.22, "post");
    }
    animState.ledMat = new THREE.MeshBasicMaterial({ map: getDigiFlagTex(), color: 0x22c55e, fog: false });
    addInst(new THREE.BoxGeometry(0.95, 0.95, 0.22), animState.ledMat, ledMats, false);
    addInst(new THREE.CylinderGeometry(0.08, 0.14, 7.4, 5), darkSteelMat, cctvMats, false);

    // 10H. PANTALLAS GIGANTES DE TV EN PISTA (en el lado OPUESTO a las tribunas para no taparlas!)
    var tvUs = [0.02, 0.16, 0.34, 0.56, 0.93];
    var tvLabel = (stageDef.code || "STAGEMETRY").replace(" // ", " ");
    var tvMat = new THREE.MeshBasicMaterial({ map: getGiantTvTex(tvLabel), color: 0xe6eaf0, fog: false });
    for (var tvi = 0; tvi < tvUs.length; tvi++) {
      var tvU = tvUs[tvi];
      var tvNd = sampleNodeAtU(pts, tvU);
      var tvS = (tvi % 2 === 0) ? 1 : -1;
      for (var stc = 0; stc < stands.length; stc++) {
        var duSt = Math.abs(stands[stc].u - tvU);
        if (Math.min(duSt, 1 - duSt) < 0.045) {
          tvS = (stands[stc].side >= 0 ? -1 : 1);
          break;
        }
      }
      var tvLat = (tvNd.halfWidth || roadHW) + getBarrierOffAt(tvU, tvS) + 4.5;
      var tvx = tvNd.pos.x + tvNd.right.x * tvS * tvLat;
      var tvz = tvNd.pos.z + tvNd.right.z * tvS * tvLat;
      if (isClearOfRoad && !isClearOfRoad(tvx, tvz, roadHW + 13.0)) continue;
      var tvy = isFinite(getGroundY(tvx, tvz)) ? Math.max(tvNd.pos.y, getGroundY(tvx, tvz)) : tvNd.pos.y;
      var tvGrp = new THREE.Group();
      tvGrp.position.set(tvx, tvy, tvz);
      tvGrp.lookAt(tvNd.pos.x, tvy, tvNd.pos.z);
      var tvPole = new THREE.Mesh(new THREE.BoxGeometry(1.1, 10.0, 1.1), darkSteelMat); tvPole.position.y = 3.5;
      var tvFrame = new THREE.Mesh(new THREE.BoxGeometry(10.6, 5.8, 0.7), darkSteelMat); tvFrame.position.y = 9.2;
      var tvScr = new THREE.Mesh(new THREE.PlaneGeometry(9.8, 5.0), tvMat); tvScr.position.set(0, 9.2, 0.38);
      tvGrp.add(tvPole, tvFrame, tvScr);
      group.add(tvGrp);
      if (colWorld) colWorld.addCircle(tvx, tvz, 0.78, "post");
      reserveClear(tvx, tvz, 7.0, 12.0);
    }

    // 10I. TORRES DE CÁMARA TV / TRANSMISIÓN
    var camUs = [0.08, 0.21, 0.45, 0.72, 0.88];
    for (var cti = 0; cti < camUs.length; cti++) {
      var ctNd = sampleNodeAtU(pts, camUs[cti]);
      var ctS = (cti % 2 === 0) ? -1 : 1;
      var ctx2 = ctNd.pos.x + ctNd.right.x * ctS * ((ctNd.halfWidth || roadHW) + 14.5);
      var ctz2 = ctNd.pos.z + ctNd.right.z * ctS * ((ctNd.halfWidth || roadHW) + 14.5);
      if (isClearOfRoad && !isClearOfRoad(ctx2, ctz2, roadHW + 11.0)) continue;
      var cty2 = isFinite(getGroundY(ctx2, ctz2)) ? getGroundY(ctx2, ctz2) : ctNd.pos.y;
      var ctGrp = new THREE.Group();
      ctGrp.position.set(ctx2, cty2, ctz2);
      ctGrp.lookAt(ctNd.pos.x, cty2, ctNd.pos.z);
      var ctMast = new THREE.Mesh(new THREE.BoxGeometry(1.4, 12.0, 1.4), darkSteelMat); ctMast.position.y = 6.0;
      var ctPlat = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.35, 2.8), concreteMat); ctPlat.position.y = 12.1;
      var ctRail = new THREE.Mesh(new THREE.BoxGeometry(2.9, 1.0, 0.12), roofMat); ctRail.position.set(0, 12.7, 1.38);
      var ctCam = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.42, 0.95), darkSteelMat); ctCam.position.set(0, 13.4, 0.9);
      ctGrp.add(ctMast, ctPlat, ctRail, ctCam);
      group.add(ctGrp);
      if (colWorld) colWorld.addCircle(ctx2, ctz2, 0.90, "post");
    }

    // 10J. VEHÍCULOS DE SERVICIO Y RESCATE DETALLADOS (con ruedas, parabrisas, capó y balizas!)
    var redMatC = new THREE.MeshLambertMaterial({ color: 0xd41c24 });
    var blueMatC = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    var wheelGeoV = new THREE.CylinderGeometry(0.42, 0.42, 0.32, 10); wheelGeoV.rotateZ(Math.PI * 0.5);
    var wheelMatV = new THREE.MeshLambertMaterial({ color: 0x111318 });
    var glassMatV = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    var ambUs = [0.05, 0.31, 0.63, 0.91];
    for (var ai = 0; ai < ambUs.length; ai++) {
      var aU = ambUs[ai];
      var aNd = sampleNodeAtU(pts, aU);
      var aS = (ai % 2 === 0) ? 1 : -1;
      var aOff = getBarrierOffAt(aU, aS) + 4.8;
      var ax = aNd.pos.x + aNd.right.x * aS * ((aNd.halfWidth || roadHW) + aOff);
      var az = aNd.pos.z + aNd.right.z * aS * ((aNd.halfWidth || roadHW) + aOff);
      if (isClearOfRoad && !isClearOfRoad(ax, az, roadHW + 10.5)) continue;
      var ay = isFinite(getGroundY(ax, az)) ? Math.max(aNd.pos.y - 0.1, getGroundY(ax, az)) : aNd.pos.y;
      var aGrp = new THREE.Group();
      aGrp.position.set(ax, ay, az);
      aGrp.lookAt(aNd.pos.x, ay, aNd.pos.z);
      var isMed = (ai % 2 === 0);
      var wPos = [[-1.08, 0.42, 1.55], [1.08, 0.42, 1.55], [-1.08, 0.42, -1.55], [1.08, 0.42, -1.55]];
      for (var wi = 0; wi < 4; wi++) {
        var wm = new THREE.Mesh(wheelGeoV, wheelMatV); wm.position.set(wPos[wi][0], wPos[wi][1], wPos[wi][2]);
        aGrp.add(wm);
      }
      var chassisM = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.65, 5.2), isMed ? roofMat : new THREE.MeshLambertMaterial({ color: 0xd97706 }));
      chassisM.position.y = 0.78;
      var cabM = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.95, 1.85), isMed ? roofMat : new THREE.MeshLambertMaterial({ color: 0xf59e0b }));
      cabM.position.set(0, 1.52, 1.35);
      var wsM = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.58, 0.12), glassMatV); wsM.position.set(0, 1.58, 2.26);
      var bMat = new THREE.MeshBasicMaterial({ color: isMed ? 0x38bdf8 : 0xfacc15 });
      animState.beacons.push({ mat: bMat, isMed: isMed, phase: ai * 1.9 });
      var lbar = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.18, 0.28), bMat);
      lbar.position.set(0, 2.08, 1.55);
      aGrp.add(chassisM, cabM, wsM, lbar);
      if (isMed) {
        var boxM = new THREE.Mesh(new THREE.BoxGeometry(2.22, 1.25, 3.05), roofMat); boxM.position.set(0, 1.68, -0.95);
        var stripeM = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.18, 3.08), redMatC); stripeM.position.set(0, 1.35, -0.95);
        var cr1 = new THREE.Mesh(new THREE.BoxGeometry(2.28, 0.24, 0.85), redMatC); cr1.position.set(0, 1.80, -0.95);
        var cr2 = new THREE.Mesh(new THREE.BoxGeometry(2.28, 0.85, 0.24), redMatC); cr2.position.set(0, 1.80, -0.95);
        aGrp.add(boxM, stripeM, cr1, cr2);
      } else {
        var bedM = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.22, 3.15), darkSteelMat); bedM.position.set(0, 1.15, -0.95);
        var boomM = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 2.6), new THREE.MeshLambertMaterial({ color: 0xfacc15 }));
        boomM.position.set(0, 1.65, -1.1); boomM.rotation.x = 0.28;
        aGrp.add(bedM, boomM);
      }
      group.add(aGrp);
      addBoxCol(ax, az, 1.15, 2.65, Math.atan2(aNd.pos.x - ax, aNd.pos.z - az), "wall");
      reserveClear(ax, az, 6.0, 10.0);
    }

    // 10K. CARPAS DE HOSPITALITY EN PADDOCK Y BANDERAS DE RECTA
    var tentColors = [0xf4f6f8, 0xd41c24, 0x1d4ed8, 0xfacc15];
    for (var tiT = -2; tiT <= 2; tiT++) {
      var ttx = padX + sNd.tan.x * (tiT * 26.0) - sNd.right.x * pSide * 9.0;
      var ttz = padZ + sNd.tan.z * (tiT * 26.0) - sNd.right.z * pSide * 9.0;
      var tGrp2 = new THREE.Group();
      tGrp2.position.set(ttx, sNd.pos.y, ttz);
      tGrp2.rotation.y = pYaw;
      var tTop = new THREE.Mesh(new THREE.ConeGeometry(4.8, 2.2, 4), new THREE.MeshLambertMaterial({ color: tentColors[(tiT + 2) % tentColors.length] }));
      tTop.position.y = 4.1; tTop.rotation.y = Math.PI * 0.25;
      var tWall = new THREE.Mesh(new THREE.BoxGeometry(6.4, 3.0, 6.4), roofMat); tWall.position.y = 1.5;
      tGrp2.add(tTop, tWall);
      group.add(tGrp2);
      addBoxCol(ttx, ttz, 3.25, 3.25, pYaw, "wall");
    }
    var flagPoleMats = [];
    var flagClothGeo = new THREE.BoxGeometry(0.05, 1.3, 2.2);
    flagClothGeo.translate(0, 0, 1.1);
    var flagPalette = [0xd41c24, 0xfacc15, 0x1d4ed8, 0xf4f6f8, 0x16a34a];
    for (var fli = -6; fli <= 6; fli++) {
      var fNdF = sampleNodeAtU(pts, (fli * 18) / Math.max(400, totLenApprox));
      var flx = fNdF.pos.x + fNdF.right.x * pSide * ((fNdF.halfWidth || roadHW) + 21.0);
      var flz = fNdF.pos.z + fNdF.right.z * pSide * ((fNdF.halfWidth || roadHW) + 21.0);
      var fly = Math.min(fNdF.pos.y, safeGroundY(flx, flz, fNdF.pos.y));
      dummy.position.set(flx, fly + 4.0, flz); dummy.rotation.set(0, pYaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
      flagPoleMats.push(dummy.matrix.clone());
      var fpiv = new THREE.Group();
      fpiv.position.set(flx, fly + 8.6, flz);
      var fMesh = new THREE.Mesh(flagClothGeo, new THREE.MeshLambertMaterial({ color: flagPalette[(fli + 6) % flagPalette.length] }));
      fpiv.add(fMesh);
      group.add(fpiv);
      animState.flags.push({ pivot: fpiv, baseYaw: pYaw + 0.45, phase: fli * 0.85 });
      if (colWorld) colWorld.addCircle(flx, flz, 0.16, "post");
    }
    addInst(new THREE.CylinderGeometry(0.06, 0.08, 11.0, 5), darkSteelMat, flagPoleMats, false);

    // 10L. PERSONAS ARTICULADAS EN EL CIRCUITO (omitido si _noPeople está activo)
    if (!(window.CMR && window.CMR._noPeople)) {
    var tColorHex = { orange: 0xf97316, green: 0x22c55e, red: 0xd41c24, blue: 0x2563eb, yellow: 0xfacc15, white: 0xe2e8f0 };
    var skinPalette = [0xf1c27d, 0xe0ac69, 0xc68642, 0xffdbac, 0x8d5524];
    var useCrowdRig = !!(window.CMR.CrowdRig && window.CMR.CrowdRig.createInstancedCrowd);
    var crowdList = [];
    var pHeadMats = [], pLegMats = [], pCamMats = [];
    var pTorsoBuckets = { orange: [], green: [], red: [], blue: [], yellow: [], white: [] };
    function pushPerson(px, py, pz, yawP, colorKey, hasCam) {
      var colHex = tColorHex[colorKey] || 0xe2e8f0;
      if (useCrowdRig) {
        var idxP = crowdList.length;
        crowdList.push({
          x: px, y: py, z: pz, yaw: yawP, bodyYaw: yawP,
          shirtCol: colHex,
          skinCol: skinPalette[idxP % skinPalette.length],
          hasHat: (colorKey === "orange" || colorKey === "yellow" || colorKey === "green" || (idxP % 3 === 0)),
          hatCol: (colorKey === "orange" || colorKey === "yellow" || colorKey === "green") ? colHex : undefined,
          actStyle: hasCam ? 3 : ((idxP * 5) % 5),
          scale: 0.96 + ((idxP * 13) % 7) * 0.015
        });
      } else {
        dummy.position.set(px, py + 0.45, pz); dummy.rotation.set(0, yawP, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        pLegMats.push(dummy.matrix.clone());
        dummy.position.set(px, py + 1.15, pz); dummy.updateMatrix();
        (pTorsoBuckets[colorKey] || pTorsoBuckets.white).push(dummy.matrix.clone());
        dummy.position.set(px, py + 1.66, pz); dummy.updateMatrix();
        pHeadMats.push(dummy.matrix.clone());
      }
      if (hasCam) {
        dummy.position.set(px + Math.sin(yawP) * 0.35, py + 1.48, pz + Math.cos(yawP) * 0.35);
        dummy.rotation.set(0, yawP, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        pCamMats.push(dummy.matrix.clone());
      }
    }
    // Comisarios en cada puesto (2 por puesto, alineados detrás de la barrera suavizada!)
    for (var mpI = 0; mpI < 16; mpI++) {
      var mpU = (mpI + 0.5) / 16;
      var mN = sampleNodeAtU(pts, mpU);
      var mS = (mpI % 2 === 0) ? 1 : -1;
      if (isInPitExclusion(mN.pos.x, mN.pos.z, mS, 146.0)) continue;
      var mLat = (mN.halfWidth || roadHW) + getBarrierOffAt(mpU, mS) + 2.2;
      var mYawP = Math.atan2(-mN.right.x * mS, -mN.right.z * mS);
      for (var mk = -1; mk <= 1; mk += 2) {
        var mxP = mN.pos.x + mN.right.x * mS * mLat + mN.tan.x * mk * 1.4;
        var mzP = mN.pos.z + mN.right.z * mS * mLat + mN.tan.z * mk * 1.4;
        if (isClearOfRoad && !isClearOfRoad(mxP, mzP, roadHW + 4.5)) continue;
        var myP = safeGroundY(mxP, mzP, mN.pos.y);
        pushPerson(mxP, myP, mzP, mYawP, mk > 0 ? "orange" : "yellow", false);
      }
    }
    // Fotógrafos acreditados a lo largo de todo el tramo sacando fotos (con flashes reales en flashPool!)
    for (var phI = 0; phI < nWrap; phI += (isMob ? 16 : 8)) {
      var phN = pts[phI];
      for (var phS = -1; phS <= 1; phS += 2) {
        if (((phI + (phS > 0 ? 1 : 0)) % 2) !== 0 && Math.abs(phN.curvature || 0) < 0.04) continue;
        var phOff = getBarrierOffAt(phI / nWrap, phS) + 1.45;
        var phx = phN.pos.x + phN.right.x * phS * ((phN.halfWidth || roadHW) + phOff);
        var phz = phN.pos.z + phN.right.z * phS * ((phN.halfWidth || roadHW) + phOff);
        if (isInPitExclusion(phx, phz, phS, 146.0)) continue;
        if (isClearOfRoad && !isClearOfRoad(phx, phz, roadHW + 4.5)) continue;
        if (isInsideStandBox(phx, phz, 0.8)) continue;
        var phy = safeGroundY(phx, phz, phN.pos.y);
        pushPerson(phx, phy, phz, Math.atan2(-phN.right.x * phS, -phN.right.z * phS), "green", true);
        flashPool.push([phx, phy + 1.55, phz]);
      }
    }
    // Público masivo de pie en zonas de césped (siempre DETRÁS de la barrera suavizada y fuera de boxes!)
    var gaCols = ["red", "blue", "yellow", "white", "orange", "green"];
    var gaStep = isMob ? 12 : 6;
    for (var gaI = 0; gaI < nWrap; gaI += gaStep) {
      var gaN = pts[gaI];
      var gaS = (gaI % (gaStep * 2) === 0) ? -1 : 1;
      var baseLatGa = (gaN.halfWidth || roadHW) + getBarrierOffAt(gaI / nWrap, gaS) + 3.8;
      var clusterCnt = isMob ? 2 : 5;
      var gaYaw = Math.atan2(-gaN.right.x * gaS, -gaN.right.z * gaS);
      for (var gc = 0; gc < clusterCnt; gc++) {
        var rGa = Math.abs(Math.sin(gaI * 19.3 + gc * 7.7));
        var gax = gaN.pos.x + gaN.right.x * gaS * (baseLatGa + rGa * 5.2) + gaN.tan.x * (gc - clusterCnt * 0.5) * 1.15;
        var gaz = gaN.pos.z + gaN.right.z * gaS * (baseLatGa + rGa * 5.2) + gaN.tan.z * (gc - clusterCnt * 0.5) * 1.15;
        if (isInPitExclusion(gax, gaz, gaS, 148.0)) continue;
        if (isClearOfRoad && !isClearOfRoad(gax, gaz, roadHW + 5.2)) continue;
        if (isInsideStandBox(gax, gaz, 0.8)) continue;
        var gay = safeGroundY(gax, gaz, gaN.pos.y);
        var gaCam = ((gc + gaI) % 3 === 0);
        pushPerson(gax, gay, gaz, gaYaw + (rGa - 0.5) * 0.45, gaCols[Math.floor(rGa * 100) % gaCols.length], gaCam);
        if (gaCam) flashPool.push([gax, gay + 1.52, gaz]);
      }
    }
    // Público reunido alrededor de la Vuelta al Mundo (Ferris Wheel)
    if (ferrisCrowdCenter) {
      var fwCnt = isMob ? 12 : 30;
      for (var fci = 0; fci < fwCnt; fci++) {
        var fa = (fci / fwCnt) * Math.PI * 2 + Math.sin(fci * 3.1) * 0.15;
        var fr = 12.5 + (fci % 4) * 2.2;
        var fcx = ferrisCrowdCenter.x + Math.cos(fa) * fr;
        var fcz = ferrisCrowdCenter.z + Math.sin(fa) * fr;
        var fcy = safeGroundY(fcx, fcz, ferrisCrowdCenter.y);
        pushPerson(fcx, fcy, fcz, Math.atan2(ferrisCrowdCenter.x - fcx, ferrisCrowdCenter.z - fcz), gaCols[fci % gaCols.length], (fci % 3 === 0));
      }
    }
    if (useCrowdRig && crowdList.length > 0) {
      var wInit = (stageDef.defaultWeather === "rain" || stageDef.defaultWeather === "snowfall");
      animState.crowdLayer = window.CMR.CrowdRig.createInstancedCrowd(crowdList, group, { includeUmbrellas: false, initStorm: wInit, fastMat: true });
      animState.getGroundY = getGroundY;
    } else {
      addInst(new THREE.BoxGeometry(0.42, 0.85, 0.28), new THREE.MeshLambertMaterial({ color: 0x1f242c }), pLegMats, false);
      addInst(new THREE.BoxGeometry(0.28, 0.30, 0.28), new THREE.MeshLambertMaterial({ color: 0xf1c27d }), pHeadMats, false);
      var tBoxGeo = new THREE.BoxGeometry(0.48, 0.72, 0.30);
      for (var ck in pTorsoBuckets) {
        addInst(tBoxGeo, new THREE.MeshLambertMaterial({ color: tColorHex[ck] }), pTorsoBuckets[ck], false);
      }
    }
    addInst(new THREE.BoxGeometry(0.16, 0.16, 0.52), darkSteelMat, pCamMats, false);
    } // fin if (!_noPeople) 10L

    // 10L2. LÍNEAS PINTADAS DE SECTOR (S1 / S2) EN EL ASFALTO
    var s1uL = (typeof stageDef.split1U === "number") ? stageDef.split1U : 0.33;
    var s2uL = (typeof stageDef.split2U === "number") ? stageDef.split2U : 0.66;
    var secUs = [[s1uL, "#facc15"], [s2uL, "#38bdf8"]];
    for (var suI = 0; suI < secUs.length; suI++) {
      var sNdL = sampleNodeAtU(pts, secUs[suI][0]);
      var sLine = new THREE.Mesh(
        new THREE.PlaneGeometry((sNdL.halfWidth || roadHW) * 1.94, 0.42),
        new THREE.MeshBasicMaterial({ color: secUs[suI][1], transparent: true, opacity: 0.72, polygonOffset: true, polygonOffsetFactor: -4 })
      );
      sLine.rotation.x = -Math.PI * 0.5;
      sLine.rotation.z = -Math.atan2(sNdL.tan.x, sNdL.tan.z);
      sLine.position.set(sNdL.pos.x, sNdL.pos.y + 0.05, sNdL.pos.z);
      group.add(sLine);
    }

    // 10M. MARCAS DE FRENADA (SKIDMARKS) ANTES DE LAS CURVAS FUERTES
    var skMarkers = cfg.brakeMarkers || [];
    if (skMarkers.length > 0) {
      var skTex = getSignTexture("circuit_skidmarks", 128, 256, function (ctx, w, h) {
        ctx.clearRect(0, 0, w, h);
        var g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0.0, "rgba(8,10,14,0.0)");
        g.addColorStop(0.25, "rgba(8,10,14,0.42)");
        g.addColorStop(0.75, "rgba(8,10,14,0.52)");
        g.addColorStop(1.0, "rgba(8,10,14,0.0)");
        ctx.fillStyle = g;
        ctx.fillRect(18, 0, 22, h);
        ctx.fillRect(w - 40, 0, 22, h);
      });
      var skMat = new THREE.MeshBasicMaterial({ map: skTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      var skPos = [], skUv = [], skIdx = [], skVc = 0;
      for (var ski = 0; ski < skMarkers.length; ski++) {
        var bmS = skMarkers[ski];
        var bSideS = bmS.side >= 0 ? 1 : -1;
        var skSegs = 14;
        var uEnd = bmS.u - (12 / Math.max(400, totLenApprox));
        var uStart = bmS.u - (125 / Math.max(400, totLenApprox));
        for (var ss = 0; ss <= skSegs; ss++) {
          var su = uStart + (uEnd - uStart) * (ss / skSegs);
          var sNdK = sampleNodeAtU(pts, su);
          var hwK = sNdK.halfWidth || roadHW;
          var latC = bSideS * (hwK - 2.3);
          var cx = sNdK.pos.x + sNdK.right.x * latC;
          var cz = sNdK.pos.z + sNdK.right.z * latC;
          var cy = sNdK.pos.y + 0.035;
          skPos.push(cx - sNdK.right.x * 1.15, cy, cz - sNdK.right.z * 1.15, cx + sNdK.right.x * 1.15, cy, cz + sNdK.right.z * 1.15);
          skUv.push(0, ss / skSegs, 1, ss / skSegs);
          if (ss > 0) skIdx.push(skVc - 2, skVc - 1, skVc, skVc - 1, skVc + 1, skVc);
          skVc += 2;
        }
      }
      var skGeo = new THREE.BufferGeometry();
      skGeo.setAttribute("position", new THREE.Float32BufferAttribute(skPos, 3));
      skGeo.setAttribute("uv", new THREE.Float32BufferAttribute(skUv, 2));
      skGeo.setIndex(skIdx);
      group.add(new THREE.Mesh(skGeo, skMat));
    }

    // 10N. ÓVALO PERALTADO HISTÓRICO EN DESUSO (hito visual tipo Monza!)
    if (cfg.bankedOval) {
      var bo = cfg.bankedOval;
      var boNd = sampleNodeAtU(pts, bo.u || 0.93);
      var boS = (bo.side !== undefined ? (bo.side >= 0 ? 1 : -1) : -1);
      var boGrp = new THREE.Group();
      var boLat = (boNd.halfWidth || roadHW) + (bo.offset || 52.0);
      var box0 = boNd.pos.x + boNd.right.x * boS * boLat;
      var boz0 = boNd.pos.z + boNd.right.z * boS * boLat;
      boGrp.position.set(box0, boNd.pos.y, boz0);
      boGrp.rotation.y = Math.atan2(boNd.tan.x, boNd.tan.z);

      var ovR = bo.radius || 145;
      var ovW = bo.width || 11.5;
      var ovBank = 0.56; // ~32° peralte histórico
      var ovSegs = 28;
      var ovPos = [], ovUv = [], ovIdx = [], ovVc = 0;
      var pilMats = [];
      for (var oi = 0; oi <= ovSegs; oi++) {
        var frac = oi / ovSegs;
        var ang = -Math.PI * 0.42 + frac * Math.PI * 0.84;
        var cx = boS * (-ovR + Math.cos(ang) * ovR);
        var cz = Math.sin(ang) * ovR;
        var nx = boS * Math.cos(ang), nz = Math.sin(ang);
        var yIn = 2.0 + Math.sin(frac * Math.PI) * 1.8;
        var yOut = yIn + Math.sin(ovBank) * ovW;
        var rOut = Math.cos(ovBank) * ovW;
        ovPos.push(cx, yIn, cz, cx + nx * rOut, yOut, cz + nz * rOut);
        ovUv.push(0, oi * 0.8, 1, oi * 0.8);
        if (oi > 0) ovIdx.push(ovVc - 2, ovVc - 1, ovVc, ovVc - 1, ovVc + 1, ovVc);
        ovVc += 2;
        if (oi % 3 === 0) {
          var pH = yOut + 4.0;
          dummy.position.set(cx + nx * (rOut * 0.78), pH * 0.5 - 4.0, cz + nz * (rOut * 0.78));
          dummy.rotation.set(0, -ang, 0); dummy.scale.set(1, pH, 1); dummy.updateMatrix();
          pilMats.push(dummy.matrix.clone());
        }
      }
      var ovGeo = new THREE.BufferGeometry();
      ovGeo.setAttribute("position", new THREE.Float32BufferAttribute(ovPos, 3));
      ovGeo.setAttribute("uv", new THREE.Float32BufferAttribute(ovUv, 2));
      ovGeo.setIndex(ovIdx); ovGeo.computeVertexNormals();
      var ovTex = getSignTexture("oval_concrete", 256, 256, function (ctx, w, h) {
        ctx.fillStyle = "#5b5e63"; ctx.fillRect(0, 0, w, h);
        for (var y = 0; y < h; y += 32) {
          ctx.fillStyle = "rgba(30,32,36,0.35)"; ctx.fillRect(0, y, w, 3);
        }
        ctx.fillStyle = "rgba(220,224,230,0.45)";
        ctx.fillRect(10, 0, 6, h); ctx.fillRect(w - 16, 0, 6, h);
      });
      ovTex.wrapS = THREE.ClampToEdgeWrapping; ovTex.wrapT = THREE.RepeatWrapping;
      boGrp.add(new THREE.Mesh(ovGeo, new THREE.MeshStandardMaterial({ map: ovTex, roughness: 0.92, side: THREE.DoubleSide })));
      var pilGeo = new THREE.BoxGeometry(1.1, 1.0, 1.4);
      var pilInst = new THREE.InstancedMesh(pilGeo, concreteMat, pilMats.length);
      for (var pi = 0; pi < pilMats.length; pi++) pilInst.setMatrixAt(pi, pilMats[pi]);
      pilInst.instanceMatrix.needsUpdate = true;
      boGrp.add(pilInst);
      group.add(boGrp);
      reserveClear(box0, boz0, 35, 50);
    }

    // 11. BOSQUE PERIMETRAL DENSO DE AUTÓDROMO (variación orgánica por instancia: color, proporción, inclinación y 3-4 niveles!)
    if (true) {
      var isPark = (cfg.forestStyle === "park");
      var trunkMats = [], pineLowMats = [], pineMidMats = [], pineTopMats = [];
      var pineLowCols = [], pineMidCols = [], pineTopCols = [];
      var palLow = cfg.ardennesForest
        ? [0x0a1815, 0x0d1f1b, 0x0f1d16, 0x09151c, 0x122219]
        : [0x132719, 0x172f1e, 0x1a2d19, 0x11241c, 0x1b3320];
      var palMid = cfg.ardennesForest
        ? [0x0f231e, 0x132b24, 0x15281d, 0x0e1f28, 0x182e20]
        : [0x1b3723, 0x214128, 0x243e21, 0x183226, 0x26452b];
      var palTop = cfg.ardennesForest
        ? [0x152f28, 0x1a392f, 0x1d3425, 0x142934, 0x203b29]
        : [0x24462c, 0x2b5132, 0x2e4d29, 0x1f402f, 0x305535];
      function pushConiferTree(tx, ty, tz, scBase, r1, r2, r3, isForeground) {
        var scW = scBase * (0.80 + r2 * 0.42);
        var scH = scBase * (0.86 + r3 * 0.34);
        var yaw0 = r1 * 6.283;
        var tiltX = (r2 - 0.5) * 0.085;
        var tiltZ = (r3 - 0.5) * 0.085;
        var ciP = Math.floor(r2 * palLow.length) % palLow.length;
        dummy.rotation.order = "YXZ";
        dummy.position.set(tx, ty + 1.2 * scH, tz);
        dummy.rotation.set(tiltX, yaw0, tiltZ);
        dummy.scale.set(scW * 0.92, scH, scW * 0.92);
        dummy.updateMatrix();
        trunkMats.push(dummy.matrix.clone());
        // Capa inferior
        dummy.position.set(tx, ty + 5.4 * scH, tz);
        dummy.rotation.set(tiltX, yaw0 + 0.35, tiltZ);
        dummy.scale.set(scW * 1.18, scH * 0.98, scW * 1.18);
        dummy.updateMatrix();
        pineLowMats.push(dummy.matrix.clone());
        pineLowCols.push(palLow[ciP]);
        // Capa media
        var has4 = (isForeground && !isMob && r3 > 0.42);
        dummy.position.set(tx, ty + (has4 ? 8.1 : 8.9) * scH, tz);
        dummy.rotation.set(tiltX, yaw0 + 1.18, tiltZ);
        dummy.scale.set(scW * (has4 ? 0.96 : 0.88), scH * 0.90, scW * (has4 ? 0.96 : 0.88));
        dummy.updateMatrix();
        pineMidMats.push(dummy.matrix.clone());
        pineMidCols.push(palMid[ciP]);
        if (has4) {
          // 4to nivel intermedio en primera fila para romper la silueta repetitiva (0 draw calls extra!)
          dummy.position.set(tx, ty + 10.6 * scH, tz);
          dummy.rotation.set(tiltX, yaw0 + 2.05, tiltZ);
          dummy.scale.set(scW * 0.74, scH * 0.84, scW * 0.74);
          dummy.updateMatrix();
          pineMidMats.push(dummy.matrix.clone());
          pineMidCols.push(palMid[(ciP + 1) % palMid.length]);
        }
        // Capa superior
        dummy.position.set(tx, ty + (has4 ? 13.0 : 12.1) * scH, tz);
        dummy.rotation.set(tiltX, yaw0 + 2.75, tiltZ);
        dummy.scale.set(scW * (has4 ? 0.54 : 0.60), scH * 0.84, scW * (has4 ? 0.54 : 0.60));
        dummy.updateMatrix();
        pineTopMats.push(dummy.matrix.clone());
        pineTopCols.push(palTop[ciP]);
        dummy.rotation.order = "XYZ";
      }
      var fStep = isMob ? 4 : 2;
      var bands = isPark ? [[26, 46], [54, 96], [104, 155]]
        : (cfg.ardennesForest ? (isMob ? [[26, 48], [56, 98], [106, 156]] : [[24, 42], [44, 72], [76, 118], [122, 168]]) : [[28, 56], [64, 108]]);
      for (var fi = 0; fi < nWrap; fi += fStep) {
        var fn = pts[fi];
        for (var fs = -1; fs <= 1; fs += 2) {
          for (var biF = 0; biF < bands.length; biF++) {
            var s1 = Math.sin(fi * 12.9898 + fs * 78.233 + biF * 41.7) * 43758.5453;
            var s2 = Math.sin(fi * 39.3468 + fs * 11.135 + biF * 83.1) * 24634.6345;
            var s3 = Math.sin(fi * 73.156 + fs * 52.235 + biF * 19.9) * 19341.2137;
            var rnd = s1 - Math.floor(s1);
            var rnd2 = s2 - Math.floor(s2);
            var rnd3 = s3 - Math.floor(s3);
            var latF = (fn.halfWidth || roadHW) + bands[biF][0] + rnd * (bands[biF][1] - bands[biF][0]);
            var fx = fn.pos.x + fn.right.x * fs * latF;
            var fz = fn.pos.z + fn.right.z * fs * latF;
            if (isClearOfRoad && !isClearOfRoad(fx, fz, roadHW + 21.0)) continue;
            if (isInPitExclusion(fx, fz, fs, 158.0)) continue;
            if (isInsideClearZone(fx, fz, 4.5)) continue;
            if (Math.hypot(fx - padX, fz - padZ) < 62.0) continue;
            var fy = isFinite(getGroundY(fx, fz)) ? getGroundY(fx, fz) : fn.pos.y;
            var sc = (biF >= 2 ? 1.38 : (biF === 1 ? 1.16 : 0.90)) + (rnd * 0.68);
            if (cfg.ardennesForest) sc *= 1.18;
            if (colWorld && biF <= 1) colWorld.addCircle(fx, fz, 0.44 * sc, "tree");
            if (isPark) {
              dummy.position.set(fx, fy + 1.2 * sc, fz); dummy.rotation.set(0, rnd * 6.28, 0); dummy.scale.set(sc, sc, sc); dummy.updateMatrix();
              trunkMats.push(dummy.matrix.clone());
              dummy.position.set(fx, fy + 6.8 * sc, fz); dummy.scale.set(sc * 1.35, sc * 1.05, sc * 1.35); dummy.updateMatrix();
              if (rnd < 0.34) pineLowMats.push(dummy.matrix.clone());
              else if (rnd < 0.68) pineMidMats.push(dummy.matrix.clone());
              else pineTopMats.push(dummy.matrix.clone());
              dummy.position.set(fx + (rnd - 0.5) * 2.2 * sc, fy + 8.6 * sc, fz + (0.5 - rnd) * 2.0 * sc);
              dummy.scale.set(sc * 0.95, sc * 0.85, sc * 0.95); dummy.updateMatrix();
              if (rnd < 0.5) pineTopMats.push(dummy.matrix.clone());
              else pineMidMats.push(dummy.matrix.clone());
            } else {
              pushConiferTree(fx, fy, fz, sc, rnd, rnd2, rnd3, biF === 0);
            }
          }
        }
      }
      // Bosquecillo denso de respaldo al fondo de la recta, detrás de la tribuna izquierda y detrás de la Torre de Control
      if (!isPark && cfg.ardennesForest) {
        var bgCount = isMob ? 36 : 72;
        for (var bgI = 0; bgI < bgCount; bgI++) {
          var bgU = -0.015 + (bgI / bgCount) * 0.055;
          var bgNd = sampleNodeAtU(pts, bgU);
          var bgS = (bgI % 3 === 0) ? 1 : -1;
          var bs1 = Math.sin(bgI * 53.7 + 9.1) * 43758.5;
          var bs2 = Math.sin(bgI * 27.3 + 4.7) * 24634.6;
          var bs3 = Math.sin(bgI * 81.9 + 1.3) * 19341.2;
          var bgR = bs1 - Math.floor(bs1);
          var bgR2 = bs2 - Math.floor(bs2);
          var bgR3 = bs3 - Math.floor(bs3);
          var bgLat = (bgS < 0) ? (34 + bgR * 46) : (48 + bgR * 52);
          var bgx = bgNd.pos.x + bgNd.right.x * bgS * ((bgNd.halfWidth || roadHW) + bgLat);
          var bgz = bgNd.pos.z + bgNd.right.z * bgS * ((bgNd.halfWidth || roadHW) + bgLat);
          if (isClearOfRoad && !isClearOfRoad(bgx, bgz, roadHW + 24.0)) continue;
          if (isInsideClearZone(bgx, bgz, 3.5)) continue;
          var bgy = isFinite(getGroundY(bgx, bgz)) ? getGroundY(bgx, bgz) : bgNd.pos.y;
          var bsc = 1.35 + bgR * 0.85;
          pushConiferTree(bgx, bgy, bgz, bsc, bgR, bgR2, bgR3, bgLat < 46);
        }
      }
      addInst(new THREE.CylinderGeometry(0.28, 0.48, 7.6, 6), new THREE.MeshLambertMaterial({ color: isPark ? 0x4b3b2c : 0x3b2c1e }), trunkMats, false);
      if (isPark) {
        var crownGeo = new THREE.DodecahedronGeometry(3.2, 0);
        addInst(crownGeo, new THREE.MeshLambertMaterial({ color: 0x264e24 }), pineLowMats, false);
        addInst(crownGeo, new THREE.MeshLambertMaterial({ color: 0x34662c }), pineMidMats, false);
        addInst(crownGeo, new THREE.MeshLambertMaterial({ color: 0x477d34 }), pineTopMats, false);
      } else {
        addInst(new THREE.ConeGeometry(3.0, 6.2, 8), new THREE.MeshLambertMaterial({ color: 0xffffff }), pineLowMats, false, pineLowCols);
        addInst(new THREE.ConeGeometry(2.6, 5.8, 8), new THREE.MeshLambertMaterial({ color: 0xffffff }), pineMidMats, false, pineMidCols);
        addInst(new THREE.ConeGeometry(2.1, 5.4, 8), new THREE.MeshLambertMaterial({ color: 0xffffff }), pineTopMats, false, pineTopCols);
      }
      dummy.rotation.set(0, 0, 0);
    }

    // 12. FLASHES DE CÁMARAS EN TRIBUNAS (THREE.Points aditivo)
    if (flashPool.length > 0) {
      var fCount = isMob ? 24 : 56;
      var flGeo = new THREE.BufferGeometry();
      flGeo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(fCount * 3), 3));
      var flMat = new THREE.PointsMaterial({ map: glowTex, color: 0xffffff, size: 1.25, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, sizeAttenuation: true });
      var flPts = new THREE.Points(flGeo, flMat);
      flPts.frustumCulled = false;
      group.add(flPts);
      animState.flashes = { points: flPts, geo: flGeo, mat: flMat, pool: flashPool, count: fCount, timer: 0 };
    }

    // 13. FUEGOS ARTIFICIALES BICOLORES (dorado/ámbar + azul eléctrico/cian sobre el extremo de la tribuna izquierda)
    var numBursts = isMob ? 3 : 5;
    var perBurst = isMob ? 36 : 64;
    var totalFw = numBursts * perBurst;
    var fwGeo = new THREE.BufferGeometry();
    fwGeo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(totalFw * 3), 3));
    fwGeo.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(totalFw * 3), 3));
    var fwMat = new THREE.PointsMaterial({ map: glowTex, size: 1.95, vertexColors: true, transparent: true, opacity: 0.98, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, sizeAttenuation: true });
    var fwPts = new THREE.Points(fwGeo, fwMat);
    fwPts.visible = false;
    fwPts.frustumCulled = false;
    group.add(fwPts);
    var fwDirs = new Float32Array(perBurst * 3);
    for (var diF = 0; diF < perBurst; diF++) {
      var phi = Math.acos(1 - 2 * ((diF + 0.5) / perBurst));
      var theta = Math.PI * (1 + Math.sqrt(5)) * diF;
      // Dos capas esféricas (crisantemo/peonía con núcleo interno + corona externa)
      var isInner = (diF % 4 === 0);
      var spdR = isInner ? (0.48 + 0.18 * Math.abs(Math.sin(diF * 19.3))) : (0.82 + 0.18 * Math.abs(Math.sin(diF * 13.7)));
      fwDirs[diF * 3] = Math.sin(phi) * Math.cos(theta) * spdR;
      fwDirs[diF * 3 + 1] = Math.cos(phi) * spdR;
      fwDirs[diF * 3 + 2] = Math.sin(phi) * Math.sin(theta) * spdR;
    }
    // Posiciones [offsetDerecha, altura, offsetAdelante, esAzul] encima del extremo derecho de la tribuna izquierda
    var fwSlots = [
      [-44, 54, 112, false],
      [-32, 62, 126, false],
      [-56, 48, 98,  false],
      [-20, 42, 120, true],
      [-38, 44, 104, true],
      [-26, 52, 118, false]
    ];
    var fwBursts = [];
    var fwSmokeSprites = [];
    var fwTmpC = new THREE.Color();
    var fwTipC = new THREE.Color();
    var goldPal = [0xffd166, 0xf59e0b, 0xfde68a, 0xfbbf24];
    var bluePal = [0x38bdf8, 0x2563eb, 0x60a5fa, 0x22d3ee];
    var initAges = [0.42, 0.85, 1.18, 0.58, 0.96, 1.32];
    for (var biW = 0; biW < numBursts; biW++) {
      var sl = fwSlots[biW % fwSlots.length];
      var isBlue = !!sl[3];
      var baseX = sNdRef.pos.x + sNdRef.right.x * sl[0] + sNdRef.tan.x * sl[2];
      var baseY = sNdRef.pos.y + sl[1];
      var baseZ = sNdRef.pos.z + sNdRef.right.z * sl[0] + sNdRef.tan.z * sl[2];
      fwTmpC.setHex(isBlue ? bluePal[biW % bluePal.length] : goldPal[biW % goldPal.length]);
      fwTipC.setHex(isBlue ? 0xe0f2fe : 0xfffbeb);
      fwBursts.push({
        baseX: baseX, baseY: baseY, baseZ: baseZ,
        ox: baseX, oy: baseY, oz: baseZ,
        isBlue: isBlue,
        age: initAges[biW % initAges.length],
        life: 2.1 + (biW % 3) * 0.32,
        radius: isBlue ? 18.5 : 23.5,
        cr: fwTmpC.r, cg: fwTmpC.g, cb: fwTmpC.b,
        tr: fwTipC.r, tg: fwTipC.g, tb: fwTipC.b
      });
      var smMat = new THREE.SpriteMaterial({
        map: glowTex, color: fwTmpC.clone(), transparent: true, opacity: 0.0,
        blending: THREE.AdditiveBlending, depthWrite: false, fog: false
      });
      var smSpr = new THREE.Sprite(smMat);
      smSpr.visible = false;
      smSpr.frustumCulled = false;
      group.add(smSpr);
      fwSmokeSprites.push(smSpr);
    }
    var fwTrailGeo = new THREE.BufferGeometry();
    fwTrailGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(totalFw * 6), 3));
    fwTrailGeo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(totalFw * 6), 3));
    var fwTrailMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    var fwTrails = new THREE.LineSegments(fwTrailGeo, fwTrailMat);
    fwTrails.visible = false; fwTrails.frustumCulled = false;
    group.add(fwTrails);
    animState.fireworks = {
      points: fwPts, geo: fwGeo, trails: fwTrails, trailGeo: fwTrailGeo,
      smokeSprites: fwSmokeSprites, bursts: fwBursts, perBurst: perBurst,
      dirs: fwDirs, goldPal: goldPal, bluePal: bluePal, tmpColor: new THREE.Color(), tipColor: new THREE.Color(),
      center: [sNdRef.pos.x, sNdRef.pos.z]
    };
    var hPtsObj = buildDistanceGlowPoints(haloPts, glowTex, 0xffecc8, 85.0, 280.0, 1.0, 2.8);
    if (hPtsObj) { animState.lampHaloPoints = hPtsObj.points; animState.lampHaloMat = hPtsObj.mat; group.add(hPtsObj.points); }
    var wPtsObj = buildDistanceGlowPoints(warmPts, warmGlowTex, 0xffc978, 60.0, 300.0, 0.72, 1.85);
    if (wPtsObj) { animState.warmGlowPoints = wPtsObj.points; animState.warmGlowMat = wPtsObj.mat; group.add(wPtsObj.points); }
    var dPtsObj = buildDistanceGlowPoints(digiPts, glowTex, 0x22c55e, 0.0, 100.0, 1.0, 0.0);
    if (dPtsObj) { animState.digiGlowPoints = dPtsObj.points; animState.digiGlowMat = dPtsObj.mat; group.add(dPtsObj.points); }
  }

  window.CMR.CircuitDetailsHD = {
    getPlacementLog: function () { return lastPlacementLog.slice(); },
    build: build,
    update: update,
    syncLightsForCamera: syncLightsForCamera,
    clear: clear,
    dispose: clear
  };
})();
