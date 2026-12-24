/* ==========================================================
   03_PAISES_Y_TRAMOS/10_grecia_acropolis/tramo_1_embesos.js
   STAGEMETRY v5.18 — ENTORNO REAL CMR 04/2005
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "gr_ss1",
  "country": "greece",
  "code": "GR // SS1",
  "name": "EMBESOS",
  "subtitle": "4.6 km Grecia • Montaña árida y rocosa, tierra rota con piedras, barrancos, vegetación baja y aldeas de piedra",
  "defaultWeather": "day",
  "surface": "gravel",
  "biome": "greece_arid",
  "baseHalfWidth": 5.05,
  "targetTimes": {
    "gold": 162,
    "silver": 186,
    "bronze": 216
  },
  "seed": 1011,
  "segments": [
    {
      "type": "straight",
      "length": 210,
      "turn": 6,
      "dy": 3.4,
      "wander": 2.2,
      "width": 10.4,
      "rutDepth": 0.56,
      "forest": 0.35
    },
    {
      "type": "curve",
      "length": 300,
      "turn": 50,
      "dy": 4.2,
      "width": 9.8,
      "tightens": true,
      "valley": -1,
      "rockCut": 1,
      "forest": 0.3
    },
    {
      "type": "compound",
      "length": 470,
      "dy": 4.4,
      "valley": -1,
      "rockCut": 1,
      "forest": 0.3,
      "undulation": 0.56,
      "parts": [
        {
          "frac": 0.34,
          "turn": -44,
          "width": 9.8,
          "tightens": true
        },
        {
          "frac": 0.32,
          "turn": 42,
          "width": 9.6
        },
        {
          "frac": 0.34,
          "turn": -36,
          "width": 10.0
        }
      ]
    },
    {
      "type": "real_hairpin",
      "length": 225,
      "angle": 130,
      "side": 1,
      "dy": 4.6,
      "width": 9.2,
      "apexPos": 0.48,
      "apexWiden": 2.2,
      "valley": -1,
      "rockCut": 1,
      "forest": 0.25
    },
    {
      "type": "curve",
      "length": 310,
      "turn": -48,
      "dy": 3.2,
      "width": 9.8,
      "valley": 1,
      "rockCut": -1,
      "rutDepth": 0.6,
      "forest": 0.3
    },
    {
      "type": "bridge",
      "length": 92,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE DE PIEDRA EMBESOS",
      "style": "stone_arch",
      "accentColor": 11707790
    },
    {
      "type": "compound",
      "length": 480,
      "dy": -3.8,
      "valley": 1,
      "rockCut": -1,
      "forest": 0.3,
      "undulation": 0.58,
      "parts": [
        {
          "frac": 0.35,
          "turn": 46,
          "width": 9.6,
          "tightens": true
        },
        {
          "frac": 0.31,
          "turn": -42,
          "width": 9.8
        },
        {
          "frac": 0.34,
          "turn": 34,
          "width": 10.2,
          "opens": true
        }
      ]
    },
    {
      "type": "real_hairpin",
      "length": 220,
      "angle": 126,
      "side": -1,
      "dy": -3.6,
      "width": 9.2,
      "apexPos": 0.5,
      "apexWiden": 2.2,
      "valley": 1,
      "rockCut": -1,
      "forest": 0.25
    },
    {
      "type": "curve",
      "length": 310,
      "turn": 46,
      "dy": -2.8,
      "width": 10.0,
      "valley": -1,
      "rockCut": 1,
      "rutDepth": 0.58,
      "forest": 0.3
    },
    {
      "type": "compound",
      "length": 470,
      "dy": -3.0,
      "valley": -1,
      "forest": 0.35,
      "undulation": 0.54,
      "parts": [
        {
          "frac": 0.34,
          "turn": -42,
          "width": 9.8
        },
        {
          "frac": 0.32,
          "turn": 38,
          "width": 9.8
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
      "length": 300,
      "turn": 38,
      "dy": -2.0,
      "width": 10.2,
      "opens": true,
      "forest": 0.35
    },
    {
      "type": "straight",
      "length": 250,
      "turn": 0,
      "dy": -1.2,
      "wander": 1.6,
      "width": 10.4,
      "forest": 0.35
    }
  ]
});
}
