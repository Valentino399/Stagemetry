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
  "subtitle": "4.6 km Australia • Tierra rojiza y gravilla suelta del outback, eucaliptos dispersos, matorral seco y cercas rurales",
  "defaultWeather": "day",
  "surface": "gravel",
  "biome": "australia_outback",
  "baseHalfWidth": 5.35,
  "fords": [
    {
      "u": 0.58,
      "len": 22,
      "name": "VADO ARROYO ELLENDALE"
    }
  ],
  "targetTimes": {
    "gold": 152,
    "silver": 175,
    "bronze": 203
  },
  "seed": 911,
  "segments": [
    {
      "type": "straight",
      "length": 230,
      "turn": 6,
      "dy": 1.8,
      "wander": 2.4,
      "width": 11.0,
      "crest": 3.4,
      "crestPos": 0.52,
      "forest": 0.75
    },
    {
      "type": "curve",
      "length": 320,
      "turn": 44,
      "dy": 2.2,
      "width": 10.6,
      "tightens": true,
      "camber": -2.4,
      "forest": 0.85
    },
    {
      "type": "crest",
      "length": 310,
      "turn": -14,
      "dy": 2.0,
      "width": 10.8,
      "crest": 5.0,
      "crestPos": 0.48,
      "forest": 0.65
    },
    {
      "type": "compound",
      "length": 490,
      "dy": -2.4,
      "forest": 0.8,
      "undulation": 0.58,
      "parts": [
        {
          "frac": 0.34,
          "turn": -38,
          "width": 10.4
        },
        {
          "frac": 0.32,
          "turn": 36,
          "width": 10.4,
          "tightens": true
        },
        {
          "frac": 0.34,
          "turn": -26,
          "width": 10.8,
          "opens": true
        }
      ]
    },
    {
      "type": "curve",
      "length": 310,
      "turn": 34,
      "dy": -2.0,
      "width": 10.6,
      "dip": 2.2,
      "dipPos": 0.5,
      "rutDepth": 0.52,
      "forest": 0.7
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
      "type": "real_hairpin",
      "length": 220,
      "angle": 120,
      "side": -1,
      "dy": 2.4,
      "width": 10.0,
      "apexPos": 0.5,
      "apexWiden": 2.2,
      "forest": 0.85
    },
    {
      "type": "crest",
      "length": 320,
      "turn": 16,
      "dy": 2.0,
      "width": 10.8,
      "crest": 5.2,
      "crestPos": 0.46,
      "forest": 0.7
    },
    {
      "type": "curve",
      "length": 320,
      "turn": -46,
      "dy": -2.2,
      "width": 10.4,
      "camber": 2.8,
      "forest": 0.8
    },
    {
      "type": "compound",
      "length": 490,
      "dy": -2.4,
      "forest": 0.75,
      "undulation": 0.56,
      "parts": [
        {
          "frac": 0.35,
          "turn": 42,
          "width": 10.2,
          "tightens": true
        },
        {
          "frac": 0.31,
          "turn": -34,
          "width": 10.6
        },
        {
          "frac": 0.34,
          "turn": 28,
          "width": 10.8,
          "opens": true
        }
      ]
    },
    {
      "type": "crest",
      "length": 310,
      "turn": -10,
      "dy": -1.8,
      "width": 10.8,
      "crest": 4.8,
      "crestPos": 0.5,
      "forest": 0.65
    },
    {
      "type": "curve",
      "length": 300,
      "turn": 34,
      "dy": -1.4,
      "width": 10.6,
      "opens": true,
      "forest": 0.75
    },
    {
      "type": "straight",
      "length": 260,
      "turn": -4,
      "dy": -0.8,
      "wander": 2.0,
      "width": 11.0,
      "forest": 0.65
    }
  ]
});
}
