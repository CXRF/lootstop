/* Independent, local museum filters and bilingual copy. No inventory/checkout API calls. */
(() => {
  'use strict';
  const main = document.getElementById('museum-main');
  if (!main) return;
  const root = document.documentElement;
  const controls = main.querySelector('.museum-controls');
  const eraButtons = Array.from(main.querySelectorAll('[data-era-filter]'));
  const cards = Array.from(main.querySelectorAll('.museum-card'));
  const groups = Array.from(main.querySelectorAll('[data-era-group]'));
  const search = main.querySelector('#museum-search');
  const kind = main.querySelector('#museum-kind');
  const count = main.querySelector('#museum-count');
  const empty = main.querySelector('#museum-empty');
  const progress = main.querySelector('.museum-progress span');
  let selectedEra = 'all';
  const isSpanish = () => root.lang.toLowerCase().startsWith('es');
  const normalize = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
  const localize = () => {
    const es = isSpanish();
    for (const node of main.querySelectorAll('[data-m-en][data-m-es]')) {
      const value = es ? node.dataset.mEs : node.dataset.mEn;
      if (node.textContent !== value) node.textContent = value;
    }
    document.title = es ? 'LootStop | Museo del Gaming' : 'LootStop | Gaming Museum';
    if (search) search.placeholder = es ? 'Nintendo, PS5, 2001…' : 'Nintendo, PS5, 2001…';
    render();
  };
  // Explicit common platform aliases support familiar names without changing visible historical text.
  const aliases = {
    'Nintendo Entertainment System':'nes', 'Super Nintendo (SNES)':'snes super nes',
    'Sega Genesis / Mega Drive':'megadrive genesis', 'PlayStation':'ps1 ps one psone',
    'Nintendo 64':'n64', 'PlayStation 2':'ps2', 'Game Boy Advance':'gba',
    'Nintendo GameCube':'gamecube gcn', 'Nintendo DS':'nds', 'PlayStation Portable (PSP)':'psp',
    'PlayStation 3':'ps3', 'Nintendo 3DS':'3ds', 'PlayStation Vita':'psvita ps vita',
    'PlayStation 4':'ps4', 'PlayStation 5':'ps5', 'Xbox Series X | S':'series x series s xsx xss'
  };
  function render() {
    if (!search || !kind || !count || !empty) return;
    const q = normalize(search.value).split(/\s+/).filter(Boolean);
    let total = 0;
    for (const card of cards) {
      const name = card.querySelector('h3')?.textContent || '';
      const texts = Array.from(card.querySelectorAll('[data-m-en][data-m-es]'), n => n.dataset.mEn+' '+n.dataset.mEs).join(' ');
      const hay = normalize([card.textContent,texts,card.dataset.brand,aliases[name]||''].join(' '));
      const visible = (selectedEra==='all'||card.dataset.era===selectedEra) &&
        (kind.value==='all'||card.dataset.kind===kind.value) && q.every(word => hay.includes(word));
      card.hidden = !visible;
      if (visible) total++;
    }
    for (const group of groups) group.hidden = !group.querySelector('.museum-card:not([hidden])');
    for (const btn of eraButtons) btn.setAttribute('aria-pressed', String(btn.dataset.eraFilter===selectedEra));
    empty.hidden = total!==0;
    count.textContent = isSpanish() ? `${total} de ${cards.length} sistemas en exhibición` : `${total} of ${cards.length} systems on display`;
  }
  if (controls && search && kind) {
    controls.hidden = false;
    for (const btn of eraButtons) btn.addEventListener('click', () => {selectedEra=btn.dataset.eraFilter;render()});
    search.addEventListener('input', render);
    kind.addEventListener('change', render);
    main.querySelector('#museum-reset')?.addEventListener('click', () => {
      selectedEra='all';search.value='';kind.value='all';render();search.focus();
    });
    localize();
    if ('MutationObserver' in window) new MutationObserver(localize).observe(root,{attributes:true,attributeFilter:['lang']});
  }
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
  const stage=main.querySelector('.museum-hero-stage');
  let raf=0;
  function frame(){
    raf=0;
    if(reduce.matches){stage?.style.removeProperty('--museum-drift');return;}
    if(progress)progress.style.transform=`scaleX(${Math.min(1,Math.max(0,scrollY/Math.max(1,root.scrollHeight-root.clientHeight)))})`;
    if(stage && innerWidth>768)stage.style.setProperty('--museum-drift',`${Math.min(42,Math.max(0,scrollY*.045))}px`);
  }
  const schedule=()=>{if(!raf)raf=requestAnimationFrame(frame)};
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule,{passive:true});
  reduce.addEventListener?.('change',schedule);
  schedule();
  if('IntersectionObserver' in window && !reduce.matches){
    const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-revealed');observer.unobserve(e.target)}}),{threshold:.1});
    groups.forEach(g=>observer.observe(g));
  }
})();
