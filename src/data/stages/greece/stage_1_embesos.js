/* ==========================================================
   03_PAISES_Y_TRAMOS/10_grecia_acropolis/tramo_1_embesos.js
   STAGEMETRY v5.18 — ENTORNO REAL CMR 04/2005
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "gr_ss1",
  "country": "greece",
  "code": "GR // SS1",
  "name": "EMBESOS",
  "subtitle": "3.8 km Grecia • Montaña árida y rocosa, tierra rota con piedras, barrancos, vegetación baja y aldeas de piedra",
  "defaultWeather": "day",
  "surface": "gravel",
  "biome": "greece_arid",
  "baseHalfWidth": 3.5,
  "targetTimes": {
    "gold": 190,
    "silver": 218,
    "bronze": 253
  },
  "seed": 1011,
  "segments": [
    {
      "type": "straight",
      "length": 144,
      "turn": 0,
      "dy": 2.4,
      "wander": 1.0,
      "width": 6.73,
      "forest": 0.54,
      "rutDepth": 0.44,
      "gripVar": 0.96,
      "valley": 1
    },
    {
      "type": "chicane",
      "length": 163,
      "side": 1,
      "turn": 6,
      "dy": 2.1,
      "width": 7.05,
      "forest": 0.25,
      "rutDepth": 0.54,
      "gripVar": 0.88,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 140,
      "turn": -52,
      "dy": -6.5,
      "width": 6.73,
      "entry": 0.28,
      "exit": 0.32,
      "opens": true,
      "camber": -2.5,
      "forest": 0.51,
      "rutDepth": 0.61,
      "valley": -1
    },
    {
      "type": "compound",
      "length": 416,
      "dy": -1.5,
      "parts": [
        {
          "frac": 0.33,
          "turn": 73,
          "width": 6.49
        },
        {
          "frac": 0.35,
          "turn": -73,
          "width": 6.94
        },
        {
          "frac": 0.29,
          "turn": 77,
          "width": 7.49,
          "camber": -3.1
        }
      ],
      "forest": 0.33,
      "rutDepth": 0.54,
      "rockCut": -1
    },
    {
      "type": "s_bends",
      "length": 378,
      "amp": 34,
      "cycles": 3,
      "turn": -17,
      "dy": -6.0,
      "width": 7.35,
      "forest": 0.41,
      "rutDepth": 0.61,
      "rockCut": 1
    },
    {
      "type": "straight",
      "length": 225,
      "turn": 11,
      "dy": -4.7,
      "wander": 1.0,
      "width": 7.67,
      "forest": 0.32,
      "rutDepth": 0.44,
      "gripVar": 0.89
    },
    {
      "type": "bridge",
      "length": 92,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE DE PIEDRA EMBESOS",
      "style": "stone_arch",
      "accentColor": 11707790
    },
    {
      "type": "straight",
      "length": 163,
      "turn": -7,
      "dy": 1.7,
      "wander": 1.4,
      "width": 7.22,
      "forest": 0.59,
      "rutDepth": 0.53,
      "gripVar": 0.95,
      "rockCut": -1
    },
    {
      "type": "curve",
      "length": 158,
      "turn": -64,
      "dy": -2.9,
      "width": 6.38,
      "entry": 0.27,
      "exit": 0.22,
      "camber": 3.6,
      "forest": 0.43,
      "rutDepth": 0.52,
      "gripVar": 0.94,
      "rockCut": 1
    },
    {
      "type": "straight",
      "length": 127,
      "turn": 0,
      "dy": -3.9,
      "wander": 0.6,
      "width": 7.57,
      "forest": 0.25,
      "rutDepth": 0.54
    },
    {
      "type": "real_hairpin",
      "length": 164,
      "angle": 156,
      "side": 1,
      "dy": 9.9,
      "width": 6.99,
      "apexPos": 0.48,
      "apexWiden": 0.96,
      "camber": 0.3,
      "forest": 0.55,
      "rutDepth": 0.44,
      "gripVar": 0.95,
      "rockCut": -1
    },
    {
      "type": "curve",
      "length": 155,
      "turn": -10,
      "dy": 6.0,
      "width": 6.49,
      "wander": 0,
      "forest": 0.58,
      "rutDepth": 0.54,
      "rockCut": 1,
      "valley": 1
    },
    {
      "type": "real_hairpin",
      "length": 148,
      "angle": 145,
      "side": -1,
      "dy": 7.4,
      "width": 7.4,
      "apexPos": 0.53,
      "apexWiden": 1.1,
      "camber": 1.7,
      "forest": 0.22,
      "rutDepth": 0.44,
      "rockCut": 1
    },
    {
      "type": "s_bends",
      "length": 278,
      "amp": 34,
      "cycles": 2,
      "turn": 22,
      "dy": -5.2,
      "width": 6.22,
      "forest": 0.56,
      "rutDepth": 0.57,
      "rockCut": -1,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 149,
      "turn": 69,
      "dy": -7.8,
      "width": 6.79,
      "entry": 0.2,
      "exit": 0.29,
      "tightens": true,
      "camber": 1.1,
      "forest": 0.24,
      "rutDepth": 0.55,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 134,
      "turn": -78,
      "dy": 5.5,
      "width": 6.57,
      "entry": 0.18,
      "exit": 0.19,
      "camber": -3.3,
      "forest": 0.46,
      "rutDepth": 0.6,
      "gripVar": 0.89,
      "rockCut": 1
    },
    {
      "type": "real_hairpin",
      "length": 146,
      "angle": 159,
      "side": 1,
      "dy": -9.4,
      "width": 7.07,
      "apexPos": 0.57,
      "apexWiden": 1.33,
      "camber": -0.7,
      "forest": 0.45,
      "rutDepth": 0.46,
      "gripVar": 0.94,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "straight",
      "length": 165,
      "turn": 0,
      "dy": -5.9,
      "width": 6.57,
      "wander": 0.6,
      "forest": 0.46,
      "rutDepth": 0.57,
      "gripVar": 0.91,
      "valley": 1
    },
    {
      "type": "real_hairpin",
      "length": 167,
      "angle": 162,
      "side": -1,
      "dy": -5.2,
      "width": 7.16,
      "apexPos": 0.48,
      "apexWiden": 1.18,
      "camber": 4.0,
      "forest": 0.28,
      "rutDepth": 0.47,
      "gripVar": 0.88,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 130,
      "turn": 29.8,
      "dy": -1.8,
      "width": 6.88,
      "wander": 0,
      "forest": 0.59,
      "rutDepth": 0.62,
      "rockCut": -1
    }
  ]
});
}
