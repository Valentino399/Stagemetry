/* ==========================================================
   CMR 04 PRO v2 — Event Bus Desacoplado
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};
  var listeners = {};

  window.CMR.Events = {
    on: function (name, fn) {
      if (!listeners[name]) listeners[name] = [];
      listeners[name].push(fn);
      return function off() {
        var arr = listeners[name];
        if (!arr) return;
        var idx = arr.indexOf(fn);
        if (idx >= 0) arr.splice(idx, 1);
      };
    },
    emit: function (name, payload) {
      var arr = listeners[name];
      if (!arr) return;
      for (var i = 0; i < arr.length; i++) {
        try { arr[i](payload); } catch (e) { console.error("[CMR.Events]", name, e); }
      }
    }
  };
})();
