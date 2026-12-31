/* ==========================================================
   03_PAISES_Y_TRAMOS/11_alemania_mosela/tramo_4_mosel_kreisverkehr.js
   STAGEMETRY v5.34 — TRAMO CMR 2005 CON 2 ROTONDAS RURALES EUROPEAS
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "de_ss4",
  "country": "germany",
  "code": "DE // SS4",
  "name": "MOSEL KREISVERKEHR",
  "subtitle": "3.6 km Alemania • 2 rotondas rurales de 4 salidas (pueblo, campos de trigo y rutas vecinales)",
  "defaultWeather": "day",
  "surface": "tarmac",
  "biome": "germany_mosel",
  "baseHalfWidth": 4.2,
  "targetTimes": {
    "gold": 165,
    "silver": 190,
    "bronze": 220
  },
  "seed": 1114,
  "segments": [
    {
      "type": "straight",
      "length": 160,
      "turn": 0,
      "dy": 0.3,
      "wander": 0.9,
      "width": 7.55,
      "forest": 1.04,
      "rutDepth": 0.21,
      "gripVar": 0.95
    },
    {
      "type": "crest",
      "length": 224,
      "turn": -37,
      "dy": -3.9,
      "crest": 5.4,
      "crestPos": 0.49,
      "width": 7.19,
      "forest": 0.93,
      "rutDepth": 0.16,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 150,
      "turn": 72,
      "dy": 2.5,
      "width": 7.09,
      "entry": 0.3,
      "exit": 0.26,
      "tightens": true,
      "camber": 1.1,
      "forest": 0.87,
      "rutDepth": 0.2,
      "rockCut": -1
    },
    {
      "type": "curve",
      "length": 160,
      "turn": -29.8,
      "dy": 1.0,
      "width": 7.73,
      "wander": 0,
      "forest": 1.14,
      "rutDepth": 0.17,
      "valley": 1
    },
    {
      "type": "roundabout",
      "length": 180,
      "radius": 23,
      "width": 10.4,
      "approachLen": 38,
      "exitLen": 42,
      "exit": "right",
      "theme": "european_fields",
      "name": "KREISVERKEHR DORF // PUEBLO Y CAMPOS"
    },
    {
      "type": "straight",
      "length": 160,
      "turn": 0,
      "dy": -0.8,
      "wander": 0.9,
      "width": 7.96,
      "forest": 1.53,
      "rutDepth": 0.13,
      "gripVar": 0.96
    },
    {
      "type": "compound",
      "length": 277,
      "dy": 0.1,
      "parts": [
        {
          "frac": 0.52,
          "turn": -46,
          "width": 7.08,
          "camber": 1.4
        },
        {
          "frac": 0.52,
          "turn": 73,
          "width": 7.42,
          "tightens": true
        }
      ],
      "forest": 1.35,
      "rutDepth": 0.19
    },
    {
      "type": "curve",
      "length": 149,
      "turn": -73,
      "dy": -3.7,
      "width": 7.47,
      "entry": 0.21,
      "exit": 0.21,
      "opens": true,
      "forest": 0.87,
      "rutDepth": 0.18,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "straight",
      "length": 122,
      "turn": 0,
      "dy": 1.5,
      "wander": 0.8,
      "width": 7.61,
      "forest": 1.0,
      "rutDepth": 0.12
    },
    {
      "type": "real_hairpin",
      "length": 169,
      "angle": 167,
      "side": 1,
      "dy": 5.7,
      "width": 7.1,
      "apexPos": 0.5,
      "apexWiden": 1.11,
      "camber": -1.4,
      "forest": 1.27,
      "rutDepth": 0.2
    },
    {
      "type": "straight",
      "length": 154,
      "turn": 0,
      "dy": 3.3,
      "width": 7.83,
      "wander": 0.9,
      "forest": 1.01,
      "rutDepth": 0.12
    },
    {
      "type": "real_hairpin",
      "length": 149,
      "angle": 145,
      "side": -1,
      "dy": 6.2,
      "width": 6.94,
      "apexPos": 0.53,
      "apexWiden": 1.27,
      "camber": 3.1,
      "forest": 1.1,
      "rutDepth": 0.15,
      "gripVar": 1.0
    },
    {
      "type": "curve",
      "length": 122,
      "turn": 69,
      "dy": -1.8,
      "width": 8.01,
      "entry": 0.22,
      "exit": 0.29,
      "tightens": true,
      "forest": 1.3,
      "rutDepth": 0.13
    },
    {
      "type": "curve",
      "length": 154,
      "turn": -38.2,
      "dy": -1.4,
      "width": 7.66,
      "wander": 0,
      "forest": 0.95,
      "rutDepth": 0.14,
      "gripVar": 0.99,
      "valley": 1
    },
    {
      "type": "roundabout",
      "length": 195,
      "radius": 22,
      "width": 10.4,
      "approachLen": 38,
      "exitLen": 42,
      "exit": "left",
      "theme": "european_fields",
      "name": "KREISVERKEHR WEINBERGE // 3ª SALIDA"
    },
    {
      "type": "straight",
      "length": 159,
      "turn": 0,
      "dy": -0.9,
      "wander": 1.0,
      "width": 7.35,
      "forest": 0.96,
      "rutDepth": 0.15
    },
    {
      "type": "compound",
      "length": 327,
      "dy": -3.2,
      "parts": [
        {
          "frac": 0.5,
          "turn": -46,
          "width": 7.71,
          "tightens": true
        },
        {
          "frac": 0.48,
          "turn": 66,
          "width": 7.59,
          "opens": true
        }
      ],
      "forest": 1.41,
      "rutDepth": 0.12,
      "gripVar": 0.98
    },
    {
      "type": "s_bends",
      "length": 293,
      "amp": 39,
      "cycles": 2,
      "turn": 22,
      "dy": 2.0,
      "width": 7.63,
      "forest": 1.02,
      "rutDepth": 0.18,
      "gripVar": 0.97
    },
    {
      "type": "curve",
      "length": 188,
      "turn": -35.7,
      "dy": -0.1,
      "width": 7.63,
      "wander": 0,
      "forest": 0.91,
      "rutDepth": 0.19,
      "valley": -1
    }
  ]
});
}
