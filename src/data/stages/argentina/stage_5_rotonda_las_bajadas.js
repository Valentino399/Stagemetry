/* ==========================================================
   03_PAISES_Y_TRAMOS/05_argentina_sierras/tramo_5_rotonda_las_bajadas.js
   STAGEMETRY v5.34 — TRAMO CON ROTONDAS RURALES DE RIPIO (CÓRDOBA)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "ar_ss5",
  "country": "argentina",
  "code": "AR // SS5",
  "name": "ROTONDA LAS BAJADAS",
  "subtitle": "4.5 km Sierras de Córdoba • Rotonda rural de ripio de 4 salidas, vado serrano, caserío y curvas rápidas",
  "defaultWeather": "day",
  "surface": "gravel",
  "baseHalfWidth": 5.3,
  "targetTimes": {
    "gold": 146,
    "silver": 168,
    "bronze": 195
  },
  "seed": 5055,
  "fords": [
    {
      "u": 0.62,
      "len": 24,
      "name": "VADO ARROYO LAS BAJADAS"
    }
  ],
  "segments": [
    {
      "type": "straight",
      "length": 260,
      "turn": 4,
      "dy": 1.5,
      "wander": 0.8,
      "width": 10.8,
      "forest": 0.25
    },
    {
      "type": "curve",
      "length": 240,
      "turn": 34,
      "dy": 2.4,
      "width": 10.6,
      "forest": 0.3
    },
    {
      "type": "straight",
      "length": 190,
      "turn": 0,
      "dy": 0.6,
      "wander": 0.4,
      "width": 10.8,
      "forest": 0.15
    },
    {
      "type": "roundabout",
      "length": 160,
      "radius": 22,
      "width": 10.6,
      "approachLen": 38,
      "exitLen": 42,
      "exit": "right",
      "theme": "rural_dirt",
      "name": "ROTONDA LAS BAJADAS (RIPIO)"
    },
    {
      "type": "straight",
      "length": 250,
      "turn": -6,
      "dy": 2.2,
      "wander": 0.8,
      "width": 10.4,
      "forest": 0.35
    },
    {
      "type": "compound",
      "length": 480,
      "dy": 4.2,
      "forest": 0.45,
      "parts": [
        {
          "frac": 0.35,
          "turn": -44,
          "width": 10.0,
          "tightens": true
        },
        {
          "frac": 0.32,
          "turn": 38,
          "width": 10.2
        },
        {
          "frac": 0.33,
          "turn": -28,
          "width": 10.4
        }
      ]
    },
    {
      "type": "jump",
      "length": 220,
      "turn": 6,
      "dy": -1.5,
      "crest": 4.2,
      "width": 10.6,
      "forest": 0.3
    },
    {
      "type": "straight",
      "length": 240,
      "turn": 0,
      "dy": -2.4,
      "wander": 0.6,
      "width": 10.8,
      "forest": 0.25
    },
    {
      "type": "curve",
      "length": 260,
      "turn": -48,
      "dy": 1.6,
      "width": 10.2,
      "junction": true,
      "forest": 0.3
    },
    {
      "type": "straight",
      "length": 220,
      "turn": 0,
      "dy": 0.4,
      "wander": 0.5,
      "width": 10.6,
      "forest": 0.18
    },
    {
      "type": "roundabout",
      "length": 170,
      "radius": 21,
      "width": 10.4,
      "approachLen": 36,
      "exitLen": 40,
      "exit": "straight",
      "theme": "rural_dirt",
      "name": "ROTONDA SAN AGUSTÍN RURAL"
    },
    {
      "type": "s_bends",
      "length": 440,
      "turn": 16,
      "amp": 26,
      "cycles": 2,
      "dy": 2.5,
      "width": 10.2,
      "forest": 0.4
    },
    {
      "type": "curve",
      "length": 250,
      "turn": 42,
      "dy": -1.2,
      "width": 10.4,
      "forest": 0.35
    },
    {
      "type": "straight",
      "length": 280,
      "turn": -4,
      "dy": -0.8,
      "wander": 0.6,
      "width": 10.8,
      "forest": 0.25
    }
  ]
});
}
