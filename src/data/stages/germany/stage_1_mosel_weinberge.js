/* ==========================================================
   03_PAISES_Y_TRAMOS/11_alemania_mosela/tramo_1_mosel_weinberge.js
   STAGEMETRY v5.18 — ENTORNO REAL CMR 04/2005
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "de_ss1",
  "country": "germany",
  "code": "DE // SS1",
  "name": "MOSEL WEINBERGE",
  "subtitle": "3.7 km Alemania • Asfalto estrecho entre viñedos en pendiente del Mosela, muros de piedra, campos y bosques",
  "defaultWeather": "day",
  "surface": "tarmac",
  "biome": "germany_mosel",
  "baseHalfWidth": 3.85,
  "targetTimes": {
    "gold": 166,
    "silver": 192,
    "bronze": 222
  },
  "seed": 1111,
  "segments": [
    {
      "type": "straight",
      "length": 175,
      "turn": 0,
      "dy": 1.6,
      "wander": 1.2,
      "width": 8.39,
      "forest": 0.82,
      "rutDepth": 0.14
    },
    {
      "type": "chicane",
      "length": 182,
      "side": 1,
      "turn": -7,
      "dy": 0.8,
      "width": 6.76,
      "forest": 0.83,
      "rutDepth": 0.17,
      "valley": 1
    },
    {
      "type": "compound",
      "length": 392,
      "dy": -4.9,
      "parts": [
        {
          "frac": 0.37,
          "turn": 52,
          "width": 7.96
        },
        {
          "frac": 0.33,
          "turn": -78,
          "width": 7.93,
          "camber": 3.2
        },
        {
          "frac": 0.34,
          "turn": 69,
          "width": 8.1,
          "opens": true
        }
      ],
      "forest": 1.21,
      "rutDepth": 0.22,
      "gripVar": 0.94
    },
    {
      "type": "straight",
      "length": 150,
      "turn": -3,
      "dy": 0.7,
      "wander": 1.9,
      "width": 7.53,
      "forest": 0.94,
      "rutDepth": 0.17,
      "gripVar": 0.98,
      "rockCut": 1
    },
    {
      "type": "compound",
      "length": 296,
      "dy": 2.0,
      "parts": [
        {
          "frac": 0.49,
          "turn": -77,
          "width": 7.87,
          "tightens": true
        },
        {
          "frac": 0.46,
          "turn": 58,
          "width": 7.35,
          "tightens": true
        }
      ],
      "forest": 0.93,
      "rutDepth": 0.2,
      "gripVar": 0.98
    },
    {
      "type": "curve",
      "length": 149,
      "turn": -60,
      "dy": 5.5,
      "width": 7.2,
      "entry": 0.18,
      "exit": 0.25,
      "forest": 1.56,
      "rutDepth": 0.13,
      "gripVar": 0.98
    },
    {
      "type": "curve",
      "length": 115,
      "turn": 92,
      "dy": 6.3,
      "width": 8.01,
      "entry": 0.27,
      "exit": 0.2,
      "opens": true,
      "forest": 1.45,
      "rutDepth": 0.2,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "bridge",
      "length": 96,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE DEL RÍO MOSELA",
      "style": "cable_stayed",
      "accentColor": 14213352
    },
    {
      "type": "compound",
      "length": 380,
      "dy": -4.8,
      "parts": [
        {
          "frac": 0.33,
          "turn": -66,
          "width": 7.27
        },
        {
          "frac": 0.34,
          "turn": 66,
          "width": 8.0
        },
        {
          "frac": 0.32,
          "turn": -56,
          "width": 7.81,
          "tightens": true
        }
      ],
      "forest": 0.98,
      "rutDepth": 0.15
    },
    {
      "type": "curve",
      "length": 129,
      "turn": 56,
      "dy": -6.5,
      "width": 7.27,
      "entry": 0.26,
      "exit": 0.22,
      "tightens": true,
      "camber": -0.7,
      "forest": 1.09,
      "rutDepth": 0.22
    },
    {
      "type": "curve",
      "length": 131,
      "turn": -92,
      "dy": -4.7,
      "width": 7.97,
      "entry": 0.23,
      "exit": 0.18,
      "camber": 2.7,
      "forest": 1.17,
      "rutDepth": 0.15,
      "rockCut": 1
    },
    {
      "type": "straight",
      "length": 131,
      "turn": 0,
      "dy": -2.2,
      "wander": 1.2,
      "width": 7.74,
      "forest": 1.47,
      "rutDepth": 0.15,
      "gripVar": 0.99
    },
    {
      "type": "real_hairpin",
      "length": 157,
      "angle": 158,
      "side": 1,
      "dy": -4.9,
      "width": 7.64,
      "apexPos": 0.47,
      "apexWiden": 1.35,
      "camber": -3.1,
      "forest": 1.3,
      "rutDepth": 0.21
    },
    {
      "type": "straight",
      "length": 146,
      "turn": 0,
      "dy": -4.8,
      "width": 8.1,
      "wander": 0.7,
      "forest": 1.56,
      "rutDepth": 0.13,
      "gripVar": 0.99
    },
    {
      "type": "real_hairpin",
      "length": 149,
      "angle": 145,
      "side": -1,
      "dy": -6.7,
      "width": 6.79,
      "apexPos": 0.48,
      "apexWiden": 1.02,
      "camber": 2.8,
      "forest": 1.5,
      "rutDepth": 0.18
    },
    {
      "type": "curve",
      "length": 134,
      "turn": 79,
      "dy": 1.7,
      "width": 7.88,
      "entry": 0.28,
      "exit": 0.31,
      "tightens": true,
      "camber": -3.2,
      "forest": 1.39,
      "rutDepth": 0.16
    },
    {
      "type": "chicane",
      "length": 174,
      "side": 1,
      "turn": -6,
      "dy": 1.9,
      "width": 7.77,
      "forest": 0.8,
      "rutDepth": 0.16,
      "gripVar": 1.0
    },
    {
      "type": "curve",
      "length": 144,
      "turn": -86,
      "dy": -5.3,
      "width": 6.84,
      "entry": 0.21,
      "exit": 0.25,
      "camber": 0.9,
      "forest": 1.02,
      "rutDepth": 0.21,
      "gripVar": 0.98,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 115,
      "turn": 85,
      "dy": -2.1,
      "width": 6.89,
      "entry": 0.25,
      "exit": 0.24,
      "tightens": true,
      "camber": 3.0,
      "forest": 1.45,
      "rutDepth": 0.15,
      "gripVar": 0.95
    },
    {
      "type": "curve",
      "length": 188,
      "turn": -33.1,
      "dy": 1.1,
      "width": 7.09,
      "wander": 0,
      "forest": 0.9,
      "rutDepth": 0.18,
      "valley": -1
    }
  ]
});
}
