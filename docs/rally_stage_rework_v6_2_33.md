# STAGEMETRY v6.2.33 — Informe de Rediseño Técnico de los 54 Tramos de Rally
## 1. Resumen ejecutivo
- **Tramos de rally revisados y modificados:** **54 / 54** (en los 13 países).
- **Circuitos preservados intactos:** **5 / 5** (`src/data/stages/circuits/`, idénticos byte a byte a `v6.2.32`).
- **Horquillas totales (`real_hairpin` / `hairpin`):** **122 → 194** (mínimo 2, máximo 10 por tramo).
- **Curvas técnicas totales** (`curve` cerrada, sub-curvas de `compound`, `chicane` y ciclos de `s_bends`): **119 → 1090**.
- **Ancho promedio de calzada:** **10.2 m → 7.4 m**.
- **Variación máxima de longitud:** **±0.98 %** (dentro del límite objetivo de ±3 %).
- **Autointersecciones 2D detectadas:** **0 / 54**.
- **Puentes, túneles, rotondas, vados (`fords`) y placas de hielo (`icePatches`):** conservados al 100 %.

## 2. Investigación y ajustes de física
Al inspeccionar `src/js/core/physics_rigid.js` y `src/js/core/config.js` se comprobó que el problema de tomar curvas a 150 km/h provenía de **dos factores combinados**:
1. **Geometría demasiado abierta y ancha:** pocos tramos con horquillas reales, anchos medios de 10,2 m y giros de 30–50° repartidos en 250–350 m.
2. **Agarre lateral excesivo:** `GRAVITY = 14.5` multiplicado por `muLat * gripBonus * 1.18 * downforceGrip` otorgaba a un Rally1 (`akira_gr_rally1`) cerca de **2,25 G en grava** y **3,03 G en asfalto**, permitiendo girar en radios de ~79 m (grava) y ~58 m (asfalto) a 150 km/h, sin reducción por deslizamiento combinado.

### Cambios aplicados (sin limitadores artificiales de velocidad)
- **`src/js/core/physics_rigid.js`:** para vehículos que no son de categoría `circuit` (GT3/LMH) ni `drift`, se recalibró el multiplicador de aceleración lateral máxima de `1,18` a **`0,74`** en superficies sueltas (`gravel`, `snow`, `grass`) y **`0,78`** en `tarmac`. Se agregó reducción moderada por deslizamiento combinado al frenar fuerte (`brake > 0,30`, hasta `-16 %`) o acelerar a fondo en suelto (`throttle > 0,55`, hasta `-10 %`) doblando sin freno de mano, además de amortiguación suave de guiñada (subviraje progresivo) por encima de 100 km/h al superar el 92 % del agarre lateral.
- **`src/js/core/config.js`:** ajuste moderado fuera de pista (`grass.muLat: 0,86 → 0,74`, `latStiffness: 6,0 → 5,2`, `rollingResistance: 0,048 → 0,060`), manteniendo `muLon = 0,92` para poder regresar a la pista.
- **`src/js/stages/stage_data.js`:** mayor resolución de puntos de control en curvas cerradas (`stepTarget`: `24→18` en horquillas/chicanas, `30→22` en curvas/compuestas/rasantes) y paso mínimo de `real_hairpin` (`hStep` `24→16`, `hn >= 7`) para splines suaves sin quiebres.
- **`src/js/stages/stage_builder.js` y `src/js/audio/codriver.js`:** `generatePaceNotes` ahora usa ventana fija en metros (~17 m por lado), `minGap` de 44 m en curvas severas (`sev <= 2`) y 58 m en el resto, y calcula `tightens`, `opens`, `crest` y `narrow` reales desde la geometría. El copiloto anuncia esas banderas reales en lugar de usar un hash aleatorio, con anticipación extra de frenada (`+28 m` en horquillas, `+14 m` en severidad 2).

