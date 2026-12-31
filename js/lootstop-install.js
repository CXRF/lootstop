/* LootStop PWA install button; independent from cart, payments and customer data. */
(()=>{'use strict';
 const standalone=()=>Boolean(window.navigator.standalone||window.matchMedia?.('(display-mode: standalone)').matches);
 const labels={
  en:{button:'Install LootStop',ios:'On iPhone or iPad: open LootStop in Safari, tap Share, then Add to Home Screen. Turn on Open as Web App if shown, and tap Add.',
      Android:'On Android: open LootStop in Chrome, tap the ⋮ menu, then Install app or Add to Home screen.',
      desktop:'In Chrome or Edge on desktop: use the install icon in the address bar or the browser menu → Install LootStop. If unavailable, bookmark this page.',
      safari:'On supported versions of Safari on Mac, open File → Add to Dock. On other browsers, use your browser menu or bookmark this page.',
      status:'LootStop installed.'},
  es:{button:'Instalar LootStop',ios:'En iPhone o iPad: abre LootStop en Safari, toca Compartir, luego Añadir a pantalla de inicio. Activa Abrir como app web si aparece y toca Añadir.',
      Android:'En Android: abre LootStop en Chrome, toca el menú ⋮ y selecciona Instalar app o Añadir a pantalla de inicio.',
      desktop:'En Chrome o Edge de computadora: toca el icono de instalación en la barra de direcciones o el menú → Instalar LootStop. Si no aparece, guarda la página en favoritos.',
      safari:'En versiones compatibles de Safari en Mac, abre Archivo → Añadir al Dock. En otros navegadores, usa el menú o guarda la página en favoritos.',
      status:'LootStop instalado.'}
 };
 const lang=()=>document.documentElement.lang.toLowerCase().startsWith('es')?'es':'en';
 const ua=navigator.userAgent||'';
 const ios=/iPhone|iPad|iPod/i.test(ua)||(/Mac/i.test(navigator.platform||'')&&(navigator.maxTouchPoints||0)>1);
 const platform=ios?'ios':/Android/i.test(ua)?'Android':/Safari/i.test(ua)&&!/Chrome|Chromium|Edg/i.test(ua)?'safari':'desktop';
 let promptEvent=null;
 const anchor=document.querySelector('.ls-home-actions');
 if(!anchor)return;
 const section=document.createElement('div');section.className='ls-pwa-install';section.setAttribute('data-ls-i18n-ignore','');section.dataset.installMode='manual';section.dataset.serviceWorker='pending';
 const button=document.createElement('button');button.type='button';button.className='ls-pwa-btn';button.setAttribute('aria-expanded','false');button.setAttribute('aria-controls','ls-pwa-help');
 const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');icon.setAttribute('class','ls-pwa-icon');icon.setAttribute('aria-hidden','true');icon.setAttribute('viewBox','0 0 24 24');
 const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d','M12 3v12m-5-5 5 5 5-5M5 16v4h14v-4');path.setAttribute('fill','none');path.setAttribute('stroke','currentColor');path.setAttribute('stroke-width','2');path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');icon.append(path);
 const caption=document.createElement('span');button.append(icon,caption);
 const help=document.createElement('p');help.className='ls-pwa-help';help.id='ls-pwa-help';help.hidden=true;help.setAttribute('aria-live','polite');
 section.append(button,help);anchor.after(section);
 function localize(){const l=labels[lang()];caption.textContent=l.button;help.textContent=l[platform];section.hidden=standalone();}
 function showHelp(show){help.hidden=!show;button.setAttribute('aria-expanded',String(show))}
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;section.dataset.installMode='native-prompt'});
 window.addEventListener('appinstalled',()=>{promptEvent=null;section.hidden=true});
 window.matchMedia?.('(display-mode: standalone)').addEventListener?.('change',localize);
 button.addEventListener('click',async()=>{
  if(promptEvent){const event=promptEvent;promptEvent=null;section.dataset.installMode='manual';try{await event.prompt();const choice=await event.userChoice;if(choice?.outcome==='accepted'){section.hidden=true;return}}catch(_){}}
  showHelp(help.hidden);
 });
 if('MutationObserver'in window)new MutationObserver(localize).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 localize();
 if('serviceWorker'in navigator&&window.isSecureContext)navigator.serviceWorker.register('/sw.js',{scope:'/',updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).then(r=>{section.dataset.serviceWorker=r.active?.state||'registered'}).catch(()=>{section.dataset.serviceWorker='unavailable'});else section.dataset.serviceWorker='unsupported';
})();
