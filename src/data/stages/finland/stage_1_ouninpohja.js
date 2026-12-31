/* ==========================================================
   03_PAISES_Y_TRAMOS/01_finlandia_grava/tramo_1_ouninpohja.js
   PARTE 3 — TRAMO RECONSTRUIDO CON GEOMETRÍA REALISTA DE RALLY
   (Clotoides asimétricas, ancho variable, peraltes, puentes
    a escala real y vados encajados en depresiones naturales)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "fi_ss1",
  "country": "finland",
  "code": "FI // SS1",
  "name": "OUNINPOHJA MARATHON",
  "subtitle": "6.0 km Grava nórdica • Rasantes ciegas naturales, bosques boreales, 2 puentes de madera y 2 vados",
  "defaultWeather": "day",
  "baseHalfWidth": 4.2,
  "fords": [
    {
      "u": 0.215,
      "len": 24,
      "name": "VADO ARROYO OUNINPOHJA"
    },
    {
      "u": 0.748,
      "len": 26,
      "name": "VADO LAGO KAKARISTO"
    }
  ],
  "targetTimes": {
    "gold": 197,
    "silver": 226,
    "bronze": 262
  },
  "seed": 111,
  "segments": [
    {
      "type": "straight",
      "length": 171,
      "turn": 0,
      "dy": -0.3,
      "wander": 1.5,
      "width": 7.82,
      "forest": 2.18,
      "rutDepth": 0.43
    },
    {
      "type": "curve",
      "length": 163,
      "turn": -46,
      "dy": -0.1,
      "width": 9.13,
      "entry": 0.21,
      "exit": 0.26,
      "tightens": true,
      "camber": 2.2,
      "forest": 1.64,
      "rutDepth": 0.4,
      "valley": -1
    },
    {
      "type": "compound",
      "length": 263,
      "dy": 7.4,
      "parts": [
        {
          "frac": 0.49,
          "turn": 60,
          "width": 8.52,
          "tightens": true
        },
        {
          "frac": 0.48,
          "turn": -56,
          "width": 8.85,
          "tightens": true,
          "camber": -2.3
        }
      ],
      "forest": 1.73,
      "rutDepth": 0.46,
      "gripVar": 0.92,
      "valley": 1
    },
    {
      "type": "jump",
      "length": 250,
      "turn": 8,
      "dy": -4.3,
      "crest": 6.3,
      "crestPos": 0.43,
      "width": 7.64,
      "forest": 2.09,
      "rutDepth": 0.35,
      "gripVar": 0.96,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 163,
      "turn": 80,
      "dy": -2.6,
      "width": 8.75,
      "entry": 0.26,
      "exit": 0.18,
      "tightens": true,
      "forest": 2.48,
      "rutDepth": 0.33
    },
    {
      "type": "compound",
      "length": 279,
      "dy": -2.0,
      "parts": [
        {
          "frac": 0.45,
          "turn": -55,
          "width": 8.16
        },
        {
          "frac": 0.49,
          "turn": 51,
          "width": 8.48,
          "tightens": true,
          "camber": 1.6
        }
      ],
      "forest": 1.64,
      "rutDepth": 0.33,
      "gripVar": 0.95
    },
    {
      "type": "curve",
      "length": 145,
      "turn": -64,
      "dy": 3.4,
      "width": 8.67,
      "entry": 0.26,
      "exit": 0.32,
      "forest": 1.47,
      "rutDepth": 0.43
    },
    {
      "type": "jump",
      "length": 203,
      "turn": 3,
      "dy": 1.1,
      "crest": 6.1,
      "crestPos": 0.43,
      "width": 8.04,
      "forest": 2.25,
      "rutDepth": 0.38
    },
    {
      "type": "straight",
      "length": 152,
      "turn": -7,
      "dy": -1.2,
      "wander": 1.0,
      "width": 8.02,
      "forest": 1.8,
      "rutDepth": 0.41
    },
    {
      "type": "bridge",
      "length": 94,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE JÄMSÄ // MADERA",
      "style": "timber_truss",
      "accentColor": 6045222
    },
    {
      "type": "chicane",
      "length": 158,
      "side": 1,
      "turn": 4,
      "dy": 1.4,
      "width": 8.26,
      "forest": 2.15,
      "rutDepth": 0.39
    },
    {
      "type": "s_bends",
      "length": 329,
      "amp": 32,
      "cycles": 2,
      "turn": 17,
      "dy": 1.7,
      "width": 8.43,
      "forest": 1.92,
      "rutDepth": 0.32,
      "gripVar": 0.95
    },
    {
      "type": "compound",
      "length": 374,
      "dy": -7.0,
      "parts": [
        {
          "frac": 0.37,
          "turn": 51,
          "width": 7.91,
          "tightens": true
        },
        {
          "frac": 0.35,
          "turn": -72,
          "width": 8.37
        },
        {
          "frac": 0.36,
          "turn": 64,
          "width": 8.8,
          "camber": 3.5
        }
      ],
      "forest": 2.4,
      "rutDepth": 0.39,
      "gripVar": 0.99
    },
    {
      "type": "straight",
      "length": 129,
      "turn": 0,
      "dy": 0.5,
      "wander": 0.8,
      "width": 8.39,
      "forest": 1.49,
      "rutDepth": 0.41
    },
    {
      "type": "real_hairpin",
      "length": 157,
      "angle": 166,
      "side": -1,
      "dy": -6.4,
      "width": 7.95,
      "apexPos": 0.53,
      "apexWiden": 1.15,
      "camber": -1.3,
      "forest": 1.53,
      "rutDepth": 0.36,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 152,
      "turn": 10,
      "dy": -3.8,
      "width": 8.02,
      "wander": 0,
      "forest": 1.49,
      "rutDepth": 0.31,
      "gripVar": 0.99
    },
    {
      "type": "real_hairpin",
      "length": 173,
      "angle": 145,
      "side": 1,
      "dy": -4.8,
      "width": 8.07,
      "apexPos": 0.49,
      "apexWiden": 1.25,
      "camber": 3.9,
      "forest": 1.7,
      "rutDepth": 0.45
    },
    {
      "type": "curve",
      "length": 131,
      "turn": -73,
      "dy": 4.5,
      "width": 7.48,
      "entry": 0.18,
      "exit": 0.24,
      "tightens": true,
      "camber": -2.9,
      "forest": 1.65,
      "rutDepth": 0.32,
      "gripVar": 0.94
    },
    {
      "type": "crest",
      "length": 215,
      "turn": 21,
      "dy": 0.2,
      "crest": 3.9,
      "crestPos": 0.53,
      "width": 8.93,
      "forest": 1.92,
      "rutDepth": 0.45,
      "gripVar": 0.96,
      "rockCut": 1,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 126,
      "turn": 70,
      "dy": -1.4,
      "width": 8.31,
      "entry": 0.18,
      "exit": 0.27,
      "forest": 1.49,
      "rutDepth": 0.39,
      "rockCut": -1
    },
    {
      "type": "bridge",
      "length": 90,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE KAKARISTO",
      "style": "steel_arch",
      "accentColor": 3363960
    },
    {
      "type": "compound",
      "length": 292,
      "dy": 4.8,
      "parts": [
        {
          "frac": 0.52,
          "turn": -63,
          "width": 8.1,
          "tightens": true,
          "camber": 1.8
        },
        {
          "frac": 0.51,
          "turn": 59,
          "width": 8.49
        }
      ],
      "forest": 1.9,
      "rutDepth": 0.37,
      "gripVar": 0.94
    },
    {
      "type": "curve",
      "length": 141,
      "turn": -76,
      "dy": -5.5,
      "width": 8.82,
      "entry": 0.19,
      "exit": 0.24,
      "tightens": true,
      "camber": -1.5,
      "forest": 1.47,
      "rutDepth": 0.44,
      "valley": -1
    },
    {
      "type": "s_bends",
      "length": 325,
      "amp": 38,
      "cycles": 2,
      "turn": 14,
      "dy": 5.3,
      "width": 8.25,
      "forest": 2.21,
      "rutDepth": 0.4
    },
    {
      "type": "straight",
      "length": 137,
      "turn": 0,
      "dy": -2.4,
      "wander": 0.9,
      "width": 8.44,
      "forest": 1.93,
      "rutDepth": 0.45,
      "gripVar": 0.95
    },
    {
      "type": "real_hairpin",
      "length": 168,
      "angle": 161,
      "side": 1,
      "dy": 6.6,
      "width": 7.34,
      "apexPos": 0.42,
      "apexWiden": 1.34,
      "camber": 2.7,
      "forest": 2.11,
      "rutDepth": 0.3,
      "gripVar": 0.93
    },
    {
      "type": "straight",
      "length": 129,
      "turn": 0,
      "dy": 4.7,
      "width": 7.98,
      "wander": 0.6,
      "forest": 2.02,
      "rutDepth": 0.41,
      "gripVar": 0.99
    },
    {
      "type": "real_hairpin",
      "length": 167,
      "angle": 162,
      "side": -1,
      "dy": 7.4,
      "width": 7.71,
      "apexPos": 0.44,
      "apexWiden": 0.95,
      "camber": 1.4,
      "forest": 2.39,
      "rutDepth": 0.33
    },
    {
      "type": "straight",
      "length": 159,
      "turn": -11,
      "dy": -2.0,
      "wander": 1.0,
      "width": 9.03,
      "forest": 1.45,
      "rutDepth": 0.42
    },
    {
      "type": "jump",
      "length": 221,
      "turn": 4,
      "dy": -1.9,
      "crest": 5.6,
      "crestPos": 0.45,
      "width": 8.24,
      "forest": 2.26,
      "rutDepth": 0.32,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 175,
      "turn": 24.6,
      "dy": -1.3,
      "width": 7.79,
      "wander": 0,
      "forest": 2.47,
      "rutDepth": 0.36,
      "rockCut": -1
    }
  ]
});
}
