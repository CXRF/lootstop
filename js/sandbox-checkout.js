(() => {
"use strict";
const API="/api/sandbox-checkout", KEY="lootstopDynamicCheckoutAttemptV1";
const UUID=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const states="AL:Alabama|AK:Alaska|AZ:Arizona|AR:Arkansas|CA:California|CO:Colorado|CT:Connecticut|DE:Delaware|DC:District of Columbia|FL:Florida|GA:Georgia|HI:Hawaii|ID:Idaho|IL:Illinois|IN:Indiana|IA:Iowa|KS:Kansas|KY:Kentucky|LA:Louisiana|ME:Maine|MD:Maryland|MA:Massachusetts|MI:Michigan|MN:Minnesota|MS:Mississippi|MO:Missouri|MT:Montana|NE:Nebraska|NV:Nevada|NH:New Hampshire|NJ:New Jersey|NM:New Mexico|NY:New York|NC:North Carolina|ND:North Dakota|OH:Ohio|OK:Oklahoma|OR:Oregon|PA:Pennsylvania|PR:Puerto Rico|RI:Rhode Island|SC:South Carolina|SD:South Dakota|TN:Tennessee|TX:Texas|UT:Utah|VT:Vermont|VA:Virginia|WA:Washington|WV:West Virginia|WI:Wisconsin|WY:Wyoming";
const el=id=>document.getElementById(id);
const form=el("test-shipping"), quoteButton=el("test-quote"), pay=el("test-pay"), resume=el("test-resume"), rates=el("test-rates"), select=el("test-rate");
const cart=window.LootStopCart;
let quote=null,busy=false,renderVersion=0;
const money=value=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(value/100);
for(const item of states.split("|")){const [code,name]=item.split(":");el("test-state").add(new Option(name,code));}
function message(value,error=false){el("test-status").textContent=value;el("test-status").style.color=error?"#ff9999":"#b4d8ff";}
function items(){
    const seen=new Set();let total=0;
    const values=cart.getCart().map(({sku,quantity})=>{
        if(!/^LS-TEST-\d+$/.test(sku)||seen.has(sku)||!Number.isSafeInteger(quantity)||quantity<1)throw Error("Only test products can be purchased here.");
        seen.add(sku);total+=quantity;return {sku,quantity};
    }).sort((a,b)=>a.sku.localeCompare(b.sku));
    if(!values.length||total>20)throw Error("Your test cart must contain between 1 and 20 items.");
    return values;
}
function snapshot(){
    if(!form.reportValidity())throw Error("Complete all required address fields.");
    const d=new FormData(form), get=k=>String(d.get(k)||"").trim();
    return {items:items(),recipient_name:get("recipient_name"),address_to:{address_line_1:get("address_line_1"),
        address_line_2:get("address_line_2"),city_locality:get("city_locality"),state_province:get("state_province"),
        postal_code:get("postal_code"),country_code:"US"}};
}
function saved(){
    const raw=localStorage.getItem(KEY);
    if(!raw)return null;
    const value=JSON.parse(raw);
    if(!UUID.test(value.request_id||"")||!UUID.test(value.quote_id||"")||
       !/^[A-Za-z0-9_-]{1,100}$/.test(value.rate_id||"")||!/^[a-f0-9]{64}$/.test(value.fingerprint||""))
        throw Error("Previous checkout needs administrative verification.");
    return value;
}
async function fingerprint(payload){
    const data=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(JSON.stringify(payload)));
    return [...new Uint8Array(data)].map(n=>n.toString(16).padStart(2,"0")).join("");
}
function refresh(){
    try{
        const pending=saved();
        quoteButton.disabled=busy||!!pending;
        resume.hidden=!pending;resume.disabled=busy;
        pay.disabled=busy||!!pending||!quote||!select.value||Date.now()/1000>=quote.expires_at;
        select.disabled=busy;
    }catch(error){quoteButton.disabled=true;pay.disabled=true;resume.disabled=true;message(error.message,true);}
}
function invalidate(){
    quote=null;rates.hidden=true;select.replaceChildren(new Option("Choose a service",""));
    el("test-shipping-cost").textContent="—";refresh();
}
async function showCart(){
    const version=++renderVersion, list=el("test-items");list.replaceChildren();
    try{
        const values=items();
        const products=await Promise.all(values.map(async item=>({item,product:await cart.getProduct(item.sku)})));
        if(version!==renderVersion)return;
        let total=0;
        for(const {item,product} of products){
            if(!product||!product.in_stock||product.available<item.quantity||!Number.isSafeInteger(product.price))throw Error("A test product is no longer available.");
            total+=item.quantity*product.price;
            const row=document.createElement("div");row.className="test-row";
            const name=document.createElement("span"),cost=document.createElement("span");
            name.textContent=item.quantity+" × "+product.name;cost.textContent=money(item.quantity*product.price);row.append(name,cost);list.append(row);
        }
        el("test-subtotal").textContent=money(total);
    }catch(error){if(version===renderVersion){el("test-subtotal").textContent="—";message(error.message,true);}}
}
async function call(path,payload){
    const r=await fetch(API+path,{method:"POST",credentials:"same-origin",cache:"no-store",redirect:"manual",
        headers:{"Content-Type":"application/json"},body:JSON.stringify(payload),signal:AbortSignal.timeout(50000)});
    if(r.type==="opaqueredirect"||r.status===401||r.status===403||!r.headers.get("Content-Type")?.includes("application/json"))
        throw Error("Authorize your sandbox session (or ask the administrator to verify gateway setup).");
    const data=await r.json();
    if(!r.ok||data.success!==true)throw Error(data.error||"Sandbox checkout unavailable.");
    return data;
}
function setBusy(value){busy=value;refresh();}
form.addEventListener("input",event=>{if(event.target!==select){invalidate();}});
window.addEventListener("lootstop:cart-updated",()=>{invalidate();showCart();message("Cart changed. Request fresh rates or resume the exact previous checkout.");});
window.addEventListener("storage",event=>{if(event.key===KEY||event.key===null)refresh();});
select.addEventListener("change",()=>{
    const chosen=quote?.rates.find(r=>r.rate_id===select.value);
    el("test-shipping-cost").textContent=chosen?money(chosen.amount):"—";refresh();
});
form.addEventListener("submit",async event=>{
    event.preventDefault();if(busy)return;
    try{
        if(saved())throw Error("Resume the previous checkout first.");
        const snap=snapshot();setBusy(true);invalidate();message("Calculating USPS test rates…");
        const result=await call("/quote",{items:snap.items,address_to:snap.address_to});
        if(JSON.stringify(snap)!==JSON.stringify(snapshot()))throw Error("Cart or address changed. Request new rates.");
        if(result.sandbox!==true||!UUID.test(result.quote_id||"")||!Number.isSafeInteger(result.expires_at)||result.expires_at<=Date.now()/1000||!Array.isArray(result.rates)||!result.rates.length)throw Error("Invalid quote.");
        quote={...result,snapshot:JSON.stringify(snap)};
        for(const rate of result.rates){
            if(rate.carrier!=="USPS"||!Number.isSafeInteger(rate.amount)||rate.amount<0||rate.currency!=="USD")continue;
            select.add(new Option(rate.carrier+" "+rate.service+" — "+money(rate.amount)+(rate.estimated_days===null?"":" · "+rate.estimated_days+" estimated days"),rate.rate_id));
        }
        rates.hidden=false;el("test-expiry").textContent="Valid until "+new Date(result.expires_at*1000).toLocaleTimeString();message("Choose a shipping service.");
    }catch(error){message(error.message,true);}finally{setBusy(false);}
});
async function checkout(retry){
    if(busy)return;
    try{
        if(!navigator.locks)throw Error("This browser cannot safely coordinate test checkout across tabs.");
        const snap=snapshot();setBusy(true);
        await navigator.locks.request("lootstop-sandbox-checkout",{mode:"exclusive"},async()=>{
            let attempt=saved(), payload;
            if(attempt){
                if(!retry)throw Error("Resume the previous checkout instead.");
                payload={...snap,quote_id:attempt.quote_id,rate_id:attempt.rate_id};
                if(await fingerprint(payload)!==attempt.fingerprint)throw Error("Restore the same test cart and address before resuming. Do not start another payment.");
            }else{
                if(retry||!quote||quote.snapshot!==JSON.stringify(snap)||quote.expires_at<=Date.now()/1000)throw Error("Request fresh shipping rates.");
                if(localStorage.getItem("lootstopCheckoutAttemptV2"))throw Error("An older sandbox checkout requires administrative verification first.");
                const chosen=quote.rates.find(rate=>rate.rate_id===select.value);
                if(!chosen)throw Error("Choose a shipping service.");
                payload={...snap,quote_id:quote.quote_id,rate_id:chosen.rate_id};
                message("Verifying the selected rate…");
                const verified=await call("/select",payload);
                if(verified.sandbox!==true||verified.quote_id!==payload.quote_id||verified.selected_rate?.rate_id!==chosen.rate_id||verified.selected_rate.amount!==chosen.amount)
                    throw Error("Shipping selection changed. Request new rates.");
                if(JSON.stringify(snap)!==JSON.stringify(snapshot()))throw Error("Cart or address changed.");
                attempt={request_id:crypto.randomUUID(),quote_id:payload.quote_id,rate_id:payload.rate_id,fingerprint:await fingerprint(payload)};
                localStorage.setItem(KEY,JSON.stringify(attempt));
            }
            message("Creating your secure Stripe test session…");
            const result=await call("/checkout",{...payload,request_id:attempt.request_id});
            const url=new URL(result.checkout_url);
            if(result.environment!=="sandbox"||result.checkout_created!==true||result.shipping_quote_id!==attempt.quote_id||
                !/^cs_test_[A-Za-z0-9_]+$/.test(result.session_id)||url.protocol!=="https:"||url.hostname!=="checkout.stripe.com"||url.username||url.password||url.port)
                throw Error("Unexpected payment session. Verify the attempt before retrying.");
            localStorage.setItem(KEY,JSON.stringify({...attempt,session_id:result.session_id}));
            if(JSON.stringify(snap)!==JSON.stringify(snapshot()))throw Error("Cart or address changed. Restore the original details and resume.");
            window.location.assign(url.href);
        });
    }catch(error){message(error.message,true);}finally{setBusy(false);}
}
pay.addEventListener("click",()=>checkout(false));resume.addEventListener("click",()=>checkout(true));
setInterval(()=>{if(quote&&quote.expires_at<=Date.now()/1000){invalidate();message("Shipping quote expired. Request new rates.");}},1000);
showCart();refresh();
try{if(saved())message("A checkout attempt exists. Enter the original test address and choose Resume previous checkout.");}catch(error){message(error.message,true);}
})();