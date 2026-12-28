const FALLBACK=['netpulse','remindly','flashlight-pro','videos-downloader'];
export async function onRequest({env}){
  let ids=FALLBACK;
  try{
    if(env.APPNESTS_KV){
      const raw=await env.APPNESTS_KV.get('state:main');
      if(raw){const s=JSON.parse(raw);const live=(s.apps||[]).filter(a=>a&&a.published&&a.id).map(a=>a.id);if(live.length)ids=live;}
    }
  }catch(e){}
  const today=new Date().toISOString().slice(0,10);
  const urls=[['/', 'daily','1.0'],...ids.map(id=>['/app/'+encodeURIComponent(id),'weekly','0.9']),['/ceo','monthly','0.7']];
  const xml='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
    urls.map(([u,f,p])=>`<url><loc>https://appnests.pages.dev${u}</loc><lastmod>${today}</lastmod><changefreq>${f}</changefreq><priority>${p}</priority></url>`).join('\n')+
    '\n</urlset>\n';
  return new Response(xml,{headers:{'content-type':'application/xml; charset=utf-8','cache-control':'public, max-age=3600'}});
}
