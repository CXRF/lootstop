// LootStop sandbox checkout gateway v1.0.3 — server-side credentials only.
const ROOT = "/api/sandbox-checkout";
const ORIGIN = "https://lootstop.xyz";
const SHIPPING = "https://lootstop-shipping.lootstopstore.workers.dev";
const CHECKOUT = "https://lootstop-checkout.lootstopstore.workers.dev";
const STATES = new Set("AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY DC PR".split(" "));
const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const RATE = /^[A-Za-z0-9_-]{1,100}$/;
const SECRET = /^[a-f0-9]{64}$/i;
const headers = {"Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer"};
const json = (body,status=200)=>Response.json(body,{status,headers});
const deny=(error,status)=>json({success:false,error},status);
function decode(value) {
    return Uint8Array.from(atob(value.replace(/-/g,"+").replace(/_/g,"/").padEnd(Math.ceil(value.length/4)*4,"=")),c=>c.charCodeAt(0));
}
async function authorized(request,env) {
    const reject = code => {
        console.warn("SANDBOX_ACCESS_DENIED",code);
        return false;
    };
    try {
        let issuer;
        try { issuer=new URL(env.ACCESS_TEAM_DOMAIN); } catch {return reject("TEAM_DOMAIN_FORMAT");}
        if (issuer.protocol!=="https:" || !issuer.hostname.endsWith(".cloudflareaccess.com") ||
            issuer.pathname!=="/" || issuer.username || issuer.password || issuer.port || issuer.search || issuer.hash)
            return reject("TEAM_DOMAIN_FORMAT");
        if (!env.ACCESS_AUD || !env.ACCESS_ALLOWED_EMAIL) return reject("ACCESS_CONFIG_MISSING");
        const token=request.headers.get("Cf-Access-Jwt-Assertion") || "";
        if (!token) return reject("JWT_HEADER_MISSING");
        if(token.length>12000 || !/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(token)) return reject("JWT_FORMAT");
        let meta,claims;
        const [a,b,c]=token.split("."), decoder=new TextDecoder();
        try {
            meta=JSON.parse(decoder.decode(decode(a)));
            claims=JSON.parse(decoder.decode(decode(b)));
        } catch {return reject("JWT_DECODE");}
        const now=Math.floor(Date.now()/1000), audiences=Array.isArray(claims.aud)?claims.aud:[claims.aud];
        if(meta.alg!=="RS256" || typeof meta.kid!=="string") return reject("JWT_ALGORITHM");
        if(claims.iss!==issuer.origin) return reject("ISSUER_MISMATCH");
        if(!audiences.includes(env.ACCESS_AUD)) return reject("AUD_MISMATCH");
        if(claims.email!==env.ACCESS_ALLOWED_EMAIL) return reject("EMAIL_MISMATCH");
        if(!Number.isFinite(claims.exp) || claims.exp<=now ||
            (claims.nbf!==undefined && (!Number.isFinite(claims.nbf)||claims.nbf>now))) return reject("JWT_TIME_INVALID");
        let cert;
        try { cert=await fetch(issuer.origin+"/cdn-cgi/access/certs",{redirect:"manual",signal:AbortSignal.timeout(5000)}); }
        catch {return reject("CERT_FETCH_FAILED");}
        if(cert.status>=300 && cert.status<400) return reject("CERT_REDIRECT_BLOCKED");
        if(!cert.ok) return reject("CERT_HTTP_FAILED");
        const {keys}=await cert.json();
        if(!Array.isArray(keys)) return reject("CERT_FORMAT");
        const jwk=keys.find(k=>k.kty==="RSA" && k.kid===meta.kid);
        if(!jwk) return reject("SIGNING_KEY_NOT_FOUND");
        const key=await crypto.subtle.importKey("jwk",jwk,{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["verify"]);
        const valid=await crypto.subtle.verify("RSASSA-PKCS1-v1_5",key,decode(c),new TextEncoder().encode(a+"."+b));
        if(!valid) return reject("JWT_SIGNATURE_INVALID");
        console.log("SANDBOX_ACCESS_AUTHORIZED");
        return true;
    } catch { return reject("JWT_VALIDATION_EXCEPTION"); }
}
async function readBody(request) {
    if(request.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase()!=="application/json") throw Error("JSON required.");
    const reader=request.body?.getReader(); if(!reader) throw Error("Missing body.");
    const decoder=new TextDecoder("utf-8",{fatal:true}); let size=0,raw="";
    try {
        while(true){const {value,done}=await reader.read();if(done)break;size+=value.length;if(size>16384){await reader.cancel(); throw Error("Request too large.");}raw+=decoder.decode(value,{stream:true});}
        raw+=decoder.decode(); return JSON.parse(raw);
    } finally {reader.releaseLock();}
}
function field(value,max,optional=false) {
    if(optional && value==null) return "";
    if(typeof value!=="string" || value.length>max || /[\x00-\x1F\x7F]/.test(value)) throw Error("Invalid address field.");
    const str=value.trim();if(!optional&&!str)throw Error("Complete the shipping address.");return str;
}
function normalize(body) {
    if(!body || !Array.isArray(body.items)||body.items.length<1||body.items.length>20)throw Error("Invalid test cart.");
    const seen=new Set();let count=0;
    const items=body.items.map(({sku,quantity})=>{
        if(typeof sku!=="string"||!/^LS-TEST-\d+$/.test(sku)||seen.has(sku)||!Number.isSafeInteger(quantity)||quantity<1||quantity>20)throw Error("Invalid test cart.");
        seen.add(sku);count+=quantity;return {sku,quantity};
    }).sort((a,b)=>a.sku.localeCompare(b.sku));
    if(count>20)throw Error("Test cart limit: 20 items.");
    const a=body.address_to||{};
    const address_to={address_line_1:field(a.address_line_1,150),address_line_2:field(a.address_line_2,150,true),
        city_locality:field(a.city_locality,100),state_province:field(a.state_province,2).toUpperCase(),
        postal_code:field(a.postal_code,10),country_code:field(a.country_code,2).toUpperCase()};
    if(address_to.country_code!=="US"||!STATES.has(address_to.state_province)||!/^\d{5}(-\d{4})?$/.test(address_to.postal_code))throw Error("Select a valid US or Puerto Rico address.");
    return {items,address_to};
}
function safeRate(rate) {
    return rate && RATE.test(rate.rate_id||"") && rate.carrier==="USPS" && typeof rate.service==="string" &&
        rate.service.length<=150 && rate.currency==="USD" && Number.isSafeInteger(rate.amount) && rate.amount>=0 && rate.amount<=1000000;
}
function publicRate(r) {return {rate_id:r.rate_id,carrier:r.carrier,service:r.service,amount:r.amount,currency:r.currency,
    estimated_days:Number.isInteger(r.estimated_days)&&r.estimated_days>=0?r.estimated_days:null};}
async function upstream(url,body,secret,checkout=false) {
    const h={"Content-Type":"application/json","Origin":ORIGIN};
    h[checkout?"X-LootStop-Sandbox-Token":"Authorization"]=checkout?secret:"Bearer "+secret;
    const response=await fetch(url,{method:"POST",redirect:"manual",headers:h,body:JSON.stringify(body),signal:AbortSignal.timeout(45000)});
    if(response.status>=300 && response.status<400) throw Error("Upstream redirect blocked.");
    const data=await response.json();
    return {response,data};
}
// Never return or log raw provider messages, request bodies, or credentials.
function upstreamFailure(response,data,checkout){
    const labels={
        "Unauthorized.":"SHIPPING_AUTH",
        "Unauthorized sandbox checkout.":"CHECKOUT_AUTH",
        "Shipping sandbox unavailable.":"SHIPPING_CONFIG",
        "Sandbox reservations are currently disabled.":"CHECKOUT_DISABLED",
        "Unable to retrieve shipping rates.":"SHIPPO_RATES",
        "No shipping rates available.":"NO_RATES",
        "Invalid shipping rates response.":"INVALID_RATES",
        "Shipping service temporarily unavailable.":"SHIPPING_INTERNAL",
        "Product unavailable.":"PRODUCT_UNAVAILABLE",
        "Missing product shipping measurements.":"PRODUCT_MEASUREMENTS",
        "No suitable package. Manual packing required.":"PACKAGE_UNAVAILABLE",
        "Invalid item for shipping environment.":"INVALID_TEST_ITEM",
        "Package calculation limit exceeded.":"PACKAGE_LIMIT",
        "Invalid cart.":"INVALID_CART",
        "Quote expired or unavailable.":"QUOTE_UNAVAILABLE",
        "Cart or shipping address changed.":"QUOTE_CHANGED",
        "Quote not found.":"QUOTE_NOT_FOUND",
        "Rate not found in quote.":"RATE_NOT_FOUND",
        "Invalid quote or rate ID.":"INVALID_SELECTION",
        "Existing checkout requires verification.":"CHECKOUT_REVIEW"
    };
    const reason=typeof data?.error==="string"&&Object.hasOwn(labels,data.error)?labels[data.error]:"UPSTREAM_REJECTED";
    const providerStatus=Number.isInteger(data?.provider_status)&&data.provider_status>=100&&data.provider_status<=599?data.provider_status:null;
    const service=checkout?"CHECKOUT":"SHIPPING";
    console.warn("SANDBOX_UPSTREAM_REJECTED",service,response.status,reason,providerStatus);
    return service+" HTTP "+response.status+" — "+reason+(providerStatus===null?"":" (provider HTTP "+providerStatus+")");
}
export default {async fetch(request,env) {
    const url=new URL(request.url);
    if(url.origin!==ORIGIN||!["/session","/quote","/select","/checkout"].some(p=>url.pathname===ROOT+p))return deny("Not found.",404);
    if(env.GATEWAY_MODE!=="SANDBOX"||!SECRET.test(env.SHIPPING_SANDBOX_TOKEN||"")||!SECRET.test(env.SANDBOX_CHECKOUT_TOKEN||""))return deny("Sandbox gateway disabled.",503);
    if(!(await authorized(request,env)))return deny("Sign in to the authorized sandbox session.",401);
    if(url.pathname===ROOT+"/session"){
        if(request.method!=="GET")return deny("Method not allowed.",405);
        return new Response("<!doctype html><meta charset=utf-8><title>LootStop Sandbox</title><h1>Sandbox session authorized</h1><p>You may close this tab and return to your cart.</p><a href='/sandbox-checkout.html'>Open test checkout</a>",{headers:{...headers,"Content-Type":"text/html; charset=utf-8","Content-Security-Policy":"default-src 'none'; frame-ancestors 'none'; base-uri 'none'"}});
    }
    if(request.method!=="POST")return deny("Method not allowed.",405);
    if(request.headers.get("Origin")!==ORIGIN ||
        (request.headers.get("Sec-Fetch-Site") && request.headers.get("Sec-Fetch-Site")!=="same-origin"))return deny("Forbidden.",403);
    let body, payload;
    try {body=await readBody(request);payload=normalize(body);
        if(url.pathname!==ROOT+"/quote"){
            if(typeof body.quote_id!=="string"||!UUID.test(body.quote_id)||typeof body.rate_id!=="string"||!RATE.test(body.rate_id))throw Error("Invalid quote or shipping rate.");
            Object.assign(payload,{quote_id:body.quote_id,rate_id:body.rate_id});
        }
        if(url.pathname===ROOT+"/checkout"){
            if(typeof body.request_id!=="string"||!UUID.test(body.request_id))throw Error("Invalid checkout attempt.");
            Object.assign(payload,{request_id:body.request_id,recipient_name:field(body.recipient_name,120)});
        }
    }catch{return deny("Invalid cart, shipping address, or checkout request.",400);}
    try{
        const checkout=url.pathname===ROOT+"/checkout";
        const endpoint=checkout?CHECKOUT+"/create-checkout":SHIPPING+(url.pathname===ROOT+"/quote"?"/quote-cart":"/select-rate");
        const {response,data}=await upstream(endpoint,payload,checkout?env.SANDBOX_CHECKOUT_TOKEN:env.SHIPPING_SANDBOX_TOKEN,checkout);
        if(!response.ok||data.success!==true){
            const status=[400,403,404,409,422,429,503].includes(response.status)?response.status:502;
            return deny(upstreamFailure(response,data,checkout),status);
        }
        if(checkout){
            const link=new URL(data.checkout_url);
            if(data.environment!=="sandbox"||data.checkout_created!==true||(data.shipping_quote_id!==payload.quote_id && !(data.reused_session===true && data.shipping_quote_id==null))||
                typeof data.session_id!=="string"||!/^cs_test_[A-Za-z0-9_]{1,247}$/.test(data.session_id)||
                typeof data.reservation_id!=="string"||data.currency!=="USD"||
                ![data.subtotal,data.shipping,data.tax,data.total].every(v=>Number.isSafeInteger(v)&&v>=0)||
                data.total<=0||data.subtotal+data.shipping+data.tax!==data.total||
                link.protocol!=="https:"||link.hostname!=="checkout.stripe.com"||link.username||link.password||link.port)
                return deny("Unexpected checkout response. Verify the attempt before retrying.",502);
            return json({success:true,environment:"sandbox",checkout_created:true,session_id:data.session_id,reservation_id:data.reservation_id,
                checkout_url:link.href,currency:"USD",subtotal:data.subtotal,shipping:data.shipping,tax:data.tax,total:data.total,
                shipping_quote_id:payload.quote_id,reused_session:data.reused_session===true,free_shipping:data.shipping===0});
        }
        if(data.sandbox!==true||!UUID.test(data.quote_id||"")||!Number.isSafeInteger(data.expires_at)||data.expires_at<=Math.floor(Date.now()/1000))return deny("Invalid or expired shipping quote.",502);
        if(url.pathname===ROOT+"/quote"){
            const rates=Array.isArray(data.rates)?data.rates.filter(safeRate).slice(0,15).map(publicRate):[];
            if(!rates.length)return deny("No USPS test rates available.",409);
            return json({success:true,sandbox:true,quote_id:data.quote_id,expires_at:data.expires_at,rates});
        }
        if(data.quote_id!==payload.quote_id||!safeRate(data.selected_rate)||data.selected_rate.rate_id!==payload.rate_id)return deny("Shipping selection mismatch.",409);
        return json({success:true,sandbox:true,quote_id:data.quote_id,expires_at:data.expires_at,selected_rate:publicRate(data.selected_rate)});
    }catch{return deny("Sandbox provider unavailable. Verify any previous checkout before retrying.",503);}
}};
