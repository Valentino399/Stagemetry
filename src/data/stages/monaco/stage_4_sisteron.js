/* ==========================================================
   03_PAISES_Y_TRAMOS/04_monaco_hielo/tramo_4_sisteron.js
   STAGEMETRY v5.7 — TRAMO INDEPENDIENTE (RUTA ÚNICA)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "mc_ss4",
  "country": "monaco",
  "code": "MC // SS4",
  "name": "SISTERON - THOARD",
  "subtitle": "5.1 km Mixto alpino rápido • Curvas ciegas sobre rasante, placas largas de hielo y nieve en cumbre",
  "defaultWeather": "snowfall",
  "baseHalfWidth": 5.05,
  "icePatches": [
    {
      "u": 0.16,
      "len": 64
    },
    {
      "u": 0.42,
      "len": 68
    },
    {
      "u": 0.65,
      "len": 66
    },
    {
      "u": 0.85,
      "len": 60
    }
  ],
  "targetTimes": {
    "gold": 166,
    "silver": 192,
    "bronze": 222
  },
  "seed": 414,
  "segments": [
    {
      "type": "straight",
      "length": 210,
      "turn": -6,
      "dy": 3.4,
      "wander": 1.5,
      "width": 10.2,
      "forest": 1.4
    },
    {
      "type": "crest",
      "length": 300,
      "turn": 18,
      "dy": 4.4,
      "width": 10.0,
      "crest": 4.4,
      "crestPos": 0.46,
      "valley": 1,
      "rockCut": -1,
      "forest": 1.4
    },
    {
      "type": "curve",
      "length": 350,
      "turn": -38,
      "dy": 5.2,
      "width": 9.8,
      "tightens": true,
      "camber": 4.0,
      "valley": 1,
      "rockCut": -1,
      "forest": 1.5
    },
    {
      "type": "compound",
      "length": 510,
      "dy": 4.8,
      "valley": -1,
      "rockCut": 1,
      "undulation": 0.42,
      "forest": 1.4,
      "parts": [
        {
          "frac": 0.34,
          "turn": 30,
          "width": 10.0
        },
        {
          "frac": 0.32,
          "turn": -24,
          "width": 10.0
        },
        {
          "frac": 0.34,
          "turn": 40,
          "width": 9.4,
          "tightens": true
        }
      ]
    },
    {
      "type": "real_hairpin",
      "length": 235,
      "angle": 124,
      "side": 1,
      "dy": 5.6,
      "width": 8.8,
      "apexPos": 0.5,
      "apexWiden": 2.1,
      "camber": -4.6,
      "valley": -1,
      "rockCut": 1
    },
    {
      "type": "crest",
      "length": 315,
      "turn": -14,
      "dy": 2.6,
      "width": 10.0,
      "crest": 4.8,
      "crestPos": 0.5,
      "forest": 1.4
    },
    {
      "type": "bridge",
      "length": 94,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE COL DE FONTBELLE",
      "style": "hanging_stone",
      "accentColor": 8028296
    },
    {
      "type": "curve",
      "length": 340,
      "turn": 42,
      "dy": -3.8,
      "width": 9.8,
      "camber": -3.8,
      "valley": 1,
      "rockCut": -1,
      "forest": 1.5
    },
    {
      "type": "straight",
      "length": 230,
      "turn": 8,
      "dy": -2.4,
      "wander": 1.4,
      "width": 10.2,
      "valley": 1,
      "forest": 1.3
    },
    {
      "type": "compound",
      "length": 490,
      "dy": -5.0,
      "valley": -1,
      "rockCut": 1,
      "undulation": 0.4,
      "forest": 1.4,
      "parts": [
        {
          "frac": 0.36,
          "turn": -36,
          "width": 9.6,
          "tightens": true
        },
        {
          "frac": 0.32,
          "turn": 28,
          "width": 9.8
        },
        {
          "frac": 0.32,
          "turn": -26,
          "width": 10.0,
          "opens": true
        }
      ]
    },
    {
      "type": "real_hairpin",
      "length": 235,
      "angle": 126,
      "side": -1,
      "dy": -4.8,
      "width": 8.8,
      "apexPos": 0.48,
      "apexWiden": 2.1,
      "camber": 4.6,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "crest",
      "length": 290,
      "turn": 16,
      "dy": -3.0,
      "width": 10.0,
      "crest": 4.2,
      "crestPos": 0.46,
      "forest": 1.3
    },
    {
      "type": "curve",
      "length": 330,
      "turn": -34,
      "dy": -2.6,
      "width": 10.0,
      "opens": true,
      "forest": 1.4
    },
    {
      "type": "straight",
      "length": 240,
      "turn": -4,
      "dy": -1.4,
      "wander": 1.2,
      "width": 10.4,
      "forest": 1.2
    }
  ]
});
}
