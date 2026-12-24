/* ==========================================================
   03_PAISES_Y_TRAMOS/03_espana_asfalto/tramo_6_villanova_de_sau.js
   STAGEMETRY v5.17 — TRAMO DE BOSQUE CMR 04 REALISTA
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "es_ss6",
  "country": "spain",
  "code": "ES // SS6",
  "name": "VILLANOVA DE SAU",
  "subtitle": "4.6 km España • Bosque catalán cerrado de pinos y encinas, asfalto rápido técnico y puente sobre el embalse • Viñedos rurales, muros de piedra y campos abiertos",
  "defaultWeather": "sunset",
  "surface": "tarmac",
  "deepForest": true,
  "biome": "pyrenees_forest",
  "baseHalfWidth": 5.35,
  "targetTimes": {
    "gold": 146,
    "silver": 168,
    "bronze": 195
  },
  "seed": 316,
  "segments": [
    {
      "type": "straight",
      "length": 230,
      "turn": -6,
      "dy": 2.2,
      "wander": 1.2,
      "width": 11.0,
      "forest": 2.4
    },
    {
      "type": "curve",
      "length": 300,
      "turn": -50,
      "dy": 3.0,
      "width": 10.4,
      "tightens": true,
      "camber": 3.2,
      "forest": 2.5,
      "valley": -1,
      "rockCut": 1
    },
    {
      "type": "compound",
      "length": 470,
      "dy": 3.2,
      "forest": 0.55,
      "undulation": 0.42,
      "parts": [
        {
          "frac": 0.34,
          "turn": 42,
          "width": 10.4
        },
        {
          "frac": 0.32,
          "turn": -46,
          "width": 10.2,
          "tightens": true
        },
        {
          "frac": 0.34,
          "turn": 36,
          "width": 10.6,
          "opens": true
        }
      ],
      "valley": -1,
      "rockCut": 1
    },
    {
      "type": "bridge",
      "length": 108,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE EMBALSE DE SAU",
      "style": "hanging_steel",
      "accentColor": 12864296
    },
    {
      "type": "curve",
      "length": 300,
      "turn": 48,
      "dy": -2.4,
      "width": 10.2,
      "camber": -3.2,
      "forest": 2.6
    },
    {
      "type": "real_hairpin",
      "length": 220,
      "angle": 124,
      "side": -1,
      "dy": 3.2,
      "width": 9.8,
      "apexPos": 0.5,
      "apexWiden": 2.2,
      "forest": 2.5
    },
    {
      "type": "straight",
      "length": 260,
      "turn": 8,
      "dy": 1.8,
      "wander": 1.4,
      "width": 10.8,
      "forest": 2.4
    },
    {
      "type": "compound",
      "length": 480,
      "dy": -3.4,
      "forest": 2.6,
      "undulation": 0.4,
      "parts": [
        {
          "frac": 0.35,
          "turn": -44,
          "width": 10.2,
          "tightens": true
        },
        {
          "frac": 0.31,
          "turn": 40,
          "width": 10.2
        },
        {
          "frac": 0.34,
          "turn": -32,
          "width": 10.6,
          "opens": true
        }
      ],
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "curve",
      "length": 310,
      "turn": 46,
      "dy": -2.6,
      "width": 10.2,
      "forest": 0.55,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "real_hairpin",
      "length": 220,
      "angle": 122,
      "side": 1,
      "dy": -2.2,
      "width": 9.8,
      "apexPos": 0.48,
      "apexWiden": 2.1,
      "forest": 2.5,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "curve",
      "length": 300,
      "turn": -38,
      "dy": -1.8,
      "width": 10.6,
      "opens": true,
      "forest": 2.4
    },
    {
      "type": "straight",
      "length": 270,
      "turn": 0,
      "dy": -1.0,
      "wander": 1.0,
      "width": 11.0,
      "forest": 2.3
    }
  ]
});
}
