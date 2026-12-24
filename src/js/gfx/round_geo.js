/* ==========================================================
   Stagemetry v5.4 — Cuerpos redondeados para la gente
   Devuelve piezas con las mismas medidas y el mismo centro que la
   caja que reemplazan, así sirven tal cual en poses e instancias.
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};
  if (typeof THREE === "undefined") return;

  function lathe(profile, segs, w, h, d) {
    var pts = [];
    for (var i = 0; i < profile.length; i++) pts.push(new THREE.Vector2(profile[i][0], profile[i][1]));
    var g = new THREE.LatheGeometry(pts, segs);
    g.scale(w, h, d);
    g.computeVertexNormals();
    return g;
  }

  // Brazo o pierna: más ancho arriba, afinado en la articulación
  function limb(w, h, d) {
    return lathe([[0, -0.5], [0.40, -0.5], [0.47, -0.43], [0.40, -0.12], [0.44, 0.02], [0.50, 0.30], [0.47, 0.45], [0.30, 0.5], [0, 0.5]], 8, w, h, d);
  }

  // Torso: cadera, cintura, pecho y hombros caídos
  function torso(w, h, d) {
    return lathe([[0, -0.5], [0.40, -0.5], [0.43, -0.36], [0.40, -0.08], [0.48, 0.22], [0.50, 0.36], [0.34, 0.47], [0.14, 0.5], [0, 0.5]], 10, w, h, d);
  }

  // Cabeza o mano
  function head(w, h, d) {
    var g = new THREE.SphereGeometry(0.5, 10, 8);
    g.scale(w, h, d);
    return g;
  }

  // Bufanda, gorra o vincha: anillo bajo de bordes redondeados
  function band(w, h, d) {
    return lathe([[0, -0.5], [0.44, -0.5], [0.50, -0.2], [0.50, 0.2], [0.42, 0.5], [0, 0.5]], 10, w, h, d);
  }

  // Dos piernas en una sola pieza (para multitudes dibujadas por instancias)
  function legsPair(w, h, d) {
    var legW = w * 0.46, off = w * 0.27;
    var a = limb(legW, h, d).toNonIndexed(), b = limb(legW, h, d).toNonIndexed();
    a.translate(off, 0, 0); b.translate(-off, 0, 0);
    var names = ["position", "normal", "uv"], out = new THREE.BufferGeometry();
    for (var n = 0; n < names.length; n++) {
      var A = a.getAttribute(names[n]), B = b.getAttribute(names[n]);
      var arr = new Float32Array(A.array.length + B.array.length);
      arr.set(A.array, 0); arr.set(B.array, A.array.length);
      out.setAttribute(names[n], new THREE.BufferAttribute(arr, A.itemSize));
    }
    a.dispose(); b.dispose();
    return out;
  }

  window.CMR.RoundGeo = { limb: limb, torso: torso, head: head, band: band, legsPair: legsPair };
})();
