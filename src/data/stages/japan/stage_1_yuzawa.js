/* ==========================================================
   03_PAISES_Y_TRAMOS/07_japon_bosques/tramo_1_yuzawa.js
   STAGEMETRY v5.17 — TRAMO DE BOSQUE CMR 04 REALISTA
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "jp_ss1",
  "country": "japan",
  "code": "JP // SS1",
  "name": "YUZAWA",
  "subtitle": "4.5 km Japón • Bosque cerrado de cedros gigantes de Niigata, asfalto mojado bajo lluvia, túnel y horquillas",
  "defaultWeather": "rain",
  "surface": "tarmac",
  "deepForest": true,
  "biome": "japan_cedar_forest",
  "baseHalfWidth": 3.4,
  "targetTimes": {
    "gold": 198,
    "silver": 229,
    "bronze": 266
  },
  "seed": 711,
  "segments": [
    {
      "type": "straight",
      "length": 179,
      "turn": 0,
      "dy": 2.2,
      "wander": 1.2,
      "width": 6.92,
      "forest": 2.57,
      "rutDepth": 0.19,
      "gripVar": 0.94,
      "rockCut": 1
    },
    {
      "type": "s_bends",
      "length": 283,
      "amp": 37,
      "cycles": 2,
      "turn": 14,
      "dy": 2.4,
      "width": 6.73,
      "forest": 2.22,
      "rutDepth": 0.24
    },
    {
      "type": "compound",
      "length": 371,
      "dy": 1.0,
      "parts": [
        {
          "frac": 0.33,
          "turn": -55,
          "width": 7.17,
          "tightens": true,
          "camber": -0.3
        },
        {
          "frac": 0.32,
          "turn": 60,
          "width": 6.91
        },
        {
          "frac": 0.34,
          "turn": -57,
          "width": 7.09
        }
      ],
      "forest": 2.23,
      "rutDepth": 0.25,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 127,
      "turn": 84,
      "dy": 1.5,
      "width": 6.76,
      "entry": 0.3,
      "exit": 0.3,
      "opens": true,
      "forest": 2.53,
      "rutDepth": 0.2,
      "gripVar": 0.92,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "compound",
      "length": 269,
      "dy": -3.1,
      "parts": [
        {
          "frac": 0.49,
          "turn": -59,
          "width": 6.66
        },
        {
          "frac": 0.53,
          "turn": 55,
          "width": 7.25
        }
      ],
      "forest": 2.53,
      "rutDepth": 0.28
    },
    {
      "type": "tunnel",
      "length": 195,
      "turn": 0,
      "dy": 1.6,
      "name": "GALERÍA NIEVE YUZAWA // 195M",
      "style": "avalanche_gallery",
      "openSide": -1
    },
    {
      "type": "compound",
      "length": 341,
      "dy": -8.3,
      "parts": [
        {
          "frac": 0.53,
          "turn": -72,
          "width": 6.74,
          "tightens": true
        },
        {
          "frac": 0.54,
          "turn": 58,
          "width": 6.46,
          "camber": -1.3
        }
      ],
      "forest": 2.26,
      "rutDepth": 0.2
    },
    {
      "type": "bridge",
      "length": 92,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE VALLE KIYOTSU",
      "style": "hanging_steel",
      "accentColor": 13183522
    },
    {
      "type": "chicane",
      "length": 168,
      "side": -1,
      "turn": -8,
      "dy": 2.3,
      "width": 5.97,
      "forest": 2.56,
      "rutDepth": 0.2,
      "gripVar": 0.95
    },
    {
      "type": "s_bends",
      "length": 381,
      "amp": 37,
      "cycles": 3,
      "turn": -16,
      "dy": -4.9,
      "width": 6.04,
      "forest": 2.51,
      "rutDepth": 0.23,
      "gripVar": 0.93,
      "valley": 1
    },
    {
      "type": "straight",
      "length": 154,
      "turn": 0,
      "dy": 3.5,
      "wander": 1.0,
      "width": 6.27,
      "forest": 2.26,
      "rutDepth": 0.22,
      "rockCut": 1
    },
    {
      "type": "real_hairpin",
      "length": 154,
      "angle": 163,
      "side": 1,
      "dy": -10.3,
      "width": 6.93,
      "apexPos": 0.54,
      "apexWiden": 1.44,
      "camber": 1.8,
      "forest": 2.5,
      "rutDepth": 0.22,
      "gripVar": 0.93,
      "rockCut": -1
    },
    {
      "type": "straight",
      "length": 121,
      "turn": 0,
      "dy": -4.1,
      "width": 6.04,
      "wander": 0.9,
      "forest": 2.47,
      "rutDepth": 0.27,
      "gripVar": 0.96,
      "rockCut": -1
    },
    {
      "type": "real_hairpin",
      "length": 172,
      "angle": 166,
      "side": -1,
      "dy": -9.7,
      "width": 6.11,
      "apexPos": 0.45,
      "apexWiden": 0.95,
      "camber": -1.1,
      "forest": 2.88,
      "rutDepth": 0.19,
      "gripVar": 0.9,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "compound",
      "length": 365,
      "dy": 5.8,
      "parts": [
        {
          "frac": 0.46,
          "turn": -47,
          "width": 6.06,
          "tightens": true
        },
        {
          "frac": 0.55,
          "turn": 76,
          "width": 6.69,
          "tightens": true,
          "camber": 2.3
        }
      ],
      "forest": 2.86,
      "rutDepth": 0.21
    },
    {
      "type": "curve",
      "length": 147,
      "turn": -76,
      "dy": -6.8,
      "width": 6.52,
      "entry": 0.18,
      "exit": 0.32,
      "forest": 2.34,
      "rutDepth": 0.28,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 138,
      "turn": 92,
      "dy": -6.4,
      "width": 7.37,
      "entry": 0.17,
      "exit": 0.28,
      "tightens": true,
      "forest": 2.45,
      "rutDepth": 0.18,
      "gripVar": 0.94,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 117,
      "turn": -92,
      "dy": -9.4,
      "width": 6.72,
      "entry": 0.25,
      "exit": 0.26,
      "tightens": true,
      "camber": -1.6,
      "forest": 2.37,
      "rutDepth": 0.21,
      "gripVar": 0.94,
      "rockCut": 1
    },
    {
      "type": "real_hairpin",
      "length": 152,
      "angle": 162,
      "side": 1,
      "dy": 7.4,
      "width": 6.57,
      "apexPos": 0.49,
      "apexWiden": 1.26,
      "camber": 1.8,
      "forest": 2.56,
      "rutDepth": 0.28,
      "rockCut": -1
    },
    {
      "type": "straight",
      "length": 131,
      "turn": 0,
      "dy": 6.4,
      "width": 6.07,
      "wander": 0.7,
      "forest": 2.45,
      "rutDepth": 0.25,
      "gripVar": 0.91,
      "rockCut": 1
    },
    {
      "type": "real_hairpin",
      "length": 157,
      "angle": 145,
      "side": -1,
      "dy": 8.2,
      "width": 6.04,
      "apexPos": 0.54,
      "apexWiden": 0.97,
      "camber": -0.4,
      "forest": 2.66,
      "rutDepth": 0.23,
      "gripVar": 0.95,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 133,
      "turn": 24.6,
      "dy": 0.2,
      "width": 6.81,
      "wander": 0,
      "forest": 2.45,
      "rutDepth": 0.24,
      "valley": -1
    }
  ]
});
}
