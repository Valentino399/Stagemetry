/* ==========================================================
   03_PAISES_Y_TRAMOS/06_reino_unido_gales/tramo_2_dylife_clwyedog.js
   STAGEMETRY v5.17 — TRAMO DE BOSQUE CMR 04 REALISTA
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "uk_ss2",
  "country": "uk",
  "code": "UK // SS2",
  "name": "DYLIFE (CLWYEDOG)",
  "subtitle": "5.4 km Reino Unido • Bosque de coníferas de Gales, pista rápida de grava media/ligera, puente y 2 vados • Cercas de piedra y pasos por granjas",
  "defaultWeather": "overcast",
  "surface": "gravel",
  "deepForest": true,
  "biome": "uk_wales_forest",
  "baseHalfWidth": 4.75,
  "fords": [
    {
      "u": 0.28,
      "len": 22,
      "name": "VADO LAGO CLWYEDOG"
    },
    {
      "u": 0.78,
      "len": 24,
      "name": "VADO FORESTAL DYLIFE"
    }
  ],
  "targetTimes": {
    "gold": 174,
    "silver": 200,
    "bronze": 232
  },
  "seed": 612,
  "segments": [
    {
      "type": "straight",
      "length": 230,
      "turn": -8,
      "dy": 2.8,
      "wander": 2.2,
      "width": 10.4,
      "forest": 2.6
    },
    {
      "type": "crest",
      "length": 320,
      "turn": 18,
      "dy": 3.2,
      "width": 10.0,
      "crest": 5.4,
      "crestPos": 0.46,
      "forest": 2.6
    },
    {
      "type": "curve",
      "length": 315,
      "turn": 44,
      "dy": -2.8,
      "width": 9.8,
      "tightens": true,
      "camber": -3.0,
      "forest": 2.6
    },
    {
      "type": "compound",
      "length": 500,
      "dy": 3.2,
      "forest": 2.6,
      "undulation": 0.64,
      "parts": [
        {
          "frac": 0.34,
          "turn": -38,
          "width": 9.8
        },
        {
          "frac": 0.32,
          "turn": 36,
          "width": 9.8,
          "tightens": true
        },
        {
          "frac": 0.34,
          "turn": -30,
          "width": 10.2,
          "opens": true
        }
      ]
    },
    {
      "type": "curve",
      "length": 310,
      "turn": 34,
      "dy": -2.6,
      "width": 10.0,
      "dip": 2.4,
      "dipPos": 0.5,
      "rutDepth": 0.58,
      "forest": 0.55
    },
    {
      "type": "bridge",
      "length": 94,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE PRESA CLWYEDOG",
      "style": "steel_arch",
      "accentColor": 2903614
    },
    {
      "type": "curve",
      "length": 320,
      "turn": -46,
      "dy": 3.0,
      "width": 9.8,
      "camber": 3.4,
      "forest": 2.6
    },
    {
      "type": "real_hairpin",
      "length": 220,
      "angle": 122,
      "side": -1,
      "dy": 3.2,
      "width": 9.4,
      "apexPos": 0.5,
      "apexWiden": 2.0,
      "forest": 2.6
    },
    {
      "type": "crest",
      "length": 330,
      "turn": 14,
      "dy": -2.6,
      "width": 10.2,
      "crest": 5.8,
      "crestPos": 0.48,
      "forest": 2.6
    },
    {
      "type": "compound",
      "length": 510,
      "dy": -3.4,
      "forest": 2.6,
      "undulation": 0.66,
      "parts": [
        {
          "frac": 0.35,
          "turn": 42,
          "width": 9.8,
          "tightens": true
        },
        {
          "frac": 0.31,
          "turn": -36,
          "width": 9.8
        },
        {
          "frac": 0.34,
          "turn": 28,
          "width": 10.2,
          "opens": true
        }
      ]
    },
    {
      "type": "curve",
      "length": 310,
      "turn": -38,
      "dy": 2.4,
      "width": 10.0,
      "forest": 0.55
    },
    {
      "type": "crest",
      "length": 320,
      "turn": 12,
      "dy": -2.2,
      "width": 10.2,
      "crest": 5.2,
      "crestPos": 0.5,
      "forest": 2.5
    },
    {
      "type": "curve",
      "length": 300,
      "turn": 32,
      "dy": -2.0,
      "width": 10.2,
      "dip": 2.2,
      "dipPos": 0.5,
      "rutDepth": 0.56,
      "forest": 2.5
    },
    {
      "type": "curve",
      "length": 290,
      "turn": -28,
      "dy": -1.6,
      "width": 10.4,
      "opens": true,
      "forest": 2.5
    },
    {
      "type": "straight",
      "length": 260,
      "turn": 0,
      "dy": -1.0,
      "wander": 1.8,
      "width": 10.6,
      "forest": 2.4
    }
  ]
});
}
