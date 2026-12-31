/* ==========================================================
   03_PAISES_Y_TRAMOS/04_monaco_hielo/tramo_3_la_bollene.js
   STAGEMETRY v5.7 — TRAMO INDEPENDIENTE (RUTA ÚNICA)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "mc_ss3",
  "country": "monaco",
  "code": "MC // SS3",
  "name": "LA BOLLÈNE - VÉSUBIE",
  "subtitle": "4.0 km Subida alpina estrecha • 2 túneles en roca, 4 horquillas con muros bajos y 5 placas de hielo",
  "defaultWeather": "day",
  "baseHalfWidth": 3.35,
  "icePatches": [
    {
      "u": 0.14,
      "len": 54
    },
    {
      "u": 0.35,
      "len": 58
    },
    {
      "u": 0.57,
      "len": 60
    },
    {
      "u": 0.74,
      "len": 54
    },
    {
      "u": 0.88,
      "len": 50
    }
  ],
  "targetTimes": {
    "gold": 194,
    "silver": 223,
    "bronze": 259
  },
  "seed": 413,
  "segments": [
    {
      "type": "straight",
      "length": 136,
      "turn": 0,
      "dy": -0.5,
      "wander": 1.4,
      "width": 7.11,
      "forest": 0.46,
      "rutDepth": 0.22,
      "rockCut": -1,
      "valley": -1
    },
    {
      "type": "compound",
      "length": 378,
      "dy": -6.7,
      "parts": [
        {
          "frac": 0.32,
          "turn": -46,
          "width": 5.99,
          "tightens": true,
          "camber": 2.4
        },
        {
          "frac": 0.34,
          "turn": 71,
          "width": 6.41,
          "opens": true,
          "camber": -3.1
        },
        {
          "frac": 0.37,
          "turn": -67,
          "width": 6.18
        }
      ],
      "forest": 0.78,
      "rutDepth": 0.27,
      "rockCut": 1
    },
    {
      "type": "chicane",
      "length": 164,
      "side": 1,
      "turn": 2,
      "dy": -0.1,
      "width": 6.7,
      "forest": 0.74,
      "rutDepth": 0.25,
      "gripVar": 0.89,
      "rockCut": -1,
      "valley": -1
    },
    {
      "type": "tunnel",
      "length": 175,
      "turn": 0,
      "dy": 2.6,
      "name": "TÚNEL GORGES VÉSUBIE // 175M",
      "style": "raw_rock",
      "rockTone": "dark",
      "icicles": true
    },
    {
      "type": "curve",
      "length": 155,
      "turn": 78,
      "dy": 10.6,
      "width": 7.13,
      "entry": 0.28,
      "exit": 0.23,
      "forest": 0.4,
      "rutDepth": 0.27,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "straight",
      "length": 179,
      "turn": -9,
      "dy": -5.5,
      "wander": 1.8,
      "width": 6.2,
      "forest": 0.75,
      "rutDepth": 0.27,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 127,
      "turn": -75,
      "dy": -2.3,
      "width": 6.54,
      "entry": 0.26,
      "exit": 0.27,
      "tightens": true,
      "camber": -1.7,
      "forest": 0.36,
      "rutDepth": 0.2,
      "gripVar": 0.94,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 129,
      "turn": 79,
      "dy": 6.8,
      "width": 6.26,
      "entry": 0.23,
      "exit": 0.19,
      "tightens": true,
      "forest": 0.33,
      "rutDepth": 0.25,
      "gripVar": 0.95
    },
    {
      "type": "bridge",
      "length": 90,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE GORGES VÉSUBIE",
      "style": "steel_arch",
      "accentColor": 4542558
    },
    {
      "type": "straight",
      "length": 155,
      "turn": -10,
      "dy": -0.7,
      "wander": 1.2,
      "width": 6.89,
      "forest": 0.51,
      "rutDepth": 0.18,
      "gripVar": 0.86,
      "rockCut": 1
    },
    {
      "type": "compound",
      "length": 367,
      "dy": 3.1,
      "parts": [
        {
          "frac": 0.34,
          "turn": -69,
          "width": 6.21
        },
        {
          "frac": 0.38,
          "turn": 73,
          "width": 6.9
        },
        {
          "frac": 0.38,
          "turn": -66,
          "width": 6.44,
          "tightens": true
        }
      ],
      "forest": 0.62,
      "rutDepth": 0.25,
      "gripVar": 0.91,
      "valley": -1
    },
    {
      "type": "tunnel",
      "length": 180,
      "turn": 0,
      "dy": 2.2,
      "name": "TÚNEL ROCA PEÏRA-CAVA // 180M",
      "style": "raw_rock",
      "rockTone": "dark",
      "icicles": true
    },
    {
      "type": "chicane",
      "length": 180,
      "side": -1,
      "turn": 8,
      "dy": 2.4,
      "width": 6.48,
      "forest": 0.3,
      "rutDepth": 0.19,
      "gripVar": 0.87,
      "valley": -1
    },
    {
      "type": "compound",
      "length": 327,
      "dy": -5.2,
      "parts": [
        {
          "frac": 0.49,
          "turn": 58,
          "width": 6.02
        },
        {
          "frac": 0.54,
          "turn": -57,
          "width": 6.52,
          "tightens": true,
          "camber": -1.5
        }
      ],
      "forest": 0.44,
      "rutDepth": 0.27,
      "gripVar": 0.88,
      "rockCut": -1
    },
    {
      "type": "real_hairpin",
      "length": 174,
      "angle": 167,
      "side": 1,
      "dy": 7.8,
      "width": 6.42,
      "apexPos": 0.52,
      "apexWiden": 1.22,
      "camber": -1.6,
      "forest": 0.69,
      "rutDepth": 0.28,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 151,
      "turn": -10,
      "dy": 6.3,
      "width": 6.0,
      "wander": 0,
      "forest": 0.72,
      "rutDepth": 0.25,
      "gripVar": 0.95,
      "rockCut": -1
    },
    {
      "type": "real_hairpin",
      "length": 152,
      "angle": 169,
      "side": -1,
      "dy": 10.4,
      "width": 6.62,
      "apexPos": 0.53,
      "apexWiden": 0.91,
      "camber": -3.4,
      "forest": 0.35,
      "rutDepth": 0.19,
      "gripVar": 0.92,
      "rockCut": 1
    },
    {
      "type": "real_hairpin",
      "length": 169,
      "angle": 174,
      "side": 1,
      "dy": -10.0,
      "width": 6.36,
      "apexPos": 0.44,
      "apexWiden": 0.97,
      "camber": -2.4,
      "forest": 0.53,
      "rutDepth": 0.22,
      "rockCut": -1
    },
    {
      "type": "straight",
      "length": 146,
      "turn": 0,
      "dy": -4.9,
      "width": 6.75,
      "wander": 0.5,
      "forest": 0.4,
      "rutDepth": 0.21,
      "gripVar": 0.94,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "real_hairpin",
      "length": 158,
      "angle": 145,
      "side": -1,
      "dy": -4.6,
      "width": 6.53,
      "apexPos": 0.44,
      "apexWiden": 1.41,
      "camber": 3.2,
      "forest": 0.41,
      "rutDepth": 0.2,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "straight",
      "length": 130,
      "turn": 11.0,
      "dy": -0.1,
      "width": 6.04,
      "wander": 0.6,
      "forest": 0.35,
      "rutDepth": 0.21,
      "gripVar": 0.95,
      "rockCut": -1,
      "valley": -1
    }
  ]
});
}
