# STAGEMETRY v6.2.34 — Global Lighting Overhaul, Donaciones y Portada Móvil

## 1. Renovación de iluminación y rendering
- **Sol único con *texel-snapping* (`engine.js`, `visual_fx.js`):** eliminada la sobrescritura duplicada de `sunLight.position` en `visual_fx.js`; centralizado en `updateSunShadowTransform()` con `sunDist = 110`, frustum `near = 20 / far = 210` y `bias`/`normalBias` por nivel de sombra.
- **Sincronización de horizonte (`weather.js`, `visual_fx.js`, `horizon_world.js`):** `HorizonWorld.applyWeather` ahora corre después de `SkyDome.apply` y refleja `fogHex` en el agua.
- **Balance global y perfiles (`weather.js`, `place_light.js`, `sky_dome.js`):** relación sol/hemisférica equilibrada (`~4.9:1` día, `exposure: 0.90`, `fogDensity: 0.0024`), atardecer cálido natural (`#c89a82`), bosques con relleno legible (`hemiMult: 1.12–1.18`), nieve fría sin quemar (`0.84–0.85`) y noche nivel Spa (`0.24 / 0.22`, `exposure: 0.98`).
- **Túneles y showroom (`weather.js`, `stage_builder.js`, `tunnel_fx_hd.js`, `setup.js`):** adaptación ocular suave en túneles (hasta `1.04`), hormigón oscurecido (`0x7e858f`), `bumpMap` reutilizado (0 VRAM extra), atenuación suave en `updateTunnelLights`, rebote cálido controlado (`0.58`) y exposición aislada (`0.98`) en el showroom.
- **Halos y PBR (`iconic_rally_fx.js`, `circuit_details_hd.js`, `visual_fx.js`, `cars_hd.js`, `stage_builder.js`):** bengalas nocturnas calibradas (`5.6`, 34 m, aura `2.6×`), `sunGlare` reducido (`0.46`/`0.34`), pintura/vidrios/neumáticos PBR más naturales, `envMapIntensity` atenuado en climas oscuros y sombra AO reforzada (`0.84`).

## 2. Donaciones y portada móvil
- **Donaciones dentro del juego (`credits_ui.js`, `menus.js`, `career_ui.js`, `credits-save.css`):** PayPal (`https://www.paypal.com/ncp/payment/AWHKQPKLF7MMY`) activo + tarjeta de Ualá lista para activarse al completar `SUPPORT_CONFIG.ualaAlias` (con copiado rápido). Accesible desde el botón **DONAR** en la portada, **DONACIONES** en el Hub, la sub-pestaña **DONACIONES** en Ajustes y dentro de Créditos.
- **Portada limpia y responsiva (`menus.js`, `credits-save.css`):** eliminada la línea `59 tramos y circuitos. 32 vehículos.` en el inicio; logo y botones reescalados para PC (`min(390px, 34vw)`), celular horizontal (`min(215px, 27vw)`, botones de `36px`, sin tapar el auto) y celular vertical (`min(270px, 70vw)`, barra inferior centrada).

