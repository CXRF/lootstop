/* LootStop install shell: network-only; intentionally no CacheStorage, no offline orders.
   Only the explicitly public landing pages may receive a generic offline notice. */
'use strict';
const publicPages=new Set(['/','/index.html','/products.html','/museum.html','/contact.html','/policies.html','/sell.html','/retro-consoles.html','/modern-consoles.html','/retro-video-games.html','/modern-video-games.html','/handhelds.html','/controllers.html','/headsets.html']);
const offline='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>LootStop | Offline</title><style>*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#060b14;color:#f2f7ff;font:17px/1.6 system-ui}main{max-width:30rem;padding:2rem}strong{color:#42b8ff;letter-spacing:.18em}h1{font-size:2.2rem;line-height:1.1}p{color:#bdcde0}a{display:inline-block;margin-top:1rem;padding:10px 18px;background:#38b8ff;color:#061222;border-radius:8px;text-decoration:none;font-weight:700}</style><main><strong>LOOTSTOP</strong><h1>You’re offline / Sin conexión</h1><p>Reconnect to view the latest stock, prices and checkout.</p><p lang="es">Conéctate para consultar inventario, precios y completar compras. No se procesan pedidos sin conexión.</p><a href="/">Try again · Reintentar</a></main></html>';
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||req.mode!=='navigate')return;
 const url=new URL(req.url);
 if(url.origin!==self.location.origin||url.search||!publicPages.has(url.pathname))return;
 // Network first means fresh HTML, with NO cached data or stale prices. HTTP errors pass through.
 event.respondWith(fetch(req,{cache:'no-store'}).catch(()=>new Response(offline,{status:503,headers:{
   'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store',
   'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
 }})));
});
