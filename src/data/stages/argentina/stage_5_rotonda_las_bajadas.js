/* ==========================================================
   03_PAISES_Y_TRAMOS/05_argentina_sierras/tramo_5_rotonda_las_bajadas.js
   STAGEMETRY v5.34 — TRAMO CON ROTONDAS RURALES DE RIPIO (CÓRDOBA)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "ar_ss5",
  "country": "argentina",
  "code": "AR // SS5",
  "name": "ROTONDA LAS BAJADAS",
  "subtitle": "3.7 km Sierras de Córdoba • Rotonda rural de ripio de 4 salidas, vado serrano, caserío y curvas rápidas",
  "defaultWeather": "day",
  "surface": "gravel",
  "baseHalfWidth": 4.2,
  "targetTimes": {
    "gold": 169,
    "silver": 195,
    "bronze": 226
  },
  "seed": 5055,
  "fords": [
    {
      "u": 0.62,
      "len": 24,
      "name": "VADO ARROYO LAS BAJADAS"
    }
  ],
  "segments": [
    {
      "type": "straight",
      "length": 174,
      "turn": 0,
      "dy": 3.0,
      "wander": 1.0,
      "width": 7.64,
      "forest": 0.87,
      "rutDepth": 0.54,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 115,
      "turn": -46,
      "dy": -10.1,
      "width": 7.49,
      "entry": 0.28,
      "exit": 0.27,
      "tightens": true,
      "forest": 0.57,
      "rutDepth": 0.41,
      "gripVar": 0.97,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 149,
      "turn": 70,
      "dy": -6.8,
      "width": 6.66,
      "entry": 0.21,
      "exit": 0.19,
      "forest": 0.6,
      "rutDepth": 0.49,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 240,
      "turn": -20.4,
      "dy": 0.3,
      "width": 6.46,
      "wander": 0,
      "forest": 0.62,
      "rutDepth": 0.46,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "roundabout",
      "length": 160,
      "radius": 22,
      "width": 10.6,
      "approachLen": 38,
      "exitLen": 42,
      "exit": "right",
      "theme": "rural_dirt",
      "name": "ROTONDA LAS BAJADAS (RIPIO)"
    },
    {
      "type": "straight",
      "length": 142,
      "turn": 0,
      "dy": 2.4,
      "wander": 1.3,
      "width": 7.38,
      "forest": 0.34,
      "rutDepth": 0.4,
      "gripVar": 0.89,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 135,
      "turn": -46,
      "dy": -10.6,
      "width": 7.56,
      "entry": 0.21,
      "exit": 0.25,
      "forest": 0.46,
      "rutDepth": 0.46,
      "gripVar": 0.95,
      "rockCut": 1
    },
    {
      "type": "s_bends",
      "length": 273,
      "amp": 42,
      "cycles": 2,
      "turn": 22,
      "dy": 1.0,
      "width": 6.76,
      "forest": 0.61,
      "rutDepth": 0.55,
      "gripVar": 0.98,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "straight",
      "length": 149,
      "turn": 0,
      "dy": 0.5,
      "wander": 0.9,
      "width": 7.08,
      "forest": 0.78,
      "rutDepth": 0.45,
      "gripVar": 0.96,
      "valley": -1
    },
    {
      "type": "real_hairpin",
      "length": 166,
      "angle": 173,
      "side": 1,
      "dy": 8.4,
      "width": 7.32,
      "apexPos": 0.45,
      "apexWiden": 1.43,
      "camber": -2.7,
      "forest": 0.74,
      "rutDepth": 0.5,
      "gripVar": 0.9,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "straight",
      "length": 146,
      "turn": 0,
      "dy": 7.0,
      "width": 6.4,
      "wander": 1.0,
      "forest": 0.46,
      "rutDepth": 0.51,
      "rockCut": -1,
      "valley": -1
    },
    {
      "type": "real_hairpin",
      "length": 156,
      "angle": 167,
      "side": -1,
      "dy": 9.9,
      "width": 6.36,
      "apexPos": 0.46,
      "apexWiden": 1.0,
      "camber": 0.2,
      "forest": 0.37,
      "rutDepth": 0.5,
      "rockCut": 1
    },
    {
      "type": "crest",
      "length": 234,
      "turn": 37,
      "dy": 3.3,
      "crest": 3.9,
      "crestPos": 0.47,
      "width": 7.76,
      "forest": 0.87,
      "rutDepth": 0.44,
      "gripVar": 0.91
    },
    {
      "type": "curve",
      "length": 114,
      "turn": -65,
      "dy": 3.6,
      "width": 6.84,
      "entry": 0.3,
      "exit": 0.31,
      "tightens": true,
      "camber": -0.7,
      "forest": 0.83,
      "rutDepth": 0.39,
      "gripVar": 0.89
    },
    {
      "type": "curve",
      "length": 148,
      "turn": 39.1,
      "dy": -1.5,
      "width": 7.34,
      "wander": 0,
      "forest": 0.36,
      "rutDepth": 0.47,
      "gripVar": 0.88,
      "valley": -1
    },
    {
      "type": "roundabout",
      "length": 170,
      "radius": 21,
      "width": 10.4,
      "approachLen": 36,
      "exitLen": 40,
      "exit": "straight",
      "theme": "rural_dirt",
      "name": "ROTONDA SAN AGUSTÍN RURAL"
    },
    {
      "type": "straight",
      "length": 162,
      "turn": 0,
      "dy": 0.9,
      "wander": 0.9,
      "width": 6.84,
      "forest": 0.35,
      "rutDepth": 0.42
    },
    {
      "type": "compound",
      "length": 445,
      "dy": -1.1,
      "parts": [
        {
          "frac": 0.35,
          "turn": -46,
          "width": 6.42,
          "tightens": true
        },
        {
          "frac": 0.34,
          "turn": 54,
          "width": 6.61
        },
        {
          "frac": 0.37,
          "turn": -50,
          "width": 6.97,
          "tightens": true
        }
      ],
      "forest": 0.84,
      "rutDepth": 0.41,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 152,
      "turn": 88,
      "dy": -2.8,
      "width": 6.43,
      "entry": 0.24,
      "exit": 0.24,
      "camber": -0.5,
      "forest": 0.8,
      "rutDepth": 0.38,
      "rockCut": -1
    },
    {
      "type": "curve",
      "length": 197,
      "turn": -39.1,
      "dy": 0.1,
      "width": 7.58,
      "wander": 0,
      "forest": 0.34,
      "rutDepth": 0.55,
      "gripVar": 0.94,
      "valley": -1
    }
  ]
});
}
