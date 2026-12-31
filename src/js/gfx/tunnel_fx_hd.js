/* ==========================================================
   CMR 04 PRO v2 — Túneles HD (Estructura, Ventiladores, EXIT,
   Reflejos de Faros en Paredes & Polvo en Suspensión)
   100% modular y optimizado (InstancedMesh + 1 Points draw call):
   - Bandejas de cables y tuberías industriales a lo largo del techo.
   - Ventiladores industriales (jet fans) con aspas giratorias en vivo.
   - Carteles verdes luminosos de salida de emergencia ("EXIT 80M")
     indicando la distancia real hacia la boca más cercana.
   - 2 luces puntuales de rebote especular en las paredes laterales
     cuando el auto atraviesa el túnel con sus faros.
   - Polvo en suspensión iluminado bajo las luminarias que se remueve
     con la turbulencia del rebufo al pasar el auto.
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var texCache = {};

  function getExitSignTexture(distMeters, arrowChar) {
    var dRound = Math.max(10, Math.round(distMeters / 10) * 10);
    var key = "exit_" + dRound + "_" + arrowChar;
    if (texCache[key]) return texCache[key];

    var c = document.createElement("canvas");
    c.width = 256; c.height = 96;
    var ctx = c.getContext("2d");

    ctx.fillStyle = "#064e2b";
    ctx.fillRect(0, 0, 256, 96);
    ctx.strokeStyle = "#4ade80";
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, 248, 88);

    // Ícono minimalista de persona corriendo hacia salida
    ctx.fillStyle = "#ecfdf5";
    ctx.fillRect(18, 20, 38, 56);
    ctx.fillStyle = "#064e2b";
    ctx.beginPath(); ctx.arc(37, 33, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(32, 41, 10, 18);
    ctx.fillRect(28, 59, 7, 14);
    ctx.fillRect(40, 56, 7, 14);

    // Texto EXIT + distancia real + flecha
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 32px Arial, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("EXIT " + arrowChar, 68, 36);

    ctx.fillStyle = "#86efac";
    ctx.font = "900 22px Consolas, monospace";
    ctx.fillText(dRound + " m", 70, 68);

    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    texCache[key] = tex;
    return tex;
  }


  // Crea un ventilador industrial (Jet Fan) con carcasa metálica + aspas giratorias
  function createJetFanGroup(shared) {
    var root = new THREE.Group();

    // Soportes superiores anclados a la bóveda
    var mountL = new THREE.Mesh(shared.mountGeo, shared.darkMetalMat);
    mountL.position.set( 0.42, 0.48, 0);
    var mountR = new THREE.Mesh(shared.mountGeo, shared.darkMetalMat);
    mountR.position.set(-0.42, 0.48, 0);

    // Carcasa cilíndrica hueca (abierta en extremos) + aros de refuerzo
    var shell = new THREE.Mesh(shared.fanShellGeo, shared.fanMetalMat);
    var ringF = new THREE.Mesh(shared.fanRingGeo, shared.yellowWarnMat); ringF.position.z =  0.96;
    var ringB = new THREE.Mesh(shared.fanRingGeo, shared.yellowWarnMat); ringB.position.z = -0.96;

    // Rotor con 6 aspas inclinadas (se anima en update!)
    var rotor = new THREE.Group();
    var hub = new THREE.Mesh(shared.hubGeo, shared.darkMetalMat);
    rotor.add(hub);
    for (var b = 0; b < 6; b++) {
      var blade = new THREE.Mesh(shared.bladeGeo, shared.bladeMat);
      var ang = (b / 6) * Math.PI * 2;
      blade.position.set(Math.cos(ang) * 0.24, Math.sin(ang) * 0.24, 0);
      blade.rotation.z = ang + Math.PI / 2;
      blade.rotation.x = 0.35;
      rotor.add(blade);
    }

    root.add(mountL, mountR, shell, ringF, ringB, rotor);
    return { root: root, rotor: rotor };
  }

  function buildTunnelDetails(group, pts, samplesCount, tunnels, tunnelHW, tunnelH) {
    if (!tunnels || !tunnels.length) return null;

    var shared = {
      mountGeo:     new THREE.BoxGeometry(0.10, 0.48, 0.72),
      fanShellGeo:  new THREE.CylinderGeometry(0.56, 0.56, 1.95, 14, 1, true),
      fanRingGeo:   new THREE.TorusGeometry(0.56, 0.045, 6, 16),
      hubGeo:       new THREE.CylinderGeometry(0.14, 0.14, 0.52, 8),
      bladeGeo:     new THREE.BoxGeometry(0.10, 0.38, 0.03),
      darkMetalMat: new THREE.MeshStandardMaterial({ color: 0x16191f, roughness: 0.72, metalness: 0.58 }),
      fanMetalMat:  new THREE.MeshStandardMaterial({ color: 0x262b33, roughness: 0.66, metalness: 0.55, side: THREE.DoubleSide }),
      bladeMat:     new THREE.MeshStandardMaterial({ color: 0x5a6270, roughness: 0.50, metalness: 0.68 }),
      yellowWarnMat:new THREE.MeshStandardMaterial({ color: 0x3b424d, roughness: 0.68, metalness: 0.50 }),
      pipeMat:      new THREE.MeshStandardMaterial({ color: 0x2c323b, roughness: 0.72, metalness: 0.48 }),
      trayMat:      new THREE.MeshStandardMaterial({ color: 0x1b1f26, roughness: 0.78, metalness: 0.42 })
    };
    shared.fanShellGeo.rotateX(Math.PI / 2);
    shared.hubGeo.rotateX(Math.PI / 2);

    var pipeMatrices = [];
    var trayMatrices = [];
    var fanActors = [];
    var dummy = new THREE.Object3D();


    for (var ti = 0; ti < tunnels.length; ti++) {
      var tun = tunnels[ti];
      // Solo instalar ventiladores industriales, bandejas y carteles EXIT en túneles revestidos cerrados!
      if (tun.style === "raw_rock" || tun.style === "avalanche_gallery") continue;
      var iStart = Math.max(2, Math.floor(tun.uStart * samplesCount));
      var iEnd   = Math.min(samplesCount - 2, Math.ceil(tun.uEnd * samplesCount));
      var segLenApprox = 4.2;
      var tunLenM = (pts[iEnd] && pts[iStart]) ? Math.abs(pts[iEnd].dist - pts[iStart].dist) : ((iEnd - iStart) * segLenApprox);
      // Solo algunos túneles revestidos largos (>= 185m) llevan ventiladores (o si el tramo define `hasFans` explícito)
      var wantFans = (tun.hasFans !== undefined) ? !!tun.hasFans : (tunLenM >= 185 && ((Math.round((tun.uStart || 0) * 100) + ti) % 2 === 0));

      for (var i = iStart; i < iEnd; i++) {
        var a = pts[i], b = pts[i + 1];
        var dx = b.pos.x - a.pos.x, dy = b.pos.y - a.pos.y, dz = b.pos.z - a.pos.z;
        var segL = Math.hypot(dx, dy, dz) + 0.08;
        var midX = (a.pos.x + b.pos.x) * 0.5;
        var midY = (a.pos.y + b.pos.y) * 0.5;
        var midZ = (a.pos.z + b.pos.z) * 0.5;
        var yaw = Math.atan2(dx, dz);
        var pitch = -Math.atan2(dy, Math.hypot(dx, dz) + 1e-5);

        // 1. Tuberías de ventilación/agua y bandejas de cables continuas en ambas esquinas superiores del techo
        for (var side = -1; side <= 1; side += 2) {
          // Bandeja de cables negra
          dummy.position.set(
            midX + a.right.x * side * (tunnelHW * 0.70),
            midY + 4.95,
            midZ + a.right.z * side * (tunnelHW * 0.70)
          );
          dummy.rotation.set(pitch, yaw, 0);
          dummy.scale.set(1, 1, segL);
          dummy.updateMatrix();
          trayMatrices.push(dummy.matrix.clone());

          // Tubería metálica paralela
          dummy.position.set(
            midX + a.right.x * side * (tunnelHW * 0.58),
            midY + 5.36,
            midZ + a.right.z * side * (tunnelHW * 0.58)
          );
          dummy.rotation.set(pitch, yaw, 0);
          dummy.scale.set(1, 1, segL);
          dummy.updateMatrix();
          pipeMatrices.push(dummy.matrix.clone());
        }

        // 2. Ventiladores industriales giratorios (Jet Fans) solo en túneles seleccionados, más espaciados (~65m)
        if (wantFans && (i - iStart) >= 4 && (i - iStart) <= (iEnd - iStart - 4) && (i - iStart) % 15 === 6) {
          for (var fs = -1; fs <= 1; fs += 2) {
            var fan = createJetFanGroup(shared);
            fan.root.position.set(
              a.pos.x + a.right.x * fs * 1.95,
              a.pos.y + tunnelH - 0.85,
              a.pos.z + a.right.z * fs * 1.95
            );
            fan.root.rotation.set(0, yaw, 0);
            group.add(fan.root);
            fanActors.push({ rotor: fan.rotor, speed: (fs > 0 ? 7.5 : -8.2) + Math.random() * 1.5 });
          }
        }

        // 3. Carteles luminosos verdes de Salida de Emergencia ("EXIT") cada ~11 segmentos (~46m)
        if ((i - iStart) >= 3 && (i - iStart) <= (iEnd - iStart - 3) && (i - iStart) % 11 === 6) {
          var distToStart = (i - iStart) * segLenApprox;
          var distToEnd   = (iEnd - i) * segLenApprox;
          var nearerEnd = distToEnd <= distToStart;
          var showDist = nearerEnd ? distToEnd : distToStart;

          for (var es = -1; es <= 1; es += 2) {
            // Flecha orientada hacia la boca más cercana desde la perspectiva del conductor
            var arrow = nearerEnd ? (es > 0 ? "→" : "←") : (es > 0 ? "←" : "→");
            var exitTex = getExitSignTexture(showDist, arrow);
            var signMat = new THREE.MeshBasicMaterial({ map: exitTex });
            var signBox = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.54, 1.38), [
              es < 0 ? signMat : shared.darkMetalMat,
              es > 0 ? signMat : shared.darkMetalMat,
              shared.darkMetalMat, shared.darkMetalMat, shared.darkMetalMat, shared.darkMetalMat
            ]);
            signBox.position.set(
              a.pos.x + a.right.x * es * (tunnelHW - 0.14),
              a.pos.y + 2.55,
              a.pos.z + a.right.z * es * (tunnelHW - 0.14)
            );
            signBox.rotation.y = yaw;
            group.add(signBox);
          }
        }

      }
    }

    // Instanciar todas las bandejas de cables y tuberías (solo 2 draw calls!)
    if (trayMatrices.length > 0) {
      var trayInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.42, 0.12, 1.0), shared.trayMat, trayMatrices.length);
      for (var t = 0; t < trayMatrices.length; t++) trayInst.setMatrixAt(t, trayMatrices[t]);
      group.add(trayInst);
    }
    if (pipeMatrices.length > 0) {
      var pipeGeo = new THREE.CylinderGeometry(0.13, 0.13, 1.0, 7);
      pipeGeo.rotateX(Math.PI / 2);
      var pipeInst = new THREE.InstancedMesh(pipeGeo, shared.pipeMat, pipeMatrices.length);
      for (var p = 0; p < pipeMatrices.length; p++) pipeInst.setMatrixAt(p, pipeMatrices[p]);
      group.add(pipeInst);
    }


    // 5. Reflejos/brillos dinámicos en las paredes del túnel (omitidos en celular: ahorra 2 PointLights globales en shaders!)
    var isMobTunFx = !!(window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile());
    var wallBounceL = null, wallBounceR = null;
    if (!isMobTunFx) {
      wallBounceL = new THREE.PointLight(0xffdfa8, 0.0, 18, 1.85);
      wallBounceR = new THREE.PointLight(0xffdfa8, 0.0, 18, 1.85);
      wallBounceL.position.set(0, -999, 0);
      wallBounceR.position.set(0, -999, 0);
      wallBounceL.userData.liteOff = true; wallBounceR.userData.liteOff = true;
      group.add(wallBounceL, wallBounceR);
    }

    var animT = 0;

    function update(dt, phys, trackInfo) {
      if (!phys) return;
      animT += dt;

      var inTun = !!(trackInfo && trackInfo.inTunnel);

      // 1. Girar ventiladores industriales
      for (var f = 0; f < fanActors.length; f++) {
        fanActors[f].rotor.rotation.z += fanActors[f].speed * dt;
      }

      if (!wallBounceL || !wallBounceR) return;
      // 2. Reflejos/brillos especulares en las paredes cuando el auto pasa con faros por el túnel
      if (inTun && trackInfo.tunnelCenter && trackInfo.tunnelRight) {
        var sinH = Math.sin(phys.heading), cosH = Math.cos(phys.heading);
        var aheadX = phys.pos.x + sinH * 9.5;
        var aheadZ = phys.pos.z + cosH * 9.5;
        var rx = trackInfo.tunnelRight.x, rz = trackInfo.tunnelRight.z;
        var wallOff = (trackInfo.tunnelHalfWidth || tunnelHW) - 0.85;
        var yWall = trackInfo.elevation + 2.1;

        wallBounceL.position.set(aheadX - rx * wallOff, yWall, aheadZ - rz * wallOff);
        wallBounceR.position.set(aheadX + rx * wallOff, yWall, aheadZ + rz * wallOff);

        var engCtx = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
        var lightsOn = !!(engCtx && engCtx.carVisual && engCtx.carVisual.isLightPodOn && engCtx.carVisual.isLightPodOn());
        var targetInt = lightsOn ? 0.58 : 0.18;
        wallBounceL.intensity += (targetInt - wallBounceL.intensity) * Math.min(1, dt * 12);
        wallBounceR.intensity += (targetInt - wallBounceR.intensity) * Math.min(1, dt * 12);
      } else {
        wallBounceL.intensity *= Math.max(0, 1 - dt * 10);
        wallBounceR.intensity *= Math.max(0, 1 - dt * 10);
      }

    }

    return { update: update };
  }

  window.CMR.TunnelFXHD = {
    build: buildTunnelDetails
  };
})();
