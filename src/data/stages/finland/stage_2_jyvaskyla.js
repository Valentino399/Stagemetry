/* ==========================================================
   03_PAISES_Y_TRAMOS/01_finlandia_grava/tramo_2_jyvaskyla.js
   PARTE 3 — TRAMO RECONSTRUIDO CON GEOMETRÍA REALISTA DE RALLY
   (Clotoides asimétricas, ancho variable, peraltes, puentes
    a escala real y vados encajados en depresiones naturales)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "fi_ss2",
  "country": "finland",
  "code": "FI // SS2",
  "name": "JYVÄSKYLÄ DEEP FOREST",
  "subtitle": "4.9 km Bosque boreal al atardecer • Puente Päijänne, túnel rocoso Kallio, rasantes y 2 vados",
  "defaultWeather": "sunset",
  "baseHalfWidth": 4.2,
  "fords": [
    {
      "u": 0.418,
      "len": 24,
      "name": "VADO BOSQUE JYVÄSKYLÄ"
    },
    {
      "u": 0.771,
      "len": 22,
      "name": "VADO RÍO KALLIO"
    }
  ],
  "targetTimes": {
    "gold": 172,
    "silver": 199,
    "bronze": 231
  },
  "seed": 112,
  "segments": [
    {
      "type": "straight",
      "length": 163,
      "turn": 0,
      "dy": -2.0,
      "wander": 1.3,
      "width": 8.33,
      "forest": 1.48,
      "rutDepth": 0.35,
      "gripVar": 0.99
    },
    {
      "type": "chicane",
      "length": 160,
      "side": -1,
      "turn": 10,
      "dy": -1.2,
      "width": 8.06,
      "forest": 2.46,
      "rutDepth": 0.45,
      "gripVar": 0.98,
      "valley": 1
    },
    {
      "type": "s_bends",
      "length": 303,
      "amp": 37,
      "cycles": 2,
      "turn": 19,
      "dy": 1.0,
      "width": 9.0,
      "forest": 1.54,
      "rutDepth": 0.33
    },
    {
      "type": "crest",
      "length": 234,
      "turn": -35,
      "dy": 1.8,
      "crest": 5.7,
      "crestPos": 0.47,
      "width": 7.95,
      "forest": 1.54,
      "rutDepth": 0.43,
      "gripVar": 0.96
    },
    {
      "type": "chicane",
      "length": 175,
      "side": 1,
      "turn": 4,
      "dy": -2.5,
      "width": 7.42,
      "forest": 2.07,
      "rutDepth": 0.36,
      "gripVar": 0.92
    },
    {
      "type": "bridge",
      "length": 98,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE PÄIJÄNNE",
      "style": "hanging_steel",
      "accentColor": 2902638
    },
    {
      "type": "curve",
      "length": 165,
      "turn": 48,
      "dy": -5.6,
      "width": 8.19,
      "entry": 0.21,
      "exit": 0.31,
      "tightens": true,
      "camber": -4.0,
      "forest": 1.47,
      "rutDepth": 0.41
    },
    {
      "type": "curve",
      "length": 128,
      "turn": -84,
      "dy": 7.2,
      "width": 7.6,
      "entry": 0.18,
      "exit": 0.23,
      "forest": 1.66,
      "rutDepth": 0.37
    },
    {
      "type": "chicane",
      "length": 181,
      "side": -1,
      "turn": 1,
      "dy": 1.4,
      "width": 7.68,
      "forest": 1.43,
      "rutDepth": 0.3,
      "gripVar": 0.94
    },
    {
      "type": "tunnel",
      "length": 185,
      "turn": 0,
      "dy": 1.0,
      "name": "TÚNEL ROCA KALLIO // 185M",
      "style": "raw_rock",
      "rockTone": "granite"
    },
    {
      "type": "chicane",
      "length": 175,
      "side": 1,
      "turn": 12,
      "dy": -1.4,
      "width": 7.39,
      "forest": 2.45,
      "rutDepth": 0.38
    },
    {
      "type": "straight",
      "length": 217,
      "turn": 12,
      "dy": -3.8,
      "wander": 1.7,
      "width": 7.74,
      "forest": 1.8,
      "rutDepth": 0.33,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 123,
      "turn": 59,
      "dy": -5.3,
      "width": 8.38,
      "entry": 0.29,
      "exit": 0.24,
      "forest": 2.32,
      "rutDepth": 0.45,
      "gripVar": 0.97
    },
    {
      "type": "curve",
      "length": 140,
      "turn": -83,
      "dy": 7.9,
      "width": 7.83,
      "entry": 0.21,
      "exit": 0.23,
      "tightens": true,
      "forest": 1.54,
      "rutDepth": 0.4,
      "valley": -1
    },
    {
      "type": "s_bends",
      "length": 325,
      "amp": 33,
      "cycles": 2,
      "turn": 15,
      "dy": -0.1,
      "width": 8.36,
      "forest": 2.32,
      "rutDepth": 0.46
    },
    {
      "type": "straight",
      "length": 150,
      "turn": 0,
      "dy": -2.7,
      "wander": 0.7,
      "width": 7.99,
      "forest": 1.46,
      "rutDepth": 0.36
    },
    {
      "type": "real_hairpin",
      "length": 167,
      "angle": 157,
      "side": 1,
      "dy": -6.1,
      "width": 7.05,
      "apexPos": 0.57,
      "apexWiden": 1.41,
      "camber": 0.4,
      "forest": 2.34,
      "rutDepth": 0.45,
      "gripVar": 0.99,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 129,
      "turn": -11,
      "dy": -3.9,
      "width": 7.43,
      "wander": 0,
      "forest": 1.85,
      "rutDepth": 0.31
    },
    {
      "type": "real_hairpin",
      "length": 152,
      "angle": 158,
      "side": -1,
      "dy": -5.7,
      "width": 7.86,
      "apexPos": 0.5,
      "apexWiden": 1.38,
      "camber": -1.6,
      "forest": 2.31,
      "rutDepth": 0.33,
      "gripVar": 0.94,
      "valley": -1
    },
    {
      "type": "chicane",
      "length": 166,
      "side": -1,
      "turn": 1,
      "dy": -0.1,
      "width": 7.81,
      "forest": 2.48,
      "rutDepth": 0.37
    },
    {
      "type": "jump",
      "length": 206,
      "turn": 6,
      "dy": 1.8,
      "crest": 6.3,
      "crestPos": 0.43,
      "width": 9.2,
      "forest": 1.87,
      "rutDepth": 0.36,
      "valley": 1
    },
    {
      "type": "compound",
      "length": 367,
      "dy": -2.9,
      "parts": [
        {
          "frac": 0.52,
          "turn": 63,
          "width": 7.87
        },
        {
          "frac": 0.55,
          "turn": -55,
          "width": 8.83,
          "tightens": true,
          "camber": 1.8
        }
      ],
      "forest": 2.23,
      "rutDepth": 0.46
    },
    {
      "type": "crest",
      "length": 222,
      "turn": 42,
      "dy": 4.7,
      "crest": 4.9,
      "crestPos": 0.48,
      "width": 9.0,
      "forest": 1.65,
      "rutDepth": 0.32
    },
    {
      "type": "curve",
      "length": 139,
      "turn": -69,
      "dy": 5.3,
      "width": 8.22,
      "entry": 0.26,
      "exit": 0.18,
      "tightens": true,
      "camber": 1.7,
      "forest": 1.56,
      "rutDepth": 0.38
    },
    {
      "type": "curve",
      "length": 196,
      "turn": 39.1,
      "dy": 1.3,
      "width": 7.65,
      "wander": 0,
      "forest": 2.38,
      "rutDepth": 0.43,
      "gripVar": 0.93
    }
  ]
});
}
