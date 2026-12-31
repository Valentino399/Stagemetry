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
  "subtitle": "3.1 km Gales • Rotonda rural británica hacia pueblo y granjas, bosque húmedo y puente de piedra",
  "defaultWeather": "overcast",
  "surface": "gravel",
  "biome": "uk_wales_forest",
  "baseHalfWidth": 4.2,
  "targetTimes": {
    "gold": 166,
    "silver": 191,
    "bronze": 221
  },
  "seed": 6033,
  "segments": [
    {
      "type": "straight",
      "length": 161,
      "turn": 0,
      "dy": -1.1,
      "wander": 0.9,
      "width": 6.99,
      "forest": 2.89,
      "rutDepth": 0.65,
      "gripVar": 0.89,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 122,
      "turn": -46,
      "dy": -0.7,
      "width": 6.91,
      "entry": 0.28,
      "exit": 0.24,
      "opens": true,
      "camber": -2.3,
      "forest": 2.49,
      "rutDepth": 0.56
    },
    {
      "type": "curve",
      "length": 147,
      "turn": 81,
      "dy": -3.2,
      "width": 7.81,
      "entry": 0.29,
      "exit": 0.32,
      "tightens": true,
      "forest": 2.26,
      "rutDepth": 0.65
    },
    {
      "type": "curve",
      "length": 244,
      "turn": -29.8,
      "dy": 0.8,
      "width": 7.75,
      "wander": 0,
      "forest": 2.48,
      "rutDepth": 0.62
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
      "length": 165,
      "turn": 0,
      "dy": -1.9,
      "wander": 0.8,
      "width": 7.58,
      "forest": 2.5,
      "rutDepth": 0.49,
      "gripVar": 0.89
    },
    {
      "type": "jump",
      "length": 198,
      "turn": 7,
      "dy": -3.6,
      "crest": 5.0,
      "crestPos": 0.46,
      "width": 6.99,
      "forest": 2.65,
      "rutDepth": 0.53,
      "gripVar": 0.87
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
      "type": "curve",
      "length": 140,
      "turn": -53,
      "dy": -6.3,
      "width": 7.67,
      "entry": 0.23,
      "exit": 0.28,
      "camber": 2.3,
      "forest": 2.31,
      "rutDepth": 0.61,
      "rockCut": 1
    },
    {
      "type": "s_bends",
      "length": 343,
      "amp": 44,
      "cycles": 3,
      "turn": 11,
      "dy": 3.3,
      "width": 6.76,
      "forest": 2.4,
      "rutDepth": 0.64,
      "gripVar": 0.84
    },
    {
      "type": "straight",
      "length": 145,
      "turn": 0,
      "dy": 2.2,
      "wander": 0.9,
      "width": 6.7,
      "forest": 2.39,
      "rutDepth": 0.62,
      "gripVar": 0.86
    },
    {
      "type": "real_hairpin",
      "length": 147,
      "angle": 172,
      "side": 1,
      "dy": 5.0,
      "width": 7.05,
      "apexPos": 0.58,
      "apexWiden": 1.1,
      "camber": -0.4,
      "forest": 2.35,
      "rutDepth": 0.6,
      "gripVar": 0.87
    },
    {
      "type": "straight",
      "length": 132,
      "turn": 0,
      "dy": 4.7,
      "width": 6.92,
      "wander": 0.9,
      "forest": 2.53,
      "rutDepth": 0.49,
      "rockCut": -1
    },
    {
      "type": "real_hairpin",
      "length": 157,
      "angle": 145,
      "side": -1,
      "dy": 4.5,
      "width": 6.98,
      "apexPos": 0.49,
      "apexWiden": 1.09,
      "camber": 2.5,
      "forest": 2.34,
      "rutDepth": 0.52,
      "gripVar": 0.92
    },
    {
      "type": "jump",
      "length": 239,
      "turn": 3,
      "dy": -2.9,
      "crest": 6.2,
      "crestPos": 0.48,
      "width": 7.95,
      "forest": 2.41,
      "rutDepth": 0.61,
      "gripVar": 0.82
    },
    {
      "type": "straight",
      "length": 244,
      "turn": 4.2,
      "dy": -1.1,
      "width": 7.46,
      "wander": 0.6,
      "forest": 2.54,
      "rutDepth": 0.52,
      "gripVar": 0.84
    }
  ]
});
}
