# CHRONO RALLY — Auditoría Fase 1 (sobre v4.16)

Método: el juego se ejecutó en Chromium automatizado. Se recorrieron el arranque,
el menú principal y sus secciones, los 10 tramos (carga + unos segundos de manejo)
y los 11 autos, registrando errores de consola y uso de memoria de video.
El navegador de prueba dibuja por software, así que los FPS medidos ahí no
representan una PC real y no se informan; sí son válidos los conteos de
objetos, llamadas de dibujo, triángulos y memoria.

## Fortalezas
- Arquitectura modular sólida: los 80 archivos JS pasan la verificación de sintaxis
  y los 47 módulos cargan; el cargador aísla los opcionales.
- Los 10 tramos y los 11 autos cargan y se manejan sin errores.
- Menús y HUD ya tienen una base gráfica propia (planilla de tiempos, cinta de
  transmisión, tacómetro analógico).
- Guardado completo: récords, perfil, campeonato, ghost y exportar/importar.

## Errores encontrados y corregidos en esta fase
1. Fuga de memoria al cambiar de tramo. Solo se liberaban el camino y el terreno.
   Tras cargar los 10 tramos una vez, la GPU retenía 5058 geometrías (1120 al
   inicio), 172 texturas (70) y 167 programas de sombreado (52). Corregido: ahora
   se mantiene entre 650 y 1130 geometrías sin crecer en una segunda vuelta.
2. Fuga de memoria al cambiar de auto: unas 160 geometrías y entre 6 y 11
   texturas por cambio (de 805 a 4157 geometrías tras 22 cambios). Corregido:
   queda estable en unas 650.
3. Error en consola al cargar el primer tramo: `particles_fx_hd.js` intentaba
   limpiar partículas antes de crearlas (`Cannot set properties of undefined`).
   Corregido.
4. Aviso de Three.js en cada arranque por una propiedad inválida en el material
   de nubes (`sky_dome.js`). Corregido, sin cambio visual.
5. El juego no arrancaba sin internet pese a anunciarse como offline: Three.js
   venía de un CDN. Ahora va incluido en `vendor/three.min.js` (el CDN queda de
   respaldo).

## Identidad (corregido lo visible)
- Se retiraron del juego los textos "CMR 04 / CMR 2005 / Colin McRae / Nicky
  Grist / FIA" que veía el jugador (menús, carteles de largada y meta, patentes,
  cámara del helicóptero, fichas de autos, estilos de copiloto).
- Los carteles con marcas reales (Michelin, Castrol, Ralliart, Sparco,
  BFGoodrich) se reemplazaron por patrocinadores ficticios: NORDWALD, TORQ OIL,
  SIERRA, CORSA, RALLYTEC, TERRAX. Son nombres provisorios.
- No se tocaron `window.CMR` ni las claves de guardado.

## Debilidades y limitaciones (para las fases siguientes)
- Carga gráfica alta y pareja en todos los niveles de detalle: entre 840 y 1430
  llamadas de dibujo y entre 0,73 y 1,77 millones de triángulos por cuadro, con
  2800 a 4200 objetos y 630 a 1000 materiales distintos por tramo. Hay mucho
  margen para instancias y materiales compartidos (Fase 7).
- Solo 3 niveles gráficos (ALTA, MEDIA, TURBO); faltan Bajo/Medio/Alto/Ultra
  reales (Fase 7).
- El HUD no escala con la ventana: a 960x540 el tacómetro ocupa casi un cuarto
  de la pantalla y tapa el camino (Fase 2).
- Menús con mezcla de inglés y español ("system settings", "world championship",
  "service area") (Fase 2).
- Los vehículos y el público son de estética "bloques"; la largada tiene público
  pegado al borde del camino a ambos lados, en fila (Fases 4 y 5).
- Los 11 autos usan un único modelo de tracción integral; las fichas no
  declaran tipo de tracción (Fase 4).
- Los rivales del campeonato usan nombres de pilotos reales (por ejemplo
  "C. MCRAE"). Queda a definir si se mantienen.
- La voz del copiloto depende de las voces instaladas en cada navegador; su
  calidad varía entre equipos.

## No verificado todavía
- FPS en hardware real.
- Audio (el navegador de prueba no reproduce sonido).
- Un campeonato completo de punta a punta, repeticiones y modo foto.
- Gamepad.
