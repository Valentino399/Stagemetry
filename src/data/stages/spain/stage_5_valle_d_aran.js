/* ==========================================================
   03_PAISES_Y_TRAMOS/03_espana_asfalto/tramo_5_valle_d_aran.js
   STAGEMETRY v5.17 — TRAMO DE BOSQUE CMR 04 REALISTA
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "es_ss5",
  "country": "spain",
  "code": "ES // SS5",
  "name": "VALLE D'ARAN",
  "subtitle": "4.8 km España • Bosque pirenaico cerrado de pinos negros, asfalto abrasivo/desgastado, túnel y horquillas • Viñedos rurales, muros de piedra y campos abiertos",
  "defaultWeather": "day",
  "surface": "tarmac",
  "deepForest": true,
  "biome": "pyrenees_forest",
  "baseHalfWidth": 5.3,
  "targetTimes": {
    "gold": 152,
    "silver": 175,
    "bronze": 203
  },
  "seed": 315,
  "segments": [
    {
      "type": "straight",
      "length": 220,
      "turn": 6,
      "dy": 3.8,
      "wander": 1.4,
      "width": 10.8,
      "forest": 2.4
    },
    {
      "type": "curve",
      "length": 290,
      "turn": 52,
      "dy": 4.4,
      "width": 10.2,
      "tightens": true,
      "camber": -3.2,
      "forest": 2.5,
      "valley": -1,
      "rockCut": 1
    },
    {
      "type": "compound",
      "length": 460,
      "dy": 4.6,
      "forest": 0.55,
      "undulation": 0.42,
      "parts": [
        {
          "frac": 0.34,
          "turn": -44,
          "width": 10.2,
          "tightens": true
        },
        {
          "frac": 0.32,
          "turn": 40,
          "width": 10.0
        },
        {
          "frac": 0.34,
          "turn": -36,
          "width": 10.4
        }
      ],
      "valley": -1,
      "rockCut": 1
    },
    {
      "type": "real_hairpin",
      "length": 225,
      "angle": 128,
      "side": 1,
      "dy": 4.8,
      "width": 9.6,
      "apexPos": 0.48,
      "apexWiden": 2.2,
      "forest": 2.5,
      "valley": -1,
      "rockCut": 1
    },
    {
      "type": "tunnel",
      "length": 190,
      "turn": -10,
      "dy": 2.0,
      "name": "TÚNEL PIRENAICO VIELHA // 190M",
      "style": "stone_portal_amber"
    },
    {
      "type": "curve",
      "length": 300,
      "turn": -48,
      "dy": 3.2,
      "width": 10.2,
      "camber": 3.4,
      "forest": 2.6
    },
    {
      "type": "bridge",
      "length": 94,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE RÍO GARONA",
      "style": "stone_arch",
      "accentColor": 9077368
    },
    {
      "type": "compound",
      "length": 470,
      "dy": -3.8,
      "forest": 2.6,
      "undulation": 0.4,
      "parts": [
        {
          "frac": 0.35,
          "turn": 46,
          "width": 10.0,
          "tightens": true
        },
        {
          "frac": 0.31,
          "turn": -42,
          "width": 10.0
        },
        {
          "frac": 0.34,
          "turn": 34,
          "width": 10.4,
          "opens": true
        }
      ],
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "real_hairpin",
      "length": 220,
      "angle": 124,
      "side": -1,
      "dy": -3.6,
      "width": 9.6,
      "apexPos": 0.5,
      "apexWiden": 2.2,
      "forest": 0.55,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "curve",
      "length": 310,
      "turn": 44,
      "dy": -2.8,
      "width": 10.4,
      "forest": 2.5,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "compound",
      "length": 460,
      "dy": -3.2,
      "forest": 2.6,
      "undulation": 0.38,
      "parts": [
        {
          "frac": 0.34,
          "turn": -40,
          "width": 10.2
        },
        {
          "frac": 0.32,
          "turn": 36,
          "width": 10.2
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
      "length": 290,
      "turn": 36,
      "dy": -2.0,
      "width": 10.6,
      "opens": true,
      "forest": 2.4
    },
    {
      "type": "straight",
      "length": 260,
      "turn": 0,
      "dy": -1.2,
      "wander": 1.0,
      "width": 10.8,
      "forest": 2.3
    }
  ]
});
}
