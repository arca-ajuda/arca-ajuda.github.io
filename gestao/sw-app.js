/* Service worker mínimo para a app em /apkGestao e /apkSocios: serve só para o navegador oferecer a instalação do ícone. Não guarda nada: tudo vai sempre à rede. */
self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
self.addEventListener('fetch',function(e){if(e.request.method!=='GET')return;e.respondWith(fetch(e.request))});
