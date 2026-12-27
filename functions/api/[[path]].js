
const seed=[{id:"netpulse",name:"NetPulse",icon:"/assets/netpulse.png",screenshots:["/assets/netpulse-shot.png"],minAndroid:"Android 8+",updated:"26 Dec 2026",whatsNew:"Single joined status-bar speed, natural format, clock-height size.",permissions:"Notifications, foreground service",downloadUrl:"https://github.com/zainsmuse/appnests/releases/download/netpulse-v1.0.15/NetPulse-v1.0.15.apk",packageName:"com.princezain.netpulse",developer:"Zain Ullah",version:"1.0.15",size:"15.9 MB",category:"Tools",short:"Live internet speed in your status bar.",description:"NetPulse shows real-time internet speed in the Android status bar, with speed test, data usage and widget. No ads, no tracking.",published:true,downloads:0,rating:0},
{id:"remindly",name:"Remindly",icon:"/assets/remindly.png",screenshots:["/assets/remindly.png"],downloadUrl:"https://github.com/zainsmuse/appnests/releases/download/remindly-v1.1.0/Remindly-v1.1.0.apk",packageName:"com.princezain.remindly",developer:"Zain Ullah",version:"1.1.0",size:"0.8 MB",category:"Productivity",short:"Simple task reminders.",description:"Clean task reminder. Notification rings once and stays until Done or Snooze.",published:true,downloads:0,rating:0},
{id:"flashlight-pro",name:"FlashLight Pro",icon:"/assets/flashlight.png",screenshots:["/assets/flashlight.png"],downloadUrl:"https://github.com/zainsmuse/appnests/releases/download/flashlight-pro-v1.0.2/flashlight-pro-v102.apk",packageName:"com.princezain.flashlight",developer:"Zain Ullah",version:"1.0.2",size:"0.8 MB",category:"Tools",short:"Fast bright torch.",description:"Turn your phone flash into a bright torch with one tap.",published:true,downloads:0,rating:0}];
const defaultSettings={storeName:'AppNest',logo:'/assets/logo.png',tagline:'Free Android APK apps by Zain Ullah. Direct download — no account, no ads, verified by owner.',announcement:'',supportEmail:'uzain7285@gmail.com',footerText:'Free Android APK apps · Direct download · No ads',officialSite:'https://princezain.pages.dev',ceoName:'Zain Ullah',ceoTitle:'CEO and Founder',ceoProfession:'Software Engineer · Android & Web App Developer',ceoIntro:'I lead AppNest and build simple, fast Android apps. Every app in this store is made by me, and you can download it directly with no account and no ads.',ceoPhoto:'/assets/ceo.jpg',ceoEmail:'uzain7285@gmail.com',ceoPhone:'03085801356'};
let mem={apps:seed,reviews:[],admin:null,events:[],favourites:{},settings:{...defaultSettings}};
const KV_KEY='state:main';
function normalize(s){s=s&&typeof s=='object'?s:{};return{apps:Array.isArray(s.apps)&&s.apps.length?s.apps:seed,reviews:Array.isArray(s.reviews)?s.reviews:[],admin:s.admin||null,events:Array.isArray(s.events)?s.events:[],favourites:s.favourites&&typeof s.favourites=='object'?s.favourites:{},settings:{...defaultSettings,...(s.settings||{})}}}
async function atlas(env,action,body){if(!env.ATLAS_DATA_API_URL||!env.ATLAS_DATA_API_KEY)return null;let r=await fetch(env.ATLAS_DATA_API_URL+'/action/'+action,{method:'POST',headers:{'content-type':'application/json','api-key':env.ATLAS_DATA_API_KEY},body:JSON.stringify({dataSource:env.ATLAS_DATA_SOURCE||'Cluster0',database:env.ATLAS_DB||'appnests',...body})});if(!r.ok)throw new Error('Atlas '+r.status);return r.json()}
async function getState(env){
 if(env.APPNESTS_KV){try{let raw=await env.APPNESTS_KV.get(KV_KEY);if(raw){mem=normalize(JSON.parse(raw));return mem}}catch(e){}}
 let d=await atlas(env,'findOne',{collection:'state',filter:{_id:'main'}}).catch(()=>null);
 if(d&&d.document){mem=normalize(d.document);if(env.APPNESTS_KV)await env.APPNESTS_KV.put(KV_KEY,JSON.stringify(mem)).catch(()=>{});return mem}
 mem=normalize(mem);
 if(env.APPNESTS_KV)await env.APPNESTS_KV.put(KV_KEY,JSON.stringify(mem)).catch(()=>{});
 return mem}
