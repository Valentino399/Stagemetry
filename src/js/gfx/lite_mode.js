/* ==========================================================
   Stagemetry v5.5 — Modo liviano (nivel Bajo y celular)
   Tres recortes que se aplican sobre el tramo ya armado:
   1. Luces: en nivel Bajo se apagan las luces chicas de adorno
      (cada luz encendida encarece TODOS los materiales).
   2. Materiales: en nivel Bajo el terreno, las carpas y la utilería
      usan un material simple en vez del material de reflejos.
   3. Distancia: los grupos de utilería y público lejos del auto
      dejan de dibujarse, con el mismo radio que el terreno.
   Todo se deshace al subir de nivel.
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};
  if (!window.CMR.Events || typeof THREE === "undefined") return;

  var cullList = [];       // { obj, ox, oz, rad, hid }
  var swapped = [];        // { mesh, pbr }  mallas de pista con material simple puesto
  var carSwapped = [];     // { mesh, pbr }  mallas del auto con material simple puesto (v5.38)
  var lambertCache = {};   // uuid del material original -> material simple
  var carMatCache = {};    // uuid del material original del auto -> MeshPhong/Lambert
  var retired = [];        // materiales originales del tramo anterior, para liberar
  var simpleOn = false;
  var carSimpleOn = false;
  var cullTick = 0, lastX = 0, lastZ = 0;
  var MAX_GROUP_RADIUS = 140;

  function lowGfx() { return !!(window.CMR.Perf && window.CMR.Perf.isLowGfx()); }
  function extra(key) { return window.CMR.Perf && window.CMR.Perf.extra ? window.CMR.Perf.extra(key) : undefined; }

  /* ---------- 1. Luces de adorno ---------- */
  // Regla pura: una luz marcada "liteOff" sólo se enciende si el nivel trae luces de adorno.
  function lightAllowed(isLiteOff, decorLights) { return !isLiteOff || decorLights !== false; }

  function applyLights(scene) {
    if (!scene) return 0;
    if (window.CMR.LightPool && window.CMR.LightPool.syncQuality) {
      return window.CMR.LightPool.syncQuality(false);
    }
    return 0;
  }

  /* ---------- 2. Materiales simples ---------- */
  var basePrototypeHook = THREE.Material.prototype.onBeforeCompile;

  function roadMaps(ctx) {
    var out = [];
    var pbr = ctx && ctx.textures ? ctx.textures.pbr : null;
    if (!pbr) return out;
    var keys = ["tarmac", "gravel", "snow", "mud"];
    for (var i = 0; i < keys.length; i++) if (pbr[keys[i]] && pbr[keys[i]].map) out.push(pbr[keys[i]].map);
    return out;
  }

  function isLowEndNonUltra() {
    var q = (window.CMR.VisualFX && window.CMR.VisualFX.getQuality) ? window.CMR.VisualFX.getQuality() : "HIGH";
    return q !== "ULTRA" && !!(window.CMR.Perf && window.CMR.Perf.isLowEndMobile && window.CMR.Perf.isLowEndMobile());
  }

  function canSimplify(m, keepMaps, isLowEnd) {
    if (!m || m.type !== "MeshStandardMaterial") return false;
    if (m.onBeforeCompile !== basePrototypeHook) return false; // material con programa propio
    if (m.displacementMap) return false;
    if (m.userData && m.userData.keepPbr) return false;
    if (!isLowEnd) {
      if (m.envMap) return false;
      if (m.map && keepMaps.indexOf(m.map) >= 0) return false;   // la cinta del camino conserva su brillo mojado fuera de gama de entrada
    }
    return true;
  }

  function forward(lam, pbr, key) {
    Object.defineProperty(lam, key, {
      configurable: true, enumerable: true,
      get: function () { return pbr[key]; },
      set: function (v) { pbr[key] = v; }
    });
  }

  function simpleOf(pbr) {
    var hit = lambertCache[pbr.uuid];
    if (hit) return hit;
    var lam = new THREE.MeshLambertMaterial({
      side: pbr.side, vertexColors: pbr.vertexColors, alphaTest: pbr.alphaTest,
      depthWrite: pbr.depthWrite, depthTest: pbr.depthTest, fog: pbr.fog,
      blending: pbr.blending, alphaMap: pbr.alphaMap,
      polygonOffset: pbr.polygonOffset, polygonOffsetFactor: pbr.polygonOffsetFactor, polygonOffsetUnits: pbr.polygonOffsetUnits
    });
    lam.name = pbr.name;
    // Color y brillo propio son el MISMO objeto: lo que el clima le cambie al original se ve acá.
    lam.color = pbr.color;
    lam.emissive = pbr.emissive;
    var live = ["map", "vertexColors", "emissiveMap", "emissiveIntensity", "opacity", "transparent", "visible", "version"];
    for (var i = 0; i < live.length; i++) forward(lam, pbr, live[i]);
    lam.userData = { simpleOf: pbr.uuid };
    lambertCache[pbr.uuid] = lam;
    return lam;
  }

  function setSimpleMaterials(ctx, on) {
    var group = ctx && ctx.track ? ctx.track.group : null;
    if (!on) {
      for (var i = 0; i < swapped.length; i++) {
        var rec = swapped[i];
        if (rec.mesh) rec.mesh.material = rec.pbr;
      }
      for (var id in lambertCache) { try { lambertCache[id].dispose(); } catch (e0) {} }
      swapped = []; lambertCache = {}; simpleOn = false;
      return 0;
    }
    if (!group) return 0;
    var keep = roadMaps(ctx);
    var isLowEnd = isLowEndNonUltra();
    var count = 0;
    group.traverse(function (o) {
      if (!o.isMesh || !o.material || (o.userData && o.userData.simpleDone)) return;
      var orig = o.material, changed = false, next;
      if (Array.isArray(orig)) {
        next = [];
        for (var k = 0; k < orig.length; k++) {
          if (canSimplify(orig[k], keep, isLowEnd)) {
            if (isLowEnd) { orig[k].envMap = null; orig[k].normalMap = null; orig[k].roughnessMap = null; orig[k].bumpMap = null; }
            next.push(simpleOf(orig[k])); changed = true;
          } else next.push(orig[k]);
        }
      } else if (canSimplify(orig, keep, isLowEnd)) {
        if (isLowEnd) { orig.envMap = null; orig.normalMap = null; orig.roughnessMap = null; orig.bumpMap = null; }
        next = simpleOf(orig); changed = true;
      }
      if (!changed) return;
      swapped.push({ mesh: o, pbr: orig });
      o.material = next;
      count++;
    });
    simpleOn = true;
    return count;
  }

  // Los originales del tramo que se fue ya no tienen malla: se liberan acá.
  function simpleCarMatOf(pbr) {
    var hit = carMatCache[pbr.uuid];
    if (hit) return hit;
    var forceLambertCar = !!(window.CMR.Perf && window.CMR.Perf.isLowEndMobile && window.CMR.Perf.isLowEndMobile());
    var glossy = !forceLambertCar && (typeof pbr.roughness === "number" && pbr.roughness < 0.52);
    var cfg = {
      side: pbr.side, vertexColors: pbr.vertexColors, alphaTest: pbr.alphaTest,
      depthWrite: pbr.depthWrite, depthTest: pbr.depthTest, fog: pbr.fog,
      blending: pbr.blending, alphaMap: pbr.alphaMap,
      polygonOffset: pbr.polygonOffset, polygonOffsetFactor: pbr.polygonOffsetFactor, polygonOffsetUnits: pbr.polygonOffsetUnits
    };
    if (glossy) {
      cfg.shininess = Math.round(28 + (1.0 - pbr.roughness) * 58);
      cfg.specular = new THREE.Color(0x6e7682);
    }
    var mat = glossy ? new THREE.MeshPhongMaterial(cfg) : new THREE.MeshLambertMaterial(cfg);
    mat.name = pbr.name;
    mat.color = pbr.color;
    mat.emissive = pbr.emissive;
    var live = ["map", "emissiveMap", "emissiveIntensity", "opacity", "transparent", "visible", "version"];
    for (var i = 0; i < live.length; i++) forward(mat, pbr, live[i]);
    mat.userData = { simpleCarOf: pbr.uuid };
    carMatCache[pbr.uuid] = mat;
    return mat;
  }

  function simplifyCarRoot(root) {
    if (!root) return 0;
    var count = 0;
    root.traverse(function (o) {
      if (!o.isMesh || !o.material) return;
      if (o.userData && o.userData.carSimpleDone) return;
      var orig = o.material, changed = false, next;
      if (Array.isArray(orig)) {
        next = [];
        for (var k = 0; k < orig.length; k++) {
          var mk = orig[k];
          if (mk && mk.isMeshStandardMaterial && mk.onBeforeCompile === basePrototypeHook) {
            next.push(simpleCarMatOf(mk)); changed = true;
          } else next.push(mk);
        }
      } else if (orig.isMeshStandardMaterial && orig.onBeforeCompile === basePrototypeHook) {
        next = simpleCarMatOf(orig); changed = true;
      }
      if (!changed) return;
      carSwapped.push({ mesh: o, pbr: orig });
      o.material = next;
      o.userData = o.userData || {};
      o.userData.carSimpleDone = true;
      count++;
    });
    return count;
  }

  function setSimpleCarMaterials(ctx, on) {
    if (!on) {
      for (var i = 0; i < carSwapped.length; i++) {
        var recC = carSwapped[i];
        if (recC.mesh) {
          recC.mesh.material = recC.pbr;
          if (recC.mesh.userData) delete recC.mesh.userData.carSimpleDone;
        }
      }
      for (var id in carMatCache) { try { carMatCache[id].dispose(); } catch (e0) {} }
      carSwapped = []; carMatCache = {}; carSimpleOn = false;
      return 0;
    }
    var count = 0;
    if (ctx && ctx.carVisual && ctx.carVisual.root) count += simplifyCarRoot(ctx.carVisual.root);
    if (ctx && ctx.carVisual2 && ctx.carVisual2.root) count += simplifyCarRoot(ctx.carVisual2.root);
    var aiRacers = (window.CMR.CircuitAI && window.CMR.CircuitAI.getRacers) ? window.CMR.CircuitAI.getRacers() : null;
    if (aiRacers && aiRacers.length) {
      for (var ai = 0; ai < aiRacers.length; ai++) {
        var rVis = aiRacers[ai] && aiRacers[ai].vis;
        if (rVis && rVis.root) count += simplifyCarRoot(rVis.root);
      }
    }
    carSimpleOn = true;
    return count;
  }

  function retirePrevious() {
    for (var i = 0; i < retired.length; i++) { try { retired[i].dispose(); } catch (e) {} }
    retired = [];
    var seen = {};
    for (var s = 0; s < swapped.length; s++) {
      var p = swapped[s].pbr;
      var list = Array.isArray(p) ? p : [p];
      for (var k = 0; k < list.length; k++) if (list[k] && !seen[list[k].uuid]) { seen[list[k].uuid] = 1; retired.push(list[k]); }
    }
    swapped = []; lambertCache = {}; simpleOn = false;
  }

  /* ---------- 3. Recorte por distancia de utilería y público ---------- */
  // Regla pura: se dibuja si el borde del grupo queda dentro del radio.
  function withinRadius(dx, dz, groupRadius, cullRadius) {
    var lim = cullRadius + groupRadius;
    return (dx * dx + dz * dz) < lim * lim;
  }

  var _box = new THREE.Box3(), _sph = new THREE.Sphere();

  function hasInstanced(o) {
    var found = false;
    o.traverse(function (c) { if (c.isInstancedMesh) found = true; });
    return found;
  }

  function buildCullList(ctx) {
    cullList = [];
    var group = ctx && ctx.track ? ctx.track.group : null;
    if (!group) return;
    group.updateMatrixWorld(true);
    for (var i = 0; i < group.children.length; i++) {
      var ch = group.children[i];
      if (ch.isMesh || ch.isLight || ch.isInstancedMesh || !ch.children || !ch.children.length) continue;
      if (ch.userData && ch.userData.noDistanceCull) continue;
      if (hasInstanced(ch)) continue; // los bloques de bosque y público tienen su propio recorte
      _box.makeEmpty().setFromObject(ch);
      if (_box.isEmpty()) continue;
      _box.getBoundingSphere(_sph);
      if (!isFinite(_sph.radius) || _sph.radius > MAX_GROUP_RADIUS) continue;
      cullList.push({ obj: ch, ox: _sph.center.x - ch.position.x, oz: _sph.center.z - ch.position.z, rad: _sph.radius, hid: false });
    }
  }

  function cullPass(px, pz) {
    var R = (window.CMR.VisualFX && window.CMR.VisualFX.getCullRadius) ? window.CMR.VisualFX.getCullRadius() : 700;
    var ctx = ctxNow();
    var hasP2 = !!(ctx && ctx.isSplitScreen && ctx.isSplitScreen() && ctx.physics2);
    var p2x = hasP2 ? ctx.physics2.pos.x : px;
    var p2z = hasP2 ? ctx.physics2.pos.z : pz;
    var hidden = 0;
    for (var i = 0; i < cullList.length; i++) {
      var r = cullList[i], o = r.obj;
      var cx = o.position.x + r.ox, cz = o.position.z + r.oz;
      var near = withinRadius(cx - px, cz - pz, r.rad, R) || (hasP2 && withinRadius(cx - p2x, cz - p2z, r.rad, R));
      if (!near) {
        if (o.visible) { o.visible = false; r.hid = true; }
      } else if (r.hid) { o.visible = true; r.hid = false; }
      if (r.hid) hidden++;
    }
    return hidden;
  }

  function onFrame(payload) {
    if (!payload || !payload.physics || !cullList.length) return;
    var p = payload.physics.pos;
    var jx = p.x - lastX, jz = p.z - lastZ;
    var jumped = (jx * jx + jz * jz) > 900;
    lastX = p.x; lastZ = p.z;
    cullTick++;
    if (jumped || cullTick % 6 === 0) cullPass(p.x, p.z);
  }

  function ctxNow() { return window.CMR.Engine ? window.CMR.Engine.getContext() : null; }

  function applyAll(isNewStage) {
    var ctx = ctxNow();
    if (!ctx) return;
    applyLights(ctx.scene);
    var wantSimple = extra("simpleMaterials") === true;
    if (wantSimple) setSimpleMaterials(ctx, true);
    else if (simpleOn) setSimpleMaterials(ctx, false);
    var wantSimpleCar = wantSimple || !!(window.CMR.Perf && window.CMR.Perf.isLowEndMobile && window.CMR.Perf.isLowEndMobile());
    if (wantSimpleCar) setSimpleCarMaterials(ctx, true);
    else if (carSimpleOn) setSimpleCarMaterials(ctx, false);
    if (isNewStage) {
      buildCullList(ctx);
      if (ctx.physics) { lastX = ctx.physics.pos.x; lastZ = ctx.physics.pos.z; cullPass(lastX, lastZ); }
    }
  }

  window.CMR.LiteMode = {
    lightAllowed: lightAllowed,
    withinRadius: withinRadius,
    getStats: function () {
      var hid = 0;
      for (var i = 0; i < cullList.length; i++) if (cullList[i].hid) hid++;
      return { culledGroups: cullList.length, hiddenNow: hid, simpleMeshes: swapped.length, simpleOn: simpleOn, lowGfx: lowGfx() };
    },
    refresh: function () { applyAll(false); }
  };

  function syncWeatherMaterials() {
    if (!simpleOn) return;
    for (var id in lambertCache) {
      if (Object.prototype.hasOwnProperty.call(lambertCache, id) && lambertCache[id]) {
        lambertCache[id].needsUpdate = true;
      }
    }
  }

  window.CMR.Events.on("stage:loaded", function (ev) {
    if (window.CMR.LightPool && window.CMR.LightPool.syncQuality) window.CMR.LightPool.syncQuality(false);
    if (ev && ev.reused) return; // v5.38 — Reinicio rápido del mismo tramo: conservar materiales ya simplificados!
    retirePrevious(); applyAll(true);
  });
  window.CMR.Events.on("vehicle:changed", function () {
    var seenC = {};
    for (var ci = 0; ci < carSwapped.length; ci++) {
      var cp = carSwapped[ci].pbr;
      var cl = Array.isArray(cp) ? cp : [cp];
      for (var ck = 0; ck < cl.length; ck++) {
        if (cl[ck] && !seenC[cl[ck].uuid]) { seenC[cl[ck].uuid] = 1; try { cl[ck].dispose(); } catch (eC0) {} }
      }
    }
    carSwapped = []; carMatCache = {}; carSimpleOn = false;
    var c = ctxNow();
    if (c) {
      applyLights(c.scene);
      var wantSC = (extra("simpleMaterials") === true) || !!(window.CMR.Perf && window.CMR.Perf.isLowEndMobile && window.CMR.Perf.isLowEndMobile());
      if (wantSC) setSimpleCarMaterials(c, true);
    }
  });
  window.CMR.Events.on("gfx:settingsChanged", function () { applyAll(false); });
  window.CMR.Events.on("weather:changed", function () { syncWeatherMaterials(); });
  window.CMR.Events.on("engine:ready", function (ctx) { if (ctx) applyLights(ctx.scene); });
  window.CMR.Events.on("engine:frame", onFrame);
})();
