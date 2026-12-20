import { defineConfig, type Plugin } from 'vite'
import preact from '@preact/preset-vite'

/**
 * Service worker voor offline gebruik: na de build schrijft deze plugin `sw.js` met de lijst van alle bestanden.
 * Nieuwe build = nieuwe cachenaam, dus de oude cache wordt opgeruimd en de nieuwe versie geladen.
 */
function serviceWorker(): Plugin {
  return {
    name: 'crosshabit-sw',
    apply: 'build',
    generateBundle(_, bundle) {
      const files = ['./', ...Object.keys(bundle).map(f => './' + f),
        './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png', './icons/icon.svg', './fonts/caveat.ttf']
      const version = Date.now().toString(36)
      const src = `const CACHE = 'crosshabit-${version}';
const FILES = ${JSON.stringify(files)};
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // 5.16: avatars niet vooraf laden (502 bestanden), maar wel bewaren zodra ze één keer getoond zijn, zodat ze ook offline werken.
  // 20 dec (versie 26, W-07): achtergronden van bekende personen en andere afbeeldingen net zo; offline krijgt een afbeelding nooit de startpagina
  const path = new URL(e.request.url).pathname;
  const keep = path.includes('/avatars/') || path.includes('/imageviewer/img/') || e.request.destination === 'image';
  e.respondWith(caches.match(e.request, { ignoreSearch: true, ignoreVary: true }).then(r => r || fetch(e.request).then(res => {
    if (keep && res.ok) { const c = res.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); }
    return res;
  }).catch(() => e.request.mode === 'navigate' ? caches.match('./') : Response.error())));
});
`
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: src })
    },
  }
}

// base './': de site werkt onder elk pad (tkelder.github.io/crosshabit-web/ en later techpainter.github.io/…)
export default defineConfig({
  base: './',
  // 20 dec (versie 26): datum van de build, getoond onderaan Instellingen ("Web · 20 december 2026")
  define: { __BUILD_DATE__: JSON.stringify(new Date().toISOString().slice(0, 10)) },
  plugins: [preact(), serviceWorker()],
  // 20 dec (versie 26, W-06): het script in stukken: bibliotheken, teksten (vijf talen) en vaste inhoud (citaten, bekende personen,
  // oude doelen) apart van de app zelf. Na een update hoeft de browser alleen de stukken op te halen die echt veranderd zijn.
  build: {
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes('node_modules')) return 'lib'
          if (/[\\/]src[\\/]i18n[\\/]/.test(id)) return 'texts'
          if (/[\\/]src[\\/](assets[\\/](quotes|avatars)\.json|core[\\/](oldgoals|famous-bg|content)\.ts|core[\\/]famous-days\.json)/.test(id)) return 'content'
          return undefined
        },
      },
    },
  },
  test: { environment: 'node' },
} as any)
