/* ==========================================================
   03_PAISES_Y_TRAMOS/11_alemania_mosela/tramo_3_panzerplatte_kreuzung.js
   STAGEMETRY v5.24 — TRAMO CMR 2005 (BLOQUES A + B + C)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "de_ss3",
  "country": "germany",
  "code": "DE // SS3",
  "name": "HUNSRÜCK KREUZUNG",
  "subtitle": "4.6 km Alemania • Cruces de ruta en T/Y, campos de trigo dorado, torres de alta tensión y muros de piedra",
  "defaultWeather": "overcast",
  "surface": "tarmac",
  "biome": "germany_mosel",
  "baseHalfWidth": 5.0,
  "targetTimes": {
    "gold": 144,
    "silver": 166,
    "bronze": 192
  },
  "seed": 1113,
  "segments": [
    {
      "type": "straight",
      "length": 240,
      "turn": 0,
      "dy": 1.2,
      "wander": 0.6,
      "width": 10.6,
      "forest": 0.15
    },
    {
      "type": "curve",
      "length": 195,
      "turn": -88,
      "dy": 1.4,
      "width": 9.4,
      "tightens": true,
      "junction": true,
      "forest": 0.18
    },
    {
      "type": "straight",
      "length": 260,
      "turn": 4,
      "dy": 1.8,
      "wander": 0.8,
      "width": 9.6,
      "forest": 0.2
    },
    {
      "type": "compound",
      "length": 440,
      "dy": 2.4,
      "forest": 0.25,
      "undulation": 0.3,
      "parts": [
        {
          "frac": 0.34,
          "turn": 46,
          "width": 9.6,
          "tightens": true
        },
        {
          "frac": 0.32,
          "turn": -42,
          "width": 9.6
        },
        {
          "frac": 0.34,
          "turn": 34,
          "width": 10.0
        }
      ]
    },
    {
      "type": "curve",
      "length": 195,
      "turn": 86,
      "dy": 1.2,
      "width": 9.4,
      "tightens": true,
      "junction": true,
      "forest": 0.22
    },
    {
      "type": "straight",
      "length": 250,
      "turn": -4,
      "dy": -1.4,
      "wander": 0.8,
      "width": 10.2,
      "forest": 1.65
    },
    {
      "type": "bridge",
      "length": 92,
      "turn": 0,
      "dy": 0.0,
      "style": "steel_arch",
      "accentColor": 3101254,
      "name": "PUENTE DE ACERO NAHE"
    },
    {
      "type": "real_hairpin",
      "length": 215,
      "angle": 124,
      "side": -1,
      "dy": 2.6,
      "width": 9.2,
      "apexPos": 0.5,
      "apexWiden": 2.0,
      "rockCut": 1,
      "valley": -1,
      "forest": 0.3
    },
    {
      "type": "compound",
      "length": 460,
      "dy": -2.2,
      "valley": -1,
      "rockCut": 1,
      "forest": 0.35,
      "undulation": 0.32,
      "parts": [
        {
          "frac": 0.35,
          "turn": -44,
          "width": 9.6,
          "tightens": true
        },
        {
          "frac": 0.31,
          "turn": 40,
          "width": 9.6
        },
        {
          "frac": 0.34,
          "turn": -32,
          "width": 10.0,
          "opens": true
        }
      ]
    },
    {
      "type": "curve",
      "length": 195,
      "turn": 88,
      "dy": -1.0,
      "width": 9.4,
      "tightens": true,
      "junction": true,
      "forest": 0.18
    },
    {
      "type": "straight",
      "length": 250,
      "turn": 4,
      "dy": -1.2,
      "wander": 0.6,
      "width": 10.4,
      "forest": 0.18
    },
    {
      "type": "curve",
      "length": 285,
      "turn": -48,
      "dy": -1.4,
      "width": 9.8,
      "forest": 1.5
    },
    {
      "type": "curve",
      "length": 270,
      "turn": 38,
      "dy": -1.0,
      "width": 10.2,
      "opens": true,
      "forest": 0.25
    },
    {
      "type": "straight",
      "length": 260,
      "turn": 0,
      "dy": -0.6,
      "wander": 0.5,
      "width": 10.6,
      "forest": 0.2
    }
  ]
});
}
