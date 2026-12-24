/* ==========================================================
   04_MECANICA_Y_DANOS / penalizaciones.js
   Segundos extra por salidas de pista, reset o asistencia tardía
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerMechanics("penalizaciones", {
    resetAutoEnPistaSeg: 5.0,
    salidaLargaSeg: 3.0,
    asistenciaTardiaPorMinutoSeg: 10.0,
    maxMinutosTardeAntesAbandono: 15
  });
}
