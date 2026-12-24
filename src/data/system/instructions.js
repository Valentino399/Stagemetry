/* ==========================================================
   00_SISTEMA / instrucciones.js
   Reglas del juego, controles y guía de notas del copiloto
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerInstructions({
    titulo: "STAGEMETRY — Guía de Piloto & Notas del Copiloto",
    controles: [
      "W / Flecha Arriba: Acelerar",
      "S / Flecha Abajo: Frenar / Reversa",
      "A / D o Flechas: Dirección",
      "Espacio: Freno de mano (horquillas)",
      "C: Cambiar cámara (Persecución, Capó, Cabina 3D)",
      "P: Selector de Tramos y Clima",
      "G: Garaje y Setup Mecánico",
      "R: Reposicionar auto en pista",
      "F8: Modo Foto Profesional",
      "F9: Panel de Guardado (Exportar / Importar save_01.txt)"
    ],
    escalaNotasCopiloto: {
      "6": "Curva rapidísima a fondo (casi recta)",
      "5": "Curva rápida, levantar levemente",
      "4": "Curva media, bajar una marcha",
      "3": "Curva cerrada, frenar firme antes del vértice",
      "2": "Curva muy cerrada, 2da marcha y tracción",
      "1 / Horquilla": "Giro de 120°–180°, 1ra marcha y toque de freno de mano",
      "Rasante / Salto": "Alinear las ruedas rectas antes del despegue",
      "Vado": "Cruce de agua horizontal: mantener aceleración estable",
      "Control STOP": "Zona de frenado obligatoria +120m tras el arco FINISH"
    }
  });
}
