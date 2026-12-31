import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { transform } from "esbuild";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "src");
const DIST = path.join(ROOT, "dist");
const USE_OBF = process.argv.includes("--obfuscate");

// Only lightweight UI / progression / save modules are eligible for optional obfuscation.
// Hot loops (physics_rigid, cars_hd, stage_builder, etc.) are intentionally excluded to preserve FPS.
const OBF_ALLOWLIST = new Set([
  "js/game/career.js",
  "js/game/save_manager.js",
  "js/game/storage.js",
  "js/game/championship.js",
  "js/game/special_events.js",
  "js/ui/career_ui.js",
  "js/ui/menus.js",
  "js/ui/credits_ui.js",
  "js/ui/split_screen_ui.js",
  "js/vehicles/setup.js",
  "js/vehicles/garage_stats.js"
]);

function read(fp) {
  return fs.readFileSync(fp, "utf8");
}

function write(fp, content) {
  fs.mkdirSync(path.dirname(fp), { recursive: true });
  fs.writeFileSync(fp, content, "utf8");
}

function kb(bytes) {
  return (bytes / 1024).toFixed(1) + " KB";
}

function getOrderedScripts() {
  const loaderSrc = read(path.join(SRC, "js/core/loader.js"));
  const manMatch = loaderSrc.match(/var\s+MANIFEST\s*=\s*(\[[\s\S]*?\n\s*\]);/);
  if (!manMatch) throw new Error("Could not locate MANIFEST array inside src/js/core/loader.js");

  const loaderCtx = vm.createContext({});
  const manifest = vm.runInContext(`(${manMatch[1]})`, loaderCtx);

  const contentCtx = vm.createContext({ window: {} });
  vm.runInContext(read(path.join(SRC, "manifest.js")), contentCtx);
  const cm = contentCtx.window.CMR_CONTENT_MANIFEST || {};
  const groupKeys = ["system", "modes", "cars", "stages", "mechanics"];

  const ordered = [];
  for (const item of manifest) {
    ordered.push({ src: item.src, part: item.part || "p2" });
    if (item.src === "manifest.js") {
      for (const gk of groupKeys) {
        const arr = cm[gk];
        if (!Array.isArray(arr)) continue;
        for (const rel of arr) ordered.push({ src: rel, part: "p2" });
      }
    }
  }
  return ordered;
}

function getOrderedStyles(indexHtml) {
  const blockMatch = indexHtml.match(/<!--\s*styles:start\s*-->([\s\S]*?)<!--\s*styles:end\s*-->/);
  if (!blockMatch) throw new Error("Could not locate styles:start/end markers in src/index.html");
  const styles = [];
  const re = /href="([^"]+\.css)"/g;
  let m;
  while ((m = re.exec(blockMatch[1])) !== null) styles.push(m[1]);
  return styles;
}

async function maybeLoadObfuscator() {
  if (!USE_OBF) return null;
  try {
    const mod = await import("javascript-obfuscator");
    return mod.default || mod;
  } catch {
    console.warn("[build] --obfuscate requested, but 'javascript-obfuscator' is not installed.");
    console.warn("[build] Run: npm install -D javascript-obfuscator   (continuing with minify only)");
    return null;
  }
}

