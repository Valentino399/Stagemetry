/* ==========================================================
   03_PAISES_Y_TRAMOS/05_argentina_sierras/tramo_4_santa_rosa.js
   STAGEMETRY v5.7 — TRAMO INDEPENDIENTE (RUTA ÚNICA)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "ar_ss4",
  "country": "argentina",
  "code": "AR // SS4",
  "name": "SANTA ROSA - SAN AGUSTÍN",
  "subtitle": "4.1 km Serrano técnico en Calamuchita • 3 horquillas, 2 puentes, badenes rotos y 2 vados bajo lluvia",
  "defaultWeather": "rain",
  "baseHalfWidth": 3.55,
  "fords": [
    {
      "u": 0.32,
      "len": 25,
      "name": "VADO RÍO SANTA ROSA"
    },
    {
      "u": 0.755,
      "len": 24,
      "name": "VADO SAN AGUSTÍN"
    }
  ],
  "targetTimes": {
    "gold": 190,
    "silver": 219,
    "bronze": 255
  },
  "seed": 514,
  "segments": [
    {
      "type": "straight",
      "length": 164,
      "turn": 0,
      "dy": -1.8,
      "wander": 1.3,
      "width": 7.1,
      "forest": 0.42,
      "rutDepth": 0.42,
      "gripVar": 0.91,
      "rockCut": -1
    },
    {
      "type": "crest",
      "length": 193,
      "turn": -37,
      "dy": 7.6,
      "crest": 5.2,
      "crestPos": 0.45,
      "width": 6.53,
      "forest": 0.54,
      "rutDepth": 0.41
    },
    {
      "type": "curve",
      "length": 111,
      "turn": 83,
      "dy": 0.6,
      "width": 7.12,
      "entry": 0.25,
      "exit": 0.27,
      "forest": 0.76,
      "rutDepth": 0.47,
      "gripVar": 0.93,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "chicane",
      "length": 155,
      "side": -1,
      "turn": -7,
      "dy": 1.0,
      "width": 6.68,
      "forest": 0.35,
      "rutDepth": 0.53,
      "rockCut": 1,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 147,
      "turn": -78,
      "dy": -10.3,
      "width": 7.53,
      "entry": 0.28,
      "exit": 0.32,
      "tightens": true,
      "camber": 0.9,
      "forest": 0.69,
      "rutDepth": 0.41,
      "gripVar": 0.88,
      "valley": -1
    },
    {
      "type": "compound",
      "length": 297,
      "dy": 3.9,
      "parts": [
        {
          "frac": 0.48,
          "turn": 53,
          "width": 6.36,
          "camber": -0.7
        },
        {
          "frac": 0.52,
          "turn": -56,
          "width": 7.56,
          "tightens": true
        }
      ],
      "forest": 0.6,
      "rutDepth": 0.41,
      "gripVar": 0.97,
      "rockCut": 1
    },
    {
      "type": "bridge",
      "length": 94,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE CALAMUCHITA",
      "style": "hanging_stone",
      "accentColor": 8550763
    },
    {
      "type": "s_bends",
      "length": 262,
      "amp": 40,
      "cycles": 2,
      "turn": 15,
      "dy": 5.0,
      "width": 7.74,
      "forest": 0.71,
      "rutDepth": 0.46,
      "gripVar": 0.96,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 145,
      "turn": 73,
      "dy": 0.2,
      "width": 6.77,
      "entry": 0.25,
      "exit": 0.18,
      "forest": 0.41,
      "rutDepth": 0.49,
      "gripVar": 0.9
    },
    {
      "type": "straight",
      "length": 115,
      "turn": 0,
      "dy": -2.8,
      "wander": 1.0,
      "width": 7.55,
      "forest": 0.71,
      "rutDepth": 0.44
    },
    {
      "type": "real_hairpin",
      "length": 155,
      "angle": 168,
      "side": -1,
      "dy": 5.4,
      "width": 7.29,
      "apexPos": 0.5,
      "apexWiden": 1.03,
      "camber": 1.5,
      "forest": 0.64,
      "rutDepth": 0.46,
      "rockCut": 1
    },
    {
      "type": "straight",
      "length": 118,
      "turn": 0,
      "dy": 5.1,
      "width": 7.49,
      "wander": 1.1,
      "forest": 0.82,
      "rutDepth": 0.48
    },
    {
      "type": "real_hairpin",
      "length": 156,
      "angle": 145,
      "side": 1,
      "dy": 7.7,
      "width": 6.71,
      "apexPos": 0.4,
      "apexWiden": 1.35,
      "camber": 0.7,
      "forest": 0.75,
      "rutDepth": 0.4,
      "gripVar": 0.89,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "compound",
      "length": 439,
      "dy": -10.7,
      "parts": [
        {
          "frac": 0.38,
          "turn": -69,
          "width": 7.51,
          "tightens": true
        },
        {
          "frac": 0.32,
          "turn": 77,
          "width": 6.9,
          "tightens": true
        },
        {
          "frac": 0.33,
          "turn": -73,
          "width": 6.27
        }
      ],
      "forest": 0.75,
      "rutDepth": 0.5,
      "rockCut": 1
    },
    {
      "type": "hairpin",
      "length": 150,
      "angle": 173,
      "side": 1,
      "dy": -6.9,
      "width": 6.66,
      "apexPos": 0.41,
      "apexWiden": 1.4,
      "camber": -2.5,
      "forest": 0.74,
      "rutDepth": 0.47,
      "gripVar": 0.92,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "straight",
      "length": 151,
      "turn": 0,
      "dy": -7.2,
      "width": 6.33,
      "wander": 0.8,
      "forest": 0.68,
      "rutDepth": 0.53,
      "rockCut": -1
    },
    {
      "type": "real_hairpin",
      "length": 154,
      "angle": 145,
      "side": -1,
      "dy": -10.4,
      "width": 6.55,
      "apexPos": 0.49,
      "apexWiden": 0.97,
      "camber": 2.0,
      "forest": 0.46,
      "rutDepth": 0.44,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "bridge",
      "length": 90,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE SAN AGUSTÍN",
      "style": "steel_arch",
      "accentColor": 4871524
    },
    {
      "type": "compound",
      "length": 285,
      "dy": 7.7,
      "parts": [
        {
          "frac": 0.47,
          "turn": 54,
          "width": 6.42,
          "tightens": true
        },
        {
          "frac": 0.53,
          "turn": -52,
          "width": 6.37
        }
      ],
      "forest": 0.63,
      "rutDepth": 0.55,
      "gripVar": 0.88,
      "rockCut": -1
    },
    {
      "type": "jump",
      "length": 226,
      "turn": -5,
      "dy": -1.6,
      "crest": 4.8,
      "crestPos": 0.47,
      "width": 6.81,
      "forest": 0.8,
      "rutDepth": 0.51
    },
    {
      "type": "curve",
      "length": 113,
      "turn": 63,
      "dy": 8.1,
      "width": 6.21,
      "entry": 0.26,
      "exit": 0.18,
      "tightens": true,
      "camber": 2.0,
      "forest": 0.81,
      "rutDepth": 0.49,
      "gripVar": 0.88,
      "rockCut": -1
    },
    {
      "type": "curve",
      "length": 149,
      "turn": -39.1,
      "dy": 1.7,
      "width": 6.57,
      "wander": 0,
      "forest": 0.62,
      "rutDepth": 0.4,
      "gripVar": 0.95,
      "rockCut": -1,
      "valley": 1
    }
  ]
});
}
