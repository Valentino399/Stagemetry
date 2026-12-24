/* ==========================================================
   03_PAISES_Y_TRAMOS/11_alemania_mosela/tramo_2_baumholder_tal.js
   STAGEMETRY v5.18 — ENTORNO REAL CMR 04/2005
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "de_ss2",
  "country": "germany",
  "code": "DE // SS2",
  "name": "BAUMHOLDER TAL",
  "subtitle": "4.6 km Alemania • Asfalto técnico entre campos agrícolas, viñedos del Mosela, bosques cerrados y túnel",
  "defaultWeather": "overcast",
  "surface": "tarmac",
  "biome": "germany_mosel",
  "baseHalfWidth": 5.05,
  "targetTimes": {
    "gold": 148,
    "silver": 170,
    "bronze": 198
  },
  "seed": 1112,
  "segments": [
    {
      "type": "straight",
      "length": 225,
      "turn": -6,
      "dy": 1.8,
      "wander": 1.0,
      "width": 10.2,
      "forest": 0.3
    },
    {
      "type": "curve",
      "length": 295,
      "turn": -52,
      "dy": 2.6,
      "width": 9.6,
      "tightens": true,
      "forest": 0.35
    },
    {
      "type": "compound",
      "length": 465,
      "dy": 2.8,
      "forest": 2.1,
      "undulation": 0.38,
      "parts": [
        {
          "frac": 0.34,
          "turn": 46,
          "width": 9.6,
          "tightens": true
        },
        {
          "frac": 0.32,
          "turn": -44,
          "width": 9.6
        },
        {
          "frac": 0.34,
          "turn": 36,
          "width": 10.0
        }
      ]
    },
    {
      "type": "tunnel",
      "length": 175,
      "turn": -8,
      "dy": 1.2,
      "name": "TÚNEL BOSQUE BAUMHOLDER // 175M",
      "style": "stone_portal_amber"
    },
    {
      "type": "curve",
      "length": 300,
      "turn": 48,
      "dy": 2.4,
      "width": 9.6,
      "valley": -1,
      "forest": 0.25
    },
    {
      "type": "real_hairpin",
      "length": 215,
      "angle": 124,
      "side": -1,
      "dy": 2.6,
      "width": 9.2,
      "apexPos": 0.5,
      "apexWiden": 2.0,
      "valley": -1,
      "forest": 0.22
    },
    {
      "type": "bridge",
      "length": 90,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE VALLE DEL MOSELA",
      "style": "steel_arch",
      "accentColor": 3101254
    },
    {
      "type": "compound",
      "length": 480,
      "dy": -2.8,
      "valley": 1,
      "forest": 0.35,
      "undulation": 0.36,
      "parts": [
        {
          "frac": 0.35,
          "turn": -46,
          "width": 9.6,
          "tightens": true
        },
        {
          "frac": 0.31,
          "turn": 42,
          "width": 9.6
        },
        {
          "frac": 0.34,
          "turn": -34,
          "width": 10.0,
          "opens": true
        }
      ]
    },
    {
      "type": "curve",
      "length": 305,
      "turn": -46,
      "dy": -2.2,
      "width": 9.8,
      "forest": 2.0
    },
    {
      "type": "real_hairpin",
      "length": 215,
      "angle": 122,
      "side": 1,
      "dy": -2.0,
      "width": 9.2,
      "apexPos": 0.48,
      "apexWiden": 2.0,
      "forest": 1.85
    },
    {
      "type": "curve",
      "length": 300,
      "turn": 42,
      "dy": -1.6,
      "width": 10.0,
      "valley": -1,
      "forest": 0.3
    },
    {
      "type": "curve",
      "length": 290,
      "turn": -34,
      "dy": -1.2,
      "width": 10.2,
      "opens": true,
      "forest": 0.35
    },
    {
      "type": "straight",
      "length": 255,
      "turn": 0,
      "dy": -0.8,
      "wander": 0.8,
      "width": 10.4,
      "forest": 0.35
    }
  ]
});
}
