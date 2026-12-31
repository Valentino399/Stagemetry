/* ==========================================================
   03_PAISES_Y_TRAMOS/11_alemania_mosela/tramo_3_panzerplatte_kreuzung.js
   STAGEMETRY v5.24 — TRAMO CMR 2005 (BLOQUES A + B + C)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "de_ss3",
  "country": "germany",
  "code": "DE // SS3",
  "name": "HUNSRÜCK KREUZUNG",
  "subtitle": "3.8 km Alemania • Cruces de ruta en T/Y, campos de trigo dorado, torres de alta tensión y muros de piedra",
  "defaultWeather": "overcast",
  "surface": "tarmac",
  "biome": "germany_mosel",
  "baseHalfWidth": 3.85,
  "targetTimes": {
    "gold": 164,
    "silver": 189,
    "bronze": 219
  },
  "seed": 1113,
  "segments": [
    {
      "type": "straight",
      "length": 134,
      "turn": 0,
      "dy": 2.1,
      "wander": 0.9,
      "width": 8.31,
      "forest": 0.88,
      "rutDepth": 0.18
    },
    {
      "type": "crest",
      "length": 234,
      "turn": 40,
      "dy": -4.0,
      "crest": 4.6,
      "crestPos": 0.5,
      "width": 7.31,
      "forest": 1.51,
      "rutDepth": 0.17,
      "valley": -1
    },
    {
      "type": "chicane",
      "length": 152,
      "side": 1,
      "turn": -3,
      "dy": -1.5,
      "width": 6.76,
      "forest": 1.31,
      "rutDepth": 0.17
    },
    {
      "type": "s_bends",
      "length": 356,
      "amp": 43,
      "cycles": 3,
      "turn": -15,
      "dy": 4.1,
      "width": 7.64,
      "forest": 1.35,
      "rutDepth": 0.22,
      "gripVar": 0.96
    },
    {
      "type": "straight",
      "length": 186,
      "turn": 6,
      "dy": -1.5,
      "wander": 1.5,
      "width": 8.32,
      "forest": 1.54,
      "rutDepth": 0.2
    },
    {
      "type": "crest",
      "length": 231,
      "turn": -34,
      "dy": -4.0,
      "crest": 4.6,
      "crestPos": 0.47,
      "width": 8.05,
      "forest": 1.16,
      "rutDepth": 0.18,
      "gripVar": 0.95,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 147,
      "turn": 52,
      "dy": -4.7,
      "width": 6.89,
      "entry": 0.26,
      "exit": 0.26,
      "forest": 1.55,
      "rutDepth": 0.2,
      "gripVar": 0.94
    },
    {
      "type": "curve",
      "length": 139,
      "turn": -68,
      "dy": -2.7,
      "width": 6.9,
      "entry": 0.26,
      "exit": 0.29,
      "tightens": true,
      "forest": 0.96,
      "rutDepth": 0.15
    },
    {
      "type": "bridge",
      "length": 92,
      "turn": 0,
      "dy": 0.0,
      "style": "steel_arch",
      "accentColor": 3101254,
      "name": "PUENTE DE ACERO NAHE"
    },
    {
      "type": "curve",
      "length": 115,
      "turn": 68,
      "dy": 6.3,
      "width": 8.04,
      "entry": 0.2,
      "exit": 0.22,
      "forest": 1.4,
      "rutDepth": 0.22
    },
    {
      "type": "crest",
      "length": 206,
      "turn": -29,
      "dy": -2.1,
      "crest": 4.5,
      "crestPos": 0.56,
      "width": 6.97,
      "forest": 0.89,
      "rutDepth": 0.19,
      "gripVar": 0.95
    },
    {
      "type": "compound",
      "length": 296,
      "dy": 4.5,
      "parts": [
        {
          "frac": 0.52,
          "turn": -63,
          "width": 6.89,
          "opens": true,
          "camber": -1.9
        },
        {
          "frac": 0.47,
          "turn": 53,
          "width": 7.52
        }
      ],
      "forest": 1.0,
      "rutDepth": 0.2,
      "gripVar": 0.94
    },
    {
      "type": "straight",
      "length": 139,
      "turn": 0,
      "dy": -1.2,
      "wander": 1.2,
      "width": 8.21,
      "forest": 1.1,
      "rutDepth": 0.12
    },
    {
      "type": "real_hairpin",
      "length": 149,
      "angle": 171,
      "side": 1,
      "dy": 6.8,
      "width": 6.99,
      "apexPos": 0.51,
      "apexWiden": 1.2,
      "camber": 1.9,
      "forest": 1.22,
      "rutDepth": 0.13,
      "gripVar": 0.99
    },
    {
      "type": "curve",
      "length": 119,
      "turn": -15,
      "dy": 4.3,
      "width": 7.81,
      "wander": 0,
      "forest": 1.41,
      "rutDepth": 0.15,
      "valley": -1
    },
    {
      "type": "real_hairpin",
      "length": 163,
      "angle": 176,
      "side": -1,
      "dy": 4.0,
      "width": 6.8,
      "apexPos": 0.44,
      "apexWiden": 1.27,
      "camber": -2.7,
      "forest": 0.91,
      "rutDepth": 0.17,
      "rockCut": 1
    },
    {
      "type": "s_bends",
      "length": 274,
      "amp": 40,
      "cycles": 2,
      "turn": 19,
      "dy": -1.0,
      "width": 7.75,
      "forest": 1.32,
      "rutDepth": 0.2,
      "gripVar": 0.98
    },
    {
      "type": "chicane",
      "length": 179,
      "side": -1,
      "turn": 8,
      "dy": 2.3,
      "width": 7.74,
      "forest": 1.52,
      "rutDepth": 0.15,
      "gripVar": 0.96,
      "rockCut": -1
    },
    {
      "type": "curve",
      "length": 120,
      "turn": -60,
      "dy": -6.3,
      "width": 7.56,
      "entry": 0.22,
      "exit": 0.25,
      "tightens": true,
      "camber": -1.9,
      "forest": 1.48,
      "rutDepth": 0.15
    },
    {
      "type": "curve",
      "length": 170,
      "turn": 39.1,
      "dy": -0.8,
      "width": 7.5,
      "wander": 0,
      "forest": 1.5,
      "rutDepth": 0.2
    }
  ]
});
}
