/* Память браузера: второй запуск почти без сети, игра идёт и без интернета.
   Страница всегда сначала из сети, поэтому новая версия приходит сразу. Файлы с ?v=N берутся из памяти: номер N один на всю игру и приходит вместе со страницей.
   Куски карты лежат отдельно: их номер MAP меняем, только когда перерисована сама карта. */
const V = 'agn-' + new URL(location).searchParams.get('v'), MAP = 'agn-map-1', PAGE = './';
/* что нужно для игры без сети после первого же захода. Большая часть уже в кэше браузера, второй раз не качается */
const NEED = ['battle.js', 'ragvars.js', 'rules.js', 'world.json', ...'r cart res ui crest mask start i t b p e rag atlas skin/wood skin/hide skin/parch skin/frame skin/btn skin/go skin/war skin/on skin/cell skin/lit skin/ore'.split(' ').map(f => f + '.webp')];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil((async () => {
  const q = V.slice(4), get = (name, url) => keep(name, new Request(url), url).catch(() => {}); await get(V, PAGE); for (const f of NEED) await get(V, `${f}?v=${q}`); for (const i of [0, 1, 2, 3]) await get(MAP, `map/s${i}.webp`);
})()); });
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('agn-') && k !== V && k !== MAP) await caches.delete(k); await clients.claim(); })()));
const keep = async (name, req, key = req) => { const r = await fetch(req); if (r.ok) (await caches.open(name)).put(key, r.clone()).catch(() => {}); return r; };   // место кончилось: просто играем из сети
const first = async (name, req) => await (await caches.open(name)).match(req) || keep(name, req);
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return;
  if (r.mode === 'navigate') return e.respondWith(keep(V, new Request(r.url, { cache: 'no-cache' }), PAGE).catch(async () => await caches.match(PAGE) || Response.error()));
  if (u.hostname.startsWith('fonts.g')) return e.respondWith(first(MAP, r));
  if (u.origin !== location.origin) return;
  if (u.pathname.includes('/map/')) return e.respondWith(first(MAP, r));
  if (u.searchParams.has('v') || /icon-\d+\.png$|webmanifest$/.test(u.pathname)) return e.respondWith(first(V, r));
});
