/* LootStop Sell: structured intake using the existing verified contact service.
   No automated prices, payments, storage of email, or public PriceCharting data. */
(() => {
'use strict';
const form=document.getElementById('sell-form'),list=document.getElementById('sell-items'),add=document.getElementById('sell-add'),submit=document.getElementById('sell-submit'),status=document.getElementById('sell-status');
if(!form||!list)return;
const MAX=8,platforms=['NES','Super Nintendo','Nintendo 64','GameCube','Wii','Wii U','Nintendo Switch','Nintendo Switch 2','Game Boy','Game Boy Color','Game Boy Advance','Nintendo DS','Nintendo 3DS','PlayStation','PlayStation 2','PlayStation 3','PlayStation 4','PlayStation 5','PSP','PS Vita','Xbox','Xbox 360','Xbox One','Xbox Series X','Sega Genesis','Sega Saturn','Dreamcast','Game Gear','Atari 2600','Other'];
const choices={format:[['loose','Game only / loose'],['cib','Complete in box'],['sealed','Factory sealed']],condition:[['like_new','Like new'],['good','Good / tested'],['acceptable','Acceptable / worn'],['untested','Untested'],['damaged','Damaged / not working']],edition:[['standard','Standard edition'],['special','Special / collector edition'],['unknown','Not sure']],region:[['us','US / NTSC'],['jp','Japan'],['pal','Europe / PAL'],['other','Other / not sure']]};
const create=(tag,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;return e};
const t=s=>window.LootStopI18n?.t(s)||s;
let sending=false,ref=null,accessToken=null;
const cfg=window.LootStopSellConfig,portal=cfg?.mode==='portal';
function field(name,label,kind,options,attrs={}){
 const l=create('label',label),input=create(kind);input.name=name;Object.assign(input,attrs);
 if(kind==='select'){for(const [value,title] of options){const o=create('option',title);o.value=value;input.append(o)}}
 l.append(input);return l;
}
function renumber(){const rows=[...list.children];rows.forEach((row,i)=>{row.querySelector('strong').textContent='Game '+(i+1);row.querySelector('button').disabled=sending||rows.length===1});add.disabled=sending||rows.length>=MAX;}
function addGame(){
 if(list.children.length>=MAX)return;
 const row=create('div');row.className='sell-game';const head=create('div');head.className='sell-game-head';const title=create('strong','Game '+(list.children.length+1)),remove=create('button','Remove');remove.type='button';remove.className='sell-secondary';remove.onclick=()=>{if(list.children.length<=1)return;row.remove();renumber()};head.append(title,remove);
 const fields=create('div');fields.className='sell-fields';
 fields.append(field('title','Game title','input',null,{required:true,maxLength:90,minLength:2,placeholder:'Exact game name'}),field('platform','Platform','select',[['','Choose platform'],...platforms.map(x=>[x,x])],{required:true}),field('format','What is included?','select',[['','Choose format'],...choices.format],{required:true}),field('condition','Physical condition','select',[['','Choose condition'],...choices.condition],{required:true}),field('edition','Edition','select',choices.edition),field('region','Game region','select',choices.region),field('qty','Quantity','input',null,{type:'number',min:1,max:10,value:1,required:true}),field('upc','UPC / barcode (optional)','input',null,{maxLength:14,inputMode:'numeric'}),field('details','Notes (optional)','input',null,{maxLength:90,placeholder:'Scratches, manual, cover art, etc.'}));
 row.append(head,fields);list.append(row);renumber();
}
function setStatus(message,result=''){status.replaceChildren();String(message).split('\n').forEach((line,i)=>{if(i)status.append(document.createElement('br'));status.append(document.createTextNode(line));});status.dataset.result=result;}
function clear(){form.reset();list.replaceChildren();addGame();ref=null;accessToken=null;}
function collect(){
 const f=new FormData(form),name=String(f.get('name')||'').trim(),email=String(f.get('email')||'').trim(),location=String(f.get('region')||'');
 if(name.length<2||name.length>100||email.length>254||!/^\S+@\S+\.\S+$/.test(email)||!['PR','US'].includes(location)||!form.elements.ownership.checked||!form.elements.terms.checked)throw Error('Please check your form information.');
 const games=[...list.children].map(row=>{
  const v=n=>row.querySelector('[name='+n+']').value.trim();
  const x={title:v('title'),platform:v('platform'),format:v('format'),condition:v('condition'),edition:v('edition'),region:v('region'),quantity:Number(v('qty')),upc:v('upc'),notes:v('details')};
  if(x.title.length<2||x.title.length>90||!platforms.includes(x.platform)||!choices.format.some(([id])=>id===x.format)||!choices.condition.some(([id])=>id===x.condition)||!choices.edition.some(([id])=>id===x.edition)||!choices.region.some(([id])=>id===x.region)||!Number.isInteger(x.quantity)||x.quantity<1||x.quantity>10||x.upc&&!/^\d{8,14}$/.test(x.upc)||x.notes.length>90)throw Error('Please check each game title, platform, format, condition, quantity and optional barcode.');
  return x;
 });
 if(!games.length||games.length>MAX)throw Error('Please add at least one game.');
 if(!ref){ref='LS-S-'+crypto.randomUUID().replaceAll('-','').slice(0,16).toUpperCase();accessToken=Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');}
 const language=window.LootStopI18n?.getLanguage?.()==='es'?'es':'en',notes=String(form.elements.notes.value||'').trim();
 const packet={version:1,reference:ref,language,location,games,notes};
 const message='LOOTSTOP BUYBACK REQUEST v1\nRequest reference: '+ref+'\nLanguage: '+language+'\nLocation: '+location+'\n'+games.map((g,i)=>[i+1+'. '+g.title,g.platform,g.format,g.condition,g.edition,g.region,'qty '+g.quantity,g.upc?'UPC '+g.upc:'',g.notes].filter(Boolean).join(' | ')).join('\n')+'\nNotes: '+notes+'\nSeller confirmed ownership/age and review terms.\n\nQUOTE_DATA_V1\n'+JSON.stringify(packet);
 if(!portal&&message.length>3000)throw Error('This request is too long. Please shorten the notes or split it into two requests.');
 return {name,email,subject:'sell',message,turnstileToken:String(f.get('cf-turnstile-response')||''),reference:ref,accessToken,packet};
}
add.onclick=addGame;addGame();
if(new URLSearchParams(location.search).get('sandbox')==='true'||window.LootStopBrowse?.test){form.querySelectorAll('button,input,select,textarea').forEach(x=>x.disabled=true);setStatus('Sandbox preview. Messages are disabled.');form.addEventListener('submit',e=>e.preventDefault());const preserve=()=>{for(const a of document.querySelectorAll('a[href]')){const url=new URL(a.href,location.href);if(url.origin===location.origin&&url.pathname.endsWith('.html')){url.searchParams.set('sandbox','true');a.href=url.href}}};preserve();document.addEventListener('DOMContentLoaded',preserve,{once:true});return;}
if(!cfg||portal&&!cfg.portalSiteKey){setStatus('Quote service is temporarily unavailable.','error');return;}
const widget=document.getElementById('sell-verification');widget.dataset.sitekey=portal?cfg.portalSiteKey:cfg.contactSiteKey;widget.dataset.action=portal?'sell-request':'contact';const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js';script.async=true;document.head.append(script);
submit.disabled=false;
form.addEventListener('input',()=>{if(!sending){ref=null;accessToken=null;}});
form.addEventListener('submit',async event=>{
 event.preventDefault();if(sending)return;
 if(!form.reportValidity())return;
 let data;
 try{data=collect();if(!data.turnstileToken)throw Error('Please complete the security verification.');}catch(e){setStatus(e.message,'error');return}
 sending=true;submit.disabled=true;renumber();setStatus('Sending your quote request…');const ac=new AbortController();const deadline=setTimeout(()=>ac.abort(),20000);
 try {
  const destination=portal?cfg.portalEndpoint+'/api/request':cfg.contactEndpoint;const requestData=portal?{...data.packet,name:data.name,email:data.email,accessToken:data.accessToken,ownership:true,terms:true,turnstileToken:data.turnstileToken}:{name:data.name,email:data.email,subject:data.subject,message:data.message,turnstileToken:data.turnstileToken};
  const response=await fetch(destination,{method:'POST',headers:{'Content-Type':'application/json'},signal:ac.signal,body:JSON.stringify(requestData)});
  const payload=await response.json();if(!response.ok||(portal?payload.reference!==data.reference:payload.success!==true))throw Error('Unable to submit your request. Please check the security verification and try again.');
  const accepted=data.reference;clear();if(portal){const link=document.getElementById('sell-tracking-link');link.href='sell-status.html#'+new URLSearchParams({reference:accepted,token:data.accessToken});document.getElementById('sell-tracking').hidden=false;}setStatus('Your quote request was accepted. Keep this reference: '+accepted+'\n'+(portal?'Save your private status link and check it for the reviewed quote. Do not ship anything yet.':'We will email you after reviewing your games. Do not ship anything yet.'),'success');
 }catch(e){
  setStatus(e.name==='AbortError'?'Request timed out. Delivery could not be confirmed. Please contact us with your reference before retrying: '+data.reference:e.message,'error');
 }finally{clearTimeout(deadline);sending=false;submit.disabled=false;renumber();if(window.turnstile)window.turnstile.reset();}
});
})();
