# CHRONO RALLY — Registro de cambios v5

## v5.0 — Fase 1: auditoría y puesta en marcha
- `js/stages/stage_builder.js`: al descargar un tramo se liberan todas sus
  geometrías, materiales y texturas propias (antes quedaban en memoria).
- `js/core/engine.js`: al cambiar de auto se libera el modelo anterior.
- `js/gfx/particles_fx_hd.js`: `clearAll()` ya no falla si se llama antes de
  crear las partículas.
- `js/gfx/sky_dome.js`: se quitó una propiedad inválida del material de nubes.
- `index.html` + `vendor/three.min.js`: Three.js r128 incluido; el juego abre
  sin conexión.
- Textos visibles: se retiraron referencias a CMR / Colin McRae / Nicky Grist /
  FIA y marcas reales de patrocinadores (ver `AUDITORIA_FASE1.md`).
- Estilos de copiloto renombrados: "NOTAS SECAS (ESPAÑOL)" y "NOTAS BRITÁNICAS
  (INGLÉS)". La configuración guardada se conserva.
- Sin cambios en físicas, tramos, autos, guardado ni controles.

## v5.1 — Fase 2: identidad visual, menús y HUD
- Marcas reales restauradas (Michelin, Castrol, Ralliart, Sparco, BFGoodrich,
  FIA) y rivales con nombres reales, por decisión del autor. Se mantienen fuera
  las referencias a otros videojuegos.
- Tipografías propias incluidas en `fonts/` (funcionan sin conexión): Barlow
  Condensed para titulares, Barlow para lectura, IBM Plex Mono para tiempos.
  Antes dependía de las fuentes de cada sistema operativo.
- `css/identity_v5.css` (nuevo): titulares tipo cartel de tramo, banda de tres
  franjas con los colores del país en el menú y en el HUD, placa SS, cronómetro
  con cifras tabulares, paneles del HUD planos.
- `js/ui/identity_v5.js` (nuevo, opcional en `loader.js`): el HUD escala con la
  ventana (base 1600x900, entre 62% y 120%) y el rótulo del tramo pasa a
  "placa SS + nombre".
- Menús en español: Central de Rally, Campeonato Mundial, Tramo Rápido,
  Contrarreloj, Planilla de Tiempos, Puesta a Punto, Parque Cerrado, Taller de
  Asistencia. Se quitó la jerga técnica (240HZ, BUILD, PHYSICS) de las cabeceras.
- `js/vehicles/setup.js`: el HUD de pista ya no se dibuja encima del garaje al abrirlo desde la pausa.

## v5.2 — Fase 3: entornos y tramos
- `js/gfx/scenery_hd.js`: la vegetación ya no se reparte pareja ni alterna
  izquierda/derecha. Los árboles forman montes con claros entre medio y
  respetan el valor `forest` de cada segmento del tramo (antes ese valor
  estaba en los 10 tramos pero no se usaba). Cobertura base por país:
  Finlandia 80 %, Suecia 72 %, Monte Carlo 56 %, España 44 %, Argentina 30 %.
- Un tercio de los grupos lejanos de árboles sube hasta las lomas del fondo
  (hasta 330 m del camino) y en Finlandia el bosque lejano es un 60 % más
  denso. Las cabeceras de los puentes ya no quedan peladas.
- `js/stages/stage_builder.js`: el muro de las bocas de túnel sigue la ladera
  real y queda enterrado; solo asoma el frente de hormigón (antes se veía un
  rectángulo gris de 55 x 22 m sobre el cerro).
- Suelo con manchas grandes de color por país (musgo y pasto seco, pajonal
  dorado, tierra ocre, pizarra, nieve venteada) en vez de un tono parejo.
- `js/stages/place_light.js` (nuevo, opcional en `loader.js`): luz y atmósfera
  según el país. Con clima despejado cambia la altura del sol (bajo en
  Finlandia, Suecia y Monte Carlo; alto en España y Argentina), el color del
  horizonte y de la bruma, y el color del sol. En todos los climas cambia la
  densidad del aire y el rebote de luz del suelo. La noche no se toca.
- `js/gfx/sky_dome.js` y `js/stages/weather.js`: el cielo y la bruma usan el
  mismo color de horizonte del país.
- Al teletransportar o reiniciar, el terreno lejano se recalcula al instante
  (antes quedaban objetos flotando unos cuadros).
- Sin cambios en el trazado, las físicas, los tiempos objetivo ni el guardado.
- Pendiente: público parado en laderas muy empinadas (Col de Braus), laderas
  del cauce bajo los puentes de Finlandia todavía sin árboles, y revisar
  polvo/nieve/huellas por superficie.

## v5.3 — Fases 4 y 5: autos, manejo, sonido, pantallas y público
- `js/core/drivetrain.js` (nuevo): tracción integral, delantera y trasera. Reparte el peso entre
  ejes según la aceleración; la delantera abre la trayectoria acelerando doblado y la cierra al
  soltar el gas; la trasera pasada de gas pierde agarre atrás y la cola se va.
- `js/core/physics_rigid.js`: usa el módulo anterior para el límite de tracción, el giro y el
  agarre lateral. Los 11 autos originales siguen siendo integrales y se manejan igual que antes.
- Fichas: `driveType`, `frontWeight` y `cgHeight` en todos los autos. Dos autos nuevos:
  Citroën Xsara Kit Car '99 (delantera) y Opel Manta 400 (trasera). Comparten carrocería con el
  Xsara WRC y el Quattro respectivamente; todavía no tienen silueta propia.
- `js/audio/sound_engine.js`: limitador de salida (no satura con motor + público + golpes),
  dos perfiles de motor atmosférico para los autos nuevos (`soundProfile` en la ficha) y sonido
  de patinada de las ruedas motrices.
- `css/plain_ui.css` (nuevo) y `js/ui/menus.js`: una sola cabecera con el nombre, las secciones y
  el piloto; inicio como lista de modos; portada simple. Se quitaron reglas, marcas de esquina,
  insignias de versión, numeración "01 //", leyendas de teclas y la letra de máquina de los
  rótulos. Adaptado a pantallas angostas.
- `js/gfx/stage_props_hd.js`: público con cuerpo, brazos, piernas y cabeza redondeados (antes
  cajas), ropa en tonos reales y más tonos de piel.
- `js/stages/stage_builder.js`: arcos de largada, parciales y llegada en español.
- Pruebas: `src/test/chrono-drivetrain.test.ts`.

## v5.4 — Fases 6 y 7: jugabilidad, celular, niveles gráficos y cierre
### Jugabilidad y progresión
- `js/game/special_events.js` (nuevo) y sección "Eventos" en el menú: cuatro eventos con clima
  que cambia durante la pasada (Tormenta en Copina, Anochecer en Ouninpohja, Nevada en el Turini,
  Costa Daurada con el Manta). El primero está abierto; los otros se abren con 2, 4 y 6 medallas
  (oro, plata o bronce) de los tramos normales. Se gana bajando el tiempo objetivo.
- `js/game/drive_stats.js` (nuevo): al llegar se ven los tres sectores comparados con tu mejor
  pasada, velocidad máxima y promedio, golpes y saltos. En Récords hay un resumen de carrera
  (kilómetros, tramos sin golpes, salto más largo).
- `js/game/championship.js`: en la asistencia se puede reparar aunque no alcance el tiempo; cada
  minuto de más suma 10 segundos al tiempo total. La penalización acumulada queda a la vista.
- Los daños ya afectaban motor, turbo, dirección, frenos y agarre por rueda; no se cambió esa
  parte.

### Celular y tablet
- `js/ui/touch_controls.js` (nuevo): botones en pantalla para doblar, acelerar, frenar, freno de
  mano, pausa, cámara y volver al camino. Aparecen solos en pantallas táctiles y sólo mientras
  se maneja. En Ajustes > Controles se pueden forzar o apagar. Con los botones visibles, el
  tacómetro pasa al centro y el mapa arriba a la derecha.

### Pantallas
- Mundial, Ajustes, Garaje, Récords, pantalla de llegada y asistencia sin jerga ni inglés
  ("Service Park", "Setup", "Ghost", "240Hz", "PBR", "FL/FR/RL/RR", etc.).

### Autos y gente
- `js/gfx/cars_hd.js` + campo `bodyVariant` en la ficha: el Xsara Kit Car tiene pasarruedas
  anchos, alerón de techo de una pala y no lleva toma de techo; el Manta 400 es más angosto,
  con cuatro faros redondos, cola de pato y sin el alerón ni la cuña del Quattro.
- `js/gfx/round_geo.js` (nuevo): fotógrafos, banderilleros y la gente de los parques de
  asistencia pasan a cuerpos redondeados; la ropa de los parques usa los mismos tonos que el
  público.

### Niveles gráficos
- `js/gfx/quality_profiles.js` (nuevo): Bajo, Medio, Alto y Ultra. Cada nivel fija resolución
  (0,70 / 0,90 / 1,00 / hasta 1,50), sombras (sin / 512 / 1024 / 2048 suaves), distancia de
  dibujado (400 / 540 / 700 / 860 m), vegetación (35 / 70 / 100 / 100 %), polvo y humo, y
  cantidad de público (35 / 65 / 100 / 100 %). Vegetación y público se aplican al recargar el
  tramo. Los valores guardados de antes (ALTA, MEDIA, TURBO) siguen valiendo.

### Guardado
- No se renombró ninguna clave. Se agregan tres nuevas: `cmr04_v2_drive_stats`,
  `cmr04_v2_event_results` y `chrono_v5_touch_mode`. El archivo `save_01.txt` mantiene su
  formato y no incluye estas tres.

### Pruebas
- `src/test/chrono-phase67.test.ts`: niveles gráficos, sectores y estadísticas, eventos,
  penalización de asistencia y controles táctiles.

### Pendiente
- Los eventos y las estadísticas de manejo no viajan en `save_01.txt`.
- Sin desbloqueo de autos: los 13 están disponibles desde el inicio.
- Público en laderas muy empinadas (Col de Braus), laderas del cauce sin árboles en Finlandia y
  polvo, nieve y huellas según la superficie siguen como en la v5.2.

---

## v5.5 — Fase 8, partes 1 y 2: celular liviano y 30 tramos

### Celular y nivel Bajo
- **Arranque**: sin nada guardado, el juego arranca en nivel Bajo si el puntero es táctil o la
  pantalla mide menos de 900 px; en el resto arranca en Alto. Lo que la persona elija en Ajustes
  manda siempre (`js/gfx/quality_profiles.js`, `js/gfx/visual_fx.js`).
- **Modo liviano** (`CMR.Perf.isLite()`: celular o nivel Bajo):
  - física a 120 pasos por segundo con 4 pasos por cuadro como máximo (el resto sigue a 240);
  - tablero y mapa a resolución simple y redibujados un cuadro de por medio;
  - sin la reverberación larga del túnel (queda el eco corto);
  - la suciedad del auto se repinta de a saltos más grandes;
  - sin suavizado de bordes (se decide al abrir el juego).
- **Nivel Bajo** además:
  - `js/gfx/lite_mode.js` (nuevo): apaga las luces chicas de adorno (freno, escape, faros bajos,
    tablero, flash de fotógrafos, rebote de túnel, reflector del helicóptero), deja una sola luz
    de bengala y una de túnel, y cambia el material del terreno, las carpas y la utilería por uno
    simple. Al subir de nivel se restaura todo;
  - sin helicóptero, sin vida rural, sin puntos de actividad y con un tercio de los fotógrafos
    (tope de 9). Estos cuatro se aplican al cargar el tramo.
  - En celular, Bajo dibuja 1 a 1 con la pantalla (antes 0,70): más nítido y casi igual de liviano.
- **Para todos los niveles**:
  - la cabina detallada sólo se dibuja mirando desde adentro;
  - los grupos de utilería y público lejos del auto dejan de dibujarse con el mismo radio que el
    terreno; terreno y vegetación leen ese radio de `VisualFX.getCullRadius()` y
    `getSceneryDistance()` en vez de una tabla aparte.
- **Alcance de la cámara**: acompaña a la distancia de dibujado pero no baja de 1.180 m, porque
  el cielo (1.120 m) y las montañas del fondo quedarían cortados. El pedido era radio + 180 m; el
  recorte real lo hace el radio de dibujado.
- **Táctil**: manejando, la pantalla entera no hace zoom ni se desplaza; en vertical el tablero
  queda ordenado en una fila y por encima de los pedales.

Medido en un navegador automático (sin placa de video real), largada nocturna de El Cóndor -
Copina en nivel Bajo: de unas 1.390 a unas 550 piezas dibujadas por cuadro, y de 13 a 2 luces
chicas encendidas.

### 30 tramos
- `js/stages/stage_data.js`: un tramo se puede derivar de una ruta maestra con `reverse: true`
  (misma ruta al revés: giros, pendientes, peraltes, barrancos, vados y placas de hielo
  espejados) o `slice: [sectorInicio, sectorFin)` (recorte corto). Puentes y túneles viajan con
  sus sectores; las notas del copiloto y los arcos se rearman solos. Largada y llegada nunca
  caen dentro de un puente o un túnel.
- `03_PAISES_Y_TRAMOS/tramos_derivados.js` (nuevo): 20 tramos derivados. Con las 10 rutas
  maestras son 30, 6 por país: SS1 y SS2 (ida), SS3 y SS4 (vuelta), SS5 y SS6 (sprint).
  - Finlandia: Kakaristo - Hassi, Päijälä, Moksi - Leustu, Ruuhimäki.
  - Suecia: Vargåsen, Rämmen, Torsby, Likenäs.
  - España: El Montmell, Riudecanyes, La Mussara, Querol.
  - Monte Carlo: La Bollène - Peïra-Cava, Sospel - L'Escarène, Moulinet, Lantosque - Lucéram.
  - Argentina: Copina - El Cóndor, Giulio Cesare - Mina Clavero, Cuchilla Nevada, Santa Rosa -
    San Agustín.
- Oro, Plata y Bronce de los derivados se calculan según los kilómetros reales. Cada tramo tiene
  su `id`, así que récords y fantasmas son independientes.
- La vuelta no es un calco exacto de la ida: las ondulaciones chicas del camino se generan de
  nuevo, así que cambian lomas y badenes menores.

### Mundial
- 20 tramos: 4 por país (ruta 1, sprint de la ruta 2, ruta 2 y vuelta de la ruta 1), con parque
  de asistencia a mitad de cada rally y al terminarlo. La penalización de 10 segundos por minuto
  de más sigue igual.
- Una temporada guardada antes de este cambio sigue con sus 10 tramos y asistencia tras cada uno.

### Pruebas
- `src/test/chrono-phase8.test.ts`: detección de celular, nivel de arranque, paso de la física,
  recortes del nivel Bajo, los 30 tramos, tiempos por kilómetro y calendario del mundial.

### Pendiente al cierre de v5.5
- Resuelto en v5.6 (partes 3 y 4). Queda la parte 5.

## v5.6 — Fase 8, partes 3 y 4

### Selector de tramos (Tramo rápido y Contrarreloj)
- `js/ui/stage_carousel.js` (nuevo, sin DOM): cinta de cada tarjeta (LARGO, SPRINT, VUELTA, o
  NOCHE si el tramo completo se corre de noche), nombres cortos del clima, filtro por país,
  paso a la tarjeta vecina y el póster SVG con el trazado y el perfil de alturas.
- `js/ui/menus.js`: `renderServiceAreaPanel` y `renderStageAndWeatherPicker` pasan a un carrusel
  horizontal de tarjetas verticales sobre un fondo teñido por país. Arriba, la ruta
  (`CONTRARRELOJ / ARGENTINA`) y los botones TODOS, AR, FI, SE, ES, MC. Abajo, el clima
  (DESPEJADO, ATARDECER, NUBLADO, LLUVIA, NIEVE, NOCHE) y CORRER ETAPA, PUESTA A PUNTO, CAMBIAR
  VEHÍCULO y VOLVER.
- Se navega con clic, rueda, deslizando con el dedo y con las flechas. En esas dos pantallas las
  flechas mueven el carrusel en lugar de cambiar de sección.
- La tarjeta elegida lleva borde blanco de 4 px; las vecinas quedan más tenues.

### Garaje
- `js/vehicles/setup.js`: el estudio pasa a pantalla completa con fondo `#06070a`, piso oscuro
  mate, doce tubos LED blancos inclinados con su brillo en el piso y un marco de luz sobre el
  auto. La portada conserva el estudio claro. En modo liviano (celular o nivel Bajo) los tubos
  quedan pero sin sus tres luces de relleno.
- Ficha flotante arriba a la izquierda: modelo, clase, motor, tracción y potencia; barras de
  POTENCIA, VEL. MÁXIMA, ACELERACIÓN y MANEJO; cuadrante TIERRA/ASFALTO × ESTABLE/DERRAPE que se
  mueve con la tracción y la puesta a punto; cuadraditos de INTEGRIDAD y TRACCIÓN.
- Pestañas VEHÍCULOS, PUESTA A PUNTO y REPARACIÓN 3D; clases TODOS, WRC, KIT CAR, GRUPO B y RAID;
  vistas 360°, FRONTAL, LATERAL y TRASERA. Los paneles de puesta a punto y reparación se abren
  a la izquierda, translúcidos.
- Tira inferior con el perfil de cada auto y contador `02/13`. Las miniaturas se sacan una sola
  vez, de a una, mientras el garaje está abierto. En modo liviano se usan perfiles dibujados y
  no se arma ningún auto de más.
- Teclas: flechas cambian de auto, ENTER confirma, H muestra u oculta los datos, ESC vuelve. El
  auto también gira arrastrando con el dedo.
- `js/vehicles/garage_stats.js` (nuevo, sin DOM): clase de cada auto, barras, cuadrante y
  perfiles. El Lancia Delta Integrale queda en la pestaña WRC porque no es Grupo B.

### Pruebas
- `src/test/chrono-phase8-ui.test.ts`: cintas, clima, filtro por país, paso entre tarjetas,
  póster, potencia, clases, cuadrante y cuadraditos.

### Pendiente (parte 5 de la Fase 8)
- Verificación final completa y ZIP final.

## v5.7 — Fix crítico: 20 tramos 100% únicos + cobertura total de nieve y barro por clima
### 20 tramos reales sin repetir + sentido Ida / Vuelta al vuelo
- Se retiró `03_PAISES_Y_TRAMOS/tramos_derivados.js` del carrusel principal (evitando mapas repetidos).
- Se crearon **10 rutas maestras completamente nuevas e independientes** (4 tramos distintos por país = 20 rutas únicas):
  - Finlandia: `fi_ss3` (Kakaristo - Hassi) y `fi_ss4` (Ruuhimäki Forest).
  - Suecia: `se_ss3` (Vargåsen Crest) y `se_ss4` (Torsby Snowbanks).
  - España: `es_ss3` (El Montmell Fast) y `es_ss4` (Riudecanyes Pass).
  - Monte Carlo: `mc_ss3` (La Bollène - Vésubie) y `mc_ss4` (Sisteron - Thoard).
  - Argentina: `ar_ss3` (Tanti - Villa Bustos) y `ar_ss4` (Santa Rosa - San Agustín).
- `js/ui/menus.js` + `js/stages/stage_data.js`: nuevo botón `SENTIDO: IDA / VUELTA` en la barra inferior del carrusel que invierte cualquier tramo al vuelo (generando su versión `_rev` con récords y fantasmas propios sin duplicar tarjetas), elevando las combinaciones jugables a 40.
- `js/game/championship.js`: el Campeonato Mundial corre ahora los 20 tramos únicos reales (4 distintos por país, sin repetir trazados).

### Cobertura total de Nieve y Barro/Lluvia en cualquier tramo (Bajo, Medio, Alto y Ultra)
- `js/ui/menus.js`: al elegir manualmente un clima (`NIEVE`, `LLUVIA`, etc.), el clima queda bloqueado (`userLockedWeather`) y ya no se pisa al cambiar de tramo o de país; el botón `AUTO` vuelve al clima original de cada tramo.
- `js/gfx/lite_mode.js`: reenvía `vertexColors` en los materiales simplificados y escucha `weather:changed` para recompilar la superficie al instante en celular/nivel Bajo; los charcos de lluvia mantienen `keepPbr: true` para conservar el brillo de agua.
- `js/gfx/visual_fx.js`: tope móvil en nivel Bajo ajustado a `0.85x` para mayor estabilidad de FPS en celular.
- `js/stages/stage_builder.js`:
  - **Nieve (`snowfall`):** calzada, banquinas, terreno (`vertexColors = false`), muros de piedra, portales de túnel, puentes y vegetación ribereña 100% cubiertos en nieve invernal limpia, con física de nieve y estela blanca en los 5 países.
  - **Lluvia (`rain`):** terreno y banquinas embarrados (`vertexColors = false` + `mudTerrain` marrón húmedo), calzada de barro brillante en grava/nieve, asfalto negro húmedo reflectante en asfalto, bancos de nieve suecos convertidos en aguanieve embarrada, charcos visibles y agarre reducido realista.
  - Propagación completa del clima a `SceneryHD`, `StagePropsHD`, `RuralLifeHD`, `RallyPhotographers` e `IconicRallyFX`.
- `js/gfx/scenery_hd.js`, `js/gfx/stage_props_hd.js`, `js/gfx/rural_life_hd.js`, `js/gfx/particles_fx_hd.js`:
  - Árboles (84%), rocas (80%), pastos (94%), troncos, pircas, postes, techos de cabañas, carpas, gazebos, cercas y caminos rurales nevados en `snowfall` y oscurecidos/embarrados en `rain` (ocultando montículos de nieve virgen en lluvia).
  - Spray continuo de barro oscuro en lluvia sobre grava/nieve y nieve pulverizada blanca en tormenta de nieve en cualquier país.

## v5.8 — Identidad Global Dark Studio (Estética del Garaje en todo el juego + Pausa + HUD)
- `css/v58_dark_studio.css` (nuevo, cargado al final en `index.html`): unifica todo el juego bajo la paleta y el lenguaje visual del Garaje 360° (`#06070a` obsidiana, haces LED blancos diagonales, tipografía Barlow Condensed nítida, pastillas blancas activas `#ffffff` con tinta `#06070a` y rojo rally `#e02828` solo en acciones principales):
  - **Boot y Portada:** pantalla de arranque oscura con logotipo LED blanco/rojo y portada 360° sobre el mismo estudio oscuro con tubos LED blancos (`js/vehicles/setup.js` + `js/ui/menus.js`).
  - **Central de Rally:** Inicio, Campeonato Mundial, Eventos Especiales, Planilla de Tiempos (Récords) y Ajustes completamente migrados a Dark Studio.
  - **Selector de Tramos (Tramo rápido / Contrarreloj):** unificado al mismo fondo obsidiana `#06070a` con haces LED y tarjetas oscuras con borde blanco grueso en la etapa activa.
  - **Menú de Pausa y Pantalla de Llegada:** barra lateral oscura `#080a0f` con chips activos en blanco sólido y pantalla de resultados de etapa en gradiente obsidiana.
  - **HUD completo en pista (`js/ui/hud.js` + `css/v58_dark_studio.css`):** clúster dual-dial rediseñado en `#06070a` con 40 segmentos LED blancos/rojos, pastilla blanca `KM/H`, cronómetro, barra superior de sectores, radar GPS, widget de daños, placas de copiloto y controles táctiles armonizados.

## v5.9 — Menús AAA al nivel del Garaje 360° (Estudio 3D LED vivo en TODAS las pantallas)
- `js/vehicles/setup.js` + `js/ui/menus.js`: el Estudio 3D oscuro con tubos LED blancos y el auto rotando en tiempo real ahora corre detrás de **todas** las pantallas del menú principal (`renderMenuFrame` con encuadres dedicados para Inicio, Ajustes y vista panorámica para Mundial/Tramos/Eventos/Récords). En Inicio podés girar tu auto 360° arrastrando con mouse o dedo.
- `css/v59_aaa_menus.css` (nuevo, cargado al final en `index.html`):
  - **Cabecera flotante igual al Garaje:** se eliminó la barra negra sólida y se unificó al formato transparente `.crg-top` con pestañas de subrayado blanco de `3px` y pastilla clicable de Piloto + Auto a la derecha.
  - **Inicio (Showroom Hub 360°):** tu auto 3D domina el centro-derecha con los 12 tubos LED; a la izquierda flotan las 5 tarjetas de modo numeradas (`01`..`05`) con barrido blanco en hover, y abajo a la derecha una tarjeta táctica compacta de próximo tramo con mapa SVG + botón `LARGAR AHORA`.
  - **Mundial:** 5 pósters de rally translúcidos sobre el estudio 3D con bandera de país, mapa SVG de la etapa insignia, medallas por tramo, barra LED de progreso y selector de dificultad estilo Garaje.
  - **Tramo rápido / Contrarreloj:** carrusel flotando sobre el mismo estudio 3D LED que el Garaje.
  - **Eventos Especiales:** tarjetas 2×2 con póster SVG vertical, cadena de clima en pastillas, badge blanco de tiempo objetivo y barra de cuadraditos de desbloqueo.
  - **Récords:** Dossier de piloto con 4 tarjetas KPI, filtro rápido por país (`TODOS`, `AR`, `FI`, `SE`, `ES`, `MC`) y planilla translúcida.
  - **Ajustes:** panel translúcido a la izquierda dejando el auto 3D vivo a la derecha, idéntico a `PUESTA A PUNTO` dentro del Garaje.

## v5.10 — Piloto y Copiloto 3D + Audio de Cabina 1P + Realismo Invernal
- **Realismo invernal (`js/gfx/scenery_hd.js`, `js/stages/stage_builder.js`):**
  - Las ramas desnudas (`bareTree`), troncos (`wood`) y postes ya no se pintan de blanco en tormenta de nieve (`4%–6%` de frescura en vez de `48%`), manteniendo su corteza oscura real.
  - Los pinos nevados (`snowPine`) conservan su verde pino oscuro debajo de las capuchas blancas (`snowPineCap`); el resto de copas (`40%`) y rocas (`38%`) reciben escarcha realista sin quedar bloques blancos planos.
  - Los montículos de nieve (`buildDestructibleSnowbanks`) usan geometría más suave (`flatShading: false`) y base enterrada a `-0.36 m` para fundirse con la banquina.
- **Piloto y Copiloto 3D (`js/gfx/cars_hd.js`, `js/gfx/cockpits_hd.js`):**
  - En exterior (y Garaje 360°): cristales más cristalinos (`opacity: 0.34`), butacas envolventes con orejeras y piloto + copiloto con buzo ignífugo FIA del equipo, arnés de 4 puntos, soporte HANS, cascos con visera oscura, micrófono boom y libreta de pacenotes animada. La cabeza del piloto gira hacia la curva.
  - En 1ra persona (Cabina): el casco exterior del piloto se oculta para no tapar la cámara, el copiloto sigue sentado a la derecha leyendo las notas y aparecen las **manos enguantadas y antebrazos del piloto agarrando el volante en 9 y 3 en punto**, girando con la dirección y soltando la mano derecha hacia la palanca secuencial o el freno de mano al accionarlos.
- **Acústica realista en 1ra persona (`js/audio/sound_engine.js`):**
  - Transición suave al cambiar de cámara (`C`): en cabina (`cockpit`), el audio exterior (público, viento, lluvia, helicóptero, rodadura) pasa por un filtro pasabajos de chasis (`1380 Hz`), el motor gana resonancia cálida de carrocería (`+5.8 dB` en `185 Hz`), la **caja de cambios secuencial de dientes rectos** sube `4.2x` con armónico metálico dedicado, el turbo/admisión toma más presencia y se escuchan **piedritas golpeando los bajos metálicos** al andar rápido en tierra.
  - Integrada también la cama estéreo limpia pre-renderizada de multitud y aplausos (`crowdVoiceBuffer` + `crowdClapBuffer`, cero ruido VHS).
- **HUD (`js/ui/hud.js`):** pastilla blanca `KM/H` agrandada dentro del tacómetro para lectura nítida.

## v5.11 — Fix Garaje Móvil, Calidad ULTRA Real, Manos 1P e Interior Visible en 3ra Persona
- **Garaje 360° nítido y sin solapamientos en celular (`js/core/engine.js`, `js/vehicles/setup.js`, `css/v56.css`):**
  - Antialiasing (`MSAA`) siempre activo + resolución del estudio 3D a `1.75x DPR` (restaurando la resolución de carrera al salir del garaje) + luces LED encendidas también en celular.
  - Miniaturas 3D reales en la tira inferior del garaje habilitadas también en celular (render liviano `224×92` escalonado de a 1 auto por turno).
  - Encuadre horizontal en celular desplazado a la derecha (`-16.5%` ancho) y ficha izquierda compactada (`min(220px, 34vw)`) para cero superposición entre las barras de stats y el auto.
- **Calidad gráfica hasta ULTRA real (`js/gfx/quality_profiles.js`, `js/ui/menus.js`, `js/gfx/visual_fx.js`, `css/v59_aaa_menus.css`):**
  - `CALIDAD GRÁFICA` y `DISTANCIA DE DIBUJADO` pasan a filas de ancho completo con wrap seguro para que los 4 botones (`BAJO | MEDIO | ALTO | ULTRA`) se vean y funcionen siempre.
  - `Perf.isLite()` ahora sigue la calidad elegida (arranca en `BAJO` en celular, pero al subir a `MEDIO / ALTO / ULTRA` libera resolución hasta `2.0x DPR`, sombras 2048 suaves, física 240 Hz y HUD 2x).
- **Manos y antebrazos 100% dentro de la cabina (`js/gfx/cockpits_hd.js`):**
  - Corregido `placeForearm()` usando cuaternión en espacio **local** (`setFromUnitVectors`) en vez de `lookAt()` en espacio mundial (que giraba los brazos hacia afuera del auto al alejarse del origen), codos centrados dentro de la butaca y ocultamiento automático fuera de vista cabina.
- **Interior 3D visible en 3ra persona y Garaje (`js/gfx/cars_hd.js`):**
  - Se mantiene visible el interior completo del auto (tablero, volante girando, jaula delantera, consola, palanca secuencial, freno de mano, butacas y tripulación) a través de cristales claros (`opacity: 0.28`), saltando en 3ra persona solo los redibujos costosos exclusivos de 1P.

## v5.12 — Público Asustado, Tripulación Aerodinámica, Interior 3P Completo y Colisiones Reales
- **Público con comportamiento de susto/pánico (`js/gfx/stage_props_hd.js`, `js/audio/sound_engine.js`):**
  - Cuando el auto se acerca a gran velocidad o despista hacia los espectadores, las personas detectan el peligro, **retroceden corriendo/saltando lejos de la trayectoria** (hasta ~3.4 m adaptándose al terreno), **se agachan/inclinan hacia atrás y levantan ambos brazos cubriéndose la cabeza y el rostro** con sobresalto sonoro (`playCrowdGasp`) en estéreo. Cuando pasa el auto, vuelven lentamente a su lugar.
- **Piloto y Copiloto aerodinámicos + Interior 100% visible en 3ra persona (`js/gfx/cars_hd.js`, `js/gfx/cockpits_hd.js`):**
  - `glassMat.depthWrite = false` y `cabGlassMesh.renderOrder = 6` eliminan el recorte Z detrás del parabrisas para que **todos** los detalles interiores (volante, pantalla digital encendida, jaula, palancas, espejo, red lateral y tripulación) se vean nítidos desde cualquier ángulo exterior y en el Garaje.
  - Volante elevado (`beltY + 0.072`) y ampliado (`rimR = 0.138`) con pantalla digital inicializada desde el primer cuadro.
  - Piloto y copiloto re-esculpidos con **silueta atlética y aerodinámica**: torso cónico en V (`LatheGeometry`), hombreras, collarín HANS de carbono, arnés de 6 puntos con hebilla, **cascos en forma de lágrima con alerón trasero y visera iridio curva** posicionados `14–15 cm` debajo del techo (100% visibles a través del parabrisas en WRC y Raid #23), brazos articulados en 2 segmentos agarrando el volante (y rotando al doblar) y libreta de carbono inclinada para el copiloto.
- **Colisiones completas para piedras chicas y todos los elementos del entorno (`collisions.js`, `biome_presets.js`, `scenery_hd.js`, `stage_props_hd.js`, `iconic_rally_fx.js`, `rural_life_hd.js`, `stage_builder.js`):**
  - Piedras chicas (`smallStones`) y troncos caídos (`fallenLog`) ahora colisionan físicamente (`"small_rock"`): empujan el auto, sacuden la suspensión con brinco vertical y chispa/impacto real.
  - Colisiones agregadas a **hitos kilométricos, postes laterales, pircas, vallas publicitarias, columnas de arcos de largada/meta, carpas de acampamento y gazebos, cabañas, casas rurales, cercas de madera, pilas de leña, parrillas/fogatas y vehículos de apoyo/camionetas estacionadas**, además de ampliar el radio de colisión fuera de pista hasta `roadHW + 38 m`.

## v5.13 — Fix Volante en Garaje, Manos 1P Esculpidas, Público Realista y Sobrepasos del Helicóptero TV
- **Volante siempre visible en Garaje y 3ra persona (`js/vehicles/setup.js`, `js/gfx/cockpits_hd.js`):**
  - Corregido el bug por el que `buildStudioFakePhys()` no definía `steerAngle`, provocando `NaN` en `steerGroup.rotation.z` y ocultando el volante en el Garaje. Se agregaron `steerAngle`, `rpm`, `turboBar`, `gLat`, `gLon` y guarda segura `-(phys.steerAngle || 0) * 2.55`.
- **Manos 1P y exteriores anatómicas (cero bloques tipo Lego) (`js/gfx/cockpits_hd.js`, `js/gfx/cars_hd.js`):**
  - Guantes de rally FIA oscuros con dorso ergonómico suavizado, almohadilla de nudillos con color del equipo, **4 dedos individuales articulados envolviendo el aro**, pulgar de 2 falanges, muñeca cónica y **antebrazo anatómico en `LatheGeometry`**.
- **Público mucho más realista (`js/gfx/stage_props_hd.js`):**
  - Piernas pivoteadas desde la **cadera** con zapatillas/botas integradas, parka/campera bajando sobre la pelvis (cero hueco en la cintura), brazos pivoteados desde los **hombros** (nunca se desconectan al festejar o cubrirse del susto), gorras deportivas curvas con visera y gorros de lana calzados **al ras de la cabeza** (cero bloques flotantes), más texturas de cabello/rostro, cierre de campera y pantalón/calzado.
- **Helicóptero TV con sobrepasos rasantes en carrera (`js/gfx/tv_helicopter.js`):**
  - Nueva máquina de vuelo (`chase → approach → overtake → lead_film → bank_away`): cada `16–26 s` (el primero a los ~11 s), el helicóptero desciende a `9.5–12.5 m`, se inclina agresivamente hacia adelante y **te supera en velocidad** (`+22 m/s` sobre tu auto, hasta ~280 km/h) cruzando delante de tu parabrisas, se mantiene filmándote unos segundos adelante con estela de polvo/nieve del rotor y luego vira alejándose.

## v5.14 — Movilidad Articular Completa en Todas las Personas + Estética Estilizada Limpia
- `js/gfx/crowd_rig.js` (nuevo, cargado en `js/core/loader.js`): motor unificado de esqueletos jerárquicos con cinemática directa (`Forward Kinematics`) y diseño estilizado minimalista de bajo poligonaje (silueta limpia, gorro cónico al ras, colores mate nítidos y cero rostros raros):
  - **10+ piezas articuladas por persona (InstancedMesh a 60 FPS):** `Pelvis → Cadera I/D → Muslo → Rodilla I/D → Pierna + Calzado`, `Torso (inclinación + torsión) → Cuello → Cabeza (sigue el auto) → Gorro`, y `Hombro I/D → Brazo superior → Codo I/D → Antebrazo + Mano` (+ paraguas acoplado a la mano derecha en tormenta).
  - **5 animaciones orgánicas naturales + modo Susto/Huida:** saltos con flexión previa y amortiguación de rodillas, aplausos rítmicos con codos doblados frente al pecho, puños alternados con torsión de torso, espectadores filmando con celular siguiendo el auto, saludos asimétricos, y **carrera de huida con rodillas altas y codos flexionados cubriéndose el rostro** si el auto se acerca o despista hacia ellos.
- **Cero personas quietas en todo el juego:**
  - `js/gfx/iconic_rally_fx.js`: toda la multitud de las laderas (Copina y Turini, día y noche, que antes estaba 100% estática) ahora corre con `CrowdRig` articulado en vivo.
  - `js/gfx/stage_props_hd.js` y `js/gfx/activity_hubs_hd.js`: público principal, nocturno y de hubs/campamentos migrados a esqueletos articulados completos.
  - `js/gfx/rally_events_hd.js` y `js/gfx/rural_life_hd.js`: comisarios de bandera amarilla y comisarios de cruce STOP ahora tienen rodillas, caderas, torso, cabeza, hombros y codos articulados que reaccionan al paso del auto.

## v5.15 — Fix Paraguas de Espectadores en Tormenta
- `js/gfx/crowd_rig.js`:
  - El paraguas ahora toma la posición mundial exacta de la mano derecha (`_vHand`) pero mantiene su orientación **siempre vertical sobre la cabeza** (con leve inclinación natural al viento/carrera), eliminando el giro invertido al correr o festejar.
  - La lona del paraguas subió al tope real del palo (`y = 0.80` sobre palo de `-0.06..+0.90 m`), evitando que el mástil atraviese la cúpula por arriba y dejando holgura limpia sobre el gorro/cabeza del espectador.
  - En lluvia o tormenta de nieve, el brazo derecho conserva la postura de agarre del paraguas incluso al asustarse y correr, mientras el brazo izquierdo sigue cubriendo el rostro.

## v5.16 — 8 Tramos Reales Nuevos (6 Ciudades Urbanas + 2 Bosques Cerrados) = 28 Rutas Únicas
- **Motor Urbano 3D (`js/gfx/urban_city_hd.js`, nuevo en `loader.js`):**
  - Veredas continuas elevadas con cordones de granito, sendas peatonales (cebras) y líneas urbanas sobre asfalto.
  - Edificios de 2 a 12 pisos en 2 filas (frentistas + skyline trasero) con 5 estilos arquitectónicos regionales (`argentina_modern`, `barcelona_eixample`, `salou_coastal`, `monaco_belle_epoque`, `nordic_city`), locales comerciales con toldos, balcones, equipos HVAC en azoteas y ventanas cálidas que se encienden automáticamente de noche, al atardecer o bajo lluvia.
  - Farolas urbanas con halos nocturnos, semáforos LED en esquinas cerradas, barreras Jersey de hormigón, pilas de cubiertas FIA rojo/blanco, paradas de colectivo, autos estacionados y árboles/palmeras urbanos en canteros, todos con colisiones sólidas en `CollisionWorld`.
- **6 Tramos Urbanos Reales (fieles a etapas callejeras del WRC):**
  - Argentina: `ar_ss5` (**Villa Carlos Paz Urbano** — Costanera del Lago San Roque y Puente Cassaffousth) y `ar_ss6` (**Córdoba Parque Sarmiento** — bulevares céntricos y túnel urbano).
  - España: `es_ss5` (**Barcelona Montjuïc** — especial nocturna urbana con túnel olímpico y bloques Eixample) y `es_ss6` (**Salou Paseo Marítimo** — callejero costero con hoteles, palmeras y puente marina).
  - Monte Carlo: `mc_ss5` (**Monte Carlo Port Hercule** — calles del Principado, edificios Belle Époque y Túnel del Larvotto).
  - Finlandia: `fi_ss5` (**Jyväskylä Harju City** — clásica súper especial urbana entre edificios nórdicos y la colina Harju).
- **2 Tramos de Bosque Cerrado Real (`deep_forest_tunnel` y `deep_boreal_woods` en `biome_presets.js`):**
  - Finlandia: `fi_ss6` (**Myhinpää Deep Forest** — túnel vegetal cerradísimo de abetos y abedules gigantes, rasantes encadenadas, puente de madera y 2 vados).
  - Suecia: `se_ss5` (**Finnskogen Deep Woods** — bosque boreal fronterizo nevado con pinos enormes pegados al camino, puente forestal, túnel de roca y placas de hielo).
- **UI & Mundial:** el carrusel muestra cintas `URBANO` y `BOSQUE`, superficie real por tramo (incluyendo `ASFALTO` en las etapas urbanas de Argentina y Finlandia) y el Campeonato Mundial se expande automáticamente a los 28 tramos únicos (56 recorridos con `IDA / VUELTA`).

## v5.17 — Reemplazo de Urbanos por 10 Bosques Reales CMR 04 (8 Países, 32 Tramos) + Vegetación Realista Global
- **Adiós tramos urbanos, bienvenidos 10 bosques fieles a Colin McRae Rally 04 (32 rutas únicas / 64 con Ida y Vuelta):**
  - Se eliminaron los 6 tramos urbanos y se incorporaron **3 nuevos países completos** (`UK` Reino Unido / Gales, `JP` Japón / Niigata y `US` EE.UU. / Colorado) con su propia iluminación solar/niebla (`place_light.js`), cordilleras 360° (`horizon_world.js`), relieve geomorfológico (`stage_builder.js`), banderas ondeando (`rally_events_hd.js`), rivales IA (`championship.js`) y pestañas en todos los menús (`AR | FI | SE | ES | MC | UK | JP | US`).
  - **10 tramos CMR 04 nuevos** (además de mantener `Finnskogen Deep Woods` y `Myhinpää Deep Forest`):
    * Finlandia: `fi_ss5` **Koikkala** (bosque boreal cerrado, grandes saltos, puente y vado).
    * Suecia: `se_ss6` **Höljes** (bosque invernal nevado densísimo, bancos de nieve, puente y placas de hielo).
    * España: `es_ss5` **Valle d'Aran** (bosque pirenaico de pinos negros, asfalto abrasivo/desgastado, túnel y horquillas) y `es_ss6` **Villanova de Sau** (bosque catalán de pinos y encinas + puente sobre embalse).
    * Reino Unido: `uk_ss1` **Tylwch** (bosque galés cerradísimo bajo lluvia, grava y barro, 2 vados y puente) y `uk_ss2` **Dylife (Clwyedog)** (bosque de coníferas galés rápido + 2 vados).
    * Japón: `jp_ss1` **Yuzawa** (bosque gigante de cedros *sugi* bajo lluvia, asfalto mojado y túnel) y `jp_ss2` **Tokamachi** (cedros altísimos de Niigata, asfalto húmedo/mojado, puente y túnel).
    * EE.UU.: `us_ss1` **Pine Valley** (pinos ponderosa de Colorado, grava veloz, crestas, puente y vado) y `us_ss2` **Wood Cove** (bosque cerrado al atardecer con rocas con musgo y vado).
- **Vegetación realista al nivel de Finnskogen en TODOS los tramos existentes (`biome_presets.js`, `scenery_hd.js`):**
  - Se acercó la banda de vegetación cercana (`nearBand.min: 2.4–2.6 m`), se agrandaron las escalas de los árboles a proporciones reales (`0.86–1.90×`) y se elevó `TREE_COVER` en Finlandia (`92%`), Suecia (`90%`), Monte Carlo (`82%`), España (`78%`), Argentina (`62%`, más monte serrano y pajonales tupidos), Reino Unido (`96%`), Japón (`96%`) y EE.UU. (`94%`).

## v5.18 — Entornos Fieles a la Vida Real (Tabla CMR 04 / 2005 Completa · 11 Países · 38 Tramos)
- **Nuevos elementos 3D regionales (`js/gfx/scenery_hd.js`, `js/gfx/stage_props_hd.js`):**
  - **Eucaliptos australianos (`eucalyptus`):** tronco alto de corteza clara y copa abierta verde-azulada del *outback*.
  - **Viñedos en pendiente (`vineyardRow`):** 3 hileras paralelas de postes de madera y setos de vid adaptados a la inclinación del terreno (Alemania Mosela y España Cataluña/Pirineos).
  - **Fardos de heno agrícolas (`hayBale`):** campos abiertos rurales de Alemania, Reino Unido y España.
  - **Cercas de piedra continuas (`pircas`)** en caminos rurales de Reino Unido, España, Grecia y Alemania, **cercas rústicas de madera** en Australia/UK, y **arquitectura rural por país** (granjas de piedra en Gales, aldeas blancas con postigos azules en Grecia, casas entramadas *Fachwerk* en Alemania, casas rurales de madera/teja en Japón y galpones del outback en Australia).
- **3 países nuevos completando el 100% de la tabla CMR 04 / 2005 (+6 tramos = 38 rutas únicas / 76 con Ida y Vuelta):**
  - **Australia (`AU`):** `au_ss1` **Ellendale** y `au_ss2` **Manjimup** — tierra rojiza terracota, gravilla suelta, eucaliptos dispersos, matorral seco, puentes de madera y cercas rurales.
  - **Grecia (`GR`):** `gr_ss1` **Embesos** y `gr_ss2` **Fourna** — montaña árida rocosa, tierra rota con piedras, vegetación baja, barrancos profundos y aldeas de piedra.
  - **Alemania (`DE`):** `de_ss1` **Mosel Weinberge** y `de_ss2` **Baumholder Tal** — asfalto estrecho entre viñedos en pendiente del Mosela, muros de piedra, campos agrícolas con fardos, río Mosela y tramos dentro de bosques cerrados.
- **Tramos existentes ajustados a la tabla real:**
  - **Finlandia (`fi_ss5`, `fi_ss6`):** lagos nórdicos junto al camino añadidos también en Koikkala y Myhinpää.
  - **EE.UU. (`us_ss1`, `us_ss2`):** cañones/desfiladeros rocosos tipo Colorado (Pikes Peak) y puentes de madera auténticos (`getBridgeDeckTexture("usa")`).
  - **España (`es_ss1..6`):** viñedos rurales, muros de piedra, pueblos pequeños y campos abiertos.
  - **Reino Unido (`uk_ss1`, `uk_ss2`):** caminos estrechos (`4.75 m`), barro, cercas de piedra y pasos por granjas/aldeas.
  - **Japón (`jp_ss1`, `jp_ss2`):** desfiladeros boscosos de montaña, barreras metálicas, túneles y aldeas rurales japonesas.

## v5.19 — Cintas de Entorno en Tarjetas + 3 Arquitecturas Reales de Túneles (18 Túneles Reemplazados)
- **Cintas de entorno en el carrusel (`js/ui/stage_carousel.js`, `js/ui/menus.js`, `css/v56.css`):**
  - Se reemplazó `"LARGO"` / `"NOCHE"` por el **tipo de entorno real** de cada tramo con color propio: **`BOSQUE`**, **`BOSQUE NIEVE`**, **`CAMPIÑA`**, **`CAÑÓN`**, **`OUTBACK`**, **`MONTAÑA`**, **`COSTA`**, **`ALPES`**, **`SIERRAS`**, **`ÁRIDO`** y **`VIÑEDOS`** (manteniendo la etiqueta visible incluso en modo `VUELTA`).
- **3 tipos de túneles fieles a la vida real (`js/stages/stage_builder.js`, `js/stages/stage_data.js`, `js/gfx/tunnel_fx_hd.js`):**
  - **`raw_rock` (Túnel excavado en roca viva sin revestir):** bóveda de roca tallada irregular con relieve 3D facetado, afloramientos rocosos en la boca sin cartel artificial, balizas reflectantes discretas y **carámbanos de hielo colgando del techo (`icicles`)** en zonas frías. Aplicado en: España (`Montserrat` y `Daurada` en caliza cálida; `El Montmell` en roca oscura), Monte Carlo (`Sospel`, `Gorges Vésubie` y `Peïra-Cava` con carámbanos), Finlandia (`Kallio` y `Ruuhimäki` en granito) y Suecia (`Finnskogen` con carámbanos).
  - **`avalanche_gallery` (Galería anti-aludes abierta con columnas):** muro de hormigón contra la montaña, techo plano de hormigón, **lado abierto al valle/cielo con columnata cilíndrica continua y guardarrail metálico** (y terreno abierto hacia el barranco para ver el paisaje entre columnas). Aplicado en: Monte Carlo (`Col de Turini`), Japón (`Yuzawa`), Suecia (`Värmland` y `Torsby`) y España (`Coll de Lilla`).
  - **`stone_portal_amber` (Portal de mampostería de piedra oscura + túnel revestido con doble hilera de luces ámbar):** frente de bloques de piedra oscura con contrafuertes de hormigón y doble fila paralela de luminarias cálidas de sodio + ventiladores y carteles `EXIT`. Aplicado en: España (`Vielha — Valle d'Aran`), Japón (`Tokamachi`), Alemania (`Baumholder`) y Suecia (`Hagfors`).

## v5.20 — Túneles Pulidos (Sin Pinchos), Árboles/Plantas Aerodinámicos por Zona y Fauna Regional Real
- **Túneles pulidos (`js/stages/stage_builder.js`):**
  - Eliminados por completo los pinchos/carámbanos colgantes (`icicleMats`) del techo de los túneles de roca viva.
  - Bóveda `raw_rock` suavizada a 13 puntos con estrato orgánico sutil y afloramientos esculpidos (`IcosahedronGeometry`) en la boca; galerías anti-aludes (`avalanche_gallery`) pulidas con columnas cilíndricas suaves de 12 lados y capiteles/ménsulas de hormigón conectando con la losa.
- **Árboles, plantas y arbustos aerodinámicos y 100% diferenciados por zona (`js/gfx/scenery_hd.js`, `js/gfx/biome_presets.js`):**
  - Se eliminaron todas las cajas rectangulares (`makeBox`) de las copas de árboles, eucaliptos, viñedos y helechos: reemplazadas por geometrías orgánicas esculpidas (`makeCanopyBlob` con `IcosahedronGeometry` suavizada en gota, copas cónicas curvas `makeSweptBoughTier` con `LatheGeometry` y frondas curvas de helechos).
  - **7 nuevas especies regionales para que cada país tenga flora propia (no más pinos repetidos):**
    * **Japón:** **Bambú Moso** (`bamboo`) + **Arce Japonés / Momiji** (`jpMaple` carmesí/naranja) + cedros *sugi*.
    * **Estados Unidos (Colorado):** **Álamo Temblón Dorado** (`aspen`) + Pinos Ponderosa + **Salvia plateada** (`sagebrush`).
    * **Reino Unido (Gales):** **Roble Británico** (`oak`) + **Brezo florido** morado/dorado (`heather`) + abedules.
    * **Australia (Outback):** **Eucalipto Ghost Gum** aerodinámico + **Acacia / Wattle** (`acacia` copa parasol) + matorral seco.
    * **Alemania (Mosela):** **Robles europeos** (`oak`) + viñedos orgánicos en pendiente + fardos de heno.
- **Fauna regional orgánica en los 11 países (`js/gfx/rally_events_hd.js`, `js/gfx/rural_life_hd.js`):**
  - Todos los animales silvestres que cruzan la ruta y los rebaños rurales fueron re-esculpidos con formas redondeadas/aerodinámicas y adaptados a cada región: **Canguros saltando** y **Dingos** en Australia; **Ciervos Sika manchados**, **Jabalíes** y **Macacos** en Japón; **Alces Wapití** y **Osos de las Rocosas** en EE.UU.; **Vacas Highland**, **Ovejas galesas**, **Ciervos** y **Zorros** en Reino Unido; **Guanacos**, **Zorros serranos** y **Vacas** en Argentina; **Renos** y **Liebres árticas** en Suecia/Finlandia; **Cabras montesas** en España, Grecia y Monte Carlo; **Corzos** y **Jabalíes** en Alemania.

## v5.21 — Helicóptero (Hojas + Tierra/Pasto, Sonido 3 Capas y Fix Luz) + 6 Arquitecturas de Puentes
- **Fix de la luz del helicóptero apuntando hacia arriba (`js/gfx/tv_helicopter.js`):**
  - Corregido el giro del cono volumétrico (`rotateX(-Math.PI / 2)` en lugar de `+Math.PI / 2`) y llamada previa a `heliRoot.updateMatrixWorld(true)` antes de `searchBeamGroup.lookAt(_tmpTarget)` para que el reflector apunte **siempre hacia abajo sobre el camino**.
- **Downwash de hojas de árboles + tierra/pasto bajo el helicóptero (`js/gfx/scenery_hd.js`, `js/gfx/tv_helicopter.js`):**
  - Nuevo registro espacial O(1) de árboles cercanos (`SceneryHD.findNearbyTrees`): al pasar bajo cerca de la arboleda, el helicóptero desprende **ráfagas de hojas remolineando** con el color real de cada árbol (arces rojos de Japón, álamos dorados de EE.UU., abedules/robles/eucaliptos, etc.).
  - Al volar bajo sobre pasto, tierra o nieve, levanta un **anillo de polvo/tierra/nieve** (`spawnPuff`) más **terrones y briznas de pasto** (`spawnChip`) adaptados al color del suelo de cada país.
- **Audio real y potente de helicóptero (`js/audio/sound_engine.js`, `js/gfx/tv_helicopter.js`):**
  - Sintetizador de 3 capas con **golpe rítmico de aspas ("WOP-WOP-WOP")**, sub-bajo del rotor, **silbido sutil de turbina**, **paneo estéreo izquierda/derecha** y **efecto Doppler** al sobrepasarte.
- **6 arquitecturas reales de puentes (los 44 puentes actualizados en los 38 tramos, `js/stages/stage_builder.js`):**
  - `hanging_stone` (Colgante histórico de pilares de piedra + cables parabólicos y backstays — ej. Copina I).
  - `hanging_steel` (Colgante metálico con torres altas de acero de 8.6 m, vigas superiores y crucetas X, pintado por región — ej. Copina III, Japón rojo bermellón, España, Suecia, EE.UU.).
  - `cable_stayed` (Atirantado moderno con pilón A-frame de 11.2 m y abanico de cables diagonales — ej. Giulio Cesare, Penedès, Tokamachi, Río Mosela).
  - `steel_arch` (Arco metálico *bowstring* parabólico de 7.4 m sobre la ruta con tirantes verticales — ej. Päijänne, Höljes, Clwyedog, Escornalbou, Baumholder).
  - `timber_truss` (Reticulado rústico de madera con portales, diagonales Pratt y travesaños — ej. Pine Valley, Koikkala, Myhinpää, Ellendale).
  - `stone_arch` (Puente histórico de arcos de piedra bajo el tablero — ej. Copina II, Altas Cumbres, Roquebillière, Tylwch, Embesos).

## v5.22 — Optimización Mobile 60 FPS en Calidad ULTRA 100% (Sin Perder Calidad Visual)
- **Resolución inteligente + Escalado Dinámico (DRS) en celular (`quality_profiles.js`, `visual_fx.js`, `engine.js`):**
  - En celular ULTRA, el render arranca en `1.35×` con MSAA activo (nítido en pantalla móvil sin el costo 4× de `2.0×`) y un **DRS silencioso** ajusta suavemente el `pixelRatio` entre `0.88×` y `1.35×` si los FPS bajan de 53.5, recuperando resolución automáticamente al estabilizar 60 FPS. En PC sigue intacto a `2.0×`.
  - Distancia de dibujado móvil ajustada a `580–600 m` (justo detrás de la niebla atmosférica, eliminando ~40% de chunks invisibles).
- **Sombras 2.5× más rápidas e igual de nítidas en celular (`visual_fx.js`, `engine.js`, `setup.js`, `stage_builder.js`):**
  - En celular ULTRA se usa `PCFShadowMap` por hardware (4-tap) con mapa `1024 px` en frustum compacto de `30 m` (`5.8 cm/texel`) y actualización a **30 Hz** (`autoUpdate = false`, refresco cada 2 frames manejando y al instante en Garaje/Foto/Cambio de tramo).
- **Árboles y arbustos con -60% triángulos y sombreado aún más suave (`scenery_hd.js`):**
  - `makeCanopyBlob` migrado a esferas indexadas con normales suaves (`SphereGeometry` 6×4 en móvil / 7×5 en PC) en lugar de icosaedros planos de 80 triángulos por copa; `makeSweptBoughTier` simplificado a 5 anillos suaves.
  - Chunks de bosque reducidos de `300 m` a `150 m` en celular y frustum culling desde `85 m` -> descarta ~65% más árboles fuera de cámara.
- **Presupuesto fijo de luces dinámicas en móvil (17 → 4 luces en shaders, `cars_hd.js`, `cockpits_hd.js`, `iconic_rally_fx.js`, `tunnel_fx_hd.js`, `stage_builder.js`, `tv_helicopter.js`):**
  - Reduce drásticamente el bucle de `PointLight` en todos los fragment shaders móviles manteniendo el 100% de sprites, haces volumétricos, faros `SpotLight`, bengalas y reflejos PBR.
- **Optimización CPU y subidas GPU (`quality_profiles.js`, `particles_fx_hd.js`, `crowd_rig.js`, `hud.js`, `weather.js`, `cars_hd.js`, `cockpits_hd.js`):**
  - Física estable a **120 Hz** en celular incluso en Ultra (-50% CPU de substeps con manejo idéntico).
  - Partículas volumétricas: cero subidas de `Float32Array` cuando no hay partículas activas (`puffsDirty`/`chipsDirty`).
  - Público articulado a **30 Hz** (con `dt` acumulado) en celular (-50% subidas de matrices).
  - HUD 2D alternado en celular (tacómetro en frames pares, minimapa en impares) + caché de récord por tramo sin leer `localStorage` cada frame.
  - Espejo retrovisor 1P cada 5 frames en celular, suciedad cada `0.14` y tormenta optimizada (`900` gotas / `720` copos).

## v5.23 — HUD Móvil Sin Superposiciones + Selector de Resolución HD / Full HD / Nativa (Web y Móvil) + Salto Real de FPS en Celular
- **HUD táctil móvil limpio (`css/v54.css`):**
  - **Velocímetro fuera del centro:** movido limpio abajo a la derecha (a la izquierda de `FRENO`) con escala compacta (`0.62×` / `0.54×` en pantallas angostas), dejando el auto 100% despejado en el centro.
  - **`VOLVER`, `CÁM` y `II` (Pausa):** reubicados flanqueando la tarjeta de notas del copiloto (`±78 px` del centro) para no tapar nunca las flechas de curva.
  - **Minimapa y `MANO`:** minimapa subido y compactado (`top: 58px`, `0.72×`) y botón `MANO` estilizado sin tapar nunca la distancia restante.
- **Selector real de RESOLUCIÓN para Web y Celular (`quality_profiles.js`, `visual_fx.js`, `engine.js`, `menus.js`):**
  - Nueva fila **RESOLUCIÓN (WEB Y MÓVIL)** en `07 CONFIG -> 01 GRÁFICOS` con **`AUTO`**, **`720P HD`**, **`900P`**, **`1080P FHD`** y **`NATIVA`**, mostrando en vivo la resolución exacta en píxeles del canvas (ej. `1620 × 720 px`), más interruptor **ESCALADO AUTO-FPS (DRS)** para fijar la resolución HD elegida sin degradarla.
  - En celular en modo `AUTO` (Alto/Ultra) apunta ahora a **720p HD nítido** en vez de caer a 360p borroso.
- **Salto masivo de FPS en celular (20 FPS → 50–60 FPS en Ultra HD, `engine.js`, `scenery_hd.js`, `stage_builder.js`, `crowd_rig.js`):**
  - En celular se desactiva el 4× MSAA pesado (`antialias: false` en móvil, intacto `true` en PC) para liberar ~45% de fillrate y renderizar en **HD real nítido**.
  - Chunks de bosque en `320 m` (baja de ~500 draw calls a ~55 draw calls en móvil), presupuesto de vegetación compensado con escala `1.12×` (-62% triángulos manteniendo el bosque cerrado) y recorte de maleza baja (`fern`/`heather`/`grassPatch`) a `165 m`.
  - Terreno móvil con `TILE_SEGS = 24` (-56% vértices), `MeshLambertMaterial` + `FrontSide` (4× menos costo de shader en terreno mate) y **frustum culling por cámara** en los chunks de terreno (~60% menos tiles dibujados detrás del auto).
  - Público articulado con `MeshLambertMaterial` en móvil (3.5× más rápido en fragment shader con idéntico look).

## v5.24 — Pack Completo CMR 2005 (Bloques A + B + C · 42 Tramos Únicos en 11 Países)
- **Bloque A — Geometría real de tramos, Precipicios físicos y Puente Cubierto (`stage_builder.js`, `stage_data.js`, `cmr2005_world_hd.js`):**
  - **Desvíos y cruces reales en T/Y (`junctions`):** en curvas cerradas (y en desvíos marcados `junction: true`) la ruta principal continúa ~46 m con barrera de malla naranja a ~10.5 m y señal triangular de cruce antes de llegar, obligando a leer las notas para no pasarse de largo.
  - **Precipicios reales sin pared invisible:** en todos los sectores con barranco (`valley`) se retiró el muro invisible pegado a la pista (`effWall = locHW + 24 m`); si te pasás de largo caés físicamente por la ladera y el sistema te repone en pista con **`+5.0s`** de penalización.
  - **Muros de contención de piedra altos (`4.2 m`) con musgo/hiedra** en cortes de roca (`rockCut`) y horquillas de montaña (España, Monte Carlo, Japón, Alemania, Reino Unido, Grecia y Argentina), con colisión sólida `stonewall`.
  - **7.ª arquitectura de puente — Puente Cubierto de Madera (`covered_timber`):** paredes de madera con ventanales, techo a dos aguas (nevado en Suecia/tormenta) y cerchas interiores; asignado en Suecia (`Värmland`, `Finnskogen`, `Åre Ski Pass`), EE.UU. (`Pine Valley`, `Pikes Peak Canyon`) y Finlandia (`Myhinpää`).
- **Bloque B — Ambientación CMR 2005 fiel a cada país (`cmr2005_world_hd.js`, `textures.js`):**
  - **Mallas naranjas continuas de seguridad** en curvas y zonas de público en los 11 países.
  - **Camionetas 4x4 / Pickups estacionadas** detrás de la malla naranja + **carteles elevados de sponsors sobre postes de madera** (`PIPERCROSS`, `COMPOMOTIVE`, `BREMBO`, `CERTINA`, `MICHELIN`, `CHRONO RALLY`).
  - **Señales viales triangulares reales** antes de desprendimientos de rocas, cruces, puentes estrechos y curvas cerradas.
  - **Campos agrícolas de trigo dorado** (Alemania, Reino Unido y España), **torres metálicas de alta tensión con cables catenarios** (Alemania, España, Reino Unido, Finlandia y EE.UU.), y **estaciones de esquí con chalets y telesillas** (solo Suecia y Monte Carlo).
  - **Texturas de calzada CMR 2005:** roderas oscuras de hielo/aguanieve más marcadas en nieve y bordes sucios con gravilla/musgo en asfalto de montaña.
- **Bloque C — 4 tramos nuevos diseñados desde cero con los 3 bloques (42 rutas únicas / 84 con Ida y Vuelta):**
  - Alemania (`de_ss3`): **Panzerplatte Kreuzung** (3 cruces T/Y, trigales dorados y torres de alta tensión).
  - Suecia (`se_ss7`): **Åre Ski Pass** (estación de esquí con chalets y telesillas, puente cubierto de madera, cruce y placas de hielo).
  - España (`es_ss7`): **Coll de la Teixeta** (cornisa con precipicio real al lago, muros altos con musgo, desvío y túnel de roca).
  - EE.UU. (`us_ss3`): **Pikes Peak Canyon** (cañones con precipicio real, puente cubierto de madera, mallas naranjas con 4x4 y vado).

## v5.25 — Fix Integral de Muros Sólidos (Copina y Todos los Tramos) + Cero Árboles/Hojas Tapando Personas
- **Muros de contención 100% sólidos y cerrados (`js/gfx/cmr2005_world_hd.js`):**
  - Se reconstruyó cada tramo contiguo de muro de piedra como un **bloque 3D cerrado completo**: cara frontal inclinada enterrada `-2.4 m`, coronación superior de `2.15 m`, **cara trasera sólida enterrada `-3.6 m`** y **tapas laterales sólidas en ambos extremos** (inicio y fin de cada corrida), eliminando por completo los muros invisibles al costado o desde atrás en Copina y el resto de los tramos.
  - Altura suavizada progresivamente en los extremos del muro (`1.75 m -> 3.85 m -> 1.75 m`) y validación real de ladera detrás del muro para que jamás flote sobre un barranco ni cruce un desvío.
- **Tapas sólidas en parapetos de puentes y faldas de terreno (`js/stages/stage_builder.js`):**
  - Se cerraron los extremos (`iStart` y `iEnd`) de los parapetos izquierdo y derecho de todos los puentes (cero aberturas huecas en puentes de piedra/hormigón).
  - Se corrigió el winding de los 4 bordes de las faldas perimetrales de terreno para que se vean 100% sólidas con `FrontSide` en celular y PC.
  - Campos de trigo en `cmr2005_world_hd.js` ahora verifican las 4 esquinas (`maxW - minW <= 0.85 m`) para no sobresalir ni flotar en laderas.
- **Cero árboles, ramas, hojas ni arbustos tapando personas (`stage_builder.js`, `scenery_hd.js`, `stage_props_hd.js`, `rally_photographers.js`, `iconic_rally_fx.js`, `activity_hubs_hd.js`, `rural_life_hd.js`):**
  - Nuevo **registro espacial O(1) de zonas despejadas** (`reserveClearZone` / `isInClearZone` + `registerWallZone` / `isInWallZone`) compartido por todo el escenario.
  - Se invirtió el orden de generación: primero se colocan muros y desvíos (`CMR2005WorldHD`), luego todo el público, fotógrafos, comisarios, carpas, pickups, carteles y casas (verificando no aparecer jamás dentro de un muro), y **al final** se genera la vegetación (`SceneryHD`), respetando tanto el radio de suelo (`2.4 m` para arbustos/helechos/rocas) como el **radio de copa ampliado (`5.0–5.8 m`)** alrededor de cada persona/fotógrafo para que ni una sola rama u hoja los tape.

## v5.26 — MOBILE EXPERIENCE OVERHAUL (Controles Táctiles Pro, Personalización, HUD Digital, Menús Móviles y Rendimiento Adaptativo)
- **Rediseño completo de controles táctiles (`js/ui/touch_controls.js`, `js/core/input.js`, `css/v526_mobile.css`):**
  - Motor multitouch estricto por `pointerId` + conteo de referencias por tecla: soporta pulsaciones simultáneas (dirección + gas + freno + freno de mano) y libera automáticamente todos los controles al levantar el dedo, pausar, cambiar de pantalla, perder foco (`blur` / `visibilitychange` / `pagehide`) o cambiar de tramo.
  - Botones ergonómicos grandes (`58–88 px` según configuración y pantalla) con área táctil expandida (`::after`), `safe-area-inset` para notch/esquinas redondeadas y deslizamiento fluido de pulgar entre Izquierda y Derecha.
  - **Dirección táctil proporcional alternativa (`DESLIZADOR TÁCTIL`):** integrada mediante `CMR.Input.setTouchSteer(val)` sin modificar las físicas de conducción.
- **Nueva sección `CONTROLES MÓVILES` en Configuración (`js/ui/menus.js`, `js/ui/touch_controls.js`):**
  - Activar/Desactivar (`AUTOMÁTICO | ACTIVADO | DESACTIVADO`, conservando la clave `chrono_v5_touch_mode`), Tamaño (`PEQUEÑO | MEDIANO | GRANDE`), Transparencia (`35%–100%`), Tipo de dirección (`BOTONES | DESLIZADOR TÁCTIL`), Distribución (`ESTÁNDAR | INVERTIDO | COMPACTO`), Guía de controles y Restaurar predeterminados (persistido en `chrono_v526_touch_prefs`).
  - Se conservan intactas todas las opciones y atajos de teclado y gamepad.
- **Rediseño Mobile-First del HUD (`js/ui/hud.js`, `css/v526_mobile.css`):**
  - En modo táctil se reemplaza el reloj circular gigante por un **Clúster Digital Motorsport WRC de bajo perfil** (`RPM LED + Marcha + KM/H + Turbo BAR + barras en vivo de Gas/Freno/Dirección/Mano`) en el borde inferior, dejando el auto y el camino 100% despejados (en PC se mantiene intacto el tacómetro analógico clásico).
  - Barra superior compacta (`II | CÁM | VOLVER`) a la izquierda bajo el rótulo del tramo (0 colisión con notas del copiloto ni con el minimapa).
  - Adaptación diferenciada para **Horizontal (landscape)** y **Vertical (portrait, desde 320×568)** con recomendación discreta y descartable para girar el teléfono.
- **Optimización de Menús, Pausa y UX (`js/ui/menus.js`, `css/v526_mobile.css`):**
  - Scroll horizontal táctil en pestañas superiores, países, clima y sub-pestañas de configuración; modales y pausa limitados a `100dvh` con scroll vertical fluido; sin `backdrop-filter` pesado en dispositivos táctiles.
  - **Confirmación de 1 toque antes de reiniciar un tramo** en Pausa (`¿CONFIRMAR REINICIO DE TRAMO?`), acceso rápido a **Telemetría (`[T]`)** y a **Controles Móviles** desde Pausa, **Guía inicial rápida** en la primera partida móvil y destello guía en los controles iniciales.
- **Rendimiento móvil adaptativo y memoria GPU (`js/core/engine.js`, `js/gfx/quality_profiles.js`, `js/gfx/particles_fx_hd.js`, `js/ui/hud.js`):**
  - Gobernador adaptativo de 3 niveles (Tier 0/1/2) que ajusta progresivamente resolución dinámica (`autoDrs`), emisión secundaria de partículas (`0.72×` / `0.45×`) y cadencia de sombras (`30Hz` -> `20Hz`) si los FPS caen, recuperando calidad cuando se estabilizan (sin tocar físicas).
  - `renderer.renderLists.dispose()` al cambiar tramo o vehículo para prevenir acumulación de memoria GPU en sesiones largas móviles, caché de strings DOM en HUD y omisión total del canvas analógico oculto en modo móvil.

## v5.27 — Menús/Garaje/Ajustes Compactos Mobile-First + Minimapa a la Izquierda + Eliminación de Micro-Tirones (Web y Móvil)
- **Eliminación de micro-tirones en auto y personas (Web y Móvil):**
  - **`js/gfx/cars_hd.js`:** las 3 texturas dinámicas de suciedad/barro (`sideTex`, `topTex`, `glassDynTex`) ahora se actualizan **escalonadas en 3 cuadros distintos** (nunca 3 subidas WebGL juntas al acelerar), con `generateMipmaps = false` (`LinearFilter`), pasos optimizados (`0.12` PC / `0.22` móvil) y enfriamiento mínimo de `1.45s` -> **0 tirones al acelerar**.
  - **`js/stages/stage_builder.js`:** `findNearestGlobal` reescrito sin closures ni objetos temporales internos y `queryTrack` con **ring-buffer de 8 slots pre-asignados** -> elimina más de 25.000 asignaciones/segundo en el loop de física (0 pausas de Garbage Collector).
  - **`js/gfx/crowd_rig.js`:** reemplazado el recorte global a 30Hz en móvil por **LOD por distancia suave** (público cercano `<52–60m` siempre fluido a 60 FPS; lejano cada 3 cuadros) y omisión de subidas de matrices de paraguas en clima seco.
  - **`js/gfx/cockpits_hd.js`:** eliminada la subida periódica oculta del tablero digital en vista de 3ra persona.
  - **`js/core/engine.js`:** histéresis + enfriamiento de `4.5s` en DRS para evitar tirones por redimensionado repetido del backbuffer WebGL.
- **Minimapa reubicado al lado IZQUIERDO en móvil (`css/v526_mobile.css`):**
  - El minimapa pasa al costado **izquierdo** debajo del rótulo de tramo (arriba de la dirección), y la barra utilitaria (`VOLVER | CÁM | II`) se ubica limpia a la **derecha** debajo del cronómetro, sin solapamientos en ninguna orientación.
- **Reescalado completo mobile-first de todos los menús, garaje y configuración (`css/v526_mobile.css`):**
  - Tipografías, tarjetas, barra superior, botones de Inicio, Carrusel de tramos, Campeonato, Eventos, Récords, Garaje 3D, Puesta a punto, Configuración y Pausa reescalados proporcionalmente tanto para **celular vertical** (`320–540px`) como para **celular horizontal bajo** (`max-height: 480px`, manteniendo 2 columnas limpias en Inicio y Garaje sin tapar el auto 3D).

## v5.28 — Cruces Reales, Caminos Secundarios Haciendo Tope y Cero Obstáculos en Caminos Paralelos/Secundarios
- **Caminos secundarios de tierra haciendo tope exacto con la carretera principal (`js/gfx/rural_life_hd.js`):**
  - Eliminado el hueco artificial de 10 m de pasto: tanto los caminos rurales de tierra hacia casas/pueblos como los ramales de conexión desde rutas paralelas arrancan **al ras de la calzada principal** (`startLat = locHW - 0.60`) con embocadura acampanada y nivelación exacta al peralte del camino.
  - Bloqueo vial rally en cada boca: **barriles rojo/blanco, valla rayada, conos naranjas, cinta, comisario animado con paleta STOP, camioneta esperando detrás y colisionador sólido**.
- **2 tipos de cruces de carretera principal (`js/gfx/cmr2005_world_hd.js`):**
  - **Corte de carretera principal en curva cerrada (`main_cut`):** la ruta principal continúa recta 56 m haciendo tope en la intersección y se cierra con **vallas bajas de sponsors, fardos de heno dorados, barriles rojo/blanco, valla rayada, conos, señal de prohibido pasar y auto de control atrás**, obligando a doblar al camino secundario.
  - **Bifurcación en "Y" en rectas (`y_branch`):** ramales asfaltados/de tierra de 54 m que salen en ángulo (~44°–52°) haciendo tope exacto con la ruta principal, bloqueados en la boca con **barriles rojo/blanco, valla rayada, conos naranjas y señal de prohibido pasar**.
- **Cero árboles, piedras, arbustos, fardos ni guardarraíles dentro de caminos secundarios y paralelos (`stage_builder.js`, `rural_life_hd.js`, `cmr2005_world_hd.js`, `scenery_hd.js`, `stage_props_hd.js`, `activity_hubs_hd.js`):**
  - Nuevo registro de aberturas `registerRoadOpening` / `isInRoadOpening`: guardarraíles, muros bajos, bancos de nieve, estacas y chevrons ahora se construyen **después** de todos los cruces y dejan una abertura limpia en cada empalme.
  - Todos los nodos de rutas paralelas (`prHW + 4.4 m`), ramales conectores, caminos de tierra, bifurcaciones Y, continuaciones de ruta principal y casas rurales reservan despeje total en `clearGrid`, y `SceneryHD` corre último -> **100% libre de obstáculos en los 42 tramos**.

## v5.29 — Calzadas 3D con Terraplén Sólido (0% Terreno Atravesando), Costuras Exactas, Cercas Rústicas y Menos Autos
- **Cero terreno atravesando caminos secundarios/paralelos y cero tiras flotantes (`js/gfx/rural_life_hd.js`, `js/gfx/cmr2005_world_hd.js`):**
  - Todos los caminos paralelos, ramales conectores, caminos de tierra, cortes de carretera principal y bifurcaciones en "Y" ahora se construyen como **calzadas 3D completas de 5 vértices transversales** (borde izquierdo, corona central, borde derecho + **2 faldones de terraplén inclinados enterrados `-1.15 m` en el suelo**), muestreados cada `~2.2 m` y elevando la calzada sobre el **máximo de 5 puntos del relieve** con `polygonOffset: -3`.
- **Costuras limpias al borde exterior (0% cuñas cruzando la ruta principal):**
  - Cada empalme (`s = 0`) nace estrictamente al ras del borde exterior (`locHW + 0.05 m`) con su boca alineada **100% paralela al borde de la pista principal**, eliminando las cuñas diagonales que pisaban la línea amarilla central.
- **Caminos de tierra rústicos estilo imagen objetivo (`js/gfx/rural_life_hd.js`, `js/gfx/scenery_hd.js`):**
  - Caminos de tierra sinuosos de `70 m` subiendo por la loma en curva S, flanqueados por **cercas de madera rústicas** con doble travesaño, **caseta de control de rally** cerca de la boca, textura de tierra oscura acorde al suelo real de cada país (incluyendo ocre oscuro natural en Australia) e hitos kilométricos que respetan las aberturas de cruces.
- **Reducción drástica de autos civiles excesivos (`rural_life_hd.js`, `cmr2005_world_hd.js`, `activity_hubs_hd.js`):**
  - Rutas paralelas reducidas a máx. **`2`** tramos largos y suaves (`>= 175 m`) con **`1` auto por carril** (en lugar de hasta 48 autos); máx. **`3`** caminos secundarios de tierra (`1` camioneta esperando atrás del bloqueo cada uno); máx. **`3`** pickups de espectadores en todo el tramo y **`1`** auto por mirador.

## v5.30 — Caminos Secundarios Solo en Terreno Suave (0% Rampas Empinadas) + Cero Props Hundidos ni Superpuestos
- **Límite estricto de pendiente real en todos los caminos secundarios, paralelos y cruces (`js/gfx/rural_life_hd.js`, `js/gfx/cmr2005_world_hd.js`):**
  - Se valida paso a paso que la **pendiente longitudinal sea `<= 15–16%`** (~9° máx.), la **pendiente transversal sea `<= 11–12%`** y el desnivel total del ramal no supere `5.0–5.5 m`. Si la ladera es empinada, el camino directamente no se genera allí (adiós rampas imposibles subiendo cerros).
- **Calzadas pegadas al relieve natural sin muros beige ni extremos flotantes:**
  - En lugar de levantar bloques de `+0.28 m` con muros laterales de `-1.20 m`, cada vértice sigue suavemente el terreno real (`+0.085 m`), los últimos 2 tramos **se funden suavemente hacia abajo (`-0.03 m`)** en el pasto y el reborde lateral es sutil (`-0.20 m`) en tono tierra/musgo natural.
  - Todos los barriles, conos, vallas rayadas, señales y mallas de bloqueo se apoyan a la **altura exacta de la calzada (`+0.095 m`)** para no hundirse nunca dentro del camino.
- **Cero autos accidentados, fotógrafos, farolas ni público dentro de bocas de caminos (`rally_events_hd.js`, `rally_photographers.js`, `stage_props_hd.js`, `scenery_hd.js`, `stage_builder.js`):**
  - Los autos competidores accidentados ahora verifican `isInRoadOpening`, `isInClearZone` y `isInWallZone` antes de aparecer y reservan `5.2 m` de despeje antes de spawnear fotógrafos (eliminando el bug del fotógrafo adentro del auto accidentado sobre la barrera).
  - Farolas, postes, cintas de curva y espectadores respetan `isInRoadOpening` y `isInClearZone` para no aparecer dentro de ningún empalme.

## v5.31 — Texturas HD Orgánicas de Caminos Secundarios Bloqueados (512×512 + NormalMap + Bordes Bioma)
- **Generador PBR compartido `CMR.Textures.createSecondaryRoadSet(countryId, surfaceKind)` (`js/core/textures.js`):**
  - Reemplaza las texturas planas de `128×128`/`256×256` con rayas rectas y puntos cuadrados por **texturas procedurales `512×512` con `normalMap` Sobel `256×256`** y filtrado anisotrópico `4×`.
  - **Caminos de tierra/grava bloqueados:** roderas dobles suavemente onduladas, corona central más seca y clara, **~2.200 piedras y grava redondeadas de distintos tamaños con micro-sombras** (más concentradas en corona central y banquinas sueltas), matas sutiles en bordes rurales y **transición ondulada orgánica hacia el color real del terreno de cada país** (Australia terracota, Europa/Alemania/UK/Finlandia/EE.UU./Japón tierra cálida + musgo/pasto, Argentina sierras, Grecia caliza, Suecia nieve).
  - **Carreteras secundarias / cortes de asfalto bloqueados:** grano mineral real, parches de bacheo, grietas de alquitrán, líneas desgastadas y banquinas con gravilla sucia integradas al bioma.
  - **Caminos secundarios nevados:** costra de nieve con roderas oscuras sinuosas de hielo/aguanieve y motas de tierra/grava.
- **Aplicación unificada y clima dinámico (`rural_life_hd.js`, `cmr2005_world_hd.js`, `stage_builder.js`):**
  - Todos los caminos secundarios de tierra, rutas paralelas, ramales conectores, cortes de ruta principal (`main_cut`) y bifurcaciones en Y (`y_branch`) usan ahora el nuevo set PBR `512×512` + `normalMap`, faldones de borde armonizados al color exacto del bioma y respuesta dinámica a lluvia y nevada (`setWeather`).

## v5.32 — Rediseño Integral de Caminos Secundarios Hermite/Catmull-Rom, Exclusión Exacta (>= 3.5m), Jerarquía de Casas/Garages y Fix Muros de Contención
- **Regla 1 y 2 — Caminos secundarios con reincorporación orgánica y `maxSlope = 0.12` (`js/gfx/cmr2005_world_hd.js`, `js/gfx/rural_life_hd.js`):**
  - Nuevos **bypasses secundarios Catmull-Rom / Hermite** que se desvían tangencialmente desde el borde exterior de la carretera principal (heredando `X, Y, Z`, ancho y peralte exacto) y **vuelven a empalmar (hacer tope) más adelante** sin escalones, huecos ni cuñas sobre la calzada.
  - Control estricto de pendiente **`<= 12%`** (`maxSlope = 0.12`) global y paso a paso + pendiente transversal `<= 10%`; cuando el terreno impide reincorporar, el ramal sigue la **curva de nivel** hasta una granja/caserío plano con viga tope de seguridad (adiós caminos cortados en medio del pasto/barro).
- **Regla 3 — Grilla espacial exacta `roadExclusionZones` / `checkRoadClearance` (`>= 3.5 m` a cada lado) (`stage_builder.js`, `scenery_hd.js`, `stage_props_hd.js`, `cmr2005_world_hd.js`, `rural_life_hd.js`, `iconic_rally_fx.js`, `activity_hubs_hd.js`, `rally_events_hd.js`, `rally_photographers.js`):**
  - Todo camino secundario, bypass, callejón vecinal y entrada de garage queda registrado por segmentos exactos con margen libre obligatorio de `>= 3.5 m` a cada lado.
  - **Orden en 2 fases:** los campos de trigo de `CMR2005WorldHD` ahora corren en Fase 2 **después** de `RuralLifeHD`, eliminando por completo trigales atravesando barriles/conos/comisarios; todas las cabañas y espectadores (`addZoneGrandstandCrowd`, `addSpectatorCluster`, `pushSpectatorEntry`) verifican `checkRoadClearance` (cero casas sobre caminos secundarios y cero público dentro de barreras).
- **Regla 4 y 5 — Señalización WRC Panzerplatte + Colisiones sólidas (`collisions.js`, `cmr2005_world_hd.js`, `rural_life_hd.js`):**
  - Carteles **chevron rojos/blancos (`>>>`)** guiando la curva oficial en cada bifurcación, vallas rayadas rojo/blanco, conos naranjas, barriles, 1 comisario reflectante y máx. 1 vehículo de apoyo detrás de la barrera, con nuevo tipo de colisionador sólido **`roadblock`** (`thickness = 0.72 m`).
  - **Fix muro de contención hueco (Costa Daurada):** colisionadores `stonewall` continuos en **todos** los segmentos del muro (frente, espalda y tapas inicial/final) impidiendo entrar dentro del prisma del muro.
- **Regla 6 — Conexión vial en 3 niveles para casas, garages y caseríos (`rural_life_hd.js`, `stage_props_hd.js`, `urban_city_hd.js`):**
  - Casas rurales con **garage adjunto** (abierto en ~55% con auto civil ocasional) y **driveway perpendicular** (`<= 12%`) empalmado al borde de la ruta o a un **callejón vecinal compartido** en caseríos de 2 casas; eliminadas todas las casas aisladas sin acceso vial.
  - En tramos urbanos (`urban_city_hd.js`), edificios sobre rectas incluyen **garages abiertos en planta baja** con rampa rebajada sobre vereda hasta el asfalto y zona despejada de árboles/autos.

## v5.33 — Fix Trigo Adaptado al Terreno, Cero Casas Flotando, Vacas Aerodinámicas Plantadas y Fauna Sin Atravesar Muros
- **Campos de trigo adaptados al relieve 3D y 100% libres de árboles/espectadores (`js/gfx/cmr2005_world_hd.js`):**
  - Reemplazado el bloque plano rígido `BoxGeometry(14, 1.15, 16)` por una **malla 4×4 adaptada punto a punto al terreno** con faldones perimetrales enterrados `-0.25 m` y reserva completa (`reserveClear`) en toda su huella para que nunca vuelvan a aparecer árboles, arbustos, rocas ni espectadores adentro del cultivo.
- **Cero casas, garages, chalets ni casetas flotando (`js/gfx/cmr2005_world_hd.js`, `js/gfx/rural_life_hd.js`):**
  - Cimientos profundos de piedra enterrados (`-5.0 m` a `-7.0 m`) agregados bajo **granjas terminales (`farmFoundMats`)**, **chalets alpinos (`chaletFoundMats`)**, **casetas de control (`boothFoundMats`)** y **garages adjuntos (`gFound`) + platea de hormigón bajo el auto estacionado**, validando las 6 esquinas completas de casa+garage.
- **Vacas aerodinámicas con patas encastradas al cuerpo y apoyadas en el suelo (`js/gfx/rural_life_hd.js`, `js/gfx/rally_events_hd.js`):**
  - Nuevo modelado orgánico suave (pecho, costillar, grupa, cuello inclinado, cabeza, orejas, cuernos, cola y pezuñas oscuras) con patas nacidas dentro de hombro/cadera (`y = 0.84 -> -0.04`) y alineación dinámica de pitch/roll al relieve para que ninguna pata vuelva a flotar.
- **Fauna cruzando sin traspasar muros de piedra (`js/gfx/rally_events_hd.js`):**
  - Los cruces de animales ahora validan todo el corredor transversal contra `isInWallZone`, `rockCuts`, `stonewall` y barrancos (`valley`), buscando automáticamente zonas abiertas y deteniéndose si detectan un muro.

## v5.34 — Sistema Nativo de Rotondas 3D, Intercambiador de 2 Niveles con Puente de Autopista y 4 Tramos Nuevos (46 Tramos / 92 con Vuelta)
- **Nuevo motor `window.CMR.RoundaboutsHD` (`js/gfx/roundabouts_hd.js` + `loader.js`):**
  - Anillo circular 360° de 48 segmentos con textura HD propia (asfalto con carriles/delantal adoquinado o ripio rural con roderas concéntricas), isleta central elevada con cordón y colisionador sólido circular.
  - **4 brazos radiales reales** (entrada, salida oficial con carteles chevron rojos/blancos `>>>` y **2 salidas secundarias bloqueadas** con barriles, vallas rayadas, conos, prohibido pasar, comisario, vehículo de apoyo y colisionador sólido `roadblock`) que conducen a un **pueblo de 4 casas con cimientos** y a una **granja rural**.
  - **Variante Intercambiador de 2 Niveles (`overpass: true`):** viaducto elevado de autopista de 4 carriles cruzando a `+6.8 m` sobre la rotonda, con pilares ubicados fuera de la calzada, barreras Jersey y **6 autos animados circulando en ambos sentidos**.
- **Soporte paramétrico, meseta nivelada, física 360° y copiloto (`stage_data.js`, `stage_builder.js`, `codriver.js`):**
  - Nuevo tipo de segmento `"roundabout"` con salidas `"right"`, `"straight"`, `"left"` y `"donut"` (giro largo ~292° sin auto-intersección del spline), espejo automático para variantes Vuelta (`reverse`) y exclusión limpia en `roadExclusionZones`.
  - Meseta nivelada en `getTerrainMeshElevation`, física continua en el anillo 360° en `getPhysicsElevation` / `queryTrack` y notas de copiloto en español e inglés con ícono SVG dedicado de rotonda.
- **4 tramos nuevos registrados en `manifest.js` (46 tramos base / 92 con Vuelta):**
  - `AR // SS5` — **ROTONDA LAS BAJADAS** (Argentina): 2 rotondas rurales de ripio de 4 salidas + vado serrano.
  - `DE // SS4` — **MOSEL KREISVERKEHR** (Alemania): 2 rotondas rurales europeas estilo CMR 2005 entre pueblo y campos de trigo.
  - `ES // SS8` — **RIUDECANYES 360 INTERCHANGE** (España): rotonda de giro largo estilo Riudecanyes + **Intercambiador de 2 niveles bajo autopista elevada con tráfico vivo**.
  - `UK // SS3` — **CARDIFF CROSSROADS** (Reino Unido): rotonda rural británica hacia pueblo y granjas + puente de piedra.

## v5.35 — Texturas PBR HD en Rotondas, Isletas y Todas las Casas + Cero Animales ni Chevrons Amarillos en Rotondas
- **Texturas PBR HD de Rotondas (`js/core/textures.js` + `js/gfx/roundabouts_hd.js`):**
  - Nuevo generador `createRoundaboutTextureSet(countryId, surfaceKind)` con **anillo `512×512` FBM + `normalMap` Sobel `256×256`** (eliminando los puntos redondos tipo lunar y unificando grano/color con la ruta principal), **isleta central `512×512` orgánica con pasto/tierra/piedras + `normalMap`** y **cordón de piedra/hormigón texturizado con juntas y suciedad inferior**.
- **Texturas arquitectónicas HD en TODAS las casas, granjas, chalets, garages y casetas de los 46 tramos (`js/core/textures.js`, `roundabouts_hd.js`, `rural_life_hd.js`, `cmr2005_world_hd.js`, `stage_props_hd.js`):**
  - Nuevo generador `createBuildingTextureSet(countryId)` con **fachada regional `512×256`** (revoque/piedra/madera/Fachwerk, ventanas con postigos y reflejos, puerta de madera y zócalo), **techo de tejas/pizarra `256×256`** y **cimiento de mampostería de piedra `256×256` + `normalMap`** (adiós bloques grises lisos).
  - Validación estricta de terreno plano (`<= 1.15 m` en las 4 esquinas) para casas en brazos de rotonda y freno automático de brazos bloqueados antes de cualquier ladera `> 11%`.
- **Cero animales y cero carteles chevron amarillos dentro de rotondas (`stage_builder.js`, `rally_events_hd.js`, `rural_life_hd.js`):**
  - Los carteles chevron amarillos ahora se construyen **después** de las rotondas y cruces, excluyendo `isInRoundabout`, `getRoundaboutNearXZ(sx, sz, 18.0)` e `isInRoadOpening`.
  - Tanto la fauna que cruza (`rally_events_hd.js`) como los rebaños rurales (`rural_life_hd.js`) excluyen un radio de `+36 m` alrededor de toda rotonda (`isInRoundabout` + `isNearRoundabout`).

## v5.36 — Fix Definitivo de Terreno Flotando en el Horizonte (Todos los Tramos) + Caminos Bloqueados Continuos (175–210m) + Detalles Viales
- **Fix definitivo del bug de franja de terreno verde flotando en el cielo en todos los tramos (`js/gfx/horizon_world.js`, `js/stages/stage_builder.js`):**
  - El anillo de montañas lejanas (`meshNear` a 575 m) tenía `depthWrite: true` y recortaba por profundidad cualquier tile de terreno a 580–700 m, dejando flotando en el aire solo las crestas que sobresalían por encima. Ahora usa **`depthWrite: false`** con radios ampliados (`740 m` / `960 m`) para renderizar estrictamente detrás de toda geometría 3D real.
  - Las faldas perimetrales del terreno (`skirtPos`) ya no se cortan a `-14 m` en el aire: caen suavemente `64 m` hacia afuera hasta `minTrackYAll - 68 m` (ancladas por debajo del plano del horizonte), y el radio de culling de terreno subió a mínimo `860 m` en PC (`580 m` móvil) para que nunca queden árboles flotando sobre un chunk oculto.
- **Caminos bloqueados que continúan realmente como una ruta nueva (`js/gfx/roundabouts_hd.js`, `js/gfx/cmr2005_world_hd.js`):**
  - Los brazos bloqueados de las rotondas ya no se cortan a 30–50 m en el pasto: ahora siguen **175–210 m serpenteando por curvas de nivel** hasta perderse detrás de lomas/valles (con tiles garantizados `+2` alrededor de cada rotonda), acompañados por **cercas rústicas de madera, postes y cables de tendido eléctrico, hitos kilométricos, arboleda lateral, casas de pueblo con fachada HD y un auto civil circulando a lo lejos**.
  - Los desvíos `main_cut` de `cmr2005_world_hd.js` se extendieron de `48 m` a **`132 m`** siguiendo curvas de nivel.
- **Fix carteles chevron rojos/blancos en rotondas (`js/gfx/roundabouts_hd.js`):**
  - Reubicados sobre el **borde interno de la isleta central** mirando hacia el auto que ingresa (cero carteles atravesando la boca de caminos bloqueados).

## v5.37 — Caminos Bloqueados Reales de 380m Tallados en el Terreno + Eliminación de Autos-Caja
- **Caminos bloqueados que siguen de largo 380 m tallando su propio paso entre lomas (`js/stages/stage_builder.js`, `js/gfx/roundabouts_hd.js`):**
  - Cada brazo bloqueado de rotonda ahora se precalcula **antes** de construir el terreno (`arm.carvedPts`, `378 m` de largo con curvas suaves en S y pendiente suave `<= 4.5%`), indexado en `branchHash` y **tallado directamente en `getRawTerrainElevation`** con corredor plano y taludes suaves a ambos lados (igual que la pista principal), con chunks de terreno garantizados a lo largo de los `380 m`.
  - Así el camino **nunca se corta ni choca contra un cerro verde**: continúa de largo serpenteando entre cercas, postes eléctricos con cables, hitos, arboleda y casas hasta perderse detrás de las colinas como una carretera real.
- **Eliminación de autos-caja en caminos bloqueados y desvíos (`roundabouts_hd.js`, `cmr2005_world_hd.js`, `rural_life_hd.js`):**
  - Se retiraron todos los autos bloque (estacionados detrás de barreras, circulando en brazos de rotonda, camionetas de bordes y autos en caminos de tierra/garages), dejando cada desvío limpio con su barrera rayada, barriles, conos, señal de Prohibido Pasar y comisario.

## v5.38 — Optimización del Auto para Celular + Largada y Carga Fluidas (Xiaomi 14C / S21 FE)
- **Auto optimizado para móvil (`js/gfx/cars_hd.js`, `js/gfx/lite_mode.js`, `js/gfx/visual_fx.js`):**
  - **Ruedas con `InstancedMesh`:** radios (`spokeCount`), tuercas (5) y pernos beadlock (12 en Raid) agrupados en `InstancedMesh` por rueda (eliminando decenas de draw calls y `Group`s), con menos segmentos en móvil (`16`/`14` vs `32`) y sin caras/sub-piezas ocultas en GPUs de entrada.
  - **Suspensión compartida:** materiales y geometría unitaria sacados fuera del bucle de las 4 ruedas; en móvil se omiten los 24 cilindros internos ocultos y sus 24 `lookAt()` por frame.
  - **Cabina oculta en 3.ª persona en móvil:** cuando manejás en cámara exterior (`chase`), se oculta `cockpitCtrl.group` (93 mallas) y se saltea su `update()`, manteniéndola visible en cabina 1P, garaje 360°, menú y modo foto.
  - **Sombras, luces y texturas más livianas:** `backfireLight` desactivada en móvil, `castShadow` limitado a las 3 piezas principales del casco (`frontMesh`, `rearMesh`, `roofMesh`), `receiveShadow` desactivado en el auto en móvil, y canvas dinámicos de livery/suciedad reducidos 4× (`512×128`, `256×256`, `128×128`) liberando las fuentes de `2048px`.
  - **Materiales simples del auto en `BAJO` / GPU de entrada:** `LiteMode` ahora simplifica también `carVisual.root` (`MeshPhongMaterial` con brillo para pintura/metal y `MeshLambertMaterial` para piezas mates).
- **Inicio y largada sin tirones (`js/ui/menus.js`, `js/core/engine.js`, `js/stages/stage_builder.js`, `js/game/championship.js`):**
  - **Pantalla de carga asíncrona (`#cmr-race-loader`):** al tocar *Correr*, *Reiniciar* o lanzar un tramo de *Campeonato*, se pinta primero la pantalla de carga (2 `rAF`) para que el botón nunca se congele antes de construir el 3D y compilar shaders (`warmupScene()`).
  - **Arranque más rápido y reutilización instantánea:** en móvil ya no se construye `fi_ss1` detrás de la pantalla de título; además, si volvés a correr o reiniciás el mismo tramo sin cambiar calidad ni vegetación, se reutiliza al instante (`< 10 ms`) en vez de reconstruir todo el 3D.
  - **Cuenta regresiva viva con freno retenido (`startHold`):** durante `3 - 2 - 1` el motor 3D sigue renderizando frames reales (calentando shaders), el auto se apoya suavemente en el piso (`+0.06 m` en vez de `+0.50 m`) sin caída ni sacudida de cámara, podés acelerar en vacío para largar y el conteo avanza por `performance.now()` tras 2 frames reales renderizados.
- **Detección de GPU móvil, DRS real y culling (`js/gfx/quality_profiles.js`, `js/core/engine.js`, `js/stages/stage_builder.js`):**
  - Detección vía `WEBGL_debug_renderer_info` diferenciando GPU móvil de entrada (ej. Mali-G52 del Xiaomi 14C) de gama media-alta (ej. S21 FE) para `pixelRatio` base y `maxSubsteps = 3` (120 Hz).
  - Piso de DRS bajado de `0.95` a `0.60–0.66` y respeto estricto del radio de culling `400 m` en calidad `BAJO` en móvil.

## v5.39 — Fix de Montaña Cortada en el Horizonte (Móvil & Web) + Conexiones Curvas y Detalles de Rotondas
- **Fix definitivo de las montañas cortadas / árboles flotando al fondo (`js/stages/stage_builder.js`, `js/stages/weather.js`, `js/gfx/scenery_hd.js`, `js/gfx/horizon_world.js`):**
  - **Faldas exteriores del terreno corregidas:** los 4 bordes exteriores (`top`, `bottom`, `left`, `right`) tenían el winding invertido (normales apuntando hacia abajo/adentro), por lo que en celular (`FrontSide`) eran **100% invisibles**. Se corrigió el winding para que las 4 apunten arriba y afuera (`+Y`), se agregaron **UVs reales** para mostrar la textura de pasto en lugar de un color plano y se añadieron **4 rellenos de esquina de 64×64 m** (con normales `+Y` y hacia afuera verificadas) para cerrar los huecos triangulares en vértices exteriores.
  - **Culling sincronizado entre terreno y vegetación:** se sumó la media diagonal del chunk (`+132 m`) al radio de culling del terreno en `stage_builder.js` (con `edgeCullR >= 460 m` en móvil `BAJO` y `tSph.radius += 82` en tiles con falda) y se limitó `scenery_hd.js` a `cullRadius - 18 m` para que ningún árbol/roca vuelva a flotar más allá del suelo visible.
  - **Niebla atmosférica adaptada en móvil y horizonte sellado:** en perfiles `BAJO`/`MEDIO` de móvil (`cullRadius <= 560 m`), `weather.js` refuerza suavemente `FogExp2` (`0.0033` / `0.0024`) para disolver el borde del terreno antes de ocultarlo (y se resincroniza en `gfx:settingsChanged`). `distantFloor` en `horizon_world.js` se amplió a `120..1120 m`.
- **Conexiones suaves y detalles en rotondas (`js/gfx/roundabouts_hd.js`, `js/stages/stage_builder.js`):**
  - **Embocaduras curvas en trompeta (`flared bellmouth aprons`)** en los **4 brazos** (entrada, salida oficial y ambos brazos bloqueados), conectando la circunferencia del anillo con el ancho real de calle sin esquinas rectas ni huecos.
  - **Corte limpio de la ruta principal:** la cinta principal se corta recién dentro del anillo (`outerR - 1.2 m`) y las banquinas se conservan hasta `outerR + 11.5 m` (en vez de desaparecer 36 m antes de llegar). Se corrigió además el winding del anillo circular para que sus normales apunten hacia arriba (`+Y`) y reciba la misma iluminación que la ruta.
  - **Banquina exterior, cordón perimetral y detalles instanciados:** cordones/banquinas en los 4 arcos entre embocaduras y en los 8 filetes curvos, hitos reflectantes, cercas rústicas curvas y piedritas en rotondas de ripio; delantal interior; isleta central con montículo ajardinado, poste indicador rústico de 3 flechas y rocas (ripio), obelisco con corona de flores (europea) o jardinera urbana con bolardos; isletas separadoras planas pintadas en entrada/salida (sin trabar el auto) y 3D con cordón + señal azul en brazos bloqueados; carteles azules de aviso de rotonda, carteles direccionales regionales (`SAN AGUSTÍN 8 KM`, `SALOU 9 KM`, `BERNKASTEL 6 KM`, `CARDIFF 11 KM`), dientes de tiburón y flechas curvas en asfalto, y cinta roja/blanca en barreras.

## v5.40 — Fase 1: Colisiones Completas y Objetos Golpeables/Derribables
- **Sistema de objetos golpeables livianos (`js/stages/collisions.js`):**
  - Nuevo spatial hash `BREAK_CELL = 16` con `addBreakable`, `updateBreakables`, `resetBreakables` y `clearBreakables` (soporta tanto `InstancedMesh` multiparte como `THREE.Object3D`).
  - 4 perfiles físicos sin frenarte en seco: `cone`, `stake`, `delineator` y `sign` (freno leve proporcional, leve sacudida de cabeceo/rolido, vuelo con rotación rígida alrededor de la base, rebote simple en el suelo y reseteo automático al reiniciar o recargar el tramo).
  - `addCircle(x, z, radius, type, meta)` ahora devuelve el colisionador y `physics:impact` incluye `collider`, `parts`, `meta`, `obsRadius`, `obsX` y `obsZ` (base lista para la Fase 2).
- **Daños, estadísticas y partículas (`js/vehicles/damage.js`, `js/game/drive_stats.js`, `js/gfx/particles_fx_hd.js`):**
  - Los impactos con `soft: true` no dañan el auto ni suman al contador de choques, y generan una pequeña nube de polvo en vez de chispas metálicas.
- **Cobertura completa de colisiones y derribables en los 46 tramos:**
  - `js/stages/stage_builder.js`: carteles chevron amarillos (`sign`, tablero + poste) y estacas de rally (`stake`); reseteo en `resetStageStateUI()` y actualización en `onFrame()`.
  - `js/gfx/roundabouts_hd.js`: conos, delimitadores, hitos, chevrons rojos/blancos, señales azules de rotonda, Prohibido Pasar y carteles direccionales.
  - `js/gfx/cmr2005_world_hd.js`: conos (con collar), chevrons rojos, señales triangulares, Prohibido Pasar, carteles bajos de sponsor y estacas de malla naranja.
  - `js/gfx/rural_life_hd.js` y `js/gfx/stage_props_hd.js`: conos, estacas de cinta y vallas bajas de sponsor.
  - `js/gfx/scenery_hd.js`: hitos kilométricos convertidos de `post` rígido a `delineator` derribable, marcadores amarillos de control/sector registrados como `sign`, y vinculación de `parts` (`slotMapOut` en `makeInstanced`, incluso en chunks de 320 m) + `meta` (tipo, escala, altura y color) en cada árbol y roca sólida. Confirmado que todas las capas cercanas (`near`) de `biome_presets.js` ya tienen `collide: true`.

## v5.41 — Fase 2: Reacción Física de Árboles y Rocas + Grietas + Malla Naranja Destructible y Colisiones Faltantes
- **Árboles vivos al impacto (`js/stages/collisions.js`):**
  - Al chocar cualquier árbol con `parts` vinculadas, oscila con un resorte amortiguado alejándose del golpe durante `~1,35 s` y vuelve a su matriz exacta original (moviendo tronco, copa y capa de nieve en conjunto, sin costo para el resto del bosque y con reseteo al reiniciar tramo).
- **Partículas diferenciadas y grietas en rocas (`js/gfx/particles_fx_hd.js`):**
  - **Árboles:** sin chispas metálicas; sueltan astillas de corteza a la altura del paragolpes y una lluvia de hojas/agujas de pino desde la copa con balanceo horizontal (`flutter`) y gravedad suave (o nieve en Suecia, `snowPine` y tormenta de nieve).
  - **Rocas y muros de piedra:** mini piedras con rebote (`bounce`) y polvo del color de la roca (chispas tenues solo a impactos `> 18 m/s`), más un **pool reciclable de decals de grieta** (`22` en PC / `14` en móvil) pegados sobre la cara impactada y limpiados al cambiar o reiniciar tramo.
  - **Madera / carpas / edificios:** astillas o polvo; **guardarrails / postes / vehículos:** mantienen chispas brillantes.
- **Malla naranja destructible y cinta de rotondas (`js/gfx/safety_tape_hd.js`, `js/gfx/cmr2005_world_hd.js`, `js/gfx/roundabouts_hd.js`, `js/stages/stage_builder.js`):**
  - `createTapeManager` ahora acepta opciones de textura, altura (`yBottom`/`yTop`), color de estaca, transparencia, gravedad y ondeo. La malla naranja (`pushOrangeMeshSpan`) se rompe al cruzarla y cae plana al suelo igual que la cinta roja/blanca, con sus estacas tumbándose y reseteo al reiniciar tramo.
  - La cinta de las barreras de rotondas también se enruta por `tapeManager` (con fallback estático).
- **Arreglos generales de colisiones y puentes:**
  - **Puentes colgantes (`stage_builder.js`):** los *backstays* se proyectan siguiendo la tangente recta de la torre (ajustando lateralmente para no cruzar jamás la pista en curvas), suman bloques de anclaje de piedra y colisionadores sólidos en torres y anclajes.
  - **Farolas y carteles altos:** colisionadores `post` en farolas alpinas (`scenery_hd.js`), farolas de rotondas (`roundabouts_hd.js`) y ambos postes de cada cartel elevado de sponsor (`cmr2005_world_hd.js`). *(Las farolas y árboles de `urban_city_hd.js` ya contaban con `addCircle`.)*
  - **Banderas derribables:** las banderas de largada/meta (`stage_props_hd.js`), curvas (`rally_events_hd.js`) y país (`iconic_rally_fx.js`) caen al chocarlas y pausan su animación de ondeo hasta reiniciar el tramo.
  - **Rocas ajustadas (`scenery_hd.js`):** radios ampliados en `TYPE_META` y círculos secundarios para los bloques compuestos `rockOutcrop` y `rockWallStack` para evitar que la trompa penetre la piedra.

## v5.42 — Fase 3: 5 Tramos Maratón WRC (5–7 min) + Fixes de Rotondas, Trigales y Grietas
- **5 nuevos tramos maratón WRC (11,5–14,5 km • 51 tramos base / 102 con Vuelta):**
  - `AR // SS6` — *Altas Cumbres Maratón* (~12,0 km, ripio, 2 puentes colgantes, 2 vados y rotonda rural).
  - `FI // SS7` — *Ouninpohja Full WRC* (~14,5 km, grava rápida, saltos, bosque cerrado, 2 puentes y 2 vados).
  - `MC // SS5` — *Turini - La Bollène Endurance* (~11,5 km, asfalto alpino técnico, horquillas enlazadas, 2 túneles, viaducto y 9 placas de hielo).
  - `GR // SS3` — *Acrópolis Tarzán* (~11,5 km, tierra rota técnica, barrancos, 2 puentes y 1 vado).
  - `JP // SS3` — *Niigata Mountain Pass* (~12,5 km, asfalto mojado bajo lluvia, cedros, 2 túneles y 2 puentes).
- **Soporte de maratón en el motor (`stage_builder.js`, `scenery_hd.js`, `stage_props_hd.js`):**
  - `SAMPLES` escala dinámicamente hasta `3800` en PC (`~4,2 m/seg`) y `3100` en móvil (`~5,2 m/seg`), manteniendo curvas suaves sin exceder memoria.
  - Escalado proporcional de baches, densidad de vegetación/rocas (tope `1,85×` móvil / `2,55×` PC) y campamentos para cubrir todo el recorrido de 11–15 km.
- **Fixes visuales reportados:**
  - **Carpas, gazebos y público fuera de rotondas y trigales (`activity_hubs_hd.js`, `stage_props_hd.js`, `cmr2005_world_hd.js`):** se añadieron comprobaciones de `isInRoundabout`, `isNearRoundabout`, `isInClearZone`, `inWallZone` y `checkRoadClearance` a fans, carpas iglú, gazebos, banderas, autos y fogatas de hubs; se amplió la reserva 3×3 de los trigales y se endureció su límite de desnivel (`<= 1,65 m`).
  - **Grietas exactas sobre rocas y muros (`particles_fx_hd.js`, `scenery_hd.js`):** raycast local exacto sobre la instancia impactada + verificación de las 4 esquinas del decal (con reducción automática si roza una arista) para eliminar grietas flotando; en muros de piedra (`stonewall`) solo se proyectan sobre caras planas lejos de esquinas (`>= 0,72 m`); se omiten decals en `small_rock`.
  - **Rocas y morros en laderas (`scenery_hd.js`, `activity_hubs_hd.js`):** mayor hundimiento en rocas de ladera, filtro de desnivel (`<= 2,3 m`) y colisionador sólido en morros de hubs para evitar flotación y espectadores atravesando rocas.

## v5.43 — Fix de Brazos de Rotonda Cruzando la Ruta Principal (AR // SS6 y Todos los Tramos)
- **Trazado seguro de brazos bloqueados continuos (`js/stages/stage_builder.js`):**
  - El segundo brazo bloqueado de la rotonda en `AR // SS6` (*Altas Cumbres Maratón*) curvaba demasiado fuerte (`0.038 rad/paso`) y el desvío tardío (`roadHW + 24 m`, tope `0.12 rad`) no alcanzaba a frenarlo, por lo que cruzaba la ruta principal al **54%** (`0,9 m` de distancia mínima).
  - Ahora `traceBranchCandidate` evalúa 3 curvaturas iniciales (`+1`, `-1`, `0`) con giro suave (`0.022 rad/paso`), anticipación de `18 m` (`softBuf = roadHW + bHW + 48 m`), desvío fuerte y corte limpio de seguridad (`hardBuf = roadHW + bHW + 22 m`), y separación frente a otros brazos ya tallados (`distToCarvedBranches`), eligiendo la curva con mayor longitud segura y mayor distancia a la pista. En los 16 brazos de los 5 tramos con rotonda todos conservan `378 m` con distancia mínima `>= 53,9 m` (`81,6 m` en `AR // SS6`).
- **Doble barrera en utilería de brazos de rotonda (`js/gfx/roundabouts_hd.js`):**
  - Se restauró el chequeo `isTooCloseToTrack` en cercas de madera (cortando `prevFL`/`prevFR` si un punto se acerca a la ruta), postes y cables eléctricos, hitos kilométricos, árboles y casas de rotonda para que ningún elemento pueda volver a caer ni cruzar sobre la pista principal.

## v5.44 — Parte 1: Rebranding Total IP-Safe (Steam / Epic Games) + Carga 100% Offline
- **10 marcas y 13 autos propios (`02_GARAJE_Y_AUTOS/`):**
  - Se reemplazaron todos los nombres, equipos, etiquetas y descripciones comerciales por el universo original **Chrono** (*Lumière, Valois, Calder, Hoshino, Daito, Morava, Nordwerk, Vektor, Valenti, Rhein*), conservando los `id` internos y físicas intactas para no romper partidas guardadas ni `localStorage`.
  - Se añadieron los campos `brand`, `brandCountry`, `region` y `subCategory` en los 13 autos como base directa para el concesionario de la Parte 2.
- **Categorías, siglas y organización propias (`garage_stats.js`, `championship.js`, `replay.js`, `tv_helicopter.js`, `menus.js`, `storage.js`, `setup.js`, `damage.js`):**
  - `WRC` → **PRO RALLY** / **CRS** (*Chrono Racing Series*), `FIA` → **CMO**, `KIT CAR` → **F2 SPEC**, `GRUPO B` → **CLASE B** (con filtro compatible en `garage_stats.js`), `Dakar` → **Rally Raid**.
  - Los 7 pilotos rivales de IA en `championship.js` ahora usan nombres y autos ficticios (*C. Kerr, H. Solvang, L. Laurent, M. Korhonen, C. Mendoza, T. Heikkinen, R. Hargreaves*).
- **Sponsors, banderas, cabinas y liveries (`cars_hd.js`, `cockpits_hd.js`, `cmr2005_world_hd.js`, `stage_props_hd.js`, `rally_events_hd.js`):**
  - Carteles y neumáticos: `BRENNO`, `NORDGRIP`, `TERRAMAX`, `VELOX OIL`, `DAITO WORKS`, `AEROFLOW`, `KRONWHEEL`, `TEMPORA`.
  - Cabinas: parasoles y marcas de volante (`SPARX`, `CORSA`, `APEX`, `DAITO`, `VEKTOR`, `VALENTI`, `N-32`) actualizados; emblemas geométricos propios en reemplazo de logos registrados (sin 4 aros, sin 3 diamantes, sin `HF`/`MOMO`/`QUATTRO`).
  - Livery `delta_martini` y bandera actualizados a la paleta original **Alba Racing** (blanco, pizarra oscuro, oro cálido y carmesí); bandera `555` → `777`.
- **Tramos, regiones y modo offline (`03_PAISES_Y_TRAMOS/`, `stage_data.js`, `stage_builder.js`, `special_events.js`, `sound_engine.js`, `index.html`):**
  - `Monte Carlo` → **Riviera Alpina**, `Pikes Peak` → **Red Mesa**, `Acrópolis` → **Ftiótide**, `Panzerplatte` → **Hunsrück**, `Colin's Crest` → **Gran Rasante**, y limpieza de `CMR 04`/`CMR 2005`/`WRC` en subtítulos de tramos, notas y textos de carga.
  - `index.html`: eliminado el fallback externo a `cdn.jsdelivr.net`; Three.js carga 100% desde `vendor/three.min.js`.

## v5.45 — Parte 2: Concesionario Estilo Gran Turismo (Categorías, Subcategorías y Marcas)
- **Flujo en 2 pasos (Concesionario → Garaje 360°):**
  - Al abrir Vehículos / Garaje desde el menú principal, campeonato, etapa rápida, pausa o tecla `G`, entrás primero al **Concesionario** (`dealer`) con la estética **Dark Studio LED** unificada (`#06070a`, tubos LED blancos, pastillas blancas activas y acento rojo `#e02828`), sin sobrecargar la pantalla actual de garaje.
  - Al pulsar **`ENTRAR AL GARAJE [ENTER]`** o hacer doble clic en una miniatura, pasás directo a tu garaje 360° con estadísticas completas, `PUESTA A PUNTO` y `REPARACIÓN 3D`. Desde ahí, el botón **`MARCAS`** o `VOLVER [ESC]` te devuelve al concesionario (y `ESC` en el concesionario cierra hacia el menú anterior, manteniendo un único listener global de `Escape`).
- **Categorías, subcategorías dinámicas y 10 marcas propias (`js/vehicles/garage_stats.js`):**
  - **Categorías:** `TODOS`, `PRO RALLY`, `CLASE B`, `F2 SPEC`, `RAID` y `NIEVE` (4 + 4 + 1 + 1 + 3 = 13 autos).
  - **Subcategorías dinámicas:** fila sutil con subrayado rojo que muestra solo opciones con al menos 1 auto dentro de la categoría activa (`4WD TURBO`, `RWD`, `FWD`, `ASFALTO`, `GRAVA`, `NIEVE / CLAVOS`, `ATMOSFÉRICO`, `4X4 RAID`).
  - **Selector de marcas estilo GT4:** grilla de 2 columnas con **10 emblemas SVG monocromos originales** (*Lumière, Valois, Daito, Hoshino, Calder, Morava, Nordwerk, Vektor, Valenti, Rhein*, más fallback hexagonal para futuras marcas), contador de modelos por filtro y filtro rápido por región (`TODAS · EUROPA · JAPÓN`). Si tocás una marca atenuada (`0` en la categoría actual), el filtro se limpia automáticamente para evitar pantallas vacías.
- **Estudio 3D en vivo, tira inferior y soporte móvil (`js/vehicles/setup.js`, `css/v56.css`, `css/v526_mobile.css`):**
  - Reutiliza el estudio 3D vivo con rotación 360° y encuadre desplazado a la derecha, ficha mínima flotante (`MARCA · PAÍS`, modelo y `HP | TRACCIÓN | KG`), tira inferior de miniaturas 3D con contador (`01 / 02`) y solo 2 botones (`VER 360° [H]` y `ENTRAR AL GARAJE [ENTER]`).
  - Navegación completa con flechas `← / →`, `Enter`, `H` y rueda del mouse (permitiendo scroll independiente dentro de la grilla de marcas).
  - Adaptación responsive para **PC**, **celular horizontal** y **celular vertical** (donde las marcas pasan a una tira horizontal sobre las miniaturas para dejar despejado el auto 3D).

## v5.46 — Parte 3: Motor de Circuitos Cerrados por Vueltas + Restauración de CSS de v5.45
- **Restauración completa de v5.45:**
  - Se recuperaron y fusionaron los bloques truncados de `css/v56.css`, `css/v526_mobile.css` y `CAMBIOS_V5.md` desde `v5.44`, conservando íntegro el concesionario GT de la Parte 2.
- **Motor de circuitos cerrados (`js/core/registry.js`, `js/stages/stage_data.js`, `js/stages/stage_builder.js`):**
  - Nuevo tipo `closed: true` / `isCircuit: true` usando `CatmullRomCurve3` cerrada sin extensión post-meta de 210 m ni zona `STOP`, con cierre de curvatura, soporte de sentido inverso (`getReversedStage`) y país/pestaña `circuit` (`PISTA`) en `stage_carousel.js` (póster SVG en bucle).
  - Conteo de **3 vueltas** configurable (`laps`), checkpoints antiatájos `S1` y `S2`, **vuelta actual**, **mejor vuelta** y **tiempo total**, con avisos de *MEJOR VUELTA* / *ÚLTIMA VUELTA* / *BANDERA A CUADROS* y fin de carrera integrado.
  - Infraestructura 3D de autódromo: línea de salida/meta a cuadros, grilla de 8 cajones, **pórtico con semáforo de 5 luces rojas** sincronizado a `race:countdownStep`, *pit lane* visual con muro y edificio de boxes, tribuna opuesta, **escapatorias de grava** con barreras de contención y **pianos (*kerbs*) táctiles**.
  - En circuitos se silencian el copiloto (`codriver.js`), se excluyen del campeonato de rally (`championship.js`), se ocultan props rurales/vados/rotondas/hitos y se alejan árboles/rocas detrás de las barreras (`scenery_hd.js`).
- **HUD y minimapa en bucle (`js/ui/hud.js`, `js/ui/menus.js`, `js/core/engine.js`):**
  - Minimapa cerrado continuo tanto en modo GPS radar como en mapa completo, etiqueta `EN PISTA`, indicador `VUELTA X/3`, tiempo de vuelta actual y lectura `MEJ` / `TOT`; semáforo de 5 luces en la cuenta regresiva; reposicionamiento `R` con `rawU` en bucle.
- **Circuito de prueba (`03_PAISES_Y_TRAMOS/12_circuitos/circuito_1_test.js`):**
  - Nuevo **`CR // C1` — *Chrono Test Circuit*** (~2,0 km × 3 vueltas), llevando el proyecto a **52 pistas base** (51 tramos de rally + 1 circuito).

## v5.47 — Parte 4: Bases 3D y Físicas para GT / Hyper / 4x4
- **Física de alta velocidad, carga aerodinámica y frenada de pista (`js/core/physics_rigid.js`, `js/core/input.js`):**
  - Cajas secuenciales de **6, 7 y 8 marchas** (`maxGears`), manteniendo exactamente la curva original de 6 marchas para los 13 autos de rally.
  - Downforce progresivo acotado (`<= 2.85×` grip lateral, `<= 1.65×` peso vertical) para evitar inestabilidades a 350+ km/h.
  - Frenada asistida por carga aerodinámica (`downforceBrakeMult`), tracción longitudinal aero (`downforceTracMult`) y **freno de aire activo (`airbrakeDrag`)** al frenar fuerte arriba de 100 km/h.
  - Estabilidad a 300+ km/h: suelo de yaw progresivo (`highSpeedYawFloor`), amortiguación de yaw (`yawStability`), dirección sensible extendida hasta 400 km/h (`input.js`), multiplicadores de cabeceo/rolido por chasis (`chassisPitchMult`/`chassisRollMult`), `powerScale` y `maxTurboBar` configurable (`0` en aspirados, hasta `2.4+` en hiperautos).
- **Tres siluetas 3D nuevas (`js/gfx/cars_hd.js`, `js/gfx/cockpits_hd.js`):**
  - `coupe_gt` (**Cupé GT**): carrocería ancha y baja, capó largo, fastback, alerón GT3 de carbono, doble escape, neumáticos `NORDGRIP SLICK GT` y sin faldillas ni faros auxiliares.
  - `hyper_mid` (**Hiperauto bajo**): cuña ultra-baja de motor central, cabina adelantada en gota, cubierta trasera ventilada, **alerón airbrake animado al frenar**, neumáticos anchos `SLICK GT` y doble escape central.
  - `offroad_4x4` (**Todoterreno 4x4**): silueta cuadrada alta, portaequipajes de techo, defensa delantera *bull-bar*, cubrecárter, rueda de auxilio trasera y cubiertas `TERRAMAX ALL-TERRAIN`.
  - `cockpits_hd.js`: soporta `dims.beltY` y `dims.dashZ` para ubicar tablero y volante a la altura real de cabinas bajas y altas.
- **Cámara, HUD, audio y concesionario (`camera.js`, `hud.js`, `sound_engine.js`, `garage_stats.js`):**
  - FOV dinámico escalado hasta `topSpeedKmh` + encuadre más bajo para GT/Hyper y más alto para 4x4.
  - Tacómetro del HUD con escala automática a `10.000` u `11.000 RPM` en motores de alto régimen.
  - 3 perfiles de motor base en `sound_engine.js` (`4.0L V8 TWIN-TURBO`, `8.0L W16 QUAD-TURBO`, `3.6L V6 4X4`).
  - Nuevas pestañas **`GT`**, **`HYPER`** y **`4X4`** en el concesionario, subcategorías, 3 siluetas SVG laterales, escala de potencia adaptativa y emblema monocromo **`CHRONO`**.
- **3 prototipos jugables de prueba (`02_GARAJE_Y_AUTOS/04_gt_y_hyper/`, `05_offroad_4x4/`):**
  - `CHRONO GT-01 PROTO` (620 HP, 7 marchas, 305 km/h), `CHRONO HYPER-X PROTO` (1180 HP, 8 marchas, 375 km/h, airbrake) y `CHRONO TRAIL-4X4 PROTO` (310 HP, 4x4 alto recorrido, 178 km/h). Total: **16 autos** y **11 marcas** (incluye región `AMÉRICA`).
- **Hotfix de circuito heredado de v5.46 (`js/stages/stage_builder.js`):** corregido el typo `!inSnowWeather` → `!isSnowWeather` en `queryTrack` (evita un `ReferenceError` al entrar a un circuito cerrado).

## v5.47b — Unificación 1:1 de Botones del Concesionario + 16 Interiores Únicos
- **Concesionario unificado 1:1 con el Garaje (`js/vehicles/setup.js`, `css/v56.css`, `css/v526_mobile.css`):**
  - Se reemplazaron las pastillas redondeadas y botones rojos propios del concesionario por las mismas clases exactas del garaje (`.crg-pill`, `.crg-act`, `.crg-bottom`, `.crg-count`, `.crg-strip`, `.crg-thumb`, `.crg-actions`): esquinas rectas `0px`, altura uniforme (`28px` en filtros, `36px` en acciones), misma tipografía, mismo `<kbd>` y botón primario blanco sólido (`#fff` / `#111`), sin duplicar `VOLVER [ESC]`.
  - Las fichas de marca (`.crd-tile`) adoptan el mismo lenguaje visual que `.crg-pill` (rectas `0px`, borde `1px`, fondo oscuro y estado activo blanco invertido).
  - La pestaña `MARCAS` dentro del garaje ahora tiene el mismo tamaño (`17px`) que `VEHÍCULOS`, `PUESTA A PUNTO` y `REPARACIÓN 3D`.
  - Se limpiaron los overrides redundantes en `css/v526_mobile.css`.
- **16 cabinas/interiores únicos y realistas (`js/gfx/cockpits_hd.js`, `js/gfx/cars_hd.js`):**
  - Se completaron las **16 configuraciones** en `COCKPIT_CONFIGS` (se sumaron los 5 autos que faltaban: `LUMIÈRE X-200 F2`, `RHEIN R-400 RWD`, `CHRONO GT-01 PROTO`, `CHRONO HYPER-X PROTO` y `CHRONO TRAIL-4X4 PROTO`).
  - **10+ tableros 3D distintos:** visera WRC curva/compacta, pod central triple de relojes (`subaru_scoop`, `evo_angular`), F2 aligerado con soportes de aluminio (`kitcar_raw`), doble cúpula (`twin_pod`), 80s rectangular (`boxy_80s`), gamuza beige (`lancia_suede`), cupé clásico con fascia metálica (`classic_coupe`), Raid con barra tubular (`raid_dakar`), cabina GT3 angulada (`gt_cockpit`), tablero ultra-bajo con espina dorsal (`hyper_spine`) y tablero recto utilitario con 4 salidas turbina y agarradera (`offroad_4x4`).
  - **13 instrumentales animados en vivo (256×128):** incluyendo triple reloj dorado (`subaru_tri`), tacómetro blanco (`evo_white`), LCD monocromo verde-ámbar 90s (`kitcar_90s`), doble reloj ámbar clásico (`classic_amber`), pantalla telemétrica GT3 (`gt_motec`), blade digital de 400 km/h (`hyper_blade`) y doble reloj 4x4 con inclinómetro pitch/roll (`offroad_trail`).
  - **6 volantes 3D distintos** (3 radios rally, D-shape base plana, mariposa GT3 abierto, volante esculpido con satélites para Hyper, clásico 2 radios 80s y volante grueso 4x4), **emblemas IP-safe para todas las marcas**, **5 consolas centrales**, **4 estilos de palanca/freno de mano**, **pedales de aluminio** y ocultamiento realista de jaula/red/libreta/copiloto en `Hyper` y `4x4`.
  - Ajuste de altura de cámara interior (`defaultEye.y`) en función del parabrisas para no tocar el techo en hiperautos.
  - En `cars_hd.js`: piso de baúl oscuro mate + asiento trasero en `offroad_4x4` (evita ver la textura exterior dentro de la cabina), mamparo de carbono en `hyper_mid` y acento de butacas sincronizado con `colorAccent`.

## v5.47c — Hotfix de Túneles, Curvas de Rally y Menú de Finalizado
- **Menú de finalizado y contador de vueltas en tramos de rally (`js/stages/stage_builder.js`):**
  - Corregido el orden en `loadStage()`: `resetStageStateUI()` se ejecutaba *antes* de asignar `currentStageDef = def`, dejando pegado `circuitMode = true` (`VUELTA 1/3` → `VUELTA 2/3`) al pasar de un circuito cerrado a un tramo de rally (lo que impedía abrir el menú de llegada al cruzar `FINISH // META`).
  - Se agregó además una doble validación en `onFrame()` y `getCircuitState()` contra `currentStageDef` y `trk.isCircuit` para que nunca vuelva a quedar desfasado (incluyendo `proving_ground`).
- **Montaña metiéndose dentro de los túneles (`js/stages/stage_builder.js`):**
  - La rampa de cobertura del túnel (`tunCover`) ahora se calcula en **metros reales** (`14 m / totalLength`) en lugar de una fracción fija `0.016` (que en tramos maratón de 11–15 km equivalía a ~184 m y bajaba la montaña por debajo del techo del túnel).
  - Se amplió la franja de despeje lateral y el recorte quirúrgico de triángulos de terreno en las bocas y a lo largo de toda la bóveda interior (usando márgenes en metros) para evitar que asomen triángulos de montaña en las paredes curvas.
- **Portales sin textura y piedras poligonales en entradas (`js/stages/stage_builder.js`):**
  - Se eliminaron las 5 esferas `IcosahedronGeometry` («círculos cuadrados») de los túneles `raw_rock` y se reemplazaron por un **collarín esculpido y una cornisa de roca estratificada** con `ExtrudeGeometry` y textura escalada en metros.
  - Se agregaron texturas y UVs reales a `outerShellMat`, `concreteMat`, `outGeo` y a los contrafuertes/muros de ala (que ahora bajan en pendiente como muros de contención reales en lugar de bloques grises planos), más un arco dovelado y cornisa superior en los portales `stone_portal_amber`. Se ajustó el tinte climático para que no oscurezca a negro las texturas nuevas.
- **Ventiladores de túnel más realistas (`js/gfx/tunnel_fx_hd.js`):**
  - Los *jet fans* ya no se colocan en todos los túneles: solo aparecen en algunos túneles revestidos largos (`>= 185 m`, más espaciados), o cuando el tramo define `hasFans: true`.
- **Pianos rojo/blanco solo en circuitos (`js/stages/stage_builder.js`):**
  - `buildApexCurbs()` ahora corre únicamente cuando `isCircuitStage` es `true`, quitando los pianos rojo/blanco de todas las curvas de asfalto en rally y ampliándolos a `1.15 m` (con cierre continuo y umbral `0.08`) en circuitos cerrados.

## v5.48 — UX de Pausa/Ajustes, Gráficos Sin Reiniciar y Garaje en 1 Pantalla
- **Ajustes seguros en medio de una carrera (`js/ui/menus.js`, `css/v59_aaa_menus.css`):**
  - Al abrir Ajustes desde Pausa (`cameFromRace`), se oculta la barra de navegación superior y se reemplaza por un encabezado contextual **`EN PAUSA · AJUSTES`** para evitar salir accidentalmente a Mundial o Tramo rápido.
  - Los botones inferiores pasan a **`VOLVER A PAUSA`**, **`SALIR AL MENÚ`** (con confirmación en 2 clics `¿PERDER PROGRESO? SALIR`) y **`▶ REANUDAR CARRERA`** / **`▶ APLICAR Y REANUDAR`** (retoma la pista directo sin semáforo `3-2-1`).
  - `ESC` dentro de Ajustes vuelve a Pausa; `SALIR AL MENÚ PRINCIPAL` en Pausa también pide confirmación en 2 clics cuando ya hay tiempo corrido; se evitó el frame sin pausa al pasar de Pausa a Ajustes y Garaje, y en `Proving Ground` Pausa ahora muestra el tiempo de vuelta real.
- **Cambio de gráficos sin reiniciar el tramo (`js/core/engine.js`, `js/vehicles/damage.js`, `js/stages/stage_builder.js`, `js/audio/codriver.js`):**
  - Nuevos helpers `getRunSnapshot()` / `restoreRunSnapshot()` en `engine.js` y `getRawState()` / `restoreState()` en `damage.js`.
  - `StageManager.loadStage()` soporta `opts.preserveState` y expone `getCurrentLoadedId()`: al reconstruir un tramo (incluido **`Proving Ground`**) se preservan posición segura sobre el suelo, velocidad, orientación, marcha, RPM, daños, tiempo total, tiempo de vuelta, parciales, progreso y vueltas de circuito, sin repetir la cuenta regresiva del copiloto (`preserved: true`).
  - En carrera el botón indica **`APLICAR SIN REINICIAR`** y cualquier cambio pendiente se aplica automáticamente al tocar **`REANUDAR CARRERA`**.
- **Nuevo Garaje en 1 sola pantalla estilo GRID 2019 + GT Garage (`js/vehicles/setup.js`, `css/v56.css`):**
  - Eliminada la pantalla intermedia obligatoria del concesionario: al abrir Garaje se entra directo al Showroom 3D unificado con estadísticas flotantes a la izquierda (incluyendo el emblema SVG de la marca junto al nombre).
  - Arriba: `VEHÍCULOS | PUESTA A PUNTO | REPARACIÓN 3D`, pastillas de categoría al centro (solo las que tienen autos) y cámaras a la derecha.
  - Abajo: contador `01/16` + botón **`MARCAS [B]`** (si hay filtro activo cambia a `MARCA ×` para limpiarlo en 1 clic) + una sola tira de miniaturas + solo **3 acciones** (`CONFIRMAR [ENTER]`, `VER 360° [H]`, `VOLVER [ESC]`).
  - Al tocar `MARCAS [B]`, la ficha izquierda se reemplaza por un panel desplegable con grilla de emblemas SVG rectos (`0px`) y filtro rápido de tracción (`TODAS / AWD / RWD / FWD`), que se cierra automáticamente al elegir marca. **1 clic** equipa el auto; **doble clic** o `ENTER` confirma y sale al instante.
- **Migración de perfil (`js/game/storage.js`):**
  - El nombre heredado **`PILOTO WRC`** guardado en `localStorage` se actualiza automáticamente a **`PILOTO CRS`**.

## v5.49 — Garage Experience 2.0 (Fabricantes, Modelos, Showroom 3D y Colección)
- **Nuevo flujo de navegación progresivo (`js/vehicles/setup.js`, `js/ui/menus.js`):**
  - `GARAGE → FABRICANTES → MODELOS → SHOWROOM 3D → CONFIGURACIÓN (Puesta a punto / Reparación 3D) → CONFIRMAR`.
  - Los accesos directos a `setup` y `service` (desde Pausa o Campeonato) siguen funcionando sin fricción y la tecla `ESC` se mantiene centralizada en el único listener global (`handleBack()`).
- **Centro de Fabricantes y 4 secciones funcionales (`js/vehicles/garage_stats.js`, `js/game/storage.js`):**
  - Navegación superior con **`FABRICANTES`** (11 marcas), **`MIS VEHÍCULOS`** (16 modelos), **`FAVORITOS`** (persistidos en `localStorage` bajo `chrono_v5_favorite_cars`) y **`COLECCIÓN`** (resumen con datos reales de flota, favoritos, medallas y kilómetros de `DriveStats`).
  - Grilla editorial de fabricantes con filtro por región (`TODAS`, `EUROPA`, `JAPÓN`, `AMÉRICA`), emblema SVG, país, especialidad, descripción breve y contador real.
  - Dossier lateral en tiempo real al pasar el cursor (con *debounce* en el cambio de modelo 3D) mostrando historia, categorías, tracciones, cantidad disponible y vehículo destacado clicable.
  - `BRAND_META` y `brandProfile()` 100% IP-safe y basados en los vehículos reales del proyecto, sin inventar estadísticas ni años.
- **Catálogo de modelos y comparador lado a lado:**
  - Tarjetas con miniatura 3D real, categoría, potencia, tracción, velocidad máxima, barras de aceleración/manejo, estado de disponibilidad (`DISPONIBLE` / `EQUIPADO` / soporte `BLOQUEADO`), botón de favorito (`★`), filtros dinámicos por categoría real y ordenamiento (`ORDEN BASE`, `POTENCIA ↓`, `VELOCIDAD ↓`, `MANEJO ↓`).
  - Comparador técnico integrado (`VS`) para enfrentar hasta 2 vehículos lado a lado destacando ventajas en potencia, velocidad, aceleración, manejo y peso.
- **Showroom 3D cinematográfico e identidad visual propia (`css/v549_garage2.css`, `index.html`, `js/vehicles/setup.js`):**
  - Estética *Motorsport Archive + Modern Racing HQ*: capas de grafito oscuro, esquinas rectas `0px`, líneas técnicas `1px`, tipografías locales *Barlow Condensed* e *IBM Plex Mono*, y acento rojo `#e02828` reservado a estados activos y confirmación.
  - Previsualización no destructiva (`previewCarId`): explorar marcas o modelos no sobreescribe el auto equipado hasta confirmar.
  - Plataforma 3D oscura con anillo iluminado (`createDarkPlinthTexture`), interpolación suave de cámara (`angle`, `pitch`, `zoom`, `offX`, `offY`), animación sutil de entrada al cambiar de vehículo, encuadre adaptado para `coupe_gt`, `hyper_mid` y `offroad_4x4` en showroom y miniaturas, botones de zoom (`− / +`) y gesto *pinch-to-zoom* táctil.

## v5.50 — Embocaduras Curvas Suaves en Cruces y Bypasses (Fix Global)
- **Empalmes de caminos secundarios y bypasses (`js/gfx/cmr2005_world_hd.js`):**
  - En `appendHermiteBypassMesh` y `appendBranchRibbon`, las bocas de unión dejaron de hacer un salto brusco en `s = 0 → s = 1`. Ahora interpolan suavemente (con *smoothstep* en 4–5 filas / ~10 m) el **eje transversal**, el **ensanche en embocadura curva** (`1.52× → 1.0×`) y la **altura/peralte** contra la ruta principal.
  - Se agregó `clampVertexOutsideMain()` para impedir que el vértice interior se pliegue dentro del carril principal en ángulos agudos (eliminando las cuñas triangulares y líneas blancas salientes).
  - Los taludes/faldones laterales (`decoySkirtPos`) se omiten dentro de la embocadura (`s < 3` y `s >= nS - 3` en loops), igual que en `roundabouts_hd.js`.
  - Los puntos de anclaje se embuten `-0.14 m` en el borde exterior para sellar cualquier grieta, las aberturas de guardarraíl (`regOpening`) pasan a **escala métrica** (`18 m / totalLength`) y los bloqueos con barriles/conos se corren un paso hacia adentro (`s = 4` / `nSamp - 5`).
- **Ramales rurales paralelos (`js/gfx/rural_life_hd.js`):**
  - Se aplicó el mismo ensanche curvo progresivo, mezcla de eje/altura y clamp interior a los ramales que conectan caminos paralelos con la ruta principal.

## v5.50b — Hotfix de Botones y Rotación 360° en Garaje 2.0
- **Eventos de clic y cámara 360° (`js/vehicles/setup.js`):**
  - Corregido un error en 3 bucles de `renderOverlayContent()` donde se llamaba `addEventListener` sobre el índice numérico (`fb`, `cm`, `eq`) en lugar del elemento DOM (`favBtns[fb]`, `cmpBtns[cm]`, `eqBtns[eq]`). Al lanzarse el `TypeError` en el botón de favoritos (`★`), se interrumpía la función antes de conectar los botones de cámara (`360°`, `FRONTAL`, `LATERAL`, `TRASERA`), zoom (`−` / `+`), `VER 360° LIMPIO`, `CONFIRMAR Y SALIR`, `VOLVER`, comparador `VS`, `ELEGIR`, sliders de puesta a punto, reparación 3D y el arrastre 360° del showroom.

## v5.51 — Pack de Autos 1 (Hyper, GT y Calle Limpia: Merton & Bellini)
- **8 vehículos nuevos (la flota pasa de 16 a 24 autos, 100% IP-safe):**
  - **MERTON (Reino Unido — nuevo fabricante):** `MERTON S720 GT` (720 HP, RWD, 341 km/h), `MERTON APEX P1-R` (916 HP, RWD, 358 km/h) y `MERTON V12 MONARCH` (680 HP V12 NA, RWD, 372 km/h).
  - **BELLINI (Italia — nuevo fabricante):** `BELLINI VALLE 480 GTB` (670 HP, RWD, 332 km/h), `BELLINI STELLA V12` (985 HP, AWD, 362 km/h) y `BELLINI TOSCANA STRADALE` (710 HP, RWD, 340 km/h).
  - **Calle limpia estilo Gran Turismo (`06_calle_y_sport/`):** `DAITO RONIN VI RS` (340 HP, AWD, blanco puro con llantas oscuras) y `HOSHINO KAZE SPEC-C` (325 HP, AWD, azul perlado con llantas doradas).
- **Acabado de fábrica sin diseño de rally (`js/gfx/cars_hd.js`):**
  - Nuevos estilos `factory_clean`, `factory_two_tone` y `factory_stripe` (activados con `isStreet: true`): pintura limpia de concesionario sin dorsales en puertas, sin patrocinadores, sin cierres rojos de capó, sin caja de número en el techo y sin barro en zócalos.
  - Los modelos `isStreet` ocultan automáticamente la toma de techo, antenas, jaula antivuelco, faldones de barro, faros auxiliares y copiloto.
- **Emblemas, perfiles y cabinas (`js/vehicles/garage_stats.js`, `js/gfx/cockpits_hd.js`, `manifest.js`):**
  - Emblemas SVG originales y fichas editoriales (`BRAND_META`) para `MERTON` y `BELLINI` en Garage Experience 2.0 (13 fabricantes en total).
  - 8 configuraciones de cabina nuevas (`24/24` autos con interior propio) y emblemas de volante `merton_m` y `bellini_b`.

## v5.52 — 3 Nuevos Circuitos Cerrados + Pack de Autos 2 (JDM/4x4/Calle) + Limpieza Total de Cabina
- **Limpieza total de detalles de rally en autos de calle (`js/gfx/cockpits_hd.js`, `js/gfx/cars_hd.js`):**
  - En los modelos `isStreet` (o `factory_*`), se ocultaron la **rejilla/red de ventana (`windowNet`)**, la **jaula antivuelco interior (`hasCage`)**, la **libreta de notas**, la **barra de shift lights de competición**, la **visera solar de rally (`sunstrip`)** y el **gancho de remolque rojo delantero (`towHook`)**.
- **3 nuevos circuitos cerrados por vueltas (`03_PAISES_Y_TRAMOS/12_circuitos/`):**
  - `CR // C2 — TEMPLO DE LA VELOCIDAD` (~3.0 km × 3 vueltas, rectas ultrarrápidas, chicanes y parabólica).
  - `CR // C3 — VALLE DE LAS ESES` (~2.2 km × 3 vueltas, eses rápidas enlazadas, horquilla y desniveles al atardecer).
  - `CR // C4 — CIRCUITO DE LAS ARDENAS` (~2.8 km × 3 vueltas, circuito rápido de montaña con subidas pronunciadas).
- **Pack de autos 2 — 6 vehículos nuevos (la flota pasa de 24 a 30 autos y de 13 a 15 fabricantes):**
  - **AKIRA (Japón — nuevo fabricante JDM):** `AKIRA R34 GT-R` (330 HP, AWD), `AKIRA A80 RZ` (345 HP, RWD) y `AKIRA NS-R` (315 HP V6 NA, RWD).
  - **SIERRA (EE.UU. — nuevo fabricante 4x4):** `SIERRA CANYON 4X4` (295 HP, AWD) y `SIERRA APEX V8` (520 HP V8 Supercharged, AWD).
  - **NORDWERK (Alemania):** `NORDWERK R32 STREET` (280 HP VR6, AWD, versión de calle limpia).
  - Todos registrados en `manifest.js`, con emblemas SVG y fichas `BRAND_META` en `garage_stats.js` y cabinas/emblemas de volante propios en `cockpits_hd.js` (`30/30`).

## v5.53 — Aerodinámica Global + Corrección de Guardabarros, Parabrisas y Cabina (30/30 autos)
- **Carrocería más aerodinámica y corrección de bugs (`js/gfx/cars_hd.js`):**
  - **Pasos de rueda y guardabarros:** el recorte `buildArchCutoutPts` pasó de 5 a **9 ángulos suaves** para formar un arco verdaderamente redondo. Se corrigió el centrado de `buildHollowFenderArch` y se ajustó `flareOut`/`flareDepth` por clase (`isHyper`, `isGt`, `isStreet`, rally) para evitar que los guardabarros sobresalgan por encima del capó bajo en hiperautos y GT.
  - **Esculpido global:** mayor `tumble`, `noseTaper`, `noseCurveZ`, `noseDropY`, `tailTaper`, `tailCurveZ` y `crownY` adaptados por categoría.
  - **Parabrisas y pilares A:** `cabTumble` y `glassCurveVal` se sincronizaron entre el vidrio y el techo; `zFrontBotOuter` y `zFrontTopOuter` ahora usan exactamente la misma curva que `buildSculptedExtrude`, eliminando huecos o desfasajes en los pilares A.
  - **Limpiaparabrisas y espejos flotantes:** anclados dinámicamente a `yFrontBot`, `zFrontBot` y `sillTopY` en lugar de alturas fijas (corrige piezas flotando en GT, Hyper y 4x4).
  - **Paragolpes, splitter, parrilla, faros y faldones:** perfiles delanteros/traseros dedicados a `isHyper` y `isGt`, `splitter` y faldones anclados a `floorY`, parrilla y ópticas delanteras/traseras más estilizadas y ajustadas a la altura real de cada carrocería (sin parrillas flotando sobre la trompa de los hiperautos).
- **Interior más aerodinámico y envolvente (`js/gfx/cockpits_hd.js`):**
  - Tablero superior ligeramente inclinado hacia el parabrisas (`dashSlope` por clase), aletas laterales envolventes (*wrap-around*) hacia las puertas y remates de puerta (`doorCap`) con ángulo interior a juego con el `tumblehome` del vidrio.

## v5.54 — Auditoría Profunda Aerodinámica y Cero Piezas Flotantes (30/30 autos)
- **Exterior (`js/gfx/cars_hd.js`):**
  - **Paragolpes delantero y trasero:** `noseTaper`, `noseCurveZ`, `tailTaper` y `tailCurveZ` sincronizados con el casco principal (antes tenían valores fijos y sobresalían en las esquinas de los Hyper y GT).
  - **Faros, canards e intercooler:** los faros se retranquearon siguiendo `noseCurveVal` para quedar pegados a la trompa curva; los `canards` se ocultan en autos de calle (`!isStreet`) y se ajustan a `floorY` y la curvatura lateral; el intercooler se alinea con `floorY` y `noseCurveVal`.
  - **Difusor y escapes:** el difusor trasero se ancló a `floorY` para no rozar el suelo; las llamas de contraexplosión (`flameGroup`) y `backfireLight` ahora coinciden exactamente con la posición `X/Y` del escape (en Hyper estaban desplazadas a `-0.50` con el escape en `-0.18`).
  - **Alerones por estilo:** los GT de calle (`isGt && isStreet`) reciben un **spoiler *ducktail* bajo integrado** al ras del baúl en lugar de un alerón GT3 de competición; los Hyper suman *endplates* barridos en los extremos del alerón activo.
  - **Portaequipajes 4x4 y butacas:** se agregaron **4 patas de anclaje** al portaequipajes de los `offroad_4x4` (antes flotaba sobre el techo) y **rieles metálicos** debajo de ambas butacas bajando hasta `cabinFloor` (eliminando el hueco de 10–20 cm bajo los asientos). En autos de calle y 4x4 se ocultan las orejeras laterales FIA de las butacas.
- **Interior (`js/gfx/cockpits_hd.js`):**
  - **Rejilla central flotante:** `ventC` estaba 7 cm por encima del tablero (`beltY + 0.075`); se bajó a `beltY - 0.008` con bisel oscuro integrado.
  - **Túnel central continuo:** nuevo `centerTunnel` con filete de acento conectando la consola central y el pedestal de la palanca hasta el piso de la cabina.

## v5.55 — Hotfix Pantalla Sólida + Fase 1: Arquitectura Motorsport Evolution 2027
- **Hotfix crítico de pantalla naranja/gris sólida (`js/core/config.js`, `js/vehicles/car_specs.js`, `js/core/physics_rigid.js`, `js/core/camera.js`):**
  - Al recargar la página con un auto nuevo guardado en `localStorage`, `car_specs.js` sobrescribía `Config.DEFAULT_CAR_SPEC` sin el campo `suspAttachY`. En `physics_rigid.js`, `reset()` calculaba `restHeight = ... - undefined` (`NaN`), mandando el auto y la cámara a `NaN` y dejando solo el color de fondo/niebla sin errores JS en consola.
  - Se guardó `Config.BASE_CAR_SPEC` inmutable, se hace *merge* al cargar el auto guardado y se blindaron `reset()`, `setSpec()` y `CameraRig.update()` contra valores `NaN`.
- **Cero errores en consola (`js/core/registry.js`):**
  - Se agregó el alias `registerPacenotes(country, def)` (minúscula) para corregir los 6 `TypeError` heredados en `notas_copiloto_uk/jp/us/au/gr/de.js`.
- **Reemplazo de los 12 autos solicitados (`manifest.js`, `02_GARAJE_Y_AUTOS/`):**
  - Se retiraron los 12 modelos señalados (`merton_v12_monarch`, `bellini_valle_480`, `bellini_stella_v12`, `bellini_toscana_stradale`, `daito_ronin_rs_street`, `hoshino_kaze_specc`, `akira_r34_gtr`, `akira_a80_rz`, `akira_ns_r`, `sierra_canyon_4x4`, `sierra_apex_v8`, `nordwerk_r32_street`) para dejar limpio el espacio a la colección *Motorsport Evolution 2027* (quedan los **18 autos base**: 13 de rally originales, 3 prototipos Chrono y `Merton S720 GT` / `Apex P1-R`).
- **Fase 1 — Arquitectura *Motorsport Evolution 2027* (100% IP-safe):**
  - Nuevas categorías en `garage_stats.js`: `STREET / SPORT`, `CLÁSICOS`, `GT3`, `HYPER / PROTO` y `RALLY MODERNO`.
  - **11 nuevos fabricantes ficticios** con emblemas SVG propios y fichas editoriales: `ZUFFEN`, `BAVARIA`, `STERN`, `TAURUS`, `WARWICK`, `KURODA`, `HIRO`, `SORA`, `VALIANT`, `VANGUARD` y `HANEUL` (sumados a los existentes).
  - Soporte de **Balance of Performance (BoP)** en `physics_rigid.js` (`bopPowerMult` y `bopMassDelta`).
  - **6 nuevos perfiles de audio** en `sound_engine.js`: `flat6_gt3`, `v10_gt3`, `v12_na`, `rotary_13b`, `v8_lmdh` y `i4_rally1`.

## v5.56 — Fase 2A: 14 Autos Street / Sport & Clásicos (Motorsport Evolution 2027)
- **8 vehículos Street / Sport (`02_GARAJE_Y_AUTOS/06_calle_y_sport/`, acabado limpio `isStreet: true`):**
  - `AKIRA GR-90 RZ` (382 HP, RWD, 8 marchas), `KURODA R34 V-SPEC` (320 HP, AWD), `SORA VELO R5` (329 HP, FWD), `BAVARIA E46 CS` (343 HP I6 NA, RWD), `ZUFFEN 718 CLUB RS` (493 HP Flat-6 NA, RWD, sonido `flat6_gt3`), `VALIANT Z08 V8` (670 HP V8 NA, RWD, sonido `v8_lmdh`), `HIRO ROADSTER ND` (184 HP ultraligero, RWD) y `DAITO RONIN IX MR` (290 HP, AWD).
- **6 vehículos Clásicos y Leyendas (`02_GARAJE_Y_AUTOS/07_clasicos/`):**
  - `VALENTI ALBA HF` (215 HP, AWD), `HOSHINO KAZE 22-S` (280 HP H4, AWD), `AKIRA APEX 86` (135 HP ligero bicolor panda, RWD), `HIRO ROTOR-7 FD` (280 HP rotativo, RWD, sonido `rotary_13b`), `ZUFFEN 73 TOURING RS` (210 HP Flat-6, RWD, sonido `flat6_gt3`) y `STERN 190 EVO DTM` (368 HP DTM clásico de competición, RWD, con jaula).
- **Cabinas y emblemas (`js/gfx/cockpits_hd.js`):** 14 configuraciones de interior propias (`32/32` autos activos cubiertos) y 7 emblemas de volante nuevos (`kuroda_k`, `sora_s`, `bavaria_b`, `zuffen_z`, `valiant_v`, `hiro_h`, `stern_s`).
- **Corrección menor (`js/vehicles/garage_stats.js`):** código de `VALIANT` ajustado de `VAL` a `VLI` para evitar colisión con `VALOIS`.

## v5.57 — Fase 2B: 10 GT3 con BoP + 4 Hypercars/Prototipos + 2 Rally Moderno
- **10 vehículos GT3 con Balance of Performance (`02_GARAJE_Y_AUTOS/08_gt3/`, `bopPowerMult` y `bopMassDelta`):**
  - `ZUFFEN 992 GT3 R`, `BELLINI 296 GT3`, `BAVARIA M4 GT3 EVO`, `STERN V8 GT3 EVO`, `MERTON 720S GT3 EVO`, `WARWICK V8 GT3 EVO`, `CALDER STALLION GT3`, `VEKTOR V10 GT3 EVO`, `TAURUS CENTAURO GT3` y `VALIANT Z08 GT3.R`. Todos con alerón GT3, jaula antivuelco, cabina de competición, volante mariposa y audio diferenciado (`flat6_gt3`, `v10_gt3`, `v8_lmdh`, `coupe_gt`).
- **4 Hypercars / Prototipos de resistencia (`02_GARAJE_Y_AUTOS/04_gt_y_hyper/`, LMH AWD / LMDh RWD):**
  - `BELLINI 499-P LMH`, `ZUFFEN 963 LMDH`, `AKIRA GR010 HYBRID` y `VANGUARD V-SERIES.R` (680 HP, ~1.030–1.040 kg, carga aero extrema, `airbrakeDrag` activo y 7 marchas).
- **2 Rally Moderno (`02_GARAJE_Y_AUTOS/09_rally_moderno/`, Rally1 Hybrid):**
  - `AKIRA GR-Y RALLY1` y `HANEUL N20 RALLY1` (500 HP, AWD, suspensión de largo recorrido, faros auxiliares y sonido `i4_rally1`).
- **Cabinas y emblemas (`js/gfx/cockpits_hd.js`):** 16 configuraciones nuevas (`48/48` autos activos cubiertos) y 4 emblemas de volante nuevos (`taurus_t`, `warwick_w`, `vanguard_v`, `haneul_h`).

## v5.58 — Fase 3: Garaje 2.0 con Paso de Categorías y Carga Bajo Demanda (48 autos)
- **Flujo completo `GARAGE → FABRICANTES → CATEGORÍAS → MODELOS → SHOWROOM 3D → CONFIGURACIÓN` (`js/vehicles/setup.js`, `css/v549_garage2.css`):**
  - Al entrar a un fabricante con más de una categoría se abre **`brand_categories`** (con tarjetas por disciplina + `TODOS LOS MODELOS`, rango real de HP y auto destacado); si tiene 1 sola categoría pasa directo a sus modelos.
  - Nueva pestaña global **`CATEGORÍAS`** en la navegación superior (`FABRICANTES | CATEGORÍAS | MIS VEHÍCULOS | FAVORITOS | COLECCIÓN`).
  - `handleBack()` y `ESC` actualizados para retroceder limpio por cada nivel del árbol sin romper el listener único global.
- **Rendimiento para 48 autos:** `queueThumbs()` ahora renderiza **bajo demanda** priorizando únicamente los slots `[data-thumb]` presentes en pantalla en lugar de encolar los 48 modelos al abrir el garaje.
- **Etiqueta `BoP`:** las tarjetas GT3 muestran su ajuste real de lastre (`BoP +10KG`, `-5KG`, etc.).

## v5.59 — Fase 4: Spa-Francorchamps + Arquitectura de Circuitos Internacionales HD
- **Nuevo circuito permanente: `BE // SPA — SPA-FRANCORCHAMPS` (`03_PAISES_Y_TRAMOS/12_circuitos/circuito_5_spa.js`):**
  - Trazado cerrado continuo de **~6.9 km × 3 vueltas** con 40 puntos de control, ancho de pista variable (`roadProfile`: 7.4–8.6 m) y **elevaciones reales** (bajada a Eau Rouge `-25 m`, subida pronunciada por Raidillon hasta Kemmel `+39 m`, bajada a Pouhon `-18 m` y Fagnes/Stavelot `-24 m`).
  - Incluye todas las curvas icónicas: *La Source, Eau Rouge, Raidillon, Kemmel Straight, Les Combes, Bruxelles, Pouhon, Fagnes, Stavelot, Blanchimont* y *Bus Stop Chicane*.
  - Pianos **rojo y amarillo** característicos de Spa (`kerbColors: ["#d41c24", "#facc15"]`).
- **Módulo modular `js/gfx/circuit_details_hd.js` (reutilizable para futuros circuitos internacionales):**
  - **7 tribunas escalonadas** cubiertas y abiertas (`Gold 1 Main`, `Gold 2 La Source`, `Gold 3 Raidillon`, `Silver 2 Eau Rouge`, `Les Combes`, `Silver 4 Pouhon`, `Gold 6 Chicane`) con cimientos profundos y filas de asientos de colores.
  - **Endurance Pits** (boxes secundarios en bajada hacia Eau Rouge) y **Torre de Cronometraje** con pantalla de posiciones.
  - **4 puentes/pasarelas** sobre la pista, **carteles de frenada** (`150 / 100 / 50 m`), **11 carteles de nombre de curva**, **16 puestos de comisarios** con banderas, **muros de neumáticos** rojo/blanco (`InstancedMesh`), **zona de paddock** detrás de boxes con camiones de equipo, **3 caminos de servicio/acceso** asfaltados y **bosque denso de las Ardenas** (`InstancedMesh`).
- **Soporte de motor (`stage_builder.js`, `stage_data.js`, `loader.js`, `manifest.js`):**
  - `buildClosedCircuitStage` respeta `roadProfile` variable si el circuito lo define; `getCurbTexture` y `buildApexCurbs` soportan colores de piano personalizados; `buildCircuitInfrastructure` invoca a `CircuitDetailsHD.build` bajo demanda.

## v5.60 — Fase 5: Campeonatos por Categoría, Clasificación y Resistencia
- **6 campeonatos oficiales (`js/game/championship.js`, `js/ui/menus.js`):**
  - `MUNDIAL DE RALLY` (calendario original completo en 11 países).
  - `COPA GT3 SPRINT` (5 circuitos cerrados × 3 vueltas, roster IA GT3 propio).
  - `RESISTENCIA HYPER` (4 circuitos × **6 vueltas**, roster IA LMH/LMDh propio).
  - `TOUR STREET / SPORT` (5 fechas mixtas: circuitos y tramos de asfalto de montaña).
  - `COPA CLÁSICOS` (5 pruebas históricas mixtas para leyendas de los 70, 80 y 90).
  - `RALLY1 MODERNO` (5 grandes rallies para los Rally1 híbridos de 500 HP).
- **Soporte de sesiones y vueltas (`js/stages/stage_builder.js`, `js/game/championship.js`):**
  - `StageManager.loadStage` acepta `opts.lapsOverride` (1 vuelta en clasificación, 3 en sprint, 6 en resistencia, 99 en práctica libre).
  - `launchCurrentStage(mode)` soporta `practice`, `qualifying` (otorga bono de `-1.5s` / `-0.8s` al tiempo de carrera si igualás el ritmo de punta) y `race`.
- **Auditoría de audio y rendimiento:** verificados todos los `soundProfile` de los 48 autos contra `ENGINE_PROFILES` y confirmada la atenuación interior de cabina (`targetCab`).

## v5.61 — Fase 6: Auditoría General Final, Persistencia y Correcciones (Cierre Evolution 2027)
- **Bug de `MouseEvent` en campeonatos (`js/game/championship.js`):**
  - `btn-ch-next` y `btn-srv-launch` pasaban `launchCurrentStage` directo como listener de clic, inyectando el `MouseEvent` en `modeOverride` / `state.sessionMode` (lo que anulaba el arrastre de daños en carrera). Se envolvieron en `function () { launchCurrentStage("race"); }` y se agregó guarda `typeof modeOverride === "string"`.
  - Se añadieron botones visibles de **`PRÁCTICA LIBRE`** y **`CLASIFICACIÓN (1V)`** en el Parque de Asistencia cuando la próxima fecha es un circuito cerrado.
  - Compatibilidad retroactiva en `resumeSaved()` para temporadas guardadas antes de `v5.60` (completa `seriesId: "rally_world"`, `sessionMode: "race"` y `qualiBonusSec: 0`).
  - Se reemplazaron 3 nombres de pilotos IA en `classic_legends` para mantener el roster 100% ficticio e IP-safe (`M. BELLUCCI`, `T. FUJIMOTO`, `W. BRENNER`).
- **Bosque de Spa-Francorchamps (`js/gfx/circuit_details_hd.js`, `js/stages/stage_builder.js`):**
  - Se pasó `isClearOfRoad` al generador de bosque de las Ardenas y se agregó exclusión alrededor del paddock (`62 m`) para garantizar que ningún pino/abeto aparezca sobre otro sector de la pista ni sobre los boxes.
- **Persistencia (`05_PARTIDAS_GUARDADAS/save_manager.js`):** versión de esquema actualizada a `5.61-evolution-2027` manteniendo compatibilidad completa con todas las claves de `localStorage`.

## v5.62 — Corrección Global de los 5 Circuitos (Orientación, Escala Real de Spa y Tribunas)
- **Bug de orientación en Three.js (`js/gfx/circuit_details_hd.js`, `js/stages/stage_builder.js`):**
  - En `stage_builder.js`, `nd.right` apunta a `(-tan.z, 0, tan.x)` (derecha real del piloto), mientras que `rotateY(atan2(tan.x, tan.z))` orienta local `+X` hacia `-nd.right` (izquierda). Eso invertía tribunas, boxes y muros de pit lane hacia la pista.
  - Corregido el `yaw` de todas las tribunas (`side > 0 ? Math.PI : 0`) y `locPitSide = -pitSide` en `pitGrp` y `endurancePits` (ahora el muro separa pista y pit lane, los garajes quedan detrás y las tribunas miran hacia la pista).
  - Omitida la tribuna genérica de `buildCircuitInfrastructure` cuando el circuito define `circuitDetails.grandstands` (sin superposición en la recta principal).
  - Tribunas y `Endurance Pits` inclinados siguiendo la pendiente real del tramo (`pitchRad`), con cimientos de `28 m`, muro trasero y chequeo `isClearOfRoad`.
  - Torre de cronometraje (`lookAt`) y carteles de nombre de curva orientados de frente al piloto.
  - `runoffStyle` acepta tanto `"tarmac"` como `"asphalt"`.
- **Los 5 circuitos corregidos a sentido horario real (`03_PAISES_Y_TRAMOS/12_circuitos/`):**
  - `CR // C1 — CHRONO TEST CIRCUIT` (~1.87 km): sentido horario + 3 tribunas, torre, puente, carteles de frenada y curvas.
  - `CR // C2 — TEMPLO DE LA VELOCIDAD` (~3.26 km): sentido horario + pianos verde/blanco, 4 tribunas, torre, 2 puentes y señalización.
  - `CR // C3 — VALLE DE LAS ESES` (~2.06 km): sentido horario + 3 tribunas, torre, puente y señalización.
  - `CR // C4 — CIRCUITO DE LAS ARDENAS` (~2.60 km): sentido horario + `runoffStyle: "tarmac"` corregido, pianos rojo/amarillo, bosque de las Ardenas, 3 tribunas, torre y 2 puentes.
  - `BE // SPA — SPA-FRANCORCHAMPS` (~7.0 km, **103 m de desnivel real**): sentido horario real (`La Source` derecha, `Eau Rouge` izquierda `-26 m`, `Raidillon` derecha hasta `+14 m`, `Les Combes` `+62 m`, `Stavelot` `-41 m`) y 8 tribunas en sus ubicaciones reales.

## v5.63 — Overhaul Visual de Autódromos Reales (Asfalto FIA, Césped, Tribunas con `lookAt` y Detalles)
- **Tribunas 100% orientadas a la pista (`js/gfx/circuit_details_hd.js`):**
  - Se reconstruyeron las tribunas con eje local `+Z` apuntando al frente (fila más baja) y `-Z` al fondo (muro trasero), usando `g.lookAt(nd.pos.x, sy, nd.pos.z)` para garantizar que **ninguna** tribuna pueda quedar al revés.
  - Se añadieron muros laterales de contención y **palcos VIP acristalados** en la parte superior de las tribunas cubiertas.
- **Adiós estética de rally en circuitos (`js/stages/stage_builder.js`, `js/stages/stage_data.js`):**
  - Nueva textura **`createCircuitAsphaltTexture()`**: asfalto FIA gris oscuro uniforme con huella sutil de goma y **líneas blancas continuas** en ambos bordes (sin línea amarilla punteada de rally ni grietas/tierra).
  - Las banquinas (`shMesh`) pasaron de grava/tierra de rally a **césped verde de autódromo** (`textures.grass`, que en lluvia se oscurece a verde húmedo en lugar de barro marrón).
  - Nuevo `GROUND_PATCHES.circuit` en tonos verdes cuidados y tintes de `COUNTRIES.circuit` actualizados.
  - Desactivados `RallyPhotographers`, `SceneryHD.buildBrakingBoards` y `SceneryHD.populateStageHD` en circuitos (cero rocas, arbustos ni carteles de rally pegados a la pista).
- **Infraestructura de autódromo profesional (`js/stages/stage_builder.js`, `js/gfx/circuit_details_hd.js`):**
  - **Guardarraíl Armco continuo** (corregido el bug `i % 2 === 0` que dejaba huecos) con textura metálica acanalada (`createCircuitArmcoTex`).
  - **Edificio de boxes F1 de 2 pisos** (`createCircuitPitBuildingTex`): garajes en planta baja, franja roja, Paddock Club/Race Control acristalado arriba, techo en voladizo, línea blanca de pit lane y valla de seguridad sobre el muro de boxes.
  - **Carteles publicitarios** (`CHRONO RACING`, `NORDGRIP`, `BRENNO BRAKES`, `VELOX OIL`, `AEROFLOW`, `KRONWHEEL`) a lo largo de las barreras, **18 torres de iluminación** en la recta principal, pianos más anchos (`1.35 m`, umbral `0.055`) y **bosque perimetral** para los 5 circuitos.

## v5.64 — Spa-Francorchamps Fotorrealista (Detalles de Fotos Reales)
- **Escapatorias rayadas y valla FIA (`js/stages/stage_builder.js`):**
  - Nueva textura **`createSpaRunoffStripesTex()`** con las franjas paralelas icónicas de Spa (rojo, blanco, negro, amarillo y asfalto gris).
  - Nueva textura **`createCatchFenceTex()`** con malla metálica verde/oscura FIA elevada sobre el guardarraíl Armco (`hasCatchFence: true`).
- **Detalles icónicos de Spa-Francorchamps (`js/gfx/circuit_details_hd.js`, `03_PAISES_Y_TRAMOS/12_circuitos/circuito_5_spa.js`):**
  - **Muros de neumáticos rojo y amarillo** (`tireColors`) con **cinta transportadora blanca** (*conveyor belt*) orientada hacia la pista.
  - **Carril de salida de boxes (`pitExitRoad`)** paralelo a la subida de Eau Rouge / Raidillon por el lado derecho.
  - **Rueda de la fortuna (*Ferris Wheel*)** icónica en el valle de Eau Rouge / Fan Zone.
  - **Chalet belga histórico de L'Eau Rouge** (fachada blanca y techo oscuro a dos aguas) en el interior de la bajada.
  - **Trampas de grava (*gravelTraps*)** en *La Source*, *Les Combes*, *Bruxelles*, *Pouhon* y *Stavelot* (reforma Spa 2022+).
  - **Público multicolor instanciado** (`InstancedMesh`) en todas las tribunas, franja verde/dorada en la base de las gradas cubiertas y nueva tribuna abierta `RAIDILLON TERRACE` escalonada en la ladera antes de `GOLD 3 · RAIDILLON`.
  - **Paneles LED verdes de comisarios**, **mástiles de cámaras CCTV** y **bosque denso de las Ardenas en 2 bandas** (cercana y media).

## v5.65 — Más Detalles, Ambientación y Personas en Circuitos y Tramos
- **Circuitos cerrados (`js/gfx/circuit_details_hd.js`):**
  - **Personas (`InstancedMesh`):** comisarios con chaleco naranja/amarillo flúor (2 por puesto), fotógrafos acreditados con chaleco verde y teleobjetivo en curvas, mecánicos/ingenieros de equipo en el Pit Lane (overoles multicolor) y grupos de público de pie (*general admission*) en las zonas de césped detrás de las vallas FIA.
  - **Pantallas gigantes de TV (`getGiantTvTex`):** 5 pantallas LED elevadas frente a las tribunas principales con gráfica de transmisión en vivo y ticker de posiciones.
  - **Torres de cámara TV:** 5 mástiles de transmisión con plataforma y cámara en puntos clave.
  - **Vehículos de servicio y rescate:** ambulancias/*medical cars* blancos con cruz roja y baliza azul + camiones grúa/rescate amarillos estacionados detrás de las barreras.
  - **Paddock y recta:** carpas de *hospitality* de colores detrás de boxes y fila de 13 astas con banderas.
- **Tramos de rally (`js/gfx/stage_props_hd.js`):**
  - **Comisarios de ruta:** puestos de seguridad con comisarios en chaleco naranja cada ~480 m.
  - **Fardos de paja:** rollos de paja cilíndricos en el exterior de curvas cerradas.
  - **Vehículos estacionados:** furgoneta de asistencia/médica cerca de la largada y autos de espectadores estacionados en claros seguros fuera de la pista.

## v5.66 — Texturas HD, Arena/Grava Real y Corrección de Bugs Visuales en Circuitos
- **Corrección de bugs reportados en capturas (`js/stages/stage_builder.js`, `js/gfx/circuit_details_hd.js`):**
  - **Barreras Armco y valla FIA suaves (0 saltos/cortes):** precalculado `barrierOff` suavizado con media móvil circular respetando curvas y trampas de grava (`stageDef._circuitBarrierOff`), eliminando el salto brusco de 3.2 m a 11.2 m que cortaba la entrada de las escapatorias.
  - **Carteles de curva (`LA SOURCE`, etc.):** movidos siempre **detrás de la barrera exterior** (`barrierOff + 3.2 m`, altura `3.4 m`) para que nunca queden en medio de la grava transitable.
  - **Carteles publicitarios (`BRENNO BRAKES`, etc.):** pegados al ras de la barrera suavizada y omitidos en zonas de transición brusca para que no floten en el pasto.
  - **Pantallas gigantes de TV:** reubicadas automáticamente en el lado **opuesto** a las tribunas cercanas para no tapar la vista de `RAIDILLON TERRACE` ni `GOLD 3`.
  - **Textos de tribunas nítidos (`getRepeatingBannerTex`):** las franjas frontales y carteles (`GOLD 3 · RAIDILLON`, `LA SOURCE`, `RAIDILLON TERRACE`) ahora se repiten con proporción correcta en lugar de estirarse a lo ancho de toda la grada.
  - **Vehículos de rescate detallados:** ambulancias y camiones grúa reconstruidos con 4 ruedas, parabrisas, capó, cabina, franja roja, balizas y pluma trasera (adiós bloque amarillo liso).
- **Texturas HD y ambiente (`js/stages/stage_builder.js`, `js/gfx/circuit_details_hd.js`):**
  - **Asfalto FIA gris carbón** (`#3a3e47`) con agregado mineral multi-escala (deja de verse negro plano).
  - **Arena / grava rastrillada (`createCircuitGravelTexture`):** textura `512x512` con surcos paralelos FIA y grano ocre/dorado aplicada a todas las `gravelTraps` (con UVs) y escapatorias de grava.
  - **Césped de autódromo cortado (`createCircuitGrassTexture`):** franjas sutiles y variación orgánica verde/oliva en banquinas.
  - **Valla metálica FIA fina (`256x256`):** malla semi-transparente con postes delgados (sin barras gruesas oscuras).
  - **Bosque de las Ardenas en 3 bandas y 3 capas** por árbol (pino oscuro, abeto medio y verde oliva) para una silueta más densa y realista.

## v5.67 — Boxes F1 Funcionales (3.0 segundos) y Mecánicos Esculpidos
- **Nuevo módulo `js/gfx/pitstop_hd.js` (registrado en `js/core/loader.js`):**
  - **Mecánicos esculpidos y articulados:** construidos con la misma técnica `LatheGeometry` del piloto/copiloto (torso atlético en V, casco aerodinámico con visera iridio curva, auriculares radio, hombreras y brazos en 2 segmentos), pero con **diseño propio de cuerpo completo** (piernas, rodilleras, botas, cinturón táctico, visera dorada/ámbar y overol ignífugo bicolor diferenciado por rol).
  - **11 integrantes animados + mecánicos en garajes vecinos:**
    - **4 pistoleros (*gunners*):** agachados en rodilla junto a cada rueda (traje rojo/blanco) con pistola neumática vibrante y LED de estado (ámbar → verde).
    - **4 portadores de neumáticos (*carriers*):** traje carbón/amarillo sosteniendo ruedas slick nuevas con franja roja que deslizan hacia el buje durante el cambio.
    - **2 operarios de gato (*jackmen*):** delantero y trasero (traje blanco/rojo) con gato rápido F1 que levanta el auto (`+0.14 m`) y lo suelta al terminar.
    - **1 jefe de salida (*lollipop*):** con cartel luminoso `STOP` (rojo) → `GO!` (verde).
  - **Parada de 3.0 segundos:** al ingresar al cajón pintado (`BOX // PIT STOP 3s`) a menos de `68 km/h`, el auto se detiene, se levanta, suenan dos ráfagas de pistola neumática (Web Audio API), se cambian las 4 ruedas, se reparan daños (`DamageSystem.repairAll`), se limpia la suciedad y aparece un cronómetro estilo F1 en pantalla con la fase actual.
- **Acceso libre al pit lane (`js/stages/stage_builder.js`, `js/gfx/circuit_details_hd.js`, `js/core/engine.js`):**
  - Abertura en el guardarraíl Armco y colisiones en la recta principal (`±78 m` desde meta) con embocaduras asfaltadas de entrada y salida, más colisiones dedicadas para el muro de boxes y el frente de garajes.
  - Eliminados los antiguos mecánicos en bloque de `circuit_details_hd.js` para evitar superposición.

## v5.68 — Parte 1: Correcciones Funcionales de Circuitos, Boxes y Física
- **Límite de muro (`wallLimit`) y superficie física (`js/stages/stage_builder.js`):**
  - En `track.query()` se agregó detección del *pit lane* (`stageDef._pitZone` → `surface = "tarmac"`, `out.inPitLane = true`) para que entrar a boxes no frene ni ensucie el auto como si fuera pasto.
  - Se agregó detección física de las trampas de grava (`gravelTraps` → `surface = "gravel"`, menor agarre y mayor resistencia a la rodadura) y se corrigió la detección de escapatorias rayadas/asfaltadas (`spa_stripes`, `asphalt`).
  - `effWall` ahora acompaña el perfil suavizado `_circuitBarrierOff` y se abre a lo largo del *pit lane* (`outerDist + 1.5 m`) para eliminar el muro invisible que cortaba la entrada a boxes.
- **Orden y alineación del Pit Stop F1 (`js/core/engine.js`, `js/gfx/pitstop_hd.js`):**
  - `engine.js` ahora bloquea freno y dirección **antes** de `physics.step()` cuando `PitStopHD.isActive()` está activo (sin 1 frame de retraso).
  - Durante la parada, `physics.heading` y `physics.quat` se alinean suavemente a `state.holdYaw` para que el auto quede derecho en el cajón y las ruedas se detengan (`omega = 0`).
  - Al terminar e iniciar cada parada se restauran `wheelMesh.visible = true`, posiciones base, brazos, gatos y LEDs de los mecánicos (habilitando múltiples paradas en boxes sin bugs).
- **Compatibilidad (`js/vehicles/car_builder.js`):** añadido método `cleanDirt()` no-op para el constructor de respaldo.

## v5.69 — Parte 2: Texturas PBR y Materiales en Circuitos y Boxes
- **Asfalto FIA con relieve PBR (`js/stages/stage_builder.js`):**
  - Reactivado `normalMap` (`normalScale: 0.32`) en circuitos cerrados para eliminar el aspecto plano del asfalto.
  - Corregido `applyWeatherSurface()` para que en lluvia/seco no sobrescriba `createCircuitAsphaltTexture()` con la textura de rally ni active `vertexColors` en circuitos.
- **Asfalto secundario con textura (`js/stages/stage_builder.js`, `js/gfx/circuit_details_hd.js`):**
  - Nueva textura `createCircuitPitAsphaltTexture()` (`512x512` con grano mineral) aplicada con UVs al *pit lane*, embocaduras de entrada/salida, paddock y caminos de servicio.
  - El carril de salida de boxes (`pitExitRoad`) ahora tiene textura de asfalto con **líneas blancas continuas** en ambos bordes.
- **Valla de boxes FIA (`pitFence`):** reemplazada la caja gris translúcida por la malla metálica `createCatchFenceTex()` repetida (`28x1`).
- **Lluvia en escapatorias y boxes:** `stageDef._circuitWetMats` registra `pitAsphMat`, `apronMat`, `roMat` (escapatorias asfaltadas/rayadas), `padMat`, `asphMat` y `peMat` para que se oscurezcan y reflejen el cielo al llover.
- **Edificio de boxes con identidad y relieve:** `createCircuitPitBuildingTex()` ampliada a `1024x256` con **12 garajes numerados (`01`–`12`)**, colores de equipo por pares, portones abiertos con luz interior y **pilastras 3D** separando cada box.

## v5.70 — Parte 3: Posición, Geometría y Alineación en Circuitos
- **Edificio de boxes con cimiento y pendiente (`js/stages/stage_builder.js`):**
  - `pitGrp` ahora acompaña la inclinación real de la recta principal (`pitPitch` a partir de `startNd.tan.y`) y suma un cimiento de hormigón de `12 m` de profundidad bajo el *pit lane* y los garajes para que ningún extremo quede flotando.
- **Postes de iluminación fuera del *pit lane* (`js/gfx/circuit_details_hd.js`):**
  - Las torres de luz del lado de boxes se desplazaron a `halfWidth + 19.5 m` (detrás del frente de garajes) en lugar de `12.0 m` (donde antes caían dentro del carril de boxes).
- **Muros de neumáticos, cinta blanca y comisarios alineados (`js/gfx/circuit_details_hd.js`):**
  - `tireWalls`, la cinta transportadora blanca, los `marshalPosts` y los comisarios ahora leen `getBarrierOffAt(u, side)` (la barrera suavizada de `v5.66`) en lugar de distancias fijas, y se omiten dentro de la abertura del *pit lane* (`±80 m` de meta).
- **Carteles publicitarios tangentes (`js/gfx/circuit_details_hd.js`):**
  - Los carteles de patrocinadores ahora se orientan a la tangente real de la barrera entre `u - 0.004` y `u + 0.004` (en lugar de `lookAt` al centro de la pista), evitando bordes despegados en curvas cerradas, y se omiten en la entrada/salida de boxes.
- **Eliminación de *z-fighting* en grava (`js/gfx/circuit_details_hd.js`, `js/stages/stage_builder.js`):**
  - Se elevó ligeramente `gravelTraps` (`+0.055 m` / `+0.02 m`) con `polygonOffsetFactor: -4` frente a `polygonOffsetFactor: -1` en `roMesh` para evitar parpadeos a distancia.

## v5.71 — Parte 4: Animaciones en Circuitos, Pianos Exteriores, Skidmarks y Limitador de Boxes
- **Animaciones en tiempo real (`js/gfx/circuit_details_hd.js`, `js/core/engine.js`, `js/stages/stage_builder.js`):**
  - **Rueda de la fortuna (*Ferris Wheel*):** giro continuo (`fwRotor`) con contra-rotación automática de las 14 cabinas para mantenerlas siempre verticales.
  - **Banderas de la recta principal:** 13 banderas con pivote individual y colores variados ondeando suavemente con el viento.
  - **Balizas de vehículos de rescate:** parpadeo alternado azul en ambulancias/*medical cars* y ámbar en camiones grúa.
  - **Paneles LED de comisarios:** pulso luminoso continuo en los 20 paneles de pista.
  - `CircuitDetailsHD.clear()` llamado al cargar tramos de rally para liberar referencias.
- **Pianos exteriores y marcas de frenada (`js/stages/stage_builder.js`, `js/gfx/circuit_details_hd.js`):**
  - `buildApexCurbs()` ahora genera **pianos exteriores** en curvas fuertes (`curvature >= 0.085`) de circuitos cerrados, omitiendo la abertura de entrada/salida de boxes.
  - **Marcas negras de frenada (*skidmarks*):** doble huella de goma semi-transparente en el asfalto (`125 m` a `12 m` antes de cada zona `brakeMarkers`).
- **Detalles de boxes (`js/gfx/pitstop_hd.js`):**
  - **4 mangueras neumáticas aéreas** (`TubeGeometry`) colgando desde el pórtico hacia los 4 pistoleros.
  - **Limitador de velocidad en *pit lane* (`60 km/h`):** recorte suave de velocidad y aviso `PIT LIMITER · 60 KM/H` en pantalla al circular por boxes.

## v5.72 — Precisión de Spa-Francorchamps, Sectores Reales, Torre Dinámica y CrowdRig en Circuitos
- **Recalibración de Spa-Francorchamps (`03_PAISES_Y_TRAMOS/12_circuitos/circuito_5_spa.js`):**
  - Polilínea escalada a **7.004 km** exactos y `roadProfile` ajustado a un ancho más fiel (`6.0–8.0 m` de semiancho).
  - Recalibrados los `u` de los **11 carteles de curva**, **6 zonas de frenada**, **5 trampas de grava** y **8 tribunas** para coincidir con los vértices reales de la geometría (eliminando los desfasajes de 71–426 m).
- **Sectores reales (`js/stages/stage_builder.js`, `circuito_5_spa.js`, `circuito_2_velocidad.js`):**
  - `buildStage3D` lee `stageDef.split1U` y `stageDef.split2U` en circuitos cerrados (Spa: `0.332` / `0.718`; C2: `0.336` / `0.664`) en lugar de dividir en tercios fijos.
  - Líneas pintadas de sector (`S1` amarillo y `S2` celeste) en el asfalto.
- **Torre de cronometraje dinámica (`js/gfx/circuit_details_hd.js`):**
  - `getTowerScreenTex(codeTitle)` ahora muestra el código real de cada circuito (`SPA`, `C1`, `C2`, `C3`, `C4`) en lugar de `"SPA"` fijo.
- **Público y personal articulado (`js/gfx/circuit_details_hd.js`, `js/core/engine.js`):**
  - Comisarios, fotógrafos y público de pie en circuitos ahora usan **`CrowdRig.createInstancedCrowd`** con animación en tiempo real (`animateCrowd` con seguimiento de cabeza y brazos, `allowFlee: false` detrás de las vallas), manteniendo respaldo automático si `CrowdRig` no está cargado.

## v5.73 — Parte 2: Templo de la Velocidad (Monza a Escala Real 5.793 km)
- **Trazado real de Monza (`03_PAISES_Y_TRAMOS/12_circuitos/circuito_2_velocidad.js`):**
  - Escalado de 3.26 km a **5.793 km** exactos (32 puntos de control, sentido horario real, **14 m de desnivel**, 0 cruces) con recta principal larga, *Prima Variante*, *Curva Grande*, *Variante della Roggia*, *Lesmo 1 y 2*, *Curva del Serraglio*, *Variante Ascari* y *Curva Alboreto / Parabolica*.
  - Calibrados los `u` de **7 tribunas**, **4 puentes**, **5 zonas de frenada**, **8 carteles de curva**, **6 trampas de grava**, **2 caminos de servicio**, `roadProfile` variable (`6.8–8.4 m` de semiancho) y tiempos objetivo para 3 vueltas (`325 / 360 / 405 s`).
  - Código actualizado a `IT // MNZ` (mostrado automáticamente en la torre de cronometraje), pianos verde/blanco y muros de neumáticos rojo/blanco.
- **Nuevos elementos en `js/gfx/circuit_details_hd.js`:**
  - **Bioma de parque (`forestStyle: "park"`):** árboles de copa ancha (dodecaedros en 3 tonos de verde italiano) en lugar de pinos nórdicos.
  - **Óvalo peraltado histórico (`bankedOval`):** curva de hormigón peraltada (~32°) con pilares de soporte y textura de juntas/líneas desgastadas como hito visual junto a la recta principal/Parabolica.

## v5.74 — Parte 3: Boxes Reales (Entrada/Salida Curva, Piloto Automático y Cero Traspaso)
- **Entrada y salida de boxes curvas y señalizadas (`js/stages/stage_builder.js`):**
  - Reemplazadas las embocaduras rectangulares cortadas por **carriles curvos continuos** (`CatmullRomCurve3`, `-118 m` a `-54 m` en entrada y `+54 m` a `+118 m` en salida) con líneas blancas continuas y **flechas amarillas pintadas** en el asfalto.
  - Añadidos **bolardos/conos guía** naranja-blanco, **líneas de límite de velocidad** (roja en entrada, verde en salida), carteles **`PIT IN · 60`** y **`PIT OUT`**, **semáforo verde de salida** y **atenuadores de impacto** amarillo/negro en ambas puntas del muro de boxes.
  - Ampliada la abertura del guardarraíl Armco a `±120 m` y `_pitZone.halfLen` a `122 m` para una transición fluida sin cortes.
- **Piloto automático completo en boxes (`js/gfx/pitstop_hd.js`):**
  - Al ingresar a la rampa de entrada, el auto activa automáticamente la secuencia `entry → stop (3.0 s) → exit` siguiendo la curva exacta a **60 km/h** (desacelerando suavemente al cajón, ejecutando la parada y saliendo de vuelta a la pista antes de devolver el control sin tirones).
  - Ruedas girando (`omega`), dirección visible (`steerVis`) y RPM sincronizadas durante todo el recorrido automático, con aviso en pantalla.
- **Cero traspaso de mecánicos (`js/gfx/pitstop_hd.js`):**
  - Los **2 operarios de gato (*jackmen*)** ahora esperan **a un costado** del carril (`locSide * 1.95 m`) y solo pasan al frente/atrás del auto una vez detenido, retirándose antes de la salida.
  - **Gunners**, **carriers** y **lollipop** ampliaron su posición de espera y calculan la distancia de trabajo dinámicamente según `trackWidth` y `wheelbase` de cada vehículo (`carHW`, `carHL`).

## v5.75 — Colisiones Globales en Circuitos/Tramos y Nivelación de Tribunas en Terreno
- **Colisiones completas en circuitos (`js/gfx/circuit_details_hd.js`, `js/stages/stage_builder.js`):**
  - Añadido helper `addBoxCol()` (4 segmentos orientados vía `CollisionWorld.addSegment`) y colisiones `addCircle` para todos los objetos de circuitos que antes se traspasaban: **tribunas**, **Endurance Pits**, **torre de cronometraje**, **pilares de puentes**, **carteles de frenada y de curva**, **puestos de comisarios**, **muros de neumáticos**, **camiones del paddock**, **carpas de hospitality**, **torres de iluminación**, **rueda de la fortuna**, **chalet belga**, **mástiles LED/CCTV**, **pantallas gigantes de TV**, **torres de cámara TV**, **ambulancias/camiones de rescate**, **astas de banderas**, **árboles de la banda cercana**, **atenuadores de impacto del muro de boxes** y **poste del pórtico aéreo**.
- **Colisiones en ambientación extra de rally (`js/gfx/stage_props_hd.js`):**
  - Añadidas colisiones en `CollisionWorld` para los puestos de comisarios, fardos de paja, furgonetas de asistencia y autos de espectadores estacionados.
- **Nivelación y pendiente de tribunas (`js/gfx/circuit_details_hd.js`):**
  - En lugar de usar únicamente la altura central de la pista (`nd.pos.y`), cada tribuna ahora muestrea la altura real del terreno (`getGroundY`) en **frente izquierdo, centro, frente derecho y fondo**; ajusta su `sy` para no quedar flotando ni enterrada bajo la ladera, aplica inclinación longitudinal (`rotateZ`, limitada a `±0.13 rad`) siguiendo la pendiente, y respeta siempre el margen de la barrera exterior suavizada (`getBarrierOffAt + 2.8 m`).

## v5.76 — Pantalla Completa Móvil e Instalación como App (PWA)
- **App instalable (PWA) (`manifest.webmanifest`, `sw.js`, `icons/`, `index.html`):**
  - Añadido `manifest.webmanifest` con `display: "fullscreen"` (y `display_override` `["fullscreen", "standalone", "minimal-ui"]`), `orientation: "landscape"`, `theme_color: "#0b0d12"` e íconos propios (`icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`) con el logo del cronómetro de Chrono Rally (reemplaza la `"N"` genérica de Netlify).
  - Añadido Service Worker `sw.js` con estrategia *Network-First* para HTML/JS/CSS (siempre carga las últimas actualizaciones de Netlify y funciona offline con caché de respaldo) y *Cache-First* para fuentes, íconos y `vendor/three.min.js`.
  - Etiquetas meta PWA/iOS y bootstrap `window.CMR.PWA` en `index.html` para capturar `beforeinstallprompt` desde el arranque.
- **Configuración móvil (`js/ui/menus.js`):**
  - Pestaña **`MÓVIL Y APP`** con botón **`ACTIVAR / SALIR DE PANTALLA COMPLETA`** (Fullscreen API + bloqueo opcional a horizontal `screen.orientation.lock("landscape")`) y botón **`INSTALAR APP`** (muestra `APP INSTALADA` cuando se abre como PWA o la guía rápida en iOS/Chrome).

## v5.77 — Hotfix Arranque (partsLoaded undefined) y Ocultamiento de Badge Netlify
- **Bug de arranque infinito en `Cargando: Bus de Eventos...` (`js/core/loader.js`):**
  - En `v5.76`, el script PWA de `index.html` creaba `window.CMR = {}` antes de cargar `loader.js`. Al existir `window.CMR`, el `|| { partsLoaded: ... }` de `loader.js` se omitía y `window.CMR.partsLoaded[item.part] = true` lanzaba `TypeError` dentro de `onload`, dejando la promesa colgada para siempre.
  - Se inicializan individualmente `version`, `partsLoaded` y `modules` sobre `window.CMR` si faltan, preservando `window.CMR.PWA`.
- **Botón flotante "Powered by Netlify" (`index.html`):**
  - Añadidas reglas CSS y limpieza JS post-carga para ocultar el badge flotante que inyecta Netlify en el borde inferior derecho.
- **Service Worker (`sw.js`):** versión de caché actualizada a `chrono-rally-pwa-v577`.

## v5.78 — Fluidez en Tercera Persona (Móvil) y Pulido de Entradas/Salidas de Boxes
- **Optimización de cámara en tercera persona (`js/core/camera.js`, `js/core/engine.js`):**
  - Eliminadas las asignaciones de `new THREE.Vector3()` por frame dentro del modo `chase` (evita pausas de *garbage collector* en celular).
  - Reducidas las llamadas redundantes a `trackQuery()` en `chase` (ahora se consulta cada 2 frames fuera de túneles y se omite el doble chequeo de `curQ` si no hay túnel cerca), más `cDt` limitado a `0.05 s` para evitar tirones de interpolación.
  - En móvil con cámara `chase`, la cadencia de actualización de `shadowMap` pasa a cada 4 frames (`shMod = 4`) para acercar los FPS a los de primera persona.
- **Entradas y salidas de boxes pulidas (`js/stages/stage_builder.js`, `js/gfx/pitstop_hd.js`):**
  - Las rampas ahora se extienden de `-138 m` a `+138 m` con una curva más suave y afinamiento progresivo al unirse al **borde exacto** de la pista (`-locPitSide * 8.6`, sin invadir ni tapar el carril de carrera).
  - Reemplazada la flecha amarilla gigante por un doble chevron estilizado y proporcional; ajustado `polygonOffsetFactor: 1` para respetar la línea blanca principal.
  - Curva y zona de activación del piloto automático en `PitStopHD` sincronizadas con la nueva longitud (`±138 m`) y abertura Armco ampliada a `±140 m`.

## v5.79 — Rampas de Boxes Adaptadas al Terreno, Ambientación Nocturna y Corrección de Postes/Personas
- **Entradas y salidas de boxes (`js/stages/stage_builder.js`):**
  - `pitAsph` y `pitLine` ajustados a `110 m` (`-55` a `+55 m`) para empalmar al milímetro con las rampas curvas (`±54` a `±138 m`) sin el rectángulo sobrante debajo.
  - `buildPitRamp` ahora nace con el mismo semiancho que el *pit lane* (`3.8 m`) y se afina suavemente a `2.8 m` en la pista, muestreando la altura real del terreno (`getGroundY`) en cada vértice para no flotar ni hundirse.
  - Corregido `polygonOffsetFactor: -1` en `rampMat` (antes `+1` hacía que el pasto la tapara), conos guía ubicados en la isleta y apoyados al suelo, y postes de `PIT IN · 60` / `PIT OUT` enterrados.
- **Cero postes flotando (`js/gfx/circuit_details_hd.js`):**
  - Corregidos los **mástiles LED/CCTV** (antes la base quedaba `+2.0 m` en el aire) y reubicados detrás de la barrera suavizada con base enterrada (`-0.7 m`).
  - **Torres de iluminación**, **astas de banderas** y **carteles de frenada** ahora se apoyan en `Math.min(pos.y, getGroundY)` con bases enterradas.
- **Cero gente adentro del circuito (`js/gfx/circuit_details_hd.js`):**
  - Nuevo helper `isInPitExclusion(±146 m)` aplicado a carteles, puestos de comisarios, neumáticos, fotógrafos y público (antes solo cubría `±80 m`).
  - **Fotógrafos** y **público de pie** ahora usan `getBarrierOffAt()` (en lugar de offsets fijos que los metían dentro de escapatorias/grava), chequean `isClearOfRoad` y se apoyan en `safeGroundY`.
- **Ambientación nocturna en circuitos (`js/gfx/circuit_details_hd.js`):**
  - **Iluminación:** halos luminosos aditivos en las 18 torres de la recta principal + 10 reflectores perimetrales extra, 3 `PointLight` reales sobre recta/boxes, ventanas VIP encendidas y cabinas de la rueda de la fortuna iluminadas de noche.
  - **Fuegos artificiales:** 3 explosiones simultáneas de partículas de colores sobre el circuito durante la noche.
  - **Flashes de cámaras:** destellos aleatorios desde las gradas de todas las tribunas (más intensos de noche y atardecer).

## v5.80 — Pulido de Circuitos: Entrada Larga a Boxes, Barrera Exterior Continua y Cero Calles Cortadas
- **Entrada larga y salida de boxes adaptadas a la spline (`js/stages/stage_builder.js`, `js/gfx/pitstop_hd.js`):**
  - Las rampas de boxes ya no son líneas rígidas: muestrean la **spline real del circuito** (`sampleCircuitNodeAtDist`) y el ancho real de `roadProfile` para no separarse ni pisar la pista en curvas previas.
  - **Entrada larga** (`-168 m` a `-54 m`) con 5 puntos y transición *smoothstep* suave; **salida** (`+54 m` a `+152 m`) con afinamiento progresivo (`3.8 m → 2.5 m`).
  - **Barrera Armco exterior continua + valla FIA + colisión** a lo largo de ambas rampas, cerrando por completo el hueco entre el guardarraíl de la pista y el edificio de garajes (0 cortes abruptos).
  - **Isleta triangular pintada** (chevrón diagonal blanco) entre la pista y las puntas del muro de boxes, más **carteles anticipados** `BOXES 100m` y `PIT IN →` antes del desvío.
  - `PitStopHD` ahora sigue exactamente la curva en coordenadas de mundo (`worldPathPts`) y calcula dinámicamente `stopDist` para centrar la parada de 3.0 s.
- **Cero calles y escapatorias cortadas (`js/stages/stage_builder.js`, `js/gfx/circuit_details_hd.js`, `circuito_5_spa.js`):**
  - Las **escapatorias (`roMesh`)** ahora se afinan progresivamente desde `off > 3.92 m` en lugar de cortar en seco a `4.6 m` de ancho.
  - Los **caminos de servicio (`serviceRoads`)** sumaron **UVs** (para mostrar el asfalto texturizado) y extremos afinados/fundidos con el terreno en ambos lados.
  - **`Endurance Pits`** (Spa) recibió UVs repetidos y rampas de entrada/salida afinadas, y **`pitExitRoad`** ahora nace conectado en `u = 0.105` con afinamiento suave al reincorporarse en Raidillon y `polygonOffsetFactor: -2`.

## v5.81 — Hotfix Visual de Boxes (Piso, Barrera Exterior, Rampa y Calle Flotante en Spa)
- **Piso de boxes enterrando a los mecánicos (`js/stages/stage_builder.js`):**
  - Al aumentar la altura de `pitFound` de `12 m` a `14 m` en `v5.79`, su centro quedó en `-6.0 m`, dejando la cara superior en `+1.0 m` (tapando el asfalto, la pintura del cajón y hundiendo a los mecánicos y ruedas hasta el pecho). Corregido a `position.y = -7.05` (tope en `-0.05 m`).
- **Barrera Armco exterior de las rampas de boxes (`js/stages/stage_builder.js`):**
  - Corregido el signo `outSideSign = (locPitSide > 0) ? -1 : 1` (antes estaba invertido y colocaba la barrera del lado interno hacia la pista en lugar de cerrar el borde exterior junto a los árboles).
- **Empalme de rampa con la pista (`js/stages/stage_builder.js`):**
  - La rampa ahora converge hasta `ndHW - 0.2` con afinamiento `3.8 m → 0.68 m` y leve caída de `-0.05 m` en la punta para fundirse sin corte recto sobre el pasto.
- **Calle flotante atravesando la torre `SPA` (`js/gfx/circuit_details_hd.js`):**
  - `pitExitRoad` usaba `Math.max(pP.y, getGroundY)`, lo que la dejaba suspendida en el aire sobre el valle de Eau Rouge. Ahora ambos bordes de cada segmento (`56` segmentos) siguen directamente `safeGroundY + 0.06` con extremos afinados.
- **HUD de Pit Stop (`js/gfx/pitstop_hd.js`):** subido levemente (`top: 54px`) para no tapar el pórtico aéreo de boxes.

## v5.82 — Reproductor de Música del Menú (MP3 Offline)
- **Nuevos tracks en `audio/music/`:**
  - `back_to_house.mp3` (*SLXMY, DXCD77 — Back To House*).
  - `458_italia.mp3` (*458 ITALIA*).
- **Nuevo módulo `js/audio/music_player.js` (registrado en `js/core/loader.js`):**
  - Reproducción 100% offline con **fade-in** suave al abrir la pantalla de título o el menú principal y **fade-out** automático al entrar a pista.
  - Desbloqueo automático tras el primer toque/clic (compatible con políticas de autoplay de Chrome/Android/iOS), avance automático de pista y pausa al minimizar la pestaña/app.
  - Volumen y estado guardados en `localStorage` (`cmr_music_prefs_v1`).
- **Controles en `Configuración → SONIDO` (`js/ui/menus.js`):**
  - Control deslizante **`VOLUMEN DE LA MÚSICA (MENÚ)`**, nombre de la pista actual y botones **`SIGUIENTE`** y **`ACTIVA / SILENCIADA`**.
- **Service Worker (`sw.js`):** caché actualizada a `chrono-rally-pwa-v582` con soporte *Cache-First* para archivos `.mp3`, `.ogg` y `.wav`.

## v5.98 — Retorno a Base Low Poly (v5.82) + Pulido de Cámara, Sombras, Horizonte, Noche y Auto-Retorno
- **Base estética limpia (`v5.82`):** se conserva intacta la dirección artística *low poly* original (sin shaders triplanares ni texturas fotorrealistas en el terreno/rocas) junto con la PWA, los circuitos cerrados, boxes F1 y el reproductor de música MP3 del menú.
- **Sin muro invisible en rally + auto-retorno a los 10 m (`js/stages/stage_builder.js`, `js/core/engine.js`):**
  - En tramos de rally (fuera de túneles, puentes y rotondas) se amplió el límite lateral duro (`locHW + 22.0`) y se agregó `inRoundabout` al resultado de `track.query()`.
  - Si el auto se aleja **más de 10 m** del borde de la pista, vuelve automáticamente al tramo en el nodo más cercano (con *cooldown* de `1.6 s` y aviso *"FUERA DE PISTA — VOLVIENDO AL TRAMO"*).
- **Cielo nocturno limpio (`js/gfx/tv_helicopter.js`, `js/gfx/sky_dome.js`):**
  - El haz del foco reflector del helicóptero ahora usa un `ShaderMaterial` con suavizado Fresnel en los bordes (`pow(abs(dot(N, V)), 2.6)`) en lugar de un cilindro `MeshBasicMaterial`, eliminando las líneas diagonales duras que cruzaban el cielo de noche.
  - Se ocultaron las nubes 3D poligonales oscuras durante la noche (`cloudsInst.visible = (id !== "night")`) para evitar los bloques/manchas geométricas sobre las estrellas.
- **Hotfix de cámara (`js/gfx/cockpits_hd.js`, `js/core/engine.js`):** `renderRearMirror()` protegido con `try / catch / finally` (con *fallback* a `fallbackMirrorTex`), `renderer.setRenderTarget(null)` antes del render principal y actualización de cámara al presionar `C` en pausa.
- **Sombras rasantes (~27° lateral) (`js/core/engine.js`, `js/gfx/visual_fx.js`, `js/gfx/quality_profiles.js`, `js/stages/weather.js`):** sol a `(+98, +56, +52)`, `shadow.camera.far = 260`, `bias = -0.0004`, `normalBias = 0.04` y `shadowRange` ampliado en PC (`36 m` en ALTO, `44 m` en ULTRA).
- **Horizonte cálido sincronizado (`js/stages/place_light.js`, `js/gfx/sky_dome.js`, `js/gfx/horizon_world.js`, `js/stages/weather.js`):** `sunDir` sincronizado a `[0.78, 0.45, 0.42]`, calima cálida en biomas áridos y sincronización exacta del `fogColor` / `fogDensity` entre `weather.js` y `HorizonWorld`.
- **Caché PWA (`sw.js`):** versión actualizada a `chrono-rally-pwa-v598`.

## v5.99 — Cielo Nocturno Mejorado y Sombras Dinámicas Alineadas al Sol/Luna
- **Cielo nocturno profundo y estrellado (`js/gfx/sky_dome.js`, `js/stages/weather.js`):**
  - Gradiente nocturno más profundo (`#010309 → #040a18 → #091529`) y nubes 2D reducidas a velos muy tenues (`cloudCount: 10`, opacidad `0.14`) para evitar que el cielo se vea gris-azulado lavado.
  - Vía Láctea reforzada (56 nodos con núcleo índigo/azul y wrap 360° sin costuras) + sutil *airglow* azulado sobre el horizonte.
  - Campo estelar 3D ampliado de **`1.650` a `2.600` estrellas**, con mayor brillo y visibilidad más cerca del horizonte.
  - Disco lunar más grande (`14,5 px`) con halo en capas y cráteres suaves.
  - Iluminación nocturna recalibrada en `weather.js` (`hemiIntensity: 0.26`, `sunIntensity: 0.36`, `fogColor: 0x071020`, `fogDensity: 0.0046`) para que los árboles no queden sobreiluminados y resalten los faros del auto y la luz de la luna.
- **Sombras dinámicas según la posición real del sol/luna (`js/gfx/sky_dome.js`, `js/core/engine.js`, `js/gfx/scenery_hd.js`):**
  - Corregido el mapeo UV de `SphereGeometry` en `sky_dome.js` (`atan2(z, -x)`) y fijada `skyMesh.rotation.y = 0` para que el disco del sol y la luna coincidan exactamente con la dirección 3D de la luz (las nubes 3D siguen desplazándose con el viento).
  - En `engine.js`, `sunLight` ahora consulta `SkyDome.getSunDirection()` en cada frame (adaptándose automáticamente a cada país y clima: día, atardecer, nublado, nieve y noche), con elevación mínima segura (`y >= 0.28`) para evitar sombras infinitas.
  - Activadas las sombras proyectadas (`castShadow`) en los árboles de `scenery_hd.js` en PC (en móvil se mantienen desactivadas para cuidar los FPS).
- **Caché PWA (`sw.js`):** versión actualizada a `chrono-rally-pwa-v599`.

## v5.100 — Cielo Nocturno sin Banding y Sombras Dinámicas en Movimiento (Faros + Helicóptero)
- **Cielo nocturno profundo y sin franjas (`js/gfx/sky_dome.js`):**
  - Activado `dithering: true` en el `MeshBasicMaterial` del domo celeste para eliminar el *banding* horizontal de 8 bits en el degradado nocturno.
  - Gradiente nocturno oscurecido (`#000104 → #02050d → #050d1c`), `cloudCount: 0` de noche, `hGlow` cambiando de `rgba(0,0,0,0)` al horizonte (sin halo blanquecino) y opacidad de la Vía Láctea/`airglow` reducida (`0.042` / `0.12`) para evitar que las 56 capas superpuestas en modo `screen` lavaran el cielo a gris-azulado.
- **Sombras en movimiento de los faros del auto (`js/gfx/cars_hd.js`):**
  - `mainSpot` (`SpotLight`) ahora proyecta sombras dinámicas (`1024×1024`, `near: 0.8`, `far: 110`, `bias: -0.0005`, `normalBias: 0.04`) en PC cuando las luces están encendidas (`lightPodOn`), y las desactiva automáticamente de día para no gastar GPU.
- **Sombras en movimiento del helicóptero (`js/gfx/tv_helicopter.js`):**
  - Activado `castShadow` en `nose`, `tailBoom`, `tailFin` y `mainRotor` (además de `cabinMain`) en PC para proyectar la silueta completa del helicóptero.
  - El foco reflector (`searchGroundLight`) pasó de un `PointLight` sin sombras a un **`SpotLight` proyectado desde el propio helicóptero** con sombras dinámicas (`1024×1024`, `far: 85`) apuntando a la pista en noche/lluvia/nieve/nublado (desactivado automáticamente de día; en celular se mantiene solo el haz volumétrico para preservar FPS).
- **Caché PWA (`sw.js`):** versión actualizada a `chrono-rally-pwa-v5100`.

## v5.101 — Circuitos FIA, Grilla Reticulada, Multitud Masiva y Sombras Suaves
- **Asfalto FIA mate (`js/stages/stage_builder.js`):** en circuitos se subió `roughness` a `0.92`, `metalness: 0.01` y se omitió el `normalMap` ondulado de rally para eliminar el brillo plástico bajo los faros de noche.
- **Largada, pórtico reticulado y pit wall (`js/stages/stage_builder.js`):**
  - Línea blanca oficial de largada desplazada `1.8 m` delante de la bandera a cuadros y **10 cajones FIA** con marco abierto blanco (`_fiaGridSlotTex`).
  - Pórtico metálico reticulado con diagonales, sombras proyectadas en PC, **semáforo FIA de 5 pares verticales con viseras** (compatible con `race:countdownStep`) y reloj LED lateral (`FIA LIVE`).
  - Cabinas de ingenieros (*pit perches*) con monitores y techo sobre el *pit wall*, más `castShadow` en el muro de boxes.
- **Tribunas al ~91% y seguridad en circuitos (`js/gfx/circuit_details_hd.js`):**
  - Multitud en gradas rehecha con 2 `InstancedMesh` (torso + cabeza con `instanceColor`), `crowdStepX = 0.62 m` en PC (`1.15 m` en móvil) y ~16% de espectadores de pie.
  - Público en césped alejado detrás de la valla (`+ 3.8 m`).
  - Halos de torres de iluminación reducidos (`7.5` / `8.5`) y `castShadow = !isMob` en techos de tribunas, edificios de boxes de resistencia, torre de cronometraje, puentes, postes de luz y pinos.
- **Sombras suaves, contacto del auto y cielo nocturno (`js/core/engine.js`, `js/gfx/cars_hd.js`, `js/gfx/sky_dome.js`):**
  - `renderer.shadowMap.type = THREE.PCFSoftShadowMap`.
  - Sombra de contacto (*contact shadow* / AO) bajo el chasis del auto y reflejo rojo de freno reforzado (`distance: 9.5`, `intensity: 2.6`).
  - Halo lunar nocturno reducido (`135 → 64`) y disco lunar más nítido (`14.5 → 10.0`).
- **Caché PWA (`sw.js`):** versión actualizada a `chrono-rally-pwa-v5101`.

## v5.102 — Correcciones de Spa, Boxes, Bosque Perimetral y Luces Nocturnas
- **Limitador de boxes solo en el *pit lane* (`js/stages/stage_builder.js`):** en `track.query()`, `inPitLane` ahora exige estar detrás del muro de boxes en el núcleo (`locHW + 6.2 m`) o dentro de la rampa (`locHW + 2.8 m`), evitando que el cartel `PIT LIMITER · 60 KM/H` se active circulando por la pista principal.
- **Piloto automático y mecánicos de boxes (`js/gfx/pitstop_hd.js`):**
  - Se evita que la caja salte a reversa (`R`) al frenar o detenerse en boxes (`physics.gear = 1`).
  - Se agregaron sombras de contacto (AO) circulares bajo cada mecánico y `castShadow` en PC, y se separaron ligeramente las posiciones activas de *gunners* (`1.88 m`) y *carriers* (`2.26 m`) para que las ruedas no se claven en la carrocería.
- **Bosque perimetral sin pinos en tribunas (`js/gfx/circuit_details_hd.js`):** `build()` ahora registra internamente todas las llamadas a `reserveClear` (`localClearZones`) y excluye el bosque de esas zonas (más un margen de `4.5 m`) y del área de boxes (`isInPitExclusion`).
- **Endurance Pits, carteles de frenada y partículas (`js/gfx/circuit_details_hd.js`):**
  - Iluminación nocturna y ligero `emissive` (`0x262e3d`) en el edificio de boxes de resistencia para que no se vea como una caja negra.
  - Carteles de frenada (`150 / 100 / 50 m`) agrandados (`1.55 m`) y alineados junto a la barrera exterior.
  - Reducido el tamaño de las partículas de fuegos artificiales (`3.4 → 1.45`) y flashes (`1.8 → 1.05`) para eliminar los orbes borrosos gigantes.
- **Haces de faros y helicóptero (`js/gfx/cars_hd.js`, `js/gfx/tv_helicopter.js`):**
  - Conos volumétricos de faros más cortos, menos inclinados y con opacidad reducida (`* 0.42`) para no dibujar rayas blancas sobre el césped.
  - Altura mínima del helicóptero elevada (`12–14 m → 18–22 m`) para que no vuele pegado a la cámara al entrar a boxes.
- **Caché PWA (`sw.js`):** versión actualizada a `chrono-rally-pwa-v5102`.

## v5.103 — Faros Reparados, Vuelta al Mundo y Chalet Detallados, Más Público y Fotógrafos
- **Faros del auto funcionando (`js/gfx/cars_hd.js`):**
  - El `SpotLight` principal (`mainSpot`) se estaba auto-bloqueando con la propia carrocería/paragolpes al tener `castShadow = true` en `fz + 0.32`. Se adelantó a `fz + 0.95` con `shadow.camera.near = 1.3`, y se potenció su alcance e intensidad (`intensity: 7.2 * lampScale`, `distance: 175`, `angle: Math.PI / 3.1`, `penumbra: 0.56`) junto a `lowBeamGlow` (`3.4 * avgHl`, `distance: 22`).
  - Los haces volumétricos de la parrilla rally (`beamPodL/R`) se acortaron (`14 m`) y elevaron (`rotation.x = 0.015`) para no dibujar rayas blancas sobre el césped.
- **Vuelta al Mundo (Ferris Wheel) detallada (`js/gfx/circuit_details_hd.js`):**
  - Góndolas coloridas con textura de ventanas iluminadas y techo, aro interior, eje central iluminado (`0x38bdf8`), **48 luces LED** decorativas en los bordes, plataforma de embarque, boletería con ventana iluminada, `PointLight` cálido en la base y **30 espectadores** reunidos alrededor (12 en móvil).
- **Chalet belga de Eau Rouge (`js/gfx/circuit_details_hd.js`):** textura procedural `512×256` con entramado de madera oscura, zócalo de piedra, puerta y ventanas iluminadas cálidas, terraza de madera y luz de porche nocturna.
- **Carril de salida de boxes (`js/gfx/circuit_details_hd.js`):** los extremos de `pitExitRoad` ahora se anclan a `-0.35 m` dentro del borde de la pista para hacer tope con el asfalto sin dejar franja de pasto.
- **Más público, fotógrafos con flash e iluminación nocturna (`js/gfx/circuit_details_hd.js`, `js/stages/stage_builder.js`):**
  - Fotógrafos acreditados repartidos a lo largo de todo el circuito (cada 8 nodos en PC) con sus posiciones conectadas a `flashPool` (flashes activos subidos a `32` en PC).
  - Densidad de público en césped duplicada (`gaStep: 4`, `8` personas por grupo en PC).
  - 4 `PointLight` perimetrales extra en el circuito y luz cálida interior en cada tribuna cubierta en PC.
  - Textura de césped de circuito oscurecida (`#2f5225`) con manchas orgánicas para evitar el tono verde chillón de noche.
- **Caché PWA (`sw.js`):** versión actualizada a `chrono-rally-pwa-v5103`.

## v5.104 — Helicóptero Realista (Sin Reflector), Largada en Parrilla, Boxes, Torre de Control y Fuegos Artificiales
- **Helicóptero sin foco reflector (`js/gfx/tv_helicopter.js`):** eliminado el `SpotLight` y el haz volumétrico (`searchBeamGroup.visible = false`), dejando intactas las luces de navegación (verde/roja), la estroboscópica y la sombra propia del helicóptero bajo el sol.
- **Largada en la última parrilla (`js/stages/stage_builder.js`):** en circuitos cerrados, `getStartSpawn()` ahora ubica el auto en el **último cajón de la grilla (P10)** detrás de la línea de meta en lugar de sobre la bandera a cuadros.
- **Boxes y pit wall mejorados (`js/stages/stage_builder.js`):**
  - `createCircuitPitBuildingTex()` renovado con interiores cálidos iluminados, carros de herramientas, estantes y neumáticos en los garajes abiertos, más ventanales iluminados cálidos en la planta alta (Paddock Club / Race Control).
  - Pilas de neumáticos negras agregadas junto al *pit wall* y leve `emissive` cálido en el edificio de boxes.
- **Torre de control panorámica (`js/gfx/circuit_details_hd.js`):** rediseñada con base de hormigón, cuerpo metálico, cabina acristalada octagonal con interior cálido iluminado, panel LED `00:00.00 RACE CTRL` en la cornisa y 3 antenas en el techo.
- **Chalet belga corregido (`js/gfx/circuit_details_hd.js`):** paleta más oscura y realista (madera oscura, estuco cálido y ventanas ámbar con brillo controlado) para que no se vea quemado/blanco de noche, con base mejor hundida.
- **Fuegos artificiales con estelas (`js/gfx/circuit_details_hd.js`):** agregadas estelas luminosas (`LineSegments` aditivo con `fog: false`) acompañando cada chispa, 4 explosiones simultáneas y paleta cálida/azul/blanca.
- **Caché PWA (`sw.js`):** versión actualizada a `chrono-rally-pwa-v5104`.

## v5.105 — Spa-Francorchamps Nocturno (Parte 1: Cero Personas, Pista, Grilla 1x1, Césped, Neumáticos y Pórtico FIA)
- **Escena 100% libre de personas en circuitos (`stage_builder.js`, `crowd_rig.js`, `rally_photographers.js`, `pitstop_hd.js`, `circuit_details_hd.js`):**
  - Flag global `window.CMR._noPeople` activado únicamente en circuitos cerrados (los tramos de rally conservan su público).
  - Omitidos espectadores en tribunas, público en césped y entorno de la rueda, comisarios, fotógrafos, flashes de cámaras y mecánicos de pit lane/garajes, manteniendo intactas todas las firmas públicas y objetos inanimados.
- **Asfalto FIA, líneas blancas, meta damero y grilla 1×1 (`stage_builder.js`):**
  - Textura procedural 1024×512 en gris antracita oscuro mate-satinado con micrograno fino, *rubbering-in* longitudinal y `roughnessMap` dedicado (preservado en clima seco).
  - Dos líneas blancas continuas de borde de pista (~18 cm) con leve desgaste de caucho.
  - Línea de meta damero de 2 filas nítidas enmarcada por filetes blancos adelante y atrás, centrada bajo el pórtico.
  - 10 cajones FIA en rectángulo hueco cerrado (2.6 m × 4.5 m) escalonados 1×1 cada 8.0 m exactos sobre la spline (`sampleCircuitNodeByDist`), sincronizados con `getStartSpawn()`.
- **Césped lateral y barrera de neumáticos (`stage_builder.js`):**
  - Césped verde intenso bien cortado en la franja izquierda (~3.85 m) con sombra suave AO junto al alambrado y en la isla divisoria derecha hacia el *pit wall*.
  - Hilera continua de neumáticos negros apilados contra el *pit wall* lado pista usando `THREE.InstancedMesh` (1 draw call) con sombra de contacto sobre el césped.
- **Pórtico FIA Spa-Francorchamps (`stage_builder.js`):**
  - Estructura pesada en acero negro carbón con plintos de hormigón (colisiones intactas).
  - Cartel superior negro mate con franja roja y filete blanco, emblema `"SPA"`, texto expandido `"SPA-FRANCORCHAMPS"` y bandera a cuadros estilizada a la derecha.
  - 5 módulos verticales LED (matriz 2×2 por caja) con viseras antirreflejo y halo emisivo aditivo conectado a `setLights(reds, green)`.
  - Cartel secundario rectangular técnico (`CHRONO TECH`) colgado bajo la viga en el extremo izquierdo respetando altura libre.
- **Gestión de memoria y PWA (`stage_builder.js`, `sw.js`):**
  - Texturas cacheadas compartidas protegidas con `userData.keepShared` en `releaseStageGpuResources()`.
  - Caché PWA actualizada a `chrono-rally-pwa-v5105`.

## v5.106 — Spa-Francorchamps Nocturno (Parte 2: Catch Fence, Estructura Tribuna, Butacas Vacías InstancedMesh, Techo LED y Edificio Secundario)
- **Tribuna principal sin público (`js/gfx/circuit_details_hd.js`):**
  - Estructura portante metálica vista con columnas, vigas inclinadas y arriostramientos diagonales en cruz (cruces de San Andrés) en el costado izquierdo, más escalera lateral con barandas tubulares y pasillo frontal.
  - Gradas con pasillos verticales de circulación y butacas individuales 100% vacías mediante `THREE.InstancedMesh` (1 draw call) con mosaico cromático en amarillo, rojo, azul Francia y naranja.
  - Faldones publicitarios continuos (`CHRONO RALLY` / `SPA-FRANCORCHAMPS`) en frente inferior y cenefa media.
  - Techo en voladizo con plafón metálico cálido, tiras LED 3500K y pantallas electrónicas colgadas.
- **Edificio secundario al fondo izquierdo (`js/gfx/circuit_details_hd.js`):** módulo bajo con iluminación cálida anaranjada y faldón inferior para continuidad visual hacia la frenada.
- **PWA (`sw.js`):** caché actualizada a `chrono-rally-pwa-v5106`.

## v5.107 — Spa-Francorchamps Nocturno (Parte 3: Pit Wall, Pit Lane, Boxes 2 Plantas y Torre de Control)
- **Muro divisor de boxes y pit perches (`js/stages/stage_builder.js`):**
  - Muro longitudinal en hormigón gris medio/oscuro con albardilla superior, malla metálica de seguridad oscura, coronamiento recto y parantes verticales negro mate instanciados (`THREE.InstancedMesh`).
  - Cabinas de cronometraje y mando cubiertas en grafito oscuro con techo inclinado, paneles laterales cerrados, monitores de telemetría encendidos (vacíos) y escalerilla metálica del lado de boxes (0 personas).
- **Pavimento y demarcación del Pit Lane (`js/stages/stage_builder.js`, `js/gfx/pitstop_hd.js`):**
  - Calzada ampliada para ajustar al muro y umbral sin huecos, separando *fast lane* y *working lane* con línea blanca continua, línea blanca quebrada en zigzag frente a los garajes y marca amarilla de fin de carril.
  - Cajones de parada amarillos y rojos de alta visibilidad con marcas transversales de detención de ruedas frente a cada box y sincronizados en `pitstop_hd.js`.
- **Edificio principal de boxes de dos plantas (`js/stages/stage_builder.js`):**
  - 12 garajes 3D abiertos con piso epoxi gris claro, columnas y tabiques oscuros, tiras LED 3500K, rectángulos de luz proyectados al *working lane*, pantallas de telemetría y equipamiento 3D instanciado (carros rojos, bancos de trabajo, pilas de slicks, mangueras en el umbral y *pit booms*) 100 % deshabitados.
  - Fascia frontal inclinada `2048×192` con paneles claros enmarcados, emblema tricolor, placas `"SPA"` y numeración oblicua correlativa destacando el box `"18"` en primer plano a la derecha.
  - Primer piso VIP / Hospitality con balcón en voladizo, baranda metálica negra fina, fachada vidriada con salones cálidos dorados y techo plano con alero oscuro.
- **Torre de Control de Carrera (`js/gfx/circuit_details_hd.js`, `circuito_5_spa.js`):**
  - Torre principal ubicada al fondo derecho de la recta (`u = 0.0096`, `offset = 24.5`) detrás de los boxes y sin bloquear la salida del pit lane, además de actualizar `timingTower`.
  - Fuste en hormigón gris cálido con ventanas horizontales oscuras, cornisa con triple panel LED (`00:00:00 | 00:00.00 | GREEN`) actualizado dinámicamente, cabina panorámica octogonal con ventanales inclinados cálidos, baranda perimetral y antenas blancas con balizas rojas parpadeantes.
- **Gestión de memoria y PWA (`pitstop_hd.js`, `circuit_details_hd.js`, `stage_builder.js`, `sw.js`):**
  - Texturas cacheadas compartidas marcadas con `userData.keepShared` y clones limpiados para liberación segura. Caché PWA actualizada a `chrono-rally-pwa-v5107`.

## v5.108 — Spa-Francorchamps Nocturno (Parte 4: Iluminación de Estadio, Sombras, Ardenas, Fuegos Artificiales Bicolores y Helicóptero TV)
- **Torres de iluminación de estadio y halos (`js/gfx/circuit_details_hd.js`):**
  - Cabezales con doble módulo rectangular horizontal inclinado hacia la pista (carcasa oscura + paneles LED 4500K–5000K) instanciados con `THREE.InstancedMesh`, ubicados detrás del alambrado izquierdo (delante/a lo largo de la tribuna y en perspectiva) y detrás del sector de boxes, sin conos geométricos opacos.
  - Textura radial de halo blanco-cálido mejorada (`128×128`, `fog: false`, material compartido) y baño lumínico uniforme sobre recta, césped y pit lane (5 `PointLight` en recta + 2 de relleno en boxes en PC; 3 en móvil).
- **Atmósfera nocturna y sombras calibradas (`js/stages/place_light.js`, `js/gfx/sky_dome.js`, `js/gfx/horizon_world.js`, `js/core/engine.js`, `js/gfx/visual_fx.js`):**
  - Perfil `circuit.night` dedicado: cielo en gradiente profundo `#050811` → `#0b1324` (sin Vía Láctea intensa, estrellas atenuadas), neblina nocturna sutil (`0.0018`), clave lumínica aérea alta (`sunDir.y = 0.78`) y exposición `1.02` equilibrada para el Modo Foto Studio.
  - Sesgo de sombras `PCFSoftShadowMap` ajustado (`bias = -0.0003`, `normalBias = 0.025`) para sombras de contacto limpias bajo auto, pilas de neumáticos, carros y columnas.
- **Bosque de pinos de las Ardenas (`js/gfx/circuit_details_hd.js`):**
  - 4 bandas de coníferas en PC (3 en móvil) + bosquecillo de respaldo detrás de la tribuna izquierda, fondo de la recta y Torre de Control en tonos verde pino oscuro / azul noche (`0x0c1b18`, `0x112622`, `0x17322d`) usando `THREE.InstancedMesh`.
- **Fuegos artificiales bicolores (`js/gfx/circuit_details_hd.js`):**
  - 6 explosiones simultáneas tipo crisantemo/peonía en PC (4 en móvil) posicionadas sobre el extremo derecho de la tribuna izquierda: ramilletes principales en dorado/ámbar con puntas blanco-cálidas y ramilletes secundarios en azul eléctrico/cian con puntas blanco-azuladas, expansión curva con arrastre, estelas `LineSegments` y halos suaves de humo teñido (`AdditiveBlending`, `fog: false`).
- **Helicóptero TV (`js/gfx/tv_helicopter.js`):**
  - Vuelo estacionario (hover) sobre el centro-derecha del horizonte de la recta (entre los fuegos artificiales y la Torre de Control) al largar/detenerse en circuitos o en Modo Foto, retomando el vuelo dinámico al acelerar.
  - Librea blanca con franjas rojo competición de mayor lectura nocturna, rotor principal con disco texturizado de *motion blur* radial, luz estroboscópica blanca en la cola, halos en luces de navegación y foco frontal blanco cálido encendido bajo la nariz con halo luminoso nítido (sin cono geométrico).
- **PWA (`sw.js`):** caché actualizada a `chrono-rally-pwa-v5108`.

## v5.109 — Spa-Francorchamps Nocturno (Parte 5: Desconexión Segura, Optimización WebGL, Photo Studio y Cierre Final)
- **Desconexión segura de entidades humanas (`crowd_rig.js`, `pitstop_hd.js`, `circuit_details_hd.js`, `stage_builder.js`, `circuito_5_spa.js`):**
  - Agregado `noPeople: true` explícito en `circuito_5_spa.js` y flag `window.CMR._noPeople` ampliado (`isCircuitStage || stageDef.noPeople`), restablecido a `false` en `dispose()` junto con `CircuitDetailsHD.clear()` y `PitStopHD.clear()`.
  - Agregados alias seguros `dispose` en `CrowdRig`, `PitStopHD` y `CircuitDetailsHD` preservando todas las firmas públicas existentes.
- **Optimización WebGL y gestión de memoria (`circuit_details_hd.js`, `stage_builder.js`):**
  - Butacas vacías de tribunas actualizadas a geometría moldeada en L (`ExtrudeGeometry` con asiento y respaldo reclinado en PC; caja liviana en móvil), compartida junto con materiales y escalones entre todas las tribunas, con pasillos verticales cada 14 columnas y mosaico cromático orgánico de 4 colores (`instanceColor`).
  - Alambrado perimetral FIA izquierdo de la recta principal reforzado con postes tubulares negro mate cada ~3,5 m y travesaño superior continuo mediante `THREE.InstancedMesh` (alineados al borde superior de la malla en `3,70 m`), y tinte oscuro uniforme en la malla.
  - Texturas cacheadas compartidas (`getRepeatingBannerTex`, `circuitArmcoTexCache`, `spaRunoffTexCache`, `circuitGravelTexCache`) protegidas con `userData.keepShared`; clones por tramo (`eAsphTex`, `padTex`) limpiados para liberación segura en GPU.
- **Compatibilidad Modo Foto Studio (`photo_mode.js`, `visual_fx.js`):**
  - `visual_fx.js` preserva la exposición nocturna calibrada (`1.02` en circuitos) al cambiar calidad gráfica.
  - `photo_mode.js` incorpora curvas nocturnas suavizadas (`NIGHT_FILTER_PRESETS`) para evitar quemar emisivos o empastar sombras en los 6 perfiles de color (`NORMAL`, `CINE RALLY`, `CMR 2004`, `ALTO CONTR.`, `B&W CLÁSICO`, `FRÍO NÓRDICO`) y sincroniza `photoCam.far` con la cámara principal.
- **PWA (`sw.js`):** caché actualizada a `chrono-rally-pwa-v5109`.

## v5.110 — Spa-Francorchamps Nocturno (Parte 6: Oscuridad Real, Faros Localizados, Escalera Tribuna, Grava sin Hundimiento y Helicóptero sin Luz Blanca)
- **Oscuridad nocturna literal (`place_light.js`, `horizon_world.js`, `circuit_details_hd.js`, `stage_builder.js`, `cars_hd.js`):**
  - Perfil `circuit.night` recalibrado: `sunIntensity` bajado de `0.72` a `0.055`, `hemiIntensity` de `0.48` a `0.045`, `fogColor` `0x020408`, `fogDensity` `0.0052`, cielo `#010204` → `#03060c` y `exposure` `0.94`; horizonte nocturno bajado a `lightMult: 0.06`.
  - Eliminadas las 4 `PointLight` fantasma de `perimUs`; ahora cada torre de iluminación perimetral real genera su propio pool de luz localizado (oscuridad literal entre faros), mientras la recta principal y boxes mantienen iluminación de estadio (`3.85` / `2.35`).
  - Carteles publicitarios de barrera, carteles de frenada/curva, banderas de comisarios, pintura de pista y malla `catch fence` pasados a materiales reactivos a la luz para que no brillen solos en la oscuridad.
  - Faros del auto en `cars_hd.js` reforzados (`mainSpot` `7.2` → `9.6`, alcance `195 m`; `lowBeamGlow` `3.4` → `4.2`) para ver con nitidez a alta velocidad en tramos oscuros.
- **Helicóptero TV sin luz blanca (`tv_helicopter.js`):**
  - Desactivados `noseLampMesh`, `noseLampHalo`, `tailStrobeMesh` y `tailStrobeSprite` (sin foco ni halo blanco en nariz ni cola), conservando solo la luz estroboscópica roja inferior y las luces de navegación verde/roja (escala reducida a `1.0`), con `emissiveIntensity` del fuselaje bajado a `0.08`.
- **Escalera lateral de tribuna (`circuit_details_hd.js`):**
  - Reconstruida con dos zancas laterales inclinadas, descanso superior a la altura exacta de la primera grada (`tierH`), 4 columnas metálicas de soporte enterradas y barandas tubulares dobles con parantes verticales (sin escalones ni pasamanos flotando y despejada de las cruces de San Andrés).
- **Trampas de grava, escapatorias, barreras y pinos (`stage_builder.js`, `circuit_details_hd.js`):**
  - Expuesto `stageDef._getPhysicsElevation` para conformar las trampas de grava (`6` subdivisiones laterales) y escapatorias (`4` subdivisiones laterales) a la cota exacta de física/terreno, evitando que las ruedas del auto se hundan en la grava.
  - Base del guardarraíl exterior y troncos de pinos (`7,6 m` enterrados) anclados al terreno real para evitar flotaciones en pendientes.
- **PWA (`sw.js`):** caché actualizada a `chrono-rally-pwa-v5110`.

## v5.111 — Spa-Francorchamps Nocturno (Parte 7: Balance Lumínico Anti-Quemado, Luces Lejanas y Vigas de Tribuna)
- **Eliminación de sobreexposición / efecto blanco (`circuit_details_hd.js`, `cars_hd.js`, `stage_builder.js`):**
  - En Three.js r128 (`physicallyCorrectLights = false`), la suma de luces de la recta principal y faros superaba ~20× de irradiancia y `ACESFilmicToneMapping` desaturaba la escena a blanco puro.
  - Recalibradas todas las `PointLight` con `decay = 2.0` y radios ajustados: recta principal `1.45` (`54 m`), relleno pit lane `0.85` (`44 m`), garajes `0.58` (`28 m`, movidas al interior `6.8 m`), tribunas `0.55–0.72` (centradas dentro del voladizo), torres perimetrales `1.35` (`48 m`), Endurance Pits `0.65`, Ferris Wheel `0.95` y chalet `0.65`.
  - Faros del auto en `cars_hd.js` recalibrados para no quemar asfalto, Armco, pinos ni la torre: `mainSpot` `9.6` → `2.65` (`155 m`, ángulo `π/4.2`, `penumbra = 0.68`, `decay = 1.65`) y `lowBeamGlow` `4.2` → `0.95` (`16 m`, `decay = 2.0`).
  - Albedos oscurecidos para conservar color bajo faros: asfalto FIA `#282b32`, Armco `#78808a` (`roughness = 0.68`, `metalness = 0.30`), piso epoxi `0x6e747d`, hormigón de Torre de Control `0x4e4e4c`, techos `0x8f98a6`, fascias de boxes y tribunas con `emissiveIntensity` `0.14–0.16`, e isleta `goreMat` pasada a `MeshStandardMaterial`.
- **Visibilidad nocturna de lejos — torres, tribunas y edificios (`place_light.js`, `horizon_world.js`, `circuit_details_hd.js`):**
  - Niebla nocturna en `circuit.night` bajada de `0.0052` a `0.0022` (manteniendo ambiente oscuro: `sunIntensity = 0.09`, `hemiIntensity = 0.07`, `exposure = 0.92`) para no ocultar las luces del horizonte.
  - `fog: false` agregado a paneles LED de torres, doble tira LED de tribunas cubiertas, luces/hub de la Ferris Wheel, panel LED de la Torre de Control, luminarias del edificio secundario y halos del pórtico.
  - Nuevo sistema de glows cálidos atmosféricos (`makeSoftWarmGlowTex`, `fog: false`) bajo cada tribuna cubierta, boxes principales, Endurance Pits, cabina de la Torre de Control, Ferris Wheel y chalet, más escalado progresivo por distancia en `update()` para que las torres y tribunas se lean claras a 400–800 m sin formar manchas blancas de cerca.
  - Encendido/apagado automático de `soffitMat` (ámbar cálido `0.58` de noche) y `ledStripMat` según clima.
- **Corrección estructural de tribunas (`circuit_details_hd.js`):**
  - Acortadas las columnas frontales `tColF` a la altura de la primera grada y corregida la inclinación invertida de las vigas `raker` (`-atan2`, ubicadas en los bordes laterales) y las cruces de San Andrés (en la mitad trasera bajo la pendiente) para que no atraviesen las butacas.
- **PWA (`sw.js`):** caché actualizada a `chrono-rally-pwa-v5111`.

## v5.112 — Spa-Francorchamps Nocturno (Parte 8: Haces Volumétricos Fresnel en Torres de Iluminación)
- **Reemplazo de reflectores redondos por haces volumétricos direccionales (`js/gfx/circuit_details_hd.js`):**
  - Eliminados los *sprites* circulares (`addLampHalo`) de todas las torres de iluminación del circuito y de los *Endurance Pits*.
  - Nuevo `makeVolumetricBeamMat` con el mismo `ShaderMaterial` Fresnel + atenuación longitudinal suave que tenía el foco del helicóptero en `v5.104` (`AdditiveBlending`, `depthWrite: false`, `fog: false`, `DoubleSide`, sin bordes rígidos ni cortes en el suelo).
  - Dos niveles de opacidad equilibrados: recta principal (`0.105` de noche, evitando lavado blanco por solapamiento de las 24 torres) y torres perimetrales aisladas (`0.22` de noche, haces bien visibles a distancia entre los pinos oscuros).
  - Inclinación física de cada doble cabezal LED (`tilt = atan2(dropY, aimHoriz)`) sincronizada exactamente con el eje de su haz volumétrico apuntando al centro de la pista (y despejando el techo de boxes del lado pit lane).
  - Corregida la guarda de escalado por distancia de `warmGlows` (tribunas y edificios) para que siga activa aun con `lampHalos` vacío.
- **Helicóptero TV (`js/gfx/tv_helicopter.js`):** mantenido sin luces blancas ni reflector propio (tal como se pidió en `v5.110`).
- **Faros del auto (`js/gfx/cars_hd.js`):** desplazado `lowBeamGlow` ligeramente hacia adelante (`fz + 2.55`) para evitar el halo de luz que se filtraba detrás del paragolpes trasero.
- **PWA (`sw.js`):** caché actualizada a `chrono-rally-pwa-v5112`.

## v5.113 — Spa-Francorchamps Nocturno (Parte 9: Público Articulado, Fotógrafos, Pools de Luz en Piso y Layout Real de Reflectores)
- **Regreso de personas y público articulado estilo rally (`circuito_5_spa.js`, `stage_builder.js`, `crowd_rig.js`, `circuit_details_hd.js`):**
  - Desactivado el bloqueo global de personas en circuitos (`window.CMR._noPeople = !!stageDef.noPeople` y `"noPeople": false` en `circuito_5_spa.js`). En boxes se restauran los mecánicos esculpidos propios de `pitstop_hd.js` (distintos del público de rally).
  - Nuevo soporte `p.seated` en `CrowdRig.computePose` para que los espectadores de tribuna se sienten con caderas/rodillas flexionadas sobre las butacas moldeadas mientras siguen animando, girando la cabeza y sacando fotos (`actStyle: 3`).
  - Todas las tribunas de Spa pobladas con el mismo `CrowdRig` articulado del rally (`animState.standCrowdLayer`, ~64 % de ocupación en PC y ~32 % en móvil para dejar ver el mosaico multicolor de butacas, con ~18 % de pie y ~38 % sacando fotos/filmando), posicionadas con `g.matrixWorld` para no flotar en gradas inclinadas como Raidillon.
  - Público general fuera de las tribunas y comisarios con chequeo `isInsideClearZone` para no solaparse con gradas ni edificios; 1 de cada 3 espectadores en el césped saca fotos y dispara flashes.
- **Fotógrafos acreditados PRESS/MEDIA en circuitos (`rally_photographers.js`, `stage_builder.js`, `circuit_details_hd.js`):**
  - `RallyPhotographers.populate` habilitado en circuitos (`isCircuit: true`) en modo `isStaticPress` (siempre **detrás** de la barrera, nunca cruzan la pista), con chalecos PRESS/MEDIA, DSLR y sonido de obturador distribuidos en los puntos clave de Spa (recta principal, La Source, Eau Rouge/Raidillon, Kemmel, Les Combes, Bruxelles, Pouhon, Fagnes, Stavelot, Blanchimont y Bus Stop).
  - Flashes nocturnos calibrados (`fog: false`, pico `PointLight` bajado a `3.6` con `decay = 2.0` en circuitos para no quemar la escena, y `flashPool` ampliado a `56` flashes simultáneos en PC / `24` en móvil).
- **Reflectores iluminando el piso + layout real de Spa-Francorchamps (`circuit_details_hd.js`):**
  - Distribución realista de las 24h de Spa (~51 torres en PC, ~32 en móvil): recta principal y boxes (24), La Source (5), recta/boxes Endurance (5), Eau Rouge/Raidillon (5), Les Combes (2), Bruxelles (2), Pouhon (2), Blanchimont (2) y Bus Stop Chicane (4); manteniendo Kemmel Straight, Fagnes y Stavelot a oscuras en el bosque de las Ardenas.
  - Pools luminosos proyectados en el suelo (`makeGroundPoolTex`, `InstancedMesh` con `AdditiveBlending` y `polygonOffset`) exactamente donde aterriza cada haz volumétrico (recta principal `0.28`, torres perimetrales `0.50` y *Endurance Pits*).
  - Pool dinámico fijo de `PointLight` recicladas (`8` en PC, `4` en móvil, `decay = 1.75`) que se reasignan cada 3 cuadros a las torres más cercanas al auto dentro de `175 m` (iluminando el asfalto y la carrocería bajo **cada** reflector, incluyendo el final de la recta `+110..+154 m`, sin recompilar shaders).
- **PWA (`sw.js`):** caché actualizada a `chrono-rally-pwa-v5113`.

## v5.114 — Spa-Francorchamps Nocturno (Parte 10: Haces Suaves, Pools Conformados al Relieve, Luces Lejanas y Entrada a Boxes Suavizada)
- **Corrección visual de los haces volumétricos (`js/gfx/circuit_details_hd.js`):**
  - `sharedBeamGeo` subido de `18` a `32` segmentos radiales en PC (`18` en móvil) y `makeVolumetricBeamMat` cambiado a `THREE.FrontSide` con atenuación suave por cercanía a la cámara (`nearCam`), eliminando las franjas/facetado y el doble solapamiento interno en curvas.
- **Pools de luz conformados al relieve y visibles desde lejos (`js/gfx/circuit_details_hd.js`, `js/core/engine.js`):**
  - Reemplazados los planos horizontales rígidos (`PlaneGeometry` 1×1 que se hundían o cortaban diagonalmente en pendientes y peraltes) por mallas subdivididas `7×7` en PC (`4×4` en móvil) ajustadas a `Math.max(physElevFn, getGroundY) + 0.042`, fusionadas en **2 draw calls totales** (recta principal y perímetro).
  - Agregado `fog: false` a los pools luminosos (`0.16` en recta principal para evitar quemado, `0.62` en torres perimetrales para que el asfalto iluminado se vea con claridad desde lejos junto con los haces).
  - Pool dinámico de `PointLight` con *look-ahead* de `+55 m` y radio ampliado a `240 m` (antes `175 m`), más `syncLightsForCamera(activeCam)` invocado desde `engine.js` en Modo Foto Studio para iluminar las zonas enfocadas por la cámara libre.
- **Entrada a boxes suavizada — visual y transición (`js/gfx/circuit_details_hd.js`, `js/stages/stage_builder.js`, `js/gfx/pitstop_hd.js`):**
  - Reducido el solapamiento lumínico en la recta/entrada a boxes: fusión de slots de `PointLight` en recta subida a `26 m` (`intensity: 1.02–1.08`), `pitFillZs` bajado a `0.42`, `pitGlowZs` a `22×10` y `gPt` de garajes a `0.42`.
  - Línea de límite de velocidad (`limLine`) y carteles `PIT IN · 60`, `BOXES 100m` y `PIT IN →` pasados a `MeshStandardMaterial` con `emissiveIntensity` moderado (`0.22–0.25`) en lugar de `MeshBasicMaterial`; agregadas normales (`computeVertexNormals`) en la isleta `goreGeo`.
  - Limitador y piloto automático de entrada en `pitstop_hd.js` suavizados: frenado progresivo en lugar de corte en 1 cuadro, enganche al punto más cercano real de la curva de entrada y mezcla suave de posición/rumbo durante `0,65 s` (sin alterar `physics_rigid.js` ni `collisions.js`).
- **PWA (`sw.js`):** caché actualizada a `chrono-rally-pwa-v5114`.

## v5.115 — Spa-Francorchamps Nocturno (Parte 11: Optimización Masiva del Modo Noche + Asfalto, Faros y Público)
- **Optimización del modo noche — adiós tirones (`circuit_details_hd.js`, `stage_builder.js`, `cars_hd.js`, `pitstop_hd.js`, `crowd_rig.js`, `weather.js`, `visual_fx.js`):**
  - **Pool unificado de `PointLight`:** las 26 `PointLight` fijas/dinámicas del circuito (9 en tribunas, 2 en Endurance Pits, 8 de torres, 2 en pit lane, 3 en garajes, 1 en Ferris Wheel y 1 en el chalet) se consolidaron en **un solo pool reciclado fijo** (`6` en PC, `7` en ULTRA, `3` en móvil/Bajo) montado directamente en `group` con `intensity = 0` de día, reduciendo las luces totales activas de ~31 a ~10 y eliminando la recompilación masiva de shaders al activar la noche. `updateTowerLightPoolAt` reutiliza arrays sin alojar basura por frame.
  - **Sombras nocturnas optimizadas:** desactivado `mainSpot.castShadow` en circuitos y en perfiles inferiores a ULTRA (evita renderizar un segundo *shadow map* `1024×1024` cada cuadro). En circuitos de noche `renderer.shadowMap.autoUpdate` pasa a cadencia de 30 Hz (cada 2 cuadros, manteniendo actualización instantánea en Modo Foto). Desactivado `castShadow` redundante en las 3 capas de pinos instanciados, cabezales de torres, postes finos `cfPostInst` y mecánicos de boxes (que ya tienen decal AO).
  - **Público (`CrowdRig`):** nuevo modo `fastMat: true` (`MeshLambertMaterial` en lugar de PBR por píxel para los miles de espectadores del circuito), animación de `standCrowdLayer` a 1 cada 2 cuadros con `dt` acumulado y radio ajustado (`105 m` PC / `85 m` móvil), y densidad refinada (~52 % en tribunas PC, `gaStep: 6`, `clusterCnt: 5`) para ganar FPS y dejar ver el mosaico de butacas.
  - **Culling de efectos y geometría:** `rcClocks` deja de redibujar su Canvas `512×64` a más de `320 m`; `fireworks` pausa su simulación y dibujo a más de `680 m` de la recta principal (con `5×64` partículas en PC / `3×36` en móvil); `sharedBeamGeo` ajustado a `24` segmentos en PC (`14` en móvil).
- **Asfalto, faros y público nocturno — mejoras visuales Parte 11 (`stage_builder.js`, `cars_hd.js`, `crowd_rig.js`):**
  - **Asfalto FIA con micro-relieve:** reutilización de `roughnessMap` como `bumpMap` (`bumpScale: 0.018`, cero VRAM extra) y `envMap` sutil (`0.16`) en circuitos secos en PC para que el grano responda a los faros y reflectores sin verse mojado.
  - **Vista de capó limpia y *flares* traseros:** en cámara `hood` se atenúan los haces volumétricos principales (`0.14×`) y se ocultan los de la parrilla rally; agregados 2 *flares* rojos aditivos (`fog: false`) en las ópticas traseras y `brakeGlow` suavizado/corrido hacia atrás (`rz - 0.92`, `1.45` frenando / `0.28` posición).
  - **Tinte nocturno de público:** `CrowdRig.setNightTint` oscurece levemente remeras, cabezas y gorras de noche (`0x9aa3b2` / `0xb4bcc8`) para que el público en tramos oscuros como Kemmel no brille en blanco bajo los faros rasantes.
- **PWA (`sw.js`):** caché actualizada a `chrono-rally-pwa-v5115`.

## v5.116 — Spa-Francorchamps Nocturno (Parte 12: Bosque Orgánico, Explanada/Escalinata, Pantallas de Telemetría y Digi-Flags FIA)
- **Bosque de pinos de las Ardenas más orgánico (`js/gfx/circuit_details_hd.js`):**
  - `addInst` ampliado con soporte opcional de color por instancia (`setColorAt` / `instanceColor`).
  - Cada conífera ahora combina paleta de 5 tonos verde pino/oliva/azul noche, proporción ancho/alto independiente (`scW` / `scH`), leve inclinación aleatoria en X/Z, rotación escalonada por capa y 4to nivel intermedio en la primera fila en PC (`0` *draw calls* extra, manteniendo `MeshLambertMaterial` y `castShadow: false`).
- **Explanada izquierda y escalinata exterior ancha (`js/gfx/circuit_details_hd.js`):**
  - Pasillo peatonal pavimentado en hormigón gris oscuro (`getPromenadeConcreteTex` con juntas de dilatación) detrás del alambrado FIA izquierdo a lo largo de la recta principal (`-98 m` a `+106 m`), conformado al terreno.
  - Escalinata exterior ancha de hormigón (`9,2 m`, 12 escalones con base enterrada `-3,2 m`, descanso superior, muretes laterales y 3 barandas metálicas tubulares dobles) ubicada antes de la tribuna `GOLD 1 · PIT` subiendo hacia el talud arbolado, registrada en colisiones, `standBoxes` y `reserveClear` para evitar intrusión de árboles o público.
- **Pantallas electrónicas de tribunas (`js/gfx/circuit_details_hd.js`):**
  - Reemplazado el banner repetido por `getStandScreenTex` (`512×128`, 2 variantes: cronometraje `P1–P6` y telemetría de sectores/trampa de velocidad con *scanlines* LED), `fog: false` y tirantes metálicos de sujeción desde el techo.
- **Digi-Flags FIA y pantallas TV (`js/gfx/circuit_details_hd.js`):**
  - Paneles LED de comisarios actualizados con textura de matriz de diodos (`getDigiFlagTex`), `fog: false` y un *sprite* de glow verde sutil (`2,3 m`, `opacity: 0.34` de noche) para lectura a distancia. Pantallas gigantes de TV (`10H`) también marcadas con `fog: false`.
- **Torres de iluminación vistas de costado/espaldas (`js/gfx/circuit_details_hd.js`):**
  - Agregado un bisel emisivo lateral/trasero sutil (`lampRimMat`, `0xc8a468` de noche / `0x262c36` de día, reutilizando `lampHouseMats` en 1 *draw call*) para que las torres no parezcan apagadas al mirarlas de costado o desde atrás, sin sumar esferas flotantes.
- **PWA (`sw.js`):** caché actualizada a `chrono-rally-pwa-v5116`.

## v5.117 — Parte 13 Final: Pit Lane sin Hundimiento, Ambiente Nocturno Equilibrado, 10 Rivales IA, Modo Foto y HUD
- **Corrección de ruedas hundidas y línea blanca en boxes (`stage_builder.js`, `pitstop_hd.js`):**
  - `getPhysicsElevation` ahora devuelve la cota exacta del *pit lane* (`pitY - alongP * sinP + 0.048`) y una transición *smoothstep* en las rampas de entrada/salida, eliminando el hundimiento de las ruedas durante la parada y el cruce de la pintura del cajón sobre las llantas.
  - Decal del cajón de boxes (`mark`) bajado a `y = 0.049` y pasado a `MeshStandardMaterial` mate; poste del pórtico aéreo desplazado a `locSide * 3.10` (colisión sincronizada en `roadHW + 14.60`) para mayor despeje visual y piso de seguridad en `stop`.
- **Ambiente nocturno y faros recalibrados (`place_light.js`, `horizon_world.js`, `cars_hd.js`, `circuit_details_hd.js`, `stage_builder.js`, `crowd_rig.js`):**
  - Perfil `circuit.night` levantado al punto medio sin quemar blancos: cielo `#03060f` → `#0a1428`, `sunIntensity` `0.09` → `0.24`, `hemiIntensity` `0.07` → `0.22`, `exposure` `0.92` → `0.99`, `fogColor` `0x060b16`, `fogDensity` `0.0019`, horizonte `lightMult` `0.22` y `envMapIntensity` del asfalto seco `0.24`.
  - Faros del auto en `cars_hd.js` reforzados para rectas rápidas: `mainSpot` `2.65` → `4.10` (`185 m`, ángulo `π/3.6`, `decay = 1.45`) y `lowBeamGlow` `0.95` → `1.45` (`22 m`).
  - Intensidades del pool único de luces de circuito levemente ajustadas (`1.24–1.32` recta / `2.15–2.25` perímetro) y tinte nocturno de `CrowdRig` suavizado.
- **10 corredores IA competitivos en circuitos (`js/game/circuit_ai.js`, `loader.js`, `stage_builder.js`, `hud.js`):**
  - Nuevo módulo liviano `CircuitAI` que genera 10 rivales en la grilla `P1..P10` (grilla ampliada a 11 cajones; jugador larga en `P11`).
  - Modelos de bajo costo (0 `PointLight`/`SpotLight` extra, `castShadow = false`, sombra AO, ruedas giratorias, *flares* delanteros/traseros y proyección plana de faros en el asfalto) con colores tomados de `CarSpecs` y velocidad calibrada a la categoría del auto del jugador.
  - Frenada predictiva en curvas, adelantamiento/evasión lateral, *rubber-banding* suave, colisión elástica con el jugador, insignia `POS X/11` en el HUD y puntos amarillos en el minimapa (GPS y mapa completo).
- **Modo Foto Studio y HUD (`photo_mode.js`, `cars_hd.js`, `css/v58_dark_studio.css`):**
  - Nueva sección **ENTORNO & LUCES** en Modo Foto (`DÍA`, `TARDE`, `NOCHE`, `LLUVIA` y botón `FAROS [L]`), panel desplazable (`max-height: calc(100vh - 40px)`) y sincronización instantánea de cielo, sol, `CircuitDetailsHD`, conos volumétricos y *flares* traseros en escena congelada.
  - Widget `ESTADO DEL AUTO` (`#cmr-damage-widget`) ampliado a `214 px`, opacidad `0.94`, tipografías más nítidas (`10–11 px`) y barras de `6 px` con mayor contraste (manteniendo ocultamiento móvil).
- **Higiene de memoria y PWA (`pitstop_hd.js`, `stage_builder.js`, `sw.js`):**
  - `_mechShadowTex` marcado con `keepShared: true`, `cloneTexRepeat` limpia `userData = {}`, `rMat.bumpMap = null` en nieve. Caché PWA actualizada a `chrono-rally-pwa-v5117`.

## v5.118 — Rivales IA con Modelos HD Reales de Circuito + Corrección de Bugs de Largada, Colisiones y HUD
- **Autos IA reales del garaje en modo liviano (`js/gfx/cars_hd.js`, `js/game/circuit_ai.js`):**
  - Agregado soporte `opts.isAi` en `CarsHD.create`: cada rival usa su carrocería esculpida, *livery* HD (`512×128` / `256×256` estático, sin canvas dinámicos de suciedad), alerón, *splitter*, ópticas y llantas `LatheGeometry` con rayos `InstancedMesh`, pero omite `mainSpot`, `lowBeamGlow`, `brakeGlow`, `backfireLight` (ahorra 40 luces dinámicas), `CockpitsHD` (reemplazado por vidrio oscuro tintado), butacas/tripulación, brazos de suspensión, humo de motor y `castShadow` (conservando la sombra AO compartida `_carContactShadowTex`).
  - Nuevos *flares* delanteros aditivos (`fog: false`) y proyección plana de faros en el asfalto, actualizados con `updateAi(...)` (con balanceo y cabeceo independientes de la carrocería).
  - `pickCircuitOpponents` filtra estrictamente a los **18 autos de circuito** (`gt3`, `gt`, `hyper`; cero rally, nieve, grupo B, calle ni 4×4): `gt3` corre contra los otros 9 `gt3` + 1 `gt`, `hyper` contra los otros 5 `hyper` + 2 `gt` + 3 `gt3`, `gt` contra el otro `gt` + 9 `gt3`, y cualquier auto no-circuito corre contra los 10 `gt3` con ritmo calibrado.
  - Limpieza explícita en `dispose()` para liberar geometrías, materiales y texturas no compartidas de los rivales IA al cambiar o reiniciar tramo.
- **Colisiones y manejo de la IA (`js/game/circuit_ai.js`, `js/stages/stage_builder.js`):**
  - Expuesto `out.signedLat` en `queryTrack` (antes `_tc`/`_tr` solo se cargaban dentro de túneles) para que la IA detecte el carril real del jugador.
  - Colisión de **2 esferas por auto** (trompa y cola, radio `0,94 m`) que empuja a ambos vehículos (ajustando `dist`, `lat` y `speed` de la IA) con intercambio de velocidad normal.
  - Separación par-a-par IA contra IA para evitar que los rivales se fusionen, más frenada de seguridad continua cuando un auto lento está directamente adelante.
- **Correcciones de largada, HUD y helicóptero (`js/core/engine.js`, `js/stages/stage_builder.js`, `js/ui/hud.js`, `js/game/circuit_ai.js`, `js/gfx/tv_helicopter.js`):**
  - En `startHoldActive`, `input.brake` queda en `0` (sostenido por `handbrake = 1`) y `physics.gear` se fuerza a `1` (también tras `resetCarToSpawn`), evitando que la caja `AUTO` muestre reversa `R` durante la cuenta regresiva.
  - Seguimiento de `POS X/11` reforzado con `playerHasCrossedStart`, `distAlongSpline` y actualización inmediata del DOM en `spawnForTrack` / `isHold` (evita mostrar `1/11` al largar en `P11`).
  - Barra superior de progreso en `0.0 %` y distancia restante del minimapa corregida (`~7.09 KM` en vez de `0.09 KM`) mientras el jugador está en `P11` detrás de la línea de meta en vuelta 1.
  - `strobeSprite` rojo del helicóptero reducido (`2.8` → `1.15`, opacidad `0.58`, `fog: false`) para no teñir de rosa el fuselaje blanco.
- **PWA (`sw.js`):** caché actualizada a `chrono-rally-pwa-v5118`.

## v5.119 — Choques con inercia, dificultad global, vueltas y confirmaciones
- `js/game/circuit_ai.js`: los rivales ahora tienen inercia lateral (`latVel`),
  trompo (`spinVel` / `spinAngle`), `offTrackTimer` y `recoverTimer`. Un golpe
  (jugador o IA vs IA) se reparte por masa, los cruza si pega en trompa o cola y
  los puede sacar del asfalto hasta la escapatoria (`runoffLat`, nunca más allá
  de la barrera real). Fuera de pista frenan por pasto/leca, levantan polvo
  (`ParticlesHD`) y vuelven solos al carril, sin teletransportarse. El jugador
  recibe sacudida de cámara, sonido y daño proporcional (`physics:impact`).
  Trazada por el interior en curvas pronunciadas (`|c1| > 0.04`).
- Dificultad global FÁCIL / MEDIO / DIFÍCIL guardada en `localStorage`
  (`js/game/storage.js`): 120–140 km/h, 140–160 km/h y 160 km/h hasta la
  velocidad máxima real de cada auto, con agarre ×0.92 / ×1.05 / ×1.18. Cada
  rival recibe un valor distinto dentro del rango. El rubber-banding es mínimo y
  nunca supera el tope (desactivado en DIFÍCIL). Mapeada con el campeonato
  (`easy→novice`, `medium→pro`, `hard→legend`) y con los tiempos de referencia.
- Vueltas en circuitos: 1 / 2 / 3 / 5 / 10 (por defecto 3). Se aplican al HUD
  (`VUELTA X/Y`), a la bandera a cuadros, a la distancia restante del minimapa y
  a las medallas. Los récords de circuito se guardan por cantidad de vueltas.
- `js/ui/menus.js` + `css/v58_dark_studio.css`: selectores de dificultad y
  vueltas en Tramo Rápido / Contrarreloj y en Ajustes → Manejo. Modal de
  confirmación con CANCELAR / ACEPTAR (ESC / ENTER) para reiniciar o salir,
  siempre que haya una carrera en curso.
- Circuitos C1, C3 y C4: `roadHalfWidth`, perfil de ancho, más tribunas,
  carteles de frenada 150/100/50, pasarelas, trampas de leca, camino de
  servicio y muros de neumáticos con cinta. Ancho constante en la zona de boxes
  para que las rampas empalmen limpias.
- `sw.js`: caché `chrono-rally-pwa-v5119`.

## v5.120 — Sistema de Flashback (rebobinado) y efecto de impacto
- Nuevo módulo `js/game/flashback.js` (`window.CMR.Flashback`), registrado en
  `js/core/loader.js`: buffer circular pre-asignado (sin *GC spikes*) a `20 Hz`
  (cada `50 ms`) cubriendo los últimos `8.0 s` (`160` *snapshots*). Guarda el
  estado completo del jugador (`physics_rigid.js`, incluida rotación `quat` y
  `omega` de las 4 ruedas), daños (`damage.js` via `copyRawStateTo`), cronómetro
  y parciales (`StageManager` + `Engine`), y rivales IA compatibles con `v5.119`
  (`dist`, `lat`, `speed`, `yaw`, `latVel`, `spinVel`, `spinAngle`,
  `offTrackTimer`, `recoverTimer`).
- Límite de `3` usos por tramo/carrera (reinicia al cargar o reiniciar). Al
  reanudar desde Flashback en circuitos, `CircuitAI.sanitizeAfterFlashback`
  evita que un rival quede en trompo o superpuesto al jugador, y `ghost.js`
  recorta las muestras futuras del fantasma.
- Controles en fase de captura: `B` / `Backspace` (y botón táctil compacto `FB`
  en `js/ui/touch_controls.js`) abren el rebobinado si hay ≥ `1 s` grabado y
  quedan usos, sin disparar el atajo legado de copiloto en `codriver.js`.
  Overlay con filtro `grayscale(0.45) contrast(1.08)`, viñeta oscura,
  *scanlines* y línea de tiempo `-8.0s .. 0.0s` (`A`/`←`, `D`/`→`,
  `Espacio`/`Enter`, `ESC` cancela sin gastar uso ni abrir la pausa).
- Indicador compacto `FB 3/3` con 3 bloques en `js/ui/hud.js` junto a la cinta
  de tramo. `sound_engine.js` silencia el audio del mundo mientras se rebobina.
  `engine.js` agrega el loop de render de Flashback manteniendo el frustum solar
  centrado en el auto.
- Efecto de impacto fuerte (`physics:impact` ≥ `7.0` o desaceleración brusca
  ≥ `9.5 m/s`): destello de viñeta roja/oscura + leve `blur` en el canvas
  (`~0.3 s`) y aviso flotante durante `2.5 s`:
  `IMPACTO FUERTE — PRESIONÁ [B] PARA FLASHBACK`.
- `sw.js`: caché `chrono-rally-pwa-v5120`.


## v5.120-clean — Base Limpia de Garaje sobre v5.120 (Flashback Intacto + 1 Hero Rally)
- **Flashback (`v5.120`):** conservado intacto (`js/game/flashback.js` y todos sus enlaces). Se ajustó `margin-bottom: 26px` en `.cr-fb-head` (`css/v58_dark_studio.css`) para evitar que la etiqueta `0.0s` del *playhead* se superponga con `3/3`.
- **Limpieza de garaje (`02_GARAJE_Y_AUTOS/`):** eliminados los 48 autos viejos y creadas las 5 carpetas nuevas (`01_rally`, `02_circuito`, `03_drift`, `04_street`, `05_offroad`), dejando únicamente `01_rally/akira_gr_rally1.js` (**AKIRA GR-Y RALLY1 EVO**, `ultraDetail: true`).
- **Modelo 3D y correcciones (`js/gfx/cars_hd.js`):** kit `ultraDetail` al ras de la carrocería, doble escape central hueco, `positionSuspLink` en espacio local con cuaterniones (suspensión conectada a las ruedas), parantes verticales de la jaula antivuelco, faros delanteros/traseros, patente y luz de reversa ajustados sin *clipping*.
- **Sincronización y protecciones (`manifest.js`, `engine.js`, `physics_rigid.js`, `car_specs.js`, `menus.js`, `storage.js`, `circuit_ai.js`):** el auto elegido en el garaje sale siempre igual en pista, favoritos filtra IDs borrados y la IA clona el auto disponible con 10 paletas de color mientras el catálogo tenga menos de 10 autos.
- **Caché PWA (`sw.js`):** `chrono-rally-pwa-v5120-clean`.

## v5.121 — Auditoría de circuitos, IA de circuito, garaje de 5 categorías y tabla de tiempos
- **Estructuras de circuito (`js/gfx/circuit_details_hd.js`):** nueva colocación segura
  `resolveTrackside()` para tribunas, torres de control/cronometraje, rueda de la fortuna, chalet y
  boxes de resistencia. La distancia lateral sale del borde real (`halfWidth + barrierOff + margen`) y
  la huella completa (no solo el centro) se prueba con `isClearOfRoad(...)` contra toda la spline: si
  cruza otro tramo se aleja, se acorta o se descarta. Antes las torres, la rueda y el chalet no se
  validaban y las tribunas solo probaban su punto central. `CircuitDetailsHD.getPlacementLog()` lista
  lo que se movió.
- **IA de circuito (`js/game/circuit_ai.js`):**
  - Velocidad de paso por curva con la curvatura real de la pista (antes usaba un radio ~5 veces más
    cerrado y frenaba de más hasta en curvas suaves) y frenada planificada por distancia a cada curva
    (lookahead de 24 a 350 m).
  - Adelantamientos evaluados a 32–40 m (más la velocidad de cierre), solo si el carril nuevo está
    libre de rivales y del jugador; transición lateral con tope de velocidad y aceleración lateral.
  - Seguimiento progresivo del auto de adelante (sin recortes a 0.72 / 0.78), guiñada, balanceo y
    cabeceo filtrados, luces de freno con histéresis y largada escalonada con carriles fijos.
  - Luces sincronizadas con `autoLights` del clima, igual que el auto del jugador.
  - Se conservan `latVel`, `spinVel`, `runoffLat` y `sanitizeAfterFlashback`.
- **Autos IA (`js/gfx/cars_hd.js`):** `isAiCar` desacoplado del perfil móvil. En PC los rivales
  reciben sombras y usan livery en resolución completa; proyectan sombra los 5 más cercanos
  (`setAiShadows`). Vidrio con el mismo pulido y reflejo que el parabrisas del jugador; ópticas,
  flares y luces de freno más intensos. Siguen sin `SpotLight`, sin `CockpitsHD` y con
  `ultraDetail: false`.
- **Dificultad (`js/game/storage.js`):** FÁCIL 145–175 km/h (agarre ×0.96), MEDIO 175–205 km/h
  (×1.08), DIFÍCIL 205 km/h hasta la velocidad máxima real (×1.20, sin rubber-banding negativo).
- **Garaje (`js/vehicles/garage_stats.js`, `js/vehicles/setup.js`, `css/v549_garage2.css`):** 5
  categorías fijas (`rally`, `circuit`, `drift`, `street`, `offroad`) con contador de autos; Mis
  Vehículos suma buscador por nombre o fabricante (sin distinguir mayúsculas ni tildes), filtro por
  categoría y estado vacío con `Limpiar filtros`.
- **Tabla de tiempos (`circuit_ai.js`, `stage_builder.js`, `css/v58_dark_studio.css`):** al cruzar
  la bandera a cuadros en un circuito se muestra P1–P11 con auto/número, `VOS`, tiempo total y
  diferencia con el líder. Tiempo real para los rivales que terminaron y estimado para el resto.
- **Caché PWA (`sw.js`):** `chrono-rally-pwa-v5121`.

## v5.122 — Catálogo de 30 autos (6 por categoría), kits aerodinámicos e interiores propios
- **Catálogo (`02_GARAJE_Y_AUTOS/01_rally` … `05_offroad`, `manifest.js`):** 29 autos nuevos + el auto
  semilla `akira_gr_rally1.js` (sin cambios). 6 por categoría: `rally`, `circuit`, `drift`, `street`,
  `offroad`. 19 fabricantes ficticios, cada auto con `tags`, colores, decoración y ficha técnica propia.
- **Edición especial `03_drift/akira_a70_kurokaze.js`:** coupé JDM de los 80 hecha a partir de las fotos
  de un auto real: gris grafito mate (`paintFinish: "matte"`), faros escamoteables levantados, lamas en
  el capó, sobreguardabarros traseros remachados, alerón de ballena, panel trasero oscuro y llantas de
  bronce de 5 rayos y 3 piezas con labio pulido y remaches (`rim`).
- **Kits aerodinámicos (`js/gfx/aero_kits_hd.js`, nuevo; registrado en `js/core/loader.js`):** cada
  ficha trae `aero: {...}`. Alerones propios (cuello de cisne, biplano, drift, ballena, cola de pato,
  alto clásico, biplano de calle, LMH, de techo), splitter extendido con tensores, canards apilados,
  branquias, faldones (pala / widebody / túnel), sobreguardabarros, difusor profundo, aleta de tiburón,
  toma de techo, cajas de aire de Grupo B, escapes, defensas (tubular / malacate / raid), barras de
  luces, auxilios en la caja, snorkel y planchas de desatasco. Las piezas se apoyan o se hunden 1–3 cm
  en la carrocería. En rivales IA solo se arma el alerón (`ultraDetail` sigue apagado con `!isAiCar`).
- **Carrocería (`js/gfx/cars_hd.js`):** `lenMult` / `widthMult` (silueta por auto), `stance`
  (`floorDrop`, `archRaise`: zócalo bajo y ruedas dentro del pasarruedas para pista, drift y calle),
  pintura mate, llantas por auto y 5 decoraciones paramétricas (`p_slash`, `p_bands`, `p_shards`,
  `p_gt_stripes`, `p_dunes`) que usan los colores de la ficha. El kit del auto semilla no cambia.
- **Interiores (`js/gfx/cockpits_hd.js`):** la ficha puede traer `cockpit: { base, ...cambios }`
  (tablero, volante, consola, palanca, instrumental, colores, emblema y parasol), así los 30 autos
  tienen cabina distinta.
- **Drift (`js/core/physics_rigid.js`):** con `category === "drift"` el agarre lateral cae de forma
  progresiva (saturación suave), las traseras siguen empujando con gas y hay asistencia de contraviraje:
  el derrape se sostiene cerca de 45° y el auto se endereza al soltar el volante. Los off-road usan
  `mudDragMult` para penalizar menos en barro y charcos.
- **IA de circuito (`js/game/circuit_ai.js`):** la grilla prioriza la categoría `circuit` (ordenada por
  velocidad punta parecida si el jugador también usa un auto de circuito); si faltan autos completa con
  clones, y si no hay ninguno usa el resto del catálogo.
- **Caché PWA (`sw.js`):** `chrono-rally-pwa-v5122`.

## v5.123 — Akira A70 Kurokaze Turbo Ultra-Detallado (sin patente)
- **`02_GARAJE_Y_AUTOS/03_drift/akira_a70_kurokaze.js`:** activados flags de detalle exclusivo (`hidePlate: true`, `soundProfile: "i6_turbo"`, llantas bronce deep-dish de 5 rayos con aro bronce satinado, escalón anodizado oscuro, 24 remaches y tuercas negras).
- **`js/audio/sound_engine.js`:** nuevo perfil `i6_turbo` ("3.0L I6 TURBO") y forma de onda `inline6` para que coincida con el motor 6 cilindros en línea turbo.
- **`js/gfx/aero_kits_hd.js` + `js/gfx/cars_hd.js`:** mejoras estrictamente limitadas al A70 (sin tocar los otros 29 autos):
  - **Capó:** superficie negra brillante adaptada a la curvatura exacta de `frontGeo` (con `bevel + crown + noseDrop`, normales `+Y` hacia arriba y recorte frontal limpio entre los faros escamoteables), *power bulge* central esculpido, dos bolsillos extractores empotrados con 4 lamas brillantes anguladas, sapitos y emblema cromado ovalado en la nariz mate.
  - **Trompa:** faros escamoteables *sleepy-eye* con barra LED blanca horizontal, franja frontal continua de DRL/intermitentes ámbar envolventes, marcadores ámbar laterales, labio delantero integrado, tomas de frenos e **intercooler frontal de aluminio con aletas horizontales** (textura procedural) y tanques laterales.
  - **Costados:** moldura horizontal oscura continua de punta a punta, manijas al ras, espejos mate oscuros, faldones laterales esculpidos del color del auto, tapa de combustible cuadrada derecha, sin *over-fenders* tipo toro y **spats traseros con fila horizontal de 6 remaches plateados** (anclados con `bodyHalfAtY` para evitar piezas flotantes) + pequeña antena trasera.
  - **Trasera sin patente:** omitidos `plateBezel`, `plateBg` y `revLamp` suelto; alerón cola de ballena moldeado sin pata central; ópticas traseras ahumadas/rubí multi-segmento con reversa blanca integrada y panel central oscuro; **escape de titanio hueco con punta azulada/quemada** (lado izquierdo) y gancho de remolque rojo bajo el valance. `backfireLight` alineado al escape custom.
- **Caché PWA (`sw.js`):** `chrono-rally-pwa-v5123`.

## v5.124 — Boxes ágiles y limpieza HUD + Spa grava + Garaje móvil
- **`js/gfx/pitstop_hd.js`:**
  - Cancelado `state.hideHudTimer` en `clear()` y reseteado el ancho/color de la barra de boxes para que el cartel `PIT STOP // BOXES F1` nunca quede pegado al salir o reiniciar.
  - Piloto automático de entrada y salida más ágil (`PIT_AUTO_ENTRY_MS = 86/3.6`, `PIT_AUTO_EXIT_MS = 80/3.6`), manteniendo el limitador manual en 60 km/h; la frenada final al cajón se redujo a los últimos `10 m` (mín. `6.2 m/s` en vez de `2.2 m/s`) y se activa la parada en `halfLen - 0.6` para llegar rápido a cambiar las ruedas.
  - Extendida la detección de entrada para cubrir la recta de boxes (`along > -54 && along <= -8 && Math.abs(across) < 3.6`).
- **`js/ui/menus.js` + `js/stages/stage_builder.js`:** llamado `PitStopHD.clear()` en `openMain()` y `showFinishModal()`.
- **`js/stages/stage_builder.js` + `js/gfx/circuit_details_hd.js`:** las escapatorias rayadas/asfaltadas (`spa_stripes` / `tarmac`) ahora se recortan antes de cada trampa de grava (`inOffset + 0.15`), y las mallas de grava aumentan resolución (`gSegs = isMob ? 36 : 48`, `gLatSegs = isMob ? 6 : 8`) y elevación (`+0.048 m`) para evitar que las franjas amarillas/negras atraviesen la grava en Spa.
- **`js/vehicles/setup.js` + `css/v549_garage2.css` + `css/v56.css`:** miniaturas `renderThumb()` reencuadradas proporcionalmente (`~80%` auto + `~20%` reflejo sutil abajo) y contenedores con `object-fit: contain` para no recortar ruedas ni mostrar solo el reflejo invertido.
- **`css/v549_garage2.css`:** en celular horizontal (`max-height: 480px`), ocultada `.g2-sr-desc`/`.g2-sr-hint`, compactadas las barras de `.crg-stats` y agregado `overflow: hidden` en `.g2-sr-left` para que no pisen el carrusel ni los botones inferiores; los filtros de categoría en `MIS VEHÍCULOS` ahora hacen `wrap` para mostrar `OFF-ROAD / RAID / 4X4` sin cortarse.
- **`css/v526_mobile.css`:** barra táctil superior (`FB`, `VOLVER`, `CÁM`, `II`) movida a `+78px` y `#cmr-race-pos` a `+116px` en móvil apaisado para no tapar `GHOST TOT`.
- **Caché PWA (`sw.js`):** `chrono-rally-pwa-v5124`.

## v5.125 — Ghost (sombra del mejor tiempo) desactivado en circuitos (solo rally)
- **`js/game/ghost.js`:**
  - Detecta si el escenario cargado es un circuito (`isCircuit`, `closed` o `country === "circuit"`) a través de `stageDef`, `track` o `StageData.getStageById(stageId)`.
  - En circuitos no carga ni reproduce el auto fantasma, no muestra `#cmr-ghost-delta` ni `#cmr-stage-ghost-pin`, no graba muestras ni guarda nuevos ghosts en `localStorage`, y la tecla `O` avisa que solo está disponible en tramos de rally.
  - Conserva la preferencia `enabled` intacta para que al volver a un tramo de rally el fantasma siga activo normalmente. Expone `GhostSystem.isAvailable()`.
- **`js/ui/menus.js`:**
  - Oculta las etiquetas `FANTASMA` / `CON FANTASMA` para circuitos en los selectores de tramos y la tabla de récords (incluso si quedó un ghost viejo guardado en `localStorage`).
  - `launchQuickOrTrial` no fuerza `setEnabled(true)` al lanzar un circuito.
  - En el menú de Pausa dentro de un circuito, el chip `FANTASMA [O]` queda deshabilitado y muestra `SOLO RALLY`.
  - Actualizada la descripción en Ajustes (`AUTO FANTASMA [O]`).
- **Caché PWA (`sw.js`):** `chrono-rally-pwa-v5125`.

## v5.126 — Optimización integral Web & Móvil
- **`js/core/loader.js`:** carga secuencial solo hasta `manifest.js` y carga paralela por lotes de `20` scripts con `script.async = false` (mantiene el orden estricto de ejecución y compatibilidad `file://`).
- **`sw.js`:** estrategia híbrida — *Cache-First* para fuentes/imágenes/MP3/`vendor/`, *Stale-While-Revalidate* para `.js` y `.css` (arranque instantáneo en visitas repetidas + actualización en segundo plano) y *Network-First* para navegación/HTML; caché `chrono-rally-pwa-v5126`.
- **`css/v59_aaa_menus.css`, `css/v58_dark_studio.css`, `css/style.css`:** removidas 8 reglas activas de `backdrop-filter: blur(...)` sobre el canvas WebGL (y las 2 redundantes en `.hud-panel`/`.cluster-panel`), subiendo la opacidad del fondo oscuro para mantener la estética; agregado `overscroll-behavior: none` y `touch-action: manipulation` en `html, body`.
- **`js/core/engine.js` + `js/gfx/cars_hd.js`:** `releaseObjectGpuResources()` ahora protege `envMap`, `_carContactShadowTex` y todas las texturas compartidas (`userData.keepShared = true`, aplicado también a las 8 texturas de `sharedTex` en `cars_hd.js`); `setupScene()` usa `QualityProfiles.resolvePixelRatio` desde el primer frame; `resize` con *debounce* de `120 ms` ignorando cambios menores de barra URL en móvil; pausa automática con pestaña oculta (`visibilitychange`) y manejo de `webglcontextlost`/`webglcontextrestored`.
- **`js/vehicles/setup.js` + `js/ui/menus.js`:** giros/transiciones del estudio y menús normalizados con `dt` (evita doble velocidad y consumo en pantallas de `120–144 Hz`), pausa en `document.hidden`, tope de `pixelRatio` del estudio en móvil (`1.25` gama entrada / `1.45` móvil / `1.75` PC) y `pumpThumbs()` migrado a `requestIdleCallback` con respaldo `setTimeout`.
- **`js/audio/music_player.js`:** `audio.preload` cambiado de `"auto"` a `"metadata"` para evitar precargar `~3.8 MB` antes de reproducir.
- **`js/gfx/aero_kits_hd.js`:** cacheadas `createIntercoolerTex()` y `createBurntTiTex()` en `window.CMR._aeroSharedTex` con `userData.keepShared = true`.

## v5.127 — Cambio de nombre oficial a Stagemetry
- **Identidad y PWA (`index.html`, `manifest.webmanifest`, `sw.js`):** `<title>`, `apple-mobile-web-app-title`, `name`/`short_name` y pantalla de arranque (`STAGE` + `METRY`) actualizados a **Stagemetry**; `CACHE_NAME` actualizado a `stagemetry-pwa-v5127` (con limpieza automática de cachés previas `chrono-rally-pwa-*`).
- **Logotipo vectorial y menús (`js/ui/menus.js`, `js/vehicles/setup.js`, `js/ui/touch_controls.js`, `js/gfx/photo_mode.js`, `js/game/championship.js`):** nuevo wordmark SVG `STAGEMETRY` (`STAGE` blanco + `METRY` rojo con diagonal LED y subtítulo `RALLY · CIRCUITS · DRIFT`), encabezados `Stage<b>metry</b>` / `STAGE<b>METRY</b>`, etiquetas de pausa/confirmación/largada/PWA, guía táctil, nombre de archivo de capturas (`stagemetry_photo_*.png`) y botón `CONTRARRELOJ`.
- **Texturas 3D y pistas (`js/core/engine.js`, `js/core/proving_ground.js`, `js/core/textures.js`, `js/gfx/cars_hd.js`, `js/gfx/circuit_details_hd.js`, `js/gfx/cmr2005_world_hd.js`, `js/gfx/cockpits_hd.js`, `js/gfx/stage_props_hd.js`, `js/stages/stage_builder.js`, `03_PAISES_Y_TRAMOS/12_circuitos/*.js`):** banners de largada/meta, placas de capó/techo/parasol, cartelería de sponsor, fascias de tribunas, pantallas TV y nombre de `circuito_1_test.js` (`STAGEMETRY TEST CIRCUIT`) actualizados con `maxWidth` ajustado para evitar recortes.
- **Datos y textos (`00_SISTEMA/instrucciones.js`, `00_SISTEMA/perfil_piloto.js`, `05_PARTIDAS_GUARDADAS/save_manager.js`, `js/vehicles/garage_stats.js`, `README_MODULAR_V3.txt` y encabezados de archivos).**
- **Compatibilidad preservada:** se mantienen sin cambios `window.CMR`, `window.CMR_CONTENT_MANIFEST`, los IDs de autos/tramos y las claves de `localStorage` para no perder récords, favoritos ni progreso guardado.
- **Carpeta raíz del ZIP:** renombrada a `Stagemetry/`.

## v5.128 — Carga limpia, cámara sin vaivén, ajustes, Mundial y Garaje
- **Pantallas de carga (`index.html`, `js/core/loader.js`, `js/ui/menus.js`, `css/style.css`, `css/v58_dark_studio.css`):** eliminados los nombres de archivos, píldoras de módulos y el texto `"CARGANDO GEOMETRÍA Y COMPILANDO SHADERS..."`. Ahora tanto el arranque como el cambio de tramo muestran únicamente **Cargando**, un spinner animado (`.cr-load-spin`), barra con brillo animado y **porcentaje en vivo (`0%–100%`)** monotónico.
- **Cámara sin vaivén (`js/core/camera.js`):** en `chase` (Persecución) y `orbit` (Cinemática / acción), la posición y el punto de mira se anclan directamente a `phys.pos` y solo se suavizan la dirección, distancia y altura en espacio relativo (eliminando el lag `v/k` en espacio mundial que desplazaba el auto hacia adelante/atrás al acelerar o frenar). Se redujo el estiramiento `speedNorm` de `0.85` a `0.35`, se reutilizan vectores temporales y se agregó guarda de piso en `orbit`.
- **Configuración → Manejo (`js/ui/menus.js`):** quitados el recuadro de código JSON `#cfg-eye-snippet` y el botón `#btn-eye-copy` (se conservan los deslizadores de vista interior y los botones de guardar/restablecer).
- **Mundial (`css/v59_aaa_menus.css`, `js/ui/menus.js`):** `.cr9-rally-grid` ahora tiene `overflow-y: auto`, columnas responsivas (`minmax(260px, 1fr)`) y tarjetas de `316px` de alto con barras de desplazamiento finas oscuras; `.cr9-rally-st` usa `flex: none` y `min-height: 44px` para que no se corten los tramos ni las medallas. Corregida la numeración `RALLY 010/011/012` → `RALLY 10/11/12`.
- **Garaje → Fabricantes (`js/vehicles/setup.js`, `css/v549_garage2.css`):** las tarjetas `.g2-mfg-card` pasaron de `<button>` a `<div role="button" tabindex="0">` con soporte Enter/Espacio, `grid-auto-rows: minmax(..., auto)`, `height: 100%`, `min-width: 0` y `flex: none` en `.g2-mfg-card-foot` para evitar que `X MODELOS / EXPLORAR →` se salga del borde inferior y pise la tarjeta siguiente.
- **Cartelería residual (`js/gfx/circuit_details_hd.js`, `js/gfx/tv_helicopter.js`, `js/vehicles/car_builder.js`):** reemplazados `CHRONO RACING`, `CHRONO TV` y `CHRONO` por `STAGEMETRY`.
- **Caché PWA (`sw.js`):** `stagemetry-pwa-v5128`.

## v5.129 — Boxes automáticos restaurados, IA en repeticiones y limpieza total a Stagemetry
- **Piloto automático de boxes (`js/gfx/pitstop_hd.js`, `js/core/engine.js`, `js/ui/menus.js`, `js/stages/stage_builder.js`):**
  - Agregado `PitStopHD.reset()` para detener la secuencia y ocultar el HUD/limitador (y devolver mecánicos/auto a reposo) **sin borrar** `state.box`, `state.pathCurve` ni la tripulación cuando se vuelve al menú o se termina/repite el mismo circuito reutilizado (`reused: true`). `PitStopHD.clear()` queda reservado solo para cuando se destruye/reconstruye el tramo.
  - Agregado `state.autoSpeed` y `PitStopHD.isStopped()` para que `engine.js` no aplique `brake = 1.0` / `handbrake = 1.0` durante los tramos de entrada y salida en piloto automático (eliminando el frenado contra la física), y ampliada la captura de la recta de boxes hasta `along <= -4`.
- **Competidores en repetición TV de circuitos (`js/game/circuit_ai.js`, `js/game/replay.js`):**
  - `CircuitAI.update()` ahora se pausa mientras `TVReplay.isPlaying()` está activo (antes los rivales seguían avanzando desde el final de la carrera mientras el jugador volvía a `t = 0`).
  - `TVReplay` graba un `Float32Array` compacto por frame con la pose y frenos de los rivales (`captureReplayFrame`), los interpola suavemente al reproducir (`applyReplayFrame`, incluyendo sombras por cercanía) y guarda/restaura el estado exacto de la grilla al entrar y salir de la repetición (`saveReplaySnapshot` / `restoreReplaySnapshot`).
- **Limpieza final de marca a Stagemetry:** actualizados los carteles residuales `CHRONO TEST`, `CHRONO RACING`, `CHRONO ARDENAS` en los circuitos (`circuito_1_test.js`, `circuito_2_velocidad.js`, `circuito_4_ardenas.js`, `circuito_5_spa.js`), fallbacks (`circuit_details_hd.js`, `stage_builder.js`, `garage_stats.js`, `cockpits_hd.js`, `setup.js`), `engine.js` (`STAGEMETRY PRO`), `music_player.js` (`Stagemetry OST`), `replay.js` (`STAGEMETRY TV // REPLAY`), `tv_helicopter.js`, texturas/dorsales (`cars_hd.js`, `car_builder.js`, `stage_props_hd.js`, `cmr2005_world_hd.js`), subtítulos de resistencia `CRS` en 6 tramos y perfil por defecto (`Piloto SM`). Se mantienen intactas las claves de `localStorage` y las claves internas de cabina (`chrono_trail_4x4`, etc.) para compatibilidad.
- **Caché PWA (`sw.js`):** `stagemetry-pwa-v5129`.

## v5.130 — Iluminación única por auto y alineación de haces + tarjetas de Fabricantes sin recorte
- **Luces únicas y alineadas por auto (`js/gfx/cars_hd.js`):**
  - Nuevo helper `resolveHeadlightProfile()` con 30 perfiles distintos de color, alcance y apertura (LED frío en Rally1, halógeno cálido y auxiliares ámbar en Rally clásico/Grupo B, amarillo resistencia en GT3 Bellini/Stern, xenón/láser en 992 GT3/R35 TA/LMH, LED blanco puro fino en A70 Kurokaze, tonos JDM diferenciados en Drift/Street y barra LED de techo en Off-Road/Raid).
  - Los haces auxiliares (`beamPodL`/`beamPodR`) ahora se ocultan cuando el auto no tiene `hasLightPod` ni `aero.lightBar` (antes aparecían 4 conos flotando en todos los autos).
  - Los haces principales, flares IA, `mainSpot` y `lowBeamGlow` se alinean **después** de `AeroKitsHD.build()` a la posición final real de los faros (incluidos los pop-ups de A70, Apex 86 y NS-R, y la barra LED de techo en Off-Road vía `aeroRes.lightBarPos`).
  - `getVolumetricBeamTexture()` ahora es blanca neutra (se tiñe con el color propio de cada auto) con entrada suave desde `0.00` (elimina el borde rectangular cortado cerca del faro) y opacidad calibrada por perfil.
- **Sin piezas duplicadas en A70 (`js/gfx/aero_kits_hd.js`):** cambiadas las condiciones genéricas `cfg.hoodLouvers`, `cfg.popups` y `cfg.tailBar` a comparación estricta `=== true` para que `"a70"` no dibuje faros, lamas ni barra trasera encima de los bloques dedicados del A70 Kurokaze.
- **Tarjetas de Fabricantes en `TODAS` (`css/v549_garage2.css`):** eliminado el recorte inferior de `X MODELOS` y `EXPLORAR →` en `.g2-mfg-card` al quitar `height: 100%` y `overflow: hidden` (pasando a `height: auto; align-self: stretch; overflow: visible;`), usar `grid-auto-rows: minmax(204px, max-content)` y asegurar `flex: 1 0 auto` en `.g2-mfg-card-body` y `flex: 0 0 auto; white-space: nowrap` en `.g2-mfg-card-foot` (mismo aire y encuadre limpio que en la vista filtrada de Japón).
- **Caché PWA (`sw.js`):** `stagemetry-pwa-v5130`.

## v6.0 — CAREER EDITION (Full Career Mode, Economy & Progression System)
*Base: `Stagemetry_v5_130.zip` (conservando física, motor Three.js, optimizaciones web/móvil, 30 autos, 56 tramos/circuitos, Flashback, IA en repeticiones, boxes automáticos y luces únicas por auto).*

- **Núcleo de carrera y persistencia (`js/game/career.js` → `CMR.Career` / `CMR.StagemetryCareer`):**
  - Única fuente de verdad en `localStorage` (`stagemetry_career_v6`, esquema v6) con migración automática de partidas veteranas (conserva récords, nombre, autos válidos y otorga créditos de bienvenida proporcionales sin borrar datos).
  - Jugador nuevo comienza con **1 solo vehículo** (`hoshino_kaze_wrc98`), **12.000 SC**, **Licencia Inicial**, Nivel 1 y **5 pistas iniciales** (`ar_ss1`, `ar_ss2`, `fi_ss1`, `es_ss1`, `cr_c1`).
  - Separación real entre **Modo Carrera** (progresión, economía SC, bloqueos y recompensas) y **Modo Libre** (30 autos y 56 pistas abiertos para practicar sin alterar el progreso ni otorgar SC/XP).
- **Economía STAGEMETRY CREDITS (SC) con anti-duplicado:**
  - Registro `claimedRewards` por clave y rango: al repetir una prueba con igual o peor resultado no se vuelve a cobrar; al mejorar medalla, posición o récord (hasta 3 mejoras de récord) se acredita **únicamente la diferencia**.
  - Bonificaciones por carrera limpia (0 golpes), posición final en circuito (P1–P5), pruebas de licencia, obtención de licencia, eventos especiales, campeonatos y etapas del World Tour.
- **Concesionario (30 autos) y desbloqueos (`js/ui/career_ui.js`, `js/vehicles/setup.js`, `js/vehicles/garage_stats.js`):**
  - Catálogo económico progresivo en las 5 categorías (Rally, Circuito, Drift, Street, Off-Road), incluyendo **3 autos premio exclusivos** (`valois_t16_evo2`, `nordwerk_s1_e2`, `akira_gr10_lmh`).
  - Estados visuales `OWNED`, `AVAILABLE` y `LOCKED`, filtros por categoría, búsqueda, ordenamiento, vista 3D (`VER 3D`), compra directa desde el concesionario o desde el showroom 3D con modal de confirmación y notificación.
  - `GarageStats.isUnlocked()` y `setup.js` impiden equipar autos no adquiridos en Modo Carrera (salvo préstamos temporales de Licencias o Eventos con auto fijo).
- **STAGEMETRY WORLD TOUR (7 etapas):** Rally School, Club Championship, National Championship, Continental Series, World Rally Championship, Stagemetry Masters y Circuit Championship, con requisitos de licencia/etapa, restricciones de categoría y potencia, puntos, guardado de progreso y desbloqueo progresivo de las 56 pistas (incluyendo Spa-Francorchamps).
- **Centro de Licencias (C, B, A, S):** 12 pruebas reales (3 por licencia) usando los tramos y circuitos existentes con tiempos de Oro/Plata/Bronce y **préstamo temporal** de vehículo (se restaura automáticamente al volver al menú).
- **Hub Principal y barra permanente (`js/ui/menus.js`, `js/ui/career_ui.js`, `css/v6_career.css`):**
  - Barra superior fija con Nivel + barra XP, Licencia, SC, vehículo activo y selector `CARRERA / LIBRE`.
  - Acceso directo a las 10 secciones: World Tour, Garage, Dealership, World Circuits, Rally Events, License Center, Championships, Special Events, Tuning Workshop y Driver Profile (edición de nombre/nacionalidad, historial de compras, estadísticas, acceso `F10` y reinicio con confirmación).
- **Pantalla post-carrera (`js/stages/stage_builder.js`):** desglose de SC y XP ganados, subida de nivel, carrera limpia, diferencia vs récord, nuevos desbloqueos (autos/pistas/licencias) y botón contextual para seguir a la próxima fecha del World Tour o volver a Licencias.
- **Compatibilidad y guardado (`05_PARTIDAS_GUARDADAS/save_manager.js`, `01_MODOS_DE_JUEGO/modo_carrera.js`, `js/game/special_events.js`, `js/game/championship.js`, `sw.js`):**
  - `save_manager.js` reemplazó los 11 IDs legados por el snapshot completo v6 en `save_01.txt` (exportación/importación).
  - Corregido el ID legado `opel_manta_400` en `special_events.js` → `akira_apex_86`.
  - Caché PWA actualizada a `stagemetry-pwa-v600`.

## v6.0.1 — SAVE DATA, PLAYER IDENTITY & OFFICIAL CREDITS
*Base: `Stagemetry_v6_0_Career.zip` (conserva todo el sistema Career Edition, economía SC, concesionario, World Tour, licencias, físicas y optimizaciones).*

- **Sistema completo de SAVE DATA (`05_PARTIDAS_GUARDADAS/save_manager.js`):**
  - **Guardado automático persistente:** `localStorage` con *debounce* (`380 ms`), deduplicación por hash y estados `SAVED` / `SAVING` / `ERROR` (con indicador permanente en la barra superior). Se dispara tras compras, créditos, carreras, desbloqueos, campeonatos, medallas, licencias, cambios de perfil, ajustes, cambio de sección y al salir/ocultar la pestaña (`visibilitychange`, `pagehide`, `beforeunload`). Manejo de errores `QuotaExceededError` y JSON corrupto.
  - **Esquema versionado (`gameId: "stagemetry"`, `saveVersion: 1`, `gameVersion: "6.0"`):** exportación mediante `Blob` como `Stagemetry_SaveData_YYYY-MM-DD.json` (solo datos: perfil, economía, garaje + setup, progresión, estadísticas + historial de carreras, récords y ajustes; sin assets 3D ni audio).
  - **Importación validada (`LOAD SAVE DATA`):** `<input type="file">` compatible con PC, Android e iOS. Valida `gameId`, `saveVersion`, créditos/XP no negativos, licencias, IDs reales de los 30 autos y 56 pistas y rangos de setup. Muestra vista previa del perfil, pide confirmación obligatoria y crea automáticamente un backup antes de reemplazar la partida actual.
  - **Migración legado (`save_01.txt`) sin inventar datos:** soporta `save_01.txt` (v4/v5 y v6.0 interino) recuperando solo récords, nombre, nacionalidad, dificultad y autos válidos. Se corrigió también `js/game/career.js` (`migrateIfNeeded`) para no fabricar créditos SC ni XP durante migraciones.
  - **Copias de seguridad (`BACKUP CURRENT SAVE` / `RESTORE BACKUP`):** avisa antes de sobrescribir un backup válido existente y pide confirmación con resumen antes de restaurar.
  - **Interfaz `STAGEMETRY — SAVE DATA MANAGEMENT`:** accesible con `F10`, desde `Driver Profile`, desde el chip de estado de la barra superior y desde `Ajustes → SAVE DATA`. Distingue partida actual, último guardado automático, archivo importado y backup.
- **Créditos oficiales (`js/ui/credits_ui.js`, `css/v6_credits_save.css`):** accesible desde el menú principal (barra superior `Créditos` + tarjeta `11 CREDITS` en el Hub) y `Ajustes → CRÉDITOS`. Reconoce oficialmente a **VALENTINO LORENTI** (`CREATED & DEVELOPED BY`, `GAME DESIGN`, `PROGRAMMING & DEVELOPMENT`) y **STAGEMETRY** (`VISUAL DIRECTION`).
- **Créditos musicales ampliables (`js/audio/music_credits.js`):** registro central verificado con los metadatos oficiales de YouTube Music:
  - `TRACK 01`: **458 ITALIA** — **DXCD77** (`℗ 2025 DXCD77`) · `https://music.youtube.com/watch?v=mp4Mrsy4yHk`
  - `TRACK 02`: **BACK TO HOUSE** — **SLXMY, DXCD77** (`℗ 2024 DXCD77`) · `https://music.youtube.com/watch?v=QYkx4CxWiKU`
  - Incluye enlaces externos (`target="_blank" rel="noopener noreferrer"`) y aviso de que la atribución no equivale a licencia de distribución.
- **Banner *Now Playing* estilo NFS Underground 2 (`js/audio/music_player.js`):** aparece en la esquina inferior izquierda al entrar desde la pantalla de título (`Enter` o clic) y al cambiar de pista, con ecualizador animado, título y artista (usando `MusicCredits`, corrigiendo el artista de `458 ITALIA` a `DXCD77`).
- **Setup exportable (`js/vehicles/setup.js`):** expuesto `GarageSetup.setSetup()` para restaurar la puesta a punto al importar SAVE DATA.
- **Caché PWA (`sw.js`):** `stagemetry-pwa-v601`.

## v6.0.2 — Rediseño limpio del Menú y Hub Principal
- **Cabecera única (de 12 pestañas + doble barra a 5 pestañas):** `js/ui/menus.js`, `js/ui/career_ui.js` y `css/v6_career.css` fusionaron las dos barras superiores en una sola con el logo `STAGEMETRY` (botón a Inicio), **5 secciones principales** (`Inicio`, `Correr`, `Garaje`, `Perfil`, `Ajustes`) y un bloque compacto a la derecha con `SC · LIC · LVL` (con microbarra XP) + el chip de estado `SAVED / SAVING / ERROR`. Se eliminó la repetición del nombre del auto arriba.
- **Hub Principal despejado (`INICIO`):** reemplazada la grilla de 11 tarjetas duplicadas por **un único botón rojo principal** (`CONTINUAR` / `JUGAR` según tu tour, copa o modo activo) y **3 accesos rápidos** (`Modos de carrera`, `Licencias` con progreso hacia la siguiente, y `Concesionario` con aviso dorado cuando te alcanza para comprar un auto nuevo), dejando el fondo 3D del auto libre para girar.
- **Sub-barras contextuales:** aparecen solo dentro de cada grupo (`Correr` → `World Tour / Rally / Circuitos / Copas / Eventos / Licencias / Contrarreloj` + switch `CARRERA / PRÁCTICA LIBRE`; `Garaje` → `Mis Autos / Concesionario / Taller`; `Perfil` → `Resumen / Récords / Licencias / Save Data` inline). Se quitaron los botones redundantes `← HUB` en los encabezados internos y se recuerda la última pestaña visitada dentro de `Correr`.
- **Integración con el Garaje 3D (`js/vehicles/setup.js`):** agregados accesos directos a `TALLER` y `CONCESIONARIO` en la barra superior del garaje; en Modo Carrera, `MIS AUTOS` y `COLECCIÓN` ahora muestran la cantidad real de vehículos propios.
- **Teclado:** `← / →` navega entre las 5 secciones principales y `Enter` en Inicio activa el botón principal `#cr6-home-play`.
- **Caché PWA (`sw.js`):** `stagemetry-pwa-v602`.

## v6.0.3 — Reorganización profesional (`src/` + `docs/`) y pipeline de build (`dist/`)
- **Separación editable vs. producción:** todo el código fuente vive ahora en `src/`, la documentación y plantillas se movieron a `docs/` (nunca se publican), y `scripts/build.mjs` genera la carpeta `dist/` lista para subir a web.
- **Nombres unificados en inglés y sin prefijos de versión:**
  - `css/` → `src/styles/` (`base.css`, `identity.css`, `layout.css`, `theme-dark.css`, `menus.css`, `mobile.css`, `garage.css`, `career.css`, `credits-save.css`, `legacy/v54.css`, `legacy/v56.css`).
  - `audio/`, `fonts/`, `icons/` → `src/assets/` (`fonts/LICENCIA.txt` → `fonts/LICENSE.txt`).
  - `00_SISTEMA`..`04_MECANICA_Y_DANOS` → `src/data/` (`system/`, `modes/`, `cars/`, `stages/`, `mechanics/`) con archivos normalizados (`tramo_` → `stage_`, `circuito_` → `circuit_`, `notas_copiloto_` → `pacenotes_`) y `src/manifest.js` actualizado.
  - `05_PARTIDAS_GUARDADAS/save_manager.js` → `src/js/game/save_manager.js` (cargado por `loader.js` justo después de `career.js`).
  - `js/gfx/cmr2005_world_hd.js` → `src/js/gfx/world_hd.js`; `js/ui/identity_v5.js` → `src/js/ui/identity.js`.
  - Se conservaron intactas las claves internas de `localStorage` y `window.CMR` para no romper partidas guardadas ni compatibilidad.
- **Build de producción (`package.json`, `scripts/build.mjs`, `vercel.json`, `netlify.toml`):**
  - `npm run build` empaqueta todos los scripts en `dist/game.min.js` (sin source maps) y los 11 CSS en `dist/app.min.css` usando `esbuild`, reescribe las URLs de fuentes a `./assets/fonts/`, copia `three.min.js`, `manifest.webmanifest`, `assets/` y adapta `dist/index.html` y `dist/sw.js`.
  - `npm run build:obf` aplica además ofuscación ligera opcional solo sobre los módulos de carrera/UI/guardado (nunca sobre física ni render 3D) si `javascript-obfuscator` está instalado.
- **Caché PWA:** `stagemetry-pwa-v603`.

## v6.1.0 — Pantalla Dividida Local (2P arriba / abajo)
- **Motor y render dual (`src/js/core/engine.js`):** agregado `enableSplitScreen`, `disableSplitScreen`, `isSplitScreen` y `resetSplitSpawn` para instanciar `physics2`, `carVisual2`, `camera2` y `camRig2` en la misma escena. En cada frame se dibuja dos veces usando `setScissorTest(true)` (P1 arriba, P2 abajo), actualizando `SkyDome` y `HorizonWorld` antes de cada pasada. Para cuidar los FPS, se limita `pixelRatio` a `1.25` (se restaura al salir), se desactiva `castShadow` en el auto de P2 y se pausa el espejo retrovisor en cabina.
- **Cámara y cabina independientes (`src/js/core/camera.js`, `src/js/gfx/cars_hd.js`):** `_smoothUp` pasó a ser propiedad de cada instancia, se añadió `carVisOverride`, `fovBoost` (`-8°` en split-screen horizontal para evitar deformación ojo de pez) y `setCockpitViewForPass()` / `camIdOverride` para que P1 y P2 puedan alternar entre persecución, capó, parachoques y cabina sin ocultarse la cabina mutuamente.
- **Controles separados (`src/js/core/input.js`):** `setSplitMode()` y `updateSplit()` con suavizado independiente para **P1** (`W A S D`, `Espacio`, `V`, `C`, `R` o Gamepad 1) y **P2** (`Flechas`, `Shift derecho`, `Ctrl derecho` / `/`, `.` o `Numpad 0`, `Backspace` o `Numpad Enter` o Gamepad 2).
- **Física silenciosa para P2 (`src/js/core/physics_rigid.js`):** opción `silentEvents` para que el segundo auto no dispare eventos globales de cámara o audio de P1.
- **Culling dual (`src/js/stages/stage_builder.js`, `src/js/gfx/scenery_hd.js`):** terreno y vegetación evalúan la distancia respecto al jugador más cercano (P1 o P2) para evitar terreno vacío o árboles invisibles en la vista de P2.
- **Módulo y Lobby 2P (`src/js/game/split_screen.js`, `src/js/ui/split_screen_ui.js`, `src/styles/split-screen.css`):** accesible desde `Correr → 2P Local`. Permite elegir cualquier auto (los 30) y cualquier pista/circuito (las 56), clima, vueltas y activar/desactivar colisión entre P1 y P2 (2 esferas). Corre siempre en modo libre (sin afectar Modo Carrera, SC, XP ni récords), sin rivales IA, ni Flashback, ni controles táctiles, ni repetición. Incluye HUD doble compacto con barra de progreso compartida y modal de ganador con Revancha.
- **Caché PWA (`src/sw.js`):** `stagemetry-pwa-v610`.

## v6.1.1 — Corrección de salida de Pantalla Dividida y HUD 2P idéntico al 1P
- **Bug de HUD pegado en el menú (`src/js/ui/menus.js`, `src/js/game/split_screen.js`, `src/js/vehicles/setup.js`, `src/js/stages/stage_builder.js`, `src/js/gfx/photo_mode.js`):**
  - Al salir al menú desde `Pausa → Ajustes → SALIR AL MENÚ` (`doExitSet`), `SplitScreen.stop()` no se llamaba, dejando el HUD 2P y el modo `PRÁCTICA LIBRE` pegados sobre el Hub. Ahora `SplitScreen.stop()` se ejecuta en `doExitSet`, `openTitleScreen`, `openMain(..., false)` y como red de seguridad dentro de `renderMainMenu()` siempre que no estés en `Ajustes` desde pausa.
  - Al abrir `Ajustes` desde la pausa 2P, `#cmr-ss-hud` se oculta por completo (`setMenuHidden(true)`) en lugar de quedar visible detrás.
  - Bloqueadas las teclas `G`, `P`, `N` y `F8` (Modo Foto, que se oculta también en la pausa 2P) mientras hay una carrera 2P activa para no romper el viewport dividido.
- **HUD 2P unificado con la UI oficial 1P (`src/js/ui/hud.js`, `src/js/game/split_screen.js`, `src/styles/split-screen.css`):**
  - `CustomHud` ahora expone `drawDialTo()` y `drawMinimapTo()` reutilizando el mismo cuentavueltas analógico dual-dial (RPM segmentado, marcha gigante, KM/H, arcos de gas/freno, turbo BAR) y el mismo radar GPS circular (mostrando también el marcador del otro jugador) en ambas mitades, escalados de forma proporcional.
  - Cabeceras superiores reutilizan exactamente `.cr-bcast-stage`, `.cr-bcast-tag`, `.cr-bcast-name`, `.cr-ss-plate` y `.cr-bcast-timer` (con acento rojo para P1 y celeste para P2), más una única barra de progreso compartida con bandera a cuadros en el divisor central.
  - Semáforo de largada compactado (`.ss-cd-mode`) para que `LARGADA` no se corte sobre el divisor central.
- **Lobby `2P Local` (`src/js/ui/split_screen_ui.js`):** corregido el espaciado de `Cámara / Reset` (`C / R` y `. / BACK` ahora agrupados a la derecha), agregadas vistas previas de ambos autos y del tramo, y `color-scheme: dark` en los desplegables.
- **Caché PWA:** `stagemetry-pwa-v611`.

## v6.1.2 — Optimización de rendimiento (CPU, GPU, GC y Pantalla Dividida)
- **`src/js/core/engine.js`:**
  - `Engine.getContext()` ahora devuelve un único objeto `_ctxApi` cacheado con *getters* vivos (en lugar de crear un objeto nuevo y ~25 closures en cada una de las ~15–20 llamadas por frame), eliminando miles de asignaciones por segundo y micro-tirones de GC.
  - Reutilizado el objeto `_framePayload` en `Events.emit("engine:frame", _framePayload)`.
  - Eliminada la llamada duplicada a `track.query(physics.pos.x, physics.pos.z)` por frame en rally y mantenido `lastTrackInfo` actualizado cada cuadro.
  - En Pantalla Dividida (`2P`): desactivado el doble render del *shadowMap* en un mismo frame (ahora se actualiza a 30 Hz en una sola pasada y P2 reutiliza el mismo mapa, restaurando `autoUpdate` al salir), tope de física a `120 Hz` (`maxSubsteps: 4`) para no correr 480 pasos/s entre dos autos, y creación de `carVisual2` con `{ noLights: true }`.
- **`src/js/gfx/cars_hd.js`:** soporte para `opts.noLights` (`mainSpot`, `lowBeamGlow`, `brakeGlow`, `backfireLight`) para que el auto de P2 conserve carrocería y cabina HD sin sumar 4 luces dinámicas extra ni forzar recompilación de shaders al entrar/salir de 2P.
- **`src/js/game/storage.js`:** caché en memoria `memCache` para `readJson()` (excluyendo los *ghosts* grandes), invalidada automáticamente en `writeJson`, `clearChampionship`, `resetAll` y `savedata:loaded`. Elimina ~60+ lecturas `localStorage.getItem` + `JSON.parse` por segundo durante la conducción y acelera menús (Mundial/Récords/Concesionario).
- **`src/js/core/camera.js`:** detección de túneles (`trackQuery` ×3) muestreada cada 3 frames cuando no estás cerca de un túnel (e instantánea dentro/cerca de túneles o al inicializar), reduciendo ~66 % las consultas espaciales de cámara.
- **`src/js/ui/hud.js`:** eliminado `ctx.shadowBlur = 10` en la aguja de RPM (reemplazado por un halo vectorial liviano) y cacheados los gradientes `createRadialGradient` del fondo del dial y del cono GPS por contexto y tema (beneficia tanto 1P como los 2 diales + 2 radares en 2P).
- **`src/js/stages/stage_builder.js`:** cacheados los nodos `#cmr-stage-prog-fill` y `#cmr-stage-prog-pin`, omitiendo escrituras DOM cuando el porcentaje no cambia y evitando los 3 `getElementById` legados cuando `CustomHud` está activo.
- **`src/js/game/circuit_ai.js`:** filtro *broad-phase* (`|dx| < 6.5 && |dz| < 6.5`) antes de crear los arrays de colisión de 2 esferas contra el jugador.
- **`src/js/gfx/lite_mode.js`:** `cullPass()` ahora considera también la posición de P2 en pantalla dividida para no ocultar utilería/carpas visibles en la mitad inferior.
- **Caché PWA:** `stagemetry-pwa-v612`.

## v6.1.3 — Corrección de selección y previsualización de vehículos
- **Sincronización real con el motor 3D (`src/js/game/career.js`):**
  - `syncSelectedCarWithEngine()` ahora actualiza también `ctx.physics.spec`, `ctx.carVisual` y `StudioShowroom` (antes solo cambiaba `CarSpecs.setSelectedId`, dejando el auto no comprado o del arranque cargado en la pista).
  - En `setGameMode()` se eliminó el chequeo muerto que impedía restaurar el auto en 3D al pasar de Práctica Libre a Modo Carrera, se limpia la previsualización activa (`GarageSetup.clearPreview()`) y se conserva el auto equipado real del jugador (`p.selectedCarId`) en lugar de forzar siempre `ownedCars[0]`.
  - `launchTourEvent()` ahora sincroniza el auto del motor antes de cargar la etapa.
- **Previsualización separada del equipamiento (`src/js/vehicles/setup.js`):**
  - Entrar a `Taller` / `Puesta a punto` / `Reparación 3D` ya no equipa automáticamente el auto que estabas mirando o sobre el que pasaste el mouse; siempre edita tu auto equipado.
  - `selectCar(carId, forceLoan, silent)` devuelve `true`/`false` según haya sido aceptado y admite modo silencioso para evitar toasts en sincronizaciones internas.
  - Doble clic en miniatura, `Enter` en showroom y `g2-sr-confirm` solo cierran/equipan si `selectCar()` tuvo éxito. `Enter` dentro de `setup`/`service` solo cierra sin cambiar de auto.
  - `openForCar(carId)` (`VER 3D` desde Concesionario) ahora respeta el auto pedido en lugar de sobrescribirlo con el equipado al abrir `open("showroom")`.
  - `close()` ahora llama inmediatamente a `syncStudioCar(false)` para revertir la vista previa sin esperar al siguiente cuadro, y `schedulePreviewCar()` se cancela al cambiar de pestaña.
- **Verificación en todos los lanzamientos (`src/js/ui/career_ui.js`, `src/js/ui/menus.js`, `src/js/game/championship.js`):**
  - `World Circuits`, `Tramo rápido / Contrarreloj` y `Campeonato` sincronizan `engine.physics`/`carVisual` con el auto válido antes de largar.
  - `launchEvent()` ahora usa préstamo temporal también en Modo Libre para no pisar permanentemente el auto elegido del jugador.
  - El botón `EQUIPAR` del concesionario solo muestra la notificación si `selectCar()` devolvió `true`.
- **Caché PWA (`src/sw.js`):** `stagemetry-pwa-v613`.

## v6.1.4 — Optimización profunda de Pantalla Dividida (2P) y vistas previas 3D en el lobby
- **Rendimiento GPU/CPU en Pantalla Dividida 2P:**
  - **Sombras dinámicas desactivadas por defecto en 2P (`src/js/core/engine.js`, `src/js/game/split_screen.js`, `src/js/ui/split_screen_ui.js`):** elimina la 3ra pasada completa de escena por frame (con botón **SOMBRAS DINÁMICAS 2P** en el lobby por si querés activarlas a 512 px / 15 Hz). Al salir de 2P se restauran `shadowMap.enabled`, `autoUpdate`, `castShadow` y `mapSize` originales.
  - **Resolución inicial y DRS automático en 2P (`src/js/core/engine.js`):** `pixelRatio` inicial acotado a `0.90` (`0.78` en monitores QHD/4K o calidad Baja) y escalador dinámico propio de 2P que baja hasta `0.62` si los FPS caen debajo de 46 y vuelve a subir hasta `1.0` si se sostienen sobre 57 FPS (con *cooldown* de 3 s).
  - **Protección contra `VisualFX.applyQuality` (`src/js/gfx/visual_fx.js`, `src/js/core/engine.js`):** `enforceSplitGfx()` evita que un `resize` o `closeMain` pise el tope de resolución o las sombras de 2P. También se omiten el glare solar DOM y el snap de luz cuando no hay sombras.
  - **Ocultamiento de cabinas 3D (93 mallas) fuera de 1ra persona (`src/js/gfx/cars_hd.js`):** en 2P ambos autos ocultan y pausan `cockpitCtrl` en cámaras exteriores y `setCockpitViewForPass()` apaga la cabina en la pasada del rival cuando uno juega en cabina y el otro en persecución.
  - **Culling dual-frustum de terreno y bosques (`src/js/gfx/scenery_hd.js`, `src/js/stages/stage_builder.js`):** en 2P se reactivó el *frustum culling* evaluando **ambas** cámaras (`_cullFrustum` || `_cullFrustum2` y `_tileFrustum` || `_tileFrustum2`) con distancias ajustadas (`420 m` vegetación, `120 m` suelo/pasto, `520 m` terreno) y niebla suavemente más densa para ocultar el recorte.
  - **Alivio de efectos y animaciones secundarias:** helicóptero de TV oculto y pausado en 2P (`tv_helicopter.js`), emisión de partículas volumétricas reducida al 40 % en cuadros alternos (`particles_fx_hd.js`), lluvia/nieve a cuadros alternos (`weather.js`), animaciones de utilería/público escalonadas 1 de cada 3 frames (`stage_builder.js`), y dimensiones de viewport cacheadas (`viewW`/`viewH`).
  - **HUD 2P más liviano (`src/js/game/split_screen.js`):** dirty-check en nodos DOM cada 2 frames, diales analógicos a ~20 Hz y radares GPS a ~10 Hz por jugador (escalonados), con dibujado inicial inmediato al largar.
- **Miniaturas 3D reales fuera del Garaje (`src/js/vehicles/setup.js`, `src/js/ui/split_screen_ui.js`, `src/js/ui/career_ui.js`):**
  - Expuesto `GarageSetup.requestThumbs(scopeEl)` para que el renderizador bajo demanda de miniaturas 3D funcione también con el garaje cerrado (Lobby 2P y Concesionario), reemplazando las siluetas SVG planas por las imágenes 3D reales con `{ noLights: true }`.
  - Agregados botones `◀` / `▶` junto a cada selector de auto en `2P Local`.
- **Semáforo 2P en barra horizontal (`src/styles/split-screen.css`):** `#cmr-countdown.ss-cd-mode` ahora se dibuja en una única franja horizontal fina sobre la línea divisoria central (50 %) para no tapar el auto de P1 ni el arco de P2.
- **Caché PWA (`src/sw.js`):** `stagemetry-pwa-v614`.

## v6.1.5 — Corrección de público enterrado/detrás de muros, carteles y 2P en HD
- **Público y comisarios a ras del suelo (`src/js/stages/stage_builder.js`, `crowd_rig.js`, `stage_props_hd.js`, `activity_hubs_hd.js`, `iconic_rally_fx.js`, `rural_life_hd.js`, `world_hd.js`):**
  - En `getTerrainHeight()`, fuera de `locHW + 0.35 m` dentro de la banquina (`shoulderW = 2.5 m`) ahora se devuelve `Math.max(shY, tY)` para que el arranque de una ladera nunca quede por encima de la altura consultada.
  - Eliminados los descuentos negativos que enterraban las piernas (`-0.25`, `-0.22`, `-0.16`, `-0.14`, `-0.06`, `-0.04`) porque en `CrowdRig` `y = 0` ya coincide con la suela del calzado (`HIP_Y 0.78 = 0.39 + 0.39`).
  - Añadido muestreo de 5 puntos (`safeFootY` / `sampleFootY`) al colocar y al huir/volver para que ambos pies apoyen sobre pendientes sin hundirse, y validación de pendiente en 4 ejes (`±X`, `±Z`).
- **Público fuera de muros y vallas sponsor (`src/js/stages/stage_builder.js`, `stage_props_hd.js`, `iconic_rally_fx.js`, `activity_hubs_hd.js`):**
  - `isInWallZone(x, z, pad)` ahora recorre las celdas vecinas dentro de `pad` (antes solo miraba 1 celda y fallaba en los bordes de `CLEAR_CELL`).
  - `buildLowStoneWalls()` ahora registra los muretes bajos de piedra en `wallGrid`.
  - Las vallas sponsor de salida/meta (`stage_props_hd.js`) se elevan a su altura correcta sobre el terreno (ya no quedan hundidas 55 cm), se descartan en pendientes extremas, se registran en `reserveClear` y `isBlockedByBoard()` evita colocar espectadores dentro o tapados justo detrás de ellas.
  - `addZoneGrandstandCrowd()` desplaza la primera fila de `locHW + 2.35` a `locHW + 3.65` y se amplió el margen `inWallZone` a `2.6 m`.
- **Carteles derribados apoyados en el terreno real (`src/js/stages/collisions.js`):** `updateBreakables()` ahora consulta la elevación real del terreno en `(b.pos.x, b.pos.z)` en lugar de usar la cota vieja `b.y` del borde de pista, evitando que los carteles (`VELOX OIL`, etc.) queden clavados en diagonal dentro de la ladera.
- **Pantalla dividida 2P en HD (`src/js/core/engine.js`, `split_screen.js`, `split_screen_ui.js`):**
  - Eliminado el reescalado agresivo por defecto (`0.78–0.90` → `0.62`) que hacía ver borroso el modo 2P.
  - Nuevo selector **RESOLUCIÓN 2P** en el lobby con 3 opciones: **HD (NÍTIDO)** (por defecto, `1.0×`–`1.25×` nativo sin DRS), **AUTO** (arranca en `1.0×`–`1.15×` y solo baja hasta `0.85×` si cae por debajo de 34 FPS) y **RENDIMIENTO** (`0.80×`).
  - Niebla forzada en 2P suavizada de `0.0033` a `0.0027`, manteniendo intactas todas las optimizaciones que no quitan nitidez (culling *dual-frustum*, cabinas ocultas fuera de 1P, sombras OFF por defecto con toggle, sin helicóptero, partículas al 40 %, clima a 30 Hz, animaciones escalonadas y física 120 Hz).
- **Caché PWA (`src/sw.js`):** `stagemetry-pwa-v615`.

## v6.1.6 — Animación fluida y reactiva de público/personas en Pantalla Dividida (2P)
- **Eliminado el doble recorte de FPS en 2P (`src/js/stages/stage_builder.js`):** en `v6.1.4` los controladores de público, fotógrafos, eventos, hubs y comisarios se ejecutaban 1 de cada 3 cuadros (`splitAnimTick % 3`), lo que al sumarse al LOD interno de `CrowdRig` (`% 3`) bajaba la animación a 1 de cada 9 cuadros (~5–6 FPS) y además provocaba cámara lenta por el tope `Math.min(0.05, dt)` en `activity_hubs_hd.js` y `rural_life_hd.js`. Ahora corren en todos los cuadros, con la misma fluidez que en modo individual.
- **Reacción a P1 y P2 (`src/js/gfx/crowd_rig.js`, `rally_photographers.js`, `rally_events_hd.js`, `rural_life_hd.js`):** antes el público, fotógrafos y comisarios solo medían distancia y miraban al auto de P1, por lo que al alejarse P2 (> 140 m) toda la gente en su pantalla quedaba congelada o invisible. Ahora cada espectador, fotógrafo, comisario (bandera amarilla / señal de alto), fauna y auto civil evalúa la distancia a **ambos** jugadores y reacciona al más cercano (incluyendo mirar, animar, sacar fotos y apartarse). Al resolverlo dentro de `CrowdRig.animateCrowd`, quedan cubiertos todos los públicos del juego (rally, largada/meta, laderas de Copina/Turini, hubs de actividad y tribunas de circuitos).
- **Caché PWA (`src/sw.js`):** `stagemetry-pwa-v616`.

## v6.2.0 — Rompibles en 2P, rediseño del lobby 2P y clima desacoplado (`Hora × Clima`)
- **Objetos rompibles en Pantalla Dividida (`src/js/gfx/safety_tape_hd.js`, `src/js/stages/stage_builder.js`, `src/js/stages/collisions.js`):**
  - `SafetyTapeHD.update()` ahora evalúa el *bounding box* orientado y los golpes contra estacas de **ambos** autos (`phys` y `physics2`), de modo que P2 también corta cintas rojas/blancas y mallas naranjas al atravesarlas.
  - `stage_builder.js` reasigna también `setColliderQuery` a `ctxRef.physics2` al recargar un tramo con 2P activo.
  - `collisions.js` omite emitir `physics:impact` cuando `phys.silentEvents` es verdadero para que P2 no sacuda la cámara de P1 al derribar un cartel.
- **Clima desacoplado `Hora × Clima` (`src/js/stages/stage_data.js`, `weather.js`, `place_light.js`, `sky_dome.js` y consumidores GFX/Audio):**
  - Dos ejes independientes: **Hora** (`DÍA`, `ATARDECER`, `NOCHE`) × **Clima** (`DESPEJADO`, `NUBLADO`, `NEBLINA`, `LLUVIA`, `TORMENTA`, `NEVADO`, `NEVANDO`), conservando los 6 IDs legados (`day`, `sunset`, `overcast`, `rain`, `snowfall`, `night`) como alias canónicos retrocompatibles (y `blizzard` como alias de `storm`).
  - **`NEVADO` seco:** cubre pista, vegetación, carteles y horizonte de nieve sin lluvia ni nieve cayendo (sin paraguas ni gotas/copos en parabrisas).
  - **`NEBLINA`:** bruma densa con faros automáticos en cualquiera de las 3 horas del día.
  - **`TORMENTA` unificada:** una sola intensidad fuerte (en tramos normales: lluvia intensa inclinada por viento + relámpagos + más volumen de lluvia/viento; en tramos de nieve como Suecia: ventisca fuerte con nieve densa, viento y niebla).
  - **Precipitación en ambas pantallas (2P):** `WeatherSystem.syncForCamera(cam)` se invoca antes de cada pasada en `engine.js` para centrar la caja de lluvia/nieve y la oclusión de túneles en P1 y P2 por separado.
  - **Propagación completa:** `sky_dome.js`, `place_light.js`, `stage_builder.js`, `visual_fx.js`, `horizon_world.js`, `stage_props_hd.js`, `urban_city_hd.js`, `cars_hd.js`, `cockpits_hd.js`, `particles_fx_hd.js`, `iconic_rally_fx.js`, `rally_photographers.js`, `circuit_details_hd.js`, `circuit_ai.js`, `rally_events_hd.js`, `tv_helicopter.js` y `sound_engine.js`.
  - **Selectores en 1P, Pausa y Modo Foto:** carrusel de Rally (`menus.js`) en 2 filas compactas (`SENTIDO`/`AUTO`/`HORA` y `CLIMA`), menú de Pausa con chips separados `HORA` y `CLIMA [K]`, y Modo Foto (`photo_mode.js`) con botones de Hora y Clima.
- **Rediseño del lobby `2P Local` (`src/js/ui/split_screen_ui.js`, `src/styles/split-screen.css`):**
  - Eliminados todos los `<select>` nativos y el espacio vacío inferior: grilla de 3 columnas a altura completa con listas internas scrolleables.
  - Tarjetas P1 y P2 con filtros de categoría (`TODOS`, `RALLY`, `CIRC`, `DRIFT`, `STREET`, `OFF`), vista previa 3D ampliada con `◀ / ▶`, KPIs, 3 barras de rendimiento (`ACELER.`, `MANEJO`, `VELOCIDAD`), lista scrolleable con estado de scroll preservado y grilla compacta de controles.
  - Tarjeta de Escenario con pestañas por país (`StageCarousel.COUNTRY_TABS`), tarjeta con póster real, cinta de entorno, superficie efectiva, distancia y tiempo oro, selectores separados de `HORA` y `CLIMA`, `VUELTAS` en circuitos y fila compacta de `RESOLUCIÓN` / `COLISIÓN` / `SOMBRAS`.
- **Caché PWA (`src/sw.js`):** `stagemetry-pwa-v620`.

## v6.2.1 — Corrección de lluvia en 2P, limpiaparabrisas y parabrisas en primera persona
- **Lluvia fluida en pantalla dividida y más rápida (`src/js/stages/weather.js`):**
  - Eliminado el salto de cuadros en 2P (`onFrame._ssSkip`) que reducía a la mitad los FPS de la lluvia/nieve.
  - Si P1 entra a un túnel mientras P2 sigue afuera, la precipitación continúa actualizándose en lugar de congelarse.
  - Aumentada la velocidad de caída (`54 m/s` lluvia normal, `78 m/s` tormenta), el largo de trazo (`1.45 m` / `2.15 m`) y el arrastre por velocidad del auto (`0.45×`), con `depthWrite: false`.
  - Zona de exclusión alrededor de la cabina (`r < 1.5 m`, `y < 5.6 m`) para que no caigan gotas *dentro* del habitáculo en vista de primera persona.
- **Limpiaparabrisas en tiempo real (`src/js/gfx/cars_hd.js`, `src/js/core/engine.js`):**
  - `updateVisuals()` ahora recibe `frameDt` (con fallback a `performance.now()`) y avanza `wiperPhase` en radianes por segundo (`10.2 rad/s` lluvia normal, `15.5 rad/s` tormenta, `6.8 rad/s` nieve, `10.2 rad/s` ventisca) para no ralentizarse cuando bajan los FPS en 2P.
  - Ampliado el ángulo de barrido de `1.15` a `1.50 rad` para despejar mejor la línea de visión.
- **Parabrisas en primera persona (`src/js/gfx/cockpits_hd.js`):**
  - Reemplazado el plano genérico de `wsMesh` (que flotaba dentro de la cabina con ángulo fijo `0.56` y sobresalía de los pilares A) por un trapecio exacto alineado a `aBot`/`aTop` debajo del parasol.
  - Aumentada la resolución de la textura de `256×128` a `512×256` en PC (`256×128` en móvil), con gotas y estelas proporcionales y translúcidas (atenuadas de noche), gradiente de borde cacheado, `dt` real acumulado sin cámara lenta, pivotes de barrido alineados a las escobillas 3D y desvanecimiento dentro de túneles.
- **Caché PWA (`src/sw.js`):** `stagemetry-pwa-v621`.

## v6.2.2 — Luces del Jugador 2 idénticas a las del Jugador 1 en Pantalla Dividida
- **Faros reales para P2 (`src/js/core/engine.js`):** en `enableSplitScreen()` se quitó `{ noLights: true }` al crear `carVisual2` para que el Jugador 2 tenga exactamente las mismas luces que el Jugador 1 (`mainSpot`, `lowBeamGlow`, `brakeGlow` y `backfireLight`, sin `castShadow` para cuidar los FPS). También se sincroniza `carVisual2.setLightPod(...)` al instante con el estado de P1 / `autoLights` del clima (antes quedaba apagado porque el clima se aplicaba antes de crear `carVisual2`).
- **Paridad en cámara, túneles y sombras (`src/js/gfx/cars_hd.js`, `src/js/core/engine.js`):**
  - En `updateLightIntensities()` se fuerza `mainSpot.castShadow = false` cuando está activo 2P (evita un shadowMap extra de 1024×1024 en ULTRA y mantiene ambos autos idénticos).
  - En `setLightPod()` P2 consulta `camRig2` en lugar de `camRig` para que la cámara en cabina de P1 no oculte los haces volumétricos ni destellos traseros de P2.
  - Se guarda `lastTrackInfo2` en `engine.js` y `cars_hd.js` lo usa para detectar si P2 está dentro de un túnel de forma independiente a P1.
- **Tecla `L` y menú de Pausa (`src/js/vehicles/setup.js`):** `toggleRallyLights()` ahora enciende y apaga también los faros de `carVisual2`.
- **Luces de túneles y torres de circuito por cámara (`src/js/stages/stage_builder.js`, `src/js/gfx/circuit_details_hd.js`, `src/js/core/engine.js`):** antes de cada pasada en 2P (`Pass 1` y `Pass 2`) se sincronizan `StageManager.syncTunnelLights()` y `CircuitDetailsHD.syncLightsForCamera()` (actualizado para soportar climas nocturnos compuestos como `night_rain` y `night_storm`).
- **Materiales/reflejos (`src/js/gfx/visual_fx.js`):** `upgradeCarMaterials()` ahora se aplica también a `carVisual2` al entrar a 2P y al cambiar clima o calidad.
- **Caché PWA (`src/sw.js`):** `stagemetry-pwa-v622`.

## v6.2.3 — Espectadores en bengalas y corrección de `iconic_rally_fx.js`
- **Bug crítico en `src/js/gfx/iconic_rally_fx.js`:** `isInClearFn` se llamaba dentro de `pushHillFan()` sin estar declarada, lanzando `ReferenceError` apenas terminaba de colocarse el primer grupo de bengalas y abortando toda la carga de público de laderas (día y noche), linternas, fogatas, banderas, drones y el loop `update()` de las bengalas. Declaradas `isInClearFn` y `isDryFn` desde `opts`.
- **Bengalas sostenidas por personas reales (`src/js/gfx/iconic_rally_fx.js`, `src/js/gfx/crowd_rig.js`):**
  - `addFlareAt()` ahora valida terreno, distancia a pista, muros, agua y pendiente, añade el tubo físico de la bengala y genera un espectador con `flareHold: true` en ese mismo punto (en la capa de día o de noche según corresponda).
  - `CrowdRig` incorpora la pose `flareHold` (brazo derecho en alto agitando suavemente la bengala) y sincroniza la posición del tubo, el brillo y el aura con la mano derecha real en cada frame (`flareObj`), con `noFlee: true` para que la bengala no quede separada ni flotando.
  - En pantalla dividida 2P, la visibilidad, el humo y las luces `PointLight` rojas de las bengalas ahora evalúan la distancia al jugador más cercano (P1 o P2).
- **Potes de humo en horquillas (`src/js/gfx/rally_events_hd.js`):** cada pote de humo (`smokeFlares`) ahora suma hasta 2 espectadores alentando detrás y valida la distancia contra P1 y P2 en pantalla dividida.
- **Caché PWA (`src/sw.js`):** `stagemetry-pwa-v623`.

## v6.2.4 — Corrección de navegación y retorno desde el Garaje
- **Retorno limpio a Inicio (`src/js/vehicles/setup.js`, `src/js/ui/menus.js`, `src/js/ui/career_ui.js`):**
  - `GarageSetup.open()` y `openForCar()` ahora aceptan `returnTo` / `returnOnConfirm` / `preserveReturn`, y `close()` acepta `confirmed` / `skipReturn`.
  - Al entrar a **Garaje** (o **Taller**) desde la barra superior (por ejemplo `Inicio → Perfil → Garaje`), al confirmar/equipar un auto o salir vuelve directo a **Inicio (`home`)** sin parpadear ni redirigir a `Perfil`, `Ajustes`, `Récords` o `Save Data`.
  - Al entrar desde botones contextuales dentro de una carrera (`CAMBIAR VEHÍCULO` / `PUESTA A PUNTO` en Rally o Copas, menú de Pausa o Service Park de Campeonato), sigue volviendo exactamente a esa pantalla o reanudando la carrera.
  - Al entrar desde **Concesionario** (`VER 3D` o `Mis Autos`), salir con `SALIR`/`ESC` vuelve al Concesionario, mientras que confirmar/equipar un auto lleva a **Inicio**.
  - Al abrir el **Concesionario** desde el botón interno del Garaje (`close({ skipReturn: true })`), evita el doble render.
- **Otros detalles de navegación corregidos:**
  - `ESC` dentro del Garaje en Modo Carrera (`MIS AUTOS`) ahora sale en una sola pulsación cuando estás en la pestaña inicial (`activeTab === openedTab`), en lugar de pasar primero por `MARCAS`.
  - `CAMBIAR VEHÍCULO` (Rally), `CAMBIAR AUTO` (Copas), `GARAJE` (Pausa) y la tecla `G` ahora abren directo en `MIS AUTOS` en Modo Carrera.
  - La tecla `G` ya no abre el Garaje encima de la pantalla de título, la pantalla de carga ni la cuenta regresiva.
  - `TALLER DE REPARACIÓN 3D` en Pausa ahora llama a `closePause(true)` para no despausar un instante la carrera antes de abrir el taller.
  - Expuestos `isMainOpen()`, `isTitleOpen()`, `isPauseOpen()`, `isCountdownActive()` y `getActiveSection()` en `window.CMR.Menus`.
- **Caché PWA (`src/sw.js`):** `stagemetry-pwa-v624`.

## v6.2.5 — Desactivado el cambio de clima en pista (`K`) y en el menú de Pausa
- **Tecla `K` eliminada (`src/js/stages/weather.js`):** se quitó el listener `keydown` de `KeyK` para que no se pueda cambiar el clima ni la hora del día mientras se conduce o en menús (los métodos `apply`, `next`, `nextTime` y `nextCondition` siguen disponibles en `window.CMR.WeatherSystem` para eventos especiales, selección previa y Modo Foto).
- **Menú de Pausa limpio (`src/js/ui/menus.js`):** eliminados los chips `HORA` (`#btn-pz-time`) y `CLIMA [K]` (`#btn-pz-weather`), sus variables asociadas y sus listeners de clic. La hora y el clima se eligen antes de largar el tramo (carrusel de Rally y lobby 2P).
- **Textos de ayuda y controles (`src/js/ui/menus.js`, `src/js/stages/stage_builder.js`, `src/data/system/instructions.js`):** quitadas las referencias a la tecla `K` en Ajustes → Controles, `#controls-help`, el encabezado del selector legado y `instructions.js`.
- **Caché PWA (`src/sw.js`):** `stagemetry-pwa-v625`.

## v6.2.6 — Corrección de terreno, huecos y objetos flotantes en túneles
- **Recorte acotado en galerías anti-aludes (`src/js/stages/stage_builder.js`):** reemplazada la condición sin tope `sLatG * openSG > -1.0` por un límite lateral estricto (`cn.dist < tunnelHW + 1.8`) para no borrar la ladera lejana del lado abierto en tramos con `avalanche_gallery` (Col de Turini, Värmland, Yuzawa, etc.).
- **Recorte alineado con casco y portales (`src/js/stages/stage_builder.js`):** ajustados `portalCutU`, `bodyCutPadU` y los radios laterales al tamaño real de celda (`CELL_W`) para que no se eliminen triángulos lejos de las bocas; ensanchado el casco exterior del túnel (`outHW = tunnelHW + 6.8`, hombros elevados) y el cabezal del portal (`headHW = tunnelHW + 6.4..7.2`) para sellar cualquier rendija en celdas de `5–7,5 m`.
- **Muro lateral del portal y contrafuerte de galería (`src/js/stages/stage_builder.js`):** `topProf` ahora muestrea la altura del terreno en el lado de la montaña (`z = 2..7`) en lugar de la calzada exterior (`z = -7.4`), con transición suave de `8 m` desde el cabezal hacia la ladera. Corregido el signo del contrafuerte `mtnButt` en la entrada de `avalanche_gallery` para quedar del lado montaña en ambos extremos.
- **Transición suave del terreno y cero objetos flotantes (`src/js/stages/stage_builder.js`):** en `getRawTerrainElevation()` se calcula primero `baseElev` y se funden suavemente los flancos a lo largo de un margen de `18 m` antes/después de cada boca, elevando el techo solo detrás del portal y eliminando los saltos verticales bruscos (`0.55`/`0.35`). Además, se registran las celdas recortadas en `cutTerrainCells` para que `hasTerrainTileAt()` devuelva `false` sobre cualquier hueco y se asegura la inclusión del último punto del spline (`pts[pts.length - 1]`) en `tileSet`.
- **Caché PWA (`src/sw.js`):** `stagemetry-pwa-v626`.

## v6.2.7 — Nuevos temas en el menú, soporte Cloudflare Pages y mejoras de producción
- **Nuevas pistas musicales (`src/assets/audio/music/`, `src/js/audio/music_credits.js`, `src/js/audio/music_player.js`):**
  - Agregados `space_attack.mp3` (**SPACE ATTACK** — Trickert) y `underground.mp3` (**UNDERGROUND** — Trickert) con sus respectivos enlaces de YouTube Music y atribución `℗ 2026 Trickert` en Créditos (4 temas en total).
  - Arranque aleatorio (`Math.floor(Math.random() * PLAYLIST.length)`) al iniciar `MusicPlayer` para rotar la canción del menú.
- **Headers para Cloudflare Pages (`src/_headers`, `scripts/build.mjs`):**
  - Creado `src/_headers` con cabeceras de seguridad (`X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`), `Cache-Control: no-cache` en `/`, `/index.html`, `/sw.js` y `/manifest.webmanifest`, `must-revalidate` en `app.min.css` y `game.min.js`, y `immutable` (1 año) en `three.min.js`, `/assets/fonts/*`, `/assets/icons/*` y `/assets/audio/*`. `build.mjs` lo copia automáticamente a `dist/_headers`.
- **Hasheo de `.mp3` en producción (`scripts/build.mjs`):**
  - Al compilar, `build.mjs` renombra cada `.mp3` dentro de `dist/assets/audio/music/` a `<sha256-12>.mp3` y reemplaza las rutas en el bundle JS antes de la ofuscación/minificación (manteniendo los nombres originales en `src/` y actualizando automáticamente el hash de caché del Service Worker cuando cambie cualquier pista).
- **Bloqueo disuasivo solo en producción (`scripts/build.mjs`):**
  - Inyectado `prodGuard` únicamente en `dist/game.min.js` para bloquear clic derecho (excepto en `INPUT`/`TEXTAREA`) y los atajos `F12`, `Ctrl/Cmd + U`, `Ctrl/Cmd + S`, `Ctrl/Cmd + Shift + I/J/C` y `Cmd + Option + I/J/C/U`, sin bucles `debugger;` y dejando `src/` intacto para depurar en local.
- **Caché PWA (`src/sw.js`):** `stagemetry-pwa-v627`.

## v6.2.8 — Nuevos logos/favicon, SEO completo y corrección de audio en celular
- **Logos, favicon e íconos PWA (`Logos.zip`):**
  - Integrado `src/assets/og-banner-v2.jpg` (`1200×630`) para vistas previas en Facebook, WhatsApp, X y Discord, y `src/assets/logo-wordmark-v2.svg` (`925×314`) como logotipo oficial en la pantalla de título (`src/js/ui/menus.js`).
  - Generados los íconos versionados (`-v2` para invalidar la caché `immutable` de 1 año en Cloudflare Pages y el Service Worker) desde el isotipo vectorial de `Fondo Transparente.svg` con la estética de `Fav Icon.png`: `favicon-32-v2.png`, `apple-touch-icon-v2.png`, `icon-192-v2.png`, `icon-512-v2.png`, `icon-maskable-512-v2.png` y `src/favicon.ico` (16/32/48 px). Actualizados `src/index.html` (incluyendo el logo del boot screen), `src/manifest.webmanifest`, `src/sw.js` y `scripts/build.mjs`.
- **SEO técnico (`src/index.html`, `src/robots.txt`, `src/sitemap.xml`, `src/_headers`, `scripts/build.mjs`):**
  - Configurados `<link rel="canonical" href="https://stagemetry.com/" />`, meta `description`, `keywords`, `author`, `robots`, `application-name`, Open Graph completo (`og:url`, `og:image`, `og:image:secure_url`, `1200×630`, `og:locale:alternate`), Twitter Card `summary_large_image`, datos estructurados `JSON-LD` (`schema.org/VideoGame`) y bloque `<noscript>` descriptivo.
  - Creados `src/robots.txt` y `src/sitemap.xml` (copiados automáticamente a `dist/` junto con `favicon.ico` y `_headers`), y añadidas sus cabeceras de caché en `src/_headers`.
- **Sonido en celular dentro del tramo (`src/js/audio/sound_engine.js`):**
  - Reemplazado el listener único `{ once: true }` de `pointerdown` por listeners persistentes (`pointerdown`, `touchstart`, `touchend`, `click`, `keydown`) que reanudan `AudioContext` siempre que esté en `suspended`/`interrupted`, con buffer silencioso de desbloqueo y `navigator.audioSession.type = "playback"` (para iOS Safari 17+).
  - Reanudación automática en `visibilitychange`, `pageshow`, `focus`, al salir de pausa/menú y con reintento espaciado en `onFrame`.
  - En móvil: `latencyHint: "playback"` (evita cortes/underruns), `ConvolverNode` estéreo de 1,35 s desactivado en todos los niveles de calidad (se mantiene el eco corto de 64 ms), `engineShaper.oversample = "none"`, filtro pasa-altos a `85 Hz` + subgrave atenuado (`0.55×`) + limitador más suave (`-6 dB`, `ratio 8`) para que los subgraves inaudibles no aplasten el motor en parlantes de teléfono, y capas ambientales actualizadas 1 de cada 2 cuadros acumulando `dt`.
  - `syncWorldAudioGate()` ahora cachea `lastWorldSilent` para no llamar a `speechSynthesis.cancel()` ni `setTargetAtTime()` 60 veces por segundo cuando el estado no cambió.
- **Caché PWA (`src/sw.js`):** `stagemetry-pwa-v628`.

## v6.2.9 — Logotipo oficial en toda la UI y cache-busting estricto en producción
- **Logotipo vectorial oficial (`src/assets/logo-wordmark-v3.svg`, `viewBox="4 18 916 276"`):**
  - **Pantalla de arranque (`src/index.html`):** reemplazado el `<img>` externo (`icon-192-v2.png`) y el texto `STAGE METRY` por el logotipo SVG oficial **inline** (render instantáneo en 0 ms, sin posibilidad de ícono roto ni texto `alt` cortado).
  - **Pantalla de título y barra superior (`src/js/ui/menus.js`, `src/styles/base.css`, `src/styles/career.css`):** actualizado `buildChronoWordmarkSvg()` a `logo-wordmark-v3.svg` (con respaldo de texto ante error) y reemplazado el texto `Stage metry` de la barra superior (normal y en pausa) por el logotipo oficial (`34 px` en PC / `24 px` en móvil).
  - **Créditos (`src/js/ui/credits_ui.js`, `src/styles/credits-save.css`):** reemplazada la versión fija `v6.0` por lectura dinámica de `window.CMR.version` (`v6.2.9`), sustituido el texto `STAGEMETRY` por el logotipo oficial y evitado el doble scroll al mostrarse embebido en Ajustes (dejando visibles las 4 pistas: `458 ITALIA`, `BACK TO HOUSE`, `SPACE ATTACK` y `UNDERGROUND`).
  - **Garaje (`src/js/vehicles/setup.js`, `src/styles/garage.css`):** sustituido el texto `STAGEMETRY` de la cabecera del garaje por `logo-wordmark-v3.svg` junto a `GARAJE // ARCHIVO`.
  - Actualizado `window.CMR.version` por defecto en `src/js/core/loader.js` a `6.2.9` para el modo desarrollo.
- **Corrección de caché mezclada en Cloudflare Pages (`scripts/build.mjs`, `src/sw.js`, `src/index.html`):**
  - `build.mjs` ahora calcula `buildHash` antes de generar `dist/index.html` y anexa `?v=<hash>` a `app.min.css` y `game.min.js` (y a `CORE_ASSETS` en `dist/sw.js`), impidiendo que el navegador mezcle un `index.html` nuevo con un `game.min.js` viejo de la caché.
  - `src/sw.js` ahora usa `fetch(req, { cache: "no-cache" })` para `.js`/`.css` y descarta cualquier respuesta `text/html` al cachear archivos estáticos o de código (evita que el fallback SPA de Cloudflare Pages envenene la caché de imágenes, fuentes o scripts).
  - `src/index.html` recarga automáticamente una sola vez cuando un Service Worker nuevo toma el control (`controllerchange`) sobre un cliente que ya tenía una versión previa.
- **Caché PWA (`src/sw.js`):** `stagemetry-pwa-v629`.

## v6.2.10 — Progreso de tramos al salir al menú, contexto en pausa y premio de Copas
- **Contexto protegido al abrir Ajustes en pausa (`src/js/ui/menus.js`, `src/js/stages/stage_builder.js`):**
  - `openMain()` ahora ejecuta `Career.restoreLoanedCarIfNeeded()` y `Career.clearContext()` únicamente cuando `!cameFromRace`, evitando perder la fecha activa de World Tour, Licencias o Eventos Especiales al entrar a Ajustes o Controles móvil en medio de un tramo.
  - Si el jugador confirma **SALIR AL MENÚ** desde Ajustes (`btn-set-exit`), ahí sí se limpia el contexto y se restaura el auto prestado.
  - El botón **MENÚ** de la pantalla de llegada (`btn-fin-home`) ahora llama explícitamente a `openMain("home", false)`.
- **Avance y persistencia del próximo tramo (`src/js/ui/menus.js`, `src/js/stages/stage_builder.js`, `src/js/game/career.js`):**
  - `selStageId` ahora se persiste en `localStorage` (`cmr04_v2_last_stage`) y se actualiza al siguiente tramo desbloqueado al dispararse `stage:finish` en carreras rápidas y contrarreloj (sin pisarlo al correr World Tour, Licencias o Eventos Especiales).
  - `loadNextStage()` ahora usa `Menus.getNextUnlockedStageId()` (orden del carrusel, respetando tramos desbloqueados en Modo Carrera y separando rally de circuitos) y sincroniza `selStageId`.
  - `career.js` guarda también `context` en `lastRewardReport` para distinguir con precisión el cierre de la última fecha de un tour o evento.
- **Botón `IR A MANEJAR` coherente en Ajustes (`src/js/ui/menus.js`):** ahora prioriza retomar el World Tour o la Copa en curso (igual que el botón principal de Inicio) antes de lanzar Tramo Rápido.
- **Premio final de Copas (`src/js/game/championship.js`):** `championship:finished` ahora se emite directamente en `onStageFinish()` al terminar el último tramo (con guardia `state.finishEmitted` para no duplicarlo en `showFinalPodium()`), evitando perder el premio de cierre si se sale sin abrir el podio.
- **`.gitignore` y versión:** agregados `.vercel/`, `.wrangler/` y `.env*`; versión y caché PWA actualizadas a **`6.2.10`** (`stagemetry-pwa-v6210`).

## v6.2.11 — Limpieza de configuraciones de hosting en desuso
- **Archivos eliminados:** quitados `vercel.json` y `netlify.toml` de la raíz del proyecto (el hosting activo es Cloudflare Pages con `src/_headers`).
- **Documentación (`README.md`):** actualizada la estructura de archivos y la sección de despliegue para Cloudflare Pages.
- **Versión y caché PWA:** actualizadas a **`6.2.11`** (`stagemetry-pwa-v6211`).

## v6.2.12 — Citroën C3 Rally2 (Santino Rossi) y agradecimientos en Créditos
- **Nuevo vehículo Rally2 (`src/data/cars/rally/citroen_c3_rally2_rossi.js`, `src/manifest.js`):**
  - Añadido **Citroën C3 Rally2** (`S. Rossi / M. Baucero`, AWD 1.6L Turbo, `310 HP`, `1230 kg`, `~198 km/h`), desbloqueado desde el inicio tanto en partidas nuevas como en migraciones de `career.js`.
  - Marca y emblema `CITROËN` registrados en `src/js/vehicles/garage_stats.js`.
- **Livery y geometría 3D procedural (`src/js/gfx/c3_rossi_livery.js`, `src/js/gfx/cars_hd.js`):**
  - Modelado hatchback 5 puertas *widebody*, llantas de 16 radios negro mate, toma de techo y espejos negro mate, alerón hatchback negro mate con `GP-MOTORSPORT` y endplates `4NODOS`, ópticas frontales divididas (DRL LED arriba + doble chevrón negro mate), tercera luz de stop roja, un solo escape redondo oscuro izquierdo y todos los sponsors oficiales en `CanvasTexture` de alta resolución **exclusivamente sobre este vehículo** (sin modificar ningún tramo ni otro auto).
  - Números oficiales conservados fielmente: **`49`** en ambas ventanillas laterales traseras (con banderas de Argentina, `S. Rossi` / `M. Baucero`) y **`78`** en el portón trasero.
  - Lateral derecho con patrón geométrico espejado y **todos los textos/logos legibles de izquierda a derecha**.
- **Créditos (`src/js/ui/credits_ui.js`, `src/styles/credits-save.css`):**
  - Añadido el arreglo extensible `SPECIAL_THANKS` y `renderSpecialThanksSection()` entre `.crd-roles` y `renderMusicSection()`, agradeciendo a **Santino Rossi** por su apoyo y la colaboración con su vehículo oficial (**sin sponsors del auto en créditos**).
- **Aislamiento verificado:** ningún archivo de escenarios (`stage_builder.js`, `stage_props_hd.js`, `scenery_hd.js`, `circuit_details_hd.js`, `rally_events_hd.js`, `safety_tape_hd.js`, `activity_hubs_hd.js` ni `src/data/stages/`) fue modificado.
- **Versión y caché PWA:** actualizadas a **`6.2.12`** (`stagemetry-pwa-v6212`).

## v6.2.13 — Marca ficticia Lumière y sufijo extensible de colaboradores (`| Nombre`)
- **Etiqueta extensible `collab` (`src/js/core/registry.js`):** `registerCar()` ahora soporta el campo opcional `collab` (o `featuredBy`), conserva `baseName` y formatea automáticamente `name` como `"Nombre Auto | Colaborador"` en toda la interfaz (garaje, concesionario, inicio, menú de pausa, buscador y pantalla dividida).
- **Colaboraciones etiquetadas:**
  - `AKIRA A70 KUROKAZE TURBO` → **`AKIRA A70 KUROKAZE TURBO | StGarage`** (`src/data/cars/drift/akira_a70_kurokaze.js`).
  - `LUMIÈRE C3 RALLY2` → **`LUMIÈRE C3 RALLY2 | Santino Rossi`** (`src/data/cars/rally/lumiere_c3_rally2_rossi.js`).
- **Marca ficticia IP-safe (`LUMIÈRE`):**
  - Renombrado `citroen_c3_rally2_rossi.js` a `lumiere_c3_rally2_rossi.js` (`id: "lumiere_c3_rally2_rossi"`, `brand: "LUMIÈRE"`, emblema de volante `lumiere_d`).
  - Eliminada la entrada `CITROËN` de `src/js/vehicles/garage_stats.js` (actualizada `LUMIÈRE`), actualizado `src/manifest.js`, `src/js/gfx/cars_hd.js`, `src/js/gfx/c3_rossi_livery.js` (emblema frontal negro mate de rombo Lumière) y `src/js/ui/credits_ui.js`.
  - `src/js/game/career.js` migra automáticamente cualquier `citroen_c3_rally2_rossi` previo a `lumiere_c3_rally2_rossi` y lo mantiene desbloqueado desde el inicio.
- **Versión y caché PWA:** actualizadas a **`6.2.13`** (`stagemetry-pwa-v6213`).

## v6.2.14 — Next-Gen Vehicle 3D Realism Overhaul
- **Nuevo módulo modular `src/js/gfx/car_profiles_hd.js`:**
  - **Calibración visual de postura y suspensión (sin alterar `physics_rigid.js`):** calcula el hundimiento estático real (`evalStaticSag`) por vehículo y ajusta `bodyOffsetY`, `archWellR` y `archCenterY` para eliminar el efecto de camioneta/auto flotando — Rally pasa de ~600 mm a ~195–205 mm de despeje y ~98 mm de luz de pasarrueda; Circuito ~62–70 mm / ~36–40 mm; Drift ~74 mm / ~34 mm (con camber visual negativo); Street ~95–108 mm / ~46–54 mm; Off-Road/Dakar ~335–365 mm / ~140–145 mm.
  - **Siluetas orgánicas diferenciadas:** perfiles multi-punto específicos para `hyper_mid`, `coupe_gt` (992, GT3 de capó largo, R35, etc.), `hatch` (C3 Rally2, AE86 liftback, etc.), sedanes/coupés clásicos (`73 RS`, `R34`, `E46`, `Impreza`) y `offroad`/`raid`.
  - **Ópticas 3D multi-elemento:** faros delanteros con carcasa oscura hundida, reflectores cromados, proyectores dobles, cejas/anillos DRL LED, intermitentes ámbar y lente exterior curva transparente (`slim_led`, `gt_angular`, `round_classic`, `twin_round`, `modern_split`, `rally_pro`); pilotos traseros diferenciados (`lightbar_continuous`, `quad_round`, `segmented_led`, `c_shape_rally`, `classic_block`) con lentes tintadas curvas.
  - **Detalles exteriores en geometría:** relieves 3D del capó (power dome), tomas de aire, cierres metálicos de competición, sellos negros de cintura de ventanilla, manijas 3D, líneas de separación de puertas, tapa de combustible embutida y molduras de baúl (con LOD reducido en IA y móviles de gama baja).
- **Carrocería y materiales PBR (`src/js/gfx/cars_hd.js`, `visual_fx.js`, `lite_mode.js`):**
  - `buildSculptedExtrude` ampliado con mayor densidad de bisel en PC (`bevelSegments: 5`, `steps: 10`), hombros convexos (`shoulderBulge`) y cintura orgánica (`cokeWaist`).
  - Pintura automotriz con **`MeshPhysicalMaterial` y `clearcoat`** (Three.js r128) en PC para acabados `gloss` y `satin`, y `MeshStandardMaterial` para `matte`; `visual_fx.js` respeta `userData.targetEnvInt` para no pisar acabados mate/satinado; `lite_mode.js` degradando `MeshPhysicalMaterial` vía `isMeshStandardMaterial`.
  - Fibra de carbono 2×2 twill `256×256` con `bumpMap` procedural y cristales con `clearcoat` en PC.
  - Guardabarros alineados al ancho de vía real (`22` segmentos en PC) y color de pinzas de freno por modelo.
- **Decals curvos sin bordes flotantes (`src/js/gfx/c3_rossi_livery.js`):** `noseDecal` y `tgDecal` del *Lumière C3 Rally2* ahora usan geometría curva (`createCurvedPlane`) y los decals laterales acompañan el tumblehome del vidrio.
- **Garaje, miniaturas y fallback (`src/js/vehicles/setup.js`, `src/js/core/car_visual_base.js`):**
  - `buildStudioFakePhys` usa el `sag` estático real por vehículo para coincidir 1:1 con la pista; piso oscuro satinado y luces balanceadas en estudio; miniaturas con `upgradeCarMaterials`.
  - Fallback `car_visual_base.js` mejorado con casco biselado (`ExtrudeGeometry`).
- **Versión y caché PWA:** actualizadas a **`6.2.14`** (`stagemetry-pwa-v6214`).

## v6.2.15 — Corrección de altura 4×4, camber negativo, relieve de capó y decals laterales
- **Postura de 4×4 (`src/js/gfx/car_profiles_hd.js`):** movida la rama `offroad` / `isRaid` por encima de `street` / `spec.isStreet` en `computeStance()` (y añadidos paréntesis explícitos en la condición de circuito) para que `sierra_canyon_4x4` y `warwick_highland_d110` mantengan su despeje correcto (`335 mm` / `140 mm` de arco) en lugar de quedar bajos como autos de calle (`108 mm`).
- **Signo del camber estático (`src/js/gfx/cars_hd.js`):** corregido el signo de `staticCamber` en `updateVisuals()` (`(-staticCamber + camberBend) * (vis.isLeft ? 1 : -1)`) para que el camber negativo incline la parte superior de las ruedas hacia adentro (drift y circuito) y no hacia afuera.
- **Relieve de capó sin textura duplicada (`src/js/gfx/car_profiles_hd.js`):** el *power dome* ahora usa pintura lisa (`m.paint`) en lugar de `m.top` (evita estirar/repetir el livery completo del capó sobre la pieza) y se omite en `c3_rossi` para no tapar el logo `vial RG`.
- **Inclinación de decals del Lumière C3 Rally2 (`src/js/gfx/c3_rossi_livery.js`):** aplicada rotación en orden `"YXZ"` (`rotation.x = -0.30`) a los decals de ventanilla trasera (`49`) y pilar C para que acompañen la caída hacia el techo (*tumblehome*) en ambos lados en lugar de inclinarse hacia adelante/atrás.
- **Versión y caché PWA:** actualizadas a **`6.2.15`** (`stagemetry-pwa-v6215`).

## v6.2.16 — Fase 3: Vidrios en menú, física de salto, A70 StGarage fiel, espejos/retrovisor y carrocerías separadas
- **Corrección de autos sin vidrio al volver al menú (`src/js/gfx/cars_hd.js`, `src/js/vehicles/setup.js`):** `updateVisuals()` ahora evalúa `isStudioCar`, `inPhotoNow` y `isMenuNow` antes de ocultar `cabGlassMesh` en modo cabina, y `setup.js` pasa `"studio"` como `camIdOverride` en garaje, miniaturas y reparación. Aumentada la opacidad/tinte del vidrio (`0.50` PC / `0.42` móvil) para mayor lectura sobre el fondo oscuro.
- **Física de salto (`src/js/core/physics_rigid.js` — conducción con 3–4 ruedas intacta):**
  - Al coronar rasantes (`groundedNow <= 2`), se reduce la rigidez de cabeceo (`0.22×`–`0.44×`) para no clavar la trompa.
  - En el aire: leve alivio de gravedad (`~0.88×`), conservación de inercia natural, control sutil de cabeceo con acelerador/freno y estabilización suave de rolido.
  - Al aterrizar: absorción vertical progresiva sin rebote pogo y menor pérdida brusca de velocidad horizontal.
- **Akira A70 Kurokaze Turbo | StGarage (`src/js/gfx/car_bodies/a70_kurokaze.js`, `src/data/cars/drift/akira_a70_kurokaze.js`):** reconstrucción dedicada fiel a las fotos reales (marca ficticia `AKIRA`): gris grafito mate (`#2C2F34`) sin *flares* negros, capó grafito brillante con *clearcoat*, *power bulge* alto y 4 lamas extractoras por lado, *nose panel* gris satinado (`#3B3F46`), faros *sleepy-eye* con LED blancos, franja continua DRL/ámbar, intercooler de aluminio y 2 ductos bajos, cabina *fastback* de 4 esquinas con pilar B grueso y limpiaparabrisas trasero, alerón *ducktail*/*whale-tail* bajo fijo, pilotos ahumados/rubí de 3 piezas, patente argentina `TWI 464`, gancho rojo, escape único de titanio quemado izquierdo, *spats* con remaches y llantas bronce satinado apagado (`#7C6244`) con tapa central `ST` y pinzas gris oscuro.
- **Espejos laterales y retrovisor (`src/js/gfx/cockpits_hd.js`, `src/js/gfx/cars_hd.js`):**
  - Retrovisor interior subido a `512×128` en PC (`256×64` móvil) con relación exacta `4.0` (sin estiramiento), `far = 165` y actualización **cada frame** en HIGH/ULTRA (cada 2 en MEDIUM, cada 3 en móvil).
  - Nuevos espejos laterales izquierdo y derecho en vivo dentro de cabina 1P (`192×128`, alternando 1 por frame en PC HIGH/ULTRA).
  - Espejos exteriores esculpidos por estilo (`a70_retro`, `rally_wrc`, `gt3_aero`, `street_sleek`, `offroad_box`) con vidrio reflectante real.
- **Carrocerías separadas para los 31 vehículos (`src/js/gfx/car_bodies/`):** 7 módulos aislados (`registry.js`, `a70_kurokaze.js`, `rally.js`, `circuit.js`, `drift.js`, `street.js`, `offroad.js`) con cabinas exactas de 4 esquinas (corrige techos encogidos y pilares sueltos), sin `shoulderBulge`/`cokeWaist` desfasados respecto a las puertas, y sin el *power dome* genérico flotante de `car_profiles_hd.js`.
- **Versión y caché PWA:** actualizadas a **`6.2.16`** (`stagemetry-pwa-v6216`).

## v6.2.17 — Corrección de arcos de rueda en Rally/Off-Road, Subaru/Audi y A70 StGarage
- **Arcos de rueda y altura lateral real (`src/js/gfx/car_profiles_hd.js`, `src/js/gfx/cars_hd.js`):**
  - Añadido `floorDrop` por defecto para Rally (`0.22`) y Off-Road (`0.18` raid / `0.16` 4×4), sincronizado `floorDrop`/`floorY` y `bodyBounds.minY` desde `stanceV2`, y ajustado `targetGap` (`72 mm` en Rally, `112–115 mm` en Off-Road). Los arcos de rueda y *flares* dejan de sobresalir por encima del capó y el baúl en todos los vehículos de Rally y Off-Road.
  - La parrilla de 4 faros auxiliares (`podGroup`) ahora muestrea la altura real del capó vía `CarBodies.sampleHoodPt()` para apoyarse al ras sin hundirse.
- **Subaru Impreza WRC '98 (`hoshino_kaze_wrc98`) y Audi Sport Quattro S1 E2 (`nordwerk_s1_e2`):**
  - Ambos pasan a paragolpes trasero del color de la carrocería (azul en Subaru, blanco en Audi) en lugar del bloque amarillo sólido.
  - **Subaru (`rally.js`):** silueta GC8 2 puertas más estilizada y capó más plano, pilares más finos, dos extractores laterales en el capó y tapas de antiniebla WRC en el paragolpes frontal.
  - **Audi (`rally.js`, `cars_hd.js`):** capó horizontal y trompa cuadrada, guardabarros *widebox* traseros y delanteros con ductos de refrigeración, parrilla frontal negra continua con listones, panel trasero oscuro, alerón E2 biplano (plano superior blanco + plano inferior amarillo) y faldón en cuña anclado a `floorY` real.
- **Akira A70 Kurokaze Turbo | StGarage (`src/js/gfx/car_bodies/a70_kurokaze.js`, `registry.js`, `cars_hd.js`):**
  - **Transparencia corregida:** invertido el *winding* de `buildHoodPatch` (`a, c, b, b, c, e`) para que las normales del capó y el *nose panel* apunten hacia arriba (`+Y`).
  - **Aro flotante corregido:** `embZ` ahora usa interpolación real `npZ0 + (npZ1 - npZ0) * 0.55` en lugar de `(npZ0 + npZ1) * 0.55`.
  - **Trasera y frente sin clipping:** los pilotos traseros Mk3 de 3 piezas, el panel central y la patente **`TWI 464`** se posicionan estrictamente por fuera de `rearMesh` y `rBump`; el intercooler y los ductos frontales por fuera de `fBump`.
  - **Acabado grafito mate real:** todos los materiales de `a70_kurokaze.js` usan conversión sRGB→Lineal (`CB.lin`), `matte` pasa a `roughness: 0.78 / metalness: 0.08`, se eliminó el pilar B duplicado (`customBPillar: true`), se ajustaron los *spats* traseros al paragolpes, se añadieron laterales envolventes al *ducktail* y tornillos bronce oscuro en las llantas.
- **Versión y caché PWA:** actualizadas a **`6.2.17`** (`stagemetry-pwa-v6217`).

## v6.2.18 — Corrección crítica de guardado al cruzar meta y retiro de patente en A70 StGarage
- **Error crítico al terminar tramos de Rally (`src/js/stages/stage_builder.js`):**
  - Corregido `ReferenceError: progEl is not defined` (y `pinEl`) dentro de `onFrame()` al cruzar la meta de cualquier tramo punto-a-punto (rally). Como `stageFinished = true` se asignaba antes de esa línea, la pantalla de llegada igual se abría 1,1 s después, pero el error abortaba la ejecución antes de emitir `stage:finish`, impidiendo guardar récords, créditos SC, XP, ghost, ni avanzar el **World Tour**, **Licencias**, **Eventos Especiales** o **Copas de Rally**.
  - Las actualizaciones visuales del HUD de meta (rally y circuito) ahora usan `onFrame._pEl` / `onFrame._pinEl` dentro de un `try/catch` independiente antes de emitir `stage:finish`, de modo que un fallo visual nunca pueda bloquear el guardado.
  - Reset de `onFrame._lastPct` en `resetStageStateUI()` y de `finishBrakeTimer` en `closeFinishModal()`.
  - El botón **REPETIR** (`btn-fin-retry`) ahora conserva el contexto en pruebas de **Licencia** y **Eventos Especiales**.
- **Guardado inmediato al terminar o volver al menú (`stage_builder.js`, `menus.js`, `career.js`, `championship.js`):**
  - `SaveManager.saveNow(false)` ahora se ejecuta inmediatamente después de `stage:finish` (rally y circuito) y al salir al menú principal (`!cameFromRace`), eliminando el margen de espera de 380 ms del debounce.
  - Asegurado `Array.isArray(p.tourProgress.results)` en `career.js` y `fromRace = false` explícito en `championship.js` y `stage_builder.js` al volver a menús.
- **Akira A70 Kurokaze Turbo | StGarage (`src/js/gfx/car_bodies/a70_kurokaze.js`, `registry.js`):** retirada la patente trasera `TWI 464` (y su marco), dejando el paragolpes trasero limpio.
- **Versión y caché PWA:** actualizadas a **`6.2.18`** (`stagemetry-pwa-v6218`).

## v6.2.19 — Calibración firme de física de saltos (Opción D — WRC)
- **Física de saltos (`src/js/core/physics_rigid.js` — conducción con 3–4 ruedas intacta):**
  - **Gravedad aérea y carga aerodinámica:** reemplazado el alivio aéreo de `0,88×` (que hacía flotar el auto en `v6.2.16`) por gravedad aérea firme (**`1,28×`** en ascenso y **`1,22×`** en descenso), **`50%`** de *downforce* en el aire (`70%` con 1 rueda apoyada) y amortiguación aerodinámica vertical en ascenso (`1,15 × vel.y`).
  - **Despegue sin efecto trampolín:** amortiguación progresiva de `vel.y` al despegar sobre `3,8 m/s` (factor `0,38` del excedente, techo `5,8 m/s`), suavizado del `bumpStop` al subir una rampa (`vel.y > 0,5`), tope de `vComp` en `±7,5 m/s` y filtrado del primer frame de contacto (`w.prevContact`) para eliminar picos de derivada a 240 Hz.
  - **Aterrizaje plantado:** absorción vertical desde `airTime > 0,16 s` (`vel.y < -2,0`, factor `0,48` en impactos fuertes / `0,58` en moderados) con `landingSettleTimer` mínimo de `0,28 s` y `rebBoost = 1,65`.
- **Versión y caché PWA:** actualizadas a **`6.2.19`** (`stagemetry-pwa-v6219`).

## v6.2.20 — Patrocinador Kamikaze Drift Team, créditos actualizados y corrección integral del Lumière C3 Rally2
- **Patrocinador oficial Kamikaze Drift Team:**
  - **Créditos (`src/js/ui/credits_ui.js`, `src/styles/credits-save.css`):** nueva sección extensible `OFFICIAL PARTNERS & SPONSORS` con tarjeta destacada de **Kamikaze Drift Team** y botón directo a su Instagram (`https://www.instagram.com/kamikazedriftteam?lqvp=MTI2cHp1dDdrOXA3cQ==`).
  - **Pantalla de título (`src/js/ui/menus.js`, `src/styles/theme-dark.css`):** insignia discreta `SPONSOR OFICIAL · KAMIKAZE DRIFT TEAM` en el pie (enlace en pestaña nueva sin disparar el inicio del juego).
  - **Pistas (`src/js/gfx/stage_props_hd.js`, `src/js/gfx/circuit_details_hd.js`):** valla publicitaria HD (`512×192`, `anisotropy = 4`) en las zonas de largada/llegada de todos los tramos de rally y bloque en las fascias de todos los circuitos (incluyendo Spa).
- **Créditos `SPECIAL THANKS & SUPPORT` (`src/js/ui/credits_ui.js`, `credits-save.css`):** confirmada la presencia de **Santino Rossi** (`Lumière C3 Rally2`) y añadido **StGarage** (`Akira A70 Kurokaze Turbo | StGarage`) con borde de acento bronce. Sin sponsors del auto de Rossi en créditos ni escenarios.
- **Corrección integral del livery del Lumière C3 Rally2 | Santino Rossi (`src/js/gfx/c3_rossi_livery.js`, `cars_hd.js`, `car_bodies/rally.js`):**
  - Separación de grupos de material (`splitExtrudeSideGroups`) en `frontGeo` y `rearGeo` para aplicar `sideMat` en el lado izquierdo (`+X`) y `sideMatR` en el derecho (`-X`), corrigiendo el guardabarros y cuarto trasero invertidos en el lado derecho.
  - Conservación de resolución completa (`2048×512` lateral / `1024×1024` capó) en PC para textos nítidos.
  - Re-alineación de arcos de rueda, `DAVANTI`, `autorace`, `vial RG` y patrocinadores bajos en `drawSideLivery` respecto a `floorY = -0,02`.
  - Corrección de orientación vertical (`scale(1, -1)`) en `createHoodTex()` para que `vial RG` y la marca superior del capó se lean derechos desde el frente.
  - Desactivada la parrilla/intercooler por defecto (`hideDefaultGrille: true`) y adelantado `noseDecal` fuera de `fBump` para eliminar *clipping*.
  - Portón trasero dividido en panel superior (`78`, `LOOM FOREST VILLAGE`, `tecnomyl`, `TECKART`) y paragolpes inferior (`RUS`, bandas blancas y triángulos violetas) por fuera de `rearMesh` y `rBump`, más pilotos traseros 3D redondeados conectados a `brakeMat` y `revMat`.
  - Corregido el orden de rotación (`YXZ`) de `rgDecal` (`rossi AUTOMOTORES`) para que apunte hacia arriba y atrás en la luneta, alineado el parasol `CROSSMASTER` al ángulo real del parabrisas, y recolocado el pilar C (`ZONA RACE`, `GEA`, `Curletto`) sobre la posición real del pilar C.
  - Escape único movido al lado **izquierdo** (`+0,46`), `activeWing: null` (evita que el alerón se incline al frenar separándose de `GP-MOTORSPORT`) y colores negros convertidos a espacio lineal (`convertSRGBToLinear`).
- **Versión y caché PWA:** actualizadas a **`6.2.20`** (`stagemetry-pwa-v6220`).

## v6.2.21 — Nuevo vehículo: Bavaria E36 Drift | LarvaDrift
- **Nuevo vehículo Drift (`src/data/cars/drift/bavaria_e36_larvadrift.js`, `src/manifest.js`):**
  - Añadido **`BAVARIA E36 DRIFT | LarvaDrift`** (`brand: "BAVARIA"`, `collab: "LarvaDrift"`, RWD 3.0L I6 Turbo, `500 HP`, `1260 kg`, `~248 km/h`, `driftAssist: 1`, `hydroHandbrake: true`, `maxSteerAngle: 0.94`), desbloqueado desde el inicio tanto en partidas nuevas como en migraciones de `career.js`.
- **Carrocería 3D y livery procedural exclusivo (`src/js/gfx/car_bodies/e36_larvadrift.js`, `src/js/gfx/e36_larvadrift_livery.js`, `cars_hd.js`):**
  - Diseño fiel a las fotos reales de LarvaDrift (Córdoba, Argentina) con marca ficticia `BAVARIA`: sedán 4 puertas 90s en amarillo lima/chartreuse (`#CBD822`), gris grafito oscuro (`#2B2E33`), gris medio (`#4A4F57`) y blanco (`#F4F6F9`), sin patente delantera ni trasera.
  - **Sponsors exclusivos del vehículo** (en `CanvasTexture` HD `2048×512` lateral / `1024×1024` capó en PC, con textos legibles de izquierda a derecha en ambos lados): **`ASTUS` / `RACE DESIGN`** (laterales y capó con emblema **`A`**), **`AUTOPARTES CBA`** (parasol), **`JOMA`** (paragolpes delantero, base del parabrisas, luneta trasera y ventanilla pequeña), **`VOGGA`** y **`Magic Center`** (guardabarros delanteros), y **`@globalcarcordoba`** (pilar C blanco).
  - **Detalles 3D:** doble riñón negro mate, ópticas rectangulares ahumadas con cinta en **`X`** (`XX`), dos barras LED blancas en la toma central del paragolpes M3, *overfenders* negro mate atornillados con remaches en las 4 ruedas, molduras laterales negras, espejos amarillo lima, pilar A amarillo / B negro / C blanco, jaula antivuelco blanca (`cageColor`), alerón *ducktail* alto fijo en grafito oscuro, pilotos traseros E36 3D con franja blanca inferior, escape único izquierdo, antena corta trasera y llantas blancas mixtas (`5` radios adelante / `10` radios atrás mediante `rim.rearSpokes`).
- **Créditos (`src/js/ui/credits_ui.js`, `src/styles/credits-save.css`):** agregado **LarvaDrift** a `SPECIAL THANKS & SUPPORT` (acento amarillo lima, sin sponsors del auto).
- **Aislamiento verificado:** ningún archivo de tramos ni escenarios fue modificado; ningún sponsor del auto de LarvaDrift aparece fuera de su carrocería.
- **Versión y caché PWA:** actualizadas a **`6.2.21`** (`stagemetry-pwa-v6221`).

## v6.2.22 — Redes sociales oficiales de Stagemetry con íconos SVG
- **Créditos (`src/js/ui/credits_ui.js`, `src/styles/credits-save.css`):**
  - Añadido el arreglo extensible `SOCIAL_LINKS` y los helpers `renderSocialSection()` y `renderSocialIcons()` con íconos SVG inline (sin dependencias externas, nítidos y compatibles con modo offline/PWA) para **Instagram** (`@stagemetry`), **YouTube** (`Stagemetry`) y **TikTok** (`@stagemetry`).
  - Nueva sección **`FOLLOW STAGEMETRY`** entre `SPECIAL THANKS & SUPPORT` y `MUSIC CREDITS` (grilla de 3 columnas en escritorio, 1 columna en móvil), con enlaces en pestaña nueva (`target="_blank" rel="noopener noreferrer"`).
- **Pantalla de título y Hub principal (`src/js/ui/menus.js`, `src/js/ui/career_ui.js`, `src/styles/theme-dark.css`):**
  - Barra compacta de los 3 íconos sociales añadida en el pie de la pantalla de título (junto a la insignia del sponsor y el piloto, con `flex-wrap` y sin disparar el arranque al hacer clic) y al pie de los accesos rápidos del Hub principal (`SEGUINOS`).
- **SEO (`src/index.html`):** agregadas las 3 URLs oficiales en `publisher.sameAs` del bloque `JSON-LD`.
- **Versión y caché PWA:** actualizadas a **`6.2.22`** (`stagemetry-pwa-v6222`).

## v6.2.23 — Decals 100% adheridos a paragolpes/baúl y corrección visual en E36 LarvaDrift y C3 Rally2
- **Nuevos helpers geométricos en `src/js/gfx/car_bodies/registry.js`:**
  - `sampleProfileFaceZ()`, `evalSculptedFace()` y `buildSculptedFacePatch()` replican la matemática exacta de `buildSculptedExtrude` (perfil 2D, bisel, `taper`, `curveZ` y `tumble`) para generar parches de textura **pegados a la superficie real** con 0 mm de separación en bordes superiores, inferiores y esquinas.
  - `placePillarDecal()` orienta cualquier decal mediante base ortonormal 3D (`Matrix4.makeBasis`) exactamente sobre la cara exterior del pilar generado por `addExactPillar`, eliminando errores de signo en ángulos Euler.
- **Bavaria E36 Drift | LarvaDrift (`e36_larvadrift.js`, `e36_larvadrift_livery.js`, `car_profiles_hd.js`):**
  - **Faros duplicados eliminados:** `CarProfilesHD.getStyle()` ahora respeta `optics: { head: "skip", tail: "skip" }` y `hideDefaultHeadlights` / `hideDefaultTaillights` de `CarBodies` (y añade la entrada explícita de `bavaria_e36_larvadrift`), quitando los proyectores genéricos `rally_pro` que tapaban las ópticas ahumadas con cinta en `X`.
  - **Paragolpes delantero y trasero sin flotación:** perfiles de paragolpes más verticales estilo M3 (`frontBumperProfile` / `rearBumperProfile`), decal frontal (`JOMA` + barras LED) y trasero (`createRearBumperTex` con moldura negra y `ASTUS`) adheridos con `buildSculptedFacePatch`, y tapa de baúl (`createRearTrunkTex`) adherida a `rearProfile` con los pilotos traseros E36 3D estrictamente por fuera (sin hundirse).
  - **Pilar C alineado:** `@globalcarcordoba` ahora usa `placePillarDecal()` para correr paralelo al pilar C en ambos lados (corrige la `X` perpendicular).
  - **Emblema circular y `ASTUS` lateral:** el emblema `BAVARIA` del capó compensa la relación `sx/sz` (`scale(1, 0.42)`) para verse redondo y no ovalado; el `ASTUS` lateral se desplazó hacia atrás para que la **`S`** sea claramente visible detrás del *overfender* trasero.
  - **Interior limpio (`cars_hd.js`):** la cara interior de las puertas de los autos con livery dual (`E36` y `C3`) ahora usa `alcantaraMat` oscuro para evitar que los sponsors exteriores se vean por dentro de la cabina.
- **Lumière C3 Rally2 | Santino Rossi (`c3_rossi_livery.js`, `car_bodies/rally.js`):**
  - Paragolpes delantero y trasero con perfiles limpios (`frontBumperProfile` / `rearBumperProfile`), `noseDecal`, `tgUpper` y `tgLower` adheridos 1:1 con `buildSculptedFacePatch` (sin separación en el frente ni el portón trasero).
  - DRLs, emblema frontal **Lumière**, faros inferiores y pilotos traseros 3D anclados con `evalSculptedFace`, pilar C (`ZONA RACE`, `GEA`, `Curletto`) orientado con `placePillarDecal()`, y círculo rojo de `vial RG` en el capó compensado en proporción.
- **Versión y caché PWA:** actualizadas a **`6.2.23`** (`stagemetry-pwa-v6223`).

## v6.2.24 — Corrección de textos espejados en capó, paragolpes y portón (C3 Rally2 y E36 LarvaDrift)
- **Parches frontales y traseros (`src/js/gfx/car_bodies/registry.js`):** en `buildSculptedFacePatch()`, corregido el sentido de `xBase` (`isFront ? -hw + 2*hw*tu : hw - 2*hw*tu`) y el *winding* de triángulos (`a, b, c, b, e, c`) para que las normales sigan apuntando hacia afuera (`+Z` adelante, `-Z` atrás) y todos los textos se lean derechos de izquierda a derecha. Corrige de una sola vez:
  - **Lumière C3 Rally2 | Santino Rossi:** frente (`santinorossi.com.ar`, `GP///`, `autorace`, `rossi AUTOMOTORES`) y portón/paragolpes trasero (`78`, `LOOM FOREST VILLAGE`, `tecnomyl`, `TECKART`, `RUS`).
  - **Bavaria E36 Drift | LarvaDrift:** paragolpes delantero (`JOMA`) y trasero (`ASTUS`).
- **Capós (`src/js/gfx/c3_rossi_livery.js`, `src/js/gfx/e36_larvadrift_livery.js`):** ajustada la transformación en `createHoodTex()` de `scale(1, -y)` a `scale(-1, -y)` para compensar `uTop = 1 - (x - minX)/sx` y dejar derechos tanto **`vial RG`** (C3 Rally2) como **`ASTUS` / `RACE DESIGN`** (E36 LarvaDrift) al mirarlos de frente.
- **Versión y caché PWA:** actualizadas a **`6.2.24`** (`stagemetry-pwa-v6224`).

## v6.2.26 — Expansión de Rally (tramos reales 12,8–13,9 km) y Sistema Avanzado de Daños 3D
- **3 nuevos tramos endurance registrados con `CMR.Registry.registerStage` / `registerPacenotes`:**
  - **`pt_ss1` (`PT // SS1`) — Fafe — Pedra Sentada (Portugal, 13,7 km):** grava rápida, eucaliptos, horquillas enlazadas (`real_hairpin`), salto de Fafe (`jump`), 2 puentes y medallas 400/430/465 s.
  - **`it_ss1` (`IT // SS1`) — Monte Lerno — Micky's Jump (Italia / Cerdeña, 12,8 km):** grava rocosa estrecha, horquillas en subida y bajada, curvas que cierran (`tightens`), `Micky's Jump`, 1 puente y medallas 405/435/470 s.
  - **`uk_ss4` (`UK // SS4`) — Hafren — Sweet Lamb (Gales / UK, 13,9 km):** integrado bajo `country: "uk"` (`uk_wales_forest`), bosque denso, grava húmeda y barro (`rutDepth` alto, `gripVar` reducido), 3 puentes, 2 vados y medallas 400/430/465 s.
  - Todos construidos únicamente con segmentos nativos (`straight`, `curve`, `crest`, `jump`, `real_hairpin`, `compound`, `s_bends`, `chicane`, `kink`, `bridge`) y validados con el port de `buildParametricStage` sin autointersecciones (holgura mínima > 145 m).
- **Alta de países nuevos (`portugal` e `italy`):** añadidos en `stage_data.js` (`COUNTRIES` y perfil vertical `cRoll`), `biome_presets.js`, `stage_carousel.js` (pestañas y cintas `EUCALIPTOS` / `CERDEÑA`), `menus.js` (filtros y récords) y `manifest.js`.
- **Sistema avanzado de daños 3D conectado de punta a punta (`damage_advanced.js`, `damage.js`, `cars_hd.js`, `physics_rigid.js`, `engine.js`, `circuit_ai.js`, `championship.js`):**
  - Estado independiente por vehículo (`entityId`: `"player"`, `"ai_0"`, etc.) sin estado global compartido, sincronizado con `CMR.DamageSystem` (`getRawState`, `copyRawStateTo`, `restoreState`, `repairAll`, `repairComponent`).
  - Desprendimiento 3D real (`cars_hd.js`: `detachPart` y `setDetachedState`) para paragolpes, capó, alerón, laterales, retrovisores y las 4 ruedas, clonando mallas sin luces/cámaras, ocultando la pieza en el auto, simulando gravedad/rotación/rebote en `engine.js` con pool limitado (`24` PC / `10` Lite) y restaurando todo en `resetVisualDamage()`.
  - Deformación/descuelgue progresivo previo al desprendimiento según salud de anclajes.
  - Física de conducción (`physics_rigid.js`): integración de `damageMult.transmission` y `damageMult.overheat`, y soporte real de `w.detached` (caída de la esquina al buje, inclinación de pitch/roll, pérdida de tracción, arrastre metálico y desvío hacia el lado afectado).
  - IA (`circuit_ai.js`): daños y desprendimiento individuales por rival con reducción proporcional de `speedCap` y reinicio automático (`resetAi`).
  - HUD (`damage.js`): nuevas barras compactas `TRA` y `RAD`, alertas críticas (`RADIADOR ROTO`, `TRANSMISIÓN CRÍTICA`, `DESPRENDIMIENTO`) y ruedas perdidas punteadas en rojo en el SVG.
  - Parque de Asistencia (`championship.js`, `vehicle_state.js`, `service_zone.js`): integración de **Transmisión**, **Radiador** y reposición de piezas/ruedas desprendidas usando el presupuesto de minutos y la penalización de `10 s/min`.
- **Versión y caché PWA:** actualizadas a **`6.2.26`** (`stagemetry-pwa-v6226`).

## v6.2.27 — Paso 0: Corrección de vegetación baja y piedras enterradas (`scenery_hd.js`)
- **`src/js/gfx/scenery_hd.js`:** integrado el arreglo de `TYPE_META` y `computeGroundedMatrix` para evitar que la cobertura baja quede enterrada bajo el terreno en pendientes:
  - Marcados con `cover: true`: `pajonal`, `grassPatch`, `smallStones`, `bush`, `fern`, `heather` y `sagebrush`.
  - En `computeGroundedMatrix`, los tipos con `cover: true` ahora se apoyan en `yC - 0.04` (en lugar de `minY - max(0.25, sink)`) y se alinean completamente a la pendiente (`aF = 1.0`, manteniendo el clamp actual de `±0.55 rad`).
  - Se mantienen intactas las posiciones `x, z`, el consumo del RNG compartido `rand`, los colliders (las `smallStones` ahora coinciden visualmente con su colisión), el conteo de instancias y los draw calls (`+0` / `+0`).
- **Versión y caché PWA:** actualizadas a **`6.2.27`** (`stagemetry-pwa-v6227`) en `package.json`, `scripts/build.mjs`, `src/index.html`, `src/js/core/loader.js`, `src/js/ui/credits_ui.js` y `src/sw.js`.

## v6.2.28 — Paso 1: Franja densa de borde en `scenery_hd.js`
- **`src/js/gfx/scenery_hd.js`:** agregada la capa procedural de matas de pasto seco y maleza a ambos lados del camino (sin tocar `rand`, `pickColor` ni las posiciones `x, z` de ningún objeto con colisión):
  - **Geometría y material (Three.js r128):** planos cruzados con UVs dedicados (`createEdgeGrassGeo`: 3 planos / 6 triángulos en PC, 2 planos / 4 triángulos en móvil y `LOW`, creados por tramo para liberación limpia en `releaseStageGpuResources`), textura `CanvasTexture` 256×256 en escala de grises cacheada con `userData.keepShared = true`, `MeshLambertMaterial`, `alphaTest: 0.5` (sin `transparent`), `DoubleSide`, sin sombras proyectadas y normales ligeramente inclinadas hacia arriba para evitar caras traseras negras.
  - **Distribución y aislamiento:** desde `halfWidth + 0,4 m` hasta `halfWidth + 9,0 m` a ambos lados (sesgada hacia el borde), claros irregulares con `standNoise`, escala `0,7–1,5` (más baja justo junto al borde), rotación Y aleatoria, alineación a la pendiente del terreno y color por instancia según la paleta del bioma (nieve en Suecia, ocres en Argentina/Grecia/Italia/Portugal, verdes/heather en Finlandia/Gales), integrada en `regWeatherObj(..., "ground")` para lluvia y nieve.
  - **Sin colliders y exclusiones completas:** omitida en circuitos (`isCircRefs`); respeta `isInRoadOpening`, `isInBridge`, `isInTunnel`, `isInRoundabout`, `isNearRoundabout`, `isInBridgeRiver`, `isDryGround`, `isInClearZone`, `isInWallZone`, `hasTerrainTileAt`, `isClearOfRoad` y `checkRoadClearance`.
  - **Perfiles, slider y tope suave maratón:** 4 matas/m/lado base en `HIGH` (PC), escalada por `LOW`/`MEDIUM`/`HIGH`/`ULTRA`, el slider de vegetación, móvil (`isMobGpu` / `isLowEndMobile`) y tramos urbanos. En tramos de más de 10 km aplica un tope suave de ~55.000 instancias (24.000 en móvil, 14.000 en móvil de entrada) reduciendo la densidad de forma uniforme a lo largo de todo el recorrido.
  - **Chunks propios de 80 m y culling:** `makeInstanced` acepta `chunkOpts` opcional sin alterar los chunks de 320 m existentes; la franja de borde usa chunks de 80 m visibles hasta `130 m` en PC, `60 m` en móvil y `85 m` en pantalla dividida.
- **Versión y caché PWA:** actualizadas a **`6.2.28`** (`stagemetry-pwa-v6228`).

## v6.2.29 — Paso 1 revisado: Franja de borde 3D low-poly nativa (`scenery_hd.js`)
- **`src/js/gfx/scenery_hd.js`:** corregidos el aspecto visual, el color oscuro y los huecos largos detectados en la prueba de `v6.2.28`:
  - **Geometría 3D low-poly sin textura ni `alphaTest`:** reemplazados los planos cruzados 2D y `getEdgeGrassTexture` por matas 3D low-poly de briznas piramidales abiertas (`createEdgeGrassGeo`: 5 briznas / 15 triángulos en PC; 3 briznas más anchas / 9 triángulos en móvil y `LOW`, con normales mezcladas un 58 % hacia arriba). Reutiliza `lambWhiteMat` (`FrontSide`, early-Z activo, sin sombras proyectadas) para integrarse con `grassPatch`, `pajonal` y `fern`.
  - **Color integrado al terreno:** eliminada la multiplicación por textura sRGB oscura y los tonos oscuros de `bush`; cada instancia mezcla la paleta del bioma con `country.terrainTint` (42 % en nieve, 45 % en árido, 54 % en bosques) más variación orgánica suave (`0,90–1,16`), manteniendo la adaptación a lluvia y nieve vía `regWeatherObj(..., "ground")`.
  - **Cobertura continua sin huecos largos:** reemplazado el corte brusco de `standNoise` por `edgePatchNoise` (alta frecuencia, ~15 m + ~6,5 m) que modula la densidad entre 48 % y 100 % con micro-claros de pocos metros, y eliminado el descarte masivo de `isInRoadOpening` (±77 m por acceso/carpa), apoyándose en los límites exactos de `checkRoadClearance`, `isInClearZone`, `isInBridge`, `isInTunnel`, `isInRoundabout`, `isNearRoundabout`, `isInWallZone`, `isInBridgeRiver` y `isDryGround`.
  - **Densidad y alcance:** `4,5` matas/m/lado base en `HIGH` (PC), concentradas entre `halfWidth + 0,35 m` y `~4,5 m` (degradando hasta `9,0 m`, más bajas junto al borde). Alcance de los chunks de 80 m ampliado a `180 m` en PC, `75 m` en móvil y `105 m` en pantalla dividida (`ckSafeR = 28 m`). Se mantiene el RNG propio aislado, cero colliders y el tope suave en tramos maratón de más de 10 km (`55.000` PC / `24.000` móvil / `14.000` móvil de entrada).
- **Versión y caché PWA:** actualizadas a **`6.2.29`** (`stagemetry-pwa-v6229`).

## v6.2.30 — Paso 2: Terreno, rocas y siluetas lejanas (`stage_builder.js`, `biome_presets.js`, `scenery_hd.js`)
- **`src/js/stages/stage_builder.js`:** roto el borde recto y la banquina pareja mediante ruido multifrecuencia en los *vertex colors* (sin modificar físicas, colisiones ni geometría de la calzada):
  - **Banquina (`shMesh`) y transición (`vgMesh`):** habilitado `vertexColors: true` con `pushShoulderVertexCol` y `pushVergeVertexCol` para mezclar tierra, grava y pasto amarillento en rally (tonos fríos en Suecia, neutros en circuitos y roca en taludes pronunciados), manteniendo la multiplicación con `material.color` para lluvia y nieve en `applyWeatherSurface`. Leve variación por ruido en los bordes izquierdo/derecho de `roadCols`.
  - **Terreno (`tileGeo`):** perturbada la distancia `nearF` con `fbm2D` (`edgeJit`) para disolver la franja recta de banquina; agregada variación de tierra/grava/pasto seco cerca del camino y exposición de roca viva en pendientes fuertes con transiciones irregulares por región (incluidos perfiles dedicados para Grecia/Italia, Portugal/Australia y bosques templados/nórdicos).
  - **Corrección menor de banquina y parches:** agregadas las entradas faltantes de `portugal` e `italy` en `GROUND_PATCHES` y `shOrigCol` (antes caían al blanco de nieve en `shOrigCol` y al perfil de Finlandia en `GROUND_PATCHES`).
- **`src/js/gfx/biome_presets.js` y `src/js/gfx/scenery_hd.js` (rocas y matas en la base):**
  - Oscurecidas las paletas base de rocas (`rockWallStack`, `rockOutcrop`, `boulder`, `rock`, `snowRock`, `smallStones`) para eliminar el aspecto blanquecino/tiza bajo ACES Filmic en Three.js r128.
  - Agregada variación tonal extra por instancia con RNG propio (sin tocar `rand` compartido ni mover colliders), incluyendo sutil tinte musgoso ocasional en Finlandia, Gales y Japón.
  - Generadas matas 3D low-poly alrededor de la base de las rocas a `<= 46 m` del camino (reutilizando `createEdgeGrassGeo`, `lambWhiteMat` y los mismos chunks de 80 m de la franja de borde, con tope de `12.000` en PC / `4.500` móvil / `2.500` móvil de entrada y leve oclusión ambiental del ~7 %).
- **`src/js/gfx/scenery_hd.js` (árboles en crestas y laderas lejanas):**
  - Nueva capa de siluetas a `> 40 m` del camino (42–178 m, **sin colisión**, sin sombras, RNG propio, omitida en circuitos y tramos urbanos, chunks de 320 m).
  - En **Finlandia, Suecia y Gales** (además de EE. UU. y Mónaco), paredes de pinos altos y estrechos con geometría liviana dedicada (`createTallPineGeo`: ~60 tris PC / ~36 tris móvil, con capa de nieve opcional en Suecia). En el resto de países se reutilizan los arquetipos regionales (`tabaquillo`, `cypress`, `eucalyptus`, `medPine`, `spruce`), priorizando crestas y laderas elevadas.
- **Versión y caché PWA:** actualizadas a **`6.2.30`** (`stagemetry-pwa-v6230`).

## v6.2.31 — Paso 3: Luz y atmósfera (`place_light.js`, `weather.js`, `engine.js`)
- **`src/js/stages/weather.js`:** reemplazado el bloque `HD_LIGHT_OVERRIDES` sin uso por `ATMOSPHERE_EXACT` + `applyAtmosphereGrade(hd, w)`, aplicado antes de `PlaceLight.resolveLight` en `applyWeather`:
  - **Mayor contraste sol/hemisférica y menor exposición:** en `day` sube `sunIntensity` (`1,62` -> `1,98`), baja `hemiIntensity` (`0,56` -> `0,42`, relación `~4,7:1` frente a `~2,9:1`), enriquece `hemiSky` (`0x9fc5ec`) y oscurece `hemiGround` (`0x423526`), y baja `exposure` (`1,04` -> `0,94`) para eliminar el aspecto lavado bajo ACES Filmic.
  - **Separación de planos con `FogExp2`:** `day` pasa de `0,0019` a `0,0022` (primer plano a 40 m en `~0,8–1,1 %` de niebla, nítido; lomas a 250–500 m más separadas). No se altera `fogColor` en `overcast`, `fog`, `rain`, `storm`, `snowfall`, `day_snowy` ni `night` para mantener la unión exacta con el horizonte de `SkyDome`.
  - **Climas secundarios preservados:** ajustados `sunset`, `overcast`, `rain`, `snowfall`, `day_snowy`, `night` (mantiene `exposure = 0,96` sin oscurecer la conducción nocturna) y las combinaciones compuestas (`time × cond`).
- **`src/js/stages/place_light.js`:**
  - Profundizados `zenith`, `mid`, `horizon` y `ground` de los presets diurnos de los 12 países existentes para reducir el cielo pálido y mejorar el contraste de bruma.
  - Sol diurno más bajo y cálido (~19°–29° según latitud, manteniéndolo claramente de día; Suecia ~14° y Mónaco ~16°), con `hemiMult` opcional en `resolveLight` (guardado para llamadas sin `hemiIntensity`, como `horizon_world.js`) y `exposureMult` calibrado.
  - Agregados los presets faltantes de **`portugal`** (Fafe) e **`italy`** (Cerdeña / Monte Lerno) en `PLACES`.
- **`src/js/core/engine.js`:** alineados los valores iniciales de exposición (`0,94`), hemisférica (`0x9fc5ec` / `0x423526`, `0,42`), sol (`0xffe9c2`, `1,98`), posición fallback lateral baja (`106, 46, 56`) y niebla inicial (`0x9cb8d4`, `0,0022`). Bajado el límite mínimo vertical del sol de `0,28` a `0,22` (~12,7°) para que las sombras de Suecia y atardecer coincidan con la altura real del disco en `SkyDome`. En `webglcontextrestored` se reaplica `WeatherSystem.apply` para no perder la exposición calibrada.
- **Sin cambios en instancias, draw calls, físicas, colisiones ni datos de pistas/autos.**
- **Versión y caché PWA:** actualizadas a **`6.2.31`** (`stagemetry-pwa-v6231`).

## v6.2.32 — Fix de exposición, contraste diurno, texturas estilo Spa, sombras de faros y luces traseras
- **Corrección del overwrite de exposición (`visual_fx.js`, `weather.js`):** `applyQualitySettings` ya no pisa `renderer.toneMappingExposure` a `1,06` al cerrar menús, garaje o redimensionar la ventana; ahora lee `WeatherSystem.getCurrentExposure()`.
- **Balance diurno más marcado y sol bajo (`weather.js`, `place_light.js`, `engine.js`):**
  - Día despejado calibrado a `sunIntensity: 2,35`, `hemiIntensity: 0,26` (`hemiSky: 0x6fa6e8`, `hemiGround: 0x282018`), `exposure: 0,82` y `fogDensity: 0,0029` (más `fogMult` por país).
  - Sol diurno bajado a ~16°–19° (Suecia ~12,7°, Mónaco ~14,5°), clamp vertical `sy` en `0,20` en `engine.js`, cielos más profundos y luz cálida diurna sin convertir el día en atardecer.
- **Atmósfera nocturna y micro-relieve estilo Spa en todos los tramos (`stage_builder.js`, `visual_fx.js`, `weather.js`, `sky_dome.js`, `horizon_world.js`):**
  - El micro-relieve `bumpMap` (reutilizando `roughnessMap` o textura albedo sin VRAM extra) y el `envMap` sutil de Spa se aplican a **todos los tramos** (asfalto, grava, nieve y barro) en seco, noche, lluvia y nieve en PC (`quality !== "LOW"`), protegidos con `userData.isRoadSurface`.
  - La noche global de rally adopta el equilibrio de Spa-Francorchamps (`#03060f -> #050b1a -> #0a1428`, niebla `0x060b16`, `sunIntensity: 0,24`, `hemiIntensity: 0,22`, `exposure: 0,98`, conservando estrellas en rally) y ajusta `night_rain`, `night_snow`, `night_storm` y `night_fog`.
  - Agregados los tintes de calzada faltantes para `portugal` (`0xdcb892`) e `italy` (`0xe2cfb0`).
- **Sombras en tiempo real de los faros del auto y selector de calidad (`cars_hd.js`, `scenery_hd.js`, `visual_fx.js`, `quality_profiles.js`, `menus.js`, `weather.js`):**
  - El ajuste **SOMBRAS** en Configuración pasa de ON/OFF a **OFF / BAJAS / MEDIAS / ALTAS** (retrocompatible con guardados booleanos previos).
  - Controla las sombras del sol y de los **faros del auto (`mainSpot`)** en tiempo real en rally y circuitos (solo P1; desactivadas en IA, P2, estudio y pantalla dividida): `BAJAS` (512/512 px), `MEDIAS` (1024/512 px), `ALTAS` (2048/1024 px con `PCFSoftShadowMap`, con topes seguros en móvil).
  - En PC las rocas grandes (`rockWallStack`, `rockOutcrop`, `boulder`, `rock`, `snowRockBase`) proyectan sombra para responder a los faros y al sol bajo.
- **Rediseño de luces traseras en los 32 autos (`cars_hd.js`, `car_profiles_hd.js`, `c3_rossi_livery.js`, `e36_larvadrift_livery.js`):**
  - Reemplazada `getTailLightTexture()` (antes tenía un bloque ámbar y blanco asimétrico pintado a la derecha que se repetía en cada segmento LED, aro y barra de `brakeMat`) por una lente óptica rubí Fresnel/LED **100 % simétrica** con material carmesí brillante (`0xff0c14`) que no vira a naranja bajo ACES Filmic.
  - Eliminado el punto especular naranja/violeta/rojo en el centro del baúl y paragolpes: `brakeGlow` se movió más abajo y atrás (`rz - 2,55`, distancia `5,2`, decay `2,2`) para iluminar suavemente la calzada detrás del auto (~6× menos impacto sobre la tapa del baúl).
  - Nueva textura `getTailFlareTexture()` de halo horizontal carmesí puro, alineada con la posición real de las ópticas en `CarProfilesHD`, C3 Rally2, E36 LarvaDrift y A70.
  - Bajado `amberMat.emissiveIntensity` de `0,55` a `0,12` (giros apagados realistas en lugar de bloques encendidos fijos) y `tailLensMat` ajustado a vidrio ahumado fino (`opacity: 0,22`) para mayor profundidad 3D.
  - Despeje frontal de ópticas en C3 Rally2 (`0,020 -> 0,028`) y E36 (`0,018 -> 0,024`) para evitar recortes diagonales del bisel trasero, y tercera luz de freno del C3 conectada a `brakeMat`.
- **Versión y caché PWA:** actualizadas a **`6.2.32`** (`stagemetry-pwa-v6232`).

## v6.2.33 — Rediseño técnico completo de los 54 tramos de rally, pacenotes y física lateral
- **54 tramos de rally rediseñados (`src/data/stages/<13 países>/`):** geometrías mucho más cerradas, técnicas y variadas conservando los 5 circuitos intactos, todos los IDs, nombres, biomas, puentes, túneles, rotondas, vados, placas de hielo y longitudes dentro de ±0.98 % (0 autointersecciones). Horquillas totales: **122 → 194**; curvas técnicas: **119 → 1090**; ancho medio: **10.2 m → 7.4 m**. Tiempos objetivo (`targetTimes`) escalados moderadamente según la dificultad de cada país.
- **Discretización más suave (`src/js/stages/stage_data.js`):** `stepTarget` reducido (`24→18` en horquillas/chicanas, `30→22` en curvas/compuestas/rasantes) y `real_hairpin` con `hStep >= 16` y `hn >= 7`.
- **Pacenotes precisos (`src/js/stages/stage_builder.js`, `src/js/audio/codriver.js`):** ventana calibrada en metros (~17 m/lado), `minGap` de 44 m en curvas severas, detección real de `tightens`, `opens`, `crest` y `narrow`, y anticipación extra de frenada (`+28 m` en horquillas, `+14 m` en severidad 2).
- **Física lateral realista (`src/js/core/physics_rigid.js`, `src/js/core/config.js`):** recalibración del multiplicador de agarre lateral (`1,18 → 0,74` suelto / `0,78` asfalto) para autos que no son de categoría `circuit` ni `drift`, reducción por deslizamiento combinado al frenar o acelerar doblando, subviraje progresivo por encima de 100 km/h y leve ajuste fuera de pista (`grass.muLat: 0,86 → 0,74`, `rollingResistance: 0,048 → 0,060`).
- **Informe técnico:** agregado `docs/rally_stage_rework_v6_2_33.md`.
- **Versión y caché PWA:** actualizadas a **`6.2.33`** (`stagemetry-pwa-v6233`).

## v6.2.34 — Global Lighting Overhaul, Donaciones (PayPal) y Portada Móvil
- **Arquitectura de sol y sombras (`engine.js`, `visual_fx.js`):** eliminada la sobrescritura duplicada de `sunLight.position` en `visual_fx.js`; centralizado en `updateSunShadowTransform()` con *texel-snapping* en espacio de luz, `sunDist = 110`, frustum `near = 20 / far = 210` y `bias`/`normalBias` por nivel de sombra.
- **Balance lumínico y perfiles por país (`weather.js`, `place_light.js`, `sky_dome.js`, `horizon_world.js`):** relación sol/hemisférica equilibrada (`~4.9:1` día, `exposure: 0.90`, `fogDensity: 0.0024`), atardecer natural sin filtro naranja excesivo, bosques con relleno legible (`hemiMult: 1.12–1.18`), nieve fría sin sobreexposición (`0.84–0.85`), noche nivel Spa y sincronización de `HorizonWorld` tras `SkyDome.apply`.
- **Túneles y showroom (`weather.js`, `stage_builder.js`, `tunnel_fx_hd.js`, `setup.js`):** adaptación ocular suave de exposición en túneles (hasta `1.04`), hormigón más oscuro (`0x7e858f`), `bumpMap` en paredes de túnel, atenuación suave en `updateTunnelLights`, rebote cálido controlado (`0.58`) y exposición aislada (`0.98`) en el showroom.
- **Control de halos/bloom y PBR (`iconic_rally_fx.js`, `circuit_details_hd.js`, `visual_fx.js`, `cars_hd.js`, `stage_builder.js`):** bengalas nocturnas calibradas (`5.6`, 34 m, aura `2.6×`), `sunGlare` reducido (`0.46`/`0.34`), pintura/vidrios/neumáticos PBR más naturales, `envMapIntensity` atenuado en climas oscuros y sombra de contacto AO reforzada (`0.84`).
- **Sección de Donaciones (`credits_ui.js`, `menus.js`, `career_ui.js`, `credits-save.css`):** `CreditsUI.SUPPORT_CONFIG` con el enlace directo de PayPal (`https://www.paypal.com/ncp/payment/AWHKQPKLF7MMY`) y soporte listo para activar el alias de Ualá con botón de copiado rápido. Accesible desde la portada (**DONAR**), el Hub (**DONACIONES**), Ajustes (sub-pestaña **DONACIONES**) y Créditos.
- **Portada e interfaz móvil (`menus.js`, `credits-save.css`, `mobile.css`, `career.css`):** eliminada la línea `59 tramos y circuitos. 32 vehículos.` de la pantalla de título; botón **DONAR** alineado a la par de **EMPEZAR**; reescalado del logo y botones en PC (`min(390px, 34vw)`), celular horizontal (`min(215px, 27vw)`, botones de `36px`, sin tapar el auto) y vertical (`min(270px, 70vw)`, pie centrado); scroll táctil fluido y `scroll-snap` en sub-pestañas de Ajustes.
- **Informe:** agregado `docs/global_lighting_overhaul_v6_2_34.md`.
- **Versión y caché PWA:** actualizadas a **`6.2.34`** (`stagemetry-pwa-v6234`).

## v6.2.35 — Fix crítico de colisiones en túneles y alias Ualá activo (`Stagemetry.game`)
- **Fix de colisiones (`src/js/stages/stage_builder.js`):**
  - Corregido `ReferenceError: isMobStage is not defined` dentro de `buildTunnels3D` (introducido en `v6.2.34` al agregar `bumpMap` a `wallMat`). Al intentar cargar cualquier tramo con túnel, `buildStage3D` vaciaba `CollisionWorld` y fallaba antes de reconstruir o reenganchar `setColliderQuery`, dejando el tramo sin colisionadores (el auto traspasaba todos los objetos). Ahora `buildTunnels3D` usa su propia variable local `isMobTun` (reutilizada en `nTunLights`) y su llamada quedó envuelta en `try/catch`.
  - Blindaje en `loadStage`: si la caché de reutilización detecta `CollisionWorld` vacío, fuerza la reconstrucción completa; además vuelve a enlazar `setColliderQuery` para P1 y P2 al reutilizar un tramo. En `catch`, restaura `currentStageDef` e invalida `currentLoadedId` y `builtStageKey` para que un fallo de carga nunca deje colisiones vacías o desfasadas.
- **Alias Ualá activo (`src/js/ui/credits_ui.js`, `src/js/ui/menus.js`, `src/styles/credits-save.css`):**
  - Configurado `SUPPORT_CONFIG.ualaAlias = "Stagemetry.game"`, activando automáticamente la tarjeta de Ualá con botón **COPIAR** en la pantalla de Donaciones, en Ajustes → Donaciones y en Créditos.
  - Agregado un chip compacto y tocable (`UALÁ · Stagemetry.game · COPIAR`) directamente en la pantalla de inicio (*EMPEZAR*) debajo de los botones **EMPEZAR** y **DONAR**, con estilos responsivos para PC, celular horizontal y vertical, y copiado rápido unificado (`bindCopyAliasButtons`) sin disparar el inicio del juego ni pisar la etiqueta al hacer doble clic.
- **Versión y caché PWA:** actualizadas a **`6.2.35`** (`stagemetry-pwa-v6235`).

## v6.2.36 — Mejora integral de túneles (cero terreno adentro) y variedad de tramos en Licencias y Copas
- **Corrección de terreno/montaña dentro de túneles (`src/js/stages/stage_builder.js`):**
  - El recorte de triángulos de terreno en bocas y galerías ahora verifica si **cualquiera de los 3 vértices** (`vertInTun`, calculado sin consultas extra) penetra el volumen del túnel, eliminando las cuñas diagonales de montaña que atravesaban la pared lateral (como en la galería `es_ss1`).
  - En `avalanche_gallery` se amplió la base plana bajo la calzada (`tunnelHW + 1,85`), se retrasó el arranque del talud (`tunnelHW + 2,45`) y se ensanchó el respaldo exterior hacia la montaña (`+5,6 m` en PC / `+7,8 m` en móvil) junto con los estribos de boca. En túneles cerrados `outHW` subió a `tunnelHW + 8,6`.
- **Mejora visual y arquitectónica de los 3 tipos de túneles (`src/js/stages/stage_builder.js`, `src/js/stages/weather.js`):**
  - `getGalleryConcreteTexture()` mejorada a `512×512` (paneles de encofrado, orificios de tensores, humedad, grano fino y AO en bordes) y aplicada también como `bumpMap` en PC y sobre las columnas. `getTunnelWallTexture()` suma una banda lateral clara de contraste tipo túnel alpino.
  - **Galerías (`avalanche_gallery`):** cordones continuos de hormigón en ambos lados, pedestales bajo cada columna, vigas transversales de techo cada 2 columnas, guardarrail en acero galvanizado oscuro (`0x727b86`) con postes metálicos, carcasas oscuras en luminarias, balizas reflectantes laterales (blancas/ámbar), moldura frontal en bocas y sombras reales proyectadas por techo y columnas en PC.
  - **Túneles cerrados (`stone_portal_amber`) y de roca (`raw_rock`):** cordones laterales continuos cerrando la junta asfalto-pared, carcasas de luminarias, halos pareados más limpios, vigas de arco superiores cada 6 segmentos, balizas reflectantes laterales y `bumpMap` en roca viva (PC). Intensidad de luz puntual dinámica ajustada a `1,05` (`rango 25`).
  - En `weather.js`, las galerías abiertas (`inOpenGallery`) atenúan solo `35 %` de la luz exterior para conservar la entrada de sol y las sombras rítmicas de las columnas sobre el asfalto; los túneles cerrados mantienen su oscurecimiento completo.
- **Variedad en Licencias, Carrera y Copas (`src/js/game/career.js`, `src/js/game/championship.js`):**
  - Cada licencia (`C`, `B`, `A`, `S`) mantiene sus IDs (`lic_c1..lic_s3`, 100 % compatible con partidas guardadas) y ahora incluye **exactamente 1 tramo conocido** de la etapa anterior del World Tour más **2 trazados distintos** (1 especial no usada en el World Tour + 1 circuito):
    - **Licencia C:** `ar_ss1` (de Etapa 1) + `es_ss6`, `cr_c1`.
    - **Licencia B:** `se_ss1` (de Etapa 2) + `au_ss1`, `cr_c2`.
    - **Licencia A:** `de_ss1` (de Etapa 3) + `es_ss7`, `cr_c3`.
    - **Licencia S:** `mc_ss2` (de Etapa 5) + `us_ss3`, `cr_spa`.
  - Se agregaron las 3 maratones que no figuraban en ningún desbloqueo (`pt_ss1`, `it_ss1`, `uk_ss4`) a `LICENSE_REWARDS.S.stages`.
  - En `championship.js`, las copas `street_tour`, `classic_legends` y `rally1_modern` ahora usan especiales de rally distintas entre sí y sin repetir los tramos del World Tour ni las licencias; además `rally_world` refleja **13 países**.
- **Versión y caché PWA:** actualizadas a **`6.2.36`** (`stagemetry-pwa-v6236`).

## v6.2.37 — Carteles sin atravesar muros y guardarraíles selectivos en curvas
- **Cero carteles ni vallas atravesando muros (`stage_builder.js`, `world_hd.js`, `scenery_hd.js`, `stage_props_hd.js`):**
  - En `world_hd.js`, `regWallZone` de los muros de contención de piedra aumentó su radio a `2,55 m` y registra además un círculo intermedio entre cada par de nodos consecutivos para eliminar huecos (especialmente en maratones). Se agregó chequeo `inWallZone` en `placeJunctionChevrons` y `addTriangleSignAt`.
  - En `stage_builder.js`, los carteles chevron amarillos ahora se colocan **después** de `buildLowStoneWalls` / `buildDetailedGuardrails` / `buildRallyStakes` y verifican `isInWallZone(sxCh, szCh, 1,35)` junto con `ndCh.halfWidth`. Las estacas (`buildRallyStakes`) también respetan `isInWallZone`.
  - En `scenery_hd.js`, `buildBrakingBoards` (300/200/100/50 m) recibe `scOpts`, usa `nd.halfWidth` real y descarta carteles dentro de `isInWallZone`, rotondas, aberturas o fuera de tile. Los hitos kilométricos también respetan `isInWallFn` y `halfWidth`.
  - En `stage_props_hd.js`, las vallas publicitarias de largada/meta, banderas y cintas de seguridad ahora excluyen `inWallZone`.
- **Guardarraíles selectivos y continuos (`src/js/gfx/scenery_hd.js`, `stage_builder.js`):**
  - `buildDetailedGuardrails` ahora respeta `isInWallZone`, `isInRoundabout` y `isInRoadOpening`, y agrupa los tramos en corridas contiguas (descartando muñones aislados de 1 solo nodo) con escala longitudinal ajustada para unir mejor los paños.
  - En curvas sin precipicio, ya no se colocan guardarraíles metálicos contra laderas ascendentes (`outY > edgeY + 1,05`), se subieron los umbrales de curvatura a la nueva geometría (`0,22` en asfalto de montaña, `0,30` en tierra/nieve) y se aplica una selección determinista por semilla (`~55 %` asfalto, `~38 %` tierra/nieve, algo mayor en horquillas `> 0,42`) para que no aparezcan en todas las curvas.
  - En lados de valle/barranco (`vSide`), se mantienen siempre en asfalto de montaña y en tierra/nieve solo donde hay caída real (`outY <= edgeY - 0,70`) o curva marcada (`>= 0,16`).
- **Versión y caché PWA:** actualizadas a **`6.2.37`** (`stagemetry-pwa-v6237`).

## v6.2.38 — Sincronización `simDt` (helicóptero, IA y cronómetro sin vaivén) y preservación de IA al cambiar gráficos
- **Sincronización de reloj físico (`src/js/core/engine.js`):**
  - El bucle principal ahora calcula `simDt = steps * fixedDt` y lo expone en `_framePayload.simDt`, conservando `_framePayload.dt = frameDt` para HUD, audio, clima y partículas. Esto elimina el desfase relativo de ±1 paso fijo entre la cámara/auto del jugador y las entidades que antes avanzaban con `frameDt`.
  - Si una colisión jugador vs IA desplaza `physics.pos` durante `engine:frame`, el motor traslada en el mismo cuadro `carVisual.chassisGroup`, `camera.position`, `camRig.currentPos` y `camRig.currentLook` para evitar el salto de 1 frame.
- **Vuelo suave del helicóptero TV (`src/js/gfx/tv_helicopter.js`):**
  - Posición, velocidad, máquina de vuelo y orientación ahora usan `simDt` (mientras rotores, estrobo y *downwash* siguen con `rawDt`).
  - Se suavizaron exponencialmente la dirección y velocidad de referencia del auto (elimina sacudidas por contravolante), el resorte pasó a **amortiguamiento crítico** sobre la velocidad relativa (`heliVel - refVel`), `maxHeliSpd` escala con `carSpdMs` en todos los modos, `snapNearCar` iguala la velocidad del auto, `lead_film` redujo su oscilación longitudinal (`5,0 → 1,5`) y `yaw`/`pitch`/`roll` usan suavizado exponencial.
  - En `stage:loaded`, se omite `snapNearCar` cuando `data.preserved` es `true`.
- **Autos IA sin vaivén y preservados al cambiar gráficos (`src/js/game/circuit_ai.js`):**
  - `update()` usa `payload.simDt` (con respaldo `payload.dt` para `replay.js` y retorno temprano si `dt <= 0` fuera de `isHold`).
  - El *rubber-banding* reemplazó los 4 escalones bruscos (`110/130/200/220 m`) por rampas suaves (`smoothstep`), `brakeNow` arranca desde `0` sin el salto inicial de `5,0 m/s²`, y `curvS`, `steer`, `yaw`, `roll`, `accS` y `bodyPitch` usan filtrado exponencial.
  - **Fix al cambiar gráficos y reanudar:** `stage:loaded` ahora conserva los rivales en cualquier recarga con `data.preserved` del mismo circuito (incluso con `forceRebuild: true`, donde `data.reused` no se emitía), mediante el nuevo `rebindTrack()` que reenlaza `activeTrack`/`activePts`/`barrierData`, reescala `dist` si cambió levemente `totalLen`, actualiza materiales/sombras/clima y mantiene posiciones, velocidades, modelos y daños intactos.
- **Cronómetro, fantasma y estadísticas (`stage_builder.js`, `ghost.js`, `drive_stats.js`):**
  - `stageTime` y `circuitLapTime` ahora acumulan `simDt` para mantener sincronizado el cronómetro y el auto fantasma (`GhostSystem`) al tiempo físico real.
  - `ghost.js` y `drive_stats.js` conservan la grabación del fantasma y las estadísticas de la pasada en curso cuando `stage:loaded` llega con `data.preserved`.
- **Versión y caché PWA:** actualizadas a **`6.2.38`** (`stagemetry-pwa-v6238`).

## v6.2.39 — Optimización global: LightPool fijo, clima en GPU, warmup y overlay `?perf=1`
- Agregado pool global de `PointLight` de topología fija y helper compartido de chunking/culling en `quality_profiles.js` (sincronizado vía `lite_mode.js`).
- Eliminadas `PointLight` fijas de cabina, túneles (`wallBounceL/R`), bengalas, torres, freno y *backfire*; `mainSpot.castShadow` fijo en `false` y agregado `warmupScene()` al arranque para eliminar tirones al cambiar cámara `[C]` o luces `[L]`.
- Lluvia y nieve migradas a `ShaderMaterial` en GPU (`weather.js`); `camera.far` y `horizon_world.js` escalados dinámicamente por perfil y clima.
- Batching de público (`crowd_rig.js`), bengalas (`iconic_rally_fx.js`), haces de circuito (`circuit_details_hd.js`), cintas (`safety_tape_hd.js`) y utilería estática; liberación del tramo anterior antes de construir el nuevo en `stage_builder.js`; resolución de colisiones en 2 pasadas (`collisions.js`); menos asignaciones en `particles.js` y `hud.js`.
- Agregado overlay de diagnóstico WebGL opcional en `src/js/core/perf_overlay.js` (activo solo con `?perf=1`).

## v6.2.40 — Fix de triángulos de terreno en banquinas/calzada y arcos de puentes de piedra
- **Cero arcos sobresaliendo en puentes (`src/js/stages/stage_builder.js`):**
  - En los puentes `stone_arch` (12 puentes en rally), los dos `TorusGeometry` estructurales se ubicaban a `y = aNd.pos.y - 5,2` con radio hasta `11 m` y escala Y `0,55` (el tope llegaba a `+1,25 m` sobre la pista) y desplazamiento lateral `bridgeHW + 0,15` (invadiendo `0,57 m` hacia adentro de la calzada).
  - Ahora usan la longitud real del puente (`pts[iEnd].dist - pts[iStart].dist`), `archR` acotado a `3,8–9,5 m`, `archTube = 0,52`, `archScaleY = 0,50`, alineación a la cuerda del vano y altura `archCenterY = minDeckY - 0,58 - (archR + archTube) * archScaleY` (borde superior siempre debajo del tablero, incluso en puentes con pendiente). Desplazamiento lateral subido a `bridgeHW + 0,58` (por fuera del parapeto) y geometría compartida entre ambos lados.
- **Cero triángulos de terreno atravesando la calzada o el pie de muros (`src/js/stages/stage_builder.js`, `src/js/gfx/world_hd.js`):**
  - En `getRawTerrainElevation`, se bajó la cota del corredor de apoyo (`padDrop`: `0,22 → 0,44 m` en rally, `0,26 m` en circuitos), se ensanchó `padOuter` (`+2,8 m` en PC / `+3,8 m` en móvil en rally) y se suavizó el arranque inicial de los taludes ascendentes (`powExp`: `1,28 → 1,88` en `rockCut`, `1,56 → 1,94` en otras laderas) para eliminar los dientes triangulares junto a los muros de contención.
  - Se retrasó el inicio del suavizado Gaussiano cerca del camino (`locCorrV + 7,5`) para que las paredes de roca no levanten los vértices del borde.
  - Se agregó recorte quirúrgico de triángulos de terreno cuyos 3 vértices y centroide caen estrictamente bajo la cinta opaca de calzada + banquina (`vertUnderRoad`, excluyendo puentes, rotondas y túneles) para evitar que el terreno asome en depresiones o rasantes.
  - Agregado `polygonOffset` a `shMat` (banquina) y ampliada la espalda de los muros de contención en `world_hd.js` (`hwT + 2,15 → hwT + 2,85`).
- **Versión y caché PWA:** actualizadas a **`6.2.40`** (`stagemetry-pwa-v6240`).

## v6.2.41 — Optimización móvil (tier `low`/`mid`/`high`, DRS real, menor GC y matrices estáticas)
- **Presupuestos reales por tier móvil y detección de GPU (`src/js/gfx/quality_profiles.js`, `visual_fx.js`, `lite_mode.js`, `stage_builder.js`):**
  - `resolveEffectiveProfile()` aplica topes reales por `gpuTier` móvil (`low`, `mid`, `high`) dentro de `Perf.budget()`, `Perf.extra()`, `distances()` y `resolvePixelRatio()`, con caché sin asignaciones e invalidación al cambiar tier o `dynamicPerfTier` (niveles 1 y 2 ahora también recortan `grassDist`, `propSmallDist`, `sceneryDist`, `cullRadius` y `farDay`/`farAdverse`).
  - **Fallback de `gpuTier` en Chrome Android:** si `WEBGL_debug_renderer_info` viene enmascarado o ausente, `inferFallbackMobileTier()` clasifica por `deviceMemory <= 4 GB` o `hardwareConcurrency <= 6` hacia `"low"`. Soporte de diagnóstico opcional `?perf=1&tier=low|mid|high`.
  - **Gama baja (`gpuTier === "low"`, ej. Redmi 14C / Mali-G52 MC2):** `isLite()` activo hasta `HIGH` (solo `ULTRA` usa PBR completo); `simpleMaterials: true` (`MeshLambertMaterial`) en toda la escena, pista, auto del jugador y rivales IA (`CircuitAI.getRacers()`); `normalMap = null`, `roughnessMap = null`, `bumpMap = null` y `envMap = null` en pista y materiales (sin recompilar PMREM cuando `envReflections === false`); sombras `OFF` por defecto incluso en `HIGH` (tope `512 px` solo si el usuario activa sombras manualmente); `maxPointLights: 1`, `ruralLife: false`, `activityHubs: false`, `helicopter: false`, `maxPhotographers: 9`, `crowdDensity` topeado a `0.45`.
  - Topes `AUTO` de `pixelRatio` móvil: `low` `0.68 / 0.76 / 0.85 / 1.00`, `mid` `0.80 / 0.96 / 1.15 / 1.30`, `high` `0.85 / 1.02 / 1.22 / 1.40`. Distancias `low` en `HIGH`: `grassDist: 85 m`, `propSmallDist: 145 m`, `sceneryDist: 360 m`, `farDay: 480 m`.
  - `LightPool.syncQuality(keepTopology)` mantiene topología fija al degradar en tiempo de ejecución (apaga intensidad y aparca posición sin alternar `.visible`, evitando recompilar shaders en carrera).
- **DRS con medición real y fallback rápido (`src/js/core/engine.js`, `src/js/core/perf_overlay.js`):**
  - `fpsAccum`, `drs*` y `splitDrs*` ahora miden con `rawFrameDt` (sin el clamp de `MAX_FRAME_DT = 0.04 s`, acotado solo a `0.5 s` para pestañas ocultas).
  - Fallback de pánico en móvil: si `avgFps < 20` durante `2.0 s`, baja `drsScale` de inmediato en `-0.20` (piso `floorPr: 0.52`), degrada a `gpuTier = "low"` sin recompilar shaders, activa `dynamicPerfTier = 2` y sincroniza `camera.far`. Gobernador inicial: si no sostiene `42 FPS` en los primeros `3.5 s`, baja a `"low"`.
  - Ajuste suave de DRS en régimen estable y cadencia adaptativa de sombras (`shMod`: sin actualización en low-end sin sombras manuales; `split=4`, `tier2=5`, `tier1/chase=3`, `normal=2`).
  - Overlay `?perf=1` ahora muestra y expone `gpuTier` y `pixelRatio` efectivo.
- **Reducción de Garbage Collection, CPU y vegetación (`collisions.js`, `circuit_ai.js`, `engine.js`, `tv_helicopter.js`, `scenery_hd.js`, `stage_builder.js`):**
  - `collisions.js`: `grid`, `snowGrid` y `breakGrid` migrados a `Map` con clave numérica entera `(cx + 32768) * 65536 + (cz + 32768)`; `visited` reemplazado por sellos monotónicos (`_vStamp`, `_svStamp`, `_bvStamp`) preservando exactamente las 2 pasadas rígidas y la fórmula de densidad de nieve.
  - `circuit_ai.js`: reutilización de `_sampleOut` / `_sampleLook` en `sampleNode` y `_rSph` / `_pSph` en colisión jugador vs IA; `updateShadowLod()` capado por tier y `LiteMode.refresh()` al crear rivales.
  - `engine.js`: reutilización de `_hudMeta` y `_staticHudInput` en `CustomHud.update`. `tv_helicopter.js`: reutilización de `_hoverTargetOut`, `_audioStateOut` y `_nearTreesBuf`.
  - `scenery_hd.js`: `activeTreeGrid` en `Map` entero, `CHUNK_THRESHOLD = 32`, matrices estáticas congeladas y escalado de densidad en `low` (aun con slider de vegetación al 100%, conservando aspecto denso junto a la pista pero recortando distancia y densidad lejana).
  - `stage_builder.js`: `hash`/`farHash` en `Map` entero, reutilización de `_bumpZero`/`_bumpOut`/`_bumpOutB`/`_puddleOut`, y `matrixAutoUpdate = false` + `updateMatrix()` en `tileMesh`, faldones, mallas de pista y todos los `InstancedMesh` estáticos.
- **Versión y caché PWA:** actualizadas a **`6.2.41`** (`stagemetry-pwa-v6241`).