## 3. Modificaciones por país
- **FINLAND (7 tramos):** Caminos forestales rápidos pero más estrechos (7,4–9,2 m), saltos y rasantes enlazados a curvas cerradas, eses y horquillas (incluyendo 6 en `fi_ss7`, que tenía 0). (HP: 7 → 22, TC: 6 → 154).
- **SWEDEN (7 tramos):** Nieve y hielo más estrechos (7,0–8,6 m), `gripVar` 0,86–0,96 en sectores resbaladizos, horquillas, chicanas y todas las placas de hielo conservadas. (HP: 10 → 14, TC: 1 → 99).
- **SPAIN (8 tramos):** Carreteras de montaña (6,8–8,4 m), compuestas enlazadas, chicanas y horquillas; las 2 rotondas de `es_ss8` conservadas intactas. (HP: 15 → 16, TC: 6 → 115).
- **MONACO (5 tramos):** El país más exigente: tramos alpinos de 5,8–7,2 m, horquillas de 158–178° con `rockCut`/`valley`, fuertes desniveles, túneles y placas de hielo conservados. (HP: 17 → 26, TC: 20 → 108).
- **ARGENTINA (6 tramos):** Caminos serranos estrechos (6,2–7,8 m), barrancos (`valley`) y paredones (`rockCut`), bajadas y horquillas consecutivas; rotondas de `ar_ss5`/`ar_ss6` intactas. (HP: 14 → 30, TC: 12 → 118).
- **UK (4 tramos):** Bosques húmedos de Gales estrechos (6,4–8,0 m), `rutDepth` alto (0,48–0,66), `gripVar` bajo (0,80–0,92), peraltes irregulares y todos los vados intactos. (HP: 11 → 14, TC: 14 → 110).
- **JAPAN (3 tramos):** Asfalto de montaña muy estrecho (6,0–7,4 m), densas secuencias `compound`, horquillas de 156–178° y túneles intactos. (HP: 9 → 18, TC: 3 → 84).
- **USA (3 tramos):** Cañones estrechos (6,4–8,0 m) con `rockCut`/`valley`, zonas rápidas que terminan en frenadas fuertes y horquillas. (HP: 4 → 6, TC: 1 → 40).
- **AUSTRALIA (2 tramos):** Tierra rojiza rápida (7,0–8,6 m) con curvas que se cierran (`tightens`), saltos, rasantes y `gripVar` 0,85–0,95. (HP: 2 → 4, TC: 0 → 28).
- **GREECE (3 tramos):** Grava árida rocosa estrecha (6,2–7,6 m), alto `rutDepth`, cambios bruscos de dirección y horquillas en subida/bajada. (HP: 10 → 18, TC: 20 → 75).
- **GERMANY (4 tramos):** Asfalto rápido-técnico (6,8–8,4 m), rectas seguidas de frenadas fuertes, chicanas y horquillas; rotondas de `de_ss4` intactas. (HP: 5 → 8, TC: 12 → 50).
- **PORTUGAL (1 tramos):** `pt_ss1` (Fafe, 13,7 km): grava estrecha (6,6–8,4 m), salto característico conservado (`crest: 7,0`), rasantes y 8 horquillas cerradas (150–174°). (HP: 6 → 8, TC: 7 → 56).
- **ITALY (1 tramos):** `it_ss1` (Monte Lerno, 12,8 km): grava sarda rocosa (6,0–7,6 m), `Micky's Jump` conservado (`crest: 6,8`), y 10 horquillas cerradas (154–176°) entre rocas. (HP: 12 → 10, TC: 17 → 53).

