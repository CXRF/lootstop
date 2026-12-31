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

/* Progressive WebGL 1 enhancement. No storage, network, APIs or business state. */
(() => {
 'use strict';
 const hero=document.querySelector('body.ls-motion-home #home');
 const visual=hero?.querySelector('.ls-home-visual');
 const model=visual?.querySelector('.ls-home-model');
 if(!visual||!model||!window.matchMedia)return;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const fine=matchMedia('(hover:hover) and (pointer:fine)');
 let canvas,gl,program,buffer,frame=0,observer,resizeObserver,visible=true,enabled=false,dead=false,count=0,a,u,t0=0,last=0;
 let width=1,height=1,pointX=0,pointY=0;
 function pointer(e){
   if(!enabled||!fine.matches)return;
   const r=hero.getBoundingClientRect();
   pointX=Math.max(-1,Math.min(1,(e.clientX-r.left)/Math.max(r.width,1)*2-1));
   pointY=Math.max(-1,Math.min(1,(e.clientY-r.top)/Math.max(r.height,1)*2-1));
   model.style.setProperty('--ls-qy',pointX*4+'deg');
   model.style.setProperty('--ls-qx',-pointY*4+'deg');
 }
 function center(){pointX=pointY=0;model.style.removeProperty('--ls-qy');model.style.removeProperty('--ls-qx')}
 function shader(type,source){
   const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){gl.deleteShader(s);return null}
   return s;
 }
 function setup(){
   canvas=document.createElement('canvas');
   canvas.className='ls-quantum-scene';canvas.setAttribute('aria-hidden','true');
   visual.prepend(canvas);
   const opts={alpha:true,antialias:true,depth:false,stencil:false,premultipliedAlpha:false,preserveDrawingBuffer:false,powerPreference:'low-power'};
   gl=canvas.getContext('webgl',opts)||canvas.getContext('experimental-webgl',opts);
   if(!gl){canvas.remove();return false}
   const vs=shader(gl.VERTEX_SHADER,`
     attribute vec3 a_pos;
     attribute float a_alpha;
     uniform float u_time,u_ratio;
     uniform vec2 u_pointer;
     varying float v_alpha;
     void main(){
       float b=u_time*.15 + u_pointer.x*.13;
       float c=.33+u_pointer.y*.1;
       vec3 p=a_pos;
       p=vec3(p.x*cos(b)+p.z*sin(b),p.y,-p.x*sin(b)+p.z*cos(b));
       p=vec3(p.x,p.y*cos(c)-p.z*sin(c),p.y*sin(c)+p.z*cos(c));
       float z=2.9-p.z;
       vec2 q=p.xy*2.6/z;
       gl_Position=vec4(q.x/u_ratio,q.y,0.,1.);
       v_alpha=a_alpha*(.58+.42*max(0.,(p.z+1.2)/2.4));
     }`);
   const fs=shader(gl.FRAGMENT_SHADER,`
     precision mediump float;
     varying float v_alpha;
     void main(){gl_FragColor=vec4(.30,.72,1.,v_alpha);}
   `);
   if(!vs||!fs){canvas.remove();return false}
   program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);
   if(!gl.getProgramParameter(program,gl.LINK_STATUS)){canvas.remove();return false}
   a=[gl.getAttribLocation(program,'a_pos'),gl.getAttribLocation(program,'a_alpha')];
   u=[gl.getUniformLocation(program,'u_time'),gl.getUniformLocation(program,'u_ratio'),gl.getUniformLocation(program,'u_pointer')];
   const vertices=[],tau=Math.PI*2;
   function segment(p,q,alpha){vertices.push(...p,alpha,...q,alpha)}
   // A lightweight 3D orbital lattice, stars are decorative and built procedurally.
   function ring(r,tilt,angle,alpha,dash=false) {
     const N=96;
     function p(t){let x=r*Math.cos(t),y=r*Math.sin(t),z=y*Math.sin(tilt);y*=Math.cos(tilt);return [x*Math.cos(angle)-y*Math.sin(angle),x*Math.sin(angle)+y*Math.cos(angle),z]}
     for(let j=0;j<N;j++){if(!dash||j%3!==2)segment(p(j*tau/N),p((j+1)*tau/N),alpha)}
   }
   ring(1.09,.18,.18,.30);ring(1.15,.56,-.3,.55,true);ring(.94,1.04,.55,.34);ring(1.24,1.13,-.6,.28,true);ring(.78,1.4,.5,.18);
   // Delicate tick marks give a HUD-like depth effect.
   for(let j=0;j<54;j++){const t=j*tau/54;segment([1.17*Math.cos(t),1.17*Math.sin(t),.16],[1.21*Math.cos(t),1.21*Math.sin(t),.16],j%4? .14:.38)}
   count=vertices.length/4;buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
   gl.useProgram(program);gl.enableVertexAttribArray(a[0]);gl.enableVertexAttribArray(a[1]);gl.vertexAttribPointer(a[0],3,gl.FLOAT,false,16,0);gl.vertexAttribPointer(a[1],1,gl.FLOAT,false,16,12);
   gl.clearColor(0,0,0,0);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ONE,gl.ONE);
   canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();dead=true;stop();canvas.remove()},{once:true});
   return true;
 }
 function resize(){
   if(!canvas||!gl||dead)return;
   const r=visual.getBoundingClientRect();
   // No more than 800x680 pixels, including high-DPI devices.
   const scale=Math.min(1.2,devicePixelRatio||1,800/Math.max(r.width,1),680/Math.max(r.height,1));
   width=Math.max(1,Math.round(r.width*scale));height=Math.max(1,Math.round(r.height*scale));
   if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;gl.viewport(0,0,width,height)}
 }
 function stop(){if(frame)cancelAnimationFrame(frame);frame=0}
 function render(now){
   frame=0;if(!enabled||dead||!visible||document.hidden)return;
   if(!t0)t0=now;
   // Capped near 30 fps; not running when offscreen or in a background tab.
   if(now-last>=32){
     last=now;gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(u[0],(now-t0)/1000);gl.uniform1f(u[1],width/height);gl.uniform2f(u[2],pointX,pointY);gl.drawArrays(gl.LINES,0,count);
   }
   frame=requestAnimationFrame(render);
 }
 function sync(){if(enabled&&!dead&&visible&&!document.hidden){if(!frame)frame=requestAnimationFrame(render)}else stop()}
 function change(){
   if(reduce.matches){enabled=false;center();stop();if(canvas)canvas.hidden=true;return}
   if(dead)return;
   if(!canvas){try{if(!setup()){dead=true;return}}catch(_){dead=true;canvas?.remove();return}}
   enabled=true;canvas.hidden=false;resize();sync()
 }
 hero.addEventListener('pointermove',pointer,{passive:true});
 hero.addEventListener('pointerleave',center,{passive:true});
 document.addEventListener('visibilitychange',sync);
 if('IntersectionObserver'in window){observer=new IntersectionObserver(es=>{visible=es[0].isIntersecting;sync()});observer.observe(hero)}
 if('ResizeObserver'in window){resizeObserver=new ResizeObserver(resize);resizeObserver.observe(visual)}
 else window.addEventListener('resize',resize,{passive:true});
 reduce.addEventListener?.('change',change);change();
})();
