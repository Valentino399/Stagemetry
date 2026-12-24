/* ==========================================================
   00_SISTEMA / perfil_piloto.js
   Datos del piloto, nacionalidad, progreso de carrera y trofeos
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerDriverProfile({
    nombre: "Piloto SM",
    abreviatura: "PLT",
    nacionalidad: "Argentina",
    bandera: "AR",
    numeroPuerta: 7,
    equipo: "Stagemetry Privateer Team",
    licencia: "Copa Club 2WD",
    trofeos: {
      oro: 0,
      plata: 0,
      bronce: 0,
      campeonatosGanados: []
    }
  });
}
