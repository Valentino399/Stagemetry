# Stagemetry

Simulador de rally y circuitos 3D hecho con HTML5, CSS3, Vanilla JavaScript y Three.js.

## Estructura

```text
stagemetry/
├── src/                  # Código editable (también funciona directo con Live Server)
│   ├── assets/           # audio/, fonts/, icons/
│   ├── data/             # system/, modes/, cars/, stages/, mechanics/
│   ├── js/               # audio/, core/, game/, gfx/, stages/, ui/, vehicles/
│   ├── styles/           # base.css, menus.css, garage.css, career.css, ...
│   ├── vendor/           # three.min.js
│   ├── _headers          # Cabeceras HTTP y caché para Cloudflare Pages
│   ├── favicon.ico
│   ├── index.html
│   ├── manifest.js       # Índice de carga de src/data/
│   ├── manifest.webmanifest
│   ├── robots.txt
│   ├── sitemap.xml
│   └── sw.js
├── scripts/build.mjs     # Genera dist/ empaquetado y minificado
├── docs/                 # Changelog, auditoría, plantillas y save de ejemplo (privado)
├── dist/                 # Generado al compilar (esto es lo que se sube a internet)
└── package.json
```

## Comandos

Requiere **Node.js 18+**.

```bash
# 1. Instalar esbuild (una sola vez)
npm install

# 2. Probar en modo desarrollo (sirve src/ sin minificar)
npm run dev

# 3. Generar build de producción en dist/ (bundle + minificación, sin source maps)
npm run build

# 4. Probar el build final de producción localmente
npm run preview
```

### Ofuscación ligera opcional

Por defecto `npm run build` solo empaqueta y minifica para mantener los FPS al máximo. Si querés agregar ofuscación ligera únicamente sobre los módulos de carrera, guardado y UI (sin tocar física ni render 3D):

```bash
npm install -D javascript-obfuscator
npm run build:obf
```

## Publicar en Cloudflare Pages

Subí este proyecto a un **repositorio privado** en GitHub y conectalo a **Cloudflare Pages**:

- **Build command:** `npm run build`
- **Build output directory:** `dist`
- **Variable de entorno:** `NODE_VERSION` = `20`

Las cabeceras de seguridad y caché se configuran en `src/_headers` (copiado automáticamente a `dist/_headers` al compilar).
