/* ==========================================================
   03_PAISES_Y_TRAMOS/01_finlandia_grava/tramo_7_ouninpohja_full.js
   STAGEMETRY v5.42 — TRAMO MARATÓN WRC (14.7 KM • 5–7 MIN)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "fi_ss7",
  "country": "finland",
  "code": "FI // SS7",
  "name": "OUNINPOHJA FULL",
  "subtitle": "14.8 km Endurance • Grava ultrarrápida, rasantes y saltos encadenados, bosques cerrados, 2 puentes y 2 vados",
  "defaultWeather": "day",
  "surface": "gravel",
  "baseHalfWidth": 4.2,
  "targetTimes": {
    "gold": 409,
    "silver": 459,
    "bronze": 521
  },
  "seed": 1077,
  "marathon": true,
  "deepForest": true,
  "fords": [
    {
      "u": 0.18,
      "len": 24,
      "name": "VADO LAGO OUNINPOHJA"
    },
    {
      "u": 0.82,
      "len": 24,
      "name": "VADO ARROYO JÄMSÄ"
    }
  ],
  "segments": [
    {
      "type": "straight",
      "length": 145,
      "turn": 0,
      "dy": -1.9,
      "wander": 1.0,
      "width": 8.37,
      "forest": 2.29,
      "rutDepth": 0.44
    },
    {
      "type": "s_bends",
      "length": 313,
      "amp": 43,
      "cycles": 2,
      "turn": 20,
      "dy": 3.6,
      "width": 8.14,
      "forest": 2.35,
      "rutDepth": 0.35,
      "gripVar": 0.95
    },
    {
      "type": "chicane",
      "length": 181,
      "side": 1,
      "turn": -3,
      "dy": -1.9,
      "width": 7.88,
      "forest": 2.76,
      "rutDepth": 0.44
    },
    {
      "type": "s_bends",
      "length": 286,
      "amp": 38,
      "cycles": 2,
      "turn": -12,
      "dy": 0.3,
      "width": 8.4,
      "forest": 2.68,
      "rutDepth": 0.42,
      "gripVar": 0.98,
      "rockCut": 1
    },
    {
      "type": "crest",
      "length": 238,
      "turn": -30,
      "dy": -3.7,
      "crest": 5.4,
      "crestPos": 0.52,
      "width": 8.53,
      "forest": 2.5,
      "rutDepth": 0.38,
      "valley": 1
    },
    {
      "type": "hairpin",
      "length": 147,
      "angle": 166,
      "side": 1,
      "dy": 4.5,
      "width": 7.37,
      "apexPos": 0.45,
      "apexWiden": 1.18,
      "camber": -1.5,
      "forest": 2.21,
      "rutDepth": 0.36,
      "gripVar": 0.94
    },
    {
      "type": "curve",
      "length": 149,
      "turn": -11,
      "dy": 5.1,
      "width": 8.77,
      "wander": 0,
      "forest": 2.38,
      "rutDepth": 0.37,
      "gripVar": 0.94
    },
    {
      "type": "real_hairpin",
      "length": 163,
      "angle": 163,
      "side": -1,
      "dy": 5.7,
      "width": 7.35,
      "apexPos": 0.57,
      "apexWiden": 1.4,
      "camber": 1.2,
      "forest": 2.66,
      "rutDepth": 0.38
    },
    {
      "type": "crest",
      "length": 222,
      "turn": 41,
      "dy": 3.2,
      "crest": 4.3,
      "crestPos": 0.55,
      "width": 7.66,
      "forest": 2.73,
      "rutDepth": 0.36,
      "gripVar": 0.96,
      "rockCut": -1
    },
    {
      "type": "chicane",
      "length": 154,
      "side": 1,
      "turn": -7,
      "dy": 1.8,
      "width": 7.55,
      "forest": 2.54,
      "rutDepth": 0.38,
      "gripVar": 0.99
    },
    {
      "type": "curve",
      "length": 148,
      "turn": -47,
      "dy": 3.3,
      "width": 7.91,
      "entry": 0.19,
      "exit": 0.22,
      "tightens": true,
      "camber": -0.3,
      "forest": 2.3,
      "rutDepth": 0.33,
      "gripVar": 0.97,
      "rockCut": 1
    },
    {
      "type": "compound",
      "length": 457,
      "dy": 6.6,
      "parts": [
        {
          "frac": 0.31,
          "turn": 67,
          "width": 8.04,
          "tightens": true,
          "camber": 2.4
        },
        {
          "frac": 0.31,
          "turn": -64,
          "width": 8.25
        },
        {
          "frac": 0.31,
          "turn": 76,
          "width": 8.69,
          "tightens": true
        }
      ],
      "forest": 2.23,
      "rutDepth": 0.4
    },
    {
      "type": "chicane",
      "length": 160,
      "side": 1,
      "turn": -2,
      "dy": -2.3,
      "width": 7.36,
      "forest": 2.56,
      "rutDepth": 0.34
    },
    {
      "type": "curve",
      "length": 131,
      "turn": -71,
      "dy": -6.9,
      "width": 7.51,
      "entry": 0.17,
      "exit": 0.23,
      "tightens": true,
      "forest": 2.72,
      "rutDepth": 0.4
    },
    {
      "type": "compound",
      "length": 421,
      "dy": 0.5,
      "parts": [
        {
          "frac": 0.28,
          "turn": 75,
          "width": 7.66
        },
        {
          "frac": 0.37,
          "turn": -62,
          "width": 7.42
        },
        {
          "frac": 0.38,
          "turn": 64,
          "width": 7.97,
          "tightens": true
        }
      ],
      "forest": 2.58,
      "rutDepth": 0.39,
      "valley": 1
    },
    {
      "type": "jump",
      "length": 236,
      "turn": -6,
      "dy": -2.3,
      "crest": 6.6,
      "crestPos": 0.44,
      "width": 8.81,
      "forest": 2.34,
      "rutDepth": 0.42
    },
    {
      "type": "compound",
      "length": 383,
      "dy": 4.2,
      "parts": [
        {
          "frac": 0.37,
          "turn": -58,
          "width": 7.6
        },
        {
          "frac": 0.36,
          "turn": 68,
          "width": 7.42,
          "tightens": true
        },
        {
          "frac": 0.33,
          "turn": -52,
          "width": 8.99,
          "tightens": true
        }
      ],
      "forest": 2.79,
      "rutDepth": 0.41,
      "gripVar": 0.96
    },
    {
      "type": "curve",
      "length": 162,
      "turn": 57,
      "dy": -2.5,
      "width": 8.16,
      "entry": 0.25,
      "exit": 0.29,
      "tightens": true,
      "forest": 2.49,
      "rutDepth": 0.41
    },
    {
      "type": "jump",
      "length": 202,
      "turn": -12,
      "dy": 0.8,
      "crest": 6.6,
      "crestPos": 0.45,
      "width": 7.62,
      "forest": 2.8,
      "rutDepth": 0.44,
      "gripVar": 0.98
    },
    {
      "type": "chicane",
      "length": 157,
      "side": 1,
      "turn": -5,
      "dy": -0.8,
      "width": 7.31,
      "forest": 2.55,
      "rutDepth": 0.4,
      "rockCut": -1
    },
    {
      "type": "compound",
      "length": 276,
      "dy": -6.4,
      "parts": [
        {
          "frac": 0.47,
          "turn": -60,
          "width": 9.08,
          "opens": true
        },
        {
          "frac": 0.5,
          "turn": 73,
          "width": 8.39,
          "camber": -0.5
        }
      ],
      "forest": 2.42,
      "rutDepth": 0.33
    },
    {
      "type": "bridge",
      "length": 105,
      "dy": 0,
      "width": 9.2,
      "style": "timber_truss",
      "name": "PUENTE KAKARISTO",
      "forest": 0.55,
      "turn": 0
    },
    {
      "type": "chicane",
      "length": 171,
      "side": -1,
      "turn": -5,
      "dy": -0.6,
      "width": 7.5,
      "forest": 2.46,
      "rutDepth": 0.31,
      "gripVar": 0.92
    },
    {
      "type": "crest",
      "length": 254,
      "turn": -30,
      "dy": 3.4,
      "crest": 4.9,
      "crestPos": 0.44,
      "width": 8.04,
      "forest": 2.49,
      "rutDepth": 0.36,
      "gripVar": 0.96
    },
    {
      "type": "chicane",
      "length": 170,
      "side": -1,
      "turn": 11,
      "dy": -0.8,
      "width": 8.31,
      "forest": 2.73,
      "rutDepth": 0.41,
      "valley": -1
    },
    {
      "type": "straight",
      "length": 186,
      "turn": -9,
      "dy": 2.8,
      "wander": 1.7,
      "width": 8.95,
      "forest": 2.64,
      "rutDepth": 0.32,
      "gripVar": 0.98
    },
    {
      "type": "compound",
      "length": 377,
      "dy": 6.2,
      "parts": [
        {
          "frac": 0.37,
          "turn": -55,
          "width": 7.89,
          "tightens": true
        },
        {
          "frac": 0.31,
          "turn": 70,
          "width": 8.67,
          "tightens": true
        },
        {
          "frac": 0.32,
          "turn": -56,
          "width": 8.48,
          "tightens": true,
          "camber": 0.2
        }
      ],
      "forest": 2.77,
      "rutDepth": 0.41,
      "gripVar": 0.99
    },
    {
      "type": "straight",
      "length": 149,
      "turn": 0,
      "dy": -2.0,
      "wander": 0.9,
      "width": 8.04,
      "forest": 2.25,
      "rutDepth": 0.39
    },
    {
      "type": "real_hairpin",
      "length": 164,
      "angle": 165,
      "side": 1,
      "dy": -7.9,
      "width": 7.75,
      "apexPos": 0.53,
      "apexWiden": 1.27,
      "camber": -4.1,
      "forest": 2.38,
      "rutDepth": 0.44
    },
    {
      "type": "straight",
      "length": 153,
      "turn": 0,
      "dy": -6.2,
      "width": 8.64,
      "wander": 1.0,
      "forest": 2.52,
      "rutDepth": 0.41,
      "gripVar": 0.96,
      "rockCut": -1
    },
    {
      "type": "real_hairpin",
      "length": 160,
      "angle": 168,
      "side": -1,
      "dy": -4.5,
      "width": 7.18,
      "apexPos": 0.53,
      "apexWiden": 1.15,
      "camber": -3.1,
      "forest": 2.23,
      "rutDepth": 0.45
    },
    {
      "type": "s_bends",
      "length": 350,
      "amp": 43,
      "cycles": 3,
      "turn": 22,
      "dy": 0.2,
      "width": 7.95,
      "forest": 2.68,
      "rutDepth": 0.41,
      "gripVar": 0.93
    },
    {
      "type": "straight",
      "length": 145,
      "turn": 9,
      "dy": 0.2,
      "wander": 1.2,
      "width": 8.91,
      "forest": 2.71,
      "rutDepth": 0.32,
      "gripVar": 0.94
    },
    {
      "type": "crest",
      "length": 206,
      "turn": -31,
      "dy": 6.0,
      "crest": 5.8,
      "crestPos": 0.54,
      "width": 7.89,
      "forest": 2.5,
      "rutDepth": 0.39,
      "gripVar": 1.0
    },
    {
      "type": "compound",
      "length": 417,
      "dy": 6.1,
      "parts": [
        {
          "frac": 0.34,
          "turn": 76,
          "width": 7.48,
          "opens": true
        },
        {
          "frac": 0.38,
          "turn": -66,
          "width": 8.71,
          "tightens": true
        },
        {
          "frac": 0.32,
          "turn": 60,
          "width": 8.65,
          "camber": 1.5
        }
      ],
      "forest": 2.32,
      "rutDepth": 0.32
    },
    {
      "type": "curve",
      "length": 138,
      "turn": -70,
      "dy": 4.3,
      "width": 8.43,
      "entry": 0.23,
      "exit": 0.26,
      "camber": -2.9,
      "forest": 2.3,
      "rutDepth": 0.33,
      "gripVar": 0.98
    },
    {
      "type": "s_bends",
      "length": 351,
      "amp": 32,
      "cycles": 3,
      "turn": 10,
      "dy": 1.5,
      "width": 7.67,
      "forest": 2.42,
      "rutDepth": 0.34
    },
    {
      "type": "compound",
      "length": 446,
      "dy": -6.7,
      "parts": [
        {
          "frac": 0.3,
          "turn": 71,
          "width": 8.11
        },
        {
          "frac": 0.31,
          "turn": -65,
          "width": 7.83
        },
        {
          "frac": 0.32,
          "turn": 61,
          "width": 8.22,
          "opens": true
        }
      ],
      "forest": 2.47,
      "rutDepth": 0.45,
      "gripVar": 0.96,
      "rockCut": -1
    },
    {
      "type": "crest",
      "length": 259,
      "turn": -40,
      "dy": 5.1,
      "crest": 5.2,
      "crestPos": 0.43,
      "width": 7.46,
      "forest": 2.73,
      "rutDepth": 0.46,
      "gripVar": 0.92
    },
    {
      "type": "hairpin",
      "length": 172,
      "angle": 155,
      "side": -1,
      "dy": 5.9,
      "width": 8.15,
      "apexPos": 0.47,
      "apexWiden": 1.14,
      "camber": -2.3,
      "forest": 2.24,
      "rutDepth": 0.39
    },
    {
      "type": "curve",
      "length": 137,
      "turn": 12,
      "dy": 3.9,
      "width": 8.27,
      "wander": 0,
      "forest": 2.2,
      "rutDepth": 0.38,
      "gripVar": 0.94
    },
    {
      "type": "real_hairpin",
      "length": 155,
      "angle": 160,
      "side": 1,
      "dy": 4.0,
      "width": 7.68,
      "apexPos": 0.49,
      "apexWiden": 0.99,
      "camber": -2.2,
      "forest": 2.62,
      "rutDepth": 0.32,
      "gripVar": 0.97
    },
    {
      "type": "crest",
      "length": 203,
      "turn": -29,
      "dy": -3.9,
      "crest": 5.1,
      "crestPos": 0.47,
      "width": 8.37,
      "forest": 2.71,
      "rutDepth": 0.37,
      "gripVar": 0.96,
      "rockCut": 1
    },
    {
      "type": "s_bends",
      "length": 355,
      "amp": 36,
      "cycles": 3,
      "turn": -24,
      "dy": 5.5,
      "width": 7.66,
      "forest": 2.89,
      "rutDepth": 0.31,
      "rockCut": 1
    },
    {
      "type": "jump",
      "length": 223,
      "turn": 10,
      "dy": -4.2,
      "crest": 5.9,
      "crestPos": 0.43,
      "width": 8.07,
      "forest": 2.72,
      "rutDepth": 0.37
    },
    {
      "type": "curve",
      "length": 148,
      "turn": 70,
      "dy": -2.5,
      "width": 8.39,
      "entry": 0.18,
      "exit": 0.21,
      "camber": -0.1,
      "forest": 2.82,
      "rutDepth": 0.34,
      "gripVar": 0.94
    },
    {
      "type": "bridge",
      "length": 110,
      "dy": 0,
      "width": 9.2,
      "style": "timber_truss",
      "name": "PUENTE HASSI",
      "forest": 0.55,
      "turn": 0
    },
    {
      "type": "crest",
      "length": 222,
      "turn": -42,
      "dy": 5.8,
      "crest": 4.8,
      "crestPos": 0.52,
      "width": 8.45,
      "forest": 2.66,
      "rutDepth": 0.41,
      "gripVar": 1.0
    },
    {
      "type": "chicane",
      "length": 158,
      "side": 1,
      "turn": 5,
      "dy": 1.4,
      "width": 7.47,
      "forest": 2.54,
      "rutDepth": 0.32
    },
    {
      "type": "jump",
      "length": 222,
      "turn": 6,
      "dy": -5.7,
      "crest": 4.6,
      "crestPos": 0.44,
      "width": 8.93,
      "forest": 2.36,
      "rutDepth": 0.36,
      "gripVar": 0.96
    },
    {
      "type": "chicane",
      "length": 184,
      "side": -1,
      "turn": 11,
      "dy": 1.1,
      "width": 8.0,
      "forest": 2.53,
      "rutDepth": 0.31,
      "gripVar": 0.94
    },
    {
      "type": "curve",
      "length": 158,
      "turn": -72,
      "dy": 6.6,
      "width": 8.73,
      "entry": 0.27,
      "exit": 0.21,
      "tightens": true,
      "forest": 2.31,
      "rutDepth": 0.3
    },
    {
      "type": "compound",
      "length": 360,
      "dy": -5.7,
      "parts": [
        {
          "frac": 0.47,
          "turn": 54,
          "width": 8.75,
          "tightens": true
        },
        {
          "frac": 0.5,
          "turn": -50,
          "width": 7.68,
          "tightens": true
        }
      ],
      "forest": 2.78,
      "rutDepth": 0.32,
      "gripVar": 0.94,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "straight",
      "length": 229,
      "turn": 5,
      "dy": 0.8,
      "wander": 1.2,
      "width": 8.56,
      "forest": 2.77,
      "rutDepth": 0.41
    },
    {
      "type": "compound",
      "length": 429,
      "dy": 7.3,
      "parts": [
        {
          "frac": 0.29,
          "turn": 63,
          "width": 7.6
        },
        {
          "frac": 0.35,
          "turn": -66,
          "width": 7.88
        },
        {
          "frac": 0.29,
          "turn": 63,
          "width": 7.7
        }
      ],
      "forest": 2.69,
      "rutDepth": 0.45
    },
    {
      "type": "crest",
      "length": 216,
      "turn": -42,
      "dy": 3.6,
      "crest": 4.6,
      "crestPos": 0.45,
      "width": 8.0,
      "forest": 2.66,
      "rutDepth": 0.32,
      "gripVar": 0.94
    },
    {
      "type": "chicane",
      "length": 171,
      "side": 1,
      "turn": -8,
      "dy": -1.0,
      "width": 8.3,
      "forest": 2.74,
      "rutDepth": 0.35,
      "gripVar": 1.0
    },
    {
      "type": "s_bends",
      "length": 314,
      "amp": 40,
      "cycles": 2,
      "turn": 11,
      "dy": 0.6,
      "width": 8.37,
      "forest": 2.33,
      "rutDepth": 0.3,
      "rockCut": -1
    },
    {
      "type": "compound",
      "length": 259,
      "dy": -5.4,
      "parts": [
        {
          "frac": 0.48,
          "turn": 56,
          "width": 7.68
        },
        {
          "frac": 0.48,
          "turn": -59,
          "width": 8.84,
          "tightens": true
        }
      ],
      "forest": 2.35,
      "rutDepth": 0.34
    },
    {
      "type": "chicane",
      "length": 158,
      "side": 1,
      "turn": -1,
      "dy": -2.0,
      "width": 7.93,
      "forest": 2.83,
      "rutDepth": 0.35,
      "gripVar": 1.0
    },
    {
      "type": "jump",
      "length": 219,
      "turn": 3,
      "dy": -3.8,
      "crest": 5.4,
      "crestPos": 0.49,
      "width": 9.19,
      "forest": 2.31,
      "rutDepth": 0.39
    },
    {
      "type": "chicane",
      "length": 166,
      "side": -1,
      "turn": 4,
      "dy": 2.4,
      "width": 7.37,
      "forest": 2.5,
      "rutDepth": 0.36
    },
    {
      "type": "straight",
      "length": 200,
      "turn": -5,
      "dy": -2.9,
      "wander": 1.5,
      "width": 8.09,
      "forest": 2.21,
      "rutDepth": 0.31,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "jump",
      "length": 223,
      "turn": -1,
      "dy": -1.1,
      "crest": 6.7,
      "crestPos": 0.44,
      "width": 7.96,
      "forest": 2.52,
      "rutDepth": 0.44,
      "gripVar": 0.96
    },
    {
      "type": "curve",
      "length": 118,
      "turn": 65,
      "dy": 6.2,
      "width": 8.41,
      "entry": 0.24,
      "exit": 0.31,
      "tightens": true,
      "camber": 0.9,
      "forest": 2.3,
      "rutDepth": 0.33,
      "gripVar": 0.97
    },
    {
      "type": "curve",
      "length": 145,
      "turn": -39.1,
      "dy": -0.4,
      "width": 8.84,
      "wander": 0,
      "forest": 2.26,
      "rutDepth": 0.41,
      "gripVar": 0.93
    }
  ]
});
}
