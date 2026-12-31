/* ==========================================================
   03_PAISES_Y_TRAMOS/03_espana_asfalto/tramo_5_valle_d_aran.js
   STAGEMETRY v5.17 — TRAMO DE BOSQUE CMR 04 REALISTA
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "es_ss5",
  "country": "spain",
  "code": "ES // SS5",
  "name": "VALLE D'ARAN",
  "subtitle": "4.0 km España • Bosque pirenaico cerrado de pinos negros, asfalto abrasivo/desgastado, túnel y horquillas • Viñedos rurales, muros de piedra y campos abiertos",
  "defaultWeather": "day",
  "surface": "tarmac",
  "deepForest": true,
  "biome": "pyrenees_forest",
  "baseHalfWidth": 3.85,
  "targetTimes": {
    "gold": 175,
    "silver": 201,
    "bronze": 233
  },
  "seed": 315,
  "segments": [
    {
      "type": "straight",
      "length": 146,
      "turn": 0,
      "dy": -0.9,
      "wander": 1.1,
      "width": 7.29,
      "forest": 2.73,
      "rutDepth": 0.16,
      "gripVar": 0.96
    },
    {
      "type": "chicane",
      "length": 176,
      "side": -1,
      "turn": 2,
      "dy": -0.5,
      "width": 7.56,
      "forest": 2.65,
      "rutDepth": 0.18,
      "gripVar": 0.99
    },
    {
      "type": "curve",
      "length": 130,
      "turn": -48,
      "dy": 8.1,
      "width": 7.55,
      "entry": 0.21,
      "exit": 0.21,
      "camber": -0.3,
      "forest": 2.78,
      "rutDepth": 0.17
    },
    {
      "type": "compound",
      "length": 371,
      "dy": 6.7,
      "parts": [
        {
          "frac": 0.33,
          "turn": 59,
          "width": 6.86,
          "tightens": true,
          "camber": -3.0
        },
        {
          "frac": 0.34,
          "turn": -59,
          "width": 8.1,
          "tightens": true,
          "camber": -3.5
        },
        {
          "frac": 0.37,
          "turn": 58,
          "width": 8.29,
          "tightens": true
        }
      ],
      "forest": 2.36,
      "rutDepth": 0.22,
      "gripVar": 0.94,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 138,
      "turn": -58,
      "dy": 3.3,
      "width": 8.15,
      "entry": 0.22,
      "exit": 0.2,
      "tightens": true,
      "forest": 2.69,
      "rutDepth": 0.23,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 120,
      "turn": 69,
      "dy": 0.9,
      "width": 7.55,
      "entry": 0.23,
      "exit": 0.24,
      "forest": 2.38,
      "rutDepth": 0.17,
      "gripVar": 0.99
    },
    {
      "type": "curve",
      "length": 122,
      "turn": -69,
      "dy": -2.3,
      "width": 8.05,
      "entry": 0.18,
      "exit": 0.27,
      "opens": true,
      "forest": 2.7,
      "rutDepth": 0.2,
      "gripVar": 0.95,
      "rockCut": 1
    },
    {
      "type": "tunnel",
      "length": 190,
      "turn": 0,
      "dy": 2.0,
      "name": "TÚNEL PIRENAICO VIELHA // 190M",
      "style": "stone_portal_amber"
    },
    {
      "type": "straight",
      "length": 208,
      "turn": 1,
      "dy": -4.2,
      "wander": 1.6,
      "width": 8.17,
      "forest": 2.8,
      "rutDepth": 0.22,
      "gripVar": 0.95
    },
    {
      "type": "curve",
      "length": 157,
      "turn": 91,
      "dy": 3.3,
      "width": 7.75,
      "entry": 0.23,
      "exit": 0.32,
      "camber": 3.1,
      "forest": 2.26,
      "rutDepth": 0.15,
      "gripVar": 0.97,
      "valley": 1
    },
    {
      "type": "bridge",
      "length": 94,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE RÍO GARONA",
      "style": "stone_arch",
      "accentColor": 9077368
    },
    {
      "type": "curve",
      "length": 168,
      "turn": -75,
      "dy": -3.2,
      "width": 7.08,
      "entry": 0.18,
      "exit": 0.26,
      "camber": -3.9,
      "forest": 2.54,
      "rutDepth": 0.18,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 152,
      "turn": 75,
      "dy": 7.5,
      "width": 6.91,
      "entry": 0.22,
      "exit": 0.2,
      "tightens": true,
      "forest": 2.73,
      "rutDepth": 0.17,
      "gripVar": 0.99
    },
    {
      "type": "straight",
      "length": 166,
      "turn": -5,
      "dy": -0.7,
      "wander": 1.1,
      "width": 7.25,
      "forest": 2.57,
      "rutDepth": 0.19,
      "gripVar": 0.94,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 145,
      "turn": -87,
      "dy": 2.8,
      "width": 7.42,
      "entry": 0.29,
      "exit": 0.2,
      "opens": true,
      "camber": 3.0,
      "forest": 2.39,
      "rutDepth": 0.15
    },
    {
      "type": "straight",
      "length": 151,
      "turn": 0,
      "dy": -2.4,
      "wander": 0.9,
      "width": 7.73,
      "forest": 2.7,
      "rutDepth": 0.22,
      "gripVar": 0.98
    },
    {
      "type": "hairpin",
      "length": 150,
      "angle": 170,
      "side": 1,
      "dy": -6.9,
      "width": 6.69,
      "apexPos": 0.42,
      "apexWiden": 1.15,
      "camber": 3.0,
      "forest": 2.43,
      "rutDepth": 0.21,
      "valley": 1
    },
    {
      "type": "straight",
      "length": 168,
      "turn": 0,
      "dy": -3.8,
      "width": 7.18,
      "wander": 0.5,
      "forest": 2.81,
      "rutDepth": 0.19
    },
    {
      "type": "real_hairpin",
      "length": 153,
      "angle": 145,
      "side": -1,
      "dy": -6.5,
      "width": 7.53,
      "apexPos": 0.48,
      "apexWiden": 0.97,
      "camber": -3.2,
      "forest": 2.29,
      "rutDepth": 0.24,
      "gripVar": 0.95
    },
    {
      "type": "s_bends",
      "length": 277,
      "amp": 34,
      "cycles": 2,
      "turn": -24,
      "dy": 5.2,
      "width": 8.14,
      "forest": 2.28,
      "rutDepth": 0.24,
      "gripVar": 0.96,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "chicane",
      "length": 181,
      "side": 1,
      "turn": 0,
      "dy": -2.3,
      "width": 7.69,
      "forest": 2.8,
      "rutDepth": 0.16,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 227,
      "turn": 38.2,
      "dy": -1.2,
      "width": 7.39,
      "wander": 0,
      "forest": 2.45,
      "rutDepth": 0.23,
      "gripVar": 0.95,
      "valley": 1
    }
  ]
});
}