## 4. Tabla completa de los 54 tramos
| ID | País | Nombre | Long. antes | Long. después | Δ % | HP antes→desp | Curvas téc. antes→desp | Ancho antes→desp | R mín ápice | Oro (s) |
| :--- | :--- | :--- | ---: | ---: | ---: | :---: | :---: | :---: | ---: | ---: |
| `fi_ss1` | finland | OUNINPOHJA MARATHON | 6.01 km | 6.02 km | +0.03% | 1 → 4 | 0 → 19 | 11.6 → 8.2 m | 24.6 m | 197 |
| `fi_ss2` | finland | JYVÄSKYLÄ DEEP FOREST | 4.85 km | 4.85 km | -0.04% | 1 → 2 | 0 → 15 | 11.1 → 8.0 m | 24.0 m | 172 |
| `fi_ss3` | finland | KAKARISTO - HASSI | 5.36 km | 5.32 km | -0.67% | 1 → 4 | 0 → 14 | 11.8 → 8.3 m | 26.0 m | 181 |
| `fi_ss4` | finland | RUUHIMÄKI FOREST | 4.51 km | 4.51 km | -0.02% | 2 → 2 | 0 → 13 | 10.6 → 8.2 m | 21.5 m | 170 |
| `fi_ss5` | finland | KOIKKALA | 4.43 km | 4.43 km | -0.05% | 1 → 2 | 0 → 14 | 10.2 → 8.2 m | 22.5 m | 177 |
| `fi_ss6` | finland | MYHINPÄÄ DEEP FOREST | 4.69 km | 4.69 km | +0.06% | 1 → 2 | 0 → 20 | 10.2 → 8.2 m | 22.5 m | 175 |
| `fi_ss7` | finland | OUNINPOHJA FULL | 14.85 km | 14.77 km | -0.53% | 0 → 6 | 6 → 59 | 11.3 → 8.1 m | 20.5 m | 409 |
| `se_ss1` | sweden | VÄRMLAND SNOWWAY PRO | 4.83 km | 4.83 km | +0.06% | 1 → 2 | 0 → 12 | 10.7 → 8.1 m | 30.5 m | 187 |
| `se_ss2` | sweden | HAGFORS NIGHT MARATHON | 4.44 km | 4.45 km | +0.02% | 1 → 2 | 0 → 18 | 10.4 → 7.6 m | 25.9 m | 173 |
| `se_ss3` | sweden | VARGÅSEN CREST | 4.78 km | 4.76 km | -0.36% | 1 → 2 | 0 → 18 | 10.9 → 7.7 m | 23.5 m | 192 |
| `se_ss4` | sweden | TORSBY SNOWBANKS | 4.04 km | 4.04 km | -0.02% | 3 → 2 | 0 → 9 | 9.9 → 7.8 m | 36.6 m | 180 |
| `se_ss5` | sweden | FINNSKOGEN DEEP WOODS | 4.11 km | 4.11 km | +0.00% | 2 → 2 | 0 → 17 | 9.8 → 7.6 m | 26.1 m | 173 |
| `se_ss6` | sweden | HÖLJES | 4.09 km | 4.09 km | -0.02% | 1 → 2 | 0 → 13 | 10.0 → 7.7 m | 24.4 m | 187 |
| `se_ss7` | sweden | ÅRE SKI PASS | 3.84 km | 3.84 km | +0.00% | 1 → 2 | 1 → 12 | 10.1 → 7.6 m | 23.1 m | 178 |
| `es_ss1` | spain | CATALUNYA GRAND PASS | 4.74 km | 4.74 km | +0.00% | 2 → 2 | 0 → 18 | 10.9 → 7.4 m | 23.5 m | 170 |
| `es_ss2` | spain | COSTA DAURADA ENDURANCE | 4.71 km | 4.71 km | +0.00% | 2 → 2 | 0 → 15 | 10.8 → 7.4 m | 34.7 m | 166 |
| `es_ss3` | spain | EL MONTMELL FAST | 4.94 km | 4.94 km | -0.06% | 1 → 2 | 0 → 19 | 12.1 → 7.5 m | 44.3 m | 168 |
| `es_ss4` | spain | RIUDECANYES PASS | 3.97 km | 3.95 km | -0.55% | 4 → 2 | 1 → 16 | 10.4 → 7.6 m | 21.5 m | 166 |
| `es_ss5` | spain | VALLE D'ARAN | 3.97 km | 3.98 km | +0.03% | 2 → 2 | 1 → 14 | 10.3 → 7.5 m | 26.9 m | 175 |
| `es_ss6` | spain | VILLANOVA DE SAU | 3.65 km | 3.63 km | -0.63% | 2 → 2 | 1 → 13 | 10.4 → 7.3 m | 22.6 m | 168 |
| `es_ss7` | spain | COLL DE LA TEIXETA | 3.56 km | 3.57 km | +0.03% | 2 → 2 | 2 → 11 | 9.7 → 7.7 m | 23.0 m | 175 |
| `es_ss8` | spain | RIUDECANYES 360 INTERCHANGE | 3.68 km | 3.66 km | -0.41% | 0 → 2 | 1 → 9 | 11.1 → 7.9 m | 24.0 m | 170 |
| `mc_ss1` | monaco | COL DE TURINI NIGHT | 4.63 km | 4.60 km | -0.69% | 5 → 4 | 0 → 16 | 9.0 → 6.7 m | 24.4 m | 199 |
| `mc_ss2` | monaco | COL DE BRAUS ICE PASS | 4.34 km | 4.34 km | -0.02% | 4 → 4 | 0 → 14 | 9.0 → 6.4 m | 25.5 m | 182 |
| `mc_ss3` | monaco | LA BOLLÈNE - VÉSUBIE | 3.99 km | 4.01 km | +0.43% | 4 → 4 | 0 → 13 | 8.9 → 6.5 m | 25.4 m | 194 |
| `mc_ss4` | monaco | SISTERON - THOARD | 4.35 km | 4.32 km | -0.73% | 2 → 4 | 0 → 15 | 9.8 → 6.5 m | 33.2 m | 199 |
| `mc_ss5` | monaco | TURINI - LA BOLLÈNE ENDURANCE | 11.83 km | 11.91 km | +0.70% | 2 → 10 | 20 → 50 | 9.6 → 6.6 m | 27.3 m | 432 |
| `ar_ss1` | argentina | EL CÓNDOR - COPINA | 6.07 km | 6.07 km | +0.00% | 3 → 6 | 4 → 18 | 9.2 → 7.0 m | 26.9 m | 216 |
| `ar_ss2` | argentina | MINA CLAVERO - GIULIO CESARE | 5.22 km | 5.18 km | -0.80% | 3 → 6 | 2 → 16 | 9.3 → 7.0 m | 26.0 m | 200 |
| `ar_ss3` | argentina | TANTI - VILLA BUSTOS | 4.79 km | 4.79 km | +0.00% | 1 → 4 | 0 → 15 | 11.4 → 7.0 m | 18.2 m | 197 |
| `ar_ss4` | argentina | SANTA ROSA - SAN AGUSTÍN | 4.05 km | 4.05 km | +0.12% | 3 → 4 | 0 → 14 | 10.4 → 6.9 m | 24.3 m | 190 |
| `ar_ss5` | argentina | ROTONDA LAS BAJADAS | 3.76 km | 3.73 km | -0.88% | 0 → 2 | 0 → 9 | 10.6 → 7.4 m | 20.0 m | 169 |
| `ar_ss6` | argentina | ALTAS CUMBRES MARATÓN | 12.32 km | 12.25 km | -0.52% | 4 → 8 | 6 → 46 | 10.4 → 7.2 m | 22.0 m | 406 |
| `uk_ss1` | uk | TYLWCH | 4.63 km | 4.62 km | -0.28% | 2 → 2 | 0 → 17 | 9.9 → 7.2 m | 19.7 m | 202 |
| `uk_ss2` | uk | DYLIFE (CLWYEDOG) | 4.81 km | 4.78 km | -0.62% | 1 → 2 | 0 → 19 | 10.1 → 7.1 m | 20.4 m | 200 |
| `uk_ss3` | uk | CARDIFF CROSSROADS | 3.07 km | 3.07 km | -0.03% | 0 → 2 | 2 → 6 | 10.0 → 7.4 m | 18.6 m | 166 |
| `uk_ss4` | uk | HAFREN — SWEET LAMB | 13.95 km | 13.83 km | -0.83% | 8 → 8 | 12 → 68 | 9.0 → 7.1 m | 23.2 m | 460 |
| `jp_ss1` | japan | YUZAWA | 4.53 km | 4.53 km | -0.00% | 3 → 4 | 2 → 19 | 9.7 → 6.5 m | 21.8 m | 198 |
| `jp_ss2` | japan | TOKAMACHI | 4.74 km | 4.74 km | +0.06% | 2 → 4 | 1 → 14 | 9.7 → 6.7 m | 25.3 m | 203 |
| `jp_ss3` | japan | NIIGATA MOUNTAIN PASS | 12.69 km | 12.75 km | +0.46% | 4 → 10 | 0 → 51 | 9.8 → 6.7 m | 23.2 m | 431 |
| `us_ss1` | usa | PINE VALLEY | 4.17 km | 4.17 km | -0.07% | 1 → 2 | 0 → 15 | 10.3 → 7.2 m | 24.9 m | 180 |
| `us_ss2` | usa | WOOD COVE | 4.07 km | 4.03 km | -0.98% | 1 → 2 | 0 → 11 | 10.2 → 7.1 m | 23.2 m | 176 |
| `us_ss3` | usa | RED MESA CANYON | 3.54 km | 3.53 km | -0.37% | 2 → 2 | 1 → 14 | 10.1 → 7.2 m | 25.2 m | 178 |
| `au_ss1` | australia | ELLENDALE | 4.15 km | 4.15 km | -0.02% | 1 → 2 | 0 → 15 | 10.7 → 7.8 m | 23.6 m | 170 |
| `au_ss2` | australia | MANJIMUP | 4.13 km | 4.13 km | -0.02% | 1 → 2 | 0 → 13 | 10.4 → 7.7 m | 18.2 m | 172 |
| `gr_ss1` | greece | EMBESOS | 3.82 km | 3.83 km | +0.13% | 2 → 4 | 1 → 13 | 9.9 → 6.9 m | 25.5 m | 190 |
| `gr_ss2` | greece | FOURNA | 3.79 km | 3.79 km | +0.00% | 2 → 4 | 1 → 13 | 9.8 → 6.8 m | 27.1 m | 185 |
| `gr_ss3` | greece | FTIÓTIDE TARZÁN | 11.95 km | 12.04 km | +0.71% | 6 → 10 | 18 → 49 | 9.9 → 6.9 m | 22.5 m | 433 |
| `de_ss1` | germany | MOSEL WEINBERGE | 3.72 km | 3.72 km | -0.08% | 2 → 2 | 4 → 17 | 9.6 → 7.5 m | 26.3 m | 166 |
| `de_ss2` | germany | BAUMHOLDER TAL | 3.80 km | 3.80 km | +0.03% | 2 → 2 | 2 → 12 | 9.8 → 7.5 m | 24.3 m | 169 |
| `de_ss3` | germany | HUNSRÜCK KREUZUNG | 3.79 km | 3.79 km | -0.16% | 1 → 2 | 4 → 12 | 9.9 → 7.5 m | 23.1 m | 164 |
| `de_ss4` | germany | MOSEL KREISVERKEHR | 3.60 km | 3.59 km | -0.36% | 0 → 2 | 2 → 9 | 10.2 → 7.9 m | 22.0 m | 165 |
| `pt_ss1` | portugal | FAFE — PEDRA SENTADA | 13.82 km | 13.79 km | -0.21% | 6 → 8 | 7 → 56 | 9.6 → 7.6 m | 23.2 m | 448 |
| `it_ss1` | italy | MONTE LERNO — MICKY'S JUMP | 12.85 km | 12.83 km | -0.15% | 12 → 10 | 17 → 53 | 8.6 → 6.8 m | 21.7 m | 462 |

