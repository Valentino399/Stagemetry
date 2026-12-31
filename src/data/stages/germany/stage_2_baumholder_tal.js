/* ==========================================================
   03_PAISES_Y_TRAMOS/11_alemania_mosela/tramo_2_baumholder_tal.js
   STAGEMETRY v5.18 — ENTORNO REAL CMR 04/2005
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "de_ss2",
  "country": "germany",
  "code": "DE // SS2",
  "name": "BAUMHOLDER TAL",
  "subtitle": "3.8 km Alemania • Asfalto técnico entre campos agrícolas, viñedos del Mosela, bosques cerrados y túnel",
  "defaultWeather": "overcast",
  "surface": "tarmac",
  "biome": "germany_mosel",
  "baseHalfWidth": 3.85,
  "targetTimes": {
    "gold": 169,
    "silver": 194,
    "bronze": 226
  },
  "seed": 1112,
  "segments": [
    {
      "type": "straight",
      "length": 180,
      "turn": 0,
      "dy": -0.8,
      "wander": 1.4,
      "width": 7.99,
      "forest": 1.02,
      "rutDepth": 0.18,
      "gripVar": 0.98
    },
    {
      "type": "curve",
      "length": 119,
      "turn": -46,
      "dy": 4.5,
      "width": 7.18,
      "entry": 0.27,
      "exit": 0.31,
      "opens": true,
      "forest": 1.16,
      "rutDepth": 0.16,
      "rockCut": 1
    },
    {
      "type": "compound",
      "length": 320,
      "dy": -1.3,
      "parts": [
        {
          "frac": 0.53,
          "turn": 75,
          "width": 7.02,
          "camber": 3.5
        },
        {
          "frac": 0.51,
          "turn": -71,
          "width": 6.89,
          "tightens": true
        }
      ],
      "forest": 1.43,
      "rutDepth": 0.17,
      "gripVar": 1.0
    },
    {
      "type": "crest",
      "length": 230,
      "turn": 38,
      "dy": 2.9,
      "crest": 4.0,
      "crestPos": 0.53,
      "width": 7.86,
      "forest": 1.02,
      "rutDepth": 0.14
    },
    {
      "type": "curve",
      "length": 145,
      "turn": 50,
      "dy": 4.3,
      "width": 7.15,
      "entry": 0.22,
      "exit": 0.27,
      "opens": true,
      "forest": 1.52,
      "rutDepth": 0.14,
      "gripVar": 0.95
    },
    {
      "type": "tunnel",
      "length": 175,
      "turn": 0,
      "dy": 1.2,
      "name": "TÚNEL BOSQUE BAUMHOLDER // 175M",
      "style": "stone_portal_amber"
    },
    {
      "type": "crest",
      "length": 260,
      "turn": -28,
      "dy": 1.1,
      "crest": 5.2,
      "crestPos": 0.5,
      "width": 7.74,
      "forest": 0.91,
      "rutDepth": 0.14
    },
    {
      "type": "compound",
      "length": 297,
      "dy": -1.6,
      "parts": [
        {
          "frac": 0.54,
          "turn": -64,
          "width": 7.68
        },
        {
          "frac": 0.46,
          "turn": 61,
          "width": 6.87,
          "tightens": true,
          "camber": -3.0
        }
      ],
      "forest": 1.03,
      "rutDepth": 0.18
    },
    {
      "type": "bridge",
      "length": 90,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE VALLE DEL MOSELA",
      "style": "steel_arch",
      "accentColor": 3101254
    },
    {
      "type": "curve",
      "length": 150,
      "turn": -61,
      "dy": -2.4,
      "width": 7.87,
      "entry": 0.19,
      "exit": 0.31,
      "tightens": true,
      "forest": 1.59,
      "rutDepth": 0.13,
      "gripVar": 0.96
    },
    {
      "type": "s_bends",
      "length": 371,
      "amp": 40,
      "cycles": 3,
      "turn": 19,
      "dy": -4.4,
      "width": 7.68,
      "forest": 0.98,
      "rutDepth": 0.15,
      "rockCut": 1
    },
    {
      "type": "straight",
      "length": 133,
      "turn": 0,
      "dy": 0.4,
      "wander": 1.1,
      "width": 7.14,
      "forest": 1.44,
      "rutDepth": 0.2,
      "gripVar": 0.96
    },
    {
      "type": "real_hairpin",
      "length": 149,
      "angle": 164,
      "side": 1,
      "dy": 6.7,
      "width": 6.96,
      "apexPos": 0.54,
      "apexWiden": 1.41,
      "camber": 2.5,
      "forest": 1.4,
      "rutDepth": 0.15
    },
    {
      "type": "straight",
      "length": 156,
      "turn": 0,
      "dy": 3.2,
      "width": 7.19,
      "wander": 0.7,
      "forest": 0.95,
      "rutDepth": 0.17,
      "gripVar": 0.97
    },
    {
      "type": "real_hairpin",
      "length": 152,
      "angle": 166,
      "side": -1,
      "dy": 4.3,
      "width": 7.78,
      "apexPos": 0.46,
      "apexWiden": 0.97,
      "camber": 1.8,
      "forest": 1.17,
      "rutDepth": 0.13
    },
    {
      "type": "compound",
      "length": 285,
      "dy": 0.2,
      "parts": [
        {
          "frac": 0.49,
          "turn": 74,
          "width": 7.06,
          "camber": -1.1
        },
        {
          "frac": 0.51,
          "turn": -77,
          "width": 7.98,
          "camber": -0.1
        }
      ],
      "forest": 1.23,
      "rutDepth": 0.2,
      "gripVar": 0.99
    },
    {
      "type": "curve",
      "length": 151,
      "turn": 78,
      "dy": 2.2,
      "width": 7.14,
      "entry": 0.2,
      "exit": 0.27,
      "forest": 1.17,
      "rutDepth": 0.2
    },
    {
      "type": "curve",
      "length": 248,
      "turn": -39.1,
      "dy": 0.6,
      "width": 8.06,
      "wander": 0,
      "forest": 1.05,
      "rutDepth": 0.21
    }
  ]
});
}
