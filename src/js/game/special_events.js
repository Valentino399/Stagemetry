/* ==========================================================
   Stagemetry v5.4 — Eventos especiales
   Tramos con un clima particular que cambia durante la pasada.
   Se abren juntando medallas en los tramos normales.
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var KEY_RESULTS = "cmr04_v2_event_results";

  // steps: clima que rige desde cada punto del recorrido (0 = largada, 1 = llegada)
  var EVENTS = [
    {
      id: "ev_copina_storm", stageId: "ar_ss1", name: "TORMENTA EN COPINA",
      desc: "Largás nublado y a mitad de camino se larga a llover sobre el ripio.",
      medalsNeeded: 0, targetFactor: 1.10, carId: null,
      steps: [{ at: 0, weather: "overcast" }, { at: 0.40, weather: "rain" }]
    },
    {
      id: "ev_ouninpohja_dusk", stageId: "fi_ss1", name: "ANOCHECER EN OUNINPOHJA",
      desc: "Salís con el sol bajo y terminás de noche, con los saltos a ciegas.",
      medalsNeeded: 2, targetFactor: 1.08, carId: null,
      steps: [{ at: 0, weather: "sunset" }, { at: 0.50, weather: "night" }]
    },
    {
      id: "ev_turini_snow", stageId: "mc_ss1", name: "NEVADA EN EL TURINI",
      desc: "Empieza nublado, arriba nieva y la bajada es de noche.",
      medalsNeeded: 4, targetFactor: 1.14, carId: null,
      steps: [{ at: 0, weather: "overcast" }, { at: 0.30, weather: "snowfall" }, { at: 0.72, weather: "night" }]
    },
    {
      id: "ev_daurada_manta", stageId: "es_ss2", name: "COSTA DAURADA CON EL APEX 86",
      desc: "Asfalto mojado con tracción trasera. Al final sale el sol.",
      medalsNeeded: 6, targetFactor: 1.20, carId: "akira_apex_86",
      steps: [{ at: 0, weather: "rain" }, { at: 0.62, weather: "sunset" }]
    }
  ];

  var active = null;      // { ev, reached }
  var lastResult = null;

  function byId(id) {
    for (var i = 0; i < EVENTS.length; i++) if (EVENTS[i].id === id) return EVENTS[i];
    return null;
  }

  // Un evento se abre cuando juntaste al menos las medallas que pide.
  function isUnlocked(ev, medalCount) {
    return !!ev && (medalCount || 0) >= (ev.medalsNeeded || 0);
  }

  // Clima que corresponde a un punto del recorrido: el último paso ya alcanzado.
  function weatherAt(ev, progress) {
    var w = ev.steps[0].weather, p = Math.max(0, Math.min(1, progress || 0));
    for (var i = 0; i < ev.steps.length; i++) {
      if (p >= ev.steps[i].at) w = ev.steps[i].weather;
    }
    return w;
  }

  // Cuenta medallas de oro, plata o bronce; terminar sin medalla no suma.
  function countMedals(records) {
    var n = 0;
    for (var k in records) {
      if (!Object.prototype.hasOwnProperty.call(records, k)) continue;
      var m = records[k] && records[k].medal;
      if (m === "gold" || m === "silver" || m === "bronze") n++;
    }
    return n;
  }

  function targetTime(ev) {
    var st = window.CMR.StageData ? window.CMR.StageData.getStageById(ev.stageId) : null;
    return st && st.targetTimes ? st.targetTimes.gold * ev.targetFactor : null;
  }

  function loadResults() {
    try {
      var parsed = JSON.parse(localStorage.getItem(KEY_RESULTS) || "{}");
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (e) { return {}; }
  }

  function medals() {
    return window.CMR.Storage ? countMedals(window.CMR.Storage.getAllRecords()) : 0;
  }

  function list() {
    var n = medals(), res = loadResults(), out = [];
    for (var i = 0; i < EVENTS.length; i++) {
      var ev = EVENTS[i];
      var st = window.CMR.StageData ? window.CMR.StageData.getStageById(ev.stageId) : null;
      if (!st || st.id !== ev.stageId) continue;
      out.push({
        event: ev, stage: st, unlocked: isUnlocked(ev, n), medalsHave: n,
        target: targetTime(ev), best: res[ev.id] || null
      });
    }
    return out;
  }

  function begin(id) {
    var ev = byId(id);
    if (!ev) return false;
    active = { ev: ev, reached: 0 };
    lastResult = null;
    return true;
  }

  window.CMR.SpecialEvents = {
    EVENTS: EVENTS,
    isUnlocked: isUnlocked,
    weatherAt: weatherAt,
    countMedals: countMedals,
    list: list,
    begin: begin,
    cancel: function () { active = null; },
    getActive: function () { return active ? active.ev : null; },
    getLastResult: function () { return lastResult; }
  };

  if (!window.CMR.Events) return;

  window.CMR.Events.on("stage:loaded", function (d) {
    if (!active) return;
    if (!d || d.id !== active.ev.stageId) { active = null; return; }
    active.reached = 0;
  });

  window.CMR.Events.on("engine:frame", function () {
    if (!active) return;
    var sm = window.CMR.StageManager, ws = window.CMR.WeatherSystem;
    if (!sm || !ws || !sm.getProgress) return;
    if (sm.isStageFinished && sm.isStageFinished()) return;
    var def = sm.getCurrentStageDef ? sm.getCurrentStageDef() : null;
    if (!def || def.id !== active.ev.stageId) return;
    var p = sm.getProgress();
    if (p > active.reached) active.reached = p;
    var want = weatherAt(active.ev, active.reached);
    if (ws.getCurrentId() !== want) {
      ws.apply(want, true);
      var w = window.CMR.StageData ? window.CMR.StageData.getWeather(want) : null;
      var ctx = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
      if (active.reached > 0.02 && ctx && ctx.showToast && w) ctx.showToast("CAMBIA EL TIEMPO: " + w.name);
    }
  });

  window.CMR.Events.on("stage:finish", function (data) {
    if (!active || !data || data.stageId !== active.ev.stageId) return;
    var ev = active.ev, res = loadResults(), prev = res[ev.id] || null;
    var target = targetTime(ev);
    var improved = !prev || data.time < prev.time;
    if (improved) {
      res[ev.id] = {
        time: data.time,
        carId: window.CMR.CarSpecs ? window.CMR.CarSpecs.getSelectedId() : null,
        beatTarget: target !== null && data.time <= target,
        date: new Date().toISOString().slice(0, 10)
      };
      try { localStorage.setItem(KEY_RESULTS, JSON.stringify(res)); } catch (e) {}
    }
    lastResult = { event: ev, time: data.time, target: target, beatTarget: target !== null && data.time <= target, improved: improved };
  });
})();
