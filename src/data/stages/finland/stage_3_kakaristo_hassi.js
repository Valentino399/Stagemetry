/* ==========================================================
   03_PAISES_Y_TRAMOS/01_finlandia_grava/tramo_3_kakaristo_hassi.js
   STAGEMETRY v5.7 — TRAMO INDEPENDIENTE (RUTA ÚNICA)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "fi_ss3",
  "country": "finland",
  "code": "FI // SS3",
  "name": "KAKARISTO - HASSI",
  "subtitle": "5.3 km Grava ultrarrápida • Dobles rasantes ciegas, salto Kakaristo, puente de madera y vado",
  "defaultWeather": "overcast",
  "baseHalfWidth": 4.2,
  "fords": [
    {
      "u": 0.615,
      "len": 24,
      "name": "VADO ARROYO HASSI"
    }
  ],
  "targetTimes": {
    "gold": 181,
    "silver": 208,
    "bronze": 242
  },
  "seed": 113,
  "segments": [
    {
      "type": "straight",
      "length": 146,
      "turn": 0,
      "dy": -1.2,
      "wander": 1.1,
      "width": 7.81,
      "forest": 2.24,
      "rutDepth": 0.36,
      "gripVar": 0.98,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 167,
      "turn": -46,
      "dy": 7.8,
      "width": 8.86,
      "entry": 0.21,
      "exit": 0.31,
      "camber": 0.2,
      "forest": 2.2,
      "rutDepth": 0.43
    },
    {
      "type": "s_bends",
      "length": 273,
      "amp": 36,
      "cycles": 2,
      "turn": 13,
      "dy": 2.4,
      "width": 8.27,
      "forest": 2.48,
      "rutDepth": 0.44
    },
    {
      "type": "crest",
      "length": 221,
      "turn": 30,
      "dy": 1.8,
      "crest": 4.1,
      "crestPos": 0.49,
      "width": 7.72,
      "forest": 2.12,
      "rutDepth": 0.3
    },
    {
      "type": "compound",
      "length": 387,
      "dy": -4.6,
      "parts": [
        {
          "frac": 0.3,
          "turn": 49,
          "width": 8.78,
          "opens": true
        },
        {
          "frac": 0.35,
          "turn": -71,
          "width": 8.57,
          "tightens": true,
          "camber": -1.6
        },
        {
          "frac": 0.38,
          "turn": 67,
          "width": 7.61
        }
      ],
      "forest": 2.07,
      "rutDepth": 0.36,
      "gripVar": 0.94
    },
    {
      "type": "straight",
      "length": 220,
      "turn": -2,
      "dy": 3.7,
      "wander": 1.0,
      "width": 8.14,
      "forest": 1.86,
      "rutDepth": 0.38
    },
    {
      "type": "crest",
      "length": 253,
      "turn": -26,
      "dy": -2.5,
      "crest": 5.9,
      "crestPos": 0.47,
      "width": 8.36,
      "forest": 1.87,
      "rutDepth": 0.35
    },
    {
      "type": "chicane",
      "length": 171,
      "side": 1,
      "turn": -4,
      "dy": 0.8,
      "width": 8.25,
      "forest": 1.47,
      "rutDepth": 0.33,
      "gripVar": 1.0
    },
    {
      "type": "crest",
      "length": 254,
      "turn": -24,
      "dy": 5.0,
      "crest": 4.2,
      "crestPos": 0.43,
      "width": 9.2,
      "forest": 2.16,
      "rutDepth": 0.31,
      "gripVar": 0.99,
      "valley": 1
    },
    {
      "type": "bridge",
      "length": 94,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE KAKARISTO",
      "style": "timber_truss",
      "accentColor": 6045222
    },
    {
      "type": "curve",
      "length": 167,
      "turn": 60,
      "dy": 7.8,
      "width": 8.02,
      "entry": 0.26,
      "exit": 0.2,
      "tightens": true,
      "forest": 1.92,
      "rutDepth": 0.46
    },
    {
      "type": "s_bends",
      "length": 304,
      "amp": 32,
      "cycles": 2,
      "turn": -17,
      "dy": 5.0,
      "width": 7.8,
      "forest": 2.4,
      "rutDepth": 0.38,
      "gripVar": 0.98
    },
    {
      "type": "straight",
      "length": 131,
      "turn": 0,
      "dy": -1.7,
      "wander": 0.7,
      "width": 8.07,
      "forest": 1.63,
      "rutDepth": 0.39,
      "valley": -1
    },
    {
      "type": "real_hairpin",
      "length": 166,
      "angle": 147,
      "side": -1,
      "dy": -7.9,
      "width": 7.56,
      "apexPos": 0.52,
      "apexWiden": 1.22,
      "camber": -0.2,
      "forest": 1.85,
      "rutDepth": 0.44,
      "valley": -1
    },
    {
      "type": "straight",
      "length": 147,
      "turn": 0,
      "dy": -3.9,
      "width": 8.36,
      "wander": 0.8,
      "forest": 1.46,
      "rutDepth": 0.43,
      "gripVar": 0.92,
      "rockCut": 1,
      "valley": 1
    },
    {
      "type": "real_hairpin",
      "length": 160,
      "angle": 145,
      "side": 1,
      "dy": -4.4,
      "width": 7.64,
      "apexPos": 0.43,
      "apexWiden": 1.02,
      "camber": -4.1,
      "forest": 1.8,
      "rutDepth": 0.35,
      "gripVar": 0.94,
      "rockCut": -1
    },
    {
      "type": "crest",
      "length": 207,
      "turn": -35,
      "dy": -3.7,
      "crest": 4.5,
      "crestPos": 0.43,
      "width": 8.97,
      "forest": 1.94,
      "rutDepth": 0.4,
      "gripVar": 0.94
    },
    {
      "type": "compound",
      "length": 426,
      "dy": 3.6,
      "parts": [
        {
          "frac": 0.29,
          "turn": 54,
          "width": 7.95,
          "tightens": true
        },
        {
          "frac": 0.34,
          "turn": -65,
          "width": 8.1
        },
        {
          "frac": 0.31,
          "turn": 57,
          "width": 7.74
        }
      ],
      "forest": 2.21,
      "rutDepth": 0.42,
      "gripVar": 0.98
    },
    {
      "type": "crest",
      "length": 258,
      "turn": -37,
      "dy": 3.7,
      "crest": 4.1,
      "crestPos": 0.55,
      "width": 9.12,
      "forest": 1.43,
      "rutDepth": 0.46,
      "gripVar": 0.97
    },
    {
      "type": "curve",
      "length": 120,
      "turn": -47,
      "dy": 7.2,
      "width": 8.97,
      "entry": 0.28,
      "exit": 0.19,
      "camber": 0.3,
      "forest": 1.69,
      "rutDepth": 0.42,
      "gripVar": 0.94
    },
    {
      "type": "straight",
      "length": 119,
      "turn": 0,
      "dy": 0.2,
      "wander": 1.0,
      "width": 8.15,
      "forest": 1.54,
      "rutDepth": 0.42,
      "valley": -1
    },
    {
      "type": "real_hairpin",
      "length": 147,
      "angle": 159,
      "side": 1,
      "dy": 5.5,
      "width": 8.01,
      "apexPos": 0.52,
      "apexWiden": 1.4,
      "camber": -0.7,
      "forest": 1.83,
      "rutDepth": 0.34,
      "gripVar": 0.94
    },
    {
      "type": "curve",
      "length": 127,
      "turn": -15,
      "dy": 6.0,
      "width": 7.58,
      "wander": 0,
      "forest": 2.22,
      "rutDepth": 0.43
    },
    {
      "type": "real_hairpin",
      "length": 148,
      "angle": 145,
      "side": -1,
      "dy": 5.1,
      "width": 7.01,
      "apexPos": 0.4,
      "apexWiden": 1.25,
      "camber": -2.3,
      "forest": 2.12,
      "rutDepth": 0.33
    },
    {
      "type": "curve",
      "length": 134,
      "turn": 78,
      "dy": -4.0,
      "width": 9.11,
      "entry": 0.17,
      "exit": 0.27,
      "tightens": true,
      "camber": -3.0,
      "forest": 1.57,
      "rutDepth": 0.41
    },
    {
      "type": "curve",
      "length": 191,
      "turn": -26.3,
      "dy": -1.3,
      "width": 9.02,
      "wander": 0,
      "forest": 1.93,
      "rutDepth": 0.39
    }
  ]
});
}
