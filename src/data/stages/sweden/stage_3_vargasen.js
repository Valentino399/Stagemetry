/* ==========================================================
   03_PAISES_Y_TRAMOS/02_suecia_nieve/tramo_3_vargasen.js
   STAGEMETRY v5.7 — TRAMO INDEPENDIENTE (RUTA ÚNICA)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "se_ss3",
  "country": "sweden",
  "code": "SE // SS3",
  "name": "VARGÅSEN CREST",
  "subtitle": "5.1 km Nieve rápida • Salto mítico en rasante, barrancos helados, puente Klarälven y placas de hielo",
  "defaultWeather": "day",
  "baseHalfWidth": 5.5,
  "icePatches": [
    {
      "u": 0.24,
      "len": 60
    },
    {
      "u": 0.54,
      "len": 64
    },
    {
      "u": 0.81,
      "len": 56
    }
  ],
  "targetTimes": {
    "gold": 168,
    "silver": 194,
    "bronze": 224
  },
  "seed": 213,
  "segments": [
    {
      "type": "straight",
      "length": 210,
      "turn": 6,
      "dy": 2.4,
      "wander": 2.2,
      "width": 11.2,
      "forest": 1.7
    },
    {
      "type": "crest",
      "length": 330,
      "turn": -10,
      "dy": 3.4,
      "width": 11.0,
      "crest": 6.8,
      "crestPos": 0.48,
      "valley": 1,
      "forest": 1.6
    },
    {
      "type": "curve",
      "length": 340,
      "turn": 42,
      "dy": -2.8,
      "width": 10.6,
      "tightens": true,
      "camber": -3.2,
      "valley": 1,
      "forest": 1.8
    },
    {
      "type": "compound",
      "length": 480,
      "dy": 3.6,
      "forest": 1.8,
      "undulation": 0.62,
      "parts": [
        {
          "frac": 0.36,
          "turn": -30,
          "width": 10.8
        },
        {
          "frac": 0.3,
          "turn": 24,
          "width": 11.0
        },
        {
          "frac": 0.34,
          "turn": -36,
          "width": 10.4,
          "tightens": true
        }
      ]
    },
    {
      "type": "bridge",
      "length": 96,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE HELADO KLARÄLVEN",
      "style": "cable_stayed",
      "accentColor": 13161182
    },
    {
      "type": "crest",
      "length": 310,
      "turn": 14,
      "dy": 2.2,
      "width": 11.0,
      "crest": 5.6,
      "crestPos": 0.45,
      "forest": 1.7
    },
    {
      "type": "curve",
      "length": 350,
      "turn": -48,
      "dy": 4.4,
      "width": 10.4,
      "camber": 3.6,
      "valley": -1,
      "rockCut": 1,
      "forest": 1.8
    },
    {
      "type": "straight",
      "length": 220,
      "turn": 8,
      "dy": -2.0,
      "wander": 2.0,
      "width": 11.0,
      "forest": 1.7
    },
    {
      "type": "real_hairpin",
      "length": 235,
      "angle": 122,
      "side": 1,
      "dy": -3.2,
      "width": 9.8,
      "apexPos": 0.5,
      "apexWiden": 2.0,
      "camber": -3.8,
      "valley": -1,
      "forest": 1.6
    },
    {
      "type": "crest",
      "length": 340,
      "turn": -12,
      "dy": 3.0,
      "width": 11.2,
      "crest": 6.4,
      "crestPos": 0.52,
      "forest": 1.7
    },
    {
      "type": "compound",
      "length": 500,
      "dy": -3.4,
      "valley": 1,
      "forest": 1.8,
      "undulation": 0.58,
      "parts": [
        {
          "frac": 0.34,
          "turn": 32,
          "width": 10.8,
          "opens": true
        },
        {
          "frac": 0.34,
          "turn": -26,
          "width": 10.8
        },
        {
          "frac": 0.32,
          "turn": 38,
          "width": 10.4,
          "tightens": true
        }
      ]
    },
    {
      "type": "curve",
      "length": 320,
      "turn": -34,
      "dy": 2.0,
      "width": 10.8,
      "camber": 2.8,
      "forest": 1.8
    },
    {
      "type": "crest",
      "length": 320,
      "turn": 10,
      "dy": -2.2,
      "width": 11.2,
      "crest": 5.4,
      "crestPos": 0.46,
      "forest": 1.6
    },
    {
      "type": "curve",
      "length": 290,
      "turn": -24,
      "dy": -1.8,
      "width": 11.0,
      "opens": true,
      "forest": 1.7
    },
    {
      "type": "straight",
      "length": 250,
      "turn": 4,
      "dy": 1.0,
      "wander": 1.8,
      "width": 11.4,
      "forest": 1.5
    }
  ]
});
}
