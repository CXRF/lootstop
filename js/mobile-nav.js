/* Mobile storefront navigation. No payment, inventory or account changes. */
(() => {
  'use strict';
  function init() {
    const nav = document.querySelector('header .navbar');
    if (!nav || nav.classList.contains('ls-mobile-ready') ||
        !nav.querySelector(':scope > .brand') || !nav.querySelector(':scope > .nav-links')) return;
    const sandbox = new URLSearchParams(location.search).get('sandbox') === 'true';
    const catalogSuffix = sandbox ? '?sandbox=true' : '';
    const screen = window.matchMedia('(max-width: 768px)');
    const page = location.pathname.split('/').pop() || 'index.html';
    const panelId = 'lootstop-mobile-menu';

    const bar = document.createElement('div');
    bar.className = 'ls-mobile-bar';
    const toggle = document.createElement('button');
    toggle.type = 'button'; toggle.className = 'ls-mobile-menu-toggle';
    toggle.setAttribute('aria-label','Open navigation menu');
    toggle.setAttribute('aria-controls',panelId);
    toggle.setAttribute('aria-expanded','false');
    toggle.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
    const logo = document.createElement('a');
    logo.className = 'ls-mobile-logo'; logo.href='index.html'+catalogSuffix;
    logo.setAttribute('aria-label','LootStop home');
    const img = document.createElement('img');
    img.src='images/lootstop-logo.jpeg'; img.alt=''; img.width=58; img.height=58;
    const wordmark=document.createElement('span');
    wordmark.className='ls-mobile-wordmark'; wordmark.textContent='LOOTSTOP';
    logo.append(img,wordmark);
    const cart=document.createElement('a');
    cart.className='ls-mobile-cart cart-link'; cart.href='cart.html'+catalogSuffix;
    cart.setAttribute('aria-label','Shopping cart');
    cart.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M2.5 4h2.7l2.1 11.1h11.3l2.4-8.1H6"/><circle cx="9" cy="19" r="1.4"/><circle cx="18" cy="19" r="1.4"/></svg><span class="cart-count">0</span>';
    bar.append(toggle,logo,cart);

    const panel=document.createElement('ul'); panel.id=panelId;
    panel.className='ls-mobile-panel'; panel.hidden=true;
    const items=[
      ['Home','index.html'+catalogSuffix,'index.html'],
      ['Products & Categories','products.html'+catalogSuffix,'products.html'],
      ['Sell Games','sell.html'+catalogSuffix,'sell.html'],
      ['Contact Us','contact.html','contact.html'],
      ['Follow Us','https://www.facebook.com/share/19xwjAKRzJ/?mibextid=wwXIfr',null]
    ];
    for (const [label,href,activePage] of items) {
      const li=document.createElement('li'),a=document.createElement('a');
      a.href=href; a.textContent=label;
      if(activePage===page) a.setAttribute('aria-current','page');
      if(!activePage){a.target='_blank';a.rel='noopener noreferrer';}
      li.appendChild(a);panel.appendChild(li);
    }

    function setOpen(open,returnFocus=false) {
      panel.hidden=!open;
      toggle.setAttribute('aria-expanded',String(open));
      toggle.setAttribute('aria-label',open?'Close navigation menu':'Open navigation menu');
      if(returnFocus)toggle.focus();
    }
    toggle.addEventListener('click',()=>setOpen(panel.hidden));
    panel.addEventListener('click',event=> {
      if(event.target.closest('a'))setOpen(false);
    });
    document.addEventListener('keydown',event=> {
      if(event.key==='Escape'&&!panel.hidden){event.preventDefault();setOpen(false,true);}
    });
    document.addEventListener('pointerdown',event=> {
      if(!panel.hidden&&!nav.contains(event.target))setOpen(false);
    });
    let loadingCart=false;
    function syncCart() {
      if(!screen.matches)return;
      if(window.LootStopCart && typeof window.LootStopCart.updateCartCount==='function'){
        window.LootStopCart.updateCartCount();return;
      }
      // Most storefront pages already load cart.js through the shared script.
      // Policies is intentionally lean; load the existing cart core only when needed.
      if(loadingCart||[...document.scripts].some(s=>/\/js\/(?:script|cart)\.js(?:\?|$)/.test(s.src)))return;
      loadingCart=true;
      const loader=document.createElement('script');loader.src='js/cart.js?v=7';
      loader.onload=()=>{if(window.LootStopCart)window.LootStopCart.updateCartCount();};
      loader.onerror=()=>{cart.querySelector('.cart-count').textContent='—';loadingCart=false;};
      document.head.append(loader);
    }
    const onResize=()=>{setOpen(false);syncCart();};
    if(screen.addEventListener)screen.addEventListener('change',onResize);
    else if(screen.addListener)screen.addListener(onResize);
    nav.append(bar,panel);
    nav.classList.add('ls-mobile-ready');
    nav.closest('header').classList.add('ls-mobile-header');
    document.body.classList.add('ls-mobile-nav-ready');
    syncCart();
    window.addEventListener('load',syncCart,{once:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
