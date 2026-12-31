/* ==========================================================
   03_PAISES_Y_TRAMOS/06_reino_unido_gales/tramo_2_dylife_clwyedog.js
   STAGEMETRY v5.17 — TRAMO DE BOSQUE CMR 04 REALISTA
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "uk_ss2",
  "country": "uk",
  "code": "UK // SS2",
  "name": "DYLIFE (CLWYEDOG)",
  "subtitle": "4.8 km Reino Unido • Bosque de coníferas de Gales, pista rápida de grava media/ligera, puente y 2 vados • Cercas de piedra y pasos por granjas",
  "defaultWeather": "overcast",
  "surface": "gravel",
  "deepForest": true,
  "biome": "uk_wales_forest",
  "baseHalfWidth": 3.65,
  "fords": [
    {
      "u": 0.28,
      "len": 22,
      "name": "VADO LAGO CLWYEDOG"
    },
    {
      "u": 0.78,
      "len": 24,
      "name": "VADO FORESTAL DYLIFE"
    }
  ],
  "targetTimes": {
    "gold": 200,
    "silver": 230,
    "bronze": 267
  },
  "seed": 612,
  "segments": [
    {
      "type": "straight",
      "length": 147,
      "turn": 0,
      "dy": 1.1,
      "wander": 0.9,
      "width": 7.21,
      "forest": 2.7,
      "rutDepth": 0.63,
      "gripVar": 0.83
    },
    {
      "type": "curve",
      "length": 123,
      "turn": -46,
      "dy": -4.9,
      "width": 6.44,
      "entry": 0.2,
      "exit": 0.24,
      "tightens": true,
      "forest": 2.65,
      "rutDepth": 0.64,
      "gripVar": 0.84,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 152,
      "turn": 66,
      "dy": 3.8,
      "width": 7.76,
      "entry": 0.16,
      "exit": 0.24,
      "camber": 3.1,
      "forest": 2.64,
      "rutDepth": 0.56,
      "gripVar": 0.87
    },
    {
      "type": "curve",
      "length": 129,
      "turn": -66,
      "dy": -3.1,
      "width": 7.19,
      "entry": 0.23,
      "exit": 0.28,
      "camber": 1.1,
      "forest": 2.84,
      "rutDepth": 0.59
    },
    {
      "type": "crest",
      "length": 212,
      "turn": 26,
      "dy": -0.8,
      "crest": 4.7,
      "crestPos": 0.44,
      "width": 7.98,
      "forest": 2.29,
      "rutDepth": 0.51,
      "gripVar": 0.9
    },
    {
      "type": "curve",
      "length": 137,
      "turn": 66,
      "dy": -0.3,
      "width": 6.59,
      "entry": 0.23,
      "exit": 0.29,
      "tightens": true,
      "forest": 2.73,
      "rutDepth": 0.57,
      "gripVar": 0.84
    },
    {
      "type": "curve",
      "length": 133,
      "turn": -85,
      "dy": -3.5,
      "width": 6.42,
      "entry": 0.17,
      "exit": 0.25,
      "forest": 2.81,
      "rutDepth": 0.49
    },
    {
      "type": "curve",
      "length": 138,
      "turn": 66,
      "dy": -0.5,
      "width": 7.1,
      "entry": 0.18,
      "exit": 0.27,
      "tightens": true,
      "forest": 2.49,
      "rutDepth": 0.54,
      "gripVar": 0.86,
      "rockCut": -1
    },
    {
      "type": "crest",
      "length": 195,
      "turn": -18,
      "dy": -4.4,
      "crest": 4.3,
      "crestPos": 0.51,
      "width": 6.89,
      "forest": 2.54,
      "rutDepth": 0.53
    },
    {
      "type": "compound",
      "length": 291,
      "dy": -6.1,
      "parts": [
        {
          "frac": 0.47,
          "turn": -55,
          "width": 7.03,
          "tightens": true,
          "camber": -2.0
        },
        {
          "frac": 0.48,
          "turn": 65,
          "width": 7.21
        }
      ],
      "forest": 2.22,
      "rutDepth": 0.61
    },
    {
      "type": "bridge",
      "length": 94,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE PRESA CLWYEDOG",
      "style": "steel_arch",
      "accentColor": 2903614
    },
    {
      "type": "curve",
      "length": 150,
      "turn": -65,
      "dy": 3.1,
      "width": 6.66,
      "entry": 0.26,
      "exit": 0.24,
      "opens": true,
      "forest": 2.78,
      "rutDepth": 0.52,
      "gripVar": 0.87
    },
    {
      "type": "crest",
      "length": 249,
      "turn": 29,
      "dy": 5.1,
      "crest": 5.9,
      "crestPos": 0.51,
      "width": 7.5,
      "forest": 2.77,
      "rutDepth": 0.55,
      "gripVar": 0.83
    },
    {
      "type": "compound",
      "length": 280,
      "dy": 7.2,
      "parts": [
        {
          "frac": 0.48,
          "turn": 63,
          "width": 6.98,
          "tightens": true
        },
        {
          "frac": 0.54,
          "turn": -77,
          "width": 6.45,
          "tightens": true
        }
      ],
      "forest": 2.33,
      "rutDepth": 0.5,
      "rockCut": 1
    },
    {
      "type": "straight",
      "length": 141,
      "turn": 0,
      "dy": 1.8,
      "wander": 0.5,
      "width": 6.84,
      "forest": 2.69,
      "rutDepth": 0.63,
      "gripVar": 0.84
    },
    {
      "type": "real_hairpin",
      "length": 171,
      "angle": 155,
      "side": 1,
      "dy": 6.0,
      "width": 6.62,
      "apexPos": 0.4,
      "apexWiden": 1.2,
      "camber": -1.8,
      "forest": 2.21,
      "rutDepth": 0.56,
      "gripVar": 0.87
    },
    {
      "type": "straight",
      "length": 148,
      "turn": 0,
      "dy": 5.4,
      "width": 7.29,
      "wander": 0.8,
      "forest": 2.89,
      "rutDepth": 0.64,
      "valley": -1
    },
    {
      "type": "real_hairpin",
      "length": 172,
      "angle": 158,
      "side": -1,
      "dy": 4.0,
      "width": 6.76,
      "apexPos": 0.44,
      "apexWiden": 1.07,
      "camber": -1.0,
      "forest": 2.6,
      "rutDepth": 0.65
    },
    {
      "type": "compound",
      "length": 261,
      "dy": 3.6,
      "parts": [
        {
          "frac": 0.45,
          "turn": 59,
          "width": 6.4,
          "camber": 2.1
        },
        {
          "frac": 0.48,
          "turn": -67,
          "width": 6.74,
          "opens": true
        }
      ],
      "forest": 2.25,
      "rutDepth": 0.55,
      "gripVar": 0.83
    },
    {
      "type": "chicane",
      "length": 153,
      "side": -1,
      "turn": 7,
      "dy": 0.7,
      "width": 6.83,
      "forest": 2.41,
      "rutDepth": 0.49,
      "gripVar": 0.91,
      "rockCut": -1
    },
    {
      "type": "s_bends",
      "length": 298,
      "amp": 36,
      "cycles": 2,
      "turn": 22,
      "dy": 1.7,
      "width": 7.13,
      "forest": 2.84,
      "rutDepth": 0.59,
      "rockCut": 1
    },
    {
      "type": "straight",
      "length": 191,
      "turn": -8,
      "dy": 2.9,
      "wander": 1.1,
      "width": 6.64,
      "forest": 2.43,
      "rutDepth": 0.6
    },
    {
      "type": "compound",
      "length": 302,
      "dy": 6.0,
      "parts": [
        {
          "frac": 0.52,
          "turn": 67,
          "width": 7.26
        },
        {
          "frac": 0.52,
          "turn": -67,
          "width": 7.38,
          "tightens": true,
          "camber": 2.8
        }
      ],
      "forest": 2.81,
      "rutDepth": 0.61
    },
    {
      "type": "curve",
      "length": 126,
      "turn": 67,
      "dy": -8.0,
      "width": 7.67,
      "entry": 0.29,
      "exit": 0.28,
      "tightens": true,
      "forest": 2.43,
      "rutDepth": 0.62
    },
    {
      "type": "curve",
      "length": 206,
      "turn": -39.1,
      "dy": 1.0,
      "width": 7.78,
      "wander": 0,
      "forest": 2.43,
      "rutDepth": 0.55
    }
  ]
});
}
