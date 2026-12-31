/* ==========================================================
   Stagemetry v5.2 — Luz y atmósfera según el lugar
   Cada país ajusta el clima base: altura del sol (latitud y
   época del rally), color del horizonte y de la bruma, densidad
   del aire y rebote de luz del suelo.
   Funciones puras: no tocan la escena, solo devuelven valores.
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  // sunDir: dirección hacia el sol [x, y, z] solo para clima despejado (día).
  // fogMult: aire más húmedo (>1) o más limpio (<1). groundBounce: color que devuelve el suelo.
  var PLACES = {
    // v6.2.34 — Identidad lumínica equilibrada por país: bosques con relleno legible, nieve fría sin quemar,
    // zonas áridas cálidas con separación atmosférica y circuitos profesionales consistentes.
    finland: {
      day: { zenith: "#194c9e", mid: "#4d8ad0", horizon: "#aec6ce", ground: "#657d6e", sunDir: [0.70, 0.32, 0.64] },
      sunColor: 0xffe8c0, sunMult: 1.00, hemiMult: 1.12, fogMult: 1.12, groundBounce: 0x33442a, bounceMix: 0.72, exposureMult: 1.00
    },
    sweden: {
      day: { zenith: "#235aa6", mid: "#6596cc", horizon: "#baccd8", ground: "#8da4ba", sunDir: [0.74, 0.23, 0.63] },
      sunColor: 0xffe2ba, sunMult: 0.92, hemiMult: 1.22, fogMult: 1.04, groundBounce: 0x6482a0, bounceMix: 0.75, exposureMult: 0.94
    },
    spain: {
      day: { zenith: "#184b9c", mid: "#528ac8", horizon: "#c4b4a0", ground: "#88765c", sunDir: [0.79, 0.36, 0.49] },
      sunColor: 0xffe6bc, sunMult: 1.04, hemiMult: 0.95, fogMult: 1.04, groundBounce: 0x56462e, bounceMix: 0.68, exposureMult: 0.99
    },
    monaco: {
      day: { zenith: "#1a4c96", mid: "#5284be", horizon: "#a8bcd0", ground: "#6c7e92", sunDir: [0.72, 0.28, 0.64] },
      sunColor: 0xffe4c2, sunMult: 0.98, hemiMult: 1.06, fogMult: 1.04, groundBounce: 0x3b4656, bounceMix: 0.64, exposureMult: 0.99
    },
    argentina: {
      day: { zenith: "#16489a", mid: "#4f86c4", horizon: "#c2b39a", ground: "#887658", sunDir: [0.79, 0.34, 0.51] },
      sunColor: 0xffe6ba, sunMult: 1.05, hemiMult: 0.94, fogMult: 1.04, groundBounce: 0x625032, bounceMix: 0.72, exposureMult: 0.99
    },
    uk: {
      day: { zenith: "#23466a", mid: "#587892", horizon: "#a2b2ba", ground: "#435541", sunDir: [0.67, 0.31, 0.68] },
      sunColor: 0xe6ecf4, sunMult: 0.92, hemiMult: 1.18, fogMult: 1.22, groundBounce: 0x2a3b26, bounceMix: 0.74, exposureMult: 0.99
    },
    japan: {
      day: { zenith: "#1c4986", mid: "#5180b2", horizon: "#aabcc4", ground: "#405a46", sunDir: [0.64, 0.36, 0.68] },
      sunColor: 0xecf0f4, sunMult: 0.95, hemiMult: 1.14, fogMult: 1.16, groundBounce: 0x27402c, bounceMix: 0.74, exposureMult: 0.99
    },
    usa: {
      day: { zenith: "#1449a2", mid: "#4c86cc", horizon: "#b2c2be", ground: "#657254", sunDir: [0.60, 0.44, 0.67] },
      sunColor: 0xffeac8, sunMult: 1.03, hemiMult: 0.98, fogMult: 0.90, groundBounce: 0x3c4428, bounceMix: 0.68, exposureMult: 0.99
    },
    australia: {
      day: { zenith: "#144496", mid: "#4d82c0", horizon: "#c9a88c", ground: "#864c30", sunDir: [0.79, 0.36, 0.49] },
      sunColor: 0xffdead, sunMult: 1.07, hemiMult: 0.92, fogMult: 1.08, groundBounce: 0x6c381e, bounceMix: 0.76, exposureMult: 0.98
    },
    greece: {
      day: { zenith: "#174b9a", mid: "#5188c6", horizon: "#c5b8a0", ground: "#8a785a", sunDir: [0.79, 0.35, 0.50] },
      sunColor: 0xffe6bc, sunMult: 1.06, hemiMult: 0.93, fogMult: 1.06, groundBounce: 0x66563c, bounceMix: 0.72, exposureMult: 0.98
    },
    portugal: {
      day: { zenith: "#174a9a", mid: "#4f86c4", horizon: "#c4b094", ground: "#80684c", sunDir: [0.78, 0.34, 0.52] },
      sunColor: 0xffe4b8, sunMult: 1.04, hemiMult: 0.96, fogMult: 1.08, groundBounce: 0x624b30, bounceMix: 0.72, exposureMult: 0.99
    },
    italy: {
      day: { zenith: "#17499a", mid: "#4f86c4", horizon: "#c6b79e", ground: "#887658", sunDir: [0.79, 0.35, 0.50] },
      sunColor: 0xffe5ba, sunMult: 1.06, hemiMult: 0.93, fogMult: 1.06, groundBounce: 0x66543a, bounceMix: 0.72, exposureMult: 0.98
    },
    germany: {
      day: { zenith: "#194c9e", mid: "#5088c6", horizon: "#aebec6", ground: "#627456", sunDir: [0.66, 0.38, 0.65] },
      sunColor: 0xffead0, sunMult: 1.00, hemiMult: 1.08, fogMult: 1.04, groundBounce: 0x38482a, bounceMix: 0.68, exposureMult: 1.00
    },
    circuit: {
      day: { zenith: "#194c9e", mid: "#4e86c2", horizon: "#acbcc8", ground: "#546650", sunDir: [0.65, 0.40, 0.65] },
      sunColor: 0xffebd0, sunMult: 1.00, hemiMult: 1.08, fogMult: 0.85, groundBounce: 0x303e2e, bounceMix: 0.58, exposureMult: 1.00,
      night: {
        zenith: "#03060f", mid: "#050b1a", horizon: "#0a1428", ground: "#020408",
        sunDir: [-0.36, 0.78, -0.51], sunColor: "#d6e4fa", sunGlow: "rgba(95,140,215,0.12)",
        stars: 240, noMilkyWay: true,
        fogColor: 0x060b16, fogDensity: 0.0019,
        sunLightColor: 0xb8cef0, sunIntensity: 0.24,
        hemiSky: 0x24385c, hemiGround: 0x0c121c, hemiIntensity: 0.22,
        exposure: 0.99
      }
    }
  };

  function hexToRgb(hex) { return [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255]; }
  function rgbToHex(r, g, b) { return (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b); }
  function mixHex(a, b, t) {
    var A = hexToRgb(a), B = hexToRgb(b);
    return rgbToHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
  }
  function cssToHex(css) { return parseInt(String(css).replace("#", ""), 16); }

  // Ajusta la iluminación base de un clima para un país. Devuelve un objeto nuevo.
  function resolveLight(countryId, weatherId, hd, sunColorHex) {
    var out = {};
    for (var k in hd) { if (Object.prototype.hasOwnProperty.call(hd, k)) out[k] = hd[k]; }
    out.sunColor = sunColorHex;
    var pl = PLACES[countryId];
    if (!pl) return out;

    var pw = (window.CMR.StageData && window.CMR.StageData.parseWeather) ? window.CMR.StageData.parseWeather(weatherId) : { time: weatherId, cond: "clear" };
    var isClearLike = (pw.cond === "clear" || pw.cond === "snowy");
    var isDay = (pw.time === "day" && isClearLike);
    var isNight = (pw.time === "night");
    out.fogDensity = hd.fogDensity * (isClearLike ? pl.fogMult : Math.min(1.12, pl.fogMult));
    if (!isNight && pw.cond !== "snowy" && pw.cond !== "snow") {
      out.hemiGround = mixHex(hd.hemiGround, pl.groundBounce, isDay ? pl.bounceMix : pl.bounceMix * 0.35);
    }
    if (isDay && pl.day) {
      if (pw.cond === "clear") {
        out.fogColor = cssToHex(pl.day.horizon);
        out.sunColor = pl.sunColor;
      }
      out.sunIntensity = hd.sunIntensity * pl.sunMult;
      if (typeof pl.hemiMult === "number" && typeof hd.hemiIntensity === "number") {
        out.hemiIntensity = hd.hemiIntensity * pl.hemiMult;
      }
      out.exposure = hd.exposure * pl.exposureMult;
    } else if (isNight && pl.night) {
      if (isClearLike) {
        out.fogColor = pl.night.fogColor;
        out.fogDensity = pl.night.fogDensity;
      }
      out.sunColor = pl.night.sunLightColor;
      out.sunIntensity = Math.min(pl.night.sunIntensity, hd.sunIntensity * 1.15);
      out.hemiSky = mixHex(hd.hemiSky, pl.night.hemiSky, isClearLike ? 1.0 : 0.45);
      out.hemiGround = pl.night.hemiGround;
      out.hemiIntensity = isClearLike ? pl.night.hemiIntensity : Math.max(pl.night.hemiIntensity * 0.7, hd.hemiIntensity);
      out.exposure = Math.min(pl.night.exposure, hd.exposure);
    }
    return out;
  }

  // Ajusta el cielo base de un clima para un país. Devuelve el mismo preset si no hay cambios.
  function resolveSky(countryId, weatherId, preset) {
    var pl = PLACES[countryId];
    if (!pl) return preset;
    var pwS = (window.CMR.StageData && window.CMR.StageData.parseWeather) ? window.CMR.StageData.parseWeather(weatherId) : { time: weatherId, cond: "clear" };
    var src = (pwS.time === "day" && (pwS.cond === "clear" || pwS.cond === "snowy") && pl.day) ? pl.day : ((pwS.time === "night" && pl.night) ? pl.night : null);
    if (!src) return preset;
    var out = {};
    for (var k in preset) { if (Object.prototype.hasOwnProperty.call(preset, k)) out[k] = preset[k]; }
    out.zenith = src.zenith; out.mid = src.mid; out.horizon = src.horizon; out.ground = src.ground;
    out.sunDir = src.sunDir;
    if (src.sunColor !== undefined) out.sunColor = src.sunColor;
    if (src.sunGlow !== undefined) out.sunGlow = src.sunGlow;
    if (src.stars !== undefined) out.stars = src.stars;
    if (src.noMilkyWay !== undefined) out.noMilkyWay = src.noMilkyWay;
    return out;
  }

  function hasPlaceSky(id, weatherId) {
    var pl = PLACES[id];
    if (!pl) return false;
    var pwH = (window.CMR.StageData && window.CMR.StageData.parseWeather) ? window.CMR.StageData.parseWeather(weatherId) : { time: weatherId, cond: "clear" };
    return !!((pwH.time === "day" && (pwH.cond === "clear" || pwH.cond === "snowy") && pl.day) || (pwH.time === "night" && pl.night));
  }

  window.CMR.PlaceLight = {
    PLACES: PLACES,
    resolveLight: resolveLight,
    resolveSky: resolveSky,
    hasPlace: function (id) { return !!PLACES[id]; },
    hasPlaceSky: hasPlaceSky
  };
})();
