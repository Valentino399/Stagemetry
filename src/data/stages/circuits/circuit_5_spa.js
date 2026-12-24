/* ==========================================================
   03_PAISES_Y_TRAMOS/12_circuitos/circuito_5_spa.js
   STAGEMETRY v5.72 — SPA-FRANCORCHAMPS (7.004 KM, RECALIBRATED)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "cr_spa",
  "country": "circuit",
  "code": "BE // SPA",
  "name": "SPA-FRANCORCHAMPS",
  "subtitle": "Circuito Internacional de Bélgica (7.004 km × 3 vueltas) • 103 m de desnivel • Escapatorias rayadas, Raidillon, Ferris Wheel y trampas de grava",
  "defaultWeather": "overcast",
  "surface": "tarmac",
  "closed": true,
  "isCircuit": true,
  "noPeople": false,
  "laps": 3,
  "pitSide": 1,
  "runoffStyle": "spa_stripes",
  "baseHalfWidth": 7.4,
  "kerbColors": [
    "#d41c24",
    "#facc15"
  ],
  "seed": 9005,
  "targetTimes": {
    "gold": 420,
    "silver": 460,
    "bronze": 510
  },
  "roadProfile": [
    {
      "u": 0.0,
      "halfWidth": 8.0,
      "camber": 0,
      "rutDepth": 0,
      "gripVar": 1.05
    },
    {
      "u": 0.06,
      "halfWidth": 7.0,
      "camber": 0,
      "rutDepth": 0,
      "gripVar": 1.04
    },
    {
      "u": 0.14,
      "halfWidth": 6.0,
      "camber": 0.02,
      "rutDepth": 0,
      "gripVar": 1.05
    },
    {
      "u": 0.28,
      "halfWidth": 7.0,
      "camber": 0,
      "rutDepth": 0,
      "gripVar": 1.04
    },
    {
      "u": 0.43,
      "halfWidth": 6.4,
      "camber": 0.01,
      "rutDepth": 0,
      "gripVar": 1.04
    },
    {
      "u": 0.55,
      "halfWidth": 6.6,
      "camber": 0.02,
      "rutDepth": 0,
      "gripVar": 1.04
    },
    {
      "u": 0.83,
      "halfWidth": 6.8,
      "camber": 0,
      "rutDepth": 0,
      "gripVar": 1.05
    },
    {
      "u": 0.93,
      "halfWidth": 7.6,
      "camber": 0,
      "rutDepth": 0,
      "gripVar": 1.05
    },
    {
      "u": 1.0,
      "halfWidth": 8.0,
      "camber": 0,
      "rutDepth": 0,
      "gripVar": 1.05
    }
  ],
  "circuitDetails": {
    "ardennesForest": true,
    "endurancePits": {
      "u": 0.095,
      "side": 1,
      "length": 135
    },
    "raceControlTower": {
      "u": 0.0096,
      "side": 1,
      "offset": 24.5
    },
    "timingTower": {
      "u": 0.125,
      "side": 1,
      "offset": 24
    },
    "grandstands": [
      {
        "u": 0.005,
        "side": -1,
        "offset": 14,
        "length": 98,
        "depth": 14,
        "tiers": 7,
        "height": 9.8,
        "covered": true,
        "label": "GOLD 1 · PIT"
      },
      {
        "u": 0.058,
        "side": -1,
        "offset": 16,
        "length": 68,
        "depth": 13,
        "tiers": 6,
        "height": 8.6,
        "covered": true,
        "label": "GOLD 7 · LA SOURCE"
      },
      {
        "u": 0.115,
        "side": -1,
        "offset": 16,
        "length": 70,
        "depth": 13,
        "tiers": 6,
        "height": 8.4,
        "covered": false,
        "label": "SILVER 1 · EAU ROUGE"
      },
      {
        "u": 0.168,
        "side": -1,
        "offset": 18,
        "length": 105,
        "depth": 18,
        "tiers": 10,
        "height": 14.5,
        "covered": true,
        "label": "GOLD 3 · RAIDILLON"
      },
      {
        "u": 0.428,
        "side": -1,
        "offset": 18,
        "length": 68,
        "depth": 13,
        "tiers": 6,
        "height": 8.2,
        "covered": true,
        "label": "SILVER 4 · BRUXELLES"
      },
      {
        "u": 0.544,
        "side": 1,
        "offset": 18,
        "length": 72,
        "depth": 13,
        "tiers": 6,
        "height": 8.0,
        "covered": true,
        "label": "POUHON"
      },
      {
        "u": 0.825,
        "side": 1,
        "offset": 18,
        "length": 60,
        "depth": 12,
        "tiers": 5,
        "height": 7.0,
        "covered": false,
        "label": "BLANCHIMONT"
      },
      {
        "u": 0.934,
        "side": -1,
        "offset": 15,
        "length": 78,
        "depth": 14,
        "tiers": 7,
        "height": 9.2,
        "covered": true,
        "label": "GOLD 6 · CHICANE"
      },
      {
        "u": 0.142,
        "side": -1,
        "offset": 18,
        "length": 58,
        "depth": 12,
        "tiers": 6,
        "height": 7.8,
        "covered": false,
        "label": "RAIDILLON TERRACE"
      }
    ],
    "bridges": [
      {
        "u": 0.25,
        "label": "SPA-FRANCORCHAMPS",
        "accent": "#facc15"
      },
      {
        "u": 0.42,
        "label": "STAGEMETRY",
        "accent": "#d41c24"
      },
      {
        "u": 0.62,
        "label": "NORDGRIP",
        "accent": "#38bdf8"
      },
      {
        "u": 0.85,
        "label": "BRENNO BRAKES",
        "accent": "#d41c24"
      }
    ],
    "brakeMarkers": [
      {
        "u": 0.056,
        "side": -1
      },
      {
        "u": 0.312,
        "side": -1
      },
      {
        "u": 0.422,
        "side": -1
      },
      {
        "u": 0.6,
        "side": -1
      },
      {
        "u": 0.666,
        "side": -1
      },
      {
        "u": 0.925,
        "side": -1
      }
    ],
    "cornerSigns": [
      {
        "u": 0.06,
        "side": -1,
        "label": "LA SOURCE"
      },
      {
        "u": 0.132,
        "side": -1,
        "label": "EAU ROUGE"
      },
      {
        "u": 0.17,
        "side": -1,
        "label": "RAIDILLON"
      },
      {
        "u": 0.24,
        "side": -1,
        "label": "KEMMEL STRAIGHT"
      },
      {
        "u": 0.318,
        "side": -1,
        "label": "LES COMBES"
      },
      {
        "u": 0.428,
        "side": -1,
        "label": "BRUXELLES"
      },
      {
        "u": 0.542,
        "side": 1,
        "label": "POUHON"
      },
      {
        "u": 0.606,
        "side": -1,
        "label": "FAGNES"
      },
      {
        "u": 0.672,
        "side": -1,
        "label": "STAVELOT"
      },
      {
        "u": 0.825,
        "side": 1,
        "label": "BLANCHIMONT"
      },
      {
        "u": 0.932,
        "side": -1,
        "label": "BUS STOP CHICANE"
      }
    ],
    "serviceRoads": [
      {
        "points": [
          {
            "u": 0.03,
            "side": 1,
            "offset": 28
          },
          {
            "u": 0.08,
            "side": 1,
            "offset": 32
          },
          {
            "u": 0.12,
            "side": 1,
            "offset": 28
          }
        ]
      },
      {
        "points": [
          {
            "u": 0.29,
            "side": -1,
            "offset": 18
          },
          {
            "u": 0.34,
            "side": -1,
            "offset": 28
          },
          {
            "u": 0.39,
            "side": -1,
            "offset": 20
          }
        ]
      },
      {
        "points": [
          {
            "u": 0.89,
            "side": 1,
            "offset": 22
          },
          {
            "u": 0.95,
            "side": 1,
            "offset": 28
          },
          {
            "u": 0.99,
            "side": 1,
            "offset": 24
          }
        ]
      }
    ],
    "ferrisWheel": {
      "u": 0.145,
      "side": -1,
      "offset": 72,
      "radius": 24
    },
    "chalet": {
      "u": 0.135,
      "side": 1,
      "offset": 30
    },
    "pitExitRoad": {
      "points": [
        {
          "u": 0.105,
          "side": 1,
          "offset": 12
        },
        {
          "u": 0.155,
          "side": 1,
          "offset": 14
        },
        {
          "u": 0.185,
          "side": 1,
          "offset": 12
        },
        {
          "u": 0.215,
          "side": 1,
          "offset": 6
        },
        {
          "u": 0.232,
          "side": 1,
          "offset": 1
        }
      ]
    },
    "gravelTraps": [
      {
        "uStart": 0.052,
        "uEnd": 0.074,
        "side": -1,
        "inOffset": 3.0,
        "outOffset": 15.0
      },
      {
        "uStart": 0.31,
        "uEnd": 0.336,
        "side": -1,
        "inOffset": 2.5,
        "outOffset": 14.0
      },
      {
        "uStart": 0.418,
        "uEnd": 0.448,
        "side": -1,
        "inOffset": 2.5,
        "outOffset": 15.0
      },
      {
        "uStart": 0.532,
        "uEnd": 0.564,
        "side": 1,
        "inOffset": 2.5,
        "outOffset": 15.0
      },
      {
        "uStart": 0.662,
        "uEnd": 0.692,
        "side": -1,
        "inOffset": 2.5,
        "outOffset": 14.0
      }
    ]
  },
  "controlPoints": [
    [
      0.0,
      0,
      0.0
    ],
    [
      0.0,
      -1,
      222.4
    ],
    [
      -15.2,
      -2,
      343.7
    ],
    [
      -91.0,
      -2,
      389.2
    ],
    [
      -176.9,
      -6,
      348.8
    ],
    [
      -313.4,
      -16,
      273.0
    ],
    [
      -465.0,
      -24,
      222.4
    ],
    [
      -566.1,
      -26,
      247.7
    ],
    [
      -687.4,
      -8,
      202.2
    ],
    [
      -808.7,
      14,
      257.8
    ],
    [
      -1051.4,
      32,
      328.6
    ],
    [
      -1354.6,
      48,
      414.5
    ],
    [
      -1657.9,
      61,
      500.4
    ],
    [
      -1799.5,
      62,
      444.8
    ],
    [
      -1865.2,
      58,
      510.5
    ],
    [
      -1991.5,
      53,
      454.9
    ],
    [
      -2072.4,
      42,
      298.2
    ],
    [
      -2006.7,
      34,
      116.3
    ],
    [
      -1860.1,
      30,
      65.7
    ],
    [
      -1718.6,
      22,
      126.4
    ],
    [
      -1592.2,
      14,
      50.5
    ],
    [
      -1516.4,
      6,
      -96.0
    ],
    [
      -1582.1,
      2,
      -257.8
    ],
    [
      -1718.6,
      -2,
      -343.7
    ],
    [
      -1860.1,
      -4,
      -278.0
    ],
    [
      -2011.8,
      -9,
      -222.4
    ],
    [
      -2117.9,
      -12,
      -298.2
    ],
    [
      -2097.7,
      -18,
      -439.8
    ],
    [
      -1966.3,
      -28,
      -525.7
    ],
    [
      -1910.7,
      -40,
      -672.3
    ],
    [
      -1759.0,
      -41,
      -738.0
    ],
    [
      -1496.2,
      -34,
      -717.8
    ],
    [
      -1172.7,
      -26,
      -662.2
    ],
    [
      -849.2,
      -18,
      -596.4
    ],
    [
      -556.0,
      -11,
      -545.9
    ],
    [
      -298.2,
      -4,
      -480.2
    ],
    [
      -136.5,
      -1,
      -414.5
    ],
    [
      -116.3,
      -1,
      -308.3
    ],
    [
      -20.2,
      0,
      -222.4
    ],
    [
      0.0,
      0,
      -116.3
    ]
  ],
  "stripedRunoff": true,
  "hasCatchFence": true,
  "tireColors": [
    "#d41c24",
    "#facc15"
  ],
  "split1U": 0.332,
  "split2U": 0.718
});
}
