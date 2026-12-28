/* ==========================================================
   04_MECANICA_Y_DANOS / estado_vehiculo.js
   Umbrales de salud y degradación real de cada componente
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerMechanics("vehicleHealth", {
    componentes: {
      engine:     { nombre: "Motor",       umbralAlerta: 55, perdidaPotenciaMax: 0.38 },
      turbo:      { nombre: "Turbo",       umbralAlerta: 60, perdidaBoostMax:    0.55 },
      steering:   { nombre: "Dirección",   umbralAlerta: 65, desvioMaxRad:       0.12 },
      suspension: { nombre: "Suspensión",  umbralAlerta: 50, perdidaDampingMax:  0.45 },
      brakes:     { nombre: "Frenos",      umbralAlerta: 55, perdidaFrenadoMax:  0.40 },
      body:         { nombre: "Carrocería",  umbralAlerta: 45, resistenciaAero:    0.12 },
      transmission: { nombre: "Transmisión", umbralAlerta: 50, perdidaPotenciaMax: 0.35 },
      radiator:     { nombre: "Radiador",    umbralAlerta: 55, tempCriticaC:       115 }
    }
  });
}
