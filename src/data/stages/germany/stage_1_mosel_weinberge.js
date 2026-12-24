/* ==========================================================
   03_PAISES_Y_TRAMOS/11_alemania_mosela/tramo_1_mosel_weinberge.js
   STAGEMETRY v5.18 — ENTORNO REAL CMR 04/2005
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "de_ss1",
  "country": "germany",
  "code": "DE // SS1",
  "name": "MOSEL WEINBERGE",
  "subtitle": "4.5 km Alemania • Asfalto estrecho entre viñedos en pendiente del Mosela, muros de piedra, campos y bosques",
  "defaultWeather": "day",
  "surface": "tarmac",
  "biome": "germany_mosel",
  "baseHalfWidth": 4.95,
  "targetTimes": {
    "gold": 146,
    "silver": 168,
    "bronze": 195
  },
  "seed": 1111,
  "segments": [
    {
      "type": "straight",
      "length": 215,
      "turn": 6,
      "dy": 2.4,
      "wander": 1.0,
      "width": 10.0,
      "valley": -1,
      "forest": 0.25
    },
    {
      "type": "curve",
      "length": 280,
      "turn": 56,
      "dy": 3.2,
      "width": 9.4,
      "tightens": true,
      "valley": -1,
      "forest": 0.2
    },
    {
      "type": "real_hairpin",
      "length": 215,
      "angle": 130,
      "side": 1,
      "dy": 3.4,
      "width": 9.0,
      "apexPos": 0.5,
      "apexWiden": 2.0,
      "valley": -1,
      "forest": 0.2
    },
    {
      "type": "compound",
      "length": 450,
      "dy": 3.0,
      "valley": -1,
      "forest": 0.35,
      "undulation": 0.36,
      "parts": [
        {
          "frac": 0.34,
          "turn": -48,
          "width": 9.4,
          "tightens": true
        },
        {
          "frac": 0.32,
          "turn": 46,
          "width": 9.4
        },
        {
          "frac": 0.34,
          "turn": -38,
          "width": 9.8
        }
      ]
    },
    {
      "type": "curve",
      "length": 295,
      "turn": -46,
      "dy": 2.2,
      "width": 9.6,
      "forest": 1.85
    },
    {
      "type": "bridge",
      "length": 96,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE DEL RÍO MOSELA",
      "style": "cable_stayed",
      "accentColor": 14213352
    },
    {
      "type": "compound",
      "length": 470,
      "dy": -2.8,
      "forest": 2.1,
      "undulation": 0.38,
      "parts": [
        {
          "frac": 0.35,
          "turn": 46,
          "width": 9.6,
          "tightens": true
        },
        {
          "frac": 0.31,
          "turn": -44,
          "width": 9.6
        },
        {
          "frac": 0.34,
          "turn": 36,
          "width": 10.0,
          "opens": true
        }
      ]
    },
    {
      "type": "real_hairpin",
      "length": 215,
      "angle": 126,
      "side": -1,
      "dy": -2.8,
      "width": 9.0,
      "apexPos": 0.48,
      "apexWiden": 2.0,
      "valley": 1,
      "forest": 0.22
    },
    {
      "type": "curve",
      "length": 300,
      "turn": 50,
      "dy": -2.2,
      "width": 9.6,
      "valley": 1,
      "forest": 0.25
    },
    {
      "type": "compound",
      "length": 460,
      "dy": -2.4,
      "valley": 1,
      "forest": 0.35,
      "undulation": 0.34,
      "parts": [
        {
          "frac": 0.34,
          "turn": -44,
          "width": 9.4
        },
        {
          "frac": 0.32,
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
      "length": 290,
      "turn": 40,
      "dy": -1.6,
      "width": 10.0,
      "forest": 1.6
    },
    {
      "type": "straight",
      "length": 250,
      "turn": 0,
      "dy": -0.8,
      "wander": 0.8,
      "width": 10.2,
      "forest": 0.4
    }
  ]
});
}
