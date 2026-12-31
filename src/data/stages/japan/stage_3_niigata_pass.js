/* ==========================================================
   03_PAISES_Y_TRAMOS/07_japon_bosques/tramo_3_niigata_pass.js
   STAGEMETRY v5.42 — TRAMO MARATÓN WRC (12.5 KM • 5–7 MIN)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "jp_ss3",
  "country": "japan",
  "code": "JP // SS3",
  "name": "NIIGATA MOUNTAIN PASS",
  "subtitle": "12.7 km Endurance • Asfalto mojado bajo lluvia, bosque denso de cedros, 2 túneles, 2 puentes y horquillas",
  "defaultWeather": "rain",
  "surface": "tarmac",
  "baseHalfWidth": 3.4,
  "targetTimes": {
    "gold": 431,
    "silver": 486,
    "bronze": 555
  },
  "seed": 733,
  "marathon": true,
  "biome": "japan_cedar_forest",
  "deepForest": true,
  "segments": [
    {
      "type": "straight",
      "length": 142,
      "turn": 0,
      "dy": -1.4,
      "wander": 0.8,
      "width": 6.48,
      "forest": 2.25,
      "rutDepth": 0.19,
      "gripVar": 0.92
    },
    {
      "type": "chicane",
      "length": 172,
      "side": 1,
      "turn": -6,
      "dy": 1.3,
      "width": 6.17,
      "forest": 2.51,
      "rutDepth": 0.2,
      "gripVar": 0.91,
      "rockCut": 1
    },
    {
      "type": "compound",
      "length": 304,
      "dy": -1.6,
      "parts": [
        {
          "frac": 0.53,
          "turn": 52,
          "width": 7.13,
          "tightens": true
        },
        {
          "frac": 0.46,
          "turn": -61,
          "width": 6.29,
          "tightens": true
        }
      ],
      "forest": 2.42,
      "rutDepth": 0.24
    },
    {
      "type": "curve",
      "length": 139,
      "turn": 61,
      "dy": -8.7,
      "width": 6.94,
      "entry": 0.23,
      "exit": 0.19,
      "tightens": true,
      "forest": 2.8,
      "rutDepth": 0.28,
      "gripVar": 0.95,
      "valley": 1
    },
    {
      "type": "chicane",
      "length": 170,
      "side": -1,
      "turn": -6,
      "dy": 1.1,
      "width": 6.15,
      "forest": 2.3,
      "rutDepth": 0.18,
      "gripVar": 0.94,
      "rockCut": 1
    },
    {
      "type": "compound",
      "length": 406,
      "dy": -3.9,
      "parts": [
        {
          "frac": 0.32,
          "turn": -73,
          "width": 7.03,
          "tightens": true
        },
        {
          "frac": 0.31,
          "turn": 64,
          "width": 7.08
        },
        {
          "frac": 0.34,
          "turn": -62,
          "width": 6.99,
          "opens": true
        }
      ],
      "forest": 2.71,
      "rutDepth": 0.22,
      "gripVar": 0.97,
      "rockCut": 1
    },
    {
      "type": "straight",
      "length": 117,
      "turn": 0,
      "dy": 2.6,
      "wander": 0.6,
      "width": 7.04,
      "forest": 2.84,
      "rutDepth": 0.25,
      "gripVar": 0.97,
      "valley": -1
    },
    {
      "type": "real_hairpin",
      "length": 154,
      "angle": 168,
      "side": 1,
      "dy": -4.2,
      "width": 6.18,
      "apexPos": 0.41,
      "apexWiden": 0.97,
      "camber": 0.4,
      "forest": 2.32,
      "rutDepth": 0.19,
      "gripVar": 0.91,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 153,
      "turn": -11,
      "dy": -5.3,
      "width": 6.47,
      "wander": 0,
      "forest": 2.71,
      "rutDepth": 0.21,
      "valley": -1
    },
    {
      "type": "real_hairpin",
      "length": 161,
      "angle": 171,
      "side": -1,
      "dy": -7.8,
      "width": 7.14,
      "apexPos": 0.57,
      "apexWiden": 1.15,
      "camber": -1.4,
      "forest": 2.47,
      "rutDepth": 0.16,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 150,
      "turn": 72,
      "dy": -2.8,
      "width": 7.19,
      "entry": 0.18,
      "exit": 0.28,
      "tightens": true,
      "forest": 2.87,
      "rutDepth": 0.22
    },
    {
      "type": "crest",
      "length": 205,
      "turn": -18,
      "dy": -6.3,
      "crest": 4.3,
      "crestPos": 0.51,
      "width": 7.24,
      "forest": 2.63,
      "rutDepth": 0.23,
      "gripVar": 0.98,
      "rockCut": -1,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 137,
      "turn": -55,
      "dy": 7.0,
      "width": 6.56,
      "entry": 0.18,
      "exit": 0.28,
      "tightens": true,
      "forest": 2.67,
      "rutDepth": 0.23,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "straight",
      "length": 210,
      "turn": 1,
      "dy": 5.3,
      "wander": 0.8,
      "width": 7.42,
      "forest": 2.89,
      "rutDepth": 0.25,
      "gripVar": 0.91,
      "rockCut": -1
    },
    {
      "type": "bridge",
      "length": 110,
      "dy": 0,
      "width": 7.4,
      "style": "steel_arch",
      "name": "PUENTE SHINANO",
      "forest": 0.65,
      "turn": 0
    },
    {
      "type": "curve",
      "length": 114,
      "turn": 91,
      "dy": -1.6,
      "width": 7.34,
      "entry": 0.21,
      "exit": 0.22,
      "tightens": true,
      "camber": 0.7,
      "forest": 2.81,
      "rutDepth": 0.19,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 151,
      "turn": -80,
      "dy": -3.6,
      "width": 6.1,
      "entry": 0.28,
      "exit": 0.24,
      "tightens": true,
      "forest": 2.81,
      "rutDepth": 0.18,
      "gripVar": 0.94,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "straight",
      "length": 188,
      "turn": 10,
      "dy": 2.5,
      "wander": 1.8,
      "width": 7.56,
      "forest": 2.75,
      "rutDepth": 0.23,
      "valley": -1
    },
    {
      "type": "real_hairpin",
      "length": 174,
      "angle": 157,
      "side": 1,
      "dy": 10.1,
      "width": 6.39,
      "apexPos": 0.48,
      "apexWiden": 1.2,
      "camber": 3.4,
      "forest": 2.79,
      "rutDepth": 0.19,
      "gripVar": 0.94,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "straight",
      "length": 131,
      "turn": 0,
      "dy": 8.4,
      "width": 7.02,
      "wander": 0.6,
      "forest": 2.38,
      "rutDepth": 0.26,
      "gripVar": 0.95,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "real_hairpin",
      "length": 151,
      "angle": 151,
      "side": -1,
      "dy": 9.5,
      "width": 6.83,
      "apexPos": 0.52,
      "apexWiden": 1.36,
      "camber": 0.1,
      "forest": 2.74,
      "rutDepth": 0.18,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "straight",
      "length": 219,
      "turn": 1,
      "dy": -4.6,
      "wander": 2.0,
      "width": 6.84,
      "forest": 2.84,
      "rutDepth": 0.18,
      "gripVar": 0.91,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 145,
      "turn": 63,
      "dy": -8.9,
      "width": 6.77,
      "entry": 0.22,
      "exit": 0.25,
      "tightens": true,
      "camber": -3.8,
      "forest": 2.86,
      "rutDepth": 0.27,
      "gripVar": 0.91,
      "valley": 1
    },
    {
      "type": "chicane",
      "length": 175,
      "side": 1,
      "turn": -8,
      "dy": -1.5,
      "width": 5.95,
      "forest": 2.47,
      "rutDepth": 0.19,
      "gripVar": 0.96,
      "rockCut": -1,
      "valley": -1
    },
    {
      "type": "s_bends",
      "length": 269,
      "amp": 33,
      "cycles": 2,
      "turn": -12,
      "dy": 1.1,
      "width": 6.57,
      "forest": 2.7,
      "rutDepth": 0.16,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 146,
      "turn": -72,
      "dy": 6.8,
      "width": 7.13,
      "entry": 0.19,
      "exit": 0.25,
      "camber": 3.5,
      "forest": 2.32,
      "rutDepth": 0.19,
      "rockCut": 1
    },
    {
      "type": "straight",
      "length": 148,
      "turn": 0,
      "dy": 1.6,
      "wander": 0.8,
      "width": 7.38,
      "forest": 2.76,
      "rutDepth": 0.23,
      "gripVar": 0.92,
      "valley": 1
    },
    {
      "type": "real_hairpin",
      "length": 150,
      "angle": 174,
      "side": 1,
      "dy": 4.4,
      "width": 6.12,
      "apexPos": 0.4,
      "apexWiden": 0.95,
      "camber": 2.4,
      "forest": 2.25,
      "rutDepth": 0.2,
      "gripVar": 0.91,
      "rockCut": -1
    },
    {
      "type": "curve",
      "length": 153,
      "turn": -9,
      "dy": 6.2,
      "width": 6.12,
      "wander": 0,
      "forest": 2.87,
      "rutDepth": 0.28,
      "gripVar": 0.94,
      "valley": -1
    },
    {
      "type": "real_hairpin",
      "length": 157,
      "angle": 145,
      "side": -1,
      "dy": 5.0,
      "width": 6.02,
      "apexPos": 0.45,
      "apexWiden": 1.33,
      "camber": -3.5,
      "forest": 2.25,
      "rutDepth": 0.18,
      "rockCut": 1
    },
    {
      "type": "straight",
      "length": 173,
      "turn": 7,
      "dy": 1.3,
      "wander": 1.4,
      "width": 6.56,
      "forest": 2.74,
      "rutDepth": 0.18
    },
    {
      "type": "compound",
      "length": 331,
      "dy": -7.5,
      "parts": [
        {
          "frac": 0.48,
          "turn": 63,
          "width": 6.93
        },
        {
          "frac": 0.51,
          "turn": -60,
          "width": 6.97
        }
      ],
      "forest": 2.68,
      "rutDepth": 0.26,
      "valley": 1
    },
    {
      "type": "real_hairpin",
      "length": 173,
      "angle": 156,
      "side": 1,
      "dy": 6.0,
      "width": 7.0,
      "apexPos": 0.53,
      "apexWiden": 1.18,
      "camber": -0.3,
      "forest": 2.86,
      "rutDepth": 0.23,
      "rockCut": -1
    },
    {
      "type": "straight",
      "length": 165,
      "turn": 0,
      "dy": 3.4,
      "width": 6.19,
      "wander": 0.5,
      "forest": 2.9,
      "rutDepth": 0.18,
      "gripVar": 0.94,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "real_hairpin",
      "length": 169,
      "angle": 161,
      "side": -1,
      "dy": 6.0,
      "width": 6.08,
      "apexPos": 0.44,
      "apexWiden": 1.2,
      "camber": -0.4,
      "forest": 2.27,
      "rutDepth": 0.2,
      "gripVar": 0.95,
      "rockCut": 1
    },
    {
      "type": "tunnel",
      "length": 160,
      "dy": 1.0,
      "width": 7.4,
      "style": "stone_portal_amber",
      "name": "TÚNEL TOKAMACHI",
      "forest": 0.7,
      "turn": 0
    },
    {
      "type": "compound",
      "length": 415,
      "dy": -7.2,
      "parts": [
        {
          "frac": 0.37,
          "turn": 67,
          "width": 6.79,
          "tightens": true
        },
        {
          "frac": 0.37,
          "turn": -74,
          "width": 7.09,
          "opens": true
        },
        {
          "frac": 0.32,
          "turn": 70,
          "width": 6.42,
          "camber": -2.1
        }
      ],
      "forest": 2.33,
      "rutDepth": 0.23
    },
    {
      "type": "straight",
      "length": 216,
      "turn": -1,
      "dy": -0.7,
      "wander": 0.9,
      "width": 6.52,
      "forest": 2.21,
      "rutDepth": 0.23,
      "rockCut": -1
    },
    {
      "type": "hairpin",
      "length": 151,
      "angle": 168,
      "side": -1,
      "dy": 9.0,
      "width": 6.84,
      "apexPos": 0.43,
      "apexWiden": 1.31,
      "camber": -1.0,
      "forest": 2.34,
      "rutDepth": 0.26,
      "gripVar": 0.94,
      "rockCut": 1
    },
    {
      "type": "straight",
      "length": 120,
      "turn": 0,
      "dy": 8.4,
      "width": 6.36,
      "wander": 1.0,
      "forest": 2.55,
      "rutDepth": 0.25
    },
    {
      "type": "real_hairpin",
      "length": 163,
      "angle": 145,
      "side": 1,
      "dy": 10.4,
      "width": 6.09,
      "apexPos": 0.49,
      "apexWiden": 0.98,
      "camber": -4.0,
      "forest": 2.35,
      "rutDepth": 0.18,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 116,
      "turn": -64,
      "dy": 3.5,
      "width": 6.9,
      "entry": 0.27,
      "exit": 0.25,
      "tightens": true,
      "forest": 2.45,
      "rutDepth": 0.19,
      "gripVar": 0.95,
      "valley": -1
    },
    {
      "type": "compound",
      "length": 258,
      "dy": -0.4,
      "parts": [
        {
          "frac": 0.51,
          "turn": 77,
          "width": 7.23,
          "tightens": true
        },
        {
          "frac": 0.5,
          "turn": -73,
          "width": 6.77
        }
      ],
      "forest": 2.49,
      "rutDepth": 0.18
    },
    {
      "type": "crest",
      "length": 200,
      "turn": 31,
      "dy": 3.8,
      "crest": 4.0,
      "crestPos": 0.43,
      "width": 7.12,
      "forest": 2.72,
      "rutDepth": 0.23,
      "gripVar": 0.94,
      "valley": -1
    },
    {
      "type": "compound",
      "length": 456,
      "dy": -7.8,
      "parts": [
        {
          "frac": 0.3,
          "turn": 53,
          "width": 6.31,
          "tightens": true,
          "camber": 0.4
        },
        {
          "frac": 0.38,
          "turn": -68,
          "width": 7.16,
          "opens": true
        },
        {
          "frac": 0.32,
          "turn": 65,
          "width": 6.13,
          "tightens": true,
          "camber": 1.5
        }
      ],
      "forest": 2.54,
      "rutDepth": 0.27,
      "gripVar": 0.91,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 136,
      "turn": -85,
      "dy": -2.0,
      "width": 6.44,
      "entry": 0.18,
      "exit": 0.3,
      "tightens": true,
      "camber": 0.6,
      "forest": 2.3,
      "rutDepth": 0.25,
      "gripVar": 0.97,
      "valley": -1
    },
    {
      "type": "s_bends",
      "length": 289,
      "amp": 43,
      "cycles": 2,
      "turn": 18,
      "dy": 6.8,
      "width": 7.39,
      "forest": 2.77,
      "rutDepth": 0.24,
      "gripVar": 0.96
    },
    {
      "type": "bridge",
      "length": 105,
      "dy": 0,
      "width": 7.4,
      "style": "steel_arch",
      "name": "PUENTE YUZAWA",
      "forest": 0.65,
      "turn": 0
    },
    {
      "type": "s_bends",
      "length": 294,
      "amp": 43,
      "cycles": 2,
      "turn": 11,
      "dy": 1.6,
      "width": 6.01,
      "forest": 2.75,
      "rutDepth": 0.27,
      "gripVar": 0.93,
      "rockCut": -1
    },
    {
      "type": "compound",
      "length": 430,
      "dy": -8.2,
      "parts": [
        {
          "frac": 0.35,
          "turn": 63,
          "width": 6.12,
          "tightens": true,
          "camber": 2.1
        },
        {
          "frac": 0.38,
          "turn": -72,
          "width": 6.98
        },
        {
          "frac": 0.31,
          "turn": 61,
          "width": 6.36,
          "tightens": true,
          "camber": -3.0
        }
      ],
      "forest": 2.79,
      "rutDepth": 0.18,
      "gripVar": 0.9
    },
    {
      "type": "crest",
      "length": 260,
      "turn": -38,
      "dy": 4.7,
      "crest": 4.4,
      "crestPos": 0.52,
      "width": 6.45,
      "forest": 2.38,
      "rutDepth": 0.23,
      "gripVar": 0.97
    },
    {
      "type": "s_bends",
      "length": 374,
      "amp": 37,
      "cycles": 3,
      "turn": -11,
      "dy": 3.6,
      "width": 6.45,
      "forest": 2.4,
      "rutDepth": 0.22,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 152,
      "turn": 60,
      "dy": 3.8,
      "width": 6.14,
      "entry": 0.27,
      "exit": 0.19,
      "forest": 2.86,
      "rutDepth": 0.17,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 149,
      "turn": -86,
      "dy": 8.2,
      "width": 6.57,
      "entry": 0.25,
      "exit": 0.28,
      "tightens": true,
      "camber": 3.1,
      "forest": 2.7,
      "rutDepth": 0.23,
      "valley": -1
    },
    {
      "type": "tunnel",
      "length": 145,
      "dy": -0.8,
      "width": 7.4,
      "style": "stone_portal_amber",
      "name": "TÚNEL NIIGATA",
      "forest": 0.7,
      "turn": 0
    },
    {
      "type": "s_bends",
      "length": 315,
      "amp": 33,
      "cycles": 2,
      "turn": 11,
      "dy": 6.9,
      "width": 6.86,
      "forest": 2.26,
      "rutDepth": 0.23,
      "gripVar": 0.92
    },
    {
      "type": "curve",
      "length": 144,
      "turn": 75,
      "dy": 10.5,
      "width": 6.27,
      "entry": 0.19,
      "exit": 0.26,
      "tightens": true,
      "camber": -2.9,
      "forest": 2.67,
      "rutDepth": 0.19,
      "gripVar": 0.91,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 113,
      "turn": -86,
      "dy": -0.4,
      "width": 6.03,
      "entry": 0.22,
      "exit": 0.22,
      "tightens": true,
      "camber": -2.6,
      "forest": 2.22,
      "rutDepth": 0.19,
      "gripVar": 0.94,
      "valley": -1
    },
    {
      "type": "s_bends",
      "length": 315,
      "amp": 33,
      "cycles": 2,
      "turn": 14,
      "dy": 4.3,
      "width": 6.07,
      "forest": 2.5,
      "rutDepth": 0.28,
      "gripVar": 0.96,
      "rockCut": -1
    },
    {
      "type": "chicane",
      "length": 171,
      "side": -1,
      "turn": 8,
      "dy": -1.8,
      "width": 6.95,
      "forest": 2.77,
      "rutDepth": 0.17
    },
    {
      "type": "compound",
      "length": 386,
      "dy": -4.2,
      "parts": [
        {
          "frac": 0.36,
          "turn": 64,
          "width": 6.81,
          "tightens": true,
          "camber": 2.6
        },
        {
          "frac": 0.38,
          "turn": -72,
          "width": 6.95,
          "tightens": true
        },
        {
          "frac": 0.37,
          "turn": 59,
          "width": 6.35,
          "camber": -2.9
        }
      ],
      "forest": 2.77,
      "rutDepth": 0.21
    },
    {
      "type": "straight",
      "length": 154,
      "turn": -6,
      "dy": 1.5,
      "wander": 1.4,
      "width": 7.48,
      "forest": 2.63,
      "rutDepth": 0.21,
      "gripVar": 0.92,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 161,
      "turn": -22.9,
      "dy": 1.1,
      "width": 7.13,
      "wander": 0,
      "forest": 2.47,
      "rutDepth": 0.24,
      "rockCut": 1
    }
  ]
});
}
