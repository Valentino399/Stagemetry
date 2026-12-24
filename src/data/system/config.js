/* ==========================================================
   00_SISTEMA / config.js
   Ajustes de dificultad, unidades y preferencias generales
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerSystemConfig({
    dificultadActiva: "Profesional", // "Novato" | "Profesional" | "Experto"
    dificultades: {
      Novato:      { multiplicadorDanos: 0.55, gripExtra: 1.08, tiempoObjetivoMult: 1.15, ayudasFrenado: true },
      Profesional: { multiplicadorDanos: 1.00, gripExtra: 1.00, tiempoObjetivoMult: 1.00, ayudasFrenado: false },
      Experto:     { multiplicadorDanos: 1.45, gripExtra: 0.94, tiempoObjetivoMult: 0.94, ayudasFrenado: false }
    },
    unidades: {
      velocidad: "km/h",
      distancia: "m",
      temperatura: "C"
    },
    graficos: {
      objetivoFPS: 60,
      traficoRuralActivo: true,
      publicoAnimado: true
    }
  });
}
