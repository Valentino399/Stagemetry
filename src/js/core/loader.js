/* ==========================================================
   CMR 04 PRO v2 — Modular Loader (P1..P5 + Pack Gráfico HD GFX1..GFX4)
   Compatible con file:// (doble clic directo) y HTTP local.
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};
  window.CMR.version = window.CMR.version || "6.2.40";
  window.CMR.partsLoaded = window.CMR.partsLoaded || {
    p1: false, p2: false, p3: false, p4: false, p5: false,
    gfx1: false, gfx2: false, gfx3: false, gfx4: false
  };
  window.CMR.modules = window.CMR.modules || {};

  var MANIFEST = [
    // Parte 1: Física Pro 240Hz + Core
    { part: "p1", required: true,  src: "js/core/events.js",          label: "Bus de Eventos" },
    { part: "p1", required: false, src: "js/core/registry.js",        label: "Registro Modular Plug-and-Play" },
    { part: "p1", required: false, src: "manifest.js",                label: "Índice de Contenido Modular" },
    { part: "p1", required: true,  src: "js/core/config.js",          label: "Configuración & Superficies" },
    { part: "p1", required: true,  src: "js/core/input.js",           label: "Input Teclado/Gamepad" },
    { part: "p1", required: true,  src: "js/core/textures.js",        label: "Texturas PBR 1024px" },
    { part: "p1", required: true,  src: "js/core/tire_model.js",      label: "Neumáticos Pacejka" },
    { part: "p1", required: false, src: "js/core/drivetrain.js",      label: "Tracción" },
    { part: "p1", required: true,  src: "js/core/physics_rigid.js",   label: "Física Rally 240Hz" },
    { part: "p1", required: true,  src: "js/core/camera.js",          label: "Sistema de Cámaras" },
    { part: "p1", required: true,  src: "js/core/proving_ground.js",  label: "Pista Proving Ground" },
    { part: "p1", required: true,  src: "js/core/car_visual_base.js", label: "Auto Rally Base 3D" },

    // Pack Gráfico HD — Parte 1: Cielo con Nubes, PMREM EnvMap y PBR FX
    { part: "gfx1", required: false, src: "js/gfx/sky_dome.js",       label: "Cielo Atmosférico & Nubes 3D" },
    { part: "gfx1", required: false, src: "js/gfx/horizon_world.js",  label: "Horizonte 360° & Agua Animada" },
    { part: "gfx1", required: false, src: "js/gfx/quality_profiles.js", label: "Niveles Gráficos (Bajo a Ultra)" },
    { part: "gfx1", required: false, src: "js/gfx/visual_fx.js",      label: "Motor PBR, Sombras & Glare" },

    // Pack Gráfico HD — Parte 2: Árboles Ramificados & Entorno HD (se activa al instalar GFX2)
    { part: "gfx2", required: false, src: "js/gfx/biome_presets.js",  label: "Sistema Automático de Biomas" },
    { part: "gfx2", required: false, src: "js/gfx/scenery_hd.js",     label: "Bosques Densos & Clustering HD" },
    { part: "gfx2", required: false, src: "js/gfx/safety_tape_hd.js", label: "Cintas Destructibles" },
    { part: "gfx2", required: false, src: "js/gfx/round_geo.js",      label: "Cuerpos Redondeados" },
    { part: "gfx2", required: false, src: "js/gfx/crowd_rig.js",      label: "Esqueletos Articulados (Público & Comisarios)" },
    { part: "gfx2", required: false, src: "js/gfx/stage_props_hd.js", label: "Ambiente Rally, Público & Sponsors" },
    { part: "gfx2", required: false, src: "js/gfx/urban_city_hd.js",  label: "Ciudades & Arquitectura Urbana 3D" },
    { part: "gfx2", required: false, src: "js/gfx/circuit_details_hd.js", label: "Circuitos Internacionales HD" },
      { part: "gfx2", required: false, src: "js/gfx/pitstop_hd.js", label: "Boxes F1 & Mecánicos 3D" },
      { part: "gfx2", required: false, src: "js/gfx/roundabouts_hd.js", label: "Rotondas 3D & Intercambiadores" },
    { part: "gfx2", required: false, src: "js/gfx/world_hd.js", label: "Cruces, Muros, Mallas & Entorno Pro" },
    { part: "gfx2", required: false, src: "js/gfx/activity_hubs_hd.js", label: "Puntos de Actividad Rally (Hubs 350m)" },
    { part: "gfx2", required: false, src: "js/gfx/rally_photographers.js", label: "Fotógrafos IA en Pista" },
    { part: "gfx2", required: false, src: "js/gfx/tunnel_fx_hd.js", label: "Túneles HD (Ventiladores, EXIT & Polvo)" },
    { part: "gfx2", required: false, src: "js/gfx/rally_events_hd.js", label: "Eventos Rally, Banderas & Bengalas" },
    { part: "gfx2", required: false, src: "js/gfx/rural_life_hd.js", label: "Vida Rural, Caminos Civiles & Fauna" },
    { part: "gfx2", required: false, src: "js/gfx/iconic_rally_fx.js", label: "Ambiente Icónico (Riviera Alpina & Argentina)" },
    { part: "gfx2", required: false, src: "js/gfx/tv_helicopter.js", label: "Helicóptero de Prensa TV" },
    { part: "gfx4", required: false, src: "js/gfx/photo_mode.js", label: "Modo Foto Profesional [F8]" },

    // Parte 2: Tramos Internacionales, Colisiones Sólidas, Clima y Partículas
    { part: "p2", required: false, src: "js/stages/stage_data.js",    label: "Tramos Internacionales v2" },
    { part: "p2", required: false, src: "js/stages/collisions.js",    label: "Colisiones Rígidas 3D" },
    { part: "p2", required: false, src: "js/stages/stage_builder.js", label: "Terreno Anti-Solapamiento" },
    { part: "p2", required: false, src: "js/stages/place_light.js",   label: "Luz y Atmósfera por País" },
    { part: "p2", required: false, src: "js/stages/weather.js",       label: "Clima & Iluminación HD" },
    { part: "p2", required: false, src: "js/stages/particles.js",     label: "Partículas & Huellas 4x4" },

    // Parte 3: 4 Autos WRC, Setup Mecánico y Daños por Rueda
    { part: "p3", required: false, src: "js/vehicles/car_specs.js",   label: "Catálogo de Autos Rally" },
    { part: "p3", required: false, src: "js/vehicles/car_builder.js", label: "Modelador 3D Rally Pro" },
    { part: "p3", required: false, src: "js/vehicles/damage.js",      label: "Daños 4x4 por Rueda" },
    { part: "p3", required: false, src: "js/vehicles/damage_advanced.js", label: "Daños avanzados y desprendimiento 3D" },
    { part: "p3", required: false, src: "js/vehicles/garage_stats.js", label: "Datos del Garaje" },
    { part: "p3", required: false, src: "js/vehicles/setup.js",       label: "Setup Mecánico Real" },

    // Pack Gráfico HD — Parte 3: Autos WRC Esculpidos HD (se activa al instalar GFX3)
    { part: "gfx3", required: false, src: "js/gfx/cockpits_hd.js",    label: "Cabinas 3D Únicas (11 Autos)" },
    { part: "gfx3", required: false, src: "js/gfx/aero_kits_hd.js",   label: "Kits Aerodinámicos por Clase" },
    { part: "gfx3", required: false, src: "js/gfx/car_profiles_hd.js", label: "Perfiles y Ópticas 3D HD" },
    { part: "gfx3", required: false, src: "js/gfx/car_bodies/registry.js", label: "Registro Carrocerías 3D" },
    { part: "gfx3", required: false, src: "js/gfx/car_bodies/a70_kurokaze.js", label: "Carrocería A70 Kurokaze" },
    { part: "gfx3", required: false, src: "js/gfx/car_bodies/e36_larvadrift.js", label: "Carrocería E36 LarvaDrift" },
    { part: "gfx3", required: false, src: "js/gfx/car_bodies/rally.js", label: "Carrocerías Rally" },
    { part: "gfx3", required: false, src: "js/gfx/car_bodies/circuit.js", label: "Carrocerías Circuito" },
    { part: "gfx3", required: false, src: "js/gfx/car_bodies/drift.js", label: "Carrocerías Drift" },
    { part: "gfx3", required: false, src: "js/gfx/car_bodies/street.js", label: "Carrocerías Street" },
    { part: "gfx3", required: false, src: "js/gfx/car_bodies/offroad.js", label: "Carrocerías Off-Road" },
    { part: "gfx3", required: false, src: "js/gfx/c3_rossi_livery.js", label: "Livery C3 Rally2" },
    { part: "gfx3", required: false, src: "js/gfx/e36_larvadrift_livery.js", label: "Livery E36 LarvaDrift" },
    { part: "gfx3", required: false, src: "js/gfx/cars_hd.js",        label: "Autos Rally Esculpidos HD" },

    // Parte 4: Audio Procedural, Copiloto y HUD Analógico
    { part: "p4", required: false, src: "js/audio/sound_engine.js",   label: "Audio WebAudio Pro" },
    { part: "p4", required: false, src: "js/audio/music_credits.js",  label: "Registro Musical" },
    { part: "p4", required: false, src: "js/audio/music_player.js",   label: "Música del Menú (MP3)" },
    { part: "p4", required: false, src: "js/audio/codriver.js",       label: "Copiloto Español" },
    { part: "p4", required: false, src: "js/ui/hud.js",               label: "HUD Analógico & Radar" },

    // Pack Gráfico HD — Parte 4: Partículas Volumétricas & Sombra de Contacto (se activa al instalar GFX4)
    { part: "gfx4", required: false, src: "js/gfx/particles_fx_hd.js",label: "Estelas Volumétricas & AO" },

    // Parte 5: Menús, Campeonato WRC, Ghost Replay y Récords
    { part: "p5", required: false, src: "js/game/storage.js",         label: "Récords LocalStorage" },
    { part: "p5", required: false, src: "js/game/drive_stats.js",     label: "Estadísticas de Manejo" },
    { part: "p5", required: false, src: "js/game/special_events.js",  label: "Eventos Especiales" },
    { part: "p5", required: false, src: "js/game/career.js",          label: "Modo Carrera y Economía v6" },
    { part: "p5", required: false, src: "js/game/save_manager.js",    label: "Save Data Manager" },
    { part: "p5", required: false, src: "js/game/ghost.js",           label: "Auto Fantasma (Ghost)" },
    { part: "p5", required: false, src: "js/game/circuit_ai.js",      label: "10 Rivales IA en Circuitos" },
    { part: "p5", required: false, src: "js/game/replay.js",          label: "Repetición Estilo TV (TV Replay)" },
    { part: "p5", required: false, src: "js/game/flashback.js",       label: "Flashback (Rebobinado)" },
    { part: "p5", required: false, src: "js/game/split_screen.js",    label: "Pantalla Dividida (2P Local)" },
    { part: "p5", required: false, src: "js/game/championship.js",    label: "Modo Campeonato" },
    { part: "p5", required: false, src: "js/ui/stage_carousel.js",    label: "Carrusel de Tramos" },
    { part: "p5", required: false, src: "js/ui/career_ui.js",         label: "Interfaz Modo Carrera v6" },
    { part: "p5", required: false, src: "js/ui/credits_ui.js",        label: "Créditos Oficiales" },
    { part: "p5", required: false, src: "js/ui/split_screen_ui.js",   label: "Lobby 2P Local" },
    { part: "p5", required: false, src: "js/ui/menus.js",             label: "Menús Principales" },
    { part: "p5", required: false, src: "js/ui/touch_controls.js",    label: "Controles Táctiles" },
    { part: "p5", required: false, src: "js/ui/identity.js",       label: "Identidad Visual v5 (HUD escalable)" },
    { part: "gfx4", required: false, src: "js/gfx/lite_mode.js",      label: "Modo Liviano (Bajo y Celular)" },

    { part: "p1", required: false, src: "js/core/perf_overlay.js",    label: "Diagnóstico WebGL (?perf=1)" },

    // Engine final
    { part: "p1", required: true,  src: "js/core/engine.js",          label: "Motor 3D Principal" }
  ];

  var barEl = document.getElementById("boot-bar");
  var statusEl = document.getElementById("boot-status");
  var pctEl = document.getElementById("boot-pct");
  var modsEl = document.getElementById("boot-modules");
  var lastPctShown = 0;

  function setBootProgress(pct) {
    var clamped = Math.max(lastPctShown, Math.min(100, Math.round(pct)));
    lastPctShown = clamped;
    if (barEl) barEl.style.width = clamped + "%";
    if (pctEl) pctEl.textContent = clamped + "%";
    if (statusEl && statusEl.style.color !== "rgb(255, 107, 107)") statusEl.textContent = "Cargando";
  }

  function addPill(text, ok) {
    if (!modsEl) return;
    var span = document.createElement("span");
    span.className = "mod-pill" + (ok ? " loaded" : "");
    span.textContent = text;
    modsEl.appendChild(span);
  }

  function loadScript(item) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = item.src;
      s.async = false;
      s.onload = function () {
        if (window.CMR && window.CMR.partsLoaded) window.CMR.partsLoaded[item.part] = true;
        resolve(true);
      };
      s.onerror = function () {
        if (item.required) reject(new Error("Falta módulo obligatorio: " + item.src));
        else resolve(false);
      };
      document.head.appendChild(s);
    });
  }

  async function boot() {
    if (typeof THREE === "undefined") {
      if (statusEl) {
        statusEl.textContent = "Error: No se pudo cargar Three.js. Revisá tu conexión.";
        statusEl.style.color = "#ff6b6b";
      }
      return;
    }

    setBootProgress(2);
    var contentInjected = false;
    var parallelFrom = MANIFEST.length;
    for (var i = 0; i < MANIFEST.length; i++) {
      var item = MANIFEST[i];
      setBootProgress(2 + ((i + 1) / 3) * 4);
      try {
        await loadScript(item);
      } catch (err) {
        if (statusEl) { statusEl.textContent = err.message; statusEl.style.color = "#ff6b6b"; }
        return;
      }

      // Apenas se carga `manifest.js`, expandir TODOS los archivos modulares (00_SISTEMA..05_PARTIDAS_GUARDADAS)
      // con aislamiento total (`required: false`) y pasar a carga en lotes paralelos con async=false (mismo orden!).
      if (!contentInjected && item.src === "manifest.js") {
        contentInjected = true;
        if (window.CMR_CONTENT_MANIFEST) {
          var cm = window.CMR_CONTENT_MANIFEST;
          var groups = [
            ["system",    "data/system"],
            ["modes",     "data/modes"],
            ["cars",      "data/cars"],
            ["stages",    "data/stages"],
            ["mechanics", "data/mechanics"]
          ];
          var extraItems = [];
          for (var g = 0; g < groups.length; g++) {
            var arr = cm[groups[g][0]];
            if (!Array.isArray(arr)) continue;
            for (var k = 0; k < arr.length; k++) {
              extraItems.push({
                part: "p2",
                required: false,
                src: arr[k],
                label: groups[g][1] + " / " + arr[k].split("/").pop()
              });
            }
          }
          // Insertar justo después de `manifest.js` (antes de `stage_data.js` y `car_specs.js`)
          if (extraItems.length > 0) {
            Array.prototype.splice.apply(MANIFEST, [i + 1, 0].concat(extraItems));
          }
        }
        parallelFrom = i + 1;
        break;
      }
    }

    // Carga paralela por lotes de 20 manteniendo el orden exacto de ejecución gracias a `script.async = false`
    var doneCount = parallelFrom;
    var totalCount = MANIFEST.length;
    var BATCH_SIZE = 20;
    for (var bi = parallelFrom; bi < totalCount; bi += BATCH_SIZE) {
      var batch = MANIFEST.slice(bi, Math.min(totalCount, bi + BATCH_SIZE));
      var promises = batch.map(function (bItem) {
        return loadScript(bItem).then(function (ok) {
          doneCount++;
          var frac = (doneCount - parallelFrom) / Math.max(1, totalCount - parallelFrom);
          setBootProgress(6 + frac * 88);
          return ok;
        });
      });
      try {
        await Promise.all(promises);
      } catch (errB) {
        if (statusEl) { statusEl.textContent = errB.message; statusEl.style.color = "#ff6b6b"; }
        return;
      }
    }

    var labels = [
      ["p1",   "P1: Física 240Hz"],
      ["p2",   "P2: Tramos & Col."],
      ["p3",   "P3: Autos & Setup"],
      ["p4",   "P4: Audio & HUD"],
      ["p5",   "P5: Camp. & Ghost"],
      ["gfx1", "GFX1: PBR & Cielo"],
      ["gfx2", "GFX2: Bosques HD"],
      ["gfx3", "GFX3: Autos HD"],
      ["gfx4", "GFX4: Humo & FX"]
    ];
    var coreCount = 0, gfxCount = 0;
    for (var k = 0; k < labels.length; k++) {
      var key = labels[k][0];
      var loaded = !!window.CMR.partsLoaded[key];
      if (loaded && key.indexOf("p") === 0) coreCount++;
      if (loaded && key.indexOf("gfx") === 0) gfxCount++;
    }
    var badge = document.getElementById("hud-parts-badge");
    if (badge) badge.textContent = "P1-P" + coreCount + (gfxCount ? (" + GFX" + gfxCount) : "");

    setBootProgress(96);
    if (window.CMR.Engine && window.CMR.Engine.init) {
      window.CMR.Engine.init();
      try {
        var bootCtx = window.CMR.Engine.getContext ? window.CMR.Engine.getContext() : null;
        if (bootCtx && bootCtx.warmupScene) bootCtx.warmupScene();
      } catch (eBw) {}
    }
    setBootProgress(100);

    setTimeout(function () {
      var bs = document.getElementById("boot-screen");
      if (bs) {
        bs.classList.add("fade-out");
        setTimeout(function () { bs.classList.add("hidden"); }, 380);
      }
      var menuActive = !!(window.CMR.Menus && window.CMR.Menus.isMenuOpen && window.CMR.Menus.isMenuOpen());
      var hud = document.getElementById("hud-root");
      if (hud && !menuActive) hud.classList.remove("hidden");
    }, 320);
  }

  window.addEventListener("DOMContentLoaded", boot);
})();
