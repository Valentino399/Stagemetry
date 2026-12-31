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
  "subtitle": "3.7 km Cataluña • Rotonda giro largo estilo Riudecanyes + Intercambiador de 2 niveles bajo puente de autopista",
  "defaultWeather": "day",
  "surface": "tarmac",
  "baseHalfWidth": 4.2,
  "targetTimes": {
    "gold": 170,
    "silver": 195,
    "bronze": 225
  },
  "seed": 3088,
  "segments": [
    {
      "type": "straight",
      "length": 172,
      "turn": 0,
      "dy": 2.5,
      "wander": 0.9,
      "width": 8.02,
      "forest": 0.9,
      "rutDepth": 0.18,
      "gripVar": 0.99
    },
    {
      "type": "curve",
      "length": 145,
      "turn": -46,
      "dy": -2.7,
      "width": 7.08,
      "entry": 0.3,
      "exit": 0.26,
      "tightens": true,
      "forest": 1.05,
      "rutDepth": 0.17,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 146,
      "turn": 91,
      "dy": 1.2,
      "width": 7.33,
      "entry": 0.22,
      "exit": 0.26,
      "tightens": true,
      "forest": 1.11,
      "rutDepth": 0.19
    },
    {
      "type": "curve",
      "length": 237,
      "turn": -38.2,
      "dy": 0.7,
      "width": 7.15,
      "wander": 0,
      "forest": 1.04,
      "rutDepth": 0.18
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
      "length": 175,
      "turn": 0,
      "dy": 0.4,
      "wander": 1.1,
      "width": 7.95,
      "forest": 0.86,
      "rutDepth": 0.19,
      "gripVar": 0.98
    },
    {
      "type": "compound",
      "length": 282,
      "dy": -7.8,
      "parts": [
        {
          "frac": 0.51,
          "turn": -46,
          "width": 7.87,
          "tightens": true
        },
        {
          "frac": 0.49,
          "turn": 52,
          "width": 7.64,
          "camber": -0.4
        }
      ],
      "forest": 1.14,
      "rutDepth": 0.21,
      "rockCut": -1
    },
    {
      "type": "crest",
      "length": 208,
      "turn": -22,
      "dy": 5.9,
      "crest": 5.9,
      "crestPos": 0.45,
      "width": 6.97,
      "forest": 0.7,
      "rutDepth": 0.17,
      "gripVar": 0.99,
      "valley": -1
    },
    {
      "type": "real_hairpin",
      "length": 170,
      "angle": 168,
      "side": 1,
      "dy": 8.0,
      "width": 6.81,
      "apexPos": 0.45,
      "apexWiden": 1.05,
      "camber": 3.6,
      "forest": 0.53,
      "rutDepth": 0.2,
      "gripVar": 0.98,
      "valley": 1
    },
    {
      "type": "straight",
      "length": 124,
      "turn": 0,
      "dy": 6.9,
      "width": 7.61,
      "wander": 0.6,
      "forest": 0.85,
      "rutDepth": 0.16,
      "gripVar": 0.97
    },
    {
      "type": "real_hairpin",
      "length": 148,
      "angle": 170,
      "side": -1,
      "dy": 4.5,
      "width": 6.97,
      "apexPos": 0.56,
      "apexWiden": 1.28,
      "camber": -2.4,
      "forest": 0.83,
      "rutDepth": 0.15,
      "gripVar": 0.98,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 115,
      "turn": 64,
      "dy": 6.0,
      "width": 7.89,
      "entry": 0.21,
      "exit": 0.28,
      "tightens": true,
      "forest": 0.99,
      "rutDepth": 0.16,
      "gripVar": 0.96
    },
    {
      "type": "curve",
      "length": 226,
      "turn": -39.1,
      "dy": -1.7,
      "width": 7.65,
      "wander": 0,
      "forest": 1.09,
      "rutDepth": 0.19,
      "rockCut": -1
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
      "length": 144,
      "turn": 0,
      "dy": -0.3,
      "wander": 1.3,
      "width": 7.41,
      "forest": 1.08,
      "rutDepth": 0.18,
      "gripVar": 0.96
    },
    {
      "type": "compound",
      "length": 408,
      "dy": 8.5,
      "parts": [
        {
          "frac": 0.32,
          "turn": -46,
          "width": 6.84
        },
        {
          "frac": 0.29,
          "turn": 55,
          "width": 7.98,
          "opens": true
        },
        {
          "frac": 0.3,
          "turn": -51,
          "width": 7.48,
          "tightens": true,
          "camber": 0.6
        }
      ],
      "forest": 0.97,
      "rutDepth": 0.2,
      "gripVar": 0.94,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 142,
      "turn": 88,
      "dy": 1.6,
      "width": 8.21,
      "entry": 0.26,
      "exit": 0.27,
      "tightens": true,
      "camber": 3.7,
      "forest": 1.17,
      "rutDepth": 0.17,
      "gripVar": 0.99
    },
    {
      "type": "curve",
      "length": 121,
      "turn": -81,
      "dy": 8.6,
      "width": 7.0,
      "entry": 0.27,
      "exit": 0.19,
      "tightens": true,
      "camber": 2.8,
      "forest": 0.53,
      "rutDepth": 0.21,
      "gripVar": 0.94
    },
    {
      "type": "curve",
      "length": 152,
      "turn": 29.8,
      "dy": -0.3,
      "width": 7.85,
      "wander": 0,
      "forest": 0.94,
      "rutDepth": 0.18,
      "gripVar": 0.97
    }
  ]
});
}
