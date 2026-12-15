/* ---------- platform: Claude page or standalone app (PWA) ---------- */
// Inside Claude the page gets window.claude (shared data, Claude, photo uploads).
// Hosted on its own (GitHub Pages) it runs as an installable app: data on the phone,
// optional free Firebase sync, free Open-Meteo weather, Wikipedia photos.
const IS_PWA=!(window.claude&&window.claude.use)&&/^https?:$/.test(location.protocol);
const STANDALONE=!!(window.matchMedia?.('(display-mode: standalone)').matches||navigator.standalone);
const IS_IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const ARTIFACT_URL='https://claude.ai/artifact/DHoE2Qevef68HH2JjzmS4v';

/* key-value store on the device (IndexedDB, falls back to nothing) */
const KV={db:null,
 open(){if(this.db)return this.db;this.db=new Promise(ok=>{try{const r=indexedDB.open('safarati',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(null)}catch(e){ok(null)}});return this.db},
 async get(k){const d=await this.open();if(!d)return undefined;return new Promise(ok=>{try{const q=d.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>ok(q.result);q.onerror=()=>ok(undefined)}catch(e){ok(undefined)}})},
 async set(k,v){const d=await this.open();if(!d)return false;return new Promise(ok=>{try{const tx=d.transaction('kv','readwrite');tx.objectStore('kv').put(v,k);tx.oncomplete=()=>ok(true);tx.onerror=()=>ok(false)}catch(e){ok(false)}})}
};

/* scripts loaded only when needed; local copy first in the app, CDN otherwise */
const LIBS={
 zxing:{g:'ZXing',local:'vendor/zxing.min.js',cdn:'https://cdn.jsdelivr.net/npm/@zxing/library@0.23.0/umd/index.min.js'},
 bwip:{g:'bwipjs',local:'vendor/bwip-js.min.js',cdn:'https://cdn.jsdelivr.net/npm/bwip-js@4.11.4/dist/bwip-js-min.js'},
 fbApp:{g:'firebase',cdn:'https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js'},
 fbAuth:{g:'firebase.auth',cdn:'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js'},
 fbStore:{g:'firebase.firestore',cdn:'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore-compat.js'}
};
const libLoaded={};
const gget=p=>p.split('.').reduce((o,k)=>o?.[k],window);
function addScript(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.async=true;s.crossOrigin='anonymous';s.onload=ok;s.onerror=()=>{s.remove();no(new Error('load'))};document.head.appendChild(s)})}
function lib(name){const L=LIBS[name];if(gget(L.g))return Promise.resolve(gget(L.g));
 return libLoaded[name]??=(async()=>{const srcs=IS_PWA&&L.local?[L.local,L.cdn]:[L.cdn,L.local].filter(Boolean);
  for(const s of srcs){try{await addScript(s);if(gget(L.g))return gget(L.g)}catch(e){}}
  libLoaded[name]=null;throw new Error('lib '+name)})()}

/* sync: optional free Firebase project, shared by a family "space" code */
const SYNC={cfg:null,space:'',prefix:'',on:false,err:'',
 load(){try{const s=JSON.parse(localStorage.getItem('tp-sync')||'null');if(s?.cfg?.projectId&&s?.space){this.cfg=s.cfg;this.space=s.space}}catch(e){}},
 save(cfg,space){localStorage.setItem('tp-sync',JSON.stringify({cfg,space}))},
 clear(){localStorage.removeItem('tp-sync')},
 async connect(){if(!this.cfg)return null;
  await lib('fbApp');await lib('fbAuth');await lib('fbStore');
  const fb=window.firebase;const app=fb.apps.length?fb.app():fb.initializeApp(this.cfg);
  await fb.auth(app).signInAnonymously();
  const fs=fb.firestore(app);try{await fs.enablePersistence({synchronizeTabs:true})}catch(e){}
  this.prefix='spaces/'+this.space+'/';this.on=true;return fs}
};
SYNC.load();
const P=c=>SYNC.prefix+c;

/* invite link: #join=<base64 of {cfg,space}> */
function readJoin(){const m=location.hash.match(/^#join=([\w\-+/=%]+)$/);if(!m)return null;
 try{const j=JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(m[1]).replace(/-/g,'+').replace(/_/g,'/')))));if(j?.cfg?.projectId&&/^[\w-]{8,64}$/.test(j.space||''))return j}catch(e){}return null}