## 3. Escenarios revisados (59 en total)
| ID | País | Tipo | Nombre | Clima base | Túneles |
| :--- | :--- | :--- | :--- | :--- | ---: |
| `ar_ss1` | argentina | Rally | EL CÓNDOR - COPINA | day | 0 |
| `ar_ss2` | argentina | Rally | MINA CLAVERO - GIULIO CESARE | sunset | 0 |
| `ar_ss3` | argentina | Rally | TANTI - VILLA BUSTOS | day | 0 |
| `ar_ss4` | argentina | Rally | SANTA ROSA - SAN AGUSTÍN | rain | 0 |
| `ar_ss5` | argentina | Rally | ROTONDA LAS BAJADAS | day | 0 |
| `ar_ss6` | argentina | Rally | ALTAS CUMBRES MARATÓN | day | 0 |
| `au_ss1` | australia | Rally | ELLENDALE | day | 0 |
| `au_ss2` | australia | Rally | MANJIMUP | sunset | 0 |
| `fi_ss1` | finland | Rally | OUNINPOHJA MARATHON | day | 0 |
| `fi_ss2` | finland | Rally | JYVÄSKYLÄ DEEP FOREST | sunset | 1 |
| `fi_ss3` | finland | Rally | KAKARISTO - HASSI | overcast | 0 |
| `fi_ss4` | finland | Rally | RUUHIMÄKI FOREST | rain | 1 |
| `fi_ss5` | finland | Rally | KOIKKALA | day | 0 |
| `fi_ss6` | finland | Rally | MYHINPÄÄ DEEP FOREST | day | 0 |
| `fi_ss7` | finland | Rally | OUNINPOHJA FULL | day | 0 |
| `de_ss1` | germany | Rally | MOSEL WEINBERGE | day | 0 |
| `de_ss2` | germany | Rally | BAUMHOLDER TAL | overcast | 1 |
| `de_ss3` | germany | Rally | HUNSRÜCK KREUZUNG | overcast | 0 |
| `de_ss4` | germany | Rally | MOSEL KREISVERKEHR | day | 0 |
| `gr_ss1` | greece | Rally | EMBESOS | day | 0 |
| `gr_ss2` | greece | Rally | FOURNA | sunset | 0 |
| `gr_ss3` | greece | Rally | FTIÓTIDE TARZÁN | day | 0 |
| `it_ss1` | italy | Rally | MONTE LERNO — MICKY'S JUMP | day | 0 |
| `jp_ss1` | japan | Rally | YUZAWA | rain | 1 |
| `jp_ss2` | japan | Rally | TOKAMACHI | overcast | 1 |
| `jp_ss3` | japan | Rally | NIIGATA MOUNTAIN PASS | rain | 2 |
| `mc_ss1` | monaco | Rally | COL DE TURINI NIGHT | night | 1 |
| `mc_ss2` | monaco | Rally | COL DE BRAUS ICE PASS | sunset | 1 |
| `mc_ss3` | monaco | Rally | LA BOLLÈNE - VÉSUBIE | day | 2 |
| `mc_ss4` | monaco | Rally | SISTERON - THOARD | snowfall | 0 |
| `mc_ss5` | monaco | Rally | TURINI - LA BOLLÈNE ENDURANCE | sunset | 2 |
| `pt_ss1` | portugal | Rally | FAFE — PEDRA SENTADA | day | 0 |
| `es_ss1` | spain | Rally | CATALUNYA GRAND PASS | day | 2 |
| `es_ss2` | spain | Rally | COSTA DAURADA ENDURANCE | rain | 1 |
| `es_ss3` | spain | Rally | EL MONTMELL FAST | day | 1 |
| `es_ss4` | spain | Rally | RIUDECANYES PASS | sunset | 0 |
| `es_ss5` | spain | Rally | VALLE D'ARAN | day | 1 |
| `es_ss6` | spain | Rally | VILLANOVA DE SAU | sunset | 0 |
| `es_ss7` | spain | Rally | COLL DE LA TEIXETA | sunset | 1 |
| `es_ss8` | spain | Rally | RIUDECANYES 360 INTERCHANGE | day | 0 |
| `se_ss1` | sweden | Rally | VÄRMLAND SNOWWAY PRO | snowfall | 1 |
| `se_ss2` | sweden | Rally | HAGFORS NIGHT MARATHON | night | 1 |
| `se_ss3` | sweden | Rally | VARGÅSEN CREST | day | 0 |
| `se_ss4` | sweden | Rally | TORSBY SNOWBANKS | snowfall | 1 |
| `se_ss5` | sweden | Rally | FINNSKOGEN DEEP WOODS | overcast | 1 |
| `se_ss6` | sweden | Rally | HÖLJES | snowfall | 0 |
| `se_ss7` | sweden | Rally | ÅRE SKI PASS | day | 0 |
| `uk_ss1` | uk | Rally | TYLWCH | rain | 0 |
| `uk_ss2` | uk | Rally | DYLIFE (CLWYEDOG) | overcast | 0 |
| `uk_ss3` | uk | Rally | CARDIFF CROSSROADS | overcast | 0 |
| `uk_ss4` | uk | Rally | HAFREN — SWEET LAMB | overcast | 0 |
| `us_ss1` | usa | Rally | PINE VALLEY | day | 0 |
| `us_ss2` | usa | Rally | WOOD COVE | sunset | 0 |
| `us_ss3` | usa | Rally | RED MESA CANYON | sunset | 0 |
| `cr_c1` | circuit | Circuito | STAGEMETRY TEST CIRCUIT | day | 0 |
| `cr_c2` | circuit | Circuito | TEMPLO DE LA VELOCIDAD | day | 0 |
| `cr_c3` | circuit | Circuito | VALLE DE LAS ESES | sunset | 0 |
| `cr_c4` | circuit | Circuito | CIRCUITO DE LAS ARDENAS | overcast | 0 |
| `cr_spa` | circuit | Circuito | SPA-FRANCORCHAMPS | overcast | 0 |
