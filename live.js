(async()=>{
'use strict';
const $=id=>document.getElementById(id),cart=window.LootStopCart;
const key='lootstop:live:attempt:v81';
const tell=(s,error=false)=>{$('status').textContent=s;$('status').style.color=error?'#ffb5a5':'#c7cbdf'};
const money=c=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(c/100);
const saved=()=>JSON.parse(localStorage.getItem(key)||'null');
const snapshot=()=>JSON.stringify(cart.getCart().map(({sku,quantity})=>({sku,quantity})).sort((a,b)=>a.sku.localeCompare(b.sku)));
const api=async(route,body)=>{
 const r=await fetch('/api/live/'+route,{method:body?'POST':'GET',headers:{'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,cache:'no-store',redirect:'error',signal:AbortSignal.timeout(32000)});
 const data=await r.json();if(!r.ok)throw Error(data.error||'unconfirmed');return data;
};
const finish=(r,a)=>{
 if(r.state!=='paid'||!r.order_id)return false;
 if(saved()?.id===a.id){
  if(snapshot()===a.items)cart.clearCart();
  localStorage.removeItem(key);
 }
 document.querySelector('h1').textContent='Order confirmed';
 tell('Payment received. Your order number is '+r.order_id+'. Save it for your records.');
 if($('resume'))$('resume').hidden=true;
 if($('refresh'))$('refresh').hidden=true;
 return true;
};
const redirect=r=>{const u=new URL(r.url);if(u.origin!=='https://checkout.stripe.com'||u.username||u.password)throw Error();location.assign(u.href)};
try{
 if(new URLSearchParams(location.search).has('sandbox'))throw Error();
 if($('confirmation')){
  const id=new URLSearchParams(location.search).get('session_id'),a=saved();
  history.replaceState(null,'',location.pathname);
  if(!a||!/^cs_live_[A-Za-z0-9]+$/.test(id||'')){tell('We cannot confirm this order here. Check your email or contact us before paying again.',true);return}
  const verify=async()=>{
   $('refresh').disabled=true;
   try{
    const r=await api('confirmation',{session_id:id,request_id:a.id});
    if(finish(r,a))return;
    if(['expired','failed'].includes(r.state)){
      if(saved()?.id===a.id)localStorage.removeItem(key);
      document.querySelector('h1').textContent='Checkout closed';
      tell('Payment was not completed. Your cart has been kept.');$('refresh').hidden=true;return;
    }
   }catch{}
   tell('We are still checking your payment. Do not pay again. Check again or contact us.');
   $('refresh').hidden=false;$('refresh').disabled=false;
  };
  $('refresh').onclick=verify;await verify();return;
 }
 if(!navigator.locks||!crypto.randomUUID)throw Error();
 const status=await api('status');
 if(status.open!==true||!status.sitekey){tell('Online checkout is currently closed. You can still ask us about an item.');return}
 let busy=false, challenge='',quote,submitted,widget;
 const form=$('shipping'),rates=$('rates'),pay=$('pay'),select=$('rate'),button=$('quote');
 const pending=()=>{
  $('content').hidden=true;$('resume').hidden=false;
  tell('A previous checkout needs to be checked. Do not start another payment.');
 };
 $('resume').onclick=async()=>{
   if(busy)return;
   busy=true;
   try{
    const a=saved();if(!a){location.reload();return}
    const r=await api('resume',{request_id:a.id});
    if(finish(r,a))return;
    if(r.state==='open'){redirect(r);return}
    if(['failed','expired'].includes(r.state)){if(saved()?.id===a.id)localStorage.removeItem(key);location.reload();return}
    tell('Payment is being verified. Wait and check again before making another payment.');
   }catch{tell('We could not verify the previous attempt. Contact us before paying again.',true)}
   finally{busy=false}
 };
 if(saved()){pending();return}
 const items=JSON.parse(snapshot());
 if(!items.length||items.some(i=>i.sku.startsWith('LS-TEST-'))||items.reduce((n,x)=>n+x.quantity,0)>20){
    tell('Review your cart. Checkout supports 1–20 available items.');return;
 }
 const products=await Promise.all(items.map(i=>cart.getProduct(i.sku)));
 if(products.some((p,i)=>!p.in_stock||p.available<items[i].quantity)){tell('Availability has changed. Review your cart.',true);return}
 const subtotal=products.reduce((s,p,i)=>s+p.price*items[i].quantity,0);
 products.forEach((p,i)=>{const li=document.createElement('li');li.textContent=items[i].quantity+' × '+p.name+' · '+money(p.price*items[i].quantity);$('items').append(li)});
 const states="AL:Alabama|AK:Alaska|AZ:Arizona|AR:Arkansas|CA:California|CO:Colorado|CT:Connecticut|DE:Delaware|DC:District of Columbia|FL:Florida|GA:Georgia|HI:Hawaii|ID:Idaho|IL:Illinois|IN:Indiana|IA:Iowa|KS:Kansas|KY:Kentucky|LA:Louisiana|ME:Maine|MD:Maryland|MA:Massachusetts|MI:Michigan|MN:Minnesota|MS:Mississippi|MO:Missouri|MT:Montana|NE:Nebraska|NV:Nevada|NH:New Hampshire|NJ:New Jersey|NM:New Mexico|NY:New York|NC:North Carolina|ND:North Dakota|OH:Ohio|OK:Oklahoma|OR:Oregon|PA:Pennsylvania|PR:Puerto Rico|RI:Rhode Island|SC:South Carolina|SD:South Dakota|TN:Tennessee|TX:Texas|UT:Utah|VT:Vermont|VA:Virginia|WA:Washington|WV:West Virginia|WI:Wisconsin|WY:Wyoming";
 for(const item of states.split('|')){const [code,name]=item.split(':');form.elements.state_province.add(new Option(name,code))}
 const details=()=>{const {recipient_name,address_line_1,address_line_2,city_locality,state_province,postal_code}=Object.fromEntries(new FormData(form));const address_to={address_line_1,address_line_2,city_locality,state_province,postal_code};return {items,recipient_name,address_to:{...address_to,country_code:'US'}}};
 let expirationTimer;
 const invalidate=()=>{clearTimeout(expirationTimer);rates.hidden=true;quote=null;pay.disabled=true};
 const unchanged=()=>snapshot()===JSON.stringify(items)&&JSON.stringify(details())===JSON.stringify(submitted);
 const show=()=>{
  const r=quote?.rates.find(x=>x.rate_id===select.value);
  if(!r||!unchanged()||quote.expires_at<=Date.now()/1000){invalidate();tell('Request a new quote before paying.');return}
  $('subtotal').textContent=money(quote.subtotal);$('tax').textContent=money(quote.tax);$('shipping-cost').textContent=money(r.shipping);$('total').textContent=money(r.total);
  $('expires').textContent='Quote valid until '+new Date(quote.expires_at*1000).toLocaleTimeString();
  rates.hidden=false;pay.disabled=busy;
 };
 select.onchange=show;
 form.oninput=e=>{if(e.target.name!=='cf-turnstile-response')invalidate()};
 window.addEventListener('lootstop:cart-updated',()=>{invalidate();$('content').hidden=true;tell('Your cart changed. Return to your cart and review it.')});
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
 form.onsubmit=async e=>{
  e.preventDefault();if(busy||!challenge)return;
  busy=true;button.disabled=true;invalidate();submitted=details();tell('Getting rates…');
  try{
    const q=await api('quote',{...submitted,challenge});
    if(!unchanged()||q.subtotal!==subtotal){tell('Your items, prices or address changed. Review your cart and refresh.',true);return}
    quote=q;select.replaceChildren();
    expirationTimer=setTimeout(()=>{if(!busy&&quote===q){invalidate();tell('Your quote expired. Request fresh rates.')}},Math.max(0,q.expires_at*1000-Date.now()));
    for(const r of q.rates)select.add(new Option(r.carrier+' '+r.service+' · '+money(r.shipping),r.rate_id));
    busy=false;show();tell('Review your address and total before proceeding.');
    rates.scrollIntoView({block:'nearest'});
  }catch{tell('Rates are unavailable. Check your address and items or contact us.',true)}
  finally{challenge='';busy=false;window.turnstile.reset(widget)}
 };
 pay.onclick=async()=>{
  if(busy||!quote||!unchanged()||quote.expires_at<=Date.now()/1000){invalidate();tell('Get fresh rates.');return}
  busy=true;pay.disabled=true;button.disabled=true;select.disabled=true;
  try{
    await navigator.locks.request(key,async()=>{
      if(saved()){pending();return}
      if(!quote||!unchanged()||quote.expires_at<=Date.now()/1000)throw Error();
      const a={id:crypto.randomUUID(),items:snapshot(),created:Date.now()};
      const payload={...submitted,quote_id:quote.quote_id,rate_id:select.value,request_id:a.id};
      localStorage.setItem(key,JSON.stringify(a));
      tell('Opening secure checkout…');
      let r;
      try{r=await api('checkout',payload)}
      catch(err){
       if(['item_unavailable','quote_changed','rate_changed','no_box','store_unavailable','invalid_total'].includes(err.message)){
         localStorage.removeItem(key);invalidate();tell('Review availability and request a new quote.',true);return;
       }
       r=await api('checkout',payload);
      }
      redirect(r);
    });
  }catch{if(saved())pending();else tell('Checkout unavailable. Check browser storage and review your cart.',true)}
  finally{busy=false;select.disabled=false;button.disabled=!challenge}
 };
 $('content').hidden=false;tell('Enter your delivery address to get shipping rates.');
 const script=document.createElement('script');
 script.onload=()=>{widget=window.turnstile.render('#challenge',{sitekey:status.sitekey,action:'live_quote','response-field':false,size:innerWidth<360?'compact':'flexible',callback:t=>{challenge=t;button.disabled=busy},'expired-callback':()=>{challenge='';button.disabled=true}})};
 script.onerror=()=>tell('Verification unavailable. Reload the page to try again.',true);
 script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';document.head.append(script);
}catch{tell('Checkout is unavailable. Return to your cart or contact LootStop.',true)}
})();
