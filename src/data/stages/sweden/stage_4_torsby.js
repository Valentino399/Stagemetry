/* ==========================================================
   03_PAISES_Y_TRAMOS/02_suecia_nieve/tramo_4_torsby.js
   STAGEMETRY v5.7 — TRAMO INDEPENDIENTE (RUTA ÚNICA)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "se_ss4",
  "country": "sweden",
  "code": "SE // SS4",
  "name": "TORSBY SNOWBANKS",
  "subtitle": "4.0 km Técnico entre bancos altos de nieve • 3 horquillas cerradas, túnel nórdico y hielo vivo",
  "defaultWeather": "snowfall",
  "baseHalfWidth": 3.9,
  "icePatches": [
    {
      "u": 0.19,
      "len": 56
    },
    {
      "u": 0.48,
      "len": 62
    },
    {
      "u": 0.76,
      "len": 58
    }
  ],
  "targetTimes": {
    "gold": 180,
    "silver": 207,
    "bronze": 242
  },
  "seed": 214,
  "segments": [
    {
      "type": "straight",
      "length": 139,
      "turn": 0,
      "dy": 2.5,
      "wander": 1.3,
      "width": 7.53,
      "forest": 1.99,
      "rutDepth": 0.36,
      "gripVar": 0.88
    },
    {
      "type": "curve",
      "length": 148,
      "turn": -46,
      "dy": 0.9,
      "width": 8.31,
      "entry": 0.2,
      "exit": 0.18,
      "opens": true,
      "forest": 1.44,
      "rutDepth": 0.35,
      "gripVar": 0.88,
      "valley": -1
    },
    {
      "type": "jump",
      "length": 234,
      "turn": 3,
      "dy": -0.9,
      "crest": 5.5,
      "crestPos": 0.5,
      "width": 8.19,
      "forest": 1.62,
      "rutDepth": 0.45,
      "gripVar": 0.9
    },
    {
      "type": "compound",
      "length": 282,
      "dy": 2.5,
      "parts": [
        {
          "frac": 0.51,
          "turn": 61,
          "width": 8.34
        },
        {
          "frac": 0.51,
          "turn": -60,
          "width": 8.45
        }
      ],
      "forest": 1.72,
      "rutDepth": 0.47,
      "gripVar": 0.94
    },
    {
      "type": "curve",
      "length": 152,
      "turn": 86,
      "dy": -2.6,
      "width": 7.55,
      "entry": 0.18,
      "exit": 0.21,
      "tightens": true,
      "forest": 2.01,
      "rutDepth": 0.48,
      "gripVar": 0.94
    },
    {
      "type": "jump",
      "length": 204,
      "turn": -8,
      "dy": -3.0,
      "crest": 5.6,
      "crestPos": 0.5,
      "width": 7.56,
      "forest": 2.01,
      "rutDepth": 0.46,
      "gripVar": 0.86
    },
    {
      "type": "tunnel",
      "length": 175,
      "turn": 0,
      "dy": 1.4,
      "name": "GALERÍA ANTI-ALUDES TORSBY // 175M",
      "style": "avalanche_gallery",
      "openSide": -1
    },
    {
      "type": "crest",
      "length": 209,
      "turn": -35,
      "dy": -3.4,
      "crest": 4.4,
      "crestPos": 0.45,
      "width": 7.14,
      "forest": 1.96,
      "rutDepth": 0.44,
      "gripVar": 0.92
    },
    {
      "type": "compound",
      "length": 382,
      "dy": -0.8,
      "parts": [
        {
          "frac": 0.3,
          "turn": -47,
          "width": 8.34,
          "tightens": true
        },
        {
          "frac": 0.37,
          "turn": 76,
          "width": 7.8
        },
        {
          "frac": 0.32,
          "turn": -53,
          "width": 8.14,
          "tightens": true,
          "camber": -1.4
        }
      ],
      "forest": 1.61,
      "rutDepth": 0.46,
      "gripVar": 0.93
    },
    {
      "type": "straight",
      "length": 152,
      "turn": 0,
      "dy": -0.4,
      "wander": 0.8,
      "width": 7.67,
      "forest": 2.11,
      "rutDepth": 0.42
    },
    {
      "type": "hairpin",
      "length": 157,
      "angle": 159,
      "side": 1,
      "dy": -4.5,
      "width": 6.92,
      "apexPos": 0.41,
      "apexWiden": 1.28,
      "camber": 4.1,
      "forest": 2.37,
      "rutDepth": 0.41
    },
    {
      "type": "curve",
      "length": 161,
      "turn": -16,
      "dy": -4.3,
      "width": 7.47,
      "wander": 0,
      "forest": 1.72,
      "rutDepth": 0.35,
      "gripVar": 0.87
    },
    {
      "type": "real_hairpin",
      "length": 173,
      "angle": 153,
      "side": -1,
      "dy": -6.0,
      "width": 7.4,
      "apexPos": 0.43,
      "apexWiden": 1.18,
      "camber": 2.3,
      "forest": 1.93,
      "rutDepth": 0.46
    },
    {
      "type": "curve",
      "length": 171,
      "turn": 79,
      "dy": -5.4,
      "width": 8.32,
      "entry": 0.2,
      "exit": 0.25,
      "tightens": true,
      "camber": 3.4,
      "forest": 1.49,
      "rutDepth": 0.39
    },
    {
      "type": "bridge",
      "length": 86,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE FRYKEN",
      "style": "steel_arch",
      "accentColor": 4610158
    },
    {
      "type": "curve",
      "length": 160,
      "turn": -72,
      "dy": -4.8,
      "width": 7.09,
      "entry": 0.2,
      "exit": 0.22,
      "tightens": true,
      "camber": 0.3,
      "forest": 2.36,
      "rutDepth": 0.4
    },
    {
      "type": "curve",
      "length": 145,
      "turn": 72,
      "dy": 6.5,
      "width": 7.75,
      "entry": 0.21,
      "exit": 0.28,
      "tightens": true,
      "camber": -2.9,
      "forest": 2.22,
      "rutDepth": 0.39,
      "gripVar": 0.89,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "jump",
      "length": 212,
      "turn": -2,
      "dy": -2.2,
      "crest": 6.6,
      "crestPos": 0.44,
      "width": 8.71,
      "forest": 1.51,
      "rutDepth": 0.36,
      "valley": -1
    },
    {
      "type": "straight",
      "length": 153,
      "turn": -8,
      "dy": 2.6,
      "wander": 1.5,
      "width": 8.81,
      "forest": 1.94,
      "rutDepth": 0.35,
      "gripVar": 0.87,
      "rockCut": -1
    },
    {
      "type": "crest",
      "length": 204,
      "turn": -27,
      "dy": 3.3,
      "crest": 5.7,
      "crestPos": 0.53,
      "width": 8.57,
      "forest": 1.41,
      "rutDepth": 0.44
    },
    {
      "type": "straight",
      "length": 156,
      "turn": -7.6,
      "dy": 0.7,
      "width": 7.6,
      "wander": 0.6,
      "forest": 1.89,
      "rutDepth": 0.45,
      "gripVar": 0.91,
      "rockCut": -1
    }
  ]
});
}
