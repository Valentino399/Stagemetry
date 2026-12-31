/* ==========================================================
   03_PAISES_Y_TRAMOS/04_monaco_hielo/tramo_5_turini_endurance.js
   STAGEMETRY v5.42 — TRAMO MARATÓN WRC (11.6 KM • 5–7 MIN)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "mc_ss5",
  "country": "monaco",
  "code": "MC // SS5",
  "name": "TURINI - LA BOLLÈNE ENDURANCE",
  "subtitle": "11.9 km Endurance • Asfalto alpino técnico, horquillas enlazadas, 2 túneles, viaducto y 9 placas de hielo",
  "defaultWeather": "sunset",
  "surface": "tarmac",
  "baseHalfWidth": 3.35,
  "targetTimes": {
    "gold": 432,
    "silver": 486,
    "bronze": 552
  },
  "seed": 4055,
  "marathon": true,
  "icePatches": [
    {
      "u": 0.11,
      "len": 56
    },
    {
      "u": 0.2,
      "len": 56
    },
    {
      "u": 0.36,
      "len": 56
    },
    {
      "u": 0.45,
      "len": 56
    },
    {
      "u": 0.5,
      "len": 56
    },
    {
      "u": 0.64,
      "len": 56
    },
    {
      "u": 0.72,
      "len": 56
    },
    {
      "u": 0.86,
      "len": 56
    },
    {
      "u": 0.91,
      "len": 56
    }
  ],
  "segments": [
    {
      "type": "straight",
      "length": 142,
      "turn": 0,
      "dy": 2.2,
      "wander": 1.1,
      "width": 7.04,
      "forest": 0.66,
      "rutDepth": 0.26
    },
    {
      "type": "compound",
      "length": 370,
      "dy": 2.4,
      "parts": [
        {
          "frac": 0.34,
          "turn": -46,
          "width": 6.25
        },
        {
          "frac": 0.33,
          "turn": 54,
          "width": 6.31,
          "tightens": true
        },
        {
          "frac": 0.3,
          "turn": -50,
          "width": 7.0,
          "tightens": true
        }
      ],
      "forest": 0.79,
      "rutDepth": 0.16,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 114,
      "turn": 82,
      "dy": 4.2,
      "width": 6.73,
      "entry": 0.21,
      "exit": 0.28,
      "tightens": true,
      "forest": 0.64,
      "rutDepth": 0.21,
      "valley": 1
    },
    {
      "type": "straight",
      "length": 116,
      "turn": 0,
      "dy": -2.4,
      "wander": 1.0,
      "width": 7.07,
      "forest": 0.6,
      "rutDepth": 0.24,
      "gripVar": 0.9,
      "valley": 1
    },
    {
      "type": "real_hairpin",
      "length": 146,
      "angle": 164,
      "side": -1,
      "dy": -4.0,
      "width": 7.19,
      "apexPos": 0.53,
      "apexWiden": 1.37,
      "camber": -1.4,
      "forest": 0.54,
      "rutDepth": 0.18,
      "gripVar": 0.87,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "straight",
      "length": 138,
      "turn": 0,
      "dy": -4.8,
      "width": 6.97,
      "wander": 1.1,
      "forest": 0.77,
      "rutDepth": 0.16,
      "gripVar": 0.94,
      "rockCut": 1,
      "valley": 1
    },
    {
      "type": "real_hairpin",
      "length": 163,
      "angle": 145,
      "side": 1,
      "dy": -9.8,
      "width": 6.98,
      "apexPos": 0.58,
      "apexWiden": 1.08,
      "camber": -3.1,
      "forest": 0.67,
      "rutDepth": 0.17,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 132,
      "turn": -67,
      "dy": 9.3,
      "width": 6.24,
      "entry": 0.24,
      "exit": 0.23,
      "forest": 0.8,
      "rutDepth": 0.18,
      "gripVar": 0.9,
      "rockCut": 1
    },
    {
      "type": "straight",
      "length": 181,
      "turn": 4,
      "dy": -2.7,
      "wander": 1.9,
      "width": 7.2,
      "forest": 0.4,
      "rutDepth": 0.17,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 155,
      "turn": 88,
      "dy": -3.3,
      "width": 7.05,
      "entry": 0.17,
      "exit": 0.2,
      "tightens": true,
      "camber": 0.6,
      "forest": 0.61,
      "rutDepth": 0.22,
      "gripVar": 0.9,
      "valley": 1
    },
    {
      "type": "compound",
      "length": 324,
      "dy": 11.7,
      "parts": [
        {
          "frac": 0.55,
          "turn": -56,
          "width": 6.82
        },
        {
          "frac": 0.54,
          "turn": 52,
          "width": 7.1,
          "opens": true,
          "camber": -1.9
        }
      ],
      "forest": 0.32,
      "rutDepth": 0.24,
      "gripVar": 0.87,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "straight",
      "length": 142,
      "turn": 0,
      "dy": -4.3,
      "wander": 1.2,
      "width": 6.03,
      "forest": 0.33,
      "rutDepth": 0.26,
      "rockCut": -1
    },
    {
      "type": "real_hairpin",
      "length": 156,
      "angle": 163,
      "side": -1,
      "dy": 7.1,
      "width": 6.6,
      "apexPos": 0.52,
      "apexWiden": 1.27,
      "camber": -1.8,
      "forest": 0.5,
      "rutDepth": 0.16,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 159,
      "turn": 16,
      "dy": 6.0,
      "width": 5.93,
      "wander": 0,
      "forest": 0.43,
      "rutDepth": 0.16,
      "gripVar": 0.9,
      "rockCut": -1
    },
    {
      "type": "real_hairpin",
      "length": 170,
      "angle": 145,
      "side": 1,
      "dy": 5.0,
      "width": 6.68,
      "apexPos": 0.49,
      "apexWiden": 1.33,
      "camber": -0.3,
      "forest": 0.61,
      "rutDepth": 0.19,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "compound",
      "length": 352,
      "dy": 7.4,
      "parts": [
        {
          "frac": 0.48,
          "turn": -78,
          "width": 6.59,
          "tightens": true
        },
        {
          "frac": 0.51,
          "turn": 57,
          "width": 5.9,
          "opens": true
        }
      ],
      "forest": 0.59,
      "rutDepth": 0.28,
      "gripVar": 0.87,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 126,
      "turn": -65,
      "dy": 9.7,
      "width": 5.96,
      "entry": 0.19,
      "exit": 0.26,
      "tightens": true,
      "camber": -2.6,
      "forest": 0.76,
      "rutDepth": 0.22,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 133,
      "turn": 74,
      "dy": 4.2,
      "width": 6.95,
      "entry": 0.23,
      "exit": 0.26,
      "forest": 0.78,
      "rutDepth": 0.22
    },
    {
      "type": "hairpin",
      "length": 162,
      "angle": 174,
      "side": -1,
      "dy": 9.0,
      "width": 6.36,
      "apexPos": 0.5,
      "apexWiden": 1.3,
      "camber": 0.7,
      "forest": 0.73,
      "rutDepth": 0.28,
      "gripVar": 0.91,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 139,
      "turn": 10,
      "dy": 8.6,
      "width": 6.61,
      "wander": 0,
      "forest": 0.79,
      "rutDepth": 0.18,
      "rockCut": -1,
      "valley": -1
    },
    {
      "type": "real_hairpin",
      "length": 169,
      "angle": 173,
      "side": 1,
      "dy": 10.2,
      "width": 6.62,
      "apexPos": 0.46,
      "apexWiden": 1.27,
      "camber": -0.6,
      "forest": 0.52,
      "rutDepth": 0.21,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "tunnel",
      "length": 165,
      "dy": 1.2,
      "width": 7.2,
      "style": "stone_portal_amber",
      "name": "TÚNEL DE LA VÉSUBIE",
      "forest": 0.35,
      "turn": 0
    },
    {
      "type": "chicane",
      "length": 179,
      "side": -1,
      "turn": -9,
      "dy": 1.6,
      "width": 5.84,
      "forest": 0.35,
      "rutDepth": 0.21,
      "gripVar": 0.85,
      "rockCut": -1,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 130,
      "turn": -74,
      "dy": -1.0,
      "width": 6.03,
      "entry": 0.17,
      "exit": 0.3,
      "opens": true,
      "camber": -1.6,
      "forest": 0.71,
      "rutDepth": 0.22,
      "gripVar": 0.84,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 143,
      "turn": 92,
      "dy": -11.6,
      "width": 5.88,
      "entry": 0.19,
      "exit": 0.24,
      "forest": 0.3,
      "rutDepth": 0.21,
      "gripVar": 0.95
    },
    {
      "type": "jump",
      "length": 243,
      "turn": -11,
      "dy": 1.4,
      "crest": 4.7,
      "crestPos": 0.44,
      "width": 7.15,
      "forest": 0.69,
      "rutDepth": 0.24,
      "gripVar": 0.84
    },
    {
      "type": "real_hairpin",
      "length": 161,
      "angle": 175,
      "side": -1,
      "dy": -9.6,
      "width": 6.39,
      "apexPos": 0.57,
      "apexWiden": 1.17,
      "camber": -1.3,
      "forest": 0.35,
      "rutDepth": 0.27,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 138,
      "turn": 14,
      "dy": -6.3,
      "width": 6.11,
      "wander": 0,
      "forest": 0.57,
      "rutDepth": 0.22,
      "gripVar": 0.9,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "real_hairpin",
      "length": 153,
      "angle": 176,
      "side": 1,
      "dy": -8.4,
      "width": 6.91,
      "apexPos": 0.49,
      "apexWiden": 1.13,
      "camber": 0.0,
      "forest": 0.53,
      "rutDepth": 0.2,
      "gripVar": 0.85,
      "rockCut": -1
    },
    {
      "type": "crest",
      "length": 186,
      "turn": -28,
      "dy": -1.4,
      "crest": 4.4,
      "crestPos": 0.45,
      "width": 6.98,
      "forest": 0.34,
      "rutDepth": 0.25,
      "valley": 1
    },
    {
      "type": "chicane",
      "length": 172,
      "side": 1,
      "turn": 11,
      "dy": 1.8,
      "width": 6.64,
      "forest": 0.68,
      "rutDepth": 0.2,
      "rockCut": 1,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 123,
      "turn": -79,
      "dy": 7.2,
      "width": 6.99,
      "entry": 0.3,
      "exit": 0.23,
      "camber": 2.3,
      "forest": 0.67,
      "rutDepth": 0.24,
      "gripVar": 0.96,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "compound",
      "length": 367,
      "dy": 4.9,
      "parts": [
        {
          "frac": 0.3,
          "turn": 66,
          "width": 6.47
        },
        {
          "frac": 0.3,
          "turn": -66,
          "width": 6.91
        },
        {
          "frac": 0.35,
          "turn": 75,
          "width": 6.88,
          "camber": 0.6
        }
      ],
      "forest": 0.35,
      "rutDepth": 0.27,
      "rockCut": -1
    },
    {
      "type": "crest",
      "length": 209,
      "turn": -40,
      "dy": -0.8,
      "crest": 4.8,
      "crestPos": 0.54,
      "width": 7.15,
      "forest": 0.54,
      "rutDepth": 0.2,
      "rockCut": -1
    },
    {
      "type": "s_bends",
      "length": 372,
      "amp": 35,
      "cycles": 3,
      "turn": -14,
      "dy": 5.7,
      "width": 7.04,
      "forest": 0.33,
      "rutDepth": 0.28,
      "gripVar": 0.93,
      "rockCut": -1
    },
    {
      "type": "curve",
      "length": 115,
      "turn": 71,
      "dy": -4.9,
      "width": 6.81,
      "entry": 0.23,
      "exit": 0.27,
      "forest": 0.5,
      "rutDepth": 0.27,
      "gripVar": 0.93
    },
    {
      "type": "bridge",
      "length": 115,
      "dy": 0,
      "width": 7.2,
      "style": "stone_arch",
      "name": "VIADUCTO COL DE TURINI",
      "forest": 0.3,
      "turn": 0
    },
    {
      "type": "curve",
      "length": 139,
      "turn": -92,
      "dy": -2.4,
      "width": 5.88,
      "entry": 0.19,
      "exit": 0.28,
      "tightens": true,
      "camber": -2.0,
      "forest": 0.58,
      "rutDepth": 0.28,
      "gripVar": 0.87,
      "valley": -1
    },
    {
      "type": "compound",
      "length": 443,
      "dy": 3.4,
      "parts": [
        {
          "frac": 0.36,
          "turn": 58,
          "width": 6.46,
          "opens": true
        },
        {
          "frac": 0.33,
          "turn": -58,
          "width": 6.97
        },
        {
          "frac": 0.31,
          "turn": 60,
          "width": 6.05,
          "tightens": true
        }
      ],
      "forest": 0.69,
      "rutDepth": 0.23,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 149,
      "turn": -60,
      "dy": -8.9,
      "width": 6.25,
      "entry": 0.27,
      "exit": 0.28,
      "tightens": true,
      "camber": -1.5,
      "forest": 0.54,
      "rutDepth": 0.25,
      "gripVar": 0.92
    },
    {
      "type": "s_bends",
      "length": 349,
      "amp": 34,
      "cycles": 3,
      "turn": 16,
      "dy": 6.5,
      "width": 6.54,
      "forest": 0.4,
      "rutDepth": 0.21,
      "gripVar": 0.91
    },
    {
      "type": "straight",
      "length": 136,
      "turn": 0,
      "dy": -4.5,
      "wander": 0.6,
      "width": 7.04,
      "forest": 0.45,
      "rutDepth": 0.22,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "real_hairpin",
      "length": 167,
      "angle": 174,
      "side": 1,
      "dy": 10.4,
      "width": 6.47,
      "apexPos": 0.56,
      "apexWiden": 1.14,
      "camber": 3.3,
      "forest": 0.41,
      "rutDepth": 0.22,
      "rockCut": -1
    },
    {
      "type": "straight",
      "length": 158,
      "turn": 0,
      "dy": 4.9,
      "width": 6.44,
      "wander": 0.9,
      "forest": 0.38,
      "rutDepth": 0.17,
      "gripVar": 0.89,
      "valley": -1
    },
    {
      "type": "real_hairpin",
      "length": 155,
      "angle": 177,
      "side": -1,
      "dy": 6.9,
      "width": 6.73,
      "apexPos": 0.56,
      "apexWiden": 0.93,
      "camber": -2.1,
      "forest": 0.52,
      "rutDepth": 0.2,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 131,
      "turn": 73,
      "dy": 4.1,
      "width": 6.78,
      "entry": 0.24,
      "exit": 0.2,
      "forest": 0.72,
      "rutDepth": 0.19
    },
    {
      "type": "s_bends",
      "length": 321,
      "amp": 42,
      "cycles": 2,
      "turn": -23,
      "dy": 8.3,
      "width": 6.67,
      "forest": 0.6,
      "rutDepth": 0.25,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 152,
      "turn": -63,
      "dy": 11.0,
      "width": 6.16,
      "entry": 0.17,
      "exit": 0.24,
      "forest": 0.66,
      "rutDepth": 0.22,
      "gripVar": 0.86,
      "rockCut": 1
    },
    {
      "type": "compound",
      "length": 360,
      "dy": -9.7,
      "parts": [
        {
          "frac": 0.37,
          "turn": 66,
          "width": 5.82,
          "camber": 0.3
        },
        {
          "frac": 0.32,
          "turn": -53,
          "width": 6.99,
          "opens": true
        },
        {
          "frac": 0.37,
          "turn": 69,
          "width": 6.94,
          "tightens": true
        }
      ],
      "forest": 0.47,
      "rutDepth": 0.18,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "tunnel",
      "length": 155,
      "dy": -1.0,
      "width": 7.2,
      "style": "stone_portal_amber",
      "name": "TÚNEL MOULINET",
      "forest": 0.35,
      "turn": 0
    },
    {
      "type": "s_bends",
      "length": 283,
      "amp": 38,
      "cycles": 2,
      "turn": -17,
      "dy": -6.8,
      "width": 7.16,
      "forest": 0.75,
      "rutDepth": 0.17,
      "rockCut": -1,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 134,
      "turn": -65,
      "dy": 2.8,
      "width": 6.03,
      "entry": 0.25,
      "exit": 0.27,
      "camber": -3.4,
      "forest": 0.31,
      "rutDepth": 0.18,
      "gripVar": 0.85,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 121,
      "turn": 84,
      "dy": 8.6,
      "width": 6.92,
      "entry": 0.17,
      "exit": 0.27,
      "forest": 0.61,
      "rutDepth": 0.16,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "compound",
      "length": 300,
      "dy": -6.9,
      "parts": [
        {
          "frac": 0.51,
          "turn": -72,
          "width": 6.83
        },
        {
          "frac": 0.53,
          "turn": 62,
          "width": 6.2,
          "camber": 1.3
        }
      ],
      "forest": 0.75,
      "rutDepth": 0.19
    },
    {
      "type": "straight",
      "length": 153,
      "turn": 0,
      "dy": 5.4,
      "wander": 1.0,
      "width": 6.43,
      "forest": 0.41,
      "rutDepth": 0.23,
      "gripVar": 0.94,
      "rockCut": -1,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 117,
      "turn": -74,
      "dy": 7.1,
      "width": 5.97,
      "entry": 0.19,
      "exit": 0.18,
      "tightens": true,
      "forest": 0.51,
      "rutDepth": 0.23,
      "gripVar": 0.92,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "compound",
      "length": 262,
      "dy": -5.0,
      "parts": [
        {
          "frac": 0.53,
          "turn": 76,
          "width": 5.83,
          "camber": 2.8
        },
        {
          "frac": 0.49,
          "turn": -72,
          "width": 6.14,
          "tightens": true
        }
      ],
      "forest": 0.41,
      "rutDepth": 0.17,
      "valley": 1
    },
    {
      "type": "jump",
      "length": 234,
      "turn": 11,
      "dy": -5.2,
      "crest": 4.9,
      "crestPos": 0.48,
      "width": 6.46,
      "forest": 0.34,
      "rutDepth": 0.25,
      "rockCut": -1,
      "valley": -1
    },
    {
      "type": "straight",
      "length": 178,
      "turn": 2,
      "dy": -1.3,
      "wander": 1.1,
      "width": 6.17,
      "forest": 0.69,
      "rutDepth": 0.26
    },
    {
      "type": "compound",
      "length": 283,
      "dy": -10.2,
      "parts": [
        {
          "frac": 0.51,
          "turn": 75,
          "width": 5.82,
          "opens": true
        },
        {
          "frac": 0.52,
          "turn": -58,
          "width": 6.06,
          "tightens": true
        }
      ],
      "forest": 0.38,
      "rutDepth": 0.18,
      "gripVar": 0.88
    },
    {
      "type": "straight",
      "length": 187,
      "turn": 10.2,
      "dy": 1.1,
      "width": 6.25,
      "wander": 0.6,
      "forest": 0.41,
      "rutDepth": 0.22,
      "rockCut": -1,
      "valley": -1
    }
  ]
});
}
