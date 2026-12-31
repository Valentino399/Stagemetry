/* ==========================================================
   03_PAISES_Y_TRAMOS/02_suecia_nieve/tramo_3_vargasen.js
   STAGEMETRY v5.7 — TRAMO INDEPENDIENTE (RUTA ÚNICA)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "se_ss3",
  "country": "sweden",
  "code": "SE // SS3",
  "name": "VARGÅSEN CREST",
  "subtitle": "4.8 km Nieve rápida • Salto mítico en rasante, barrancos helados, puente Klarälven y placas de hielo",
  "defaultWeather": "day",
  "baseHalfWidth": 3.9,
  "icePatches": [
    {
      "u": 0.24,
      "len": 60
    },
    {
      "u": 0.54,
      "len": 64
    },
    {
      "u": 0.81,
      "len": 56
    }
  ],
  "targetTimes": {
    "gold": 192,
    "silver": 221,
    "bronze": 255
  },
  "seed": 213,
  "segments": [
    {
      "type": "straight",
      "length": 136,
      "turn": 0,
      "dy": 1.1,
      "wander": 0.9,
      "width": 8.46,
      "forest": 1.64,
      "rutDepth": 0.48,
      "gripVar": 0.92
    },
    {
      "type": "compound",
      "length": 428,
      "dy": -1.5,
      "parts": [
        {
          "frac": 0.31,
          "turn": -46,
          "width": 7.31
        },
        {
          "frac": 0.32,
          "turn": 69,
          "width": 7.66,
          "camber": -3.2
        },
        {
          "frac": 0.36,
          "turn": -65,
          "width": 7.8
        }
      ],
      "forest": 1.46,
      "rutDepth": 0.49,
      "gripVar": 0.94
    },
    {
      "type": "crest",
      "length": 238,
      "turn": 30,
      "dy": 2.6,
      "crest": 5.9,
      "crestPos": 0.48,
      "width": 8.33,
      "forest": 1.83,
      "rutDepth": 0.38
    },
    {
      "type": "compound",
      "length": 342,
      "dy": -3.6,
      "parts": [
        {
          "frac": 0.5,
          "turn": 58,
          "width": 7.53,
          "camber": 1.6
        },
        {
          "frac": 0.48,
          "turn": -54,
          "width": 8.05,
          "camber": -1.1
        }
      ],
      "forest": 2.05,
      "rutDepth": 0.43
    },
    {
      "type": "straight",
      "length": 218,
      "turn": 0,
      "dy": 0.7,
      "wander": 1.8,
      "width": 7.2,
      "forest": 1.54,
      "rutDepth": 0.35
    },
    {
      "type": "bridge",
      "length": 96,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE HELADO KLARÄLVEN",
      "style": "cable_stayed",
      "accentColor": 13161182
    },
    {
      "type": "chicane",
      "length": 173,
      "side": -1,
      "turn": 0,
      "dy": -0.1,
      "width": 7.2,
      "forest": 1.8,
      "rutDepth": 0.45
    },
    {
      "type": "s_bends",
      "length": 272,
      "amp": 34,
      "cycles": 2,
      "turn": -17,
      "dy": -4.1,
      "width": 7.7,
      "forest": 2.02,
      "rutDepth": 0.39,
      "gripVar": 0.95
    },
    {
      "type": "compound",
      "length": 354,
      "dy": 5.3,
      "parts": [
        {
          "frac": 0.45,
          "turn": 56,
          "width": 8.22,
          "camber": 1.5
        },
        {
          "frac": 0.45,
          "turn": -69,
          "width": 8.47,
          "camber": -2.1
        }
      ],
      "forest": 2.11,
      "rutDepth": 0.37,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 151,
      "turn": 66,
      "dy": 1.6,
      "width": 8.15,
      "entry": 0.21,
      "exit": 0.32,
      "forest": 2.31,
      "rutDepth": 0.43,
      "gripVar": 0.93
    },
    {
      "type": "straight",
      "length": 135,
      "turn": 0,
      "dy": -0.8,
      "wander": 0.7,
      "width": 7.35,
      "forest": 2.02,
      "rutDepth": 0.37,
      "gripVar": 0.87
    },
    {
      "type": "real_hairpin",
      "length": 158,
      "angle": 170,
      "side": -1,
      "dy": -6.8,
      "width": 7.44,
      "apexPos": 0.56,
      "apexWiden": 1.13,
      "camber": -1.8,
      "forest": 2.03,
      "rutDepth": 0.42,
      "gripVar": 0.87
    },
    {
      "type": "straight",
      "length": 163,
      "turn": 0,
      "dy": -4.2,
      "width": 7.82,
      "wander": 0.8,
      "forest": 1.76,
      "rutDepth": 0.36,
      "gripVar": 0.93,
      "valley": -1
    },
    {
      "type": "real_hairpin",
      "length": 168,
      "angle": 165,
      "side": 1,
      "dy": -6.2,
      "width": 7.14,
      "apexPos": 0.55,
      "apexWiden": 0.99,
      "camber": 0.4,
      "forest": 1.58,
      "rutDepth": 0.36,
      "gripVar": 0.94
    },
    {
      "type": "compound",
      "length": 256,
      "dy": -1.4,
      "parts": [
        {
          "frac": 0.52,
          "turn": -65,
          "width": 8.02
        },
        {
          "frac": 0.52,
          "turn": 58,
          "width": 7.78
        }
      ],
      "forest": 1.92,
      "rutDepth": 0.35,
      "valley": -1
    },
    {
      "type": "chicane",
      "length": 166,
      "side": 1,
      "turn": -2,
      "dy": -0.4,
      "width": 7.85,
      "forest": 2.16,
      "rutDepth": 0.43,
      "gripVar": 0.91
    },
    {
      "type": "straight",
      "length": 211,
      "turn": 9,
      "dy": 2.3,
      "wander": 1.0,
      "width": 8.26,
      "forest": 2.04,
      "rutDepth": 0.37,
      "gripVar": 0.94
    },
    {
      "type": "s_bends",
      "length": 276,
      "amp": 35,
      "cycles": 2,
      "turn": -23,
      "dy": 0.6,
      "width": 7.11,
      "forest": 2.32,
      "rutDepth": 0.48,
      "gripVar": 0.94
    },
    {
      "type": "jump",
      "length": 203,
      "turn": 10,
      "dy": -5.8,
      "crest": 6.8,
      "crestPos": 0.48,
      "width": 8.66,
      "forest": 2.18,
      "rutDepth": 0.47,
      "gripVar": 0.96
    },
    {
      "type": "chicane",
      "length": 155,
      "side": -1,
      "turn": 5,
      "dy": 1.6,
      "width": 7.31,
      "forest": 1.58,
      "rutDepth": 0.48,
      "gripVar": 0.94
    },
    {
      "type": "curve",
      "length": 122,
      "turn": -61,
      "dy": 0.8,
      "width": 7.77,
      "entry": 0.29,
      "exit": 0.29,
      "forest": 1.91,
      "rutDepth": 0.35
    },
    {
      "type": "curve",
      "length": 153,
      "turn": 39.1,
      "dy": 0.9,
      "width": 7.75,
      "wander": 0,
      "forest": 1.63,
      "rutDepth": 0.36
    }
  ]
});
}