async function main() {
  const t0 = Date.now();
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(DIST, { recursive: true });

  // 1. Copy static assets
  fs.cpSync(path.join(SRC, "assets"), path.join(DIST, "assets"), { recursive: true });
  fs.copyFileSync(path.join(SRC, "vendor/three.min.js"), path.join(DIST, "three.min.js"));
  fs.copyFileSync(path.join(SRC, "manifest.webmanifest"), path.join(DIST, "manifest.webmanifest"));
  for (const extraRoot of ["_headers", "robots.txt", "sitemap.xml", "favicon.ico"]) {
    const extraSrc = path.join(SRC, extraRoot);
    if (fs.existsSync(extraSrc)) {
      fs.copyFileSync(extraSrc, path.join(DIST, extraRoot));
    }
  }

  // 1B. Hash MP3 files in dist/assets/audio/music/ (SHA-256) so names are non-guessable & cache-busted automatically
  const distMusicDir = path.join(DIST, "assets/audio/music");
  const audioHashMap = [];
  if (fs.existsSync(distMusicDir)) {
    const usedNames = new Set();
    for (const file of fs.readdirSync(distMusicDir).sort()) {
      if (!file.toLowerCase().endsWith(".mp3")) continue;
      const oldFp = path.join(distMusicDir, file);
      if (!fs.statSync(oldFp).isFile()) continue;
      const digest = crypto.createHash("sha256").update(fs.readFileSync(oldFp)).digest("hex").slice(0, 12);
      let hashedFile = `${digest}.mp3`;
      let suffix = 1;
      while (usedNames.has(hashedFile)) {
        hashedFile = `${digest}_${suffix++}.mp3`;
      }
      usedNames.add(hashedFile);
      fs.renameSync(oldFp, path.join(distMusicDir, hashedFile));
      audioHashMap.push([`assets/audio/music/${file}`, `assets/audio/music/${hashedFile}`]);
    }
  }

  // 2. Bundle & minify CSS
  const indexHtml = read(path.join(SRC, "index.html"));
  const styleList = getOrderedStyles(indexHtml);
  let rawCss = "";
  for (const rel of styleList) {
    rawCss += `\n/* ${rel} */\n` + read(path.join(SRC, rel)) + "\n";
  }
  // Because app.min.css lives at dist/ root (not dist/styles/ or dist/styles/legacy/), rewrite relative assets/ paths
  rawCss = rawCss.replace(/url\(([\x27\x22]?)(?:\.\.\/)+assets\//g, "url($1./assets/");
  const cssOut = await transform(rawCss, { loader: "css", minify: true, sourcemap: false });
  write(path.join(DIST, "app.min.css"), cssOut.code);

  // 3. Bundle & minify JS in exact loader order
  const scripts = getOrderedScripts();
  const obfuscator = await maybeLoadObfuscator();
  const partsSet = new Set();
  const chunks = [];
  let rawJsBytes = 0;
  let obfCount = 0;

  for (const item of scripts) {
    const fp = path.join(SRC, item.src);
    if (!fs.existsSync(fp)) {
      throw new Error(`Missing script listed in manifest/loader: src/${item.src}`);
    }
    partsSet.add(item.part);
    let code = read(fp);
    rawJsBytes += Buffer.byteLength(code, "utf8");
    for (const [origRel, hashedRel] of audioHashMap) {
      if (code.includes(origRel)) code = code.split(origRel).join(hashedRel);
    }

    if (obfuscator && OBF_ALLOWLIST.has(item.src)) {
      code = obfuscator.obfuscate(code, {
        compact: true,
        controlFlowFlattening: false,
        deadCodeInjection: false,
        identifierNamesGenerator: "hexadecimal",
        renameGlobals: false,
        selfDefending: false,
        stringArray: true,
        stringArrayEncoding: ["base64"],
        stringArrayThreshold: 0.65,
        transformObjectKeys: false
      }).getObfuscatedCode();
      obfCount++;
    }
    chunks.push(code);
  }

  const partsObj = {};
  for (const p of partsSet) partsObj[p] = true;

  // Production boot runner (replaces dynamic loader.js)
  const bootFooter = `
;(function () {
  window.CMR = window.CMR || {};
  window.CMR.version = window.CMR.version || "6.2.39";
  window.CMR.partsLoaded = Object.assign(
    { p1: false, p2: false, p3: false, p4: false, p5: false, gfx1: false, gfx2: false, gfx3: false, gfx4: false },
    ${JSON.stringify(partsObj)}
  );
  function setPct(n) {
    var b = document.getElementById("boot-bar");
    var p = document.getElementById("boot-pct");
    var s = document.getElementById("boot-status");
    if (b) b.style.width = n + "%";
    if (p) p.textContent = n + "%";
    if (s && s.style.color !== "rgb(255, 107, 107)") s.textContent = "Cargando";
  }
  function startApp() {
    if (typeof THREE === "undefined") {
      var s = document.getElementById("boot-status");
      if (s) { s.textContent = "Error: No se pudo cargar Three.js."; s.style.color = "#ff6b6b"; }
      return;
    }
    setPct(96);
    if (window.CMR.Engine && window.CMR.Engine.init) {
      window.CMR.Engine.init();
      try {
        var bootCtx = window.CMR.Engine.getContext ? window.CMR.Engine.getContext() : null;
        if (bootCtx && bootCtx.warmupScene) bootCtx.warmupScene();
      } catch (eBw) {}
    }
    setPct(100);
    setTimeout(function () {
      var bs = document.getElementById("boot-screen");
      if (bs) {
        bs.classList.add("fade-out");
        setTimeout(function () { bs.classList.add("hidden"); }, 380);
      }
      var menuActive = !!(window.CMR.Menus && window.CMR.Menus.isMenuOpen && window.CMR.Menus.isMenuOpen());
      var hud = document.getElementById("hud-root");
      if (hud && !menuActive) hud.classList.remove("hidden");
    }, 260);
  }
  if (document.readyState === "loading") window.addEventListener("DOMContentLoaded", startApp);
  else startApp();
})();
`;

  // Production-only deterrent against accidental/casual source inspection (never active in src/ dev mode)
  const prodGuard = `
;(function () {
  document.addEventListener("contextmenu", function (e) {
    var t = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : "";
    if (t === "INPUT" || t === "TEXTAREA") return;
    e.preventDefault();
  });
  document.addEventListener("keydown", function (e) {
    var k = e.key ? e.key.toLowerCase() : "";
    var ctrlOrMeta = e.ctrlKey || e.metaKey;
    var block =
      e.key === "F12" ||
      e.keyCode === 123 ||
      (ctrlOrMeta && !e.shiftKey && !e.altKey && (k === "u" || k === "s")) ||
      (ctrlOrMeta && e.shiftKey && (k === "i" || k === "j" || k === "c")) ||
      (e.metaKey && e.altKey && (k === "i" || k === "j" || k === "c" || k === "u"));
    if (block) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);
})();
`;

  const combinedJs = chunks.join("\n;\n") + "\n" + prodGuard + "\n" + bootFooter;
  const jsOut = await transform(combinedJs, {
    loader: "js",
    minify: true,
    sourcemap: false,
    legalComments: "none",
    target: ["es2019"]
  });
  write(path.join(DIST, "game.min.js"), jsOut.code);

  // 4. Compute content hash & generate dist/index.html with cache-busted bundle URLs
  const buildHash = crypto
    .createHash("sha256")
    .update(cssOut.code)
    .update(jsOut.code)
    .digest("hex")
    .slice(0, 8);
  const cssRef = `app.min.css?v=${buildHash}`;
  const jsRef = `game.min.js?v=${buildHash}`;

  let distHtml = indexHtml
    .replace(/<!--\s*styles:start\s*-->[\s\S]*?<!--\s*styles:end\s*-->/, `  <link rel="stylesheet" href="${cssRef}" />`)
    .replace(/vendor\/three\.min\.js/g, "three.min.js")
    .replace(/<!--\s*app:script\s*-->\s*<script src="js\/core\/loader\.js"><\/script>/, `<script src="${jsRef}" defer></script>`);
  if (!distHtml.includes(`href="${cssRef}"`) || !distHtml.includes(`src="${jsRef}"`)) {
    throw new Error("Failed to rewrite CSS/JS tags in dist/index.html (check markers in src/index.html)");
  }
  write(path.join(DIST, "index.html"), distHtml);

  // 5. Generate dist/sw.js (cache exact hashed bundle URLs + unique CACHE_NAME)
  const srcSw = read(path.join(SRC, "sw.js"));
  let distSw = srcSw
    .replace(
      /var CACHE_NAME = "([^"]+)";/,
      `var CACHE_NAME = "$1-${buildHash}";`
    )
    .replace(
      /var CORE_ASSETS = \[[\s\S]*?\];/,
      `var CORE_ASSETS = [\n  "./",\n  "./index.html",\n  "./manifest.webmanifest",\n  "./${cssRef}",\n  "./${jsRef}",\n  "./three.min.js",\n  "./assets/icons/icon-192-v2.png",\n  "./assets/icons/icon-512-v2.png",\n  "./assets/logo-wordmark-v3.svg"\n];`
    )
    .replace(
      'url.pathname.indexOf("/vendor/") >= 0',
      'url.pathname.indexOf("/vendor/") >= 0 || url.pathname.endsWith("/three.min.js")'
    );
  if (!distSw.includes(buildHash) || !distSw.includes("./game.min.js")) {
    throw new Error("Failed to rewrite CACHE_NAME/CORE_ASSETS in dist/sw.js");
  }
  write(path.join(DIST, "sw.js"), distSw);

  const ms = Date.now() - t0;
  console.log(`\n[STAGEMETRY BUILD] OK in ${ms} ms`);
  console.log(`  CSS: ${styleList.length} files -> dist/app.min.css (${kb(Buffer.byteLength(rawCss))} -> ${kb(Buffer.byteLength(cssOut.code))})`);
  console.log(`  JS:  ${scripts.length} files -> dist/game.min.js (${kb(rawJsBytes)} -> ${kb(Buffer.byteLength(jsOut.code))})`);
  if (audioHashMap.length > 0) console.log(`  Audio: ${audioHashMap.length} MP3 files hashed (SHA-256) in dist/assets/audio/music/`);
  if (fs.existsSync(path.join(DIST, "_headers"))) console.log(`  Headers: dist/_headers copied (Cloudflare Pages)`);
  if (obfCount > 0) console.log(`  Obfuscated (light): ${obfCount} UI/career/save modules`);
  console.log(`  Output: dist/ (ready to deploy, no source maps, no docs/)`);
}

main().catch((err) => {
  console.error("[STAGEMETRY BUILD] FAILED:", err);
  process.exit(1);
});
