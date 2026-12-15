/* ---------- V8: loader, ambient layers, motion and sound per theme ---------- */
const V8={ver:'8.0'};
/* theme colour for the iPhone status bar, per theme and light or dark */
const V8BAR={samar:['#fbf5ea','#050816'],sadu:['#f8efdf','#120808'],waha:['#f4f8ef','#04120f'],ula:['#fbf2e6','#110a14']};
function v8Bar(){const r=document.documentElement,k=r.dataset.skin||'samar',d=r.dataset.eff==='dark';
 document.querySelector('meta[name=theme-color]')?.setAttribute('content',(V8BAR[k]||V8BAR.samar)[d?1:0])}
/* the ambient layers live once in the page; CSS shows the ones that fit the theme */
function v8Ambient(){if($('#v8stars'))return;const b=document.body,mk=(id,html,cls)=>{const e=document.createElement('div');e.id=id;if(cls)e.className=cls;e.setAttribute('aria-hidden','true');e.innerHTML=html||'';b.prepend(e);return e};
 let s='';for(let i=0;i<46;i++){const x=(i*37.7)%100,y=(i*61.3)%62,d=(3+(i%5)*.9).toFixed(1),dl=((i*.37)%4).toFixed(2),z=i%7===0?3:2;s+=`<i style="left:${x}%;top:${y}%;width:${z}px;height:${z}px;--d:${d}s;--dl:-${dl}s"></i>`}
 mk('v8stars',s);
 let g='';for(let i=0;i<18;i++){const y=(i*53.1)%100,d=(10+(i%6)*2.4).toFixed(1),dl=((i*1.7)%14).toFixed(1);g+=`<i style="top:${y}%;--d:${d}s;--dl:-${dl}s"></i>`}
 mk('v8sand',g);mk('v8palm','','a');
 const p=document.createElement('div');p.className='v8palmb';p.setAttribute('aria-hidden','true');b.prepend(p);
 mk('v8weave','');
 const n=document.createElement('div');n.id='v8net';n.setAttribute('role','status');b.appendChild(n)}

/* sound: each theme has its own voice for moving between pages */
const V8SND={
 samar(){SND.tone(1318,.5,'sine',.045);SND.tone(1976,.7,'sine',.03,null,.07);SND.noise(.25,3000,6000,.02,4)},
 sadu(){SND.tone(110,.22,'sine',.16,70);SND.noise(.08,300,180,.08,1.4);SND.tone(165,.18,'triangle',.05,null,.13)},
 waha(){SND.tone(980,.12,'sine',.06,1500);SND.tone(620,.22,'sine',.05,1200,.09)},
 ula(){[1046,1318,1568].forEach((f,i)=>SND.tone(f,.9,'sine',.028,null,i*.09));SND.noise(.6,700,1400,.035,.7)}};
const v8Voice=()=>V8SND[document.documentElement.dataset.skin]||V8SND.samar;
SND.whoosh=function(){if(!this.on)return;v8Voice()()};
SND.chime=function(){if(!this.on)return;v8Voice()()};

/* cards come in one after another, and a light follows the finger */
function v8Stagger(){const v=document.querySelector('.view.on');if(!v)return;let i=0;v.querySelectorAll('.card,.panel,button.tile').forEach(e=>{e.style.setProperty('--i',Math.min(i++,10))})}
let v8Raf=0;
addEventListener('pointermove',e=>{if(!MOT.on||e.pointerType==='touch'&&e.pressure===0)return;const c=e.target.closest?.('.card,.panel,button.tile');if(!c)return;
 cancelAnimationFrame(v8Raf);v8Raf=requestAnimationFrame(()=>{const r=c.getBoundingClientRect();c.style.setProperty('--mx',((e.clientX-r.left)/r.width*100).toFixed(1)+'%');c.style.setProperty('--my',((e.clientY-r.top)/r.height*100).toFixed(1)+'%')})},{passive:true});
addEventListener('pointerdown',e=>{const c=e.target.closest?.('button.tile,.card.tap');if(!c||!MOT.on)return;c.classList.add('v8-tilt');c.style.transform='scale(.975)';
 const up=()=>{c.style.transform='';removeEventListener('pointerup',up);removeEventListener('pointercancel',up)};addEventListener('pointerup',up);addEventListener('pointercancel',up)},{passive:true});

/* page changes: use the browser's own view transition where it has one */
const _v8route=route;
route=function(){const go=()=>{_v8route();v8Stagger()};
 if(document.startViewTransition&&MOT.on&&!matchMedia('(prefers-reduced-motion: reduce)').matches){try{document.startViewTransition(go);return}catch(e){}}go()};
removeEventListener('hashchange',_v8route);addEventListener('hashchange',route);

/* offline and back online */
function v8Net(){const n=$('#v8net');if(!n)return;if(navigator.onLine){if(n.classList.contains('on')){n.textContent='رجع النت، وبياناتك تتزامن';setTimeout(()=>n.classList.remove('on'),2200)}}
 else{n.textContent='بدون نت، تقدرين تكملين وكل شي ينحفظ';n.classList.add('on')}}
