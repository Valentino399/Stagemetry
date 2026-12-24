/* ==========================================================
   03_PAISES_Y_TRAMOS/03_espana_asfalto/tramo_7_coll_teixeta.js
   STAGEMETRY v5.24 — TRAMO CMR 2005 (BLOQUES A + B + C)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "es_ss7",
  "country": "spain",
  "code": "ES // SS7",
  "name": "COLL DE LA TEIXETA",
  "subtitle": "4.6 km España • Cornisa con precipicio real al lago, muros altos de piedra con musgo, desvío y túnel de roca",
  "defaultWeather": "sunset",
  "surface": "tarmac",
  "biome": "pyrenees_forest",
  "baseHalfWidth": 4.95,
  "waterLevelOffset": 14.0,
  "targetTimes": {
    "gold": 152,
    "silver": 175,
    "bronze": 203
  },
  "seed": 317,
  "segments": [
    {
      "type": "straight",
      "length": 215,
      "turn": 6,
      "dy": 3.4,
      "wander": 1.0,
      "width": 10.2,
      "valley": -1,
      "rockCut": 1,
      "forest": 1.4
    },
    {
      "type": "curve",
      "length": 285,
      "turn": 50,
      "dy": 4.2,
      "width": 9.6,
      "tightens": true,
      "valley": -1,
      "rockCut": 1,
      "forest": 1.6
    },
    {
      "type": "compound",
      "length": 450,
      "dy": 4.2,
      "valley": -1,
      "rockCut": 1,
      "forest": 1.8,
      "undulation": 0.36,
      "parts": [
        {
          "frac": 0.34,
          "turn": -44,
          "width": 9.4,
          "tightens": true
        },
        {
          "frac": 0.32,
          "turn": 42,
          "width": 9.4
        },
        {
          "frac": 0.34,
          "turn": -36,
          "width": 9.8
        }
      ]
    },
    {
      "type": "real_hairpin",
      "length": 220,
      "angle": 126,
      "side": 1,
      "dy": 4.6,
      "width": 9.2,
      "apexPos": 0.48,
      "apexWiden": 2.2,
      "valley": -1,
      "rockCut": 1,
      "forest": 1.5
    },
    {
      "type": "tunnel",
      "length": 175,
      "turn": -8,
      "dy": 1.4,
      "style": "raw_rock",
      "rockTone": "warm",
      "name": "TÚNEL ROCA TEIXETA // 175M"
    },
    {
      "type": "curve",
      "length": 195,
      "turn": -84,
      "dy": 2.4,
      "width": 9.4,
      "tightens": true,
      "junction": true,
      "rockCut": 1,
      "forest": 1.4
    },
    {
      "type": "straight",
      "length": 225,
      "turn": 4,
      "dy": -1.8,
      "wander": 0.8,
      "width": 9.8,
      "valley": 1,
      "rockCut": -1,
      "forest": 1.5
    },
    {
      "type": "bridge",
      "length": 94,
      "turn": 0,
      "dy": 0.0,
      "style": "stone_arch",
      "accentColor": 9865328,
      "name": "PUENTE DE PIEDRA TEIXETA"
    },
    {
      "type": "compound",
      "length": 470,
      "dy": -3.6,
      "valley": 1,
      "rockCut": -1,
      "forest": 1.7,
      "undulation": 0.38,
      "parts": [
        {
          "frac": 0.35,
          "turn": 46,
          "width": 9.4,
          "tightens": true
        },
        {
          "frac": 0.31,
          "turn": -42,
          "width": 9.4
        },
        {
          "frac": 0.34,
          "turn": 34,
          "width": 9.8,
          "opens": true
        }
      ]
    },
    {
      "type": "real_hairpin",
      "length": 220,
      "angle": 124,
      "side": -1,
      "dy": -3.4,
      "width": 9.2,
      "apexPos": 0.5,
      "apexWiden": 2.2,
      "valley": 1,
      "rockCut": -1,
      "forest": 1.6
    },
    {
      "type": "curve",
      "length": 295,
      "turn": 44,
      "dy": -2.4,
      "width": 9.6,
      "valley": -1,
      "rockCut": 1,
      "forest": 1.5
    },
    {
      "type": "curve",
      "length": 285,
      "turn": -36,
      "dy": -1.8,
      "width": 10.0,
      "valley": -1,
      "opens": true,
      "forest": 1.3
    },
    {
      "type": "straight",
      "length": 250,
      "turn": 0,
      "dy": -1.0,
      "wander": 0.8,
      "width": 10.4,
      "forest": 1.2
    }
  ]
});
}
