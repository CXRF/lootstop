/* Presentation-only enhancement; no network, storage or storefront API changes. */
(() => {
  'use strict';
  const root = document.documentElement;
  const body = document.body;
  if (!body.classList.contains('ls-motion-home')) return;
  const localize = () => {
    const es = root.lang.toLowerCase().startsWith('es');
    document.querySelectorAll('[data-ls-home-en][data-ls-home-es]').forEach(node => {
      const copy = es ? node.dataset.lsHomeEs : node.dataset.lsHomeEn;
      if (node.textContent !== copy) node.textContent = copy;
    });
  };
  localize();
  if ('MutationObserver' in window) new MutationObserver(localize).observe(root, {attributes:true,attributeFilter:['lang']});
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hero = document.getElementById('home');
  const canvas = document.getElementById('ls-home-stars');
  const progress = body.querySelector('.ls-home-progress span');
  let raf = 0;
  function drawStars() {
    if (!canvas || !hero) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const width = Math.max(1,hero.clientWidth), height = Math.max(1,hero.clientHeight);
    const dpr = Math.min(window.devicePixelRatio || 1,2);
    canvas.width = Math.ceil(width*dpr); canvas.height = Math.ceil(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,width,height);
    let seed=1397;
    const random=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};
    const count=Math.min(120,Math.floor(width*height/9000));
    for(let i=0;i<count;i++){
      const x=random()*width,y=random()*height, radius=.4+random()*1.15;
      ctx.fillStyle=`rgba(134,203,255,${(.13+random()*.36).toFixed(2)})`;
      ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill();
    }
  }
  function update() {
    raf=0;
    if (reduce.matches) {
      hero?.style.removeProperty('--ls-home-shift');
      hero?.style.removeProperty('--ls-home-tilt');
      return;
    }
    const max = Math.max(1,root.scrollHeight-root.clientHeight);
    if(progress) progress.style.transform=`scaleX(${Math.max(0,Math.min(1,window.scrollY/max))})`;
    if(hero) {
      const rect=hero.getBoundingClientRect();
      const fraction=Math.max(0,Math.min(1,-rect.top/Math.max(1,rect.height)));
      hero.style.setProperty('--ls-home-shift',`${fraction*45}px`);
      hero.style.setProperty('--ls-home-tilt',`${fraction*-3}deg`);
    }
  }
  const schedule=()=>{if(!raf)raf=requestAnimationFrame(update)};
  const motionPreference=()=>{body.classList.toggle('ls-home-motion',!reduce.matches);schedule()};
  motionPreference();
  reduce.addEventListener?.('change',motionPreference);
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',()=>{drawStars();schedule()},{passive:true});
  if('ResizeObserver' in window && hero) new ResizeObserver(drawStars).observe(hero);
  drawStars();
  if('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if(entry.isIntersecting){entry.target.classList.add('is-entered');observer.unobserve(entry.target)}
    }),{threshold:.15});
    document.querySelectorAll('.ls-home-scene:not(.hero)').forEach(section=>observer.observe(section));
  }
})();
