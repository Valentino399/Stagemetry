/* ==========================================================
   03_PAISES_Y_TRAMOS/12_circuitos/circuito_1_test.js
   STAGEMETRY v5.129 — STAGEMETRY TEST CIRCUIT (CLOCKWISE)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
    "id": "cr_c1",
    "country": "circuit",
    "code": "CR // C1",
    "name": "STAGEMETRY TEST CIRCUIT",
    "subtitle": "Circuito cerrado de prueba (~1.9 km por vuelta) • Sentido horario • Tribunas, boxes y escapatorias de leca",
    "defaultWeather": "day",
    "surface": "tarmac",
    "closed": true,
    "isCircuit": true,
    "laps": 3,
    "pitSide": 1,
    "runoffStyle": "gravel",
    "baseHalfWidth": 7.4,
    "seed": 9001,
    "targetTimes": {
      "gold": 175,
      "silver": 198,
      "bronze": 225
    },
    "controlPoints": [
      [
        0,
        0,
        0
      ],
      [
        0,
        0,
        220
      ],
      [
        -18,
        1,
        360
      ],
      [
        -110,
        2,
        420
      ],
      [
        -235,
        3,
        390
      ],
      [
        -325,
        2,
        290
      ],
      [
        -345,
        0,
        155
      ],
      [
        -275,
        -1,
        60
      ],
      [
        -230,
        0,
        -45
      ],
      [
        -270,
        2,
        -165
      ],
      [
        -225,
        3,
        -295
      ],
      [
        -110,
        2,
        -335
      ],
      [
        -15,
        0,
        -255
      ],
      [
        0,
        0,
        -135
      ]
    ],
    "circuitDetails": {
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
          "length": 88,
          "depth": 13,
          "tiers": 6,
          "height": 8.6,
          "covered": true,
          "label": "MAIN GRANDSTAND"
        },
        {
          "u": 0.105,
          "side": -1,
          "offset": 15,
          "length": 60,
          "depth": 12,
          "tiers": 5,
          "height": 7.2,
          "covered": true,
          "label": "RECTA PRINCIPAL"
        },
        {
          "u": 0.215,
          "side": -1,
          "offset": 20,
          "length": 58,
          "depth": 11,
          "tiers": 5,
          "height": 6.8,
          "covered": false,
          "label": "CURVA NORTE"
        },
        {
          "u": 0.47,
          "side": -1,
          "offset": 20,
          "length": 50,
          "depth": 11,
          "tiers": 5,
          "height": 6.8,
          "covered": false,
          "label": "HORQUILLA"
        },
        {
          "u": 0.685,
          "side": -1,
          "offset": 18,
          "length": 50,
          "depth": 11,
          "tiers": 5,
          "height": 6.8,
          "covered": false,
          "label": "CURVA SUR"
        },
        {
          "u": 0.77,
          "side": -1,
          "offset": 20,
          "length": 62,
          "depth": 12,
          "tiers": 6,
          "height": 7.6,
          "covered": true,
          "label": "PARABÓLICA"
        }
      ],
      "bridges": [
        {
          "u": 0.345,
          "label": "STAGEMETRY TEST",
          "accent": "#d41c24"
        },
        {
          "u": 0.415,
          "label": "VELOX OIL",
          "accent": "#f4f6f8"
        },
        {
          "u": 0.935,
          "label": "STAGEMETRY",
          "accent": "#d41c24"
        }
      ],
      "brakeMarkers": [
        {
          "u": 0.165,
          "side": -1
        },
        {
          "u": 0.445,
          "side": -1
        },
        {
          "u": 0.565,
          "side": 1
        },
        {
          "u": 0.705,
          "side": -1
        },
        {
          "u": 0.85,
          "side": -1
        }
      ],
      "cornerSigns": [
        {
          "u": 0.19,
          "side": -1,
          "label": "CURVA 1"
        },
        {
          "u": 0.25,
          "side": -1,
          "label": "CURVA NORTE"
        },
        {
          "u": 0.465,
          "side": -1,
          "label": "HORQUILLA"
        },
        {
          "u": 0.59,
          "side": 1,
          "label": "LAS ESES"
        },
        {
          "u": 0.74,
          "side": -1,
          "label": "PARABÓLICA"
        },
        {
          "u": 0.87,
          "side": -1,
          "label": "CURVA FINAL"
        }
      ],
      "gravelTraps": [
        {
          "uStart": 0.175,
          "uEnd": 0.27,
          "side": -1,
          "inOffset": 3.0,
          "outOffset": 15.0
        },
        {
          "uStart": 0.45,
          "uEnd": 0.495,
          "side": -1,
          "inOffset": 3.0,
          "outOffset": 15.0
        },
        {
          "uStart": 0.57,
          "uEnd": 0.61,
          "side": 1,
          "inOffset": 3.0,
          "outOffset": 12.0
        },
        {
          "uStart": 0.715,
          "uEnd": 0.825,
          "side": -1,
          "inOffset": 3.0,
          "outOffset": 15.0
        },
        {
          "uStart": 0.855,
          "uEnd": 0.89,
          "side": -1,
          "inOffset": 3.0,
          "outOffset": 12.0
        }
      ],
      "serviceRoads": [
        {
          "points": [
            {
              "u": 0.03,
              "side": 1,
              "offset": 26
            },
            {
              "u": 0.085,
              "side": 1,
              "offset": 31
            },
            {
              "u": 0.135,
              "side": 1,
              "offset": 25
            }
          ]
        }
      ]
    },
    "roadHalfWidth": 7.4,
    "kerbColors": [
      "#d41c24",
      "#f4f6f8"
    ],
    "tireColors": [
      "#d41c24",
      "#f4f6f8"
    ],
    "split1U": 0.34,
    "split2U": 0.67,
    "roadProfile": [
      {
        "u": 0.0,
        "halfWidth": 7.9,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 0.11,
        "halfWidth": 7.9,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 0.17,
        "halfWidth": 7.4,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 0.275,
        "halfWidth": 7.4,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 0.33,
        "halfWidth": 7.6,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 0.44,
        "halfWidth": 7.4,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 0.5,
        "halfWidth": 7.7,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 0.56,
        "halfWidth": 7.3,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 0.62,
        "halfWidth": 7.3,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 0.7,
        "halfWidth": 7.5,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 0.83,
        "halfWidth": 7.5,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 0.9,
        "halfWidth": 7.9,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 1.0,
        "halfWidth": 7.9,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      }
    ]
  });
}
