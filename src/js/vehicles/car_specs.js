/* ==========================================================
   CMR 04 PRO v3 — Catálogo Modular de Vehículos
   Lee automáticamente todas las fichas registradas en
   `02_GARAJE_Y_AUTOS/` a través de `CMR.Registry` (11 autos
   de fábrica + cualquier auto nuevo que agregues en manifest.js!).
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var CARS = [];
  if (window.CMR.Registry && window.CMR.Registry.getCars) {
    CARS = window.CMR.Registry.getCars();
  }

  // Fallback de seguridad si se borraran todos los archivos de 02_GARAJE_Y_AUTOS/
  if (CARS.length === 0) {
    CARS.push({
      id: "akira_gr_rally1",
      name: "AKIRA GR-Y RALLY1 EVO",
      team: "AKIRA GAZOO WORKS // #33",
      number: "33",
      category: "rally",
      categoryLabel: "RALLY",
      specialtyBadge: "POLIVALENTE PRO",
      speedSummary: "Asf ~198 • Grv ~162 • Nve ~146 km/h",
      description: "Auto de respaldo automático.",
      mass: 1230, peakTorque: 515, peakTorqueRpm: 4000, frontDriveBias: 0.45,
      finalDrive: 4.10, gearRatios: [3.35, 2.30, 1.68, 1.28, 0.99, 0.80],
      suspStiffness: 40000, suspDamping: 4100, suspRestLength: 0.39,
      brakeForce: 16200, tireGripMult: 1.0, redlineRpm: 7500, maxRpm: 8000,
      dragArea: 0.68, downforceArea: 0.96, maxSteerAngle: 0.56,
      colorPrimary: 0x11141a, colorSecondary: 0x090b0f, colorAccent: 0xe11d28,
      colorRim: 0x1d2129, colorFlap: 0xe11d28, liveryStyle: "chevron_red"
    });
  }

  var selectedId = CARS[0].id;
  try {
    var saved = localStorage.getItem("cmr04_v2_selected_car");
    if (saved && CARS.some(function (c) { return c.id === saved; })) {
      selectedId = saved;
    }
  } catch (e) {}

  function getById(id) {
    for (var i = 0; i < CARS.length; i++) {
      if (CARS[i].id === id) return Object.assign({}, CARS[i]);
    }
    return Object.assign({}, CARS[0]);
  }

  function registerExternalCar(spec) {
    if (!spec || !spec.id) return;
    for (var i = 0; i < CARS.length; i++) {
      if (CARS[i].id === spec.id) { CARS[i] = spec; return; }
    }
    CARS.push(spec);
  }

  window.CMR.CarSpecs = {
    list: CARS,
    getAll: function () { return CARS; },
    getById: getById,
    registerExternalCar: registerExternalCar,
    getSelectedId: function () { return selectedId; },
    getSelected: function () { return getById(selectedId); },
    setSelectedId: function (id) {
      if (!CARS.some(function (c) { return c.id === id; })) return;
      selectedId = id;
      try { localStorage.setItem("cmr04_v2_selected_car", id); } catch (e) {}
    }
  };

  if (window.CMR.Config) {
    var baseDef = window.CMR.Config.BASE_CAR_SPEC || window.CMR.Config.DEFAULT_CAR_SPEC || {};
    window.CMR.Config.DEFAULT_CAR_SPEC = Object.assign({}, baseDef, getById(selectedId));
  }
})();
