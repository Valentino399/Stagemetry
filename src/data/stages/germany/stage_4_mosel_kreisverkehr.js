/* ==========================================================
   03_PAISES_Y_TRAMOS/11_alemania_mosela/tramo_4_mosel_kreisverkehr.js
   STAGEMETRY v5.34 — TRAMO CMR 2005 CON 2 ROTONDAS RURALES EUROPEAS
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "de_ss4",
  "country": "germany",
  "code": "DE // SS4",
  "name": "MOSEL KREISVERKEHR",
  "subtitle": "4.7 km Alemania • 2 rotondas rurales de 4 salidas (pueblo, campos de trigo y rutas vecinales)",
  "defaultWeather": "day",
  "surface": "tarmac",
  "biome": "germany_mosel",
  "baseHalfWidth": 5.1,
  "targetTimes": {
    "gold": 145,
    "silver": 167,
    "bronze": 193
  },
  "seed": 1114,
  "segments": [
    {
      "type": "straight",
      "length": 260,
      "turn": 0,
      "dy": 1.0,
      "wander": 0.5,
      "width": 10.4,
      "forest": 0.12
    },
    {
      "type": "curve",
      "length": 220,
      "turn": 36,
      "dy": 1.4,
      "width": 10.0,
      "forest": 0.16
    },
    {
      "type": "straight",
      "length": 210,
      "turn": 0,
      "dy": 0.4,
      "wander": 0.3,
      "width": 10.4,
      "forest": 0.1
    },
    {
      "type": "roundabout",
      "length": 180,
      "radius": 23,
      "width": 10.4,
      "approachLen": 38,
      "exitLen": 42,
      "exit": "right",
      "theme": "european_fields",
      "name": "KREISVERKEHR DORF // PUEBLO Y CAMPOS"
    },
    {
      "type": "straight",
      "length": 290,
      "turn": -4,
      "dy": 1.8,
      "wander": 0.5,
      "width": 10.2,
      "forest": 0.18
    },
    {
      "type": "compound",
      "length": 470,
      "dy": 2.4,
      "forest": 0.25,
      "parts": [
        {
          "frac": 0.35,
          "turn": -52,
          "width": 9.8,
          "tightens": true
        },
        {
          "frac": 0.3,
          "turn": 38,
          "width": 9.8
        },
        {
          "frac": 0.35,
          "turn": -30,
          "width": 10.0
        }
      ]
    },
    {
      "type": "straight",
      "length": 260,
      "turn": 4,
      "dy": -1.2,
      "wander": 0.4,
      "width": 10.2,
      "forest": 0.22
    },
    {
      "type": "curve",
      "length": 220,
      "turn": 62,
      "dy": 0.8,
      "width": 9.6,
      "junction": true,
      "forest": 0.18
    },
    {
      "type": "straight",
      "length": 210,
      "turn": 0,
      "dy": 0.4,
      "wander": 0.3,
      "width": 10.4,
      "forest": 0.12
    },
    {
      "type": "roundabout",
      "length": 195,
      "radius": 22,
      "width": 10.4,
      "approachLen": 38,
      "exitLen": 42,
      "exit": "left",
      "theme": "european_fields",
      "name": "KREISVERKEHR WEINBERGE // 3ª SALIDA"
    },
    {
      "type": "straight",
      "length": 260,
      "turn": -6,
      "dy": 1.6,
      "wander": 0.4,
      "width": 10.2,
      "forest": 0.35
    },
    {
      "type": "s_bends",
      "length": 440,
      "turn": 12,
      "amp": 24,
      "cycles": 2,
      "dy": -1.4,
      "width": 10.0,
      "forest": 0.3
    },
    {
      "type": "straight",
      "length": 290,
      "turn": 0,
      "dy": -0.6,
      "wander": 0.4,
      "width": 10.4,
      "forest": 0.18
    }
  ]
});
}
