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
    // Verano nórdico: sol bajo y cálido, bruma húmeda de bosque y lagos
    finland: {
      day: { zenith: "#2468bd", mid: "#74aee6", horizon: "#cfe1e4", ground: "#93aa9c", sunDir: [0.66, 0.40, 0.63] },
      sunColor: 0xfff0d0, sunMult: 1.00, fogMult: 1.18, groundBounce: 0x3e4a32, bounceMix: 0.70, exposureMult: 1.00
    },
    // Febrero en Värmland: sol rasante, aire frío y muy claro, la nieve devuelve mucha luz
    sweden: {
      day: { zenith: "#3577c2", mid: "#8dbbe6", horizon: "#d7e3ee", ground: "#b4c6d8", sunDir: [0.72, 0.27, 0.64] },
      sunColor: 0xffe8c6, sunMult: 0.94, fogMult: 1.10, groundBounce: 0x8fa5bd, bounceMix: 0.75, exposureMult: 0.97
    },
    // Otoño en la costa catalana: sol alto, calima cálida
    spain: {
      day: { zenith: "#2764b8", mid: "#7eb0e2", horizon: "#dfd6c4", ground: "#b2a186", sunDir: [0.78, 0.45, 0.42] },
      sunColor: 0xfff0cc, sunMult: 1.05, fogMult: 1.06, groundBounce: 0x725e42, bounceMix: 0.68, exposureMult: 1.02
    },
    // Enero en los Alpes Marítimos: sol bajo, sombras largas y aire frío
    monaco: {
      day: { zenith: "#2a66b4", mid: "#7aa9da", horizon: "#c6d5e6", ground: "#8e9fb2", sunDir: [0.70, 0.33, 0.63] },
      sunColor: 0xffecd0, sunMult: 0.98, fogMult: 1.06, groundBounce: 0x4c5562, bounceMix: 0.60, exposureMult: 0.99
    },
    // Sierras de Córdoba: sol alto y fuerte, aire seco de altura, polvo claro en el horizonte
    argentina: {
      day: { zenith: "#225eb8", mid: "#79aee4", horizon: "#ded3bd", ground: "#b2a07e", sunDir: [0.78, 0.45, 0.42] },
      sunColor: 0xffefc6, sunMult: 1.08, fogMult: 1.04, groundBounce: 0x806c48, bounceMix: 0.72, exposureMult: 1.03
    },
    // Gales / Reino Unido: luz atlántica húmeda, neblina gris-verdosa entre abetos oscuros
    uk: {
      day: { zenith: "#335c85", mid: "#7a98b0", horizon: "#c2ced4", ground: "#5e705c", sunDir: [0.64, 0.36, 0.68] },
      sunColor: 0xeef3f8, sunMult: 0.90, fogMult: 1.32, groundBounce: 0x2f3e2b, bounceMix: 0.72, exposureMult: 0.96
    },
    // Niigata / Japón: bosque húmedo de cedros de montaña, aire neblinoso y rebote verde esmeralda
    japan: {
      day: { zenith: "#2960a4", mid: "#73a0cc", horizon: "#cad9de", ground: "#55725c", sunDir: [0.58, 0.48, 0.66] },
      sunColor: 0xf4f6f8, sunMult: 0.94, fogMult: 1.24, groundBounce: 0x2b4530, bounceMix: 0.74, exposureMult: 0.98
    },
    // Colorado / EE.UU.: cielo limpio de alta montaña, sol cálido entre pinos ponderosa
    usa: {
      day: { zenith: "#1e61c2", mid: "#6fa9e6", horizon: "#d5e0db", ground: "#8b9778", sunDir: [0.54, 0.62, 0.57] },
      sunColor: 0xfff1d2, sunMult: 1.04, fogMult: 0.94, groundBounce: 0x4e5436, bounceMix: 0.68, exposureMult: 1.01
    },
    // Australia Outback: sol intenso seco, polvo rojizo cálido en el horizonte y rebote terracota
    australia: {
      day: { zenith: "#1e58b4", mid: "#74a6dc", horizon: "#e4c7ac", ground: "#b06c48", sunDir: [0.78, 0.45, 0.42] },
      sunColor: 0xffe6bc, sunMult: 1.10, fogMult: 1.10, groundBounce: 0x924e2e, bounceMix: 0.78, exposureMult: 1.04
    },
    // Grecia Acrópolis: luz mediterránea rasante, calima ocre-dorada cálida separando sierras calizas
    greece: {
      day: { zenith: "#2460b6", mid: "#7cb0e2", horizon: "#e2d6c0", ground: "#b6a280", sunDir: [0.78, 0.45, 0.42] },
      sunColor: 0xfff0cc, sunMult: 1.10, fogMult: 1.08, groundBounce: 0x8c7856, bounceMix: 0.74, exposureMult: 1.04
    },
    // Alemania Mosela: sol templado europeo entre viñedos en pendiente y bosques verdes
    germany: {
      day: { zenith: "#2466bc", mid: "#76ace4", horizon: "#d0dde4", ground: "#849876", sunDir: [0.60, 0.50, 0.62] },
      sunColor: 0xfff2d8, sunMult: 1.00, fogMult: 1.08, groundBounce: 0x485a36, bounceMix: 0.68, exposureMult: 1.00
    },
    // Circuitos internacionales FIA (ej. Spa-Francorchamps): noche de estadio con gradiente #050811 -> #0b1324 y sombras aéreas nítidas
    circuit: {
      day: { zenith: "#2466bc", mid: "#70a8e2", horizon: "#cddbe6", ground: "#6f826a", sunDir: [0.58, 0.52, 0.62] },
      sunColor: 0xfff2d8, sunMult: 1.00, fogMult: 0.92, groundBounce: 0x3b4838, bounceMix: 0.55, exposureMult: 1.00,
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
