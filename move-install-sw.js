// Network-only navigation. No caching, no login data or course content stored offline.
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || event.request.mode !== 'navigate' || url.origin !== self.location.origin) return;
  event.respondWith(fetch(event.request).catch(() => new Response(
    '<!doctype html><html lang="de"><meta charset="utf-8"><title>Move & Flow</title><p>Move &amp; Flow benötigt eine Internetverbindung. Bitte verbinde dich und lade die Seite neu.</p></html>',
    {status:503,headers:{'content-type':'text/html;charset=utf-8','cache-control':'no-store'}}
  )));
});
