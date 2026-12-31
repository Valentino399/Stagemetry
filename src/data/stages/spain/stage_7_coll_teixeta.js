/* ==========================================================
   03_PAISES_Y_TRAMOS/03_espana_asfalto/tramo_7_coll_teixeta.js
   STAGEMETRY v5.24 — TRAMO CMR 2005 (BLOQUES A + B + C)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "es_ss7",
  "country": "spain",
  "code": "ES // SS7",
  "name": "COLL DE LA TEIXETA",
  "subtitle": "3.6 km España • Cornisa con precipicio real al lago, muros altos de piedra con musgo, desvío y túnel de roca",
  "defaultWeather": "sunset",
  "surface": "tarmac",
  "biome": "pyrenees_forest",
  "baseHalfWidth": 3.85,
  "waterLevelOffset": 14.0,
  "targetTimes": {
    "gold": 175,
    "silver": 201,
    "bronze": 233
  },
  "seed": 317,
  "segments": [
    {
      "type": "straight",
      "length": 181,
      "turn": 0,
      "dy": 0.6,
      "wander": 1.1,
      "width": 7.9,
      "forest": 0.8,
      "rutDepth": 0.19,
      "rockCut": -1
    },
    {
      "type": "jump",
      "length": 258,
      "turn": -2,
      "dy": -0.6,
      "crest": 5.2,
      "crestPos": 0.5,
      "width": 8.01,
      "forest": 0.91,
      "rutDepth": 0.18,
      "rockCut": 1
    },
    {
      "type": "compound",
      "length": 442,
      "dy": 4.6,
      "parts": [
        {
          "frac": 0.33,
          "turn": 48,
          "width": 7.12,
          "tightens": true
        },
        {
          "frac": 0.31,
          "turn": -61,
          "width": 7.99,
          "camber": 0.6
        },
        {
          "frac": 0.34,
          "turn": 57,
          "width": 7.66,
          "tightens": true
        }
      ],
      "forest": 0.67,
      "rutDepth": 0.2,
      "gripVar": 0.95,
      "rockCut": -1
    },
    {
      "type": "jump",
      "length": 243,
      "turn": -8,
      "dy": 2.0,
      "crest": 6.3,
      "crestPos": 0.43,
      "width": 7.84,
      "forest": 1.01,
      "rutDepth": 0.18,
      "gripVar": 0.94,
      "rockCut": 1
    },
    {
      "type": "tunnel",
      "length": 175,
      "turn": 0,
      "dy": 1.4,
      "style": "raw_rock",
      "rockTone": "warm",
      "name": "TÚNEL ROCA TEIXETA // 175M"
    },
    {
      "type": "curve",
      "length": 122,
      "turn": -80,
      "dy": 3.1,
      "width": 7.83,
      "entry": 0.22,
      "exit": 0.2,
      "opens": true,
      "forest": 0.93,
      "rutDepth": 0.17,
      "gripVar": 0.97
    },
    {
      "type": "compound",
      "length": 269,
      "dy": 1.0,
      "parts": [
        {
          "frac": 0.52,
          "turn": 59,
          "width": 7.77,
          "tightens": true,
          "camber": 2.6
        },
        {
          "frac": 0.49,
          "turn": -55,
          "width": 7.57,
          "camber": 2.7
        }
      ],
      "forest": 0.7,
      "rutDepth": 0.18,
      "gripVar": 0.95,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 128,
      "turn": 88,
      "dy": -2.2,
      "width": 8.2,
      "entry": 0.18,
      "exit": 0.23,
      "camber": -3.3,
      "forest": 0.68,
      "rutDepth": 0.23,
      "gripVar": 0.96
    },
    {
      "type": "bridge",
      "length": 94,
      "turn": 0,
      "dy": 0.0,
      "style": "stone_arch",
      "accentColor": 9865328,
      "name": "PUENTE DE PIEDRA TEIXETA"
    },
    {
      "type": "chicane",
      "length": 151,
      "side": 1,
      "turn": -3,
      "dy": 0.5,
      "width": 7.51,
      "forest": 1.1,
      "rutDepth": 0.15
    },
    {
      "type": "curve",
      "length": 138,
      "turn": -79,
      "dy": -0.6,
      "width": 7.96,
      "entry": 0.22,
      "exit": 0.27,
      "forest": 0.92,
      "rutDepth": 0.17,
      "gripVar": 0.95
    },
    {
      "type": "chicane",
      "length": 184,
      "side": 1,
      "turn": 7,
      "dy": 1.9,
      "width": 6.94,
      "forest": 0.8,
      "rutDepth": 0.19
    },
    {
      "type": "straight",
      "length": 142,
      "turn": 0,
      "dy": -3.4,
      "wander": 0.8,
      "width": 7.86,
      "forest": 0.67,
      "rutDepth": 0.21,
      "gripVar": 0.99,
      "valley": -1
    },
    {
      "type": "real_hairpin",
      "length": 154,
      "angle": 162,
      "side": 1,
      "dy": 8.5,
      "width": 6.79,
      "apexPos": 0.55,
      "apexWiden": 1.45,
      "camber": -3.6,
      "forest": 0.7,
      "rutDepth": 0.19,
      "gripVar": 1.0
    },
    {
      "type": "curve",
      "length": 155,
      "turn": -12,
      "dy": 6.6,
      "width": 8.12,
      "wander": 0,
      "forest": 0.52,
      "rutDepth": 0.23
    },
    {
      "type": "real_hairpin",
      "length": 169,
      "angle": 161,
      "side": -1,
      "dy": 8.8,
      "width": 7.08,
      "apexPos": 0.43,
      "apexWiden": 1.45,
      "camber": -1.6,
      "forest": 0.55,
      "rutDepth": 0.16,
      "gripVar": 0.94
    },
    {
      "type": "curve",
      "length": 150,
      "turn": 83,
      "dy": 5.6,
      "width": 7.82,
      "entry": 0.19,
      "exit": 0.26,
      "forest": 1.04,
      "rutDepth": 0.15,
      "rockCut": -1
    },
    {
      "type": "curve",
      "length": 225,
      "turn": -36.5,
      "dy": -0.7,
      "width": 8.06,
      "wander": 0,
      "forest": 1.06,
      "rutDepth": 0.24,
      "gripVar": 0.99,
      "valley": 1
    }
  ]
});
}
