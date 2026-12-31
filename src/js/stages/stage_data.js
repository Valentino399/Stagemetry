/* ==========================================================
   CMR 04 PRO v3 — Generador Realista de Carreteras de Rally
   - Reconstruye carreteras con geometría orgánica realista:
     * Clotoides asimétricas (curvas que abren/cierran progresivamente)
     * Enlazadas irregulares (`compound`) sin ondas sinusoidales repetidas
     * Horquillas naturales asimétricas (`real_hairpin`) con ápice ensanchado
     * Rectas con micro-desviaciones naturales (`straight` con `wander`)
     * Cambios de rasante, crestas y depresiones orgánicas (`crest`, `kink`)
     * Ancho variable (`width`), peraltes/contraperaltes (`camber`),
       roderas (`rutDepth`), cortes de roca (`rockCut`) y valles (`valley`)
   - 100% retrocompatible con segmentos legados (`s_bends`, `hairpin`,
     `jump`, `sweep`, `chicane`, `bridge`, `tunnel`) y `manifest.js`.
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var WEATHERS = {
    day: {
      id: "day", name: "DÍA · DESPEJADO", time: "day", cond: "clear",
      skyColor: 0x8eb7de, fogColor: 0xc5dff5, fogDensity: 0.0019,
      sunColor: 0xfff3dc, sunIntensity: 1.62, hemiSky: 0xc8e0f6, hemiGround: 0x5c4a38, hemiIntensity: 0.56,
      exposure: 1.04, precip: "none", intensity: 0, surfaceMode: "dry", gripMult: 1.00, autoLights: false,
      lightning: false, windMult: 1.0, lampOpacity: 0.16, lampScale: 1.8
    },
    sunset: {
      id: "sunset", name: "ATARDECER · DESPEJADO", time: "sunset", cond: "clear",
      skyColor: 0xd67c4b, fogColor: 0xd98759, fogDensity: 0.0024,
      sunColor: 0xffa054, sunIntensity: 1.42, hemiSky: 0xffb884, hemiGround: 0x382420, hemiIntensity: 0.56,
      exposure: 1.04, precip: "none", intensity: 0, surfaceMode: "dry", gripMult: 0.99, autoLights: false,
      lightning: false, windMult: 1.0, lampOpacity: 0.55, lampScale: 3.0
    },
    overcast: {
      id: "overcast", name: "DÍA · NUBLADO", time: "day", cond: "overcast",
      skyColor: 0x8795a6, fogColor: 0xaab7c4, fogDensity: 0.0030,
      sunColor: 0xdce4ee, sunIntensity: 0.90, hemiSky: 0xc0cdd9, hemiGround: 0x40484e, hemiIntensity: 0.78,
      exposure: 0.98, precip: "none", intensity: 0, surfaceMode: "dry", gripMult: 0.96, autoLights: false,
      lightning: false, windMult: 1.1, lampOpacity: 0.35, lampScale: 2.4
    },
    rain: {
      id: "rain", name: "DÍA · LLUVIA", time: "day", cond: "rain",
      skyColor: 0x4b5969, fogColor: 0x5c6d7f, fogDensity: 0.0042,
      sunColor: 0xaabed4, sunIntensity: 0.70, hemiSky: 0x8aa0b5, hemiGround: 0x242c34, hemiIntensity: 0.72,
      exposure: 0.96, precip: "rain", intensity: 1, surfaceMode: "rain", gripMult: 0.87, autoLights: true,
      lightning: false, windMult: 1.4, lampOpacity: 0.62, lampScale: 3.1
    },
    snowfall: {
      id: "snowfall", name: "DÍA · NEVANDO", time: "day", cond: "snow",
      skyColor: 0xc2d5e6, fogColor: 0xc0d6e8, fogDensity: 0.0030,
      sunColor: 0xeaf4ff, sunIntensity: 0.98, hemiSky: 0x9ec4e8, hemiGround: 0x455c78, hemiIntensity: 0.62,
      exposure: 0.94, precip: "snow", intensity: 1, surfaceMode: "snow", gripMult: 0.88, autoLights: true,
      lightning: false, windMult: 1.4, lampOpacity: 0.28, lampScale: 2.1
    },
    night: {
      id: "night", name: "NOCHE · DESPEJADO", time: "night", cond: "clear",
      skyColor: 0x090e1a, fogColor: 0x071020, fogDensity: 0.0046,
      sunColor: 0x5d7bb0, sunIntensity: 0.36, hemiSky: 0x20365c, hemiGround: 0x060910, hemiIntensity: 0.26,
      exposure: 0.96, precip: "none", intensity: 0, surfaceMode: "dry", gripMult: 0.96, autoLights: true,
      lightning: false, windMult: 1.0, lampOpacity: 0.88, lampScale: 4.0
    }
  };

  var TIME_ORDER = ["day", "sunset", "night"];
  var COND_ORDER = ["clear", "overcast", "fog", "rain", "storm", "snowy", "snow"];
  var TIME_LABELS = { day: "DÍA", sunset: "ATARDECER", night: "NOCHE" };
  var COND_LABELS = {
    clear: "DESPEJADO", overcast: "NUBLADO", fog: "NEBLINA",
    rain: "LLUVIA", storm: "TORMENTA", snowy: "NEVADO", snow: "NEVANDO"
  };

  var LEGACY_PARSE = {
    day:      { time: "day",    cond: "clear" },
    sunset:   { time: "sunset", cond: "clear" },
    overcast: { time: "day",    cond: "overcast" },
    rain:     { time: "day",    cond: "rain" },
    snowfall: { time: "day",    cond: "snow" },
    night:    { time: "night",  cond: "clear" },
    fog:      { time: "day",    cond: "fog" },
    storm:    { time: "day",    cond: "storm" },
    blizzard: { time: "day",    cond: "storm" },
    snowy:    { time: "day",    cond: "snowy" }
  };

  function parseWeather(idOrObj) {
    if (idOrObj && typeof idOrObj === "object") {
      if (idOrObj.time && idOrObj.cond) {
        return {
          time: TIME_LABELS[idOrObj.time] ? idOrObj.time : "day",
          cond: COND_LABELS[idOrObj.cond] ? idOrObj.cond : "clear"
        };
      }
      idOrObj = idOrObj.id || "day";
    }
    var s = String(idOrObj || "day").toLowerCase().trim();
    if (LEGACY_PARSE[s]) return { time: LEGACY_PARSE[s].time, cond: LEGACY_PARSE[s].cond };
    var parts = s.split("_");
    if (parts.length >= 2) {
      var t = TIME_LABELS[parts[0]] ? parts[0] : "day";
      var c = parts[1];
      if (c === "snowfall") c = "snow";
      if (c === "blizzard") c = "storm";
      if (!COND_LABELS[c]) c = "clear";
      return { time: t, cond: c };
    }
    return { time: "day", cond: "clear" };
  }

  function composeWeather(time, cond) {
    var t = TIME_LABELS[time] ? time : "day";
    var c = cond === "snowfall" ? "snow" : (cond === "blizzard" ? "storm" : cond);
    if (!COND_LABELS[c]) c = "clear";
    if (t === "day" && c === "clear") return "day";
    if (t === "sunset" && c === "clear") return "sunset";
    if (t === "day" && c === "overcast") return "overcast";
    if (t === "day" && c === "rain") return "rain";
    if (t === "day" && c === "snow") return "snowfall";
    if (t === "night" && c === "clear") return "night";
    return t + "_" + c;
  }

  function blendHexW(a, b, k) {
    var ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
    var br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
    var r = Math.round(ar + (br - ar) * k);
    var g = Math.round(ag + (bg - ag) * k);
    var bl = Math.round(ab + (bb - ab) * k);
    return (r << 16) | (g << 8) | bl;
  }

  var weatherCache = {};
  function getWeather(id, countryId) {
    var parsed = parseWeather(id);
    var t = parsed.time, c = parsed.cond;
    var isSnowCountry = !!(countryId && COUNTRIES[countryId] && COUNTRIES[countryId].surface === "snow");
    var isBlizzard = (c === "storm" && isSnowCountry);
    var canonical = composeWeather(t, c);
    var cacheKey = canonical + (isBlizzard ? "#bliz" : "");
    if (weatherCache[cacheKey]) return weatherCache[cacheKey];

    var base = WEATHERS[t] || WEATHERS.day;
    var w = Object.assign({}, base, {
      id: canonical,
      time: t,
      cond: c,
      name: TIME_LABELS[t] + " · " + (isBlizzard ? "TORMENTA (NIEVE)" : COND_LABELS[c]),
      shortName: COND_LABELS[c],
      precip: "none",
      intensity: 0,
      surfaceMode: "dry",
      isStorm: false,
      lightning: false,
      windMult: 1.0
    });

    if (WEATHERS[canonical] && !isBlizzard) {
      Object.assign(w, WEATHERS[canonical]);
    } else if (c === "overcast") {
      w.fogColor = blendHexW(base.fogColor, t === "night" ? 0x101824 : 0x9aa7b4, t === "night" ? 0.55 : 0.68);
      w.skyColor = w.fogColor;
      w.fogDensity = base.fogDensity * (t === "night" ? 1.18 : 1.55);
      w.sunIntensity = base.sunIntensity * 0.56;
      w.sunColor = blendHexW(base.sunColor, 0xd8e0e8, 0.55);
      w.hemiSky = blendHexW(base.hemiSky, t === "night" ? 0x263448 : 0xc0cdd9, 0.65);
      w.hemiIntensity = base.hemiIntensity * (t === "night" ? 1.05 : 1.32);
      w.exposure = base.exposure - 0.04;
      w.gripMult = 0.96;
      w.lampOpacity = Math.min(0.95, base.lampOpacity + 0.18);
      w.lampScale = base.lampScale + 0.5;
      w.windMult = 1.12;
    } else if (c === "fog") {
      w.fogColor = blendHexW(base.fogColor, t === "night" ? 0x16202c : (t === "sunset" ? 0xc8a48e : 0xc6d0d8), t === "night" ? 0.60 : 0.78);
      w.skyColor = w.fogColor;
      w.fogDensity = (t === "night") ? 0.0115 : 0.0098;
      w.sunIntensity = base.sunIntensity * 0.48;
      w.sunColor = blendHexW(base.sunColor, 0xe4eaf0, 0.65);
      w.hemiSky = blendHexW(base.hemiSky, t === "night" ? 0x2c3a4c : 0xd4dde4, 0.72);
      w.hemiIntensity = base.hemiIntensity * 1.25;
      w.exposure = base.exposure - 0.05;
      w.gripMult = 0.95;
      w.autoLights = true;
      w.lampOpacity = Math.min(0.98, base.lampOpacity + 0.34);
      w.lampScale = base.lampScale + 1.2;
    } else if (c === "rain") {
      w.fogColor = blendHexW(base.fogColor, t === "night" ? 0x09111c : 0x526476, t === "night" ? 0.65 : 0.78);
      w.skyColor = w.fogColor;
      w.fogDensity = (t === "night") ? 0.0068 : 0.0044;
      w.sunIntensity = base.sunIntensity * 0.44;
      w.sunColor = blendHexW(base.sunColor, 0xa8bcd2, 0.65);
      w.hemiSky = blendHexW(base.hemiSky, t === "night" ? 0x1b2c44 : 0x849ab0, 0.70);
      w.hemiGround = blendHexW(base.hemiGround, 0x182028, 0.55);
      w.hemiIntensity = base.hemiIntensity * (t === "night" ? 0.95 : 1.22);
      w.exposure = base.exposure - 0.08;
      w.precip = "rain"; w.intensity = 1; w.surfaceMode = "rain";
      w.gripMult = 0.87; w.autoLights = true; w.windMult = 1.45;
      w.lampOpacity = Math.min(0.96, base.lampOpacity + 0.36);
      w.lampScale = base.lampScale + 1.1;
    } else if (c === "storm") {
      if (isBlizzard) {
        w.fogColor = blendHexW(base.fogColor, t === "night" ? 0x142030 : 0xc6d6e6, t === "night" ? 0.68 : 0.85);
        w.skyColor = w.fogColor;
        w.fogDensity = (t === "night") ? 0.0096 : 0.0082;
        w.sunIntensity = base.sunIntensity * 0.38;
        w.sunColor = blendHexW(base.sunColor, 0xdceaff, 0.75);
        w.hemiSky = blendHexW(base.hemiSky, t === "night" ? 0x263a56 : 0xd0e2f2, 0.78);
        w.hemiIntensity = base.hemiIntensity * 1.15;
        w.exposure = base.exposure - 0.08;
        w.precip = "snow"; w.intensity = 2; w.surfaceMode = "snow";
        w.isStorm = true; w.lightning = false; w.windMult = 2.6;
        w.gripMult = 0.82; w.autoLights = true;
      } else {
        w.fogColor = blendHexW(base.fogColor, t === "night" ? 0x050a12 : 0x2a3644, t === "night" ? 0.75 : 0.86);
        w.skyColor = w.fogColor;
        w.fogDensity = (t === "night") ? 0.0086 : 0.0068;
        w.sunIntensity = base.sunIntensity * 0.24;
        w.sunColor = 0x8ea4be;
        w.hemiSky = t === "night" ? 0x101c2e : 0x526478;
        w.hemiGround = 0x10161c;
        w.hemiIntensity = base.hemiIntensity * (t === "night" ? 0.82 : 1.05);
        w.exposure = base.exposure - 0.14;
        w.precip = "rain"; w.intensity = 2; w.surfaceMode = "rain";
        w.isStorm = true; w.lightning = true; w.windMult = 2.4;
        w.gripMult = 0.81; w.autoLights = true;
      }
      w.lampOpacity = 0.96;
      w.lampScale = Math.max(base.lampScale, 3.8);
    } else if (c === "snowy") {
      w.fogColor = blendHexW(base.fogColor, t === "night" ? 0x0d1a2e : 0xcce0f0, t === "night" ? 0.45 : 0.45);
      w.skyColor = w.fogColor;
      w.fogDensity = base.fogDensity * 1.12;
      w.sunIntensity = base.sunIntensity * 0.92;
      w.hemiSky = blendHexW(base.hemiSky, t === "night" ? 0x2a446c : 0xd4e8fa, 0.50);
      w.hemiGround = blendHexW(base.hemiGround, t === "night" ? 0x1c2c42 : 0x7a92ac, 0.65);
      w.hemiIntensity = base.hemiIntensity * 1.08;
      w.exposure = base.exposure - (t === "night" ? 0.0 : 0.06);
      w.precip = "none"; w.intensity = 0; w.surfaceMode = "snow";
      w.gripMult = 0.90; w.autoLights = (t === "night");
      w.windMult = 1.05;
    } else if (c === "snow") {
      w.fogColor = blendHexW(base.fogColor, t === "night" ? 0x0e1c30 : 0xc0d6e8, t === "night" ? 0.60 : 0.72);
      w.skyColor = w.fogColor;
      w.fogDensity = (t === "night") ? 0.0066 : 0.0036;
      w.sunIntensity = base.sunIntensity * 0.60;
      w.sunColor = blendHexW(base.sunColor, 0xeaf4ff, 0.70);
      w.hemiSky = blendHexW(base.hemiSky, t === "night" ? 0x284062 : 0xaecce8, 0.68);
      w.hemiGround = blendHexW(base.hemiGround, t === "night" ? 0x182638 : 0x5c7490, 0.65);
      w.hemiIntensity = base.hemiIntensity * 1.12;
      w.exposure = base.exposure - (t === "night" ? 0.02 : 0.08);
      w.precip = "snow"; w.intensity = 1; w.surfaceMode = "snow";
      w.gripMult = 0.88; w.autoLights = true; w.windMult = 1.45;
      w.lampOpacity = Math.min(0.95, base.lampOpacity + 0.22);
      w.lampScale = base.lampScale + 0.7;
    }

    weatherCache[cacheKey] = w;
    return w;
  }

  var COUNTRIES = {
    finland: {
      id: "finland", name: "FINLANDIA", flag: "FI",
      surface: "gravel", setupPreset: "gravel",
      terrainTint: [0.34, 0.48, 0.26], shoulderTint: [0.58, 0.45, 0.28],
      treeStyle: "nordic", edgeStyle: "stakes",
      roadHalfWidth: 5.9, wallLimit: 14.5
    },
    spain: {
      id: "spain", name: "ESPAÑA", flag: "ES",
      surface: "tarmac", setupPreset: "tarmac",
      terrainTint: [0.55, 0.48, 0.34], shoulderTint: [0.46, 0.42, 0.36],
      treeStyle: "mediterranean", edgeStyle: "guardrail",
      roadHalfWidth: 5.7, wallLimit: 8.6
    },
    sweden: {
      id: "sweden", name: "SUECIA", flag: "SE",
      surface: "snow", setupPreset: "snow",
      terrainTint: [0.68, 0.76, 0.85], shoulderTint: [0.76, 0.82, 0.89],
      treeStyle: "snow_pine", edgeStyle: "snowbank",
      roadHalfWidth: 5.6, wallLimit: 13.2
    },
    monaco: {
      id: "monaco", name: "RIVIERA ALPINA", flag: "MC",
      surface: "tarmac", setupPreset: "tarmac",
      terrainTint: [0.46, 0.50, 0.56], shoulderTint: [0.68, 0.74, 0.80],
      treeStyle: "alpine_dark", edgeStyle: "stonewall",
      roadHalfWidth: 5.1, wallLimit: 7.4
    },
    argentina: {
      id: "argentina", name: "ARGENTINA", flag: "AR",
      surface: "gravel", setupPreset: "gravel",
      terrainTint: [0.58, 0.52, 0.34], shoulderTint: [0.64, 0.52, 0.34],
      treeStyle: "cordoba_sierras", edgeStyle: "stakes",
      roadHalfWidth: 5.3, wallLimit: 13.8
    },
    uk: {
      id: "uk", name: "REINO UNIDO", flag: "UK",
      surface: "gravel", setupPreset: "gravel",
      terrainTint: [0.26, 0.40, 0.22], shoulderTint: [0.42, 0.36, 0.26],
      treeStyle: "nordic", edgeStyle: "stakes",
      roadHalfWidth: 5.0, wallLimit: 12.8
    },
    japan: {
      id: "japan", name: "JAPÓN", flag: "JP",
      surface: "tarmac", setupPreset: "tarmac",
      terrainTint: [0.24, 0.42, 0.24], shoulderTint: [0.38, 0.40, 0.34],
      treeStyle: "nordic", edgeStyle: "guardrail",
      roadHalfWidth: 4.95, wallLimit: 8.2
    },
    usa: {
      id: "usa", name: "EE.UU.", flag: "US",
      surface: "gravel", setupPreset: "gravel",
      terrainTint: [0.36, 0.46, 0.25], shoulderTint: [0.54, 0.42, 0.28],
      treeStyle: "nordic", edgeStyle: "stakes",
      roadHalfWidth: 5.2, wallLimit: 13.5
    },
    australia: {
      id: "australia", name: "AUSTRALIA", flag: "AU",
      surface: "gravel", setupPreset: "gravel",
      terrainTint: [0.64, 0.36, 0.22], shoulderTint: [0.72, 0.38, 0.22],
      treeStyle: "outback", edgeStyle: "stakes",
      roadHalfWidth: 5.3, wallLimit: 14.0
    },
    greece: {
      id: "greece", name: "GRECIA", flag: "GR",
      surface: "gravel", setupPreset: "gravel",
      terrainTint: [0.62, 0.54, 0.40], shoulderTint: [0.68, 0.58, 0.42],
      treeStyle: "mediterranean", edgeStyle: "stakes",
      roadHalfWidth: 5.05, wallLimit: 12.2
    },
    germany: {
      id: "germany", name: "ALEMANIA", flag: "DE",
      surface: "tarmac", setupPreset: "tarmac",
      terrainTint: [0.38, 0.50, 0.26], shoulderTint: [0.46, 0.44, 0.34],
      treeStyle: "nordic", edgeStyle: "guardrail",
      roadHalfWidth: 4.95, wallLimit: 8.4
    },
    portugal: {
      id: "portugal", name: "PORTUGAL", flag: "PT",
      surface: "gravel", setupPreset: "gravel",
      terrainTint: [0.58, 0.46, 0.30], shoulderTint: [0.66, 0.50, 0.32],
      treeStyle: "outback", edgeStyle: "stakes",
      roadHalfWidth: 5.0, wallLimit: 11.8
    },
    italy: {
      id: "italy", name: "ITALIA", flag: "IT",
      surface: "gravel", setupPreset: "gravel",
      terrainTint: [0.64, 0.54, 0.38], shoulderTint: [0.70, 0.58, 0.40],
      treeStyle: "mediterranean", edgeStyle: "stakes",
      roadHalfWidth: 4.5, wallLimit: 10.6
    },
    circuit: {
      id: "circuit", name: "CIRCUITO", flag: "CR",
      surface: "tarmac", setupPreset: "tarmac",
      terrainTint: [0.22, 0.46, 0.19], shoulderTint: [0.20, 0.44, 0.17],
      treeStyle: "nordic", edgeStyle: "circuit_kerb",
      roadHalfWidth: 7.4, wallLimit: 18.0
    }
  };

  function stageHash(n) {
    var x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }
  function stageSmoothstep(t) {
    var c = t < 0 ? 0 : (t > 1 ? 1 : t);
    return c * c * (3 - 2 * c);
  }

  function clothoidWeight(t, entryFrac, exitFrac, skew) {
    var e = Math.max(0.08, Math.min(0.45, entryFrac || 0.25));
    var x = Math.max(0.08, Math.min(0.45, exitFrac || 0.25));
    var wIn  = t < e ? stageSmoothstep(t / e) : 1.0;
    var wOut = t > (1 - x) ? stageSmoothstep((1 - t) / x) : 1.0;
    var base = Math.min(wIn, wOut);
    if (skew !== undefined && skew !== 0.5) {
      var asym = 0.65 + 0.70 * Math.exp(-Math.pow((t - skew) / 0.32, 2));
      return base * asym;
    }
    return base;
  }

  var activeBuildCountryId = "finland";
  var activeBuildSegLen = 220;
  var activeBuildUrban = false;

  // Perfil vertical estilo COLIN MCRAE RALLY 2005 (y suave/nivelado realista en tramos urbanos!)
  function evalElevationProfile(yStart, dy, f, seg, seedVal) {
    var s = stageSmoothstep(f);
    var y = yStart + dy * s;
    var isFlatStruct = (seg.type === "bridge" || seg.type === "tunnel");
    var wEnd = Math.sin(f * Math.PI);
    var wSmooth = wEnd * wEnd;

    var cRoll = activeBuildUrban ? 0.16
      : ((activeBuildCountryId === "finland") ? 1.50
      : (activeBuildCountryId === "argentina" ? 1.40
      : (activeBuildCountryId === "usa" ? 1.32
      : (activeBuildCountryId === "uk" ? 1.26
      : (activeBuildCountryId === "sweden" ? 1.24
      : (activeBuildCountryId === "greece" || activeBuildCountryId === "italy" ? 1.34
      : (activeBuildCountryId === "portugal" ? 1.38
      : (activeBuildCountryId === "australia" ? 1.22
      : (activeBuildCountryId === "monaco" || activeBuildCountryId === "japan" ? 1.15 : 0.88)))))))));

    if (!isFlatStruct && seg.crest) {
      var peakPos = seg.crestPos !== undefined ? seg.crestPos : 0.48;
      // Cresta más aguda para generar despegue real y sensación de rasante ciega!
      var width   = Math.min(0.15, (seg.crestWidth !== undefined ? seg.crestWidth : 0.20) * 0.72);
      var bell = Math.exp(-Math.pow((f - peakPos) / width, 2));
      y += seg.crest * 1.38 * bell * wEnd;
    }
    if (!isFlatStruct && seg.dip) {
      var dipPos = seg.dipPos !== undefined ? seg.dipPos : 0.52;
      var dipW   = Math.min(0.14, (seg.dipWidth !== undefined ? seg.dipWidth : 0.20) * 0.72);
      y -= seg.dip * 1.42 * Math.exp(-Math.pow((f - dipPos) / dipW, 2)) * wEnd;
    }

    var undul = seg.undulation !== undefined ? seg.undulation : 0.65;
    if (undul > 0 && !isFlatStruct) {
      // Subidas y bajadas rítmicas (longitud de onda ~85-130m) + lomas secundarias (~48m)
      var lenFactor = Math.max(0.75, Math.min(2.2, activeBuildSegLen / 170.0));
      var cycles1 = Math.max(1.5, activeBuildSegLen / 108.0);
      var cycles2 = Math.max(2.5, activeBuildSegLen / 54.0);
      var wave1 = Math.sin(f * Math.PI * cycles1 + seedVal) * 2.15;
      var wave2 = Math.sin(f * Math.PI * cycles2 + seedVal * 1.73) * 0.92;
      y += (wave1 + wave2) * Math.min(1.65, undul * 1.25) * cRoll * wEnd;

      // En rectas y curvas rápidas largas (>= 195m), sumar un salto (yump) o badén sorpresivo (desactivado en calles urbanas!)
      if (!activeBuildUrban && activeBuildSegLen >= 195 && !seg.crest && !seg.dip && (seg.type === "straight" || seg.type === "curve" || seg.type === "compound")) {
        var hSeed = Math.sin(seedVal * 19.37) * 43758.5453;
        hSeed -= Math.floor(hSeed);
        var featPos = 0.36 + hSeed * 0.30;
        var featW = Math.max(0.065, Math.min(0.115, 22.0 / Math.max(120, activeBuildSegLen)));
        var featBell = Math.exp(-Math.pow((f - featPos) / featW, 2));
        if (hSeed > 0.38) {
          // Rasante con salto natural (+2.4m a +4.1m en 22m!)
          y += (2.3 + (hSeed - 0.38) * 2.9) * cRoll * featBell * wSmooth;
        } else {
          // Badén / compresión profunda (-1.8m a -3.0m) seguida de pequeña rampa!
          var kickerBell = Math.exp(-Math.pow((f - (featPos + featW * 1.35)) / (featW * 0.85), 2));
          y += (-2.2 * featBell + 1.15 * kickerBell) * cRoll * wSmooth;
        }
      }
      // Evitar pendientes extremas imposibles sin quitar el vértigo
      if (lenFactor < 0) y += 0;
    }
    return y;
  }

  function buildParametricStage(segments, metaOpts) {
    var opts = metaOpts || {};
    var seed = opts.seed || 77;
    var countryObj = COUNTRIES[opts.country] || COUNTRIES.finland;
    activeBuildCountryId = countryObj.id;
    activeBuildUrban = !!(metaOpts && metaOpts.urban);
    var baseHW = (opts.baseHalfWidth !== undefined) ? opts.baseHalfWidth : (countryObj.roadHalfWidth || 5.8);

    var raw = [
      [0, 0, -135, baseHW + 0.5, 0, 0.0, 1.0],
      [0, 0,  -90, baseHW + 0.4, 0, 0.0, 1.0],
      [0, 0,  -45, baseHW + 0.2, 0, 0.0, 1.0],
      [0, 0,    0, baseHW,       0, 0.0, 1.0]
    ];
    var startCtrlIdx = 3;
    var x = 0, y = 0, z = 0, hdg = 0;

    var launchSteps = 3;
    for (var ls = 1; ls <= launchSteps; ls++) {
      var lf = ls / launchSteps;
      hdg += 0.012 * Math.sin(seed + ls);
      x += Math.sin(hdg) * 32;
      z += Math.cos(hdg) * 32;
      y += 0.20 * lf;
      raw.push([x, y, z, baseHW, 0, 0.18, 1.0]);
    }

    var records = [];

    for (var s = 0; s < segments.length; s++) {
      var seg = segments[s];
      var sIdx = raw.length - 1;
      var type = seg.type;
      var L = seg.length || 220;
      activeBuildSegLen = L;
      var dy = seg.dy || 0;
      var baseY = y;
      // v5.5 — Un tramo derivado conserva la semilla del sector original (mismo ancho y misma horquilla)
      var segSeed = seed * 0.37 + ((seg._seedIdx !== undefined) ? seg._seedIdx : s) * 4.19;

      var segHW = seg.width !== undefined
        ? seg.width * 0.5
        : baseHW * (0.91 + stageHash(segSeed + 1.3) * 0.19);
      if (type === "bridge") segHW = Math.min(segHW, baseHW * 0.78);
      if (type === "tunnel") segHW = Math.min(segHW, baseHW * 0.94);

      var stepTarget = (type === "real_hairpin" || type === "hairpin" || type === "chicane") ? 18
        : (type === "curve" || type === "compound" || type === "kink" || type === "crest") ? 22
        : 42;
      var n = Math.max(4, Math.round(L / stepTarget));
      var stepL = L / n;

      if (type === "curve" || type === "kink" || type === "crest") {
        var totalTurn = (seg.turn || 0) * (Math.PI / 180);
        var entryF = seg.entry !== undefined ? seg.entry : 0.26;
        var exitF  = seg.exit  !== undefined ? seg.exit  : 0.28;
        var skew   = seg.tightens ? 0.68 : (seg.opens ? 0.32 : (seg.apexPos || 0.50));
        var weights = [], wSum = 0;
        for (var k = 1; k <= n; k++) {
          var wk = clothoidWeight((k - 0.5) / n, entryF, exitF, skew);
          weights.push(wk);
          wSum += wk;
        }
        var maxCamber = seg.camber !== undefined
          ? seg.camber * (Math.PI / 180)
          : Math.max(-0.08, Math.min(0.10, -Math.sign(totalTurn) * Math.min(0.08, Math.abs(totalTurn) * 0.052)));

        for (var k = 1; k <= n; k++) {
          var f = k / n;
          hdg += wSum > 1e-5 ? totalTurn * (weights[k - 1] / wSum) : 0;
          x += Math.sin(hdg) * stepL;
          z += Math.cos(hdg) * stepL;
          var cy = evalElevationProfile(baseY, dy, f, seg, segSeed);
          var locW = segHW + Math.sin(f * Math.PI) * (seg.apexWiden || 0) + (stageHash(segSeed + k * 0.7) - 0.5) * 0.30;
          var locCamber = maxCamber * Math.sin(f * Math.PI);
          raw.push([x, cy, z, locW, locCamber, seg.rutDepth ?? 0.34, seg.gripVar ?? 1.0]);
        }
        y = baseY + dy;

      } else if (type === "compound") {
        var parts = Array.isArray(seg.parts) && seg.parts.length > 0
          ? seg.parts
          : [{ frac: 0.44, turn: 36 }, { frac: 0.56, turn: -48 }];
        var fracSum = 0;
        for (var p0 = 0; p0 < parts.length; p0++) fracSum += (parts[p0].frac || 1);

        var accF = 0;
        for (var pi = 0; pi < parts.length; pi++) {
          var pt = parts[pi];
          var pFrac = (pt.frac || 1) / fracSum;
          var pLen = L * pFrac;
          var pn = Math.max(3, Math.round(pLen / 20));
          var pStep = pLen / pn;
          var pTurn = (pt.turn || 0) * (Math.PI / 180);
          var pSkew = pt.tightens ? 0.68 : (pt.opens ? 0.34 : 0.50);
          var pw = [], pwSum = 0;
          for (var j = 1; j <= pn; j++) {
            var wj = clothoidWeight((j - 0.5) / pn, 0.22, 0.22, pSkew);
            pw.push(wj); pwSum += wj;
          }
          var pCamber = pt.camber !== undefined
            ? pt.camber * (Math.PI / 180)
            : -Math.sign(pTurn) * Math.min(0.08, Math.abs(pTurn) * 0.05);

          for (var j = 1; j <= pn; j++) {
            var fGlobal = accF + (j / pn) * pFrac;
            hdg += pwSum > 1e-5 ? pTurn * (pw[j - 1] / pwSum) : 0;
            x += Math.sin(hdg) * pStep;
            z += Math.cos(hdg) * pStep;
            var cyC = evalElevationProfile(baseY, dy, fGlobal, seg, segSeed);
            var wC = (pt.width ? pt.width * 0.5 : segHW) + (stageHash(segSeed + pi * 11 + j) - 0.5) * 0.30;
            raw.push([x, cyC, z, wC, pCamber * Math.sin((j / pn) * Math.PI), pt.rutDepth ?? (seg.rutDepth ?? 0.38), pt.gripVar ?? 1.0]);
          }
          accF += pFrac;
        }
        y = baseY + dy;

      } else if (type === "real_hairpin" || type === "hairpin") {
        var sideH = (seg.side || 1) >= 0 ? 1 : -1;
        var totalA = (seg.angle || (126 + stageHash(segSeed) * 28)) * (Math.PI / 180) * sideH;
        var hSkew = seg.apexPos !== undefined ? seg.apexPos : (0.42 + stageHash(segSeed + 2.1) * 0.16);
        var hn = Math.max(7, Math.round(L / 18));
        var hStep = Math.max(16, L / hn);
        var hwArr = [], hwSum = 0;
        for (var h = 1; h <= hn; h++) {
          var wh = clothoidWeight((h - 0.5) / hn, 0.18, 0.24, hSkew);
          hwArr.push(wh); hwSum += wh;
        }
        var apexExtraW = seg.apexWiden !== undefined ? seg.apexWiden : (1.15 + stageHash(segSeed + 5.0) * 0.80);
        var hpCamber = seg.camber !== undefined ? seg.camber * (Math.PI / 180) : (-sideH * 0.06);

        for (var h = 1; h <= hn; h++) {
          var fh = h / hn;
          hdg += totalA * (hwArr[h - 1] / hwSum);
          x += Math.sin(hdg) * hStep;
          z += Math.cos(hdg) * hStep;
          var cyH = evalElevationProfile(baseY, dy, fh, seg, segSeed);
          var wH = segHW + Math.sin(fh * Math.PI) * apexExtraW;
          raw.push([x, cyH, z, wH, hpCamber * Math.sin(fh * Math.PI), seg.rutDepth ?? 0.52, seg.gripVar ?? 0.96]);
        }
        y = baseY + dy;

      } else if (type === "straight" || type === "bridge" || type === "tunnel" || type === "sweep") {
        var turnRad = (seg.turn || 0) * (Math.PI / 180);
        var wanderAmp = (type === "straight" && seg.wander !== 0)
          ? ((seg.wander || 2.6) * Math.PI / 180)
          : 0;
        var baseHs = hdg;
        var prevWander = 0;
        for (var k = 1; k <= n; k++) {
          var fs = k / n;
          var curWander = wanderAmp * Math.sin(fs * Math.PI * 2 + segSeed) * Math.sin(fs * Math.PI);
          hdg += (turnRad / n) + (curWander - prevWander);
          prevWander = curWander;
          x += Math.sin(hdg) * stepL;
          z += Math.cos(hdg) * stepL;
          var cyS = (type === "bridge")
            ? (baseY + dy * fs + Math.sin(fs * Math.PI) * 0.42)
            : evalElevationProfile(baseY, dy, fs, seg, segSeed);
          var cS = (type === "bridge" || type === "tunnel")
            ? 0
            : (seg.camber !== undefined
                ? seg.camber * (Math.PI / 180) * Math.sin(fs * Math.PI)
                : (-Math.sign(turnRad) * Math.min(0.075, Math.abs(turnRad) * 0.045) * Math.sin(fs * Math.PI)));
          raw.push([x, cyS, z, segHW, cS, (type === "bridge" || type === "tunnel") ? 0 : (seg.rutDepth ?? 0.26), seg.gripVar ?? 1.0]);
        }
        hdg = baseHs + turnRad;
        y = baseY + dy;

      } else if (type === "jump") {
        var crestH = Math.min(seg.crest || 6.2, 7.2);
        var turnJ = (seg.turn || 0) * (Math.PI / 180);
        var jn = Math.max(6, Math.round(L / 36));
        var stepJ = L / jn;
        var segJ = Object.assign({}, seg, { crest: crestH, crestPos: seg.crestPos || 0.46, crestWidth: seg.crestWidth || 0.22 });
        for (var j = 1; j <= jn; j++) {
          var fj = j / jn;
          hdg += turnJ / jn;
          x += Math.sin(hdg) * stepJ;
          z += Math.cos(hdg) * stepJ;
          raw.push([x, evalElevationProfile(baseY, dy, fj, segJ, segSeed), z, segHW, 0, 0.30, 1.0]);
        }
        y = baseY + dy;

      } else if (type === "s_bends") {
        var amp = (seg.amp || 36) * (Math.PI / 180);
        var cycles = seg.cycles || 2;
        var nS = Math.max(8, cycles * 6);
        var stepS = L / nS;
        var baseH = hdg;
        var turnS = (seg.turn || 0) * (Math.PI / 180);
        for (var m = 1; m <= nS; m++) {
          var fm = m / nS;
          var warpedF = fm + 0.08 * Math.sin(fm * Math.PI * 2 + segSeed);
          var envAmp = amp * (0.72 + 0.46 * stageHash(segSeed + Math.floor(fm * cycles * 2)));
          var wave = Math.sin(warpedF * Math.PI * 2 * cycles) * envAmp
                   + Math.sin(warpedF * Math.PI * 3.1 * cycles + segSeed) * (amp * 0.20);
          hdg = baseH + turnS * stageSmoothstep(fm) + wave * Math.sin(fm * Math.PI);
          x += Math.sin(hdg) * stepS;
          z += Math.cos(hdg) * stepS;
          var cyM = evalElevationProfile(baseY, dy, fm, seg, segSeed);
          var cambM = Math.max(-0.07, Math.min(0.07, -Math.cos(warpedF * Math.PI * 2 * cycles) * 0.05));
          raw.push([x, cyM, z, segHW + (stageHash(segSeed + m) - 0.5) * 0.40, cambM, 0.36, 1.0]);
        }
        hdg = baseH + turnS;
        y = baseY + dy;

      } else if (type === "chicane") {
        var sideC = (seg.side || 1) >= 0 ? 1 : -1;
        var turnC = (seg.turn || 0) * (Math.PI / 180);
        var angs = [sideC * 0.45, sideC * 0.68, -sideC * 0.62, -sideC * 0.28, 0.0];
        var stepC = L / angs.length;
        var baseHc = hdg;
        for (var c = 0; c < angs.length; c++) {
          var fc = (c + 1) / angs.length;
          hdg = baseHc + angs[c] + turnC * fc;
          x += Math.sin(hdg) * stepC;
          z += Math.cos(hdg) * stepC;
          raw.push([x, evalElevationProfile(baseY, dy, fc, seg, segSeed), z, segHW - 0.20, -Math.sign(angs[c]) * 0.035, 0.40, 0.98]);
        }
        hdg = baseHc + turnC;
        y = baseY + dy;

      } else if (type === "roundabout") {
        // v5.34 — Segmento nativo de ROTONDA 3D (salida derecha 90°, recta 180°, izquierda 270° o giro largo 292° + puente opcional!)
        var rbR    = Math.max(17, Math.min(30, seg.radius || 22));
        var rbHW   = Math.max(4.8, Math.min(6.4, (seg.width ? seg.width * 0.5 : segHW)));
        var appL   = seg.approachLen || 36;
        var exL    = seg.exitLen || 36;
        var exKind = seg.exit || "straight";
        var thEnd  = (exKind === "right") ? (Math.PI * 0.5)
                   : ((exKind === "left") ? (Math.PI * 1.5)
                   : ((exKind === "donut") ? (Math.PI * 1.62) : Math.PI));

        var h0 = hdg;
        var fX = Math.sin(h0), fZ = Math.cos(h0);
        var rX = -fZ, rZ = fX;

        var appMidX = x + fX * (appL * 0.55), appMidZ = z + fZ * (appL * 0.55);
        raw.push([appMidX, baseY, appMidZ, rbHW, 0, 0.14, 1.0]);
        var entX = x + fX * appL, entZ = z + fZ * appL;
        raw.push([entX - fX * 8.0, baseY, entZ - fZ * 8.0, rbHW + 0.35, 0, 0.12, 1.0]);

        var rbCx = entX + fX * rbR;
        var rbCz = entZ + fZ * rbR;

        var tMargin = 0.24;
        var arcSpan = Math.max(0.35, thEnd - tMargin * 2.0);
        var nArc = Math.max(4, Math.round(arcSpan / 0.34));
        for (var ai = 0; ai <= nArc; ai++) {
          var th = tMargin + arcSpan * (ai / nArc);
          var ax = rbCx + rX * (rbR * Math.sin(th)) - fX * (rbR * Math.cos(th));
          var az = rbCz + rZ * (rbR * Math.sin(th)) - fZ * (rbR * Math.cos(th));
          raw.push([ax, baseY, az, rbHW + 0.30, 0, 0.12, 1.0]);
        }

        var exitHdg = h0 + thEnd - Math.PI;
        var exFX = Math.sin(exitHdg), exFZ = Math.cos(exitHdg);
        var exMouthX = rbCx + exFX * (rbR + 8.0), exMouthZ = rbCz + exFZ * (rbR + 8.0);
        raw.push([exMouthX, baseY, exMouthZ, rbHW + 0.25, 0, 0.12, 1.0]);
        x = rbCx + exFX * (rbR + exL);
        z = rbCz + exFZ * (rbR + exL);
        raw.push([x, baseY, z, rbHW, 0, 0.14, 1.0]);

        hdg = exitHdg;
        y = baseY;

        var armThetas = (exKind === "donut")
          ? [{ th: 0, role: "entry" }, { th: Math.PI * 0.5, role: "blocked" }, { th: Math.PI, role: "blocked" }, { th: thEnd, role: "exit" }]
          : [
              { th: 0,             role: "entry" },
              { th: Math.PI * 0.5, role: exKind === "right"    ? "exit" : "blocked" },
              { th: Math.PI,       role: exKind === "straight" ? "exit" : "blocked" },
              { th: Math.PI * 1.5, role: exKind === "left"     ? "exit" : "blocked" }
            ];
        var armsOut = armThetas.map(function (a) {
          return { hdg: h0 + a.th - Math.PI, role: a.role, halfWidth: rbHW * 0.92 };
        });
        seg._rbBuilt = {
          cx: rbCx, cy: baseY, cz: rbCz,
          radius: rbR, ringHW: rbHW + 0.35,
          entryHdg: h0, exitHdg: exitHdg,
          exit: exKind,
          theme: seg.theme || "european_fields",
          overpass: !!seg.overpass,
          overpassAngleRad: h0 + ((seg.overpassAngleDeg !== undefined ? seg.overpassAngleDeg : 90) * Math.PI / 180),
          name: seg.name || "ROTONDA RALLY",
          arms: armsOut
        };
      }

      records.push({ sIdx: sIdx, eIdx: raw.length - 1, seg: seg });
    }

    for (var fi = 1; fi <= 2; fi++) {
      x += Math.sin(hdg) * 45;
      z += Math.cos(hdg) * 45;
      raw.push([x, y, z, baseHW, 0, 0.15, 1.0]);
    }
    var finishCtrlIdx = raw.length - 1;

    for (var pf = 1; pf <= 6; pf++) {
      if (pf >= 4) hdg += 0.09;
      x += Math.sin(hdg) * 40;
      z += Math.cos(hdg) * 40;
      raw.push([x, y, z, baseHW + 0.3, 0, 0.10, 1.0]);
    }

    var cum = [0];
    for (var i = 1; i < raw.length; i++) {
      var d = Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][2] - raw[i - 1][2]);
      cum.push(cum[i - 1] + d);
    }
    var tot = cum[cum.length - 1] || 1;
    var startU  = cum[startCtrlIdx] / tot;
    var finishU = cum[finishCtrlIdx] / tot;
    var timedLen = Math.max(100, cum[finishCtrlIdx] - cum[startCtrlIdx]);

    var tunnels = [], bridges = [], valleys = [], forestZones = [], rockCuts = [], junctionZones = [], roundabouts = [];
    for (var r = 0; r < records.length; r++) {
      var rec = records[r];
      var u0 = cum[rec.sIdx] / tot;
      var u1 = cum[rec.eIdx] / tot;
      if (rec.seg.type === "tunnel") {
        tunnels.push({
          uStart: u0,
          uEnd: u1,
          name: rec.seg.name || "TÚNEL RALLY",
          style: rec.seg.style || "stone_portal_amber",
          openSide: rec.seg.openSide || -1,
          rockTone: rec.seg.rockTone || "dark",
          icicles: !!rec.seg.icicles
        });
      }
      if (rec.seg.type === "bridge") {
        bridges.push({
          uStart: u0,
          uEnd: u1,
          name: rec.seg.name || "PUENTE RALLY",
          style: rec.seg.style || (/colgante/i.test(rec.seg.name || "") ? "hanging_stone" : "standard"),
          accentColor: rec.seg.accentColor || null
        });
      }
      if (rec.seg.valley) valleys.push({ uStart: u0, uEnd: u1, side: rec.seg.valley, depth: rec.seg.valleyDepth || 1.0 });
      if (rec.seg.forest) forestZones.push({ uStart: u0, uEnd: u1, density: rec.seg.forest });
      if (rec.seg.rockCut) rockCuts.push({ uStart: u0, uEnd: u1, side: rec.seg.rockCut, height: rec.seg.rockCutHeight || 1.0 });
      if (rec.seg.junction) junctionZones.push((u0 + u1) * 0.5);
      if (rec.seg.type === "roundabout" && rec.seg._rbBuilt) {
        roundabouts.push(Object.assign({ uStart: u0, uEnd: u1, uCenter: (u0 + u1) * 0.5 }, rec.seg._rbBuilt));
      }
    }

    var vecs = [];
    var roadProfile = [];
    for (var v = 0; v < raw.length; v++) {
      vecs.push(new THREE.Vector3(raw[v][0], raw[v][1], raw[v][2]));
      roadProfile.push({
        u: cum[v] / tot,
        halfWidth: raw[v][3],
        camber: raw[v][4],
        rutDepth: raw[v][5],
        gripVar: raw[v][6]
      });
    }

    return {
      controlPoints: vecs,
      roadProfile: roadProfile,
      rockCuts: rockCuts,
      startU: startU,
      finishU: finishU,
      approxLengthKm: +(timedLen / 1000).toFixed(2),
      tunnels: tunnels,
      bridges: bridges,
      valleys: valleys,
      forestZones: forestZones,
      junctionZones: junctionZones,
      roundabouts: roundabouts
    };
  }

  function normalizeStageDef(raw) {
    var s = raw || {};
    var ctry = COUNTRIES[s.country] || COUNTRIES.finland;
    var tt = s.targetTimes || {};
    return Object.assign({}, s, {
      id:               s.id ?? "fi_ss1",
      country:          ctry.id,
      code:             s.code ?? (ctry.flag + " // SS"),
      name:             s.name ?? "RALLY STAGE",
      subtitle:         s.subtitle ?? (ctry.name + " Rally"),
      defaultWeather:   (s.defaultWeather && WEATHERS[s.defaultWeather]) ? s.defaultWeather : "day",
      mountainBiome:    s.mountainBiome ?? ctry.id,
      waterLevelOffset: s.waterLevelOffset ?? (ctry.id === "finland" ? 5.6 : 7.4),
      roadProfile:      Array.isArray(s.roadProfile) ? s.roadProfile : [],
      rockCuts:         Array.isArray(s.rockCuts) ? s.rockCuts : [],
      tunnels:          Array.isArray(s.tunnels) ? s.tunnels : [],
      bridges:          Array.isArray(s.bridges) ? s.bridges : [],
      roundabouts:      Array.isArray(s.roundabouts) ? s.roundabouts : [],
      valleys:          Array.isArray(s.valleys) ? s.valleys : [],
      forestZones:      Array.isArray(s.forestZones) ? s.forestZones : [],
      fords:            Array.isArray(s.fords) ? s.fords : [],
      icePatches:       Array.isArray(s.icePatches) ? s.icePatches : [],
      flares:           Array.isArray(s.flares) ? s.flares : [],
      closed:           !!(s.closed || s.isCircuit),
      isCircuit:        !!(s.isCircuit || s.closed),
      laps:             Math.max(1, parseInt(s.laps, 10) || 3),
      pitSide:          (s.pitSide !== undefined) ? (s.pitSide >= 0 ? 1 : -1) : 1,
      runoffStyle:      s.runoffStyle || "gravel",
      seed:             s.seed ?? 77,
      targetTimes: {
        gold:   tt.gold   ?? 180,
        silver: tt.silver ?? 210,
        bronze: tt.bronze ?? 245
      }
    });
  }

  function buildClosedCircuitStage(meta) {
    var rawPts = meta.controlPoints || [];
    var vecs = [];
    for (var i = 0; i < rawPts.length; i++) {
      var p = rawPts[i];
      if (Array.isArray(p)) vecs.push(new THREE.Vector3(+p[0] || 0, +p[1] || 0, +p[2] || 0));
      else if (p && typeof p === "object") vecs.push(new THREE.Vector3(+p.x || 0, +p.y || 0, +p.z || 0));
    }
    var ctry = COUNTRIES[meta.country] || COUNTRIES.circuit;
    var baseHW = (meta.baseHalfWidth !== undefined) ? meta.baseHalfWidth
      : ((typeof meta.roadHalfWidth === "number" && meta.roadHalfWidth > 3) ? meta.roadHalfWidth : (ctry.roadHalfWidth || 7.4));
    var totLen = 1000;
    try {
      var crv = new THREE.CatmullRomCurve3(vecs, true, "centripetal", 0.5);
      totLen = Math.max(200, crv.getLength() || 1000);
    } catch (eC) {
      var acc = 0;
      for (var k = 0; k < vecs.length; k++) {
        var a = vecs[k], b = vecs[(k + 1) % vecs.length];
        acc += Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
      }
      totLen = Math.max(200, acc);
    }
    var roadProfile = (Array.isArray(meta.roadProfile) && meta.roadProfile.length >= 2)
      ? meta.roadProfile
      : [
          { u: 0.0, halfWidth: baseHW, camber: 0, rutDepth: 0, gripVar: 1.04 },
          { u: 1.0, halfWidth: baseHW, camber: 0, rutDepth: 0, gripVar: 1.04 }
        ];
    return {
      controlPoints: vecs, roadProfile: roadProfile, rockCuts: [],
      startU: 0.0, finishU: 1.0, closed: true, isCircuit: true,
      approxLengthKm: +(totLen / 1000).toFixed(2),
      tunnels: [], bridges: [], valleys: [], forestZones: [], junctionZones: [], roundabouts: []
    };
  }

  function makeStage(meta, segments) {
    if (meta && (meta.closed || meta.isCircuit) && Array.isArray(meta.controlPoints) && meta.controlPoints.length >= 6) {
      var cBuilt = buildClosedCircuitStage(meta);
      return normalizeStageDef(Object.assign({}, meta, cBuilt));
    }
    var built = buildParametricStage(segments, meta);
    var merged = Object.assign({}, meta, built);
    var sU = built.startU || 0;
    var fU = built.finishU || 1;
    var span = Math.max(0.1, fU - sU);
    if (Array.isArray(meta.fords)) {
      merged.fords = meta.fords.map(function (fd) {
        return Object.assign({}, fd, { u: sU + fd.u * span });
      });
    }
    if (Array.isArray(meta.icePatches)) {
      merged.icePatches = meta.icePatches.map(function (ic) {
        return Object.assign({}, ic, { u: sU + ic.u * span });
      });
    }
    return normalizeStageDef(merged);
  }

  /* ----------------------------------------------------------
     v5.5 — Tramos derivados de una ruta maestra
     reverse: la misma ruta corrida al revés (curvas, pendientes,
              peraltes, barrancos y vados espejados).
     slice:   [segInicio, segFin) recorta un tramo corto (sprint).
     No duplican archivos: se arman a partir de los sectores de la
     ruta maestra ya registrada.
     ---------------------------------------------------------- */
  var LAUNCH_M = 96, RUNOUT_M = 90; // metros fijos antes del primer sector y después del último

  function flipSegment(seg) {
    var o = Object.assign({}, seg);
    var t = seg.type;
    if (seg.turn !== undefined) o.turn = -seg.turn;
    if (seg.dy !== undefined) o.dy = -seg.dy;
    if (seg.camber !== undefined) o.camber = -seg.camber;
    if (seg.valley) o.valley = -seg.valley;
    if (seg.rockCut) o.rockCut = -seg.rockCut;
    if (seg.openSide) o.openSide = -seg.openSide;
    if (t === "real_hairpin" || t === "hairpin" || t === "chicane") o.side = ((seg.side || 1) >= 0) ? -1 : 1;
    if (t === "roundabout") {
      if (seg.exit === "right") o.exit = "left";
      else if (seg.exit === "left") o.exit = "right";
      else if (seg.exit === "donut") o.exit = "left";
      delete o._rbBuilt;
    }
    o.tightens = !!seg.opens; o.opens = !!seg.tightens;
    if (seg.entry !== undefined || seg.exit !== undefined) { o.entry = seg.exit; o.exit = seg.entry; }
    if (seg.apexPos !== undefined) o.apexPos = 1 - seg.apexPos;
    if (seg.crest || t === "jump") o.crestPos = 1 - (seg.crestPos !== undefined ? seg.crestPos : (t === "jump" ? 0.46 : 0.48));
    if (seg.dip) o.dipPos = 1 - (seg.dipPos !== undefined ? seg.dipPos : 0.52);
    if (Array.isArray(seg.parts)) {
      o.parts = seg.parts.slice().reverse().map(function (p) {
        var q = Object.assign({}, p);
        if (p.turn !== undefined) q.turn = -p.turn;
        if (p.camber !== undefined) q.camber = -p.camber;
        q.tightens = !!p.opens; q.opens = !!p.tightens;
        return q;
      });
    }
    return o;
  }

  // Devuelve los sectores del tramo derivado y una función que pasa una marca "u" (0..1 del
  // tramo maestro cronometrado) a la "u" del derivado, o null si quedó fuera del recorte.
  function deriveSegments(baseSegments, opts) {
    var o = opts || {};
    var all = baseSegments.map(function (s, i) { return Object.assign({}, s, { _seedIdx: i }); });
    var a = 0, b = all.length;
    if (Array.isArray(o.slice)) {
      a = Math.max(0, Math.min(all.length - 2, o.slice[0] | 0));
      b = Math.max(a + 2, Math.min(all.length, o.slice[1] | 0));
      // La largada y la llegada nunca caen dentro de un puente o un túnel
      while (b - a > 2 && (all[a].type === "bridge" || all[a].type === "tunnel" || all[a].type === "roundabout")) a++;
      while (b - a > 2 && (all[b - 1].type === "bridge" || all[b - 1].type === "tunnel" || all[b - 1].type === "roundabout")) b--;
    }
    var offA = 0, lenAll = 0, lenPart = 0;
    for (var i = 0; i < all.length; i++) {
      var L = all[i].length || 220;
      if (i < a) offA += L;
      if (i >= a && i < b) lenPart += L;
      lenAll += L;
    }
    var part = all.slice(a, b);
    if (o.reverse) part = part.reverse().map(flipSegment);
    var baseTimed = LAUNCH_M + lenAll + RUNOUT_M;
    var newTimed = LAUNCH_M + lenPart + RUNOUT_M;
    function mapU(u, margin) {
      var m = margin || 30;
      var p = u * baseTimed - LAUNCH_M - offA;      // metros desde el inicio del recorte
      if (p < m || p > lenPart - m) return null;
      if (o.reverse) p = lenPart - p;
      return (p + LAUNCH_M) / newTimed;
    }
    return { segments: part, mapU: mapU, from: a, to: b };
  }

  // Tiempos objetivo proporcionales a los kilómetros reales del derivado.
  function scaleTargetTimes(baseTimes, baseKm, newKm) {
    var k = (baseKm > 0 && newKm > 0) ? (newKm / baseKm) : 1;
    return {
      gold:   Math.round(baseTimes.gold * k),
      silver: Math.round(baseTimes.silver * k),
      bronze: Math.round(baseTimes.bronze * k)
    };
  }

  var VARIANT_LABELS = { full: "LARGO", reverse: "VUELTA", sprint: "SPRINT" };

  function makeVariantStage(def, baseMeta, baseSegments, baseBuilt) {
    var d = deriveSegments(baseSegments, def);
    function mapMarks(list) {
      var out = [];
      if (!Array.isArray(list)) return out;
      for (var i = 0; i < list.length; i++) {
        var nu = d.mapU(list[i].u, (list[i].len || 30) * 0.5 + 20);
        if (nu !== null) out.push(Object.assign({}, list[i], { u: nu }));
      }
      return out;
    }
    var kind = def.variant || (def.slice ? "sprint" : (def.reverse ? "reverse" : "full"));
    var meta = Object.assign({}, baseMeta, {
      id: def.id,
      code: def.code || (String(def.id).toUpperCase()),
      name: def.name || (baseMeta.name + " " + VARIANT_LABELS[kind]),
      defaultWeather: def.defaultWeather || baseMeta.defaultWeather,
      baseStageId: baseMeta.id,
      variant: kind,
      variantLabel: VARIANT_LABELS[kind] || "LARGO",
      reversed: !!def.reverse,
      fords: mapMarks(baseMeta.fords),
      icePatches: mapMarks(baseMeta.icePatches)
    });
    var st = makeStage(meta, d.segments);
    st.targetTimes = def.targetTimes || scaleTargetTimes(baseBuilt.targetTimes, baseBuilt.approxLengthKm, st.approxLengthKm);
    st.subtitle = st.approxLengthKm.toFixed(1) + " km • " + (def.subtitle || (kind === "reverse" ? "La ruta de " + baseMeta.name + " en sentido contrario" : "Tramo corto sobre la ruta de " + baseMeta.name));
    return st;
  }

  if (window.CMR.Registry && window.CMR.Registry.getCountries) {
    var extCountries = window.CMR.Registry.getCountries();
    for (var cid in extCountries) {
      if (Object.prototype.hasOwnProperty.call(extCountries, cid)) {
        COUNTRIES[cid] = extCountries[cid];
      }
    }
  }

  var STAGES = [];
  if (window.CMR.Registry && window.CMR.Registry.getRegisteredStages) {
    var regStages = window.CMR.Registry.getRegisteredStages();
    for (var rs = 0; rs < regStages.length; rs++) {
      try {
        STAGES.push(makeStage(regStages[rs].meta, regStages[rs].segments));
      } catch (eRegSt) {
        console.error("[CMR StageData] Error construyendo tramo modular:", regStages[rs].meta && regStages[rs].meta.id, eRegSt);
      }
    }
  }

  if (STAGES.length === 0) {
    STAGES.push(makeStage({
      id: "fi_ss1", country: "finland", code: "FI // SS1",
      name: "OUNINPOHJA FALLBACK",
      subtitle: "Tramo de respaldo automático (no se encontraron archivos en src/data/stages/)",
      defaultWeather: "day",
      targetTimes: { gold: 185, silver: 212, bronze: 245 },
      seed: 111
    }, [
      { type: "crest", length: 320, turn: 14, dy: 1.5, crest: 5.5, forest: 1.5 },
      { type: "compound", length: 580, dy: 2.0, valley: 1, parts: [{ frac: 0.45, turn: 38 }, { frac: 0.55, turn: -44 }] },
      { type: "curve", length: 420, turn: -28, dy: -2.0, opens: true, forest: 1.6 }
    ]));
  }

  var STAGES_BY_ID = {};
  for (var si = 0; si < STAGES.length; si++) {
    STAGES[si] = normalizeStageDef(STAGES[si]);
    if (!STAGES[si].variant) { STAGES[si].variant = "full"; STAGES[si].variantLabel = VARIANT_LABELS.full; }
    STAGES_BY_ID[STAGES[si].id] = STAGES[si];
  }

  function putStage(built) {
    if (STAGES_BY_ID[built.id]) {
      for (var idx = 0; idx < STAGES.length; idx++) { if (STAGES[idx].id === built.id) { STAGES[idx] = built; break; } }
    } else { STAGES.push(built); }
    STAGES_BY_ID[built.id] = built;
    return built;
  }

  function registerStageVariant(def) {
    try {
      var reg = (window.CMR.Registry && window.CMR.Registry.getRegisteredStages) ? window.CMR.Registry.getRegisteredStages() : [];
      var baseEntry = null;
      for (var i = 0; i < reg.length; i++) if (reg[i].meta.id === def.base) { baseEntry = reg[i]; break; }
      var baseBuilt = STAGES_BY_ID[def.base];
      if (!baseEntry || !baseBuilt) {
        console.warn("[CMR StageData] Tramo derivado sin ruta maestra:", def.id, "->", def.base);
        return null;
      }
      return putStage(makeVariantStage(def, baseEntry.meta, baseEntry.segments, baseBuilt));
    } catch (eVar) {
      console.error("[CMR StageData] Error construyendo tramo derivado:", def && def.id, eVar);
      return null;
    }
  }

  if (window.CMR.Registry && window.CMR.Registry.getRegisteredStageVariants) {
    var regVars = window.CMR.Registry.getRegisteredStageVariants();
    for (var rv = 0; rv < regVars.length; rv++) registerStageVariant(regVars[rv]);
  }

  // v5.7 — Genera y cachea al vuelo la versión VUELTA (`<id>_rev`) sin duplicar tarjetas en el carrusel!
  function getReversedStage(baseId) {
    if (!baseId) return null;
    var sBase = String(baseId);
    var cleanId = (sBase.slice(-4) === "_rev") ? sBase.slice(0, -4) : sBase;
    var revId = cleanId + "_rev";
    if (STAGES_BY_ID[revId]) return STAGES_BY_ID[revId];

    var reg = (window.CMR.Registry && window.CMR.Registry.getRegisteredStages) ? window.CMR.Registry.getRegisteredStages() : [];
    var baseEntry = null;
    for (var i = 0; i < reg.length; i++) {
      if (reg[i].meta && reg[i].meta.id === cleanId) { baseEntry = reg[i]; break; }
    }
    var baseBuilt = STAGES_BY_ID[cleanId];
    if (!baseEntry || !baseBuilt) return baseBuilt || null;

    if (baseBuilt.isCircuit && Array.isArray(baseEntry.meta.controlPoints) && baseEntry.meta.controlPoints.length >= 6) {
      var origPts = baseEntry.meta.controlPoints;
      var revPts = [origPts[0]].concat(origPts.slice(1).reverse());
      var revMeta = Object.assign({}, baseEntry.meta, {
        id: revId, baseStageId: cleanId, reverse: true, variant: "reverse",
        variantLabel: VARIANT_LABELS.reverse,
        code: (baseBuilt.code || cleanId.toUpperCase()) + " · REV",
        name: baseBuilt.name + " (INVERSO)",
        pitSide: -((baseEntry.meta.pitSide !== undefined ? baseEntry.meta.pitSide : 1) >= 0 ? 1 : -1),
        controlPoints: revPts
      });
      var revCirc = normalizeStageDef(Object.assign({}, revMeta, buildClosedCircuitStage(revMeta)));
      STAGES_BY_ID[revId] = revCirc;
      return revCirc;
    }

    var revStage = makeVariantStage({
      id: revId,
      base: cleanId,
      reverse: true,
      variant: "reverse",
      code: (baseBuilt.code || cleanId.toUpperCase()) + " · VUELTA",
      name: baseBuilt.name + " (VUELTA)",
      defaultWeather: baseBuilt.defaultWeather,
      subtitle: "Sentido inverso de " + baseBuilt.name
    }, baseEntry.meta, baseEntry.segments, baseBuilt);
    revStage = normalizeStageDef(revStage);
    STAGES_BY_ID[revId] = revStage;
    return revStage;
  }

  function getStageInDirection(id, reversed) {
    if (!id || id === "proving_ground") return null;
    var sId = String(id);
    var cleanId = (sId.slice(-4) === "_rev") ? sId.slice(0, -4) : sId;
    return reversed ? getReversedStage(cleanId) : getStageById(cleanId);
  }

  function getStageById(id) {
    if (id && STAGES_BY_ID[id]) return STAGES_BY_ID[id];
    if (id && String(id).slice(-4) === "_rev") {
      var rev = getReversedStage(String(id).slice(0, -4));
      if (rev) return rev;
    }
    console.warn("[CMR StageData] ID de tramo desconocido:", id, "-> usando fallback:", STAGES[0].id);
    return STAGES[0];
  }

  window.CMR.StageData = {
    WEATHERS: WEATHERS,
    WEATHER_ORDER: ["day", "sunset", "overcast", "day_fog", "rain", "day_storm", "day_snowy", "snowfall", "night", "night_rain", "night_storm", "night_snow"],
    TIME_ORDER: TIME_ORDER,
    COND_ORDER: COND_ORDER,
    TIME_LABELS: TIME_LABELS,
    COND_LABELS: COND_LABELS,
    parseWeather: parseWeather,
    composeWeather: composeWeather,
    COUNTRIES: COUNTRIES,
    STAGES: STAGES,
    STAGES_BY_ID: STAGES_BY_ID,
    tracks: STAGES_BY_ID,
    normalizeStageDef: normalizeStageDef,
    buildParametricStage: buildParametricStage,
    registerExternalStage: function (meta, segments) {
      var built = makeStage(meta, segments);
      if (!built.variant) { built.variant = "full"; built.variantLabel = VARIANT_LABELS.full; }
      return putStage(built);
    },
    registerStageVariant: registerStageVariant,
    deriveSegments: deriveSegments,
    flipSegment: flipSegment,
    scaleTargetTimes: scaleTargetTimes,
    VARIANT_LABELS: VARIANT_LABELS,
    // Lista para mostrar: agrupada por país y, dentro de cada país, por código (SS1..SS6)
    getOrderedStages: function () {
      var order = [];
      for (var i = 0; i < STAGES.length; i++) if (order.indexOf(STAGES[i].country) < 0) order.push(STAGES[i].country);
      return STAGES.slice().sort(function (a, b) {
        var d = order.indexOf(a.country) - order.indexOf(b.country);
        return d !== 0 ? d : String(a.code).localeCompare(String(b.code), undefined, { numeric: true });
      });
    },
    getMasterStages: function () { return STAGES.filter(function (s) { return !s.baseStageId; }); },
    getStagesByCountry: function (countryId) { return STAGES.filter(function (s) { return s.country === countryId; }); },
    getReversedStage: getReversedStage,
    getStageInDirection: getStageInDirection,
    getStageById: getStageById,
    hasStage: function (id) {
      if (!id) return false;
      if (STAGES_BY_ID[id]) return true;
      return (String(id).slice(-4) === "_rev") && !!STAGES_BY_ID[String(id).slice(0, -4)];
    },
    getCountry: function (id) { return COUNTRIES[id] || COUNTRIES.finland; },
    getWeather: getWeather
  };
})();
