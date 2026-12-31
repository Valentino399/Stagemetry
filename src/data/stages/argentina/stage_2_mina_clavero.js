/* ==========================================================
   03_PAISES_Y_TRAMOS/05_argentina_sierras/tramo_2_mina_clavero.js
   PARTE 3 — TRAMO RECONSTRUIDO CON GEOMETRÍA REALISTA DE RALLY
   (Clotoides asimétricas, ancho variable, peraltes, puentes
    a escala real y vados encajados en depresiones naturales)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "ar_ss2",
  "country": "argentina",
  "code": "AR // SS2",
  "name": "MINA CLAVERO - GIULIO CESARE",
  "subtitle": "5.2 km Grava Altas Cumbres al atardecer • Ascenso serrano, 2 puentes históricos y 2 vados",
  "defaultWeather": "sunset",
  "baseHalfWidth": 3.55,
  "fords": [
    {
      "u": 0.258,
      "len": 24,
      "name": "VADO GIULIO CESARE"
    },
    {
      "u": 0.78,
      "len": 26,
      "name": "VADO MINA CLAVERO"
    }
  ],
  "targetTimes": {
    "gold": 200,
    "silver": 230,
    "bronze": 267
  },
  "seed": 512,
  "segments": [
    {
      "type": "straight",
      "length": 147,
      "turn": 0,
      "dy": 1.7,
      "wander": 0.8,
      "width": 7.23,
      "forest": 0.53,
      "rutDepth": 0.55,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 158,
      "turn": -46,
      "dy": 6.0,
      "width": 6.75,
      "entry": 0.22,
      "exit": 0.3,
      "tightens": true,
      "forest": 0.89,
      "rutDepth": 0.49,
      "gripVar": 0.96,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 124,
      "turn": 73,
      "dy": -5.0,
      "width": 7.7,
      "entry": 0.28,
      "exit": 0.24,
      "tightens": true,
      "camber": -1.9,
      "forest": 0.36,
      "rutDepth": 0.41,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "chicane",
      "length": 170,
      "side": 1,
      "turn": -2,
      "dy": -0.5,
      "width": 7.04,
      "forest": 0.7,
      "rutDepth": 0.51,
      "rockCut": 1
    },
    {
      "type": "straight",
      "length": 146,
      "turn": 0,
      "dy": -3.3,
      "wander": 0.6,
      "width": 6.69,
      "forest": 0.76,
      "rutDepth": 0.47,
      "gripVar": 0.96,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "real_hairpin",
      "length": 164,
      "angle": 173,
      "side": -1,
      "dy": 7.3,
      "width": 6.22,
      "apexPos": 0.44,
      "apexWiden": 0.9,
      "camber": 1.2,
      "forest": 0.77,
      "rutDepth": 0.42,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "straight",
      "length": 142,
      "turn": 0,
      "dy": 8.6,
      "width": 7.24,
      "wander": 0.6,
      "forest": 0.63,
      "rutDepth": 0.42,
      "gripVar": 0.94,
      "rockCut": 1
    },
    {
      "type": "real_hairpin",
      "length": 164,
      "angle": 177,
      "side": 1,
      "dy": 9.7,
      "width": 7.34,
      "apexPos": 0.49,
      "apexWiden": 0.93,
      "camber": -0.7,
      "forest": 0.62,
      "rutDepth": 0.46,
      "rockCut": -1
    },
    {
      "type": "compound",
      "length": 419,
      "dy": -5.2,
      "parts": [
        {
          "frac": 0.28,
          "turn": -64,
          "width": 7.25
        },
        {
          "frac": 0.29,
          "turn": 57,
          "width": 6.4,
          "camber": 2.1
        },
        {
          "frac": 0.33,
          "turn": -64,
          "width": 6.65
        }
      ],
      "forest": 0.6,
      "rutDepth": 0.51,
      "gripVar": 0.89,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 126,
      "turn": 77,
      "dy": 8.7,
      "width": 6.35,
      "entry": 0.3,
      "exit": 0.29,
      "tightens": true,
      "camber": 1.8,
      "forest": 0.88,
      "rutDepth": 0.48,
      "valley": 1
    },
    {
      "type": "bridge",
      "length": 94,
      "turn": 0,
      "dy": 0.0,
      "style": "stone_arch",
      "name": "PUENTE DE PIEDRA ALTAS CUMBRES",
      "accentColor": 8550763
    },
    {
      "type": "curve",
      "length": 115,
      "turn": -81,
      "dy": 2.9,
      "width": 7.15,
      "entry": 0.17,
      "exit": 0.2,
      "tightens": true,
      "camber": 2.1,
      "forest": 0.65,
      "rutDepth": 0.44
    },
    {
      "type": "curve",
      "length": 154,
      "turn": 87,
      "dy": 0.8,
      "width": 7.7,
      "entry": 0.19,
      "exit": 0.26,
      "tightens": true,
      "camber": -2.8,
      "forest": 0.65,
      "rutDepth": 0.45,
      "rockCut": -1
    },
    {
      "type": "curve",
      "length": 134,
      "turn": -72,
      "dy": 1.7,
      "width": 6.94,
      "entry": 0.29,
      "exit": 0.28,
      "forest": 0.35,
      "rutDepth": 0.39,
      "gripVar": 0.91,
      "rockCut": 1
    },
    {
      "type": "straight",
      "length": 121,
      "turn": 0,
      "dy": -4.3,
      "wander": 1.0,
      "width": 7.33,
      "forest": 0.76,
      "rutDepth": 0.52,
      "gripVar": 0.97,
      "rockCut": -1
    },
    {
      "type": "hairpin",
      "length": 174,
      "angle": 153,
      "side": 1,
      "dy": -5.9,
      "width": 6.77,
      "apexPos": 0.53,
      "apexWiden": 1.36,
      "camber": -3.4,
      "forest": 0.34,
      "rutDepth": 0.38,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 153,
      "turn": -14,
      "dy": -8.6,
      "width": 6.25,
      "wander": 0,
      "forest": 0.54,
      "rutDepth": 0.38
    },
    {
      "type": "real_hairpin",
      "length": 159,
      "angle": 158,
      "side": -1,
      "dy": -10.3,
      "width": 7.05,
      "apexPos": 0.52,
      "apexWiden": 1.14,
      "camber": 1.8,
      "forest": 0.32,
      "rutDepth": 0.5,
      "gripVar": 0.91,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 115,
      "turn": 87,
      "dy": 5.9,
      "width": 7.01,
      "entry": 0.27,
      "exit": 0.29,
      "tightens": true,
      "camber": -2.5,
      "forest": 0.32,
      "rutDepth": 0.52
    },
    {
      "type": "compound",
      "length": 266,
      "dy": -5.9,
      "parts": [
        {
          "frac": 0.5,
          "turn": -67,
          "width": 6.59
        },
        {
          "frac": 0.46,
          "turn": 67,
          "width": 6.84,
          "camber": -1.6
        }
      ],
      "forest": 0.34,
      "rutDepth": 0.46,
      "gripVar": 0.96,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "bridge",
      "length": 88,
      "turn": 0,
      "dy": 0.0,
      "style": "cable_stayed",
      "name": "PUENTE COLGANTE GIULIO CESARE",
      "accentColor": 7042176
    },
    {
      "type": "jump",
      "length": 238,
      "turn": -9,
      "dy": -2.1,
      "crest": 4.8,
      "crestPos": 0.44,
      "width": 7.14,
      "forest": 0.38,
      "rutDepth": 0.39,
      "gripVar": 0.96,
      "rockCut": -1,
      "valley": -1
    },
    {
      "type": "s_bends",
      "length": 304,
      "amp": 39,
      "cycles": 2,
      "turn": -18,
      "dy": 3.9,
      "width": 7.38,
      "forest": 0.82,
      "rutDepth": 0.39,
      "valley": -1
    },
    {
      "type": "straight",
      "length": 142,
      "turn": 0,
      "dy": -2.8,
      "wander": 1.0,
      "width": 7.42,
      "forest": 0.62,
      "rutDepth": 0.4,
      "gripVar": 0.92,
      "rockCut": 1,
      "valley": 1
    },
    {
      "type": "real_hairpin",
      "length": 161,
      "angle": 167,
      "side": -1,
      "dy": 6.5,
      "width": 6.25,
      "apexPos": 0.53,
      "apexWiden": 1.25,
      "camber": 2.4,
      "forest": 0.46,
      "rutDepth": 0.52,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 161,
      "turn": 13,
      "dy": 3.4,
      "width": 7.59,
      "wander": 0,
      "forest": 0.53,
      "rutDepth": 0.38,
      "gripVar": 0.96
    },
    {
      "type": "real_hairpin",
      "length": 158,
      "angle": 171,
      "side": 1,
      "dy": 6.3,
      "width": 6.74,
      "apexPos": 0.45,
      "apexWiden": 1.45,
      "camber": 1.4,
      "forest": 0.82,
      "rutDepth": 0.42,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 134,
      "turn": -73,
      "dy": 9.6,
      "width": 6.5,
      "entry": 0.17,
      "exit": 0.22,
      "forest": 0.85,
      "rutDepth": 0.5,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 139,
      "turn": 88,
      "dy": -4.5,
      "width": 7.26,
      "entry": 0.17,
      "exit": 0.22,
      "tightens": true,
      "forest": 0.79,
      "rutDepth": 0.49,
      "gripVar": 0.9,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 220,
      "turn": -35.7,
      "dy": -0.4,
      "width": 7.43,
      "wander": 0,
      "forest": 0.7,
      "rutDepth": 0.45
    }
  ]
});
}
