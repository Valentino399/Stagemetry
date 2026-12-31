/* ==========================================================
   03_PAISES_Y_TRAMOS/02_suecia_nieve/tramo_1_varmland.js
   PARTE 4 — SUECIA RECONSTRUIDO (Nieve variable, bancos
   irregulares destructibles, placas de hielo y bosques densos)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "se_ss1",
  "country": "sweden",
  "code": "SE // SS1",
  "name": "VÄRMLAND SNOWWAY PRO",
  "subtitle": "4.8 km Nieve & Hielo en bosque boreal • Bancos destructibles, 2 puentes helados y Gran Rasante",
  "defaultWeather": "snowfall",
  "baseHalfWidth": 3.9,
  "fords": [
    {
      "u": 0.301,
      "len": 20,
      "name": "ARROYO DESHIELO VÄRMLAND"
    }
  ],
  "icePatches": [
    {
      "u": 0.196,
      "len": 54
    },
    {
      "u": 0.463,
      "len": 58
    },
    {
      "u": 0.748,
      "len": 52
    }
  ],
  "targetTimes": {
    "gold": 187,
    "silver": 217,
    "bronze": 251
  },
  "seed": 311,
  "segments": [
    {
      "type": "straight",
      "length": 162,
      "turn": 0,
      "dy": -0.8,
      "wander": 0.8,
      "width": 8.59,
      "forest": 1.77,
      "rutDepth": 0.42
    },
    {
      "type": "curve",
      "length": 146,
      "turn": -46,
      "dy": 5.3,
      "width": 8.37,
      "entry": 0.23,
      "exit": 0.22,
      "tightens": true,
      "forest": 1.88,
      "rutDepth": 0.43
    },
    {
      "type": "jump",
      "length": 261,
      "turn": 11,
      "dy": -1.1,
      "crest": 6.7,
      "crestPos": 0.45,
      "width": 8.7,
      "forest": 2.1,
      "rutDepth": 0.41
    },
    {
      "type": "curve",
      "length": 140,
      "turn": 81,
      "dy": 2.7,
      "width": 8.3,
      "entry": 0.23,
      "exit": 0.24,
      "camber": -0.9,
      "forest": 1.73,
      "rutDepth": 0.44
    },
    {
      "type": "curve",
      "length": 157,
      "turn": -71,
      "dy": -1.5,
      "width": 7.18,
      "entry": 0.19,
      "exit": 0.26,
      "camber": -2.8,
      "forest": 2.31,
      "rutDepth": 0.35
    },
    {
      "type": "crest",
      "length": 200,
      "turn": 32,
      "dy": 0.8,
      "crest": 5.2,
      "crestPos": 0.46,
      "width": 8.58,
      "forest": 2.03,
      "rutDepth": 0.42
    },
    {
      "type": "bridge",
      "length": 92,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE KLARÄLVEN // HIELO",
      "style": "steel_arch",
      "accentColor": 9381928
    },
    {
      "type": "straight",
      "length": 192,
      "turn": 0,
      "dy": 1.9,
      "wander": 1.2,
      "width": 8.33,
      "forest": 1.49,
      "rutDepth": 0.34,
      "gripVar": 0.91
    },
    {
      "type": "compound",
      "length": 351,
      "dy": -2.3,
      "parts": [
        {
          "frac": 0.52,
          "turn": -53,
          "width": 8.46,
          "opens": true
        },
        {
          "frac": 0.46,
          "turn": 67,
          "width": 7.84,
          "tightens": true
        }
      ],
      "forest": 1.88,
      "rutDepth": 0.37,
      "gripVar": 0.93
    },
    {
      "type": "tunnel",
      "length": 185,
      "turn": 0,
      "dy": 1.0,
      "name": "GALERÍA ANTI-ALUDES VÄRMLAND // 185M",
      "style": "avalanche_gallery",
      "openSide": -1
    },
    {
      "type": "crest",
      "length": 218,
      "turn": 19,
      "dy": 2.7,
      "crest": 4.4,
      "crestPos": 0.55,
      "width": 7.52,
      "forest": 1.75,
      "rutDepth": 0.46
    },
    {
      "type": "s_bends",
      "length": 328,
      "amp": 38,
      "cycles": 2,
      "turn": -16,
      "dy": 2.1,
      "width": 8.59,
      "forest": 1.7,
      "rutDepth": 0.42,
      "rockCut": -1
    },
    {
      "type": "straight",
      "length": 142,
      "turn": 0,
      "dy": -1.3,
      "wander": 0.9,
      "width": 8.05,
      "forest": 1.63,
      "rutDepth": 0.35
    },
    {
      "type": "real_hairpin",
      "length": 159,
      "angle": 153,
      "side": -1,
      "dy": -4.9,
      "width": 7.5,
      "apexPos": 0.58,
      "apexWiden": 1.05,
      "camber": 3.8,
      "forest": 1.48,
      "rutDepth": 0.42,
      "gripVar": 0.9
    },
    {
      "type": "straight",
      "length": 150,
      "turn": 0,
      "dy": -3.7,
      "width": 7.46,
      "wander": 0.6,
      "forest": 1.78,
      "rutDepth": 0.45
    },
    {
      "type": "real_hairpin",
      "length": 160,
      "angle": 157,
      "side": 1,
      "dy": -5.6,
      "width": 6.85,
      "apexPos": 0.43,
      "apexWiden": 0.96,
      "camber": -1.7,
      "forest": 1.77,
      "rutDepth": 0.41
    },
    {
      "type": "compound",
      "length": 384,
      "dy": 1.4,
      "parts": [
        {
          "frac": 0.33,
          "turn": -74,
          "width": 7.88,
          "tightens": true
        },
        {
          "frac": 0.32,
          "turn": 54,
          "width": 7.52
        },
        {
          "frac": 0.29,
          "turn": -50,
          "width": 7.1,
          "tightens": true
        }
      ],
      "forest": 1.99,
      "rutDepth": 0.49,
      "gripVar": 0.92
    },
    {
      "type": "straight",
      "length": 220,
      "turn": 3,
      "dy": 1.3,
      "wander": 1.7,
      "width": 8.55,
      "forest": 2.05,
      "rutDepth": 0.36
    },
    {
      "type": "curve",
      "length": 124,
      "turn": 70,
      "dy": 3.0,
      "width": 7.69,
      "entry": 0.19,
      "exit": 0.19,
      "tightens": true,
      "forest": 1.88,
      "rutDepth": 0.35,
      "gripVar": 0.91,
      "rockCut": -1
    },
    {
      "type": "bridge",
      "length": 88,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE GRAN RASANTE",
      "style": "covered_timber",
      "accentColor": 4994856
    },
    {
      "type": "s_bends",
      "length": 334,
      "amp": 34,
      "cycles": 2,
      "turn": -16,
      "dy": 0.2,
      "width": 7.53,
      "forest": 1.64,
      "rutDepth": 0.5,
      "gripVar": 0.91
    },
    {
      "type": "jump",
      "length": 221,
      "turn": -2,
      "dy": -1.7,
      "crest": 5.9,
      "crestPos": 0.46,
      "width": 8.79,
      "forest": 2.39,
      "rutDepth": 0.36,
      "valley": 1
    },
    {
      "type": "straight",
      "length": 234,
      "turn": -11.0,
      "dy": -0.6,
      "width": 8.57,
      "wander": 0.6,
      "forest": 1.76,
      "rutDepth": 0.43,
      "gripVar": 0.95
    }
  ]
});
}
