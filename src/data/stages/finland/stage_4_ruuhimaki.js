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
  "subtitle": "4.6 km Técnico en bosque cerrado • 2 horquillas, túnel de granito, 2 vados y salto final Ruuhimäki",
  "defaultWeather": "rain",
  "baseHalfWidth": 5.3,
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
    "gold": 152,
    "silver": 175,
    "bronze": 203
  },
  "seed": 114,
  "segments": [
    {
      "type": "straight",
      "length": 180,
      "turn": -10,
      "dy": 2.0,
      "wander": 2.0,
      "width": 10.8,
      "forest": 2.0
    },
    {
      "type": "curve",
      "length": 310,
      "turn": 46,
      "dy": 3.4,
      "width": 10.4,
      "tightens": true,
      "camber": -3.2,
      "forest": 2.1
    },
    {
      "type": "compound",
      "length": 440,
      "dy": -2.2,
      "forest": 2.1,
      "undulation": 0.65,
      "parts": [
        {
          "frac": 0.35,
          "turn": -40,
          "width": 10.2,
          "tightens": true
        },
        {
          "frac": 0.3,
          "turn": 30,
          "width": 10.6
        },
        {
          "frac": 0.35,
          "turn": -26,
          "width": 10.4,
          "opens": true
        }
      ]
    },
    {
      "type": "curve",
      "length": 260,
      "turn": 22,
      "dy": -2.6,
      "width": 10.6,
      "dip": 2.0,
      "dipPos": 0.5,
      "rutDepth": 0.52,
      "forest": 2.0
    },
    {
      "type": "real_hairpin",
      "length": 225,
      "angle": 124,
      "side": 1,
      "dy": 4.2,
      "width": 9.8,
      "apexPos": 0.48,
      "apexWiden": 2.1,
      "camber": -3.6,
      "forest": 2.0
    },
    {
      "type": "crest",
      "length": 280,
      "turn": -16,
      "dy": 2.8,
      "width": 10.6,
      "crest": 4.8,
      "crestPos": 0.46,
      "forest": 1.9
    },
    {
      "type": "tunnel",
      "length": 170,
      "turn": 8,
      "dy": 1.2,
      "name": "TÚNEL GRANITO RUUHIMÄKI // 170M",
      "style": "raw_rock",
      "rockTone": "granite"
    },
    {
      "type": "curve",
      "length": 330,
      "turn": -52,
      "dy": -3.6,
      "width": 10.2,
      "tightens": true,
      "camber": 3.4,
      "valley": -1,
      "forest": 2.0
    },
    {
      "type": "straight",
      "length": 190,
      "turn": 6,
      "dy": 1.8,
      "wander": 1.8,
      "width": 10.8,
      "forest": 1.9
    },
    {
      "type": "compound",
      "length": 480,
      "dy": 3.0,
      "forest": 2.1,
      "undulation": 0.6,
      "parts": [
        {
          "frac": 0.32,
          "turn": 36,
          "width": 10.4
        },
        {
          "frac": 0.36,
          "turn": -44,
          "width": 10.0,
          "tightens": true
        },
        {
          "frac": 0.32,
          "turn": 28,
          "width": 10.6,
          "opens": true
        }
      ]
    },
    {
      "type": "real_hairpin",
      "length": 220,
      "angle": 118,
      "side": -1,
      "dy": -2.8,
      "width": 9.8,
      "apexPos": 0.52,
      "apexWiden": 2.0,
      "camber": 3.5,
      "forest": 2.0
    },
    {
      "type": "curve",
      "length": 290,
      "turn": 30,
      "dy": -2.2,
      "width": 10.6,
      "dip": 2.1,
      "dipPos": 0.54,
      "rutDepth": 0.5,
      "forest": 2.0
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
      "type": "curve",
      "length": 295,
      "turn": -34,
      "dy": 2.6,
      "width": 10.8,
      "opens": true,
      "forest": 1.9
    },
    {
      "type": "crest",
      "length": 350,
      "turn": 8,
      "dy": -1.4,
      "width": 11.4,
      "crest": 6.6,
      "crestPos": 0.54,
      "forest": 1.7
    },
    {
      "type": "straight",
      "length": 220,
      "turn": -4,
      "dy": -1.2,
      "wander": 1.6,
      "width": 11.4,
      "forest": 1.6
    }
  ]
});
}
