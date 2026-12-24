/* ==========================================================
   03_PAISES_Y_TRAMOS/12_circuitos/circuito_4_ardenas.js
   STAGEMETRY v5.119 — CIRCUITO DE LAS ARDENAS (CLOCKWISE + CATCH FENCE)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
    "id": "cr_c4",
    "country": "circuit",
    "code": "CR // C4",
    "name": "CIRCUITO DE LAS ARDENAS",
    "subtitle": "Circuito de montaña (~2.6 km por vuelta) • Sentido horario • Subidas pronunciadas y curvas rápidas",
    "defaultWeather": "overcast",
    "surface": "tarmac",
    "closed": true,
    "isCircuit": true,
    "laps": 3,
    "pitSide": 1,
    "runoffStyle": "tarmac",
    "baseHalfWidth": 7.8,
    "seed": 9004,
    "targetTimes": {
      "gold": 210,
      "silver": 238,
      "bronze": 270
    },
    "controlPoints": [
      [
        0,
        0,
        0
      ],
      [
        0,
        2,
        260
      ],
      [
        -30,
        12,
        420
      ],
      [
        -95,
        24,
        560
      ],
      [
        -180,
        26,
        640
      ],
      [
        -340,
        22,
        610
      ],
      [
        -490,
        18,
        520
      ],
      [
        -560,
        14,
        360
      ],
      [
        -490,
        10,
        210
      ],
      [
        -540,
        6,
        40
      ],
      [
        -480,
        3,
        -160
      ],
      [
        -360,
        1,
        -320
      ],
      [
        -200,
        -1,
        -380
      ],
      [
        -70,
        -2,
        -310
      ],
      [
        -10,
        -1,
        -190
      ]
    ],
    "kerbColors": [
      "#d41c24",
      "#facc15"
    ],
    "circuitDetails": {
      "ardennesForest": true,
      "timingTower": {
        "u": 0.04,
        "side": 1,
        "offset": 24
      },
      "grandstands": [
        {
          "u": 0.005,
          "side": -1,
          "offset": 15,
          "length": 90,
          "depth": 14,
          "tiers": 6,
          "height": 9.0,
          "covered": true,
          "label": "TRIBUNA ARDENAS"
        },
        {
          "u": 0.085,
          "side": -1,
          "offset": 15,
          "length": 60,
          "depth": 12,
          "tiers": 5,
          "height": 7.4,
          "covered": true,
          "label": "RECTA DE META"
        },
        {
          "u": 0.265,
          "side": -1,
          "offset": 20,
          "length": 64,
          "depth": 12,
          "tiers": 6,
          "height": 8.0,
          "covered": false,
          "label": "LA SUBIDA"
        },
        {
          "u": 0.39,
          "side": -1,
          "offset": 18,
          "length": 56,
          "depth": 12,
          "tiers": 5,
          "height": 7.2,
          "covered": false,
          "label": "LA CRESTA"
        },
        {
          "u": 0.47,
          "side": -1,
          "offset": 20,
          "length": 58,
          "depth": 12,
          "tiers": 5,
          "height": 7.2,
          "covered": true,
          "label": "EL MIRADOR"
        },
        {
          "u": 0.665,
          "side": -1,
          "offset": 18,
          "length": 64,
          "depth": 12,
          "tiers": 5,
          "height": 7.2,
          "covered": true,
          "label": "EL BOSQUE"
        },
        {
          "u": 0.822,
          "side": -1,
          "offset": 20,
          "length": 56,
          "depth": 12,
          "tiers": 5,
          "height": 7.0,
          "covered": false,
          "label": "LA BAJADA"
        }
      ],
      "bridges": [
        {
          "u": 0.36,
          "label": "STAGEMETRY ARDENAS",
          "accent": "#facc15"
        },
        {
          "u": 0.7,
          "label": "ARDENAS GP",
          "accent": "#f4f6f8"
        },
        {
          "u": 0.78,
          "label": "VELOX OIL",
          "accent": "#d41c24"
        },
        {
          "u": 0.94,
          "label": "STAGEMETRY",
          "accent": "#facc15"
        }
      ],
      "brakeMarkers": [
        {
          "u": 0.245,
          "side": -1
        },
        {
          "u": 0.45,
          "side": -1
        },
        {
          "u": 0.51,
          "side": 1
        },
        {
          "u": 0.58,
          "side": -1
        },
        {
          "u": 0.805,
          "side": -1
        },
        {
          "u": 0.875,
          "side": -1
        }
      ],
      "cornerSigns": [
        {
          "u": 0.18,
          "side": -1,
          "label": "LA SUBIDA"
        },
        {
          "u": 0.27,
          "side": -1,
          "label": "CURVA 1"
        },
        {
          "u": 0.42,
          "side": -1,
          "label": "CRESTA"
        },
        {
          "u": 0.47,
          "side": -1,
          "label": "EL MIRADOR"
        },
        {
          "u": 0.53,
          "side": 1,
          "label": "CONTRACURVA"
        },
        {
          "u": 0.595,
          "side": -1,
          "label": "EL BOSQUE"
        },
        {
          "u": 0.822,
          "side": -1,
          "label": "LA BAJADA"
        },
        {
          "u": 0.885,
          "side": -1,
          "label": "META"
        }
      ],
      "gravelTraps": [
        {
          "uStart": 0.25,
          "uEnd": 0.29,
          "side": -1,
          "inOffset": 3.0,
          "outOffset": 15.0
        },
        {
          "uStart": 0.455,
          "uEnd": 0.49,
          "side": -1,
          "inOffset": 3.0,
          "outOffset": 15.0
        },
        {
          "uStart": 0.515,
          "uEnd": 0.545,
          "side": 1,
          "inOffset": 3.0,
          "outOffset": 12.0
        },
        {
          "uStart": 0.81,
          "uEnd": 0.84,
          "side": -1,
          "inOffset": 3.0,
          "outOffset": 13.0
        }
      ],
      "serviceRoads": [
        {
          "points": [
            {
              "u": 0.025,
              "side": 1,
              "offset": 26
            },
            {
              "u": 0.065,
              "side": 1,
              "offset": 31
            },
            {
              "u": 0.1,
              "side": 1,
              "offset": 25
            }
          ]
        }
      ]
    },
    "hasCatchFence": true,
    "roadHalfWidth": 7.8,
    "tireColors": [
      "#d41c24",
      "#facc15"
    ],
    "split1U": 0.34,
    "split2U": 0.66,
    "roadProfile": [
      {
        "u": 0.0,
        "halfWidth": 8.3,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 0.09,
        "halfWidth": 8.3,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 0.16,
        "halfWidth": 7.8,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 0.25,
        "halfWidth": 7.6,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 0.29,
        "halfWidth": 7.6,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 0.37,
        "halfWidth": 7.9,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 0.45,
        "halfWidth": 7.6,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 0.49,
        "halfWidth": 7.6,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 0.53,
        "halfWidth": 7.5,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 0.59,
        "halfWidth": 7.7,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 0.7,
        "halfWidth": 8.0,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 0.81,
        "halfWidth": 7.7,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 0.84,
        "halfWidth": 7.7,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 0.91,
        "halfWidth": 8.3,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 1.0,
        "halfWidth": 8.3,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      }
    ]
  });
}
