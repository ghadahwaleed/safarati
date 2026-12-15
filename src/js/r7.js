/* ---------- round 7: profile, looks, wording, family group, assistant, closet board, my list ---------- */

/* ===== greeting and the city photo on the dashboard ===== */
const hiLine=()=>ME?.name?`<p class="hi">يا هلا <b>${esc(ME.name)}</b></p>`:'';
// hand-picked, checked photos (Wikimedia Commons, free to use with credit)
const CITYPH={Edinburgh:{f:'1/1a/Skyline_of_Edinburgh.jpg',pos:'center 60%'},Inverness:{f:'a/a7/Inverness_Castle%2C_Scotland_-_Diliff.jpg',pos:'center 40%'}};
const cmUrl=(f,w)=>'https://upload.wikimedia.org/wikipedia/commons/thumb/'+f+'/'+w+'px-'+f.split('/').pop();
const cmPage=f=>'https://commons.wikimedia.org/wiki/File:'+f.split('/').pop();
const PHC=(()=>{try{return JSON.parse(localStorage.getItem('tp-cph2')||'{}')}catch(e){return{}}})();
async function wikiPhoto(city){if(city in PHC)return PHC[city];
 try{const u='https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageimages&piprop=thumbnail|original|name&pithumbsize=1280&titles='+enc(city);
  const p=Object.values((await(await fetch(u)).json())?.query?.pages||{})[0],o=p?.original,th=p?.thumbnail?.source||'';
  // only wide, sharp photos, never maps, flags or small pictures
  const ok=o&&o.width>=1200&&o.width>=o.height*1.2&&/^https:\/\/upload\.wikimedia\.org\//.test(th)&&!/map|flag|coat|logo|svg|locator/i.test(p.pageimage||'');
  PHC[city]=ok?{src:th,page:'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(p.pageimage)}:null}catch(e){return null}
 try{localStorage.setItem('tp-cph2',JSON.stringify(PHC))}catch(e){}return PHC[city]}
async function cityPhoto(t,city){const own=imgSrc(t?.photo);if(own)return{src:own,own:true};
 const c=CITYPH[city];if(c)return{src:cmUrl(c.f,1280),page:cmPage(c.f),pos:c.pos};return IS_PWA||!window.claude?wikiPhoto(city):null}
async function dashPhoto(h,t,ph,d){if(skinOf()!=='dusk'||!t)return;
 const city=['before','flight','after'].includes(ph)?((t.stays||[])[0]?.city||cityOn(t,t.start).en):cityOn(t,d).en;if(!city)return;
 const p=await cityPhoto(t,city);const sky=h.querySelector('.sky');if(!p?.src||!sky)return;
 sky.classList.add('photo');h.classList.add('hasph');const im=document.createElement('img');im.className='cityph';im.alt='';im.decoding='async';im.src=p.src;if(p.pos)im.style.objectPosition=p.pos;
 const cred=()=>{if(p.page&&!h.querySelector('.phcred'))h.insertAdjacentHTML('beforeend',`<a class="phcred" href="${esc(p.page)}" target="_blank" rel="noopener">الصورة: ويكيميديا</a>`)};im.onload=()=>{im.classList.add('on');cred()};im.onerror=()=>{im.remove();sky.classList.remove('photo');h.classList.remove('hasph')};sky.prepend(im);if(im.complete&&im.naturalWidth){im.classList.add('on');cred()}}

/* ===== bookings: auto title, edit, show what was saved ===== */
function autoTitle(type,code){const T=BKT[type]||BKT.other,bp=parseBCBP(code||'');if(bp)return `رحلة ${bp.from} إلى ${bp.to}`;
 const ref=String(code||'').replace(/\s+/g,' ').trim().slice(0,14);return T.n+(ref?' · '+ref:' '+(of('booking').length+1))}
function savedBk(id,title){toast(['انحفظ الحجز: '+title]);st.bkFilter='all';renderBook();
 setTimeout(()=>{const c=id&&document.querySelector(`[data-bk="${(window.CSS?.escape?CSS.escape(id):id)}"]`);if(c){c.classList.remove('flash');void c.offsetWidth;c.classList.add('flash');c.scrollIntoView({behavior:'smooth',block:'center'})}},120)}
function bkEdit(id){const b=st.items.find(i=>i.id===id&&i.kind==='booking');if(!b)return;st.bkEditId=id;st.bkType=b.type;renderBook();
 const sv=(s,v)=>{const el=$(s);if(el)el.value=v??''};sv('#bkTitle',b.title);sv('#bkRef',b.ref);sv('#bkDate',b.date);sv('#bkTime',b.time);sv('#bkEnd',b.end);sv('#bkPlace',b.place);sv('#bkPrice',b.price);sv('#bkCur',b.cur||'GBP');sv('#bkNote',b.note);sv('#bkCode',b.code);sv('#bkCodeType',b.codeType);
 const d=$('#bkAdd');d.open=true;$('#bkSave').textContent='احفظي التعديل';d.scrollIntoView({behavior:'smooth',block:'start'});setTimeout(()=>$('#bkTitle').focus(),300)}

/* ===== wording: male users, and "the assistant" in the installed app ===== */
const GW={'افتحي':'افتح','اضغطي':'اضغط','أضيفي':'أضف','جربي':'جرب','سكّري':'سكّر','اختاري':'اختر','نامي':'نام','حطيه':'حطه','حدّثي':'حدّث','امسحي':'امسح','الصقي':'الصق','اكتبي':'اكتب','صوري':'صوّر','تنسين':'تنسى','تأكدي':'تأكد','انسخي':'انسخ','زرتيها':'زرتها','حطّي':'حط','حطي':'حط','تشوفين':'تشوف','وصلتي':'وصلت','نزليها':'نزلها','قيّمي':'قيّم','علّمي':'علّم','شوفي':'شوف','شغلي':'شغل','سوي':'سوّ','رجعتي':'رجعت','دوري':'دوّر','تطلعين':'تطلع','تصحين':'تصحى','انضمي':'انضم','البسي':'البس','افتحيها':'افتحها','احفظي':'احفظ','احذفي':'احذف','رجعيها':'رجعها','وجهي':'وجّه','قولي':'قل','شوفيها':'شوفها','روحي':'روح','خذي':'خذ','حطيها':'حطها','حطيتيها':'حطيتها','ثبتيه':'ثبته','ثبتي':'ثبت','تقدرين':'تقدر','تشيلين':'تشيل','تروحينها':'تروحها','تحفظينها':'تحفظها','تحتاجين':'تحتاج','تبين':'تبي','تاخذينها':'تاخذها','تاخذين':'تاخذ','اسألي':'اسأل','احفظيها':'احفظها','احجزي':'احجز','أرسلي':'أرسل','أخّري':'أخّر','وقّفي':'وقّف','رتبي':'رتب','الصقيه':'الصقه','ارفعي':'ارفع','احفظيه':'احفظه','أضيفيها':'أضفها','نسقي':'نسق','نزلي':'نزّل','كمّلي':'كمّل','كملي':'كمل','قفّلي':'قفّل','قطعتي':'قطعت','قربي':'قرّب','فضّي':'فضّ','عدّليه':'عدّله','عدّلي':'عدّل','طلّعي':'طلّع','طبّقي':'طبّق','صوريها':'صورها','صرفتي':'صرفت','شيلي':'شيل','شيليها':'شيلها','شاركيه':'شاركه','شاركي':'شارك','سويتي':'سويت','سمحتي':'سمحت','رحتيها':'رحتها','رحتي':'رحت','رجّعيها':'رجّعها','رجّعي':'رجّع','رتبتيه':'رتبته','خلصتي':'خلصت','حوّلي':'حوّل','حطّيه':'حطّه','حطيتي':'حطيت','جهزي':'جهز','ثبّتي':'ثبّت','توصلين':'توصل','تنتقلين':'تنتقل','تنامين':'تنام','تلحقين':'تلحق','تفتحين':'تفتح','تعدلين':'تعدل','تصورينها':'تصورها','ترسلينها':'ترسلها','تختارين':'تختار','تحطين':'تحط','تتعبين':'تتعب','بتلبسينها':'بتلبسها','بتطلعين':'بتطلع','بتصحين':'بتصحى','انطلقي':'انطلق','انضميتي':'انضميت','اطلعي':'اطلع','اطلبي':'اطلب','اشتريتيه':'اشتريته','اسمحي':'اسمح','اسحبي':'اسحب','استمتعي':'استمتع','استلمي':'استلم','استخدميه':'استخدمه','ارجعي':'ارجع','احتجتي':'احتجت','أوقفيها':'أوقفها','تسافرين':'تسافر','تتأكدين':'تتأكد','بالمسافرة':'بالمسافر','المسافرة':'المسافر','بطلة':'بطل','أنتي':'أنت','مستعدة':'مستعد','كبريها':'كبرها','اسحبيها':'اسحبها','اختاريها':'اختارها','ادخلي':'ادخل','غيّري':'غيّر','حطيته':'حطيته','تبينه':'تبيه','تقدرين':'تقدر'};
const GRX=new RegExp('(^|[^\\u0600-\\u06FF])([وف]?)('+Object.keys(GW).sort((a,b)=>b.length-a.length).join('|')+')(?![\\u0600-\\u06FF])','g');
const ARX=/(^|[^؀-ۿ])([وفل]?)كلود(?![؀-ۿ])/g;
const reword=s=>{let o=s;if(isMale())o=o.replace(GRX,(m,a,p,w)=>a+p+GW[w]);if(IS_PWA)o=o.replace(ARX,(m,a,p)=>a+(p==='ل'?'للمساعد':p+'المساعد'));return o};
const RAW=n=>{const e=n.nodeType===1?n:n.parentElement;return !e||e.closest('script,style,textarea,input,[data-raw],.msg')};
function rewordNode(root){if(!isMale()&&!IS_PWA)return;
 if(root.nodeType===3){if(!RAW(root)){const v=reword(root.nodeValue);if(v!==root.nodeValue)root.nodeValue=v}return}
 if(root.nodeType!==1||RAW(root))return;
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;const ls=[];while((n=w.nextNode()))ls.push(n);
 for(const x of ls){if(RAW(x))continue;const v=reword(x.nodeValue);if(v!==x.nodeValue)x.nodeValue=v}
 root.querySelectorAll?.('[placeholder],[aria-label],[title]').forEach(el=>{if(el.closest('[data-raw]'))return;for(const a of['placeholder','aria-label','title']){const v=el.getAttribute(a);if(v){const r=reword(v);if(r!==v)el.setAttribute(a,r)}}})}
let rwObs=null;
function startReword(){rewordNode(document.body);if(rwObs||!window.MutationObserver)return;
 rwObs=new MutationObserver(ms=>{if(!isMale()&&!IS_PWA)return;for(const m of ms){if(m.type==='characterData')rewordNode(m.target);else m.addedNodes.forEach(rewordNode)}});
 rwObs.observe(document.body,{childList:true,subtree:true,characterData:true})}

/* ===== the bottom bar: "more" sheet ===== */
function markMore(){const v=location.hash.slice(1),on=['prep','money','closet','book'].includes(v);const m=document.querySelector('.tabs a[data-v=more]');if(m)m.classList.toggle('on',on)}
addEventListener('hashchange',markMore);setTimeout(markMore,0);
function openMore(){$('#more').hidden=false;SND.pop();buzz(8)}

/* ===== welcome screen and "my account" ===== */
const SKSW={dusk:['#102b3f','#91b7c7','#e8d9c4','#d98d69'],now:['#1a1255','#7b5cff','#ff7aa8','#4fd8ff'],sadu:['#2a1c16','#9e2a2b','#d08a3b','#f3e3c7'],palm:['#17261f','#1f5c46','#c8a15a','#fdfaf0'],sky:['#122230','#0f5c7a','#d9772b','#eef3f6']};
const skinBtns=cur=>`<div class="skins">${Object.entries(SKINS).map(([k,v])=>`<button type="button" class="${k===cur?'sel':''}" data-act="pickSkin" data-k="${k}" aria-pressed="${k===cur}"><i>${SKSW[k].map(c=>`<b style="background:${c}"></b>`).join('')}</i><span>${esc(v.n)}</span><small>${esc(v.d)}</small></button>`).join('')}</div>`;
const LOGO_BIG=`<svg viewBox="0 0 300 160" role="img" aria-label="سفراتي"><path d="M28 118C78 58 168 26 262 40" fill="none" stroke="#e8d9c4" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="1 0"/><g transform="translate(262 40) rotate(-8)"><path d="M-12 -2h14q6 2 0 4h-14zM-3 -2l-6 -9h4l8 9zM-3 2l-6 9h4l8-9zM-12 -2l-3 -5h3l3 5z" fill="#f4efe7"/></g><text x="150" y="112" text-anchor="middle" font-family="Alexandria,Manrope,sans-serif" font-weight="700" font-size="66" fill="#f4efe7">سفراتي</text><text x="150" y="146" text-anchor="middle" font-family="Manrope,sans-serif" font-weight="500" font-size="14" letter-spacing="7" fill="#e8d9c4">Safarati</text></svg>`;
const WL={g:'f',skin:'dusk'};
function showWelcome(){const w=$('#welcome');WL.g=ME?.g||'f';WL.skin=skinOf();
 w.innerHTML=`<div class="wbox"><div class="wlogo">${LOGO_BIG}<p>لكل سفرة حكاية</p></div>
<div class="wcard"><h2>وش اسمك؟</h2><input id="wName" maxlength="30" placeholder="اكتبي اسمك" autocomplete="given-name" value="${esc(ME?.name||'')}" data-raw></div>
<div class="wcard"><h2>نكلمك كـ</h2><div class="seg" id="wG"><button type="button" data-act="wG" data-k="f" class="${WL.g==='f'?'sel':''}">أنثى</button><button type="button" data-act="wG" data-k="m" class="${WL.g==='m'?'sel':''}">ذكر</button></div></div>
<div class="wcard"><h2>اختاري شكل التطبيق</h2><div id="wSk">${skinBtns(WL.skin)}</div><p class="muted" style="margin:8px 0 0">تقدرين تغيرينه بأي وقت من المزيد.</p></div>
${IS_PWA?'<p class="muted" style="text-align:center;margin:0">قروب العايلة تلقينه بعدين تحت «المزيد».</p>':''}
<button class="go" type="button" data-act="wGo">يلا نبدأ</button></div>`;
 w.hidden=false;document.body.style.overflow='hidden'}
function welcomeGo(){const n=($('#wName').value||'').trim().slice(0,30);if(!n){$('#wName').focus();$('#wName').placeholder='الاسم عشان أرحب فيك';return}
 saveMe({name:n,g:WL.g,skin:WL.skin,id:ME?.id||Math.random().toString(36).slice(2,10)});$('#welcome').hidden=true;document.body.style.overflow='';
 startReword();render();SND.chime?.();toast(['يا هلا '+n+'!'])}
function meCard(){const k=skinOf();
 return `<div class="card" id="meCard"><h3>حسابي</h3>
<div class="row"><input id="meName" maxlength="30" value="${esc(ME?.name||'')}" placeholder="اسمك" style="flex:1" data-raw><button class="small" data-act="meSave">احفظي</button></div>
<div class="seg"><button type="button" class="${ME?.g!=='m'?'sel':''}" data-act="meG" data-k="f">أنثى</button><button type="button" class="${ME?.g==='m'?'sel':''}" data-act="meG" data-k="m">ذكر</button></div>
<h3 style="margin-top:12px">الشكل</h3>${skinBtns(k)}
${trip()?`<label class="muted" style="display:block;margin-top:10px">صورة السفرة فوق (اختياري، بدال صورة المدينة)<input type="file" accept="image/*" data-act="tripPhoto"></label>${trip()?.photo?'<button class="small ghost" data-act="tripPhotoOff" style="margin-top:6px">رجعي صورة المدينة</button>':''}`:''}
</div>`}
function aiCard(){if(!IS_PWA)return'';const has=!!GEM.key();
 return `<div class="card" data-raw><h3>المساعد الذكي (مجاني)</h3>
<p class="muted">${has?'شغال بمفتاحك من Google AI Studio.':'يرتب يومك ويقترح أماكن ويقرا إيميلات الحجز. يحتاج مفتاح مجاني من Google AI Studio تحطينه هنا مرة وحدة.'}</p>
<ol class="steps7"><li>ادخلي aistudio.google.com بحساب قوقل</li><li>اضغطي Get API key ثم Create API key</li><li>انسخيه والصقيه هنا</li></ol>
<div class="row"><input id="gemKey" type="password" dir="ltr" autocomplete="off" placeholder="${has?'المفتاح محفوظ':'AIza...'}" style="flex:1"><button class="small" data-act="gemSave">احفظي</button>${has?'<button class="small ghost" data-act="gemOff">شيليه</button>':''}</div>
<p class="muted" id="gemOut">المفتاح يبقى على جوالك بس وما يدخل بالنسخة الاحتياطية. النسخة المجانية ما تبحث بالنت، فالأسعار والأوقات تأكدي منها بنفسك، وقوقل ممكن تستخدم المحادثات لتحسين خدماتها، فلا تكتبين فيها شي خاص.</p></div>`}

/* ===== the free assistant in the installed app (Google Gemini, her own free key) ===== */
const GEM={models:['gemini-flash-latest','gemini-3.8-flash','gemini-3.6-flash','gemini-3.5-flash-lite'],
 key:()=>{try{return localStorage.getItem('tp-gem')||''}catch(e){return''}},
 async call(body,signal){const key=this.key();if(!key)throw{code:'sampling_disabled'};let last=null;
  for(const m of this.models){let r;try{r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`,{method:'POST',signal,headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify(body)})}
   catch(e){if(e?.name==='AbortError')throw{code:'cancelled'};last={code:'net'};continue}
   if(r.ok)return r.json();
   if(r.status===400||r.status===401||r.status===403){const j=await r.json().catch(()=>({}));const msg=String(j?.error?.message||'');if(/api key|API_KEY|permission/i.test(msg))throw{code:'bad_key',text:'المفتاح ما اشتغل. تأكدي إنك نسختيه كامل من Google AI Studio.'};last={code:'refused'};continue}
   last={code:r.status===429?'rate_limited':'net'}}
  throw last||{code:'net'}},
 toContents(turns){return turns.map(t=>({role:t.role==='assistant'?'model':'user',parts:[{text:String(t.content||'')}]}))},
 txt:r=>(r?.candidates?.[0]?.content?.parts||[]).map(p=>p.text||'').join('').trim()};
async function gemSample(turns,opts={}){const contents=GEM.toContents(turns),tools=opts.tools||[];
 const body=()=>({contents,...(tools.length?{tools:[{functionDeclarations:tools.map(t=>({name:t.name,description:t.description,parameters:t.inputSchema}))}]}:{})});
 for(let i=0;i<6;i++){const r=await GEM.call(body(),opts.signal),c=r?.candidates?.[0]?.content;const calls=(c?.parts||[]).filter(p=>p.functionCall);
  if(!calls.length){const text=GEM.txt(r)||'ما طلع رد، جربي مرة ثانية.';opts.onText?.({text});return{text,sources:[]}}
  contents.push(c);const outs=[];
  for(const p of calls){const tl=tools.find(t=>t.name===p.functionCall.name);let res;try{res=tl?await tl.execute(p.functionCall.args||{}):'أداة غير معروفة'}catch(e){res='خطأ: '+(e?.message||e)}
   outs.push({functionResponse:{name:p.functionCall.name,response:{result:typeof res==='string'?res:JSON.stringify(res)}}})}
  contents.push({role:'user',parts:outs})}
 return{text:'خلصت التعديلات.',sources:[]}}
gemSample.json=async(prompt,opts={})=>{const r=await GEM.call({contents:[{role:'user',parts:[{text:prompt}]}],generationConfig:{responseMimeType:'application/json'}},opts.signal);
 const t=GEM.txt(r).replace(/^```(json)?|```$/g,'').trim();try{return JSON.parse(t)}catch(e){throw{code:'invalid_json'}}};
gemSample.limits=async()=>({webSearch:false});
function gemInit(){if(!IS_PWA)return;if(GEM.key()){sample=gemSample;ws=false;$('#askBtn').hidden=false}else{if(sample===gemSample)sample=null;$('#askBtn').hidden=true}}

/* ===== free exchange rate in the installed app ===== */
async function freeRate(t,btn){const c=curOf(t);btn.disabled=true;$('#rateInfo').textContent='أجيب سعر الصرف…';
 try{const j=await(await fetch('https://open.er-api.com/v6/latest/'+c.code)).json(),v=num(j?.rates?.SAR);if(!(v>0&&v<100000))throw 0;
  await run(S.patch('trips',t.id,{rate:Math.round(v*10000)/10000,rateAt:Date.now()}))}catch(e){$('#rateInfo').textContent='ما قدرت أجيب السعر الحين، تأكدي من النت أو اكتبيه بنفسك.'}
 btn.disabled=false}

/* ===== family group: everyone signs in, one short group code ===== */
const FB_BAKED=null; // the family's free Firebase project, filled in once it exists
const FAM_RULES=`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /spaces/{space}/{document=**} {
      allow read, write: if request.auth != null && space.size() >= 8;
    }
  }
}`;
if(!SYNC.cfg&&FB_BAKED&&SYNC.space)SYNC.cfg=FB_BAKED;
SYNC.connect=async function(){if(!this.cfg)return null;
 await lib('fbApp');await lib('fbAuth');await lib('fbStore');
 const fb=window.firebase,app=fb.apps.length?fb.app():fb.initializeApp(this.cfg),au=fb.auth(app);
 let u=await new Promise(ok=>{const off=au.onAuthStateChanged(x=>{off();ok(x)})});
 if(!u)u=(await au.signInAnonymously()).user;this.auth=au;this.user=u;
 const fs=fb.firestore(app);try{await fs.enablePersistence({synchronizeTabs:true})}catch(e){}
 this.prefix='spaces/'+this.space+'/';this.on=true;this.fs=fs;
 try{await fs.doc(this.prefix+'members/'+u.uid).set({name:ME?.name||'',google:!u.isAnonymous,at:Date.now()},{merge:true})}catch(e){}
 return fs};
const CODE_ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const newCode=()=>{const a=new Uint32Array(8);crypto.getRandomValues(a);return[...a].map(n=>CODE_ABC[n%CODE_ABC.length]).join('')};
const showCode=c=>String(c||'').replace(/^(.{4})(.{4})$/,'$1-$2');
const normCode=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const FAM={members:[]};
async function famMembers(){if(!SYNC.on||!SYNC.fs)return[];try{const q=await SYNC.fs.collection(SYNC.prefix+'members').get();return q.docs.map(d=>d.data())}catch(e){return[]}}
async function openFam(){$('#more').hidden=true;$('#setSheet').hidden=true;renderFam();$('#famSheet').hidden=false;SND.pop();if(SYNC.on){FAM.members=await famMembers();renderFam()}}
function renderFam(){const b=$('#famBody');if(!b)return;
 if(!IS_PWA){b.innerHTML=`<div class="card"><p>قروب العايلة يشتغل بالتطبيق المثبت على الجوال. افتحيه من الرابط اللي ثبتيه منه، وتلقين القروب تحت «المزيد».</p></div>`;return}
 const cfg=SYNC.cfg||FB_BAKED;
 if(SYNC.cfg&&SYNC.space){const u=SYNC.user,g=u&&!u.isAnonymous;
  b.innerHTML=`<div class="card"><h3>رمز قروبكم</h3><div class="gcode" data-raw>${esc(showCode(SYNC.space))}</div>
<p class="muted">${SYNC.on?'متصل، وكل تعديل يوصل للكل بنفس اللحظة.':'محفوظ بس ما اتصل الحين: '+esc(SYNC.err||'تأكدي من النت.')}</p>
<div class="row"><button class="small" data-act="copyCode">انسخي الرمز</button><button class="small ghost" data-act="copyJoin">انسخي رابط الدعوة</button>${navigator.share?'<button class="small ghost" data-act="shareJoin">شاركيه</button>':''}</div>
<p class="muted" style="margin-top:8px">أرسلي الرابط لأهلك. يفتحونه بسفاري، يضيفونه للشاشة الرئيسية، ويكتبون أسماءهم وينضمون. الدولاب يبقى خاص لكل واحد، والباقي مشترك.</p></div>
<div class="card"><h3>اللي بالقروب</h3><div class="who" data-raw>${FAM.members.length?FAM.members.map(m=>`<span>${esc(m.name||'بدون اسم')}${m.google?' · قوقل':''}</span>`).join(''):'<span>أنتي</span>'}</div></div>
<div class="card"><h3>حساب قوقل</h3><p class="muted">${g?'داخلة بقوقل'+(u.email?' ('+esc(u.email)+')':'')+'.':'داخلة بدون حساب. اربطيه بقوقل عشان ترجعين لنفس القروب لو غيرتي الجوال.'}</p>${g?'':'<button class="small" data-act="famGoogle">ادخلي بقوقل</button>'}<p class="muted" id="famOut"></p></div>
<details class="add"><summary>اطلعي من القروب</summary><p class="muted">بيانات القروب تبقى عندهم، وجوالك يرجع يحفظ لحاله.</p><button class="small ghost" data-act="syncOff">اطلعي</button></details>`;return}
 b.innerHTML=`<div class="card"><h3>كيف يشتغل</h3><p>كل واحد يفتح التطبيق على جواله، يكتب اسمه، وينضم للقروب برمز قصير. بعدها السفرات والخطة والحجوزات والمصاريف تتحدث عند الكل لايف. الدولاب يبقى خاص لكل واحد.</p></div>
${cfg?`<div class="card"><h3>عندي رمز قروب</h3><div class="row"><input id="famCode" dir="ltr" maxlength="9" placeholder="ABCD-2345" style="flex:1;text-transform:uppercase"><button class="small" data-act="famJoin">انضمي</button></div><label class="tgl"><input type="checkbox" id="famPush"><span>ارفعي سفراتي اللي على جوالي للقروب</span></label></div>
<div class="card"><h3>قروب جديد</h3><p class="muted">يطلع لك رمز ترسلينه لأهلك.</p><button data-act="famNew">سوي قروب</button></div>`
:`<div class="card"><h3>عندك رابط دعوة؟</h3><p class="muted">افتحيه من سفاري على جوالك وينضم القروب لحاله. الرابط يجيك من اللي سوى القروب.</p></div>
<div class="card"><h3>تجهيز القروب أول مرة (مجاني)</h3><p class="muted">يحتاج مشروع Firebase مجاني على خطة Spark، بدون بطاقة. سويه مرة وحدة من جهاز كمبيوتر أو الجوال:</p>
<ol class="steps7"><li>ادخلي console.firebase.google.com بحساب قوقل، واضغطي Create a project، وسميه safarati. خلي Google Analytics مطفي.</li>
<li>من Build اختاري Authentication ثم Get started، وفعّلي Google و Anonymous.</li>
<li>بنفس الصفحة: Settings ثم Authorized domains ثم Add domain، واكتبي ghadahwaleed.github.io</li>
<li>من Build اختاري Firestore Database ثم Create database، واختاري أقرب مكان، وابدئي بـ production mode.</li>
<li>افتحي تبويب Rules، وامسحي اللي فيه، والصقي القواعد اللي تحت، واضغطي Publish.</li>
<li>ارجعي لـ Project settings، تحت Your apps اضغطي أيقونة الويب، سجلي التطبيق، وانسخي كود firebaseConfig كامل والصقيه هنا.</li></ol>
<pre class="rules" data-raw>${esc(FAM_RULES)}</pre><button class="small ghost" data-act="copyRules">انسخي القواعد</button>
<textarea id="fbCfg" dir="ltr" placeholder="const firebaseConfig = { apiKey: ..., projectId: ..., appId: ... }" style="margin-top:10px"></textarea>
<button style="margin-top:8px" data-act="famNew">سوي القروب وارفعي بياناتي</button><p class="muted" id="famOut"></p></div>`}`}
async function famGoogle(){const o=$('#famOut');try{const fb=window.firebase,p=new fb.auth.GoogleAuthProvider(),au=SYNC.auth;if(!au)throw 0;
  const u=au.currentUser;if(u&&u.isAnonymous){try{await u.linkWithPopup(p)}catch(e){if(e?.credential)await au.signInWithCredential(e.credential);else throw e}}else await au.signInWithPopup(p);
  SYNC.user=au.currentUser;try{await SYNC.fs.doc(SYNC.prefix+'members/'+SYNC.user.uid).set({name:ME?.name||'',google:true,at:Date.now()},{merge:true})}catch(e){}
  FAM.members=await famMembers();renderFam();toast(['ربطت حسابك بقوقل'])}
 catch(e){if(o)o.textContent='قوقل ما فتح هنا. جربي من سفاري نفسه، أو كملي بدون قوقل، القروب يشتغل عادي.'}}
function famStart(cfg,code,push){SYNC.save(cfg,code);if(push)LS.set('tp-sync-push',1);history.replaceState(null,'',location.pathname+'#home');location.reload()}

/* ===== links that should open the apps, not websites ===== */
function tryApp(app,web){let gone=false;const vis=()=>{if(document.visibilityState==='hidden')gone=true};document.addEventListener('visibilitychange',vis);
 try{location.href=app}catch(e){}setTimeout(()=>{document.removeEventListener('visibilitychange',vis);if(!gone&&document.visibilityState==='visible')window.open(web,'_blank','noopener')},1400)}
const IS_AND=/Android/i.test(navigator.userAgent);
function appLink(href){let u;try{u=new URL(href)}catch(e){return null}
 if(/(^|\.)google\.[a-z.]+$/.test(u.hostname)&&u.pathname.startsWith('/maps')){const q=u.searchParams.get('query')||u.searchParams.get('q')||'';if(!q)return null;
  if(IS_IOS)return{app:'comgooglemaps://?q='+enc(q),web:href};if(IS_AND)return{app:'intent://maps.google.com/maps?q='+enc(q)+'#Intent;scheme=https;package=com.google.android.apps.maps;S.browser_fallback_url='+enc(href)+';end',web:href};return null}
 if(/(^|\.)tiktok\.com$/.test(u.hostname)){const m=u.pathname.match(/\/video\/(\d{8,25})/),q=u.searchParams.get('q');
  if(IS_AND)return{app:'intent://'+u.host+u.pathname+u.search+'#Intent;scheme=https;package=com.zhiliaoapp.musically;S.browser_fallback_url='+enc(href)+';end',web:href};
  if(IS_IOS&&m)return{app:'snssdk1233://aweme/detail/'+m[1],web:href};if(IS_IOS&&q)return{app:'snssdk1233://search?keyword='+enc(q),web:href};return null}
 return null}

/* ===== my list: places by meal and kind, ready for Google Maps ===== */
const SECS=[['bf','فطور'],['lunch','غدا'],['dinner','عشا'],['event','فعاليات'],['culture','مكتبات ومعارض ومتاحف'],['heritage','أماكن تراثية'],['worth','أماكن تستاهل الزيارة']];
const secName=k=>(SECS.find(s=>s[0]===k)||[,''])[1];
const secOf=p=>SECS.some(s=>s[0]===p.sec)?p.sec:({'قهوة':'bf','مطعم':'lunch','فعالية':'event','مكان':'worth','تسوق':'worth'})[p.type]||'worth';
const secType=k=>({bf:'قهوة',lunch:'مطعم',dinner:'مطعم',event:'فعالية'})[k]||'مكان';
function renderMyList(){const box=$('#mlBody');if(!box)return;const t=trip();
 $('#mlSec').innerHTML=SECS.map(([k,n])=>`<option value="${k}">${esc(n)}</option>`).join('');
 if(!t){box.innerHTML='<p class="muted">افتحي سفرة أول.</p>';return}
 const ls=of('place',p=>p.type!=='سكن');
 box.innerHTML=SECS.map(([k,n])=>{const it=ls.filter(p=>secOf(p)===k);
  return `<div class="sec7"><h3>${esc(n)} <small>${it.length||''}</small></h3>${it.length?it.map(p=>`<div class="mrow"><b dir="auto">${esc(p.name)}</b><select data-act="mlSecSet" data-id="${esc(p.id)}" aria-label="غيري القسم" style="width:auto;flex:0 0 auto">${SECS.map(([a,b])=>`<option value="${a}"${a===k?' selected':''}>${esc(b)}</option>`).join('')}</select><a class="btn small ghost" href="${esc(maps(p.name+(p.city?', '+p.city:'')))}" target="_blank" rel="noopener">الخريطة</a></div>`).join(''):'<p class="muted" style="margin:0">فاضي</p>'}</div>`}).join('')}
function mlCsv(){const t=trip();if(!t)return;const ls=of('place',p=>p.type!=='سكن');const q=v=>'"'+String(v||'').replace(/"/g,'""')+'"';
 const csv='﻿'+['Name,Category,City,Note',...ls.map(p=>[p.name,secName(secOf(p)),p.city||cityOn(t,t.start).en,p.note||''].map(q).join(','))].join('\n');
 try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download=(t.name||'safarati')+' list.csv';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}catch(e){}
 $('#mlOut').innerHTML=`<p>نزلت ملف القائمة. عشان تصير قائمة بقوقل ماب:</p><ol class="steps7"><li>افتحي google.com/mymaps من المتصفح، واضغطي «إنشاء خريطة جديدة».</li><li>اضغطي «استيراد» واختاري الملف، واختاري عمود Name للمكان، وCategory للتقسيم.</li><li>بعدها تلقينها بتطبيق قوقل ماب تحت «المحفوظات» ثم «الخرائط»، وتقدرين تشاركينها مع أهلك.</li></ol><p class="muted">قوقل ما يسمح لأي تطبيق يسوي قائمة داخل حسابك بنفسه، فهذي أقرب طريقة.</p>`}

/* ===== closet: cut-out pieces on a board you arrange with your fingers ===== */
const mine=x=>!SYNC.on||!x.by||x.by===ME?.id;
async function cutout(file){const u=URL.createObjectURL(file);try{const im=new Image();await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=u});
 const k=Math.min(1,560/Math.max(im.width,im.height)),W=Math.max(2,Math.round(im.width*k)),H=Math.max(2,Math.round(im.height*k)),c=document.createElement('canvas');c.width=W;c.height=H;
 const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,W,H);const D=x.getImageData(0,0,W,H),p=D.data;
 // background colour = median of the frame's edge
 const edge=[];for(let i=0;i<W;i++){edge.push(i,(H-1)*W+i)}for(let j=1;j<H-1;j++){edge.push(j*W,j*W+W-1)}
 const med=ch=>{const a=edge.map(i=>p[i*4+ch]).sort((a,b)=>a-b);return a[a.length>>1]};const bg=[med(0),med(1),med(2)];
 const dist=i=>Math.hypot(p[i*4]-bg[0],p[i*4+1]-bg[1],p[i*4+2]-bg[2]);
 const ed=edge.map(dist).sort((a,b)=>a-b),spread=ed[Math.floor(ed.length*.8)]||0;if(spread>90)return null; // busy background: keep the photo as it is
 const T=Math.min(70,Math.max(26,spread*1.6+18)),mask=new Uint8Array(W*H),q=new Int32Array(W*H);let h=0,t=0;
 for(const i of edge)if(!mask[i]&&dist(i)<T){mask[i]=1;q[t++]=i}
 while(h<t){const i=q[h++],cx=i%W,cy=(i/W)|0;for(const n of[cx>0?i-1:-1,cx<W-1?i+1:-1,cy>0?i-W:-1,cy<H-1?i+W:-1])if(n>=0&&!mask[n]&&dist(n)<T){mask[n]=1;q[t++]=n}}
 const frac=t/(W*H);if(frac<.06||frac>.96)return null;
 // soft edge: average the mask over a 5x5 window
 let x0=W,y0=H,x1=0,y1=0;
 for(let y=0;y<H;y++)for(let xx=0;xx<W;xx++){const i=y*W+xx;let s=0,n=0;for(let dy=-2;dy<=2;dy++){const yy=y+dy;if(yy<0||yy>=H)continue;for(let dx=-2;dx<=2;dx++){const xq=xx+dx;if(xq<0||xq>=W)continue;s+=mask[yy*W+xq];n++}}
  const a=Math.round(255*(1-s/n));p[i*4+3]=a;if(a>24){if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(y<y0)y0=y;if(y>y1)y1=y}}
 if(x1<=x0||y1<=y0)return null;x.putImageData(D,0,0);
 const pad=4;x0=Math.max(0,x0-pad);y0=Math.max(0,y0-pad);x1=Math.min(W-1,x1+pad);y1=Math.min(H-1,y1+pad);
 const o=document.createElement('canvas');o.width=x1-x0+1;o.height=y1-y0+1;o.getContext('2d').drawImage(c,x0,y0,o.width,o.height,0,0,o.width,o.height);
 const url=o.toDataURL('image/png');const blob=await new Promise(ok=>o.toBlob(ok,'image/png'));return{url,blob}}
 catch(e){return null}finally{URL.revokeObjectURL(u)}}
// smarter cut-out: a free open model (RMBG-1.4 via transformers.js) that runs inside the phone; the photo never leaves it
let rmbgP=null;
function rmbg(){return rmbgP??=(async()=>{const T=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2');
 T.env.allowLocalModels=false;return T.pipeline('background-removal','briaai/RMBG-1.4',{dtype:'q8'})})().catch(e=>{rmbgP=null;throw e})}
const withTO=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error('timeout')),ms))]);
async function aiCutout(file){if(!navigator.onLine&&!rmbgP)return null;const u=URL.createObjectURL(file);
 try{const im=new Image();await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=u});const k=Math.min(1,1024/Math.max(im.width,im.height));
  const c0=document.createElement('canvas');c0.width=Math.round(im.width*k);c0.height=Math.round(im.height*k);c0.getContext('2d').drawImage(im,0,0,c0.width,c0.height);
  const seg=await withTO(rmbg(),120000),out=await withTO(seg(c0.toDataURL('image/jpeg',.92)),60000),cv=out.toCanvas();
  const x=cv.getContext('2d'),D=x.getImageData(0,0,cv.width,cv.height).data;let x0=cv.width,y0=cv.height,x1=0,y1=0,n=0;
  for(let y=0;y<cv.height;y++)for(let xx=0;xx<cv.width;xx++){if(D[(y*cv.width+xx)*4+3]>40){n++;if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(y<y0)y0=y;if(y>y1)y1=y}}
  if(n<cv.width*cv.height*.03)return null;
  const o=document.createElement('canvas'),W=x1-x0+1,H=y1-y0+1,s=Math.min(1,600/Math.max(W,H));o.width=Math.round(W*s);o.height=Math.round(H*s);o.getContext('2d').drawImage(cv,x0,y0,W,H,0,0,o.width,o.height);
  return{url:o.toDataURL('image/png'),blob:await new Promise(ok=>o.toBlob(ok,'image/png'))}}
 catch(e){return null}finally{URL.revokeObjectURL(u)}}
async function cutUpload(file,say){let c=null;if(!window.__noAiCut){say?.(rmbgP?'أقص الخلفية…':'أجهز أداة القص (أول مرة تاخذ دقيقة)…');c=await aiCutout(file)}if(!c)c=await cutout(file);if(!c)return'';if(IS_PWA||!assets)return c.url;
 try{return(await assets.upload(new File([c.blob],'cut.png',{type:'image/png'}))).id}catch(e){return''}}
const PCPOS={outer:[.3,.36,.44],top:[.56,.32,.42],bottom:[.48,.66,.4],shoes:[.76,.88,.24],acc:[.82,.42,.24]};
function boardOf(d){const o=outfitOf(d);if(Array.isArray(o?.board))return o.board;
 return Object.entries(o?.slots||{}).map(([k,id],i)=>{const q=PCPOS[k]||[.5,.5,.36];return{id,x:q[0],y:q[1],s:q[2],r:0,z:i+1}})}
const pcSrc=c=>imgSrc(c.cut||c.photo);
const pcHTML=(p,c,sel)=>`<div class="pc${sel?' sel':''}" data-pid="${esc(p.id)}" style="width:${(p.s*100).toFixed(1)}%;left:${(p.x*100).toFixed(2)}%;top:${(p.y*100).toFixed(2)}%;transform:translate(-50%,-50%) rotate(${Math.round(p.r)}deg);z-index:${p.z|0}">${pcSrc(c)?`<img src="${esc(pcSrc(c))}" alt="${esc(c.name||catName(c.cat))}" draggable="false">`:`<svg viewBox="0 0 24 24" style="width:100%;fill:none;stroke:var(--mut);stroke-width:1.2">${SLI[c.cat]||SLI.acc}</svg>`}</div>`;
function closetBoard(d,cl,byId){const list=boardOf(d).filter(p=>byId[p.id]).map(p=>({...p}));st.cb={d,list,byId};if(!list.some(p=>p.id===st.cbSel))st.cbSel=null;
 const sel=st.cbSel&&byId[st.cbSel],worn=sel?of('outfit',mine).filter(o=>(o.board||[]).some(p=>p.id===st.cbSel)||Object.values(o.slots||{}).includes(st.cbSel)).length:0;
 return `<div class="cboard" id="cboard">${list.map(p=>pcHTML(p,byId[p.id],p.id===st.cbSel)).join('')||'<p class="empty">اضغطي على أي قطعة من الدولاب تحت وتنحط هنا.<br>بعدها اسحبيها بإصبع، وكبريها ولفيها بإصبعين.</p>'}</div>
<div class="cbtools">${sel?`<button class="ghost" data-act="cb" data-k="big" aria-label="كبري">＋</button><button class="ghost" data-act="cb" data-k="small" aria-label="صغري">－</button><button class="ghost" data-act="cb" data-k="rot" aria-label="لفي">↻</button><button class="ghost" data-act="cb" data-k="front">قدّام</button><button class="ghost" data-act="cb" data-k="del">شيليها</button><span class="worn">بتلبسينها ${worn} ${worn===1?'يوم':'أيام'}</span>`:list.length?'<span class="worn">اضغطي على قطعة تعدلينها</span>':''}${list.length?'<button data-act="lookSave" style="margin-inline-start:auto">احفظي اللوك</button>':''}</div>${looksHTML(byId)}`}
function looksHTML(byId){const ls=of('look',mine).sort((a,b)=>(b.at||0)-(a.at||0));if(!ls.length)return'';
 return `<h3 style="margin-top:14px">لوكاتي</h3><div class="looks">${ls.map(l=>`<div><button data-act="lookUse" data-id="${esc(l.id)}" aria-label="لبسي ${esc(l.name)} هاليوم"><div class="cboard" style="height:auto;aspect-ratio:3/4;margin:0;pointer-events:none">${(l.board||[]).filter(p=>byId[p.id]).map(p=>pcHTML(p,byId[p.id],false)).join('')}</div><span>${esc(l.name)}</span></button><button class="x" data-act="del" data-id="${esc(l.id)}">حذف</button></div>`).join('')}</div>`}
async function saveBoard(){const cb=st.cb;if(!cb||!trip())return;const slots={};for(const p of cb.list){const c=cb.byId[p.id];if(c)slots[c.cat||'acc']=p.id}
 const o=outfitOf(cb.d);await run(S.put(IC(),o?.id||ofId(cb.d),{kind:'outfit',day:cb.d,slots,board:cb.list.map(({id,x,y,s,r,z})=>({id,x:+x.toFixed(4),y:+y.toFixed(4),s:+s.toFixed(4),r:Math.round(r),z})),by:ME?.id||'',at:Date.now()}))}
function boardAdd(id){const c=st.items.find(i=>i.id===id);if(!c||!trip())return;if(!st.cb)renderCloset();const cb=st.cb;
 if(!cb.list.some(p=>p.id===id)){const q=PCPOS[c.cat]||[.5,.5,.36],z=Math.max(0,...cb.list.map(p=>p.z|0))+1,n=cb.list.filter(p=>(cb.byId[p.id]?.cat)===c.cat).length;
  cb.list.push({id,x:Math.min(.9,q[0]+n*.06),y:Math.min(.9,q[1]+n*.05),s:q[2],r:0,z})}
 st.cbSel=id;saveBoard();document.getElementById('board')?.scrollIntoView({behavior:'smooth',block:'center'})}
function cbAct(k){const cb=st.cb,p=cb?.list.find(x=>x.id===st.cbSel);if(!p)return;
 if(k==='big')p.s=Math.min(.95,p.s*1.12);if(k==='small')p.s=Math.max(.08,p.s/1.12);if(k==='rot')p.r=(p.r+15)%360;if(k==='front')p.z=Math.max(...cb.list.map(x=>x.z|0))+1;
 if(k==='del'){cb.list=cb.list.filter(x=>x!==p);st.cbSel=null}saveBoard()}
function bindBoard(){const B=$('#cboard');if(!B||B.dataset.bound)return;B.dataset.bound=1;const pts=new Map();let g=null;
 const place=(el,p)=>{el.style.left=(p.x*100)+'%';el.style.top=(p.y*100)+'%';el.style.width=(p.s*100)+'%';el.style.transform=`translate(-50%,-50%) rotate(${p.r}deg)`;el.style.zIndex=p.z};
 B.addEventListener('pointerdown',e=>{const el=e.target.closest('.pc');if(!el){if(st.cbSel){st.cbSel=null;renderCloset()}return}
  const p=st.cb?.list.find(x=>x.id===el.dataset.pid);if(!p)return;e.preventDefault();el.setPointerCapture?.(e.pointerId);
  if(st.cbSel!==p.id){st.cbSel=p.id;B.querySelectorAll('.pc.sel').forEach(x=>x.classList.remove('sel'));el.classList.add('sel')}
  pts.set(e.pointerId,{x:e.clientX,y:e.clientY});const r=B.getBoundingClientRect(),ls=[...pts.values()];
  g={el,p,r,x0:p.x,y0:p.y,s0:p.s,r0:p.r,c0:ls,moved:false};
  if(ls.length>=2){g.d0=Math.hypot(ls[0].x-ls[1].x,ls[0].y-ls[1].y)||1;g.a0=Math.atan2(ls[1].y-ls[0].y,ls[1].x-ls[0].x);g.m0={x:(ls[0].x+ls[1].x)/2,y:(ls[0].y+ls[1].y)/2}}});
 B.addEventListener('pointermove',e=>{if(!g||!pts.has(e.pointerId))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});const ls=[...pts.values()],p=g.p;g.moved=true;
  if(ls.length>=2&&g.d0){const d=Math.hypot(ls[0].x-ls[1].x,ls[0].y-ls[1].y),a=Math.atan2(ls[1].y-ls[0].y,ls[1].x-ls[0].x),m={x:(ls[0].x+ls[1].x)/2,y:(ls[0].y+ls[1].y)/2};
   p.s=Math.min(.95,Math.max(.08,g.s0*d/g.d0));p.r=g.r0+(a-g.a0)*180/Math.PI;p.x=Math.min(1,Math.max(0,g.x0+(m.x-g.m0.x)/g.r.width));p.y=Math.min(1,Math.max(0,g.y0+(m.y-g.m0.y)/g.r.height))}
  else{const s=g.c0[0];p.x=Math.min(1,Math.max(0,g.x0+(e.clientX-s.x)/g.r.width));p.y=Math.min(1,Math.max(0,g.y0+(e.clientY-s.y)/g.r.height))}
  place(g.el,p)});
 const up=e=>{if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);if(pts.size&&g){const ls=[...pts.values()];g.x0=g.p.x;g.y0=g.p.y;g.s0=g.p.s;g.r0=g.p.r;g.c0=ls;g.d0=0;return}
  const moved=g?.moved;g=null;if(moved)saveBoard();else renderCloset()};
 B.addEventListener('pointerup',up);B.addEventListener('pointercancel',up)}
async function lookSave(){const cb=st.cb;if(!cb?.list.length)return;const n=of('look',mine).length+1;
 await run(S.add(IC(),{kind:'look',name:'لوك '+n,board:cb.list.map(({id,x,y,s,r,z})=>({id,x,y,s,r,z})),by:ME?.id||''}));toast(['انحفظ اللوك'])}
function lookUse(id){const l=st.items.find(i=>i.id===id&&i.kind==='look');if(!l||!st.cb)return;st.cb.list=(l.board||[]).filter(p=>st.cb.byId[p.id]).map(p=>({...p}));saveBoard();toast(['لبستي '+l.name+' لهاليوم'])}

/* ===== events for this round ===== */
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href]');
 if(a&&!a.closest('[data-act]')&&(IS_IOS||IS_AND)&&IS_PWA){const l=appLink(a.href);if(l){e.preventDefault();tryApp(l.app,l.web);return}}
 const b=e.target.closest('[data-act]');if(!b)return;const k=b.dataset.act;
 const stop=()=>{e.preventDefault();e.stopImmediatePropagation()};
 if(k==='more'){stop();return openMore()}
 if(k==='closeMore'){stop();$('#more').hidden=true;return}
 if(k==='goTo'&&b.closest('#more')){$('#more').hidden=true;return}
 if(k==='openSetM'){stop();$('#more').hidden=true;return openSet()}
 if(k==='openFam'){stop();return openFam()}
 if(k==='closeFam'){stop();$('#famSheet').hidden=true;return}
 if(k==='wG'){stop();WL.g=b.dataset.k;b.parentElement.querySelectorAll('button').forEach(x=>x.classList.toggle('sel',x===b));return}
 if(k==='pickSkin'){stop();const s=b.dataset.k;if(!SKINS[s])return;if(b.closest('#welcome')){WL.skin=s;saveMe({skin:s})}else{saveMe({skin:s});render()}
  b.parentElement.querySelectorAll('button').forEach(x=>{x.classList.toggle('sel',x===b);x.setAttribute('aria-pressed',x===b)});SND.flip?.();return}
 if(k==='wGo'){stop();return welcomeGo()}
 if(k==='meSave'){stop();const n=($('#meName').value||'').trim().slice(0,30);if(n){saveMe({name:n});render();toast(['تم، يا هلا '+n])}return}
 if(k==='meG'){stop();saveMe({g:b.dataset.k});location.reload();return}
 if(k==='tripPhotoOff'){stop();const t=trip();if(t)run(S.patch('trips',t.id,{photo:''}));return}
 if(k==='gemSave'){stop();const v=($('#gemKey').value||'').trim();if(!/^[\w-]{20,80}$/.test(v)){$('#gemOut').textContent='المفتاح شكله ناقص، انسخيه كامل.';return}
  try{localStorage.setItem('tp-gem',v)}catch(err){}gemInit();$('#gemKey').value='';$('#gemOut').textContent='أجربه…';
  gemSample.json('رد بـ JSON فقط: {"ok":true}').then(()=>{$('#gemOut').textContent='اشتغل! المساعد جاهز، تلقينه بالزر تحت.';renderSet()}).catch(err=>{$('#gemOut').textContent=err?.text||aiMsg(err)});return}
 if(k==='gemOff'){stop();try{localStorage.removeItem('tp-gem')}catch(err){}gemInit();renderSet();return}
 if(k==='copyCode'){stop();return copyText(showCode(SYNC.space),b)}
 if(k==='copyRules'){stop();return copyText(FAM_RULES,b)}
 if(k==='famGoogle'){stop();return famGoogle()}
 if(k==='famNew'){stop();let cfg=SYNC.cfg||FB_BAKED;const ta=$('#fbCfg');if(ta){cfg=parseCfg(ta.value);if(!cfg){$('#famOut').textContent='ما عرفت الإعدادات. انسخي كود firebaseConfig كامل من صفحة المشروع.';return}}
  if(!cfg)return;return famStart(cfg,newCode(),true)}
 if(k==='famJoin'){stop();const c=normCode($('#famCode').value),cfg=SYNC.cfg||FB_BAKED;if(c.length!==8){$('#famCode').focus();return}if(!cfg)return;return famStart(cfg,c,$('#famPush')?.checked)}
 if(k==='bkEdit'){stop();return bkEdit(b.dataset.id)}
 if(k==='mlCsv'){stop();return mlCsv()}
 if(k==='cb'){stop();return cbAct(b.dataset.k)}
 if(k==='lookSave'){stop();return lookSave()}
 if(k==='lookUse'){stop();return lookUse(b.dataset.id)}
},true);
document.addEventListener('change',e=>{const el=e.target,k=el.dataset?.act;
 if(k==='mlSecSet'){const p=st.items.find(i=>i.id===el.dataset.id);if(p)run(S.patch(IC(),p.id,{sec:el.value}))}
 if(k==='tripPhoto'){const f=el.files?.[0],t=trip();if(!f||!t)return;(async()=>{try{const r=await(assets||localAssets).upload(await shrink(f));await run(S.patch('trips',t.id,{photo:r.id}));toast(['تغيرت صورة السفرة'])}catch(err){note('ما قدرت أحفظ الصورة.')}})()}});
document.addEventListener('submit',async e=>{const f=e.target;if(f.id!=='f-ml')return;e.preventDefault();e.stopImmediatePropagation();
 const t=trip(),n=($('#mlName').value||'').trim().slice(0,120),k=$('#mlSec').value;if(!t||!n)return;
 await run(S.add(IC(),{kind:'place',name:n,type:secType(k),sec:k,city:cityOn(t,st.day||t.start).en,note:'',visited:false}));$('#mlName').value='';SND.pop?.()},true);
for(const s of['#more','#famSheet'])$(s).addEventListener('click',e=>{if(e.target===e.currentTarget)e.currentTarget.hidden=true});
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;for(const s of['#more','#famSheet'])if(!$(s).hidden){$(s).hidden=true;return}});
window.__tp={S,IC,st};
