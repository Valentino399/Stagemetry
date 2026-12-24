/* ==========================================================
   03_PAISES_Y_TRAMOS/01_finlandia_grava/tramo_3_kakaristo_hassi.js
   STAGEMETRY v5.7 — TRAMO INDEPENDIENTE (RUTA ÚNICA)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "fi_ss3",
  "country": "finland",
  "code": "FI // SS3",
  "name": "KAKARISTO - HASSI",
  "subtitle": "5.4 km Grava ultrarrápida • Dobles rasantes ciegas, salto Kakaristo, puente de madera y vado",
  "defaultWeather": "overcast",
  "baseHalfWidth": 6.0,
  "fords": [
    {
      "u": 0.615,
      "len": 24,
      "name": "VADO ARROYO HASSI"
    }
  ],
  "targetTimes": {
    "gold": 162,
    "silver": 186,
    "bronze": 216
  },
  "seed": 113,
  "segments": [
    {
      "type": "straight",
      "length": 230,
      "turn": 8,
      "dy": 3.2,
      "wander": 2.2,
      "width": 12.2,
      "crest": 3.8,
      "crestPos": 0.55,
      "forest": 1.6
    },
    {
      "type": "crest",
      "length": 310,
      "turn": -14,
      "dy": 2.4,
      "width": 12.0,
      "crest": 6.2,
      "crestPos": 0.44,
      "forest": 1.7
    },
    {
      "type": "curve",
      "length": 280,
      "turn": -36,
      "dy": -3.2,
      "width": 11.4,
      "tightens": true,
      "camber": 3.0,
      "valley": 1,
      "forest": 1.8
    },
    {
      "type": "crest",
      "length": 340,
      "turn": 10,
      "dy": 1.8,
      "width": 12.0,
      "crest": 6.8,
      "crestPos": 0.5,
      "forest": 1.6
    },
    {
      "type": "compound",
      "length": 490,
      "dy": -2.6,
      "forest": 1.8,
      "undulation": 0.72,
      "parts": [
        {
          "frac": 0.34,
          "turn": 28,
          "width": 11.8,
          "opens": true
        },
        {
          "frac": 0.3,
          "turn": -18,
          "width": 12.0
        },
        {
          "frac": 0.36,
          "turn": 34,
          "width": 11.2,
          "tightens": true
        }
      ]
    },
    {
      "type": "real_hairpin",
      "length": 230,
      "angle": 118,
      "side": -1,
      "dy": -2.2,
      "width": 10.6,
      "apexPos": 0.5,
      "apexWiden": 2.0,
      "camber": 3.2,
      "forest": 1.7
    },
    {
      "type": "straight",
      "length": 240,
      "turn": -6,
      "dy": 3.6,
      "wander": 2.4,
      "width": 12.0,
      "crest": 4.4,
      "crestPos": 0.6,
      "forest": 1.5
    },
    {
      "type": "bridge",
      "length": 94,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE KAKARISTO",
      "style": "timber_truss",
      "accentColor": 6045222
    },
    {
      "type": "curve",
      "length": 320,
      "turn": 42,
      "dy": 2.8,
      "width": 11.6,
      "opens": true,
      "camber": -3.0,
      "valley": -1,
      "forest": 1.9
    },
    {
      "type": "crest",
      "length": 360,
      "turn": -12,
      "dy": -2.0,
      "width": 12.0,
      "crest": 6.4,
      "crestPos": 0.46,
      "forest": 1.7
    },
    {
      "type": "curve",
      "length": 300,
      "turn": -28,
      "dy": -3.4,
      "width": 11.4,
      "dip": 2.4,
      "dipPos": 0.52,
      "rutDepth": 0.5,
      "forest": 1.8
    },
    {
      "type": "compound",
      "length": 520,
      "dy": 4.2,
      "valley": 1,
      "forest": 1.7,
      "undulation": 0.68,
      "parts": [
        {
          "frac": 0.36,
          "turn": 22,
          "width": 11.8
        },
        {
          "frac": 0.32,
          "turn": -38,
          "width": 11.2,
          "tightens": true
        },
        {
          "frac": 0.32,
          "turn": 18,
          "width": 11.8,
          "opens": true
        }
      ]
    },
    {
      "type": "crest",
      "length": 330,
      "turn": 16,
      "dy": 2.6,
      "width": 12.0,
      "crest": 5.8,
      "crestPos": 0.48,
      "forest": 1.6
    },
    {
      "type": "curve",
      "length": 310,
      "turn": -32,
      "dy": -3.0,
      "width": 11.4,
      "camber": 2.8,
      "forest": 1.8
    },
    {
      "type": "straight",
      "length": 270,
      "turn": 6,
      "dy": -1.4,
      "wander": 2.0,
      "width": 12.2,
      "crest": 4.0,
      "crestPos": 0.42,
      "forest": 1.5
    },
    {
      "type": "curve",
      "length": 290,
      "turn": 24,
      "dy": 1.6,
      "width": 11.8,
      "opens": true,
      "forest": 1.7
    },
    {
      "type": "straight",
      "length": 260,
      "turn": -4,
      "dy": -1.0,
      "wander": 1.8,
      "width": 12.2,
      "crest": 3.5,
      "crestPos": 0.5,
      "forest": 1.5
    }
  ]
});
}
