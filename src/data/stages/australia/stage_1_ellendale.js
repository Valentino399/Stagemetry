/* ==========================================================
   03_PAISES_Y_TRAMOS/09_australia_outback/tramo_1_ellendale.js
   STAGEMETRY v5.18 — ENTORNO REAL CMR 04/2005
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "au_ss1",
  "country": "australia",
  "code": "AU // SS1",
  "name": "ELLENDALE",
  "subtitle": "4.2 km Australia • Tierra rojiza y gravilla suelta del outback, eucaliptos dispersos, matorral seco y cercas rurales",
  "defaultWeather": "day",
  "surface": "gravel",
  "biome": "australia_outback",
  "baseHalfWidth": 3.95,
  "fords": [
    {
      "u": 0.58,
      "len": 22,
      "name": "VADO ARROYO ELLENDALE"
    }
  ],
  "targetTimes": {
    "gold": 170,
    "silver": 196,
    "bronze": 227
  },
  "seed": 911,
  "segments": [
    {
      "type": "straight",
      "length": 169,
      "turn": 0,
      "dy": -0.4,
      "wander": 1.3,
      "width": 8.47,
      "forest": 1.16,
      "rutDepth": 0.46
    },
    {
      "type": "jump",
      "length": 222,
      "turn": 10,
      "dy": -3.9,
      "crest": 4.8,
      "crestPos": 0.49,
      "width": 7.81,
      "forest": 1.32,
      "rutDepth": 0.4,
      "gripVar": 0.95,
      "rockCut": -1
    },
    {
      "type": "compound",
      "length": 385,
      "dy": 3.7,
      "parts": [
        {
          "frac": 0.37,
          "turn": -56,
          "width": 7.91,
          "tightens": true,
          "camber": -1.6
        },
        {
          "frac": 0.32,
          "turn": 72,
          "width": 7.93,
          "tightens": true
        },
        {
          "frac": 0.33,
          "turn": -62,
          "width": 7.22
        }
      ],
      "forest": 0.8,
      "rutDepth": 0.46,
      "gripVar": 0.93
    },
    {
      "type": "curve",
      "length": 121,
      "turn": 82,
      "dy": -5.3,
      "width": 7.66,
      "entry": 0.21,
      "exit": 0.2,
      "tightens": true,
      "camber": 2.7,
      "forest": 1.1,
      "rutDepth": 0.49,
      "gripVar": 0.86,
      "rockCut": -1
    },
    {
      "type": "straight",
      "length": 181,
      "turn": 0,
      "dy": -2.1,
      "wander": 1.2,
      "width": 7.59,
      "forest": 1.2,
      "rutDepth": 0.38,
      "gripVar": 0.92
    },
    {
      "type": "curve",
      "length": 139,
      "turn": -90,
      "dy": -0.9,
      "width": 8.54,
      "entry": 0.25,
      "exit": 0.3,
      "forest": 1.0,
      "rutDepth": 0.39
    },
    {
      "type": "compound",
      "length": 258,
      "dy": 4.2,
      "parts": [
        {
          "frac": 0.53,
          "turn": 72,
          "width": 7.33,
          "camber": 1.5
        },
        {
          "frac": 0.55,
          "turn": -70,
          "width": 7.46
        }
      ],
      "forest": 0.79,
      "rutDepth": 0.45,
      "gripVar": 0.93
    },
    {
      "type": "chicane",
      "length": 169,
      "side": 1,
      "turn": 11,
      "dy": 0.4,
      "width": 7.08,
      "forest": 1.47,
      "rutDepth": 0.44,
      "gripVar": 0.94
    },
    {
      "type": "bridge",
      "length": 88,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE DE MADERA ELLENDALE",
      "style": "timber_truss",
      "accentColor": 7029800
    },
    {
      "type": "s_bends",
      "length": 341,
      "amp": 43,
      "cycles": 3,
      "turn": 15,
      "dy": -0.0,
      "width": 7.47,
      "forest": 1.05,
      "rutDepth": 0.46,
      "gripVar": 0.88
    },
    {
      "type": "compound",
      "length": 313,
      "dy": 5.2,
      "parts": [
        {
          "frac": 0.52,
          "turn": 62,
          "width": 8.38
        },
        {
          "frac": 0.46,
          "turn": -69,
          "width": 8.39,
          "tightens": true
        }
      ],
      "forest": 1.18,
      "rutDepth": 0.47,
      "gripVar": 0.88,
      "valley": -1
    },
    {
      "type": "straight",
      "length": 127,
      "turn": 0,
      "dy": -1.0,
      "wander": 1.2,
      "width": 7.57,
      "forest": 1.26,
      "rutDepth": 0.46,
      "gripVar": 0.89
    },
    {
      "type": "real_hairpin",
      "length": 165,
      "angle": 154,
      "side": 1,
      "dy": 4.6,
      "width": 7.69,
      "apexPos": 0.45,
      "apexWiden": 0.92,
      "camber": -3.3,
      "forest": 1.15,
      "rutDepth": 0.46,
      "gripVar": 0.86
    },
    {
      "type": "straight",
      "length": 158,
      "turn": 0,
      "dy": 4.7,
      "width": 7.09,
      "wander": 1.1,
      "forest": 1.38,
      "rutDepth": 0.52,
      "gripVar": 0.89,
      "rockCut": 1
    },
    {
      "type": "real_hairpin",
      "length": 159,
      "angle": 151,
      "side": -1,
      "dy": 6.0,
      "width": 6.82,
      "apexPos": 0.5,
      "apexWiden": 1.07,
      "camber": -3.0,
      "forest": 1.39,
      "rutDepth": 0.54,
      "valley": -1
    },
    {
      "type": "crest",
      "length": 260,
      "turn": -26.0,
      "dy": -0.7,
      "crest": 5.3,
      "crestPos": 0.47,
      "width": 8.33,
      "forest": 0.86,
      "rutDepth": 0.45,
      "rockCut": -1
    },
    {
      "type": "curve",
      "length": 128,
      "turn": 92,
      "dy": -1.6,
      "width": 8.38,
      "entry": 0.23,
      "exit": 0.21,
      "forest": 1.42,
      "rutDepth": 0.52,
      "gripVar": 0.93,
      "valley": 1
    },
    {
      "type": "straight",
      "length": 176,
      "turn": -1,
      "dy": -2.0,
      "wander": 1.1,
      "width": 8.2,
      "forest": 1.26,
      "rutDepth": 0.54
    },
    {
      "type": "curve",
      "length": 165,
      "turn": -73,
      "dy": 5.3,
      "width": 8.04,
      "entry": 0.29,
      "exit": 0.22,
      "forest": 1.17,
      "rutDepth": 0.47,
      "gripVar": 0.88
    },
    {
      "type": "curve",
      "length": 243,
      "turn": 23.8,
      "dy": 1.0,
      "width": 8.1,
      "wander": 0,
      "forest": 1.22,
      "rutDepth": 0.4
    }
  ]
});
}
