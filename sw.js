// Service worker do W&T HUB instalável (PWA). Só roda fora do claude.ai (lá é bloqueado).
// 626291501 é trocado pelo build.sh a cada build, para o celular baixar a versão nova.
const CACHE = 'wthub-1798813300';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './icon-512-maskable.png'];

self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('wthub-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Página: tenta a rede primeiro (pega atualizações) e cai no cache sem internet. Ícones e manifest: cache primeiro.
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); return res; }).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r)));
});
