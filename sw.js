// EmergêncIA — service worker (offline)
const VERSAO = 'emergencia-v1.1.1';
const ARQUIVOS = [
  './', './index.html', './css/styles.css', './manifest.webmanifest',
  './js/app.js', './js/search.js', './js/patient.js',
  './js/data/diagnosticos.js', './js/data/sistemas.js', './js/data/fluxos.js', './js/fluxo.js', './js/claude.js', './js/data/helpers.js', './js/data/condutas-a.js', './js/data/condutas-b.js', './js/data/condutas-c.js', './js/data/presc-blocos.js', './js/data/prescricoes-1.js', './js/data/prescricoes-2.js', './js/presc.js', './js/modos.js', './js/procs.js', './js/calcs/form.js', './js/calcs/fase6.js', './js/calcs/scores-2.js', './js/calcs/scores-3.js', './js/calcs/ferramentas.js', './js/data/antibioticos.js', './js/data/condutas-d.js', './js/atb.js',
  './js/calcs/index.js', './js/calcs/ui.js', './js/calcs/bic.js', './js/calcs/sri.js', './js/calcs/potassio.js', './js/calcs/sodio.js', './js/calcs/scores.js', './js/calcs/ped.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-180.png',
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Rede primeiro (pega atualizações), cache se estiver offline
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(r => {
      const copia = r.clone();
      caches.open(VERSAO).then(c => c.put(e.request, copia));
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
  );
});
