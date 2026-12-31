/* ==========================================================
   03_PAISES_Y_TRAMOS/08_usa_bosques/tramo_3_pikes_peak_canyon.js
   STAGEMETRY v5.24 — TRAMO CMR 2005 (BLOQUES A + B + C)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "us_ss3",
  "country": "usa",
  "code": "US // SS3",
  "name": "RED MESA CANYON",
  "subtitle": "3.5 km EE.UU. • Cañones de Colorado con precipicio real, puente cubierto de madera, mallas naranjas y 4x4",
  "defaultWeather": "sunset",
  "surface": "gravel",
  "deepForest": true,
  "biome": "usa_pine_forest",
  "baseHalfWidth": 3.65,
  "fords": [
    {
      "u": 0.54,
      "len": 24,
      "name": "VADO CANYON CREEK"
    }
  ],
  "targetTimes": {
    "gold": 178,
    "silver": 205,
    "bronze": 239
  },
  "seed": 813,
  "segments": [
    {
      "type": "straight",
      "length": 148,
      "turn": 0,
      "dy": -1.5,
      "wander": 1.2,
      "width": 7.0,
      "forest": 2.55,
      "rutDepth": 0.38,
      "gripVar": 0.97,
      "valley": 1
    },
    {
      "type": "compound",
      "length": 401,
      "dy": 2.4,
      "parts": [
        {
          "frac": 0.29,
          "turn": -46,
          "width": 6.51
        },
        {
          "frac": 0.34,
          "turn": 53,
          "width": 6.41,
          "tightens": true
        },
        {
          "frac": 0.36,
          "turn": -49,
          "width": 7.44,
          "opens": true
        }
      ],
      "forest": 2.76,
      "rutDepth": 0.4,
      "gripVar": 0.94,
      "rockCut": 1
    },
    {
      "type": "jump",
      "length": 222,
      "turn": 3,
      "dy": 0.6,
      "crest": 5.3,
      "crestPos": 0.44,
      "width": 7.07,
      "forest": 2.21,
      "rutDepth": 0.49,
      "gripVar": 0.93,
      "rockCut": 1
    },
    {
      "type": "s_bends",
      "length": 285,
      "amp": 32,
      "cycles": 2,
      "turn": 13,
      "dy": -1.7,
      "width": 7.56,
      "forest": 2.49,
      "rutDepth": 0.4,
      "gripVar": 0.92
    },
    {
      "type": "compound",
      "length": 293,
      "dy": 6.7,
      "parts": [
        {
          "frac": 0.53,
          "turn": 52,
          "width": 7.85,
          "tightens": true
        },
        {
          "frac": 0.54,
          "turn": -65,
          "width": 6.74
        }
      ],
      "forest": 2.47,
      "rutDepth": 0.39,
      "gripVar": 0.92
    },
    {
      "type": "curve",
      "length": 151,
      "turn": 78,
      "dy": -2.5,
      "width": 7.61,
      "entry": 0.29,
      "exit": 0.27,
      "tightens": true,
      "camber": 2.8,
      "forest": 2.24,
      "rutDepth": 0.43,
      "rockCut": -1
    },
    {
      "type": "bridge",
      "length": 90,
      "turn": 0,
      "dy": 0.0,
      "style": "covered_timber",
      "accentColor": 6175778,
      "name": "PUENTE CUBIERTO RED MESA"
    },
    {
      "type": "curve",
      "length": 156,
      "turn": -71,
      "dy": -7.9,
      "width": 6.45,
      "entry": 0.22,
      "exit": 0.21,
      "forest": 2.38,
      "rutDepth": 0.43,
      "valley": -1
    },
    {
      "type": "s_bends",
      "length": 368,
      "amp": 40,
      "cycles": 3,
      "turn": 12,
      "dy": -0.9,
      "width": 6.49,
      "forest": 2.5,
      "rutDepth": 0.47
    },
    {
      "type": "straight",
      "length": 142,
      "turn": 0,
      "dy": -1.6,
      "wander": 1.0,
      "width": 7.99,
      "forest": 2.34,
      "rutDepth": 0.42,
      "gripVar": 0.93,
      "valley": 1
    },
    {
      "type": "real_hairpin",
      "length": 150,
      "angle": 164,
      "side": 1,
      "dy": 9.3,
      "width": 7.53,
      "apexPos": 0.41,
      "apexWiden": 1.11,
      "camber": -4.1,
      "forest": 2.3,
      "rutDepth": 0.4,
      "rockCut": -1
    },
    {
      "type": "straight",
      "length": 142,
      "turn": 0,
      "dy": 6.7,
      "width": 6.91,
      "wander": 0.8,
      "forest": 2.57,
      "rutDepth": 0.41
    },
    {
      "type": "real_hairpin",
      "length": 160,
      "angle": 162,
      "side": -1,
      "dy": 9.6,
      "width": 6.58,
      "apexPos": 0.58,
      "apexWiden": 1.18,
      "camber": -2.1,
      "forest": 2.83,
      "rutDepth": 0.52,
      "gripVar": 0.93,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "straight",
      "length": 216,
      "turn": -6,
      "dy": 1.6,
      "wander": 1.4,
      "width": 6.9,
      "forest": 2.41,
      "rutDepth": 0.36,
      "gripVar": 0.91
    },
    {
      "type": "curve",
      "length": 146,
      "turn": 70,
      "dy": 5.9,
      "width": 6.58,
      "entry": 0.24,
      "exit": 0.32,
      "tightens": true,
      "forest": 2.54,
      "rutDepth": 0.37,
      "gripVar": 0.9,
      "rockCut": -1
    },
    {
      "type": "curve",
      "length": 117,
      "turn": -70,
      "dy": 1.1,
      "width": 7.87,
      "entry": 0.3,
      "exit": 0.26,
      "forest": 2.73,
      "rutDepth": 0.5,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 155,
      "turn": 20.4,
      "dy": -0.9,
      "width": 7.67,
      "wander": 0,
      "forest": 2.43,
      "rutDepth": 0.45,
      "gripVar": 0.93,
      "rockCut": -1,
      "valley": 1
    }
  ]
});
}
