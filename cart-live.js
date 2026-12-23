// Loaded after the existing cart controller. Never changes the sandbox checkout.
document.addEventListener('DOMContentLoaded',async()=>{
  if(new URLSearchParams(location.search).has('sandbox'))return;
  const button=document.getElementById('checkout-button'),note=document.getElementById('checkout-note');
  if(!button||!note||!window.LootStopCart)return;
  try{
    const response=await fetch('/api/live/status',{cache:'no-store',signal:AbortSignal.timeout(5000)});
    if(!response.ok||(await response.json()).open!==true)return;
    const link=document.createElement('a');
    link.className='checkout-button';link.href='live-checkout.html';
    link.style.cssText='display:block;text-align:center;text-decoration:none';
    button.after(link);
    const refresh=()=>{
      const items=window.LootStopCart.getCart();
      const resume=!!localStorage.getItem('lootstop:live:attempt:v81');
      const available=resume||(items.length>0&&items.every(x=>!x.sku.startsWith('LS-TEST-'))&&window.LootStopCart.getCount()<=20);
      link.style.display=available?'block':'none';
      button.style.display='none';
      link.textContent=resume?'CHECK PREVIOUS PAYMENT':'SHIPPING & CHECKOUT';
      note.textContent=available?'Review final shipping and tax before paying.':'Your cart needs 1–20 items to check out.';
    };
    refresh();window.addEventListener('lootstop:cart-updated',refresh);
    window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();else refresh()});
  }catch{/* Remain on the disabled checkout. */}
});