const joinLink=()=>{const b=btoa(unescape(encodeURIComponent(JSON.stringify({cfg:SYNC.cfg,space:SYNC.space})))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');return location.origin+location.pathname+'#join='+b};

/* photo store for the standalone app: photos live inside the data as small JPEGs */
async function toDataURL(file,max=900,q=.76){const u=URL.createObjectURL(file);try{const im=new Image();await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=u});
 const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);
 const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/jpeg',q)}finally{URL.revokeObjectURL(u)}}
const localAssets={upload:async f=>({id:await toDataURL(f)})};

/* free weather for the standalone app (Open-Meteo, no key) */
const WMO=c=>c==null?['','']:c<=1?['sun','مشمس']:c<=3?['cloud','غائم جزئياً']:c<=48?['cloud','ضباب أو غيم']:c<=67?['rain','مطر']:c<=77?['snow','ثلج']:c<=82?['rain','زخات مطر']:c<=86?['snow','زخات ثلج']:['rain','عواصف رعدية'];
async function meteoCity(lat,lon){const u=`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,snowfall_sum,weather_code&current=temperature_2m,weather_code&timezone=auto&forecast_days=16`;
 const r=await fetch(u);if(!r.ok)throw new Error('wx');return r.json()}

/* real photos for sights in the standalone app (Wikipedia, free) */
const WIKI={cache:(()=>{try{return JSON.parse(localStorage.getItem('tp-wiki')||'{}')}catch(e){return{}}})(),busy:new Set(),
 async find(q){if(q in this.cache)return this.cache[q];if(this.busy.has(q))return null;this.busy.add(q);
  try{const u='https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=1&prop=pageimages|info&inprop=url&piprop=thumbnail&pithumbsize=900&gsrsearch='+encodeURIComponent(q);
   const r=await(await fetch(u)).json(),p=Object.values(r?.query?.pages||{})[0],src=p?.thumbnail?.source||'';
   const v=/^https:\/\/upload\.wikimedia\.org\//.test(src)?{src,page:/^https:\/\/en\.wikipedia\.org\//.test(p.fullurl||'')?p.fullurl:''}:'';
   this.cache[q]=v;try{localStorage.setItem('tp-wiki',JSON.stringify(this.cache))}catch(e){}return v}catch(e){return null}finally{this.busy.delete(q)}}};

/* embeds for TikTok / Instagram clips (standalone app only; Claude pages block them) */
function clipEmbed(u){u=String(u||'');let m=u.match(/tiktok\.com\/@[\w.-]+\/video\/(\d{8,25})/);if(m)return'https://www.tiktok.com/embed/v2/'+m[1];
 m=u.match(/instagram\.com\/(?:[\w.]+\/)?(p|reel|tv)\/([\w-]{5,40})/);if(m)return'https://www.instagram.com/'+(m[1]==='tv'?'p':m[1])+'/'+m[2]+'/embed';return''}

/* ---------- round 7: who's using the app, and how it looks ---------- */
// profile lives on this device only: name, gender for the wording, and the look they picked
let ME=(()=>{try{const v=JSON.parse(localStorage.getItem('tp-me'));return v&&typeof v==='object'?v:null}catch(e){return null}})();
const SKINS={samar:{n:'سَمَر',d:'ليل الصحرا ونجومها، ذهب وزجاج',f:'family=Markazi+Text:wght@500;600;700&family=Noto+Sans+Arabic:wght@400;500;600;700&family=Manrope:wght@500;700;800'},
 sadu:{n:'السدو',d:'نسيج البادية، أحمر وذهبي وكريمي',f:'family=Reem+Kufi:wght@500;600;700&family=Tajawal:wght@400;500;700;800&family=Manrope:wght@500;700;800'},
 waha:{n:'واحة',d:'خضرة النخل وبرودة الما',f:'family=El+Messiri:wght@500;600;700&family=Almarai:wght@400;700;800&family=Manrope:wght@500;700;800'},
 ula:{n:'العلا',d:'صخر العلا وغروبها ونقوشها',f:'family=Aref+Ruqaa:wght@400;700&family=Noto+Kufi+Arabic:wght@400;500;600;700&family=Manrope:wght@500;700;800'}};
const SKIN_OLD={dusk:'samar',now:'samar',palm:'waha',sky:'ula'};
const skinOf=()=>{const k=SKIN_OLD[ME?.skin]||ME?.skin;return SKINS[k]?k:'samar'};
const isMale=()=>ME?.g==='m';
function applySkin(){const k=skinOf(),r=document.documentElement;r.dataset.skin=k;
 let l=document.getElementById('skinFont');if(!l){l=document.createElement('link');l.id='skinFont';l.rel='stylesheet';document.head.appendChild(l)}
 const href='https://fonts.googleapis.com/css2?'+SKINS[k].f+'&display=swap';if(l.href!==href)l.href=href}
function saveMe(p){ME={...(ME||{}),...p};try{localStorage.setItem('tp-me',JSON.stringify(ME))}catch(e){}applySkin()}
applySkin();
