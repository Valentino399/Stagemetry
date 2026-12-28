// ==========================================================
// Stagemetry v5.6 — Carrusel de tramos (piezas sin DOM)
// Reglas y dibujos que usa el selector de Tramo rápido y Contrarreloj:
// qué cinta lleva cada tarjeta, cómo se nombra la superficie y el clima,
// qué tramos entran en cada país y el póster vertical con el trazado.
// ==========================================================
(function () {
  "use strict";
  window.CMR = window.CMR || {};

  var COUNTRY_TABS = [
    ["all", "TODOS"], ["argentina", "AR"], ["finland", "FI"],
    ["sweden", "SE"], ["spain", "ES"], ["monaco", "MC"],
    ["uk", "UK"], ["japan", "JP"], ["usa", "US"],
    ["australia", "AU"], ["greece", "GR"], ["germany", "DE"],
    ["portugal", "PT"], ["italy", "IT"],
    ["circuit", "PISTA"]
  ];
  var SURFACES = { gravel: "TIERRA", tarmac: "ASFALTO", snow: "NIEVE" };
  var WEATHER_SHORT = {
    day: "DESPEJADO", sunset: "ATARDECER", overcast: "NUBLADO",
    rain: "LLUVIA", snowfall: "NEVANDO", night: "NOCHE",
    fog: "NEBLINA", storm: "TORMENTA", snowy: "NEVADO"
  };
  var MAX_POINTS = 110;

  function surfaceLabel(surface) { return SURFACES[surface] || "MIXTA"; }
  function weatherShort(id, fallback) {
    if (WEATHER_SHORT[id]) return WEATHER_SHORT[id];
    var SD = window.CMR.StageData;
    if (SD && SD.getWeather) {
      var w = SD.getWeather(id);
      if (w && w.name) return w.name;
    }
    return fallback || String(id || "").toUpperCase();
  }

  // v5.19 — Cinta de la esquina: SIEMPRE muestra el tipo de entorno real (nunca "LARGO")!
  var ENV_RIBBONS = {
    finland:   { text: "BOSQUE",       cls: "forest" },
    sweden:    { text: "BOSQUE NIEVE", cls: "snow" },
    uk:        { text: "CAMPIÑA",      cls: "wales" },
    usa:       { text: "CAÑÓN",        cls: "canyon" },
    australia: { text: "OUTBACK",      cls: "outback" },
    spain:     { text: "MONTAÑA",      cls: "mountain" },
    monaco:    { text: "ALPES",        cls: "alpine" },
    argentina: { text: "SIERRAS",      cls: "sierra" },
    greece:    { text: "ÁRIDO",        cls: "arid" },
    japan:     { text: "BOSQUE",       cls: "cedar" },
    germany:   { text: "VIÑEDOS",      cls: "vineyard" },
    portugal:  { text: "EUCALIPTOS",   cls: "outback" },
    italy:     { text: "CERDEÑA",      cls: "arid" },
    circuit:   { text: "CIRCUITO",     cls: "circuit" }
  };

  function resolveEnvRibbon(stage) {
    if (!stage) return { text: "PRUEBAS", cls: "" };
    if (stage.isCircuit || stage.closed) return { text: "CIRCUITO", cls: "circuit" };
    if (stage.urban) return { text: "URBANO", cls: "urban" };
    var id = String(stage.baseStageId || stage.id || "");
    if (stage.country === "spain") {
      if (id === "es_ss2") return { text: "COSTA", cls: "coast" };
      if (stage.deepForest) return { text: "BOSQUE", cls: "forest" };
      return { text: "MONTAÑA", cls: "mountain" };
    }
    if (stage.country === "sweden") return { text: "BOSQUE NIEVE", cls: "snow" };
    if (stage.country === "usa") return { text: "CAÑÓN", cls: "canyon" };
    if (stage.country === "uk") return { text: "CAMPIÑA", cls: "wales" };
    if (stage.country === "japan") return { text: "BOSQUE", cls: "cedar" };
    if (stage.deepForest) return { text: "BOSQUE", cls: "forest" };
    return ENV_RIBBONS[stage.country] || { text: "RALLY", cls: "" };
  }

  function ribbonFor(stage) {
    return resolveEnvRibbon(stage).text;
  }

  function ribbonClassFor(stage) {
    return resolveEnvRibbon(stage).cls;
  }

  function filterStages(stages, country) {
    var out = [];
    for (var i = 0; i < (stages || []).length; i++) {
      if (!country || country === "all" || stages[i].country === country) out.push(stages[i]);
    }
    return out;
  }

  // Tarjeta vecina: se frena en las puntas, no da la vuelta.
  function step(ids, currentId, delta) {
    if (!ids || !ids.length) return currentId;
    var i = ids.indexOf(currentId);
    if (i < 0) return ids[0];
    var n = Math.max(0, Math.min(ids.length - 1, i + delta));
    return ids[n];
  }

  function counter(ids, currentId) {
    var i = ids ? ids.indexOf(currentId) : -1;
    function two(v) { return (v < 10 ? "0" : "") + v; }
    return two(i + 1) + "/" + two(ids ? ids.length : 0);
  }

  function thin(pts) {
    if (pts.length <= MAX_POINTS) return pts.slice();
    var out = [], stepF = (pts.length - 1) / (MAX_POINTS - 1);
    for (var i = 0; i < MAX_POINTS; i++) out.push(pts[Math.round(i * stepF)]);
    return out;
  }

  var svgCache = {};

  // Póster vertical 200x250: trazado arriba (girado si el tramo es apaisado) y perfil de alturas abajo.
  function posterSvg(stage) {
    if (!stage || !stage.controlPoints || stage.controlPoints.length < 4) {
      return '<svg viewBox="0 0 200 250" preserveAspectRatio="xMidYMid meet" fill="none" aria-hidden="true">' +
        '<rect x="46" y="60" width="108" height="96" rx="48" stroke="#ffffff" stroke-width="3"/>' +
        '<rect x="70" y="84" width="60" height="48" rx="24" stroke="rgba(255,255,255,0.35)" stroke-width="2"/>' +
        '<circle cx="100" cy="60" r="4.5" fill="#22c55e"/><circle cx="100" cy="156" r="4.5" fill="#e02828"/>' +
        '<line x1="14" y1="238" x2="186" y2="238" stroke="rgba(255,255,255,0.4)" stroke-width="1.4"/></svg>';
    }
    if (stage.id && svgCache[stage.id]) return svgCache[stage.id];

    var all = stage.controlPoints;
    var iStart = Math.min(3, all.length - 1), iEnd = Math.max(0, all.length - 7);
    var pts = thin(all);
    var minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity, minY = Infinity, maxY = -Infinity, i;
    for (i = 0; i < all.length; i++) {
      var p = all[i];
      if (p.x < minX) minX = p.x; if (p.x > maxX) maxX = p.x;
      if (p.z < minZ) minZ = p.z; if (p.z > maxZ) maxZ = p.z;
      if (p.y < minY) minY = p.y; if (p.y > maxY) maxY = p.y;
    }
    var spanX = Math.max(10, maxX - minX), spanZ = Math.max(10, maxZ - minZ), spanY = Math.max(4, maxY - minY);
    var turned = spanX > spanZ * 1.1;                 // el póster es alto: el lado largo va de pie
    var w = turned ? spanZ : spanX, h = turned ? spanX : spanZ;
    var MAP_W = 164, MAP_H = 158, MAP_X = 18, MAP_Y = 14;
    var sc = Math.min(MAP_W / w, MAP_H / h);
    var ox = MAP_X + (MAP_W - w * sc) * 0.5, oy = MAP_Y + (MAP_H - h * sc) * 0.5;
    function mapPt(q) {
      var a = turned ? (q.z - minZ) : (q.x - minX);
      var b = turned ? (maxX - q.x) : (q.z - minZ);
      return [(ox + a * sc).toFixed(1), (oy + b * sc).toFixed(1)];
    }
    var line = [], elev = [];
    for (i = 0; i < pts.length; i++) {
      var m = mapPt(pts[i]);
      line.push(m[0] + "," + m[1]);
      var ex = 14 + (i / (pts.length - 1)) * 172;
      var ey = 234 - ((pts[i].y - minY) / spanY) * 34;
      elev.push(ex.toFixed(1) + "," + ey.toFixed(1));
    }
    var isCirc = !!(stage.isCircuit || stage.closed);
    var s = mapPt(all[isCirc ? 0 : iStart]), e = mapPt(all[iEnd]);
    var trackTag = isCirc ? 'polygon' : 'polyline';
    var markers = isCirc
      ? '<circle class="sc-start" cx="' + s[0] + '" cy="' + s[1] + '" r="5.5" fill="#ffffff" stroke="#e02828" stroke-width="2"/>'
      : '<circle class="sc-start" cx="' + s[0] + '" cy="' + s[1] + '" r="5" fill="#22c55e" stroke="#0b0d10" stroke-width="1.5"/><circle class="sc-end" cx="' + e[0] + '" cy="' + e[1] + '" r="5" fill="#e02828" stroke="#0b0d10" stroke-width="1.5"/>';
    var svg = [
      '<svg viewBox="0 0 200 250" preserveAspectRatio="xMidYMid meet" fill="none" aria-hidden="true">',
      '<' + trackTag + ' points="' + line.join(" ") + '" stroke="rgba(0,0,0,0.45)" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>',
      '<' + trackTag + ' points="' + line.join(" ") + '" stroke="#ffffff" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/>',
      markers,
      '<polyline points="14,240 ' + elev.join(" ") + ' 186,240" fill="rgba(255,255,255,0.10)"/>',
      '<polyline points="' + elev.join(" ") + '" stroke="rgba(255,255,255,0.55)" stroke-width="1.4" stroke-linejoin="round"/>',
      '</svg>'
    ].join("");
    if (stage.id) svgCache[stage.id] = svg;
    return svg;
  }

  window.CMR.StageCarousel = {
    COUNTRY_TABS: COUNTRY_TABS,
    surfaceLabel: surfaceLabel,
    weatherShort: weatherShort,
    ribbonFor: ribbonFor,
    ribbonClassFor: ribbonClassFor,
    filterStages: filterStages,
    step: step,
    counter: counter,
    posterSvg: posterSvg
  };
})();
