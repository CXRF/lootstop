/* Decorative desktop pointer-reactive light. No requests, cart or checkout effects. */
(() => {
  'use strict';
  const start=()=>{
    const hero=document.querySelector('.hero');
    const logo=hero?.querySelector('.hero-content > img.logo');
    if(!hero||!logo)return;
    hero.classList.add('ls-desktop-hero');
    const motion=matchMedia('(min-width:769px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
    let frame=0,point=null;
    const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
    function reset(){
      if(frame)cancelAnimationFrame(frame);
      frame=0;point=null;
      hero.classList.remove('ls-logo-hover');
      for(const name of ['--ls-spot-x','--ls-spot-y','--ls-tilt-x','--ls-tilt-y','--ls-lift'])hero.style.removeProperty(name);
    }
    function render(){
      frame=0;
      if(!motion.matches||!point)return;
      const h=hero.getBoundingClientRect(),l=logo.getBoundingClientRect();
      if(!h.width||!h.height||!l.width||!l.height)return;
      const {x,y}=point;
      hero.style.setProperty('--ls-spot-x',clamp(100*(x-h.left)/h.width,0,100).toFixed(1)+'%');
      hero.style.setProperty('--ls-spot-y',clamp(100*(y-h.top)/h.height,0,100).toFixed(1)+'%');
      const inside=x>=l.left&&x<=l.right&&y>=l.top&&y<=l.bottom;
      hero.classList.toggle('ls-logo-hover',inside);
      const nx=clamp((x-l.left)/l.width*2-1,-1,1),ny=clamp((y-l.top)/l.height*2-1,-1,1);
      hero.style.setProperty('--ls-tilt-x',inside?(-ny*4).toFixed(2)+'deg':'0deg');
      hero.style.setProperty('--ls-tilt-y',inside?(nx*4).toFixed(2)+'deg':'0deg');
      hero.style.setProperty('--ls-lift',inside?'-4px':'0px');
    }
    hero.addEventListener('pointermove',event=>{
      if(!motion.matches||event.pointerType==='touch')return;
      point={x:event.clientX,y:event.clientY};
      if(!frame)frame=requestAnimationFrame(render);
    },{passive:true});
    hero.addEventListener('pointerleave',reset);
    window.addEventListener('blur',reset);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});
    if(motion.addEventListener)motion.addEventListener('change',reset);
    else if(motion.addListener)motion.addListener(reset);
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();
