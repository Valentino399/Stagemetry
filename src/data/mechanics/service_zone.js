/* ==========================================================
   04_MECANICA_Y_DANOS / zona_asistencia.js
   Reglas de Parque de Asistencia (límite 60 minutos entre etapas)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerMechanics("servicePark", {
    limiteMinutos: 60,
    minutosPorCada10PorCientoDanado: {
      engine: 6,
      turbo: 5,
      steering: 4,
      suspension: 4,
      brakes: 3,
      body: 2,
      transmission: 5,
      radiator: 4
    },
    reparacionCompletaEmergenciaMin: 60
  });
}
