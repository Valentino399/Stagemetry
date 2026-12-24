/* ==========================================================
   03_PAISES_Y_TRAMOS/03_espana_asfalto/tramo_8_riudecanyes_interchange.js
   STAGEMETRY v5.34 — ROTONDA GIRO LARGO RIUDECANYES + INTERCAMBIADOR 2 NIVELES BAJO PUENTE
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "es_ss8",
  "country": "spain",
  "code": "ES // SS8",
  "name": "RIUDECANYES 360 INTERCHANGE",
  "subtitle": "4.9 km Cataluña • Rotonda giro largo estilo Riudecanyes + Intercambiador de 2 niveles bajo puente de autopista",
  "defaultWeather": "day",
  "surface": "tarmac",
  "baseHalfWidth": 5.5,
  "targetTimes": {
    "gold": 148,
    "silver": 170,
    "bronze": 196
  },
  "seed": 3088,
  "segments": [
    {
      "type": "straight",
      "length": 260,
      "turn": 0,
      "dy": 1.0,
      "wander": 0.4,
      "width": 11.2,
      "forest": 0.14
    },
    {
      "type": "curve",
      "length": 230,
      "turn": -38,
      "dy": 1.2,
      "width": 10.8,
      "forest": 0.18
    },
    {
      "type": "straight",
      "length": 200,
      "turn": 0,
      "dy": 0.3,
      "wander": 0.3,
      "width": 11.2,
      "forest": 0.1
    },
    {
      "type": "roundabout",
      "length": 220,
      "radius": 24,
      "width": 11.2,
      "approachLen": 40,
      "exitLen": 44,
      "exit": "donut",
      "theme": "urban_plaza",
      "name": "ROTONDA RIUDECANYES // GIRO LARGO"
    },
    {
      "type": "straight",
      "length": 280,
      "turn": 8,
      "dy": 1.8,
      "wander": 0.5,
      "width": 11.0,
      "forest": 0.2
    },
    {
      "type": "compound",
      "length": 480,
      "dy": 2.6,
      "forest": 0.24,
      "parts": [
        {
          "frac": 0.34,
          "turn": 54,
          "width": 10.6,
          "tightens": true
        },
        {
          "frac": 0.32,
          "turn": -42,
          "width": 10.6
        },
        {
          "frac": 0.34,
          "turn": 36,
          "width": 10.8
        }
      ]
    },
    {
      "type": "straight",
      "length": 250,
      "turn": -6,
      "dy": -1.4,
      "wander": 0.4,
      "width": 11.0,
      "forest": 0.16
    },
    {
      "type": "curve",
      "length": 220,
      "turn": -44,
      "dy": 0.6,
      "width": 10.8,
      "forest": 0.16
    },
    {
      "type": "straight",
      "length": 210,
      "turn": 0,
      "dy": 0.2,
      "wander": 0.2,
      "width": 11.4,
      "forest": 0.08
    },
    {
      "type": "roundabout",
      "length": 210,
      "radius": 26,
      "width": 11.4,
      "approachLen": 42,
      "exitLen": 46,
      "exit": "straight",
      "theme": "overpass_interchange",
      "overpass": true,
      "overpassAngleDeg": 90,
      "name": "INTERCAMBIADOR SALOU // BAJO AUTOPISTA"
    },
    {
      "type": "straight",
      "length": 270,
      "turn": 6,
      "dy": 1.4,
      "wander": 0.4,
      "width": 11.0,
      "forest": 0.18
    },
    {
      "type": "s_bends",
      "length": 440,
      "turn": -18,
      "amp": 26,
      "cycles": 2,
      "dy": -1.2,
      "width": 10.8,
      "forest": 0.22
    },
    {
      "type": "straight",
      "length": 290,
      "turn": 0,
      "dy": -0.6,
      "wander": 0.4,
      "width": 11.2,
      "forest": 0.14
    }
  ]
});
}
