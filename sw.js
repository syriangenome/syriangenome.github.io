/* العمل بلا إنترنت: يُفعَّل بطلب الزائر من القائمة. الشبكة أولًا دائمًا، والنسخة المحفوظة عند انقطاعها. */
const C='sg-2026-12-23',L=["./", "fonts.css", "naskh.woff", "lemonada.woff", "lora.woff", "en.html", "families.html", "glossary.html", "governorates.html", "guide-path.html", "guide-tests.html", "latest.html", "learn.html", "lineages.html", "map.html", "meet.html", "methodology.html", "origins.html", "privacy.html", "rare.html", "story.html", "tree.html", "videos.html", "where.html", "e.html", "g.html", "j1.html", "j2.html", "l.html", "r1a.html", "r1b.html", "t.html", "gov-aleppo.html", "gov-damascus.html", "gov-daraa.html", "gov-deir-ez-zor.html", "gov-hama.html", "gov-hasakah.html", "gov-homs.html", "gov-idlib.html", "gov-latakia.html", "gov-quneitra.html", "gov-raqqa.html", "gov-rif-dimashq.html", "gov-suwayda.html", "gov-tartus.html"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(L.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('sg-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(C),hit=()=>c.match(r,{ignoreSearch:true});
    try{
      const net=fetch(r).then(x=>{if(x.ok&&x.type==='basic')c.put(u.origin+u.pathname,x.clone());return x;});
      const slow=new Promise(ok=>setTimeout(async()=>{const h=await hit();if(h)ok(h);},4000));
      return await Promise.race([net,slow]);
    }catch(err){return(await hit())||(r.mode==='navigate'?c.match('./'):Response.error());}
  })());
});
