/* ==========================================================
   03_PAISES_Y_TRAMOS/06_reino_unido_gales/tramo_3_cardiff_crossroads.js
   STAGEMETRY v5.34 — ROTONDA RURAL BRITÁNICA CMR 2005 (GALES)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "uk_ss3",
  "country": "uk",
  "code": "UK // SS3",
  "name": "CARDIFF CROSSROADS",
  "subtitle": "4.4 km Gales • Rotonda rural británica hacia pueblo y granjas, bosque húmedo y puente de piedra",
  "defaultWeather": "overcast",
  "surface": "gravel",
  "biome": "uk_wales_forest",
  "baseHalfWidth": 5.05,
  "targetTimes": {
    "gold": 144,
    "silver": 166,
    "bronze": 192
  },
  "seed": 6033,
  "segments": [
    {
      "type": "straight",
      "length": 240,
      "turn": 4,
      "dy": 1.2,
      "wander": 0.7,
      "width": 10.2,
      "forest": 0.9
    },
    {
      "type": "curve",
      "length": 230,
      "turn": -42,
      "dy": 1.8,
      "width": 9.8,
      "forest": 0.85
    },
    {
      "type": "straight",
      "length": 195,
      "turn": 0,
      "dy": 0.4,
      "wander": 0.4,
      "width": 10.2,
      "forest": 0.25
    },
    {
      "type": "roundabout",
      "length": 180,
      "radius": 22,
      "width": 10.2,
      "approachLen": 38,
      "exitLen": 42,
      "exit": "left",
      "theme": "european_fields",
      "name": "CARDIFF RURAL ROUNDABOUT"
    },
    {
      "type": "straight",
      "length": 260,
      "turn": 6,
      "dy": 2.0,
      "wander": 0.7,
      "width": 10.0,
      "forest": 0.7
    },
    {
      "type": "bridge",
      "length": 120,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE RÍO TAFF // 120M",
      "style": "stone_arch"
    },
    {
      "type": "compound",
      "length": 480,
      "dy": 3.4,
      "forest": 1.15,
      "parts": [
        {
          "frac": 0.34,
          "turn": 48,
          "width": 9.6,
          "tightens": true
        },
        {
          "frac": 0.32,
          "turn": -44,
          "width": 9.6
        },
        {
          "frac": 0.34,
          "turn": 34,
          "width": 9.8
        }
      ]
    },
    {
      "type": "straight",
      "length": 240,
      "turn": -4,
      "dy": -1.6,
      "wander": 0.6,
      "width": 10.0,
      "forest": 0.8
    },
    {
      "type": "curve",
      "length": 230,
      "turn": 56,
      "dy": 1.2,
      "width": 9.6,
      "junction": true,
      "forest": 0.45
    },
    {
      "type": "s_bends",
      "length": 430,
      "turn": -14,
      "amp": 26,
      "cycles": 2,
      "dy": 1.4,
      "width": 9.8,
      "forest": 0.95
    },
    {
      "type": "straight",
      "length": 280,
      "turn": 0,
      "dy": -0.8,
      "wander": 0.6,
      "width": 10.2,
      "forest": 0.6
    }
  ]
});
}
