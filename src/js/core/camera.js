/* ==========================================================
   STAGEMETRY v5.128 — Sistema Universal de Cámaras 6-DOF
   - En modo CABINA (1P) lee directamente el nodo `DriverEye` y
     `DriverLookTarget` dentro de la jerarquía 3D de cada auto.
   - En PERSECUCIÓN y CINEMÁTICA, suaviza dirección/distancia/altura
     en espacio relativo al auto (sin lerp en espacio mundial sobre
     `phys.pos`) para eliminar el vaivén adelante/atrás al acelerar
     o frenar a alta velocidad.
   - Ajusta dinámicamente `camera.near` (0.035 en cabina, 0.15 exterior).
   - Colisión de cámara en túneles en 3ra persona.
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var MODES = [
    { id: "chase",   name: "PERSECUCIÓN", fovBase: 60, fovMax: 73 },
    { id: "cockpit", name: "CABINA (1P)", fovBase: 68, fovMax: 76 },
    { id: "hood",    name: "CAPÓ",        fovBase: 65, fovMax: 77 },
    { id: "bumper",  name: "PARACHOQUES", fovBase: 70, fovMax: 84 },
    { id: "orbit",   name: "CINEMÁTICA",  fovBase: 54, fovMax: 62 }
  ];

  var _fwd = new THREE.Vector3();
  var _up = new THREE.Vector3();
  var _left = new THREE.Vector3();
  var _flatFwd = new THREE.Vector3();
  var _worldUp = new THREE.Vector3(0, 1, 0);
  var _eyeWorld = new THREE.Vector3();
  var _lookWorld = new THREE.Vector3();
  var _defaultSmoothUp = new THREE.Vector3(0, 1, 0);
  var _targetUp = new THREE.Vector3(0, 1, 0);
  var _desiredPos = new THREE.Vector3();
  var _desiredLook = new THREE.Vector3();

  function CameraRig(camera) {
    this.camera = camera;
    this.modeIndex = 0;
    this.currentPos = new THREE.Vector3(0, 4, -8);
    this.currentLook = new THREE.Vector3(0, 1, 5);
    this.shakeTime = 0;
    this.shakeMag = 0;
    this.orbitAngle = 0;
    this.tunnelBlend = 0;
    this.smoothFwdX = 0;
    this.smoothFwdZ = 1;
    this.smoothDist = 5.95;
    this.smoothHeight = 2.15;
    this.smoothLookY = 0.70;
    this.smoothOrbitR = 7.0;
    this.smoothOrbitHdg = 0;
    this._lastDirMult = 1;
    this.fovBoost = 0;
    this._smoothUp = new THREE.Vector3(0, 1, 0);
    this.initialized = false;
  }

  CameraRig.prototype.nextMode = function () {
    this.modeIndex = (this.modeIndex + 1) % MODES.length;
    this.initialized = false;
    return MODES[this.modeIndex];
  };

  CameraRig.prototype.setModeById = function (id) {
    for (var i = 0; i < MODES.length; i++) {
      if (MODES[i].id === id) {
        this.modeIndex = i;
        this.initialized = false;
        var el = document.getElementById("hud-cam-name");
        if (el) el.textContent = "CAM: " + MODES[i].name;
        return MODES[i];
      }
    }
    return MODES[this.modeIndex];
  };

  CameraRig.prototype.getMode = function () { return MODES[this.modeIndex]; };

  CameraRig.prototype.addShake = function (mag, dur) {
    this.shakeMag = Math.max(this.shakeMag, mag);
    this.shakeTime = Math.max(this.shakeTime, dur);
  };

  CameraRig.prototype.snapTo = function (phys, carVisOverride) {
    this.initialized = false;
    this.tunnelBlend = 0;
    this.update(0.016, phys, false, null, carVisOverride);
  };

  CameraRig.prototype.update = function (dt, phys, lookBack, trackQuery, carVisOverride) {
    var cDt = Math.min(Math.max(dt || 0.016, 0.001), 0.05);
    var mode = MODES[this.modeIndex];
    var engCtx = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
    var carVis = carVisOverride || (engCtx ? engCtx.carVisual : null);

    _fwd.set(0, 0, 1).applyQuaternion(phys.quat).normalize();
    _up.set(0, 1, 0).applyQuaternion(phys.quat).normalize();
    _left.set(1, 0, 0).applyQuaternion(phys.quat).normalize();

    _flatFwd.set(_fwd.x, 0, _fwd.z);
    if (_flatFwd.lengthSq() < 0.001) _flatFwd.set(Math.sin(phys.heading), 0, Math.cos(phys.heading));
    _flatFwd.normalize();

    var dirMult = lookBack ? -1 : 1;
    var cTypeCam = phys.spec ? phys.spec.chassisType : "";
    var isRaid = (cTypeCam === "raid_mpr10" || cTypeCam === "offroad_4x4");
    var isLowTrack = (cTypeCam === "coupe_gt" || cTypeCam === "hyper_mid");
    var bodyBaseY = (phys.spec && phys.spec.bodyOffsetY !== undefined) ? phys.spec.bodyOffsetY : -0.36;
    var hBoost = isRaid ? 0.28 : (isLowTrack ? -0.18 : 0.0);

    // 1. Ajuste dinámico del Near Clipping Plane
    var targetNear = (mode.id === "cockpit") ? 0.035 : 0.15;
    var projDirty = false;
    if (Math.abs(this.camera.near - targetNear) > 0.002) {
      this.camera.near = targetNear;
      projDirty = true;
    }

    // Detección de túneles (muestreada cada 3 frames fuera de túneles para ahorrar queries espaciales)
    this._tunTick = (this._tunTick || 0) + 1;
    var needTunCheck = !this.initialized || this.tunnelBlend > 0.02 || (this._tunTick % 3 === 0);
    var carQ = this._lastCarQ || null;
    var nearOrInTunnel = !!this._lastNearTunnel;
    if (trackQuery && needTunCheck) {
      carQ = (engCtx && engCtx.physics === phys && engCtx.lastTrackInfo && this._lastCarQ)
        ? engCtx.lastTrackInfo
        : trackQuery(phys.pos.x, phys.pos.z);
      var aheadQ = trackQuery(phys.pos.x + _flatFwd.x * 12, phys.pos.z + _flatFwd.z * 12);
      var behindQ = trackQuery(phys.pos.x - _flatFwd.x * 7, phys.pos.z - _flatFwd.z * 7);
      nearOrInTunnel = !!((carQ && carQ.inTunnel) || (aheadQ && aheadQ.inTunnel) || (behindQ && behindQ.inTunnel));
      this._lastCarQ = carQ;
      this._lastNearTunnel = nearOrInTunnel;
    } else if (!trackQuery) {
      carQ = null; nearOrInTunnel = false;
    }

    var targetTBlend = nearOrInTunnel ? 1.0 : 0.0;
    this.tunnelBlend += (targetTBlend - this.tunnelBlend) * (1 - Math.exp(-7.5 * cDt));

    var fovRefKmh = Math.max(220, (phys.spec && phys.spec.topSpeedKmh) ? phys.spec.topSpeedKmh : 220);
    var speedNorm = Math.min(1, phys.speedKmh / fovRefKmh);
    var hyperFovExtra = (phys.speedKmh > 240) ? Math.min(4.5, ((phys.speedKmh - 240) / 140) * 4.5) : 0.0;
    var cockpitFovBase = mode.fovBase;
    if (mode.id === "cockpit" && carVis && carVis.cockpitCtrl && carVis.cockpitCtrl.getEyeConfig) {
      cockpitFovBase = carVis.cockpitCtrl.getEyeConfig().fov || mode.fovBase;
    }
    var targetFov = (mode.id === "cockpit")
      ? (cockpitFovBase + speedNorm * 7.0 + hyperFovExtra * 0.5 + this.tunnelBlend * 2.5)
      : (mode.fovBase + (mode.fovMax - mode.fovBase) * speedNorm + hyperFovExtra + this.tunnelBlend * 3.5);
    if (this.fovBoost) targetFov = Math.max(38, Math.min(92, targetFov + this.fovBoost));

    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov += (targetFov - this.camera.fov) * (1 - Math.exp(-6.5 * cDt));
      projDirty = true;
    }
    if (projDirty) this.camera.updateProjectionMatrix();

    var camUp = _worldUp;

    if (mode.id === "chase") {
      var fdx = _flatFwd.x, fdz = _flatFwd.z;
      if (phys.speedMs > 6 && !lookBack) {
        var vLen = Math.hypot(phys.vel.x, phys.vel.z) + 1e-6;
        var blendV = 0.22 * (1 - this.tunnelBlend * 0.45);
        fdx += (phys.vel.x / vLen - fdx) * blendV;
        fdz += (phys.vel.z / vLen - fdz) * blendV;
        var fnLen = Math.hypot(fdx, fdz) + 1e-6;
        fdx /= fnLen; fdz /= fnLen;
      }
      var tgtFwdX = fdx * dirMult;
      var tgtFwdZ = fdz * dirMult;

      var baseDist = (isRaid ? 6.4 : (isLowTrack ? 5.95 : 5.7)) + speedNorm * 0.35;
      var baseHeight = (isRaid ? 2.48 : (isLowTrack ? 1.88 : 2.15)) + speedNorm * 0.08;
      var dist = baseDist + (4.45 - baseDist) * this.tunnelBlend;
      var height = baseHeight + (1.55 - baseHeight) * this.tunnelBlend;
      var lookY = 0.70 + hBoost * 0.6;

      if (!this.initialized || this._lastDirMult !== dirMult) {
        this.smoothFwdX = tgtFwdX;
        this.smoothFwdZ = tgtFwdZ;
        this.smoothDist = dist;
        this.smoothHeight = height;
        this.smoothLookY = lookY;
        this._lastDirMult = dirMult;
        this.initialized = true;
      } else {
        var kDir = 1 - Math.exp(-(14.0 + this.tunnelBlend * 8.0) * cDt);
        this.smoothFwdX += (tgtFwdX - this.smoothFwdX) * kDir;
        this.smoothFwdZ += (tgtFwdZ - this.smoothFwdZ) * kDir;
        var sLen = Math.hypot(this.smoothFwdX, this.smoothFwdZ);
        if (sLen > 1e-5) { this.smoothFwdX /= sLen; this.smoothFwdZ /= sLen; }
        else { this.smoothFwdX = tgtFwdX; this.smoothFwdZ = tgtFwdZ; }

        var kOff = 1 - Math.exp(-8.0 * cDt);
        this.smoothDist += (dist - this.smoothDist) * kOff;
        this.smoothHeight += (height - this.smoothHeight) * kOff;
        this.smoothLookY += (lookY - this.smoothLookY) * (1 - Math.exp(-12.0 * cDt));
      }

      // Anclada directamente a phys.pos en espacio relativo: 0 vaivén adelante/atrás por velocidad
      _desiredPos.set(
        phys.pos.x - this.smoothFwdX * this.smoothDist,
        phys.pos.y + this.smoothHeight,
        phys.pos.z - this.smoothFwdZ * this.smoothDist
      );
      _desiredLook.set(
        phys.pos.x + this.smoothFwdX * 8.5,
        phys.pos.y + this.smoothLookY,
        phys.pos.z + this.smoothFwdZ * 8.5
      );

      this._qTick = (this._qTick || 0) + 1;
      var inOrNearTun = (this.tunnelBlend > 0.02) || (carQ && carQ.inTunnel);
      if (trackQuery && (inOrNearTun || (this._qTick & 1) === 0)) {
        var camQ = trackQuery(_desiredPos.x, _desiredPos.z);
        this._lastCamFloor = camQ.elevation + 0.85;
        var tRef = (camQ && camQ.inTunnel) ? camQ : ((carQ && carQ.inTunnel) ? carQ : null);
        if (tRef && tRef.inTunnel) {
          var ceilingMax = (tRef.tunnelCeilingY || (tRef.elevation + 6.0)) - 0.90;
          if (_desiredPos.y > ceilingMax) _desiredPos.y = ceilingMax;
          if (tRef.tunnelCenter && tRef.tunnelRight && tRef.tunnelHalfWidth) {
            var rx = _desiredPos.x - tRef.tunnelCenter.x;
            var rz = _desiredPos.z - tRef.tunnelCenter.z;
            var lat = rx * tRef.tunnelRight.x + rz * tRef.tunnelRight.z;
            var maxLat = tRef.tunnelHalfWidth - 0.95;
            if (Math.abs(lat) > maxLat) {
              var excess = lat - Math.sign(lat) * maxLat;
              _desiredPos.x -= tRef.tunnelRight.x * excess;
              _desiredPos.z -= tRef.tunnelRight.z * excess;
            }
          }
        }
      }
      if (this._lastCamFloor !== undefined && _desiredPos.y < this._lastCamFloor) {
        _desiredPos.y = this._lastCamFloor;
      }

      this.currentPos.copy(_desiredPos);
      this.currentLook.copy(_desiredLook);
    } else if (mode.id === "cockpit") {
      if (carVis && carVis.driverEye && carVis.driverLookTarget) {
        carVis.root.updateMatrixWorld(true);
        carVis.driverEye.getWorldPosition(_eyeWorld);
        carVis.driverLookTarget.getWorldPosition(_lookWorld);

        var inDbg = window.CMR.CockpitsHD && window.CMR.CockpitsHD.isDebugOpen && window.CMR.CockpitsHD.isDebugOpen();
        var headLat = inDbg ? 0 : Math.max(-0.04, Math.min(0.04, -(phys.gLat || 0) * 0.022));
        _desiredPos.copy(_eyeWorld).addScaledVector(_left, headLat);

        if (lookBack) {
          _desiredLook.copy(_desiredPos).addScaledVector(_fwd, -24);
        } else {
          _desiredLook.copy(_lookWorld);
        }
      } else {
        var fY = bodyBaseY + (isRaid ? 1.32 : 1.04);
        _desiredPos.copy(phys.pos).addScaledVector(_left, 0.34).addScaledVector(_up, fY).addScaledVector(_fwd, -0.18);
        _desiredLook.copy(_desiredPos).addScaledVector(_fwd, 24 * dirMult).addScaledVector(_up, -1.9);
      }

      _targetUp.copy(_up).lerp(_worldUp, 0.35).normalize();
      var su = this._smoothUp || _defaultSmoothUp;
      su.lerp(_targetUp, 1 - Math.exp(-14.0 * cDt)).normalize();
      camUp = su;

      this.currentPos.copy(_desiredPos);
      this.currentLook.copy(_desiredLook);
      this.initialized = true;
    } else if (mode.id === "hood") {
      var hoodCamY = bodyBaseY + (isRaid ? 1.44 : 1.16);
      var hoodCamZ = isRaid ? 0.52 : 0.42;

      _desiredPos.copy(phys.pos)
        .addScaledVector(_fwd, hoodCamZ * dirMult)
        .addScaledVector(_up, hoodCamY);

      _desiredLook.copy(_desiredPos)
        .addScaledVector(_fwd, 24 * dirMult)
        .addScaledVector(_up, -2.0);

      camUp = _up;
      this.currentPos.copy(_desiredPos);
      this.currentLook.copy(_desiredLook);
      this.initialized = true;
    } else if (mode.id === "bumper") {
      _desiredPos.copy(phys.pos)
        .addScaledVector(_fwd, (isRaid ? 2.30 : 2.12) * dirMult)
        .addScaledVector(_up, bodyBaseY + (isRaid ? 0.62 : 0.46));
      _desiredLook.copy(_desiredPos).addScaledVector(_fwd, 26 * dirMult);
      this.currentPos.copy(_desiredPos);
      this.currentLook.copy(_desiredLook);
      this.initialized = true;
    } else {
      // CINEMÁTICA / ORBIT: anclada directamente a phys.pos para evitar desplazamiento al acelerar/frenar
      this.orbitAngle += cDt * 0.42;
      var rTgt = nearOrInTunnel ? 4.4 : (isRaid ? 7.8 : 7.0);
      var hTgt = nearOrInTunnel ? 1.6 : (isRaid ? 2.6 : 2.3);
      var lyTgt = 0.4 + hBoost * 0.5;
      var hdgNow = phys.heading || 0;
      if (!this.initialized) {
        this.smoothOrbitR = rTgt;
        this.smoothHeight = hTgt;
        this.smoothLookY = lyTgt;
        this.smoothOrbitHdg = hdgNow;
        this.initialized = true;
      } else {
        var kOrb = 1 - Math.exp(-8.0 * cDt);
        this.smoothOrbitR += (rTgt - this.smoothOrbitR) * kOrb;
        this.smoothHeight += (hTgt - this.smoothHeight) * kOrb;
        this.smoothLookY += (lyTgt - this.smoothLookY) * kOrb;
        var dh = hdgNow - this.smoothOrbitHdg;
        while (dh > Math.PI) dh -= Math.PI * 2;
        while (dh < -Math.PI) dh += Math.PI * 2;
        this.smoothOrbitHdg += dh * kOrb;
      }
      var orbAng = this.smoothOrbitHdg + this.orbitAngle;
      _desiredPos.set(
        phys.pos.x + Math.sin(orbAng) * this.smoothOrbitR,
        phys.pos.y + this.smoothHeight,
        phys.pos.z + Math.cos(orbAng) * this.smoothOrbitR
      );
      if (trackQuery) {
        var orbQ = trackQuery(_desiredPos.x, _desiredPos.z);
        if (orbQ && isFinite(orbQ.elevation) && _desiredPos.y < orbQ.elevation + 0.85) {
          _desiredPos.y = orbQ.elevation + 0.85;
        }
      }
      this.currentPos.copy(_desiredPos);
      this.currentLook.set(phys.pos.x, phys.pos.y + this.smoothLookY, phys.pos.z);
    }

    var sx = 0, sy = 0;
    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - cDt);
      var k = this.shakeMag * (this.shakeTime > 0 ? 1 : 0);
      if (mode.id === "cockpit" || mode.id === "hood") k *= 0.35;
      sx = (Math.random() - 0.5) * k;
      sy = (Math.random() - 0.5) * k;
      this.shakeMag *= Math.max(0, 1 - cDt * 4.5);
    }

    if (!isFinite(this.currentPos.x) || !isFinite(this.currentPos.y) || !isFinite(this.currentPos.z)) {
      this.currentPos.set(0, 2.5, -6);
      this.currentLook.set(0, 1.0, 4);
    }
    this.camera.position.set(this.currentPos.x + sx, this.currentPos.y + sy, this.currentPos.z);
    this.camera.up.copy(camUp);
    this.camera.lookAt(this.currentLook);
  };

  window.CMR.CameraRig = CameraRig;
})();
