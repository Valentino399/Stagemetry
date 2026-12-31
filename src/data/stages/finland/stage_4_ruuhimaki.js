/* ==========================================================
   03_PAISES_Y_TRAMOS/01_finlandia_grava/tramo_4_ruuhimaki.js
   STAGEMETRY v5.7 — TRAMO INDEPENDIENTE (RUTA ÚNICA)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "fi_ss4",
  "country": "finland",
  "code": "FI // SS4",
  "name": "RUUHIMÄKI FOREST",
  "subtitle": "4.5 km Técnico en bosque cerrado • 2 horquillas, túnel de granito, 2 vados y salto final Ruuhimäki",
  "defaultWeather": "rain",
  "baseHalfWidth": 4.2,
  "fords": [
    {
      "u": 0.285,
      "len": 24,
      "name": "VADO NORTE RUUHIMÄKI"
    },
    {
      "u": 0.72,
      "len": 26,
      "name": "VADO ARROYO LEPPÄVESI"
    }
  ],
  "targetTimes": {
    "gold": 170,
    "silver": 196,
    "bronze": 227
  },
  "seed": 114,
  "segments": [
    {
      "type": "straight",
      "length": 158,
      "turn": 0,
      "dy": 0.9,
      "wander": 0.8,
      "width": 8.62,
      "forest": 1.74,
      "rutDepth": 0.45,
      "gripVar": 0.99
    },
    {
      "type": "s_bends",
      "length": 392,
      "amp": 39,
      "cycles": 3,
      "turn": -19,
      "dy": 3.3,
      "width": 9.16,
      "forest": 2.04,
      "rutDepth": 0.37,
      "gripVar": 0.97
    },
    {
      "type": "straight",
      "length": 136,
      "turn": 0,
      "dy": -2.5,
      "wander": 1.1,
      "width": 7.82,
      "forest": 2.09,
      "rutDepth": 0.3,
      "gripVar": 0.94
    },
    {
      "type": "real_hairpin",
      "length": 165,
      "angle": 159,
      "side": 1,
      "dy": 4.3,
      "width": 8.0,
      "apexPos": 0.57,
      "apexWiden": 1.38,
      "camber": -2.1,
      "forest": 2.25,
      "rutDepth": 0.43,
      "gripVar": 0.93
    },
    {
      "type": "curve",
      "length": 170,
      "turn": -16,
      "dy": 4.1,
      "width": 7.61,
      "wander": 0,
      "forest": 1.68,
      "rutDepth": 0.41
    },
    {
      "type": "real_hairpin",
      "length": 152,
      "angle": 161,
      "side": -1,
      "dy": 7.1,
      "width": 7.15,
      "apexPos": 0.48,
      "apexWiden": 1.05,
      "camber": 1.7,
      "forest": 1.46,
      "rutDepth": 0.32,
      "gripVar": 0.93
    },
    {
      "type": "curve",
      "length": 167,
      "turn": 83,
      "dy": -4.2,
      "width": 8.08,
      "entry": 0.2,
      "exit": 0.25,
      "opens": true,
      "forest": 1.84,
      "rutDepth": 0.35,
      "gripVar": 0.97,
      "rockCut": -1
    },
    {
      "type": "curve",
      "length": 129,
      "turn": -75,
      "dy": -0.5,
      "width": 7.59,
      "entry": 0.27,
      "exit": 0.29,
      "forest": 2.21,
      "rutDepth": 0.32,
      "gripVar": 0.94
    },
    {
      "type": "straight",
      "length": 175,
      "turn": 4,
      "dy": -2.9,
      "wander": 1.8,
      "width": 9.11,
      "forest": 1.84,
      "rutDepth": 0.43
    },
    {
      "type": "tunnel",
      "length": 170,
      "turn": 0,
      "dy": 1.2,
      "name": "TÚNEL GRANITO RUUHIMÄKI // 170M",
      "style": "raw_rock",
      "rockTone": "granite"
    },
    {
      "type": "jump",
      "length": 233,
      "turn": 7,
      "dy": -5.6,
      "crest": 6.0,
      "crestPos": 0.46,
      "width": 7.89,
      "forest": 1.6,
      "rutDepth": 0.44,
      "gripVar": 0.98
    },
    {
      "type": "s_bends",
      "length": 371,
      "amp": 39,
      "cycles": 3,
      "turn": 15,
      "dy": -5.6,
      "width": 7.48,
      "forest": 2.09,
      "rutDepth": 0.44
    },
    {
      "type": "jump",
      "length": 239,
      "turn": 6,
      "dy": -4.8,
      "crest": 6.2,
      "crestPos": 0.48,
      "width": 8.89,
      "forest": 1.68,
      "rutDepth": 0.34
    },
    {
      "type": "chicane",
      "length": 158,
      "side": 1,
      "turn": -7,
      "dy": -2.3,
      "width": 7.58,
      "forest": 1.69,
      "rutDepth": 0.43
    },
    {
      "type": "s_bends",
      "length": 304,
      "amp": 33,
      "cycles": 2,
      "turn": 20,
      "dy": -3.8,
      "width": 8.62,
      "forest": 1.86,
      "rutDepth": 0.44,
      "rockCut": -1,
      "valley": -1
    },
    {
      "type": "jump",
      "length": 242,
      "turn": -5,
      "dy": -0.8,
      "crest": 5.7,
      "crestPos": 0.45,
      "width": 7.66,
      "forest": 2.5,
      "rutDepth": 0.39
    },
    {
      "type": "bridge",
      "length": 88,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE LEPPÄVESI",
      "style": "cable_stayed",
      "accentColor": 13950182
    },
    {
      "type": "jump",
      "length": 258,
      "turn": -10,
      "dy": -2.5,
      "crest": 6.2,
      "crestPos": 0.44,
      "width": 9.16,
      "forest": 1.87,
      "rutDepth": 0.4
    },
    {
      "type": "chicane",
      "length": 174,
      "side": -1,
      "turn": 8,
      "dy": 1.6,
      "width": 7.76,
      "forest": 1.96,
      "rutDepth": 0.31
    },
    {
      "type": "curve",
      "length": 130,
      "turn": -55,
      "dy": 1.4,
      "width": 8.81,
      "entry": 0.29,
      "exit": 0.24,
      "opens": true,
      "camber": -3.0,
      "forest": 2.03,
      "rutDepth": 0.44,
      "gripVar": 0.99
    },
    {
      "type": "straight",
      "length": 160,
      "turn": 1,
      "dy": 3.8,
      "wander": 0.9,
      "width": 8.66,
      "forest": 2.17,
      "rutDepth": 0.32,
      "gripVar": 0.96,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 156,
      "turn": 38.2,
      "dy": -1.2,
      "width": 8.64,
      "wander": 0,
      "forest": 1.86,
      "rutDepth": 0.37
    }
  ]
});
}
