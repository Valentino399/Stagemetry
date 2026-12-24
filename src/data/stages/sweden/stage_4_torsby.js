/* ==========================================================
   03_PAISES_Y_TRAMOS/02_suecia_nieve/tramo_4_torsby.js
   STAGEMETRY v5.7 — TRAMO INDEPENDIENTE (RUTA ÚNICA)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "se_ss4",
  "country": "sweden",
  "code": "SE // SS4",
  "name": "TORSBY SNOWBANKS",
  "subtitle": "4.5 km Técnico entre bancos altos de nieve • 3 horquillas cerradas, túnel nórdico y hielo vivo",
  "defaultWeather": "snowfall",
  "baseHalfWidth": 5.0,
  "icePatches": [
    {
      "u": 0.19,
      "len": 56
    },
    {
      "u": 0.48,
      "len": 62
    },
    {
      "u": 0.76,
      "len": 58
    }
  ],
  "targetTimes": {
    "gold": 158,
    "silver": 182,
    "bronze": 212
  },
  "seed": 214,
  "segments": [
    {
      "type": "straight",
      "length": 170,
      "turn": -8,
      "dy": 1.8,
      "wander": 1.8,
      "width": 10.2,
      "forest": 1.9
    },
    {
      "type": "curve",
      "length": 310,
      "turn": -54,
      "dy": 3.4,
      "width": 9.8,
      "tightens": true,
      "camber": 3.4,
      "forest": 2.0
    },
    {
      "type": "real_hairpin",
      "length": 220,
      "angle": 128,
      "side": -1,
      "dy": 3.8,
      "width": 9.2,
      "apexPos": 0.48,
      "apexWiden": 2.0,
      "camber": 3.6,
      "forest": 1.9
    },
    {
      "type": "compound",
      "length": 440,
      "dy": -2.4,
      "forest": 2.0,
      "undulation": 0.54,
      "parts": [
        {
          "frac": 0.34,
          "turn": 42,
          "width": 9.8,
          "tightens": true
        },
        {
          "frac": 0.32,
          "turn": -36,
          "width": 10.0
        },
        {
          "frac": 0.34,
          "turn": 30,
          "width": 9.8,
          "opens": true
        }
      ]
    },
    {
      "type": "tunnel",
      "length": 175,
      "turn": -10,
      "dy": 1.4,
      "name": "GALERÍA ANTI-ALUDES TORSBY // 175M",
      "style": "avalanche_gallery",
      "openSide": -1
    },
    {
      "type": "curve",
      "length": 300,
      "turn": 46,
      "dy": -3.2,
      "width": 9.8,
      "camber": -3.4,
      "valley": -1,
      "forest": 1.9
    },
    {
      "type": "crest",
      "length": 270,
      "turn": -14,
      "dy": 2.6,
      "width": 10.2,
      "crest": 4.4,
      "crestPos": 0.46,
      "forest": 1.8
    },
    {
      "type": "real_hairpin",
      "length": 225,
      "angle": 124,
      "side": 1,
      "dy": -3.0,
      "width": 9.2,
      "apexPos": 0.52,
      "apexWiden": 2.1,
      "camber": -3.8,
      "forest": 1.9
    },
    {
      "type": "straight",
      "length": 180,
      "turn": 6,
      "dy": 1.6,
      "wander": 1.6,
      "width": 10.2,
      "forest": 1.9
    },
    {
      "type": "compound",
      "length": 450,
      "dy": 2.8,
      "forest": 2.0,
      "undulation": 0.52,
      "parts": [
        {
          "frac": 0.36,
          "turn": -44,
          "width": 9.6,
          "tightens": true
        },
        {
          "frac": 0.3,
          "turn": 34,
          "width": 10.0
        },
        {
          "frac": 0.34,
          "turn": -32,
          "width": 9.8
        }
      ]
    },
    {
      "type": "bridge",
      "length": 86,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE FRYKEN",
      "style": "steel_arch",
      "accentColor": 4610158
    },
    {
      "type": "real_hairpin",
      "length": 220,
      "angle": 120,
      "side": -1,
      "dy": -2.4,
      "width": 9.2,
      "apexPos": 0.5,
      "apexWiden": 2.0,
      "camber": 3.6,
      "forest": 1.9
    },
    {
      "type": "curve",
      "length": 310,
      "turn": 38,
      "dy": 2.2,
      "width": 10.0,
      "opens": true,
      "forest": 1.8
    },
    {
      "type": "curve",
      "length": 280,
      "turn": -28,
      "dy": -1.8,
      "width": 10.2,
      "forest": 1.8
    },
    {
      "type": "straight",
      "length": 220,
      "turn": 4,
      "dy": -1.0,
      "wander": 1.6,
      "width": 10.4,
      "forest": 1.7
    }
  ]
});
}