## 5. Simulación de escenarios de conducción (modelo Python)
Simulación analítica usando las ecuaciones horizontales de `physics_rigid.js` (`gripVar = 0,92`, ápice de horquilla `R = 28 m`, curva media `R = 65 m`):

| Vehículo | Superficie | Lat. G antes→desp | Radio mín. a 150 km/h (Esc. A) | Vel. máx. horquilla R=28 m (Esc. B) | Vel. máx. curva media R=65 m (Esc. C) | Punta recta (Esc. D) |
| :--- | :--- | :---: | ---: | ---: | ---: | ---: |
| akira_gr_rally1 (AWD Rally1) | gravel | 2.07 → 1.28 G | 153 m (vs 28 m) | ~68 km/h | ~103 km/h | 212 km/h |
| akira_gr_rally1 (AWD Rally1) | tarmac | 2.79 → 1.83 G | 97 m (vs 28 m) | ~81 km/h | ~123 km/h | 212 km/h |
| akira_gr_rally1 (AWD Rally1) | snow | 1.65 → 1.03 G | 192 m (vs 28 m) | ~60 km/h | ~92 km/h | 212 km/h |
| hoshino_kaze_wrc98 (AWD 98) | gravel | 1.93 → 1.20 G | 164 m (vs 28 m) | ~65 km/h | ~99 km/h | 198 km/h |
| hoshino_kaze_wrc98 (AWD 98) | tarmac | 2.56 → 1.67 G | 106 m (vs 28 m) | ~77 km/h | ~118 km/h | 198 km/h |
| hoshino_kaze_wrc98 (AWD 98) | snow | 1.56 → 0.97 G | 202 m (vs 28 m) | ~59 km/h | ~90 km/h | 198 km/h |
| akira_apex_86 (RWD Street) | gravel | 1.61 → 1.00 G | 196 m (vs 28 m) | ~60 km/h | ~91 km/h | 192 km/h |
| akira_apex_86 (RWD Street) | tarmac | 2.60 → 1.70 G | 104 m (vs 28 m) | ~78 km/h | ~119 km/h | 192 km/h |
| akira_apex_86 (RWD Street) | snow | 1.30 → 0.81 G | 243 m (vs 28 m) | ~54 km/h | ~82 km/h | 192 km/h |

## 6. Pruebas ejecutadas y pendientes
- **Ejecutado y verificado en este entorno:** simulación geométrica exacta de los 54 tramos (0 autointersecciones, todos dentro de ±0,98 % de longitud, preservación exacta de puentes/túneles/rotondas, mínimo 2 horquillas por tramo, solo tipos de segmento nativos), verificación de sintaxis JS estricta en todos los archivos modificados, verificación de que los 5 circuitos son idénticos byte a byte a `v6.2.32`, verificación de `manifest.js`, compatibilidad Three.js r128, JSON/JSON-LD (`6.2.33`) e integridad del ZIP (`testzip()`).
- **Pendiente en PC local (no hay `node`/`npm` ni WebGL en este sandbox):** ejecutar `npm run build` y probar la conducción en vivo en el navegador (sensación del volante/teclado en los escenarios A–D, audio del copiloto, colisiones de rocas/árboles y calibración fina de `targetTimes` tras correr varias etapas).
