/* ==========================================================
   STAGEMETRY v6.0 — Content Manifest (Plug-and-Play Index)
   ==========================================================
   How to add new content without touching the engine:
   1. Create a .js file inside `src/data/` (see `docs/templates/`).
   2. Add its path below (relative to `src/`).
   3. Both dev mode (`loader.js`) and `npm run build` read this
      exact file and preserve its loading order.
   ========================================================== */
window.CMR_CONTENT_MANIFEST = {
  system: [
    "data/system/config.js",
    "data/system/driver_profile.js",
    "data/system/instructions.js"
  ],

  modes: [
    "data/modes/career_mode.js",
    "data/modes/world_championship.js",
    "data/modes/single_stage.js"
  ],

  cars: [
    "data/cars/rally/akira_gr_rally1.js",
    "data/cars/rally/haneul_n20_rally1.js",
    "data/cars/rally/calder_kestrel_rally1.js",
    "data/cars/rally/hoshino_kaze_wrc98.js",
    "data/cars/rally/nordwerk_s1_e2.js",
    "data/cars/rally/valois_t16_evo2.js",
    "data/cars/rally/lumiere_c3_rally2_rossi.js",
    "data/cars/circuit/zuffen_992_gt3.js",
    "data/cars/circuit/bellini_296_gt3.js",
    "data/cars/circuit/stern_v8_gt3.js",
    "data/cars/circuit/kuroda_r35_time_attack.js",
    "data/cars/circuit/akira_gr10_lmh.js",
    "data/cars/circuit/merton_apex_p1r.js",
    "data/cars/drift/akira_a70_kurokaze.js",
    "data/cars/drift/kuroda_s15_dspec.js",
    "data/cars/drift/hiro_rotor7_fd.js",
    "data/cars/drift/bavaria_e46_drift.js",
    "data/cars/drift/daito_jz_tourer.js",
    "data/cars/drift/valiant_z08_formula.js",
    "data/cars/street/kuroda_r34_vspec.js",
    "data/cars/street/hoshino_kaze_22s.js",
    "data/cars/street/akira_apex_86.js",
    "data/cars/street/nordwerk_r32_street.js",
    "data/cars/street/akira_ns_r.js",
    "data/cars/street/zuffen_73_rs.js",
    "data/cars/offroad/daito_mpr10_dakar.js",
    "data/cars/offroad/akira_dkr_hiryu_t1.js",
    "data/cars/offroad/sierra_baja_tt1000.js",
    "data/cars/offroad/vanguard_sandstorm_buggy.js",
    "data/cars/offroad/sierra_canyon_4x4.js",
    "data/cars/offroad/warwick_highland_d110.js",
    "data/cars/workshop_config.js"
  ],

  stages: [
    "data/stages/finland/stage_1_ouninpohja.js",
    "data/stages/finland/stage_2_jyvaskyla.js",
    "data/stages/finland/stage_3_kakaristo_hassi.js",
    "data/stages/finland/stage_4_ruuhimaki.js",
    "data/stages/finland/stage_5_koikkala.js",
    "data/stages/finland/stage_6_myhinpaa_bosque.js",
    "data/stages/finland/stage_7_ouninpohja_full.js",
    "data/stages/finland/pacenotes_fi.js",
    "data/stages/sweden/stage_1_varmland.js",
    "data/stages/sweden/stage_2_hagfors.js",
    "data/stages/sweden/stage_3_vargasen.js",
    "data/stages/sweden/stage_4_torsby.js",
    "data/stages/sweden/stage_5_finnskogen_bosque.js",
    "data/stages/sweden/stage_6_holjes.js",
    "data/stages/sweden/stage_7_are_ski_pass.js",
    "data/stages/sweden/pacenotes_se.js",
    "data/stages/spain/stage_1_cataluna.js",
    "data/stages/spain/stage_2_costa_daurada.js",
    "data/stages/spain/stage_3_el_montmell.js",
    "data/stages/spain/stage_4_riudecanyes.js",
    "data/stages/spain/stage_5_valle_d_aran.js",
    "data/stages/spain/stage_6_villanova_de_sau.js",
    "data/stages/spain/stage_7_coll_teixeta.js",
    "data/stages/spain/stage_8_riudecanyes_interchange.js",
    "data/stages/spain/pacenotes_es.js",
    "data/stages/monaco/stage_1_col_de_turini.js",
    "data/stages/monaco/stage_2_col_de_braus.js",
    "data/stages/monaco/stage_3_la_bollene.js",
    "data/stages/monaco/stage_4_sisteron.js",
    "data/stages/monaco/stage_5_turini_endurance.js",
    "data/stages/monaco/pacenotes_mc.js",
    "data/stages/argentina/stage_1_el_condor_copina.js",
    "data/stages/argentina/stage_2_mina_clavero.js",
    "data/stages/argentina/stage_3_tanti_villa_bustos.js",
    "data/stages/argentina/stage_4_santa_rosa.js",
    "data/stages/argentina/stage_5_rotonda_las_bajadas.js",
    "data/stages/argentina/stage_6_altas_cumbres_maraton.js",
    "data/stages/argentina/pacenotes_ar.js",
    "data/stages/uk/stage_1_tylwch.js",
    "data/stages/uk/stage_2_dylife_clwyedog.js",
    "data/stages/uk/stage_3_cardiff_crossroads.js",
    "data/stages/uk/pacenotes_uk.js",
    "data/stages/japan/stage_1_yuzawa.js",
    "data/stages/japan/stage_2_tokamachi.js",
    "data/stages/japan/stage_3_niigata_pass.js",
    "data/stages/japan/pacenotes_jp.js",
    "data/stages/usa/stage_1_pine_valley.js",
    "data/stages/usa/stage_2_wood_cove.js",
    "data/stages/usa/stage_3_pikes_peak_canyon.js",
    "data/stages/usa/pacenotes_us.js",
    "data/stages/australia/stage_1_ellendale.js",
    "data/stages/australia/stage_2_manjimup.js",
    "data/stages/australia/pacenotes_au.js",
    "data/stages/greece/stage_1_embesos.js",
    "data/stages/greece/stage_2_fourna.js",
    "data/stages/greece/stage_3_tarzan.js",
    "data/stages/greece/pacenotes_gr.js",
    "data/stages/germany/stage_1_mosel_weinberge.js",
    "data/stages/germany/stage_2_baumholder_tal.js",
    "data/stages/germany/stage_3_panzerplatte_kreuzung.js",
    "data/stages/germany/stage_4_mosel_kreisverkehr.js",
    "data/stages/germany/pacenotes_de.js",
    "data/stages/circuits/circuit_1_test.js",
    "data/stages/circuits/circuit_2_velocidad.js",
    "data/stages/circuits/circuit_3_valle_eses.js",
    "data/stages/circuits/circuit_4_ardenas.js",
    "data/stages/circuits/circuit_5_spa.js"
  ],

  mechanics: [
    "data/mechanics/vehicle_state.js",
    "data/mechanics/service_zone.js",
    "data/mechanics/penalties.js"
  ]
};
