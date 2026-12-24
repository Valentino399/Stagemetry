/* ==========================================================
   03_PAISES_Y_TRAMOS/09_australia_outback/tramo_2_manjimup.js
   STAGEMETRY v5.18 — ENTORNO REAL CMR 04/2005
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "au_ss2",
  "country": "australia",
  "code": "AU // SS2",
  "name": "MANJIMUP",
  "subtitle": "4.7 km Australia • Bosque seco de eucaliptos karri al atardecer, gravilla roja suelta, cercas rurales y vado",
  "defaultWeather": "sunset",
  "surface": "gravel",
  "biome": "australia_outback",
  "baseHalfWidth": 5.25,
  "fords": [
    {
      "u": 0.36,
      "len": 24,
      "name": "VADO WARREN MANJIMUP"
    }
  ],
  "targetTimes": {
    "gold": 154,
    "silver": 178,
    "bronze": 206
  },
  "seed": 912,
  "segments": [
    {
      "type": "straight",
      "length": 220,
      "turn": -8,
      "dy": 2.0,
      "wander": 2.2,
      "width": 10.8,
      "forest": 0.9
    },
    {
      "type": "curve",
      "length": 315,
      "turn": -48,
      "dy": 2.4,
      "width": 10.2,
      "tightens": true,
      "camber": 2.6,
      "forest": 0.95
    },
    {
      "type": "crest",
      "length": 305,
      "turn": 16,
      "dy": 2.0,
      "width": 10.6,
      "crest": 4.8,
      "crestPos": 0.48,
      "forest": 0.85
    },
    {
      "type": "compound",
      "length": 485,
      "dy": -2.2,
      "forest": 0.95,
      "undulation": 0.56,
      "parts": [
        {
          "frac": 0.34,
          "turn": 40,
          "width": 10.2,
          "tightens": true
        },
        {
          "frac": 0.32,
          "turn": -36,
          "width": 10.4
        },
        {
          "frac": 0.34,
          "turn": 30,
          "width": 10.6,
          "opens": true
        }
      ]
    },
    {
      "type": "curve",
      "length": 305,
      "turn": -32,
      "dy": -2.0,
      "width": 10.4,
      "dip": 2.3,
      "dipPos": 0.5,
      "rutDepth": 0.54,
      "forest": 0.85
    },
    {
      "type": "real_hairpin",
      "length": 220,
      "angle": 122,
      "side": 1,
      "dy": 2.6,
      "width": 9.8,
      "apexPos": 0.5,
      "apexWiden": 2.2,
      "forest": 0.9
    },
    {
      "type": "bridge",
      "length": 90,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE KARRI MANJIMUP",
      "style": "steel_arch",
      "accentColor": 8209712
    },
    {
      "type": "curve",
      "length": 320,
      "turn": -44,
      "dy": -2.4,
      "width": 10.2,
      "camber": 2.8,
      "forest": 0.95
    },
    {
      "type": "crest",
      "length": 315,
      "turn": 14,
      "dy": 2.2,
      "width": 10.6,
      "crest": 5.4,
      "crestPos": 0.46,
      "forest": 0.85
    },
    {
      "type": "compound",
      "length": 495,
      "dy": -2.6,
      "forest": 0.9,
      "undulation": 0.58,
      "parts": [
        {
          "frac": 0.35,
          "turn": -40,
          "width": 10.2,
          "tightens": true
        },
        {
          "frac": 0.31,
          "turn": 36,
          "width": 10.4
        },
        {
          "frac": 0.34,
          "turn": -28,
          "width": 10.6,
          "opens": true
        }
      ]
    },
    {
      "type": "curve",
      "length": 310,
      "turn": 36,
      "dy": -1.8,
      "width": 10.4,
      "forest": 0.8
    },
    {
      "type": "crest",
      "length": 300,
      "turn": -10,
      "dy": -1.6,
      "width": 10.6,
      "crest": 4.6,
      "crestPos": 0.5,
      "forest": 0.75
    },
    {
      "type": "straight",
      "length": 260,
      "turn": 0,
      "dy": -0.8,
      "wander": 1.8,
      "width": 10.8,
      "forest": 0.7
    }
  ]
});
}
