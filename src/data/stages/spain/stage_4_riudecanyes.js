/* ==========================================================
   03_PAISES_Y_TRAMOS/03_espana_asfalto/tramo_4_riudecanyes.js
   STAGEMETRY v5.7 — TRAMO INDEPENDIENTE (RUTA ÚNICA)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "es_ss4",
  "country": "spain",
  "code": "ES // SS4",
  "name": "RIUDECANYES PASS",
  "subtitle": "3.9 km Asfalto técnico de montaña • 4 horquillas con piano, 2 puentes de piedra y descenso al atardecer",
  "defaultWeather": "sunset",
  "baseHalfWidth": 3.85,
  "targetTimes": {
    "gold": 166,
    "silver": 191,
    "bronze": 221
  },
  "seed": 314,
  "segments": [
    {
      "type": "straight",
      "length": 138,
      "turn": 0,
      "dy": -1.3,
      "wander": 1.2,
      "width": 8.25,
      "forest": 0.74,
      "rutDepth": 0.19,
      "gripVar": 0.99,
      "rockCut": -1
    },
    {
      "type": "compound",
      "length": 284,
      "dy": -2.2,
      "parts": [
        {
          "frac": 0.49,
          "turn": -46,
          "width": 7.08,
          "opens": true
        },
        {
          "frac": 0.47,
          "turn": 54,
          "width": 7.42,
          "tightens": true
        }
      ],
      "forest": 0.72,
      "rutDepth": 0.2,
      "rockCut": -1
    },
    {
      "type": "curve",
      "length": 160,
      "turn": -54,
      "dy": -1.5,
      "width": 6.9,
      "entry": 0.22,
      "exit": 0.3,
      "camber": -2.6,
      "forest": 0.99,
      "rutDepth": 0.22,
      "gripVar": 1.0
    },
    {
      "type": "curve",
      "length": 133,
      "turn": 74,
      "dy": -4.4,
      "width": 7.93,
      "entry": 0.28,
      "exit": 0.23,
      "tightens": true,
      "camber": -0.8,
      "forest": 1.2,
      "rutDepth": 0.19,
      "gripVar": 1.0,
      "rockCut": -1
    },
    {
      "type": "bridge",
      "length": 96,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE RIUDECANYES",
      "style": "stone_arch",
      "accentColor": 9996916
    },
    {
      "type": "curve",
      "length": 162,
      "turn": -74,
      "dy": 4.3,
      "width": 7.17,
      "entry": 0.24,
      "exit": 0.22,
      "tightens": true,
      "forest": 1.16,
      "rutDepth": 0.21,
      "gripVar": 0.95
    },
    {
      "type": "curve",
      "length": 122,
      "turn": 72,
      "dy": -0.3,
      "width": 7.09,
      "entry": 0.19,
      "exit": 0.21,
      "tightens": true,
      "camber": -3.4,
      "forest": 0.85,
      "rutDepth": 0.19,
      "gripVar": 0.96
    },
    {
      "type": "s_bends",
      "length": 346,
      "amp": 42,
      "cycles": 3,
      "turn": -18,
      "dy": -3.2,
      "width": 7.95,
      "forest": 0.87,
      "rutDepth": 0.23,
      "gripVar": 0.96,
      "valley": -1
    },
    {
      "type": "straight",
      "length": 148,
      "turn": 0,
      "dy": 0.1,
      "wander": 1.0,
      "width": 7.24,
      "forest": 0.52,
      "rutDepth": 0.16,
      "valley": 1
    },
    {
      "type": "real_hairpin",
      "length": 147,
      "angle": 165,
      "side": -1,
      "dy": 6.6,
      "width": 7.23,
      "apexPos": 0.58,
      "apexWiden": 1.25,
      "camber": -2.3,
      "forest": 0.79,
      "rutDepth": 0.21,
      "gripVar": 0.99,
      "valley": -1
    },
    {
      "type": "straight",
      "length": 155,
      "turn": 0,
      "dy": 5.7,
      "width": 7.57,
      "wander": 0.5,
      "forest": 0.78,
      "rutDepth": 0.15
    },
    {
      "type": "real_hairpin",
      "length": 159,
      "angle": 168,
      "side": 1,
      "dy": 4.2,
      "width": 7.23,
      "apexPos": 0.53,
      "apexWiden": 1.32,
      "camber": -0.9,
      "forest": 1.08,
      "rutDepth": 0.21,
      "gripVar": 0.99
    },
    {
      "type": "crest",
      "length": 257,
      "turn": 21,
      "dy": -0.6,
      "crest": 5.8,
      "crestPos": 0.44,
      "width": 7.99,
      "forest": 0.61,
      "rutDepth": 0.15,
      "rockCut": -1
    },
    {
      "type": "chicane",
      "length": 167,
      "side": 1,
      "turn": -11,
      "dy": 1.6,
      "width": 7.13,
      "forest": 1.04,
      "rutDepth": 0.2,
      "gripVar": 0.98
    },
    {
      "type": "bridge",
      "length": 98,
      "turn": 0,
      "dy": 0.0,
      "name": "VIADUCTO D'ESCORNALBOU",
      "style": "steel_arch",
      "accentColor": 3103612
    },
    {
      "type": "compound",
      "length": 413,
      "dy": 5.9,
      "parts": [
        {
          "frac": 0.34,
          "turn": -57,
          "width": 7.16,
          "tightens": true
        },
        {
          "frac": 0.31,
          "turn": 58,
          "width": 7.28
        },
        {
          "frac": 0.31,
          "turn": -64,
          "width": 6.85
        }
      ],
      "forest": 0.91,
      "rutDepth": 0.18,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 145,
      "turn": 88,
      "dy": 4.2,
      "width": 7.34,
      "entry": 0.28,
      "exit": 0.3,
      "opens": true,
      "camber": 1.5,
      "forest": 0.78,
      "rutDepth": 0.23,
      "gripVar": 0.96
    },
    {
      "type": "curve",
      "length": 149,
      "turn": -71,
      "dy": 9.0,
      "width": 8.17,
      "entry": 0.25,
      "exit": 0.23,
      "tightens": true,
      "forest": 0.81,
      "rutDepth": 0.23,
      "gripVar": 0.95,
      "valley": -1
    },
    {
      "type": "chicane",
      "length": 157,
      "side": -1,
      "turn": 5,
      "dy": -0.5,
      "width": 7.77,
      "forest": 0.8,
      "rutDepth": 0.22,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 132,
      "turn": 66,
      "dy": 4.0,
      "width": 8.21,
      "entry": 0.21,
      "exit": 0.21,
      "tightens": true,
      "camber": 1.3,
      "forest": 0.86,
      "rutDepth": 0.22,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 194,
      "turn": -39.1,
      "dy": -0.8,
      "width": 7.25,
      "wander": 0,
      "forest": 0.87,
      "rutDepth": 0.18
    }
  ]
});
}