async function saveState(env,s){mem=normalize(s);
 if(env.APPNESTS_KV){try{await env.APPNESTS_KV.put(KV_KEY,JSON.stringify(mem));return mem}catch(e){}}
 await atlas(env,'updateOne',{collection:'state',filter:{_id:'main'},update:{$set:{apps:mem.apps,reviews:mem.reviews,admin:mem.admin,events:mem.events,favourites:mem.favourites,settings:mem.settings}},upsert:true}).catch(()=>{});
 return mem}
const json=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json','cache-control':'no-store'}});
async function hash(t){let b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
async function auth(env,req,s){let t=(req.headers.get('authorization')||'').replace('Bearer ','');return t&&t===await hash((s.admin?.email||env.ADMIN_EMAIL||'zainsmuse@gmail.com')+':'+(s.admin?.passHash||env.ADMIN_PASSWORD_HASH||'')+':'+(env.SESSION_SECRET||'appnests'))}
export async function onRequest({request,env,params}){let path='/'+(params.path||[]).join('/');let s=normalize(await getState(env));
if(path=='/apps'&&request.method=='GET')return json({apps:s.apps,reviews:s.reviews,favourites:s.favourites,settings:s.settings,persistent:!!env.APPNESTS_KV});
if(path=='/settings'&&request.method=='GET')return json({settings:s.settings});
if(path.startsWith('/download/')){let a=s.apps.find(x=>x.id==path.split('/')[2]);if(!a)return json({error:'App not found'},404);a.downloads=(a.downloads||0)+1;s.events.push({appId:a.id,at:Date.now()});await saveState(env,s);return Response.redirect(a.downloadUrl,302)}
if(path.startsWith('/favourite/')&&request.method=='POST'){let id=path.split('/')[2];if(!s.apps.find(a=>a.id==id))return json({error:'App not found'},404);let b=await request.json().catch(()=>({}));s.favourites[id]=Math.max(0,(s.favourites[id]||0)+(b.on===false?-1:1));await saveState(env,s);return json({ok:true,favourites:s.favourites})}
if(path=='/reviews'&&request.method=='GET'){let id=new URL(request.url).searchParams.get('appId');return json({reviews:s.reviews.filter(r=>r.appId==id)})}
if(path=='/reviews'&&request.method=='POST'){let b=await request.json();if(!b.name||!b.text||!b.rating||b.rating<1||b.rating>5||!s.apps.find(a=>a.id==b.appId))return json({error:'Name, rating and review required'},400);s.reviews.push({...b,id:Date.now()+'',at:Date.now()});let a=s.apps.find(x=>x.id==b.appId);if(a){let rs=s.reviews.filter(r=>r.appId==a.id);a.rating=rs.reduce((n,r)=>n+r.rating,0)/rs.length}await saveState(env,s);return json({ok:true})}
if(path=='/login'&&request.method=='POST'){let b=await request.json();let email=s.admin?.email||env.ADMIN_EMAIL||'zainsmuse@gmail.com';let ph=s.admin?.passHash||env.ADMIN_PASSWORD_HASH;if(!ph)return json({error:'Admin password not set in Cloudflare env ADMIN_PASSWORD_HASH'},503);if(b.email!=email||await hash(b.password)!=ph)return json({error:'Wrong email or password'},401);return json({token:await hash(email+':'+ph+':'+(env.SESSION_SECRET||'appnests'))})}
if(!(await auth(env,request,s)))return json({error:'Admin login required'},401);
if(path=='/admin')return json({apps:s.apps,totalDownloads:s.apps.reduce((n,a)=>n+(a.downloads||0),0),totalReviews:s.reviews.length,avgRating:s.reviews.length?s.reviews.reduce((n,r)=>n+r.rating,0)/s.reviews.length:0,weekDownloads:s.events.filter(e=>Date.now()-e.at<7*864e5).length,reviews:s.reviews,events:s.events.slice(-50),favourites:s.favourites,settings:s.settings,persistent:!!env.APPNESTS_KV});
if(path=='/change-login'&&request.method=='POST'){let b=await request.json();if(!b.email||!b.password)return json({error:'Email and password required'},400);s.admin={email:b.email,passHash:await hash(b.password)};await saveState(env,s);return json({ok:true,token:await hash(s.admin.email+':'+s.admin.passHash+':'+(env.SESSION_SECRET||'appnests'))})}
if(path=='/settings'&&(request.method=='POST'||request.method=='PUT')){let b=await request.json().catch(()=>null);if(!b||typeof b!='object')return json({error:'Invalid settings'},400);
let lim={storeName:60,tagline:300,announcement:220,supportEmail:120,footerText:300,officialSite:300,ceoName:80,ceoTitle:120,ceoProfession:160,ceoIntro:800,ceoEmail:120,ceoPhone:40};
for(let k in lim){if(b[k]!=null&&typeof b[k]!='string')return json({error:k+' must be text'},400);if(b[k]&&b[k].length>lim[k])return json({error:k+' too long (max '+lim[k]+')'},400)}
if(b.storeName!=null&&!b.storeName.trim())return json({error:'Store name required'},400);
if(b.ceoName!=null&&!b.ceoName.trim())return json({error:'CEO name required'},400);
for(let k of['supportEmail','ceoEmail'])if(b[k]&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(b[k]))return json({error:'Valid email required: '+k},400);
if(b.officialSite&&!/^https?:\/\//.test(b.officialSite))return json({error:'Official site must start with https://'},400);
for(let k of['logo','ceoPhoto']){if(b[k]!=null){if(typeof b[k]!='string'||!(b[k].startsWith('/assets/')||/^data:image\/(png|jpeg|webp);base64,/.test(b[k])))return json({error:k+' must be an uploaded image'},400);if(b[k].length>700000)return json({error:k+' image too large — choti image use karo'},413)}}
let clean={};for(let k of[...Object.keys(lim),'logo','ceoPhoto'])if(b[k]!=null)clean[k]=typeof b[k]=='string'?b[k].trim():b[k];
s.settings={...s.settings,...clean};await saveState(env,s);return json({ok:true,settings:s.settings})}
if(path.startsWith('/apps/')&&path.endsWith('/toggle')){let a=s.apps.find(x=>x.id==path.split('/')[2]);if(a)a.published=!a.published;await saveState(env,s);return json({ok:true})}
if(path.startsWith('/reviews/')&&request.method=='DELETE'){s.reviews=s.reviews.filter(r=>r.id!=path.split('/')[2]);await saveState(env,s);return json({ok:true})}
if(path=='/apps'&&request.method=='POST'||path.startsWith('/apps/')&&(request.method=='PUT'||request.method=='DELETE')){
 if(request.method=='DELETE'){s.apps=s.apps.filter(a=>a.id!=path.split('/')[2]);await saveState(env,s);return json({ok:true})}
 let b=await request.json();let req=['name','icon','downloadUrl','packageName','developer','version','description'];for(let k of req)if(!b[k])return json({error:k+' required'},400);if(!b.screenshots?.length)return json({error:'Preview pictures required'},400);
 if(request.method=='POST'){b.id=b.name.toLowerCase().replace(/[^a-z0-9]+/g,'-');b.published=true;b.downloads=0;b.rating=0;s.apps.push(b)}else{let i=s.apps.findIndex(a=>a.id==path.split('/')[2]);s.apps[i]={...s.apps[i],...b}}
 await saveState(env,s);return json({ok:true})}
return json({error:'Not found'},404)}
