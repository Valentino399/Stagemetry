/* ==========================================================
   03_PAISES_Y_TRAMOS/10_grecia_acropolis/tramo_3_tarzan.js
   STAGEMETRY v5.42 — TRAMO MARATÓN WRC (11.8 KM • 5–7 MIN)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "gr_ss3",
  "country": "greece",
  "code": "GR // SS3",
  "name": "FTIÓTIDE TARZÁN",
  "subtitle": "12.0 km Endurance • Montaña árida y rocosa, tierra rota técnica, barrancos, cortes de caliza y puente",
  "defaultWeather": "day",
  "surface": "gravel",
  "baseHalfWidth": 3.5,
  "targetTimes": {
    "gold": 433,
    "silver": 489,
    "bronze": 556
  },
  "seed": 1033,
  "marathon": true,
  "biome": "greece_arid",
  "fords": [
    {
      "u": 0.58,
      "len": 24,
      "name": "VADO ARROYO TARZÁN"
    }
  ],
  "segments": [
    {
      "type": "straight",
      "length": 135,
      "turn": 0,
      "dy": 0.6,
      "wander": 1.1,
      "width": 6.7,
      "forest": 0.48,
      "rutDepth": 0.49,
      "gripVar": 0.9,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 138,
      "turn": -46,
      "dy": 2.9,
      "width": 7.32,
      "entry": 0.24,
      "exit": 0.22,
      "forest": 0.4,
      "rutDepth": 0.52,
      "gripVar": 0.86,
      "valley": -1
    },
    {
      "type": "straight",
      "length": 150,
      "turn": 7,
      "dy": -4.8,
      "wander": 0.9,
      "width": 6.94,
      "forest": 0.26,
      "rutDepth": 0.57,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 126,
      "turn": 85,
      "dy": -9.9,
      "width": 7.59,
      "entry": 0.16,
      "exit": 0.19,
      "tightens": true,
      "forest": 0.42,
      "rutDepth": 0.48,
      "rockCut": -1
    },
    {
      "type": "jump",
      "length": 201,
      "turn": -2,
      "dy": -1.7,
      "crest": 5.6,
      "crestPos": 0.46,
      "width": 6.6,
      "forest": 0.56,
      "rutDepth": 0.54,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "real_hairpin",
      "length": 151,
      "angle": 174,
      "side": -1,
      "dy": 5.6,
      "width": 6.82,
      "apexPos": 0.56,
      "apexWiden": 0.91,
      "camber": -0.0,
      "forest": 0.36,
      "rutDepth": 0.61,
      "rockCut": 1
    },
    {
      "type": "straight",
      "length": 129,
      "turn": 0,
      "dy": 5.0,
      "width": 6.47,
      "wander": 0.9,
      "forest": 0.27,
      "rutDepth": 0.58,
      "valley": 1
    },
    {
      "type": "real_hairpin",
      "length": 166,
      "angle": 145,
      "side": 1,
      "dy": 4.8,
      "width": 6.66,
      "apexPos": 0.45,
      "apexWiden": 1.22,
      "camber": 1.0,
      "forest": 0.3,
      "rutDepth": 0.55,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "compound",
      "length": 296,
      "dy": 4.2,
      "parts": [
        {
          "frac": 0.48,
          "turn": -58,
          "width": 6.8,
          "tightens": true,
          "camber": 0.2
        },
        {
          "frac": 0.46,
          "turn": 63,
          "width": 7.33,
          "tightens": true,
          "camber": -1.4
        }
      ],
      "forest": 0.42,
      "rutDepth": 0.59,
      "valley": 1
    },
    {
      "type": "jump",
      "length": 243,
      "turn": 2,
      "dy": -5.8,
      "crest": 6.3,
      "crestPos": 0.48,
      "width": 6.46,
      "forest": 0.2,
      "rutDepth": 0.5,
      "gripVar": 0.96,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "chicane",
      "length": 151,
      "side": -1,
      "turn": 12,
      "dy": -1.5,
      "width": 6.55,
      "forest": 0.38,
      "rutDepth": 0.57,
      "gripVar": 0.95,
      "valley": 1
    },
    {
      "type": "compound",
      "length": 348,
      "dy": -0.7,
      "parts": [
        {
          "frac": 0.52,
          "turn": -73,
          "width": 6.23,
          "tightens": true,
          "camber": 0.6
        },
        {
          "frac": 0.46,
          "turn": 74,
          "width": 6.97,
          "camber": 0.6
        }
      ],
      "forest": 0.4,
      "rutDepth": 0.55,
      "valley": 1
    },
    {
      "type": "jump",
      "length": 237,
      "turn": -2,
      "dy": -3.3,
      "crest": 6.5,
      "crestPos": 0.44,
      "width": 7.65,
      "forest": 0.48,
      "rutDepth": 0.57,
      "valley": 1
    },
    {
      "type": "hairpin",
      "length": 165,
      "angle": 175,
      "side": -1,
      "dy": 8.1,
      "width": 6.97,
      "apexPos": 0.45,
      "apexWiden": 1.32,
      "camber": -2.2,
      "forest": 0.42,
      "rutDepth": 0.55,
      "gripVar": 0.91,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 136,
      "turn": 10,
      "dy": 8.0,
      "width": 6.59,
      "wander": 0,
      "forest": 0.21,
      "rutDepth": 0.53,
      "valley": 1
    },
    {
      "type": "real_hairpin",
      "length": 155,
      "angle": 176,
      "side": 1,
      "dy": 7.2,
      "width": 6.75,
      "apexPos": 0.45,
      "apexWiden": 1.3,
      "camber": -0.7,
      "forest": 0.47,
      "rutDepth": 0.57,
      "rockCut": -1
    },
    {
      "type": "compound",
      "length": 395,
      "dy": -7.2,
      "parts": [
        {
          "frac": 0.33,
          "turn": -67,
          "width": 7.11,
          "opens": true,
          "camber": -1.4
        },
        {
          "frac": 0.33,
          "turn": 69,
          "width": 7.39,
          "tightens": true
        },
        {
          "frac": 0.36,
          "turn": -64,
          "width": 7.03,
          "camber": 1.5
        }
      ],
      "forest": 0.57,
      "rutDepth": 0.62,
      "gripVar": 0.9,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 152,
      "turn": 64,
      "dy": -4.3,
      "width": 7.26,
      "entry": 0.22,
      "exit": 0.29,
      "tightens": true,
      "forest": 0.36,
      "rutDepth": 0.56,
      "valley": 1
    },
    {
      "type": "straight",
      "length": 175,
      "turn": -5,
      "dy": -0.8,
      "wander": 1.9,
      "width": 7.5,
      "forest": 0.26,
      "rutDepth": 0.54,
      "gripVar": 0.87
    },
    {
      "type": "compound",
      "length": 344,
      "dy": -0.1,
      "parts": [
        {
          "frac": 0.48,
          "turn": -77,
          "width": 7.36
        },
        {
          "frac": 0.52,
          "turn": 75,
          "width": 6.94,
          "tightens": true,
          "camber": -1.0
        }
      ],
      "forest": 0.54,
      "rutDepth": 0.49,
      "gripVar": 0.87,
      "rockCut": 1
    },
    {
      "type": "straight",
      "length": 126,
      "turn": 0,
      "dy": 2.8,
      "wander": 0.9,
      "width": 7.08,
      "forest": 0.59,
      "rutDepth": 0.61,
      "gripVar": 0.87
    },
    {
      "type": "real_hairpin",
      "length": 156,
      "angle": 171,
      "side": -1,
      "dy": 8.1,
      "width": 6.37,
      "apexPos": 0.55,
      "apexWiden": 1.06,
      "camber": 0.6,
      "forest": 0.59,
      "rutDepth": 0.55,
      "rockCut": 1
    },
    {
      "type": "straight",
      "length": 162,
      "turn": 0,
      "dy": 7.6,
      "width": 7.08,
      "wander": 0.6,
      "forest": 0.36,
      "rutDepth": 0.54,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "real_hairpin",
      "length": 173,
      "angle": 165,
      "side": 1,
      "dy": 5.1,
      "width": 6.36,
      "apexPos": 0.57,
      "apexWiden": 0.93,
      "camber": -2.4,
      "forest": 0.21,
      "rutDepth": 0.52,
      "gripVar": 0.94,
      "rockCut": -1
    },
    {
      "type": "compound",
      "length": 286,
      "dy": 1.9,
      "parts": [
        {
          "frac": 0.5,
          "turn": -70,
          "width": 7.01
        },
        {
          "frac": 0.47,
          "turn": 78,
          "width": 6.71,
          "camber": -0.0
        }
      ],
      "forest": 0.35,
      "rutDepth": 0.54,
      "gripVar": 0.88
    },
    {
      "type": "real_hairpin",
      "length": 158,
      "angle": 169,
      "side": -1,
      "dy": 9.0,
      "width": 6.26,
      "apexPos": 0.54,
      "apexWiden": 0.9,
      "camber": 3.2,
      "forest": 0.55,
      "rutDepth": 0.45,
      "gripVar": 0.95,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 126,
      "turn": 16,
      "dy": 5.2,
      "width": 7.39,
      "wander": 0,
      "forest": 0.33,
      "rutDepth": 0.58,
      "gripVar": 0.89,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "real_hairpin",
      "length": 170,
      "angle": 145,
      "side": 1,
      "dy": 4.2,
      "width": 6.8,
      "apexPos": 0.45,
      "apexWiden": 1.13,
      "camber": -2.7,
      "forest": 0.43,
      "rutDepth": 0.48,
      "gripVar": 0.96,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "bridge",
      "length": 105,
      "dy": 0,
      "width": 7.6,
      "style": "stone_arch",
      "name": "PUENTE TARZÁN",
      "forest": 0.2,
      "turn": 0
    },
    {
      "type": "curve",
      "length": 147,
      "turn": -79,
      "dy": 4.6,
      "width": 7.31,
      "entry": 0.22,
      "exit": 0.26,
      "tightens": true,
      "forest": 0.5,
      "rutDepth": 0.59,
      "gripVar": 0.94,
      "valley": -1
    },
    {
      "type": "compound",
      "length": 264,
      "dy": -3.1,
      "parts": [
        {
          "frac": 0.47,
          "turn": 55,
          "width": 6.46
        },
        {
          "frac": 0.5,
          "turn": -51,
          "width": 6.88,
          "camber": 3.5
        }
      ],
      "forest": 0.58,
      "rutDepth": 0.56,
      "valley": 1
    },
    {
      "type": "s_bends",
      "length": 376,
      "amp": 39,
      "cycles": 3,
      "turn": 20,
      "dy": -0.9,
      "width": 6.48,
      "forest": 0.23,
      "rutDepth": 0.47,
      "rockCut": -1
    },
    {
      "type": "compound",
      "length": 332,
      "dy": -2.8,
      "parts": [
        {
          "frac": 0.46,
          "turn": 60,
          "width": 7.37,
          "tightens": true,
          "camber": 3.1
        },
        {
          "frac": 0.55,
          "turn": -74,
          "width": 7.15,
          "camber": -0.6
        }
      ],
      "forest": 0.57,
      "rutDepth": 0.55,
      "gripVar": 0.93,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "straight",
      "length": 126,
      "turn": 0,
      "dy": -1.8,
      "wander": 0.8,
      "width": 6.47,
      "forest": 0.48,
      "rutDepth": 0.53,
      "valley": 1
    },
    {
      "type": "real_hairpin",
      "length": 152,
      "angle": 173,
      "side": 1,
      "dy": -4.1,
      "width": 6.38,
      "apexPos": 0.48,
      "apexWiden": 1.36,
      "camber": 1.0,
      "forest": 0.47,
      "rutDepth": 0.53,
      "gripVar": 0.9,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "straight",
      "length": 137,
      "turn": 0,
      "dy": -7.3,
      "width": 6.87,
      "wander": 0.7,
      "forest": 0.22,
      "rutDepth": 0.46,
      "rockCut": 1,
      "valley": 1
    },
    {
      "type": "real_hairpin",
      "length": 169,
      "angle": 169,
      "side": -1,
      "dy": -5.8,
      "width": 6.6,
      "apexPos": 0.4,
      "apexWiden": 1.01,
      "camber": 3.4,
      "forest": 0.36,
      "rutDepth": 0.5,
      "gripVar": 0.89,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "s_bends",
      "length": 349,
      "amp": 33,
      "cycles": 3,
      "turn": 13,
      "dy": 0.9,
      "width": 6.52,
      "forest": 0.35,
      "rutDepth": 0.58,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 129,
      "turn": 65,
      "dy": 2.5,
      "width": 6.25,
      "entry": 0.29,
      "exit": 0.23,
      "tightens": true,
      "forest": 0.34,
      "rutDepth": 0.59,
      "valley": 1
    },
    {
      "type": "chicane",
      "length": 164,
      "side": 1,
      "turn": -11,
      "dy": -0.3,
      "width": 6.81,
      "forest": 0.42,
      "rutDepth": 0.53
    },
    {
      "type": "crest",
      "length": 211,
      "turn": -32,
      "dy": 3.7,
      "crest": 5.9,
      "crestPos": 0.51,
      "width": 7.09,
      "forest": 0.21,
      "rutDepth": 0.56
    },
    {
      "type": "chicane",
      "length": 157,
      "side": 1,
      "turn": 0,
      "dy": -2.3,
      "width": 6.97,
      "forest": 0.57,
      "rutDepth": 0.54,
      "gripVar": 0.93,
      "rockCut": -1
    },
    {
      "type": "compound",
      "length": 342,
      "dy": 1.2,
      "parts": [
        {
          "frac": 0.52,
          "turn": -49,
          "width": 6.48,
          "opens": true,
          "camber": 2.6
        },
        {
          "frac": 0.53,
          "turn": 68,
          "width": 6.85,
          "tightens": true
        }
      ],
      "forest": 0.28,
      "rutDepth": 0.61,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 132,
      "turn": -68,
      "dy": -8.1,
      "width": 6.9,
      "entry": 0.25,
      "exit": 0.2,
      "camber": 0.6,
      "forest": 0.41,
      "rutDepth": 0.53,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "jump",
      "length": 217,
      "turn": 10,
      "dy": -4.2,
      "crest": 5.4,
      "crestPos": 0.46,
      "width": 6.46,
      "forest": 0.23,
      "rutDepth": 0.47,
      "rockCut": 1
    },
    {
      "type": "chicane",
      "length": 164,
      "side": 1,
      "turn": 2,
      "dy": 1.8,
      "width": 6.21,
      "forest": 0.25,
      "rutDepth": 0.58,
      "gripVar": 0.88,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "bridge",
      "length": 98,
      "dy": 0,
      "width": 7.6,
      "style": "steel_arch",
      "name": "PUENTE FTIÓTIDE",
      "forest": 0.2,
      "turn": 0
    },
    {
      "type": "curve",
      "length": 133,
      "turn": 80,
      "dy": -7.9,
      "width": 6.9,
      "entry": 0.19,
      "exit": 0.19,
      "tightens": true,
      "forest": 0.44,
      "rutDepth": 0.49
    },
    {
      "type": "curve",
      "length": 115,
      "turn": -80,
      "dy": -1.9,
      "width": 7.27,
      "entry": 0.19,
      "exit": 0.27,
      "forest": 0.22,
      "rutDepth": 0.55
    },
    {
      "type": "straight",
      "length": 150,
      "turn": 8,
      "dy": -0.2,
      "wander": 1.8,
      "width": 6.72,
      "forest": 0.41,
      "rutDepth": 0.6,
      "gripVar": 0.92,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "compound",
      "length": 297,
      "dy": 2.5,
      "parts": [
        {
          "frac": 0.55,
          "turn": 58,
          "width": 6.27
        },
        {
          "frac": 0.49,
          "turn": -74,
          "width": 7.24
        }
      ],
      "forest": 0.51,
      "rutDepth": 0.59
    },
    {
      "type": "curve",
      "length": 121,
      "turn": 88,
      "dy": -2.6,
      "width": 7.55,
      "entry": 0.24,
      "exit": 0.25,
      "camber": -0.1,
      "forest": 0.22,
      "rutDepth": 0.59,
      "valley": 1
    },
    {
      "type": "compound",
      "length": 464,
      "dy": 2.1,
      "parts": [
        {
          "frac": 0.3,
          "turn": -70,
          "width": 7.0,
          "opens": true
        },
        {
          "frac": 0.34,
          "turn": 62,
          "width": 6.91,
          "opens": true,
          "camber": -2.2
        },
        {
          "frac": 0.34,
          "turn": -74,
          "width": 7.17,
          "camber": -3.4
        }
      ],
      "forest": 0.39,
      "rutDepth": 0.52,
      "gripVar": 0.93,
      "valley": -1
    },
    {
      "type": "chicane",
      "length": 174,
      "side": -1,
      "turn": 0,
      "dy": 2.1,
      "width": 6.19,
      "forest": 0.29,
      "rutDepth": 0.56
    },
    {
      "type": "s_bends",
      "length": 308,
      "amp": 36,
      "cycles": 2,
      "turn": 12,
      "dy": 5.8,
      "width": 7.2,
      "forest": 0.43,
      "rutDepth": 0.52,
      "gripVar": 0.9,
      "rockCut": 1
    },
    {
      "type": "compound",
      "length": 403,
      "dy": 9.4,
      "parts": [
        {
          "frac": 0.38,
          "turn": 53,
          "width": 6.87,
          "tightens": true
        },
        {
          "frac": 0.37,
          "turn": -53,
          "width": 7.41
        },
        {
          "frac": 0.32,
          "turn": 66,
          "width": 7.37,
          "tightens": true,
          "camber": 1.9
        }
      ],
      "forest": 0.2,
      "rutDepth": 0.54,
      "gripVar": 0.9,
      "rockCut": -1
    },
    {
      "type": "curve",
      "length": 152,
      "turn": -72,
      "dy": -9.3,
      "width": 7.51,
      "entry": 0.22,
      "exit": 0.22,
      "opens": true,
      "forest": 0.53,
      "rutDepth": 0.48,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 123,
      "turn": 76,
      "dy": 1.7,
      "width": 6.55,
      "entry": 0.28,
      "exit": 0.31,
      "tightens": true,
      "camber": 1.4,
      "forest": 0.26,
      "rutDepth": 0.59,
      "gripVar": 0.88,
      "rockCut": -1
    },
    {
      "type": "curve",
      "length": 133,
      "turn": -92,
      "dy": -3.1,
      "width": 6.91,
      "entry": 0.29,
      "exit": 0.21,
      "tightens": true,
      "camber": 2.5,
      "forest": 0.41,
      "rutDepth": 0.49,
      "gripVar": 0.88,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 158,
      "turn": 39.1,
      "dy": -0.1,
      "width": 7.31,
      "wander": 0,
      "forest": 0.42,
      "rutDepth": 0.59,
      "gripVar": 0.91,
      "rockCut": 1
    }
  ]
});
}