addEventListener('online',v8Net);addEventListener('offline',v8Net);

/* loader: shown at once, leaves as soon as the first page is drawn */
function v8Loader(){if($('#v8load'))return;const l=document.createElement('div');l.id='v8load';l.setAttribute('aria-hidden','true');
 l.innerHTML=`<div class="in"><svg viewBox="0 0 120 120"><path class="orn" d="M60 8l13 23 26-6-6 26 23 13-23 13 6 26-26-6-13 23-13-23-26 6 6-26L4 60l23-13-6-26 26 6z"/><circle cx="60" cy="60" r="20" fill="none" stroke="var(--acc2)" stroke-width="1" opacity=".5"/><g class="pl"><path d="M60 14l4 7h-8z"/></g></svg><b>سفراتي</b><small>نجهز رحلتك…</small></div>`;
 document.body.appendChild(l)}
function v8Ready(){const l=$('#v8load');if(!l)return;setTimeout(()=>{l.classList.add('off');setTimeout(()=>l.remove(),700)},MOT.on?650:0)}

/* keep the theme picker cards marked with their key, for their own artwork */
function v8Skins(){document.querySelectorAll('.skins button').forEach(b=>{const k=b.dataset.k||b.getAttribute('data-skin')||Object.keys(SKINS).find(x=>b.textContent.includes(SKINS[x].n));if(k)b.dataset.k=k})}
new MutationObserver(()=>{v8Skins();v8Bar()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-skin','data-eff']});

v8Loader();v8Ambient();v8Bar();v8Net();
setTimeout(()=>{v8Skins();v8Stagger()},0);
const _v8at=applyTheme;applyTheme=function(){_v8at();v8Bar()};

/* ===== "اسألي سفراتي": the assistant, one door from everywhere ===== */
// Inside Claude it runs on her Claude account (free, searches the web, gives sources).
// In the app on her phone it runs with her own free Google key, or sends her to the Claude version.
function aiState(){const on=!!sample,off=$('#aiOff');
 document.querySelectorAll('.aiTile').forEach(b=>b.hidden=!IS_PWA&&!on);
 if(!off)return;off.hidden=on;$('#aiChips').hidden=!on;$('#f-chat').hidden=!on;$('#chat').hidden=!on;
 $('#aiSub').textContent=on?(ws?'يبحث بالنت ويعطيك مصادره، ويقترح بس وما يحجز شي':'يقترح بس وما يحجز شي، وما يبحث بالنت فتأكدي من الأسعار والأوقات'):'شغليه مجاناً بخطوة وحدة';
 if(!on)off.innerHTML=`<div class="card aiOffCard"><h3>يشتغل مجاناً داخل <span data-raw>Claude</span></h3>
<p class="muted">في نسخة سفراتي على <span data-raw>Claude</span> يشتغل بحسابك وما يكلفك شي، ويبحث بالنت ويعطيك مصادره.</p>
<button type="button" data-act="aiClaude">افتحي سفراتي في <span data-raw>Claude</span></button>
<p class="muted aiNote">سفراتك هنا محفوظة على جوالك. إذا تبينها هناك: سوي نسخة احتياطية من الإعدادات، ورجّعيها هناك.</p></div>
<div class="card"><h3>أو شغليه هنا</h3><p class="muted">بمفتاح مجاني من Google AI Studio تحطينه مرة وحدة. يرتب يومك ويقترح أماكن، بس ما يبحث بالنت.</p>
<button type="button" class="ghost" data-act="aiKey">فعّليه هنا</button></div>`}
function openAsk(){$('#more').hidden=true;$('#quick').hidden=true;aiState();$('#sheet').hidden=false;SND.pop?.();if(sample)setTimeout(()=>$('#chatQ')?.focus(),50)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const k=b.dataset.act;
 if(k==='openAsk'){e.preventDefault();return openAsk()}
 if(k==='aiChip'){e.preventDefault();if(!sample||chatCtl)return;ask(b.dataset.q||b.textContent);return}
 if(k==='aiClaude'){e.preventDefault();window.open(ARTIFACT_URL,'_blank','noopener');return}
 if(k==='aiKey'){e.preventDefault();$('#sheet').hidden=true;openSet();setTimeout(()=>{const i=$('#gemKey');if(i){i.scrollIntoView({block:'center',behavior:'smooth'});i.focus()}},350);return}});
// the Claude version learns whether the assistant is on a moment after start
setTimeout(aiState,0);setTimeout(aiState,1500);
/* polish: card cascade on first load only; theme switches change at once */
(function(){const r=document.documentElement;r.classList.add('v8first');setTimeout(()=>r.classList.remove('v8first'),2200);
 let busy=0;new MutationObserver(()=>{if(busy)return;busy=1;r.classList.add('v8swap');void getComputedStyle(r).opacity;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{r.classList.remove('v8swap');busy=0}))}).observe(r,{attributes:true,attributeFilter:['data-skin','data-eff','data-theme']})})();
