/* ---------- round 5: look, motion, tickets, dress-up, backup, standalone app ---------- */
const CODET={qr:'QR',pdf417:'PDF417',aztec:'Aztec',code128:'Code 128',datamatrix:'Data Matrix',ean13:'EAN-13',code39:'Code 39'};
const BCID={qr:'qrcode',pdf417:'pdf417',aztec:'azteccode',code128:'code128',datamatrix:'datamatrix',ean13:'ean13',code39:'code39'};
const NOAI=()=>IS_PWA?'كلود يشتغل داخل نسخة كلود من التطبيق، افتحيها من الإعدادات.':'كلود مو متاح بهذي الشاشة.';
const fileSrc=v=>/^data:application\/pdf;base64,[A-Za-z0-9+/=]+$/.test(String(v||''))?String(v):imgSrc(v);
const cityAr=code=>{const n=AIR[String(code||'').toUpperCase()];return n&&CITY[n]?CITY[n][2]:''};

/* more sounds */
Object.assign(SND,{
 beep(){this.tone(1180,.09,'square',.05);this.tone(1760,.14,'sine',.06,null,.09)},
 flip(){this.noise(.12,2400,900,.07,1.4);this.tone(520,.05,'triangle',.04)},
 chime(){[660,880,1320].forEach((f,i)=>this.tone(f,.35,'sine',.05,null,i*.08))},
 sparkle(){[1500,2000,2600,3200].forEach((f,i)=>this.tone(f,.12,'sine',.03,null,i*.05))}});
const buzz=n=>{try{navigator.vibrate?.(n)}catch(e){}};

/* theme: auto / light / dark, and calm mode */
const TH={k:LS.get('tp-theme','auto')},MOT={on:LS.get('tp-mot',true)};
const MQ=window.matchMedia?matchMedia('(prefers-color-scheme: dark)'):{matches:true,addEventListener(){}};
const THI={auto:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 000 16z" fill="currentColor"/></svg>',
 light:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
 dark:'<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/></svg>'};
const THN={auto:'الشكل تلقائي مع الجوال',light:'الشكل الفاتح',dark:'الشكل الداكن'};
function applyTheme(){const r=document.documentElement,k=TH.k;if(k==='auto')delete r.dataset.theme;else r.dataset.theme=k;
 const eff=k==='auto'?(MQ.matches?'dark':'light'):k;r.dataset.eff=eff;r.classList.toggle('calm',!MOT.on);
 document.querySelector('meta[name=theme-color]')?.setAttribute('content',eff==='dark'?'#0c0a1d':'#f3f0ff');
 const b=$('#themeBtn');if(b){b.innerHTML=THI[k];b.setAttribute('aria-label',THN[k]+'، اضغطي تغيرينه')}}
MQ.addEventListener?.('change',applyTheme);
function setTheme(k){TH.k=k;LS.set('tp-theme',k);applyTheme();SND.flip();if(!$('#setSheet').hidden)renderSet()}

/* motion between pages */
function contrail(fwd){const c=$('#contrail');if(!c||!MOT.on)return;c.classList.remove('go','rev');void c.offsetWidth;c.classList.add('go');if(!fwd)c.classList.add('rev')}
function countUp(){if(!MOT.on)return;document.querySelectorAll('#dash .big').forEach(el=>{const n=parseInt(el.textContent,10);if(!(n>0)||n>999||el.dataset.cu)return;el.dataset.cu=1;const t0=performance.now();
 const f=t=>{const p=Math.min(1,(t-t0)/700);el.textContent=Math.round(n*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)})}
addEventListener('hashchange',()=>{if(location.hash==='#home'||!location.hash)setTimeout(countUp,40)});

/* living sky on the dashboard: time of day, weather and trip stage */
const SKY='<div class="sky" aria-hidden="true"><i class="orb"></i><i class="stars"></i><i class="clouds"></i><i class="wxl"></i></div>';
function skyFor(h,t,ph,now,d){const tz=['before','flight'].includes(ph)?HOME_TZ:destTz(t),hr=tzMin(now,tz)/60;
 const sky=hr<5||hr>=20.5?'night':hr<8?'dawn':hr<17?'day':'dusk';let wx='';
 if(!['before','flight','after'].includes(ph)){const w=wxFor(t,d);if(w)wx=iconOf(w)}
 h.dataset.sky=sky;h.dataset.wx=wx;h.dataset.ph=ph;
 const p=sky==='night'?((hr+24-20.5)%24)/8.5:(hr-5)/15.5;h.style.setProperty('--orb',Math.max(0,Math.min(1,p)).toFixed(3))}

/* ---------- dress-up closet ---------- */
st.dz=st.dz||'top';let swiped=0;
const CHEV=d=>`<svg viewBox="0 0 24 24"><path d="${d>0?'M15 5l-7 7 7 7':'M9 5l7 7-7 7'}"/></svg>`;
function dressUp(d,o,byId,cl){const k=st.dz||'top',ls=cl.filter(c=>c.cat===k),cur=o[k],spin=Date.now()<(st.spinUntil||0);
 const L=SLOTS.map(([s,n])=>{const c=byId[o[s]];return `<button class="lyr l-${s}${st.popSlot===s?' pop':''}${k===s?' on':''}" data-act="dz" data-k="${s}" aria-label="${esc(n)}${c?'، فيه '+esc(c.name||catName(c.cat)):''}">${c?(imgSrc(c.photo)?`<img src="${esc(imgSrc(c.photo))}" alt="">`:`<span class="ghostc"><svg viewBox="0 0 24 24">${SLI[s]}</svg><small>${esc(c.name||n)}</small></span>`):`<span class="hole"><svg viewBox="0 0 24 24">${SLI[s]}</svg><small>${esc(n.split(' ')[0])}</small></span>`}</button>`}).join('');
 const worn=SLOTS.filter(([s])=>byId[o[s]]).length;
 return `<div class="stage${spin?' spin':''}" id="stage"><span class="stage-day">${esc(fWd(d))} ${pd(d).getDate()}</span><span class="stage-n">${worn}/5</span>${L}</div>
<div class="dztabs" role="group" aria-label="اختاري القطعة">${SLOTS.map(([s,n])=>`<button class="dzt${k===s?' sel':''}" data-act="dz" data-k="${s}" aria-pressed="${k===s}"><svg viewBox="0 0 24 24">${SLI[s]}</svg><small>${esc(n.split(' ')[0])}</small></button>`).join('')}</div>
<div class="dzcar"><button class="cyc" type="button" data-act="cyc" data-d="-1" aria-label="القطعة اللي قبل">${CHEV(-1)}</button><div class="dzstrip" id="dzstrip">${ls.length?ls.map(c=>`<button class="dzi${c.id===cur?' on':''}" data-act="wear" data-k="${k}" data-id="${esc(c.id)}" aria-pressed="${c.id===cur}" aria-label="${esc(c.name||catName(c.cat))}">${clothImg(c)}</button>`).join(''):`<p class="muted">ما فيه ${esc(catName(k))} بالدولاب. صوريها تحت وتطلع هنا.</p>`}</div><button class="cyc" type="button" data-act="cyc" data-d="1" aria-label="القطعة اللي بعد">${CHEV(1)}</button></div>
<div class="bactions"><button class="small" data-act="shuffle" type="button">نسقي لي عشوائي</button><button class="small ghost" data-act="copyPrev" type="button">نفس لبس أمس</button>${cur?`<button class="small ghost" data-act="unwear" data-k="${k}" type="button">شيلي ${esc(catName(k).split(' ')[0])}</button>`:''}<button class="small ghost" data-act="clearOutfit" type="button">فضّي اليوم</button></div>`}
function cycle(dir){const t=trip(),d=st.ocDay;if(!t||!d)return;const k=st.dz||'top',ls=of('cloth',c=>c.cat===k).sort((a,b)=>(a.at||0)-(b.at||0));
 if(!ls.length){toast(['ما فيه '+catName(k)+' بالدولاب']);return}
 const cur=outfitOf(d)?.slots?.[k],i=ls.findIndex(c=>c.id===cur),n=i<0?(dir>0?0:ls.length-1):(i+dir+ls.length)%ls.length;st.popSlot=k;SND.flip();buzz(8);return setSlot(k,ls[n].id)}

/* ---------- barcode / QR ---------- */
const BDT={qr_code:'qr',pdf417:'pdf417',aztec:'aztec',code_128:'code128',data_matrix:'datamatrix',ean_13:'ean13',code_39:'code39'};
const ZT={QR_CODE:'qr',PDF_417:'pdf417',AZTEC:'aztec',CODE_128:'code128',DATA_MATRIX:'datamatrix',EAN_13:'ean13',CODE_39:'code39'};
const SC={stream:null,tm:0,busy:false,target:'',rd:{}};
function parseBCBP(s){s=String(s||'');if(!/^M[1-4]/.test(s)||s.length<58)return null;
 const g=(a,b)=>s.slice(a,b).trim(),jd=+g(44,47),from=g(30,33),to=g(33,36);if(!/^[A-Z]{3}$/.test(from)||!/^[A-Z]{3}$/.test(to))return null;
 let date='';if(jd>0&&jd<367){const base=pd(trip()?.start||today()).getFullYear();let best='';for(const y of[base-1,base,base+1]){const x=ymd(new Date(y,0,jd));if(!best||Math.abs(diff(x,trip()?.start||today()))<Math.abs(diff(best,trip()?.start||today())))best=x}date=best}
 const nm=g(2,22).split('/'),seat=g(48,52).replace(/^0+/,'');
 return{name:[nm[1],nm[0]].filter(Boolean).join(' '),pnr:g(23,30),from,to,carrier:g(36,39),flight:g(39,44).replace(/^0+/,''),date,cls:g(47,48),seat,seq:g(52,57).replace(/^0+/,'')}}
function zreader(Z,hard){const k=hard?'h':'f';if(SC.rd[k])return SC.rd[k];const r=new Z.MultiFormatReader(),m=new Map();if(hard)m.set(Z.DecodeHintType.TRY_HARDER,true);
 const F=Z.BarcodeFormat;m.set(Z.DecodeHintType.POSSIBLE_FORMATS,[F.QR_CODE,F.PDF_417,F.AZTEC,F.CODE_128,F.DATA_MATRIX,F.EAN_13,F.CODE_39]);r.setHints(m);return SC.rd[k]=r}
async function decodeFrom(src,w,h,hard){
 if('BarcodeDetector' in window){try{SC.bd??=new BarcodeDetector({formats:Object.keys(BDT)});const r=await SC.bd.detect(src);if(r?.[0]?.rawValue)return{text:r[0].rawValue,type:BDT[r[0].format]||''}}catch(e){}}
 const Z=await lib('zxing');if(!w||!h)return null;const k=Math.min(1,(hard?1800:1100)/Math.max(w,h)),cw=Math.round(w*k),ch=Math.round(h*k);
 const c=document.createElement('canvas');c.width=cw;c.height=ch;const x=c.getContext('2d',{willReadFrequently:true});if(!x)return null;x.drawImage(src,0,0,cw,ch);
 const lum=(img)=>{const d=img.data,n=d.length/4,o=new Uint8ClampedArray(n);for(let i=0,j=0;i<n;i++,j+=4)o[i]=(d[j]*306+d[j+1]*601+d[j+2]*117)>>10;return o};
 const tryIt=(cv,W,H)=>{try{const res=zreader(Z,hard).decode(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.RGBLuminanceSource(lum(cv.getContext('2d').getImageData(0,0,W,H)),W,H))));return{text:res.getText(),type:ZT[Z.BarcodeFormat[res.getBarcodeFormat()]]||''}}catch(e){return null}};
 let r=tryIt(c,cw,ch);if(r||!hard)return r;
 const c2=document.createElement('canvas');c2.width=ch;c2.height=cw;const x2=c2.getContext('2d',{willReadFrequently:true});x2.translate(ch,0);x2.rotate(Math.PI/2);x2.drawImage(c,0,0);return tryIt(c2,ch,cw)}
const scanMsg=t=>{$('#scanMsg').textContent=t};
function openScan(target){SC.target=target||'';$('#scanRes').innerHTML='';$('#scanManual').value='';scanMsg('وجهي الكاميرا على الباركود، أو اختاري صورة أو سكرين شوت للتذكرة.');$('#scan').hidden=false;lib('zxing').catch(()=>{});SND.pop();
 if(navigator.mediaDevices?.getUserMedia)startCam()}
async function startCam(){if(SC.stream)return;try{SC.stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:{ideal:1920},height:{ideal:1080}},audio:false});
  const v=$('#scanVid');v.srcObject=SC.stream;await v.play();$('#scan').classList.add('live');scanMsg('قربي الباركود لين يصير داخل الإطار.');loopScan()}
 catch(e){stopCam();scanMsg(IS_PWA?'الكاميرا ما فتحت. اسمحي للتطبيق يستخدم الكاميرا، أو اختاري صورة التذكرة.':'الكاميرا ما تفتح داخل صفحة كلود. اختاري صورة التذكرة أو سكرين شوت، والكاميرا تشتغل بالتطبيق المستقل.')}}
async function loopScan(){const v=$('#scanVid');if(!SC.stream||$('#scan').hidden)return;
 if(v.readyState>=2&&!SC.busy){SC.busy=true;let r=null;try{r=await decodeFrom(v,v.videoWidth,v.videoHeight,false)}catch(e){}SC.busy=false;if(r)return gotCode(r)}
 SC.tm=setTimeout(loopScan,300)}
function stopCam(){clearTimeout(SC.tm);SC.stream?.getTracks?.().forEach(t=>t.stop());SC.stream=null;$('#scan')?.classList.remove('live')}
function closeScan(){stopCam();$('#scan').hidden=true}
async function scanFile(f){if(!f)return;scanMsg('أدور على الباركود بالصورة…');const u=URL.createObjectURL(f);
 try{const im=new Image();await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=u});const r=await decodeFrom(im,im.naturalWidth,im.naturalHeight,true);
  if(r)return gotCode(r);scanMsg('ما لقيت باركود واضح. جربي سكرين شوت من تطبيق شركة الطيران، أو صورة أقرب وأوضح.')}
 catch(e){scanMsg('ما قدرت أقرا الصورة. جربي صورة ثانية.')}finally{URL.revokeObjectURL(u)}}
async function gotCode(r){r={text:String(r.text||'').slice(0,700),type:CODET[r.type]?r.type:(/^M[1-4]/.test(r.text||'')?'pdf417':'qr')};stopCam();SND.beep();buzz(30);
 $('#scan').classList.add('hit');setTimeout(()=>$('#scan').classList.remove('hit'),600);
 const id=SC.target;
 if(id&&id!=='form'){const b=st.items.find(i=>i.id===id);if(b){await run(S.patch(IC(),id,{code:r.text,codeType:r.type}));closeScan();toast(['انحفظ الباركود','جاهزة تذكرتك']);return showPass(id)}}
 closeScan();if(location.hash!=='#book')location.hash='#book';const d=$('#bkAdd');if(d)d.open=true;fillForm(r);
 setTimeout(()=>$('#bkTitle')?.focus(),250)}
function fillForm(r){$('#bkCode').value=r.text;$('#bkCodeType').value=r.type||'';const bp=parseBCBP(r.text);
 if(bp){st.bkType='flight';renderBook();const sv=(id,v)=>{const el=$(id);if(el&&!el.value&&v)el.value=v};
  sv('#bkTitle',`رحلة ${bp.from} إلى ${bp.to}${bp.flight?' · '+bp.carrier+bp.flight:''}`);sv('#bkRef',bp.pnr);sv('#bkDate',bp.date);sv('#bkPlace',`${cityAr(bp.from)||bp.from} إلى ${cityAr(bp.to)||bp.to}`);
  sv('#bkNote',[bp.name,bp.seat?'المقعد '+bp.seat:''].filter(Boolean).join('، '))}
 scanShow()}
function scanShow(){const c=$('#bkCode')?.value,o=$('#bkScanOut');if(o)o.innerHTML=c?`<span class="okmsg">انمسح الباركود (${esc(CODET[$('#bkCodeType').value]||'باركود')})، كملي الحجز واحفظيه.</span>`:''}
function codeChip(b){const bp=parseBCBP(b.code);return `<button class="codechip" type="button" data-act="pass" data-id="${esc(b.id)}"><svg viewBox="0 0 24 24"><path d="M3 5h2v14H3zM7 5h1v14H7zM10 5h2v14h-2zM14 5h1v14h-1zM17 5h1v14h-1zM20 5h1v14h-1z"/></svg><span>${bp?esc(bp.from+' ← '+bp.to)+' · ':''}${esc(CODET[b.codeType]||'باركود')} جاهز</span></button>`}
async function codeSVG(text,type){const B=await lib('bwip');const bcid=BCID[type]||(String(text).length>60?'pdf417':'qrcode'),o={bcid,text,scale:3,paddingwidth:8,paddingheight:8,backgroundcolor:'FFFFFF'};
 if(['code128','code39','ean13'].includes(bcid))o.height=16;try{return B.toSVG(o)}catch(e){return B.toSVG({...o,bcid:'qrcode'})}}
function renderPasses(){const ls=of('booking',b=>b.code).sort((a,b)=>String(a.date||'9').localeCompare(String(b.date||'9')));
 $('#passList').innerHTML=ls.length?ls.map(b=>{const T=BKT[b.type]||BKT.other,bp=parseBCBP(b.code);return `<button class="pmini" data-act="pass" data-id="${esc(b.id)}"><span class="bkic"><svg viewBox="0 0 24 24">${APPIC[T.ic]||APPIC.other}</svg></span><span><b>${esc(bp?bp.from+' ← '+bp.to:b.title)}</b><small>${esc([T.n,b.date?fShort(b.date):'',b.time?fT(b.time):''].filter(Boolean).join(' · '))}</small></span><i>افتحي</i></button>`}).join('')
  :'<p class="muted">ما فيه تذاكر بباركود للحين. امسحي باركود أي تذكرة أو حجز وتطلع هنا جاهزة للبوابة.</p>'}
async function showPass(id){const b=st.items.find(i=>i.id===id&&i.kind==='booking');if(!b?.code)return;$('#quick').hidden=true;
 const T=BKT[b.type]||BKT.other,t=trip(),bp=parseBCBP(b.code),P=$('#pass');
 const meta=bp?[['الرحلة',bp.carrier+' '+bp.flight],['التاريخ',bp.date?fShort(bp.date):'—'],['المقعد',bp.seat||'—'],['الحجز',bp.pnr]]:[['اليوم',b.date?fShort(b.date):'—'],['الوقت',b.time?fT(b.time):'—'],['النوع',T.n],['الحجز',b.ref||'—']];
 P.innerHTML=`<div class="pwrap"><div class="pcard" id="pcard"><div class="ptop"><span class="pbrand"><svg viewBox="0 0 24 24">${APPIC[T.ic]||APPIC.other}</svg>${esc(bp?'بوردنق باس':T.n)}</span><span class="ptrip">${esc(t?.name||'')}</span></div>
${bp?`<div class="proute"><div><b>${esc(bp.from)}</b><small>${esc(cityAr(bp.from)||'')}</small></div><svg class="parc" viewBox="0 0 120 40" aria-hidden="true"><path d="M6 34Q60 -6 114 34" fill="none" stroke="currentColor" stroke-dasharray="3 4" opacity=".5"/><g class="pfly"><path d="M-6 -1h8q3 1 0 2h-8zM-1 -1l-3-5h2l4 5zM-1 1l-3 5h2l4-5z" fill="currentColor"/></g></svg><div><b>${esc(bp.to)}</b><small>${esc(cityAr(bp.to)||'')}</small></div></div><p class="pname">${esc(bp.name)}</p>`:`<h2 class="ptitle">${esc(b.title)}</h2>${b.place?`<p class="pname">${esc(b.place)}</p>`:''}`}
<div class="pmeta">${meta.map(([k,v])=>`<div><small>${esc(k)}</small><b dir="auto">${esc(v)}</b></div>`).join('')}</div>
<div class="pcut"></div><div class="pcode" id="pcode"><span class="spin1"></span></div><p class="phint">ارفعي إضاءة الشاشة قدام الماسح</p></div>
<div class="pacts"><button data-act="passImg" data-id="${esc(b.id)}">احفظيها صورة</button><button class="ghost" data-act="passClose">سكّري</button></div>
<p class="pnote">Apple Wallet يحتاج اشتراك مطور مدفوع، فهذي البطاقة بداله. إذا شركة الطيران عندها زر «Add to Apple Wallet» بتطبيقها، استخدميه بعد.</p><div id="pimg"></div></div>`;
 P.hidden=false;SND.chime();buzz(15);
 try{$('#pcode').innerHTML=await codeSVG(b.code,b.codeType)}catch(e){$('#pcode').innerHTML=`<p class="muted">ما قدرت أرسم الباركود الحين (يحتاج نت أول مرة). الرقم:</p><b dir="ltr" class="praw">${esc(b.code.slice(0,120))}</b>`}}
async function passImg(id){const b=st.items.find(i=>i.id===id);if(!b)return;const out=$('#pimg');out.innerHTML='<p class="muted">أجهز الصورة…</p>';
 try{const B=await lib('bwip'),bc=document.createElement('canvas'),bp=parseBCBP(b.code);B.toCanvas(bc,{bcid:BCID[b.codeType]||(b.code.length>60?'pdf417':'qrcode'),text:b.code,scale:5,paddingwidth:12,paddingheight:12,backgroundcolor:'FFFFFF'});
  const W=1080,H=1560,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#160f42');g.addColorStop(.55,'#5b3fd6');g.addColorStop(1,'#ff9fb8');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.fillStyle='#fff';x.textAlign='center';x.direction='rtl';x.font='700 70px "Readex Pro","IBM Plex Sans Arabic",sans-serif';
  x.fillText(bp?bp.from+'  ✈  '+bp.to:String(b.title).slice(0,28),W/2,200);x.font='500 42px "IBM Plex Sans Arabic",sans-serif';
  const sub=bp?[bp.name,[bp.carrier+bp.flight,bp.date?fShort(bp.date):'',bp.seat?'المقعد '+bp.seat:''].filter(Boolean).join('  ·  ')]:[[b.date?fDay(b.date):'',b.time?fT(b.time):''].filter(Boolean).join('  ·  '),b.ref?'رقم الحجز '+b.ref:''];
  sub.filter(Boolean).forEach((s,i)=>x.fillText(s,W/2,290+i*64));
  const px=80,py=470,pw=W-160,ph=H-py-140;x.fillStyle='#fff';x.beginPath();x.roundRect?x.roundRect(px,py,pw,ph,44):x.rect(px,py,pw,ph);x.fill();
  const k=Math.min((pw-80)/bc.width,(ph-80)/bc.height),bw=bc.width*k,bh=bc.height*k;x.imageSmoothingEnabled=false;x.drawImage(bc,(W-bw)/2,py+(ph-bh)/2,bw,bh);
  x.fillStyle='rgba(255,255,255,.85)';x.font='500 34px "IBM Plex Sans Arabic",sans-serif';x.fillText('سفراتي',W/2,H-60);
  const url=c.toDataURL('image/png');SC.png={name:'boarding-pass.png',blob:await new Promise(ok=>c.toBlob(ok,'image/png'))};out.innerHTML=`<img class="pimgimg" src="${url}" alt="صورة البوردنق باس"><p class="muted">اضغطي على الصورة مطولاً واختاري «حفظ في الصور»${DL?'، أو نزليها':''}.</p>${DL&&SC.png.blob?'<button class="small" data-act="passDl">نزلي الصورة</button>':''}`;SND.sparkle()}
 catch(e){out.innerHTML='<p class="muted">ما قدرت أسوي الصورة الحين، جربي بعد شوي.</p>'}}

/* ---------- quick sheet (plane button) ---------- */
function openQuick(){renderPasses();$('#qAsk').hidden=!sample;$('#quick').hidden=false;SND.whoosh();buzz(10)}

/* ---------- backup / restore ---------- */
const once=c=>new Promise(ok=>{let done=false,u=null;const tm=setTimeout(()=>{if(!done){done=true;u?.();ok([])}},9000);u=S.watch(c,r=>{if(done)return;done=true;clearTimeout(tm);setTimeout(()=>u?.(),0);ok(r.map(x=>({...x})))})});
const readText=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsText(b)});
const blobToDataURL=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(b)});
async function inlinePhoto(v,miss){if(!/^\/_blob\//.test(imgSrc(v)||''))return v;try{const r=await fetch(imgSrc(v));if(!r.ok)throw 0;const b=await r.blob();
 if(/^image\//.test(b.type))return await toDataURL(new File([b],'p',{type:b.type}),1100,.8);if(b.type==='application/pdf'&&b.size<2.5e6)return await blobToDataURL(b);miss.n++;return v}catch(e){miss.n++;return v}}
async function snapshotAll(withPhotos,prog){const trips=st.trips.map(x=>({...x})),visited=st.vis.map(x=>({...x})),items={},miss={n:0};
 for(const t of trips){prog?.('أجمع '+t.name+'…');items[t.id]=t.id===st.tripId?st.items.map(x=>({...x})):await once('trips/'+t.id+'/items')}
 if(withPhotos){let n=0;for(const ls of Object.values(items))for(const x of ls){if(x.photo){x.photo=await inlinePhoto(x.photo,miss);n++}if(Array.isArray(x.photos))x.photos=await Promise.all(x.photos.map(p=>inlinePhoto(p,miss)));if(x.file)x.file=await inlinePhoto(x.file,miss);if(n%5===0)prog?.('أجهز الصور… '+n)}}
 return{data:{app:'safarati',v:5,at:new Date().toISOString(),trips,visited,items},miss:miss.n}}
let DL=null;if(!IS_PWA&&window.claude?.use)claude.use('downloads').then(d=>{DL=d}).catch(()=>{});
async function saveFile(name,data,type){
 if(DL){try{await DL.save({filename:name,data});return 'ok'}catch(e){return e?.code==='declined'?'no':e?.code==='rate_limited'?'wait':e?.code==='host_unavailable'?'host':'fail'}}
 if(!IS_PWA&&window.claude?.use)return 'fail';
 const b=data instanceof Blob?data:new Blob([data],{type}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(u);a.remove()},5000);return 'ok'}
const SAVEMSG={no:'ما انحفظ الملف. اضغطي «نزليها» إذا تبينه.',wait:'فيه تحميل ثاني مفتوح، جربي بعد ثواني.',host:'تطبيق كلود بهذا الجوال ما يقدر يحفظ ملفات، افتحي الصفحة من المتصفح.',fail:'التحميل ما اشتغل هنا.'};
async function doExport(btn){const out=$('#expOut'),ph=$('#bkPh')?.checked!==false;btn.disabled=true;
 try{const{data,miss}=await snapshotAll(ph,t=>{out.textContent=t});const txt=JSON.stringify(data),name='safarati-backup-'+today()+'.json';
  const n=Object.values(data.items).reduce((a,l)=>a+l.length,0);LS.set('tp-lastbk',Date.now());
  const file=new File([txt],name,{type:'application/json'});
  out.innerHTML=`<p class="okmsg">جهزت النسخة: ${data.trips.length} سفرة و${n} عنصر${miss?`، و${miss} ملف ما قدرت أحطه داخلها`:''} (${(txt.length/1048576).toFixed(1)} ميقا).</p><div class="row"><button class="small" data-act="expSave">نزليها</button>${navigator.canShare?.({files:[file]})?'<button class="small ghost" data-act="expShare">احفظيها بالملفات</button>':''}</div>`;
  SC.exp={txt,name,file};SND.ding();const r=await saveFile(name,txt,'application/json');if(r!=='ok')out.insertAdjacentHTML('beforeend',`<p class="muted">${esc(SAVEMSG[r])}</p>`)}
 catch(e){out.textContent='ما قدرت أجهز النسخة، جربي مرة ثانية.'}btn.disabled=false}
const okId=s=>/^[\w-]{1,80}$/.test(String(s||''));
const strip=o=>{const x={...o};delete x.id;return x};
async function upPhoto(v){if(typeof v!=='string'||!/^data:/.test(v))return v;if(assets&&assets!==localAssets){try{const b=await(await fetch(v)).blob();const r=await assets.upload(new File([b],'photo.'+(b.type==='application/pdf'?'pdf':'jpg'),{type:b.type}));return r.id}catch(e){return v}}return v}
async function doImport(file){const out=$('#expOut');out.textContent='أقرا الملف…';
 try{const d=JSON.parse(await readText(file));if(d?.app!=='safarati'||!Array.isArray(d.trips))throw 0;let n=0;
  for(const t of d.trips)if(okId(t.id)){await S.put('trips',t.id,strip(t));n++}
  for(const v of d.visited||[])if(okId(v.id))await S.put('visited',v.id,strip(v));
  for(const[tid,ls]of Object.entries(d.items||{})){if(!okId(tid))continue;for(const x of ls||[]){if(!okId(x.id))continue;const y=strip(x);
   if(y.photo)y.photo=await upPhoto(y.photo);if(Array.isArray(y.photos))y.photos=await Promise.all(y.photos.map(upPhoto));if(y.file)y.file=await upPhoto(y.file);
   await S.put('trips/'+tid+'/items',x.id,y);n++;if(n%10===0)out.textContent='رجعت '+n+'…'}}
  out.innerHTML=`<p class="okmsg">رجعت النسخة كاملة (${n} عنصر). اللي كان موجود قبل باقي مثل ما هو.</p>`;SND.chime()}
 catch(e){out.textContent='هذا الملف مو نسخة سفراتي، أو فيه خلل.'}}

/* ---------- family sync (standalone app, free Firebase) ---------- */
function parseCfg(t){t=String(t||'');const o={};for(const k of['apiKey','authDomain','projectId','storageBucket','messagingSenderId','appId'])
 {const m=t.match(new RegExp(k+'["\']?\\s*:\\s*["\']([^"\']+)["\']'));if(m)o[k]=m[1]}return o.apiKey&&o.projectId&&o.appId?o:null}
async function pushLocal(){let data=await KV.get('tp-local');if(!data||!Object.keys(data).length)data=LS.get('tp-local',{});
 for(const[c,docs]of Object.entries(data||{})){if(c==='_at'||typeof docs!=='object')continue;for(const[id,v]of Object.entries(docs))if(okId(id))await S.put(c,id,v)}}
function openJoin(j){openSet();$('#setBody').insertAdjacentHTML('afterbegin',`<div class="card joinc"><h3>انضمي لسفرات العائلة</h3><p>هذا رابط دعوة لمساحة سفرات مشتركة (${esc(j.cfg.projectId)}). إذا انضميتي تشوفين نفس السفرات وتتحدث عند الكل.</p><div class="row"><button data-act="join">انضمي</button><button class="ghost" data-act="closeSet">لا</button></div></div>`);SC.join=j}

/* ---------- settings sheet ---------- */
function openSet(){renderSet();$('#setSheet').hidden=false;SND.pop()}
function renderSet(){const lb=LS.get('tp-lastbk',0),o=[];
 o.push(`<div class="card"><h3>الشكل والإحساس</h3><div class="row">${[['auto','تلقائي'],['light','فاتح'],['dark','داكن']].map(([k,n])=>`<button class="chip${TH.k===k?' sel':''}" data-act="theme" data-k="${k}" aria-pressed="${TH.k===k}">${n}</button>`).join('')}</div>
<label class="tgl"><input type="checkbox" data-act="sndT" ${SND.on?'checked':''}><span>الأصوات</span></label><label class="tgl"><input type="checkbox" data-act="motT" ${MOT.on?'checked':''}><span>الحركة والأنيميشن</span></label></div>`);
 const where=IS_PWA?(SYNC.on?`متزامنة مع العائلة عن طريق Firebase (المساحة ${esc(SYNC.space.slice(0,6))}…)، وتشتغل بدون نت بعد.`:'محفوظة على جوالك داخل التطبيق.'):(db?'محفوظة بحسابك داخل كلود.':'محفوظة على هذا الجهاز بس.');
 o.push(`<div class="card"><h3>بياناتك ونسختك الاحتياطية</h3><p class="muted">${where}${lb?' آخر نسخة: '+esc(new Date(lb).toLocaleDateString(L,{day:'numeric',month:'long'})):' ما سويتي نسخة للحين.'}</p>
<label class="tgl"><input type="checkbox" id="bkPh" checked><span>مع الصور والتذاكر</span></label><div class="row"><button data-act="export">سوي نسخة احتياطية</button><label class="btn ghost">رجّعي نسخة<input type="file" id="impFile" accept="application/json,.json" hidden></label></div><div id="expOut" class="muted" style="margin-top:8px"></div></div>`);
 if(IS_PWA){
  o.push(SYNC.on||SYNC.cfg?`<div class="card"><h3>المزامنة مع أهلك</h3><p class="muted">${SYNC.on?'شغالة.':'محفوظة بس ما اتصلت: '+esc(SYNC.err||'تأكدي من النت.')}</p><p>أرسلي هذا الرابط لأهلك، يفتحونه بسفاري ويضيفونه للشاشة الرئيسية وينضمون:</p><div class="row"><button class="small" data-act="copyJoin">انسخي رابط الدعوة</button>${navigator.share?'<button class="small ghost" data-act="shareJoin">شاركيه</button>':''}</div><details class="add"><summary>إيقاف المزامنة</summary><p class="muted">بياناتك تبقى بالمساحة المشتركة، والجوال يرجع يحفظ لحاله.</p><button class="small ghost" data-act="syncOff">أوقفيها</button></details></div>`
  :`<div class="card"><h3>المزامنة مع أهلك (مجانية)</h3><p class="muted">اختيارية. تحتاجين مشروع Firebase مجاني مرة وحدة، والخطوات بملف «اقريني». بعدها الصقي إعدادات المشروع هنا.</p><textarea id="fbCfg" dir="ltr" placeholder="const firebaseConfig = { apiKey: ..., projectId: ..., appId: ... }"></textarea><button style="margin-top:8px" data-act="syncOn">شغلي المزامنة وارفعي بياناتي</button><p class="muted" id="syncOut"></p></div>`);
  o.push(`<div class="card"><h3>كلود داخل التطبيق</h3><p class="muted">ترتيب اليوم واقتراح الأماكن وقراءة إيميلات الحجز تشتغل بنسخة كلود. سوي نسخة احتياطية هنا ورجعيها هناك متى ما احتجتي.</p><a class="btn small ghost" href="${ARTIFACT_URL}">افتحي نسخة كلود</a></div>`);
  if(!STANDALONE)o.push(`<div class="card"><h3>ثبتيه على الجوال</h3><p>${IS_IOS?'اضغطي زر المشاركة تحت بسفاري، بعدها «إضافة إلى الشاشة الرئيسية».':'من قائمة المتصفح اختاري «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».'}</p></div>`)}
 else o.push(`<div class="card"><h3>التطبيق المستقل</h3><p class="muted">نفس التطبيق تقدرين تثبتينه على الآيفون وتشاركينه مع أهلك مجاناً. الملفات والخطوات جاهزة في ملف safarati.zip. بعد ما تثبتينه، سوي نسخة احتياطية هنا ورجعيها هناك.</p></div>`);
 o.push(`<p class="muted" style="text-align:center">سفراتي · الإصدار ٥</p>`);
 $('#setBody').innerHTML=o.join('')}

/* ---------- install banner ---------- */
let DEFER=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();DEFER=e;instBanner()});
function instBanner(){if(!IS_PWA||STANDALONE||LS.get('tp-inst-x',0)>Date.now())return;const el=$('#inst');if(!el)return;
 if(IS_IOS)el.innerHTML=`<div class="ib"><svg viewBox="0 0 24 24"><path d="M12 3v12M8 7l4-4 4 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7"/></svg><div><b>ثبتي سفراتي على جوالك</b><small>اضغطي زر المشاركة تحت، بعدها «إضافة إلى الشاشة الرئيسية».</small></div><button class="x" data-act="instX">لاحقاً</button></div>`;
 else if(DEFER)el.innerHTML=`<div class="ib"><svg viewBox="0 0 24 24"><path d="M12 3v12M8 11l4 4 4-4M5 19h14"/></svg><div><b>ثبتي سفراتي</b><small>يصير تطبيق على الشاشة الرئيسية ويشتغل بدون نت.</small></div><button class="small" data-act="instGo">ثبتيه</button><button class="x" data-act="instX">لاحقاً</button></div>`;
 else return;el.hidden=false}

/* ---------- real photos for sights (standalone app) ---------- */
async function wikiFill(){if(!IS_PWA)return;for(const el of[...document.querySelectorAll('.fcard[data-wiki]:not([data-wd])')].slice(0,8)){el.dataset.wd=1;const v=await WIKI.find(el.dataset.wiki);
 if(v?.src&&el.isConnected){const im=document.createElement('img');im.className='fcov wimg';im.src=v.src;im.alt='';im.loading='lazy';el.querySelector('.fcov')?.replaceWith(im);
  if(v.page){const a=document.createElement('a');a.className='wcred';a.href=v.page;a.target='_blank';a.rel='noopener';a.textContent='الصورة من ويكيبيديا';el.querySelector('.finfo')?.appendChild(a)}}}}
new MutationObserver(()=>wikiFill()).observe($('#placeList'),{childList:true});
new MutationObserver(()=>{const on=$('#dzstrip .on');if(on&&on.scrollIntoView){try{on.scrollIntoView({inline:'center',block:'nearest',behavior:MOT.on?'smooth':'auto'})}catch(e){}}}).observe($('#board'),{childList:true});

/* ---------- events ---------- */
document.addEventListener('click',async e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,id=b.dataset.id;
 if(a==='quick')return openQuick();
 if(a==='closeQ'){$('#quick').hidden=true;return}
 if(a==='goTo'){$('#quick').hidden=true;location.hash=b.dataset.h;if(b.dataset.f)setTimeout(()=>$(b.dataset.f)?.focus(),300);return}
 if(a==='askQ'){$('#quick').hidden=true;$('#sheet').hidden=false;$('#chatQ')?.focus();return}
 if(a==='scan')return openScan(b.closest('#f-book')?'form':(id||''));
 if(a==='scanClose')return closeScan();
 if(a==='scanCam')return startCam();
 if(a==='scanManual'){const v=$('#scanManual').value.trim();if(v)gotCode({text:v,type:/^M[1-4]/.test(v)?'pdf417':v.length<=40&&/^[\x20-\x7e]+$/.test(v)?'code128':'qr'});return}
 if(a==='pass')return showPass(id);
 if(a==='passClose'){$('#pass').hidden=true;return}
 if(a==='passImg')return passImg(id);
 if(a==='openFile'){const x=st.items.find(i=>i.id===id),f=fileSrc(x?.file);if(!f)return;try{const bl=await(await fetch(f)).blob(),u=URL.createObjectURL(bl);if(!window.open(u,'_blank')){const l=document.createElement('a');l.href=u;l.target='_blank';l.click()}}catch(err){note('ما قدرت أفتح الملف.')}return}
 if(a==='dz'){if(Date.now()-swiped<400)return;st.dz=b.dataset.k;st.slot=null;SND.tap();renderCloset();return}
 if(a==='wear'){const k=b.dataset.k,cur=outfitOf(st.ocDay)?.slots?.[k];st.popSlot=k;SND.pop();buzz(10);return setSlot(k,cur===id?null:id)}
 if(a==='unwear'){SND.tap();return setSlot(b.dataset.k,null)}
 if(a==='cyc')return cycle(+b.dataset.d);
 if(a==='cloth'){const c=st.items.find(i=>i.id===id);if(c)st.dz=c.cat||st.dz;return}
 if(a==='shuffle'){st.spinUntil=Date.now()+700;$('#stage')?.classList.add('spin');SND.sparkle();return}
 if(a==='theme')return setTheme(b.dataset.k);
 if(a==='closeSet'){$('#setSheet').hidden=true;return}
 if(a==='export')return doExport(b);
 if(a==='expSave'){if(SC.exp){const r=await saveFile(SC.exp.name,SC.exp.txt,'application/json');if(r!=='ok')toast([SAVEMSG[r]])}return}
 if(a==='passDl'){if(SC.png){const r=await saveFile(SC.png.name,SC.png.blob,'image/png');if(r!=='ok')toast([SAVEMSG[r]])}return}
 if(a==='expShare'){if(SC.exp)try{await navigator.share({files:[SC.exp.file],title:'نسخة سفراتي'})}catch(err){}return}
 if(a==='syncOn'){const cfg=parseCfg($('#fbCfg').value),o=$('#syncOut');if(!cfg){o.textContent='ما عرفت الإعدادات. انسخي كل كود firebaseConfig من صفحة المشروع.';return}
  const sp=Array.from(crypto.getRandomValues(new Uint8Array(15)),x=>'abcdefghijkmnpqrstuvwxyz23456789'[x%32]).join('');SYNC.save(cfg,sp);LS.set('tp-sync-push',1);o.textContent='أتصل وأرفع بياناتك…';setTimeout(()=>location.reload(),400);return}
 if(a==='syncOff'){SYNC.clear();location.reload();return}
 if(a==='copyJoin')return copyText(joinLink(),b);
 if(a==='shareJoin'){try{await navigator.share({title:'سفراتي',text:'انضمي لسفراتنا',url:joinLink()})}catch(err){}return}
 if(a==='join'){const j=SC.join;if(!j)return;SYNC.save(j.cfg,j.space);history.replaceState(null,'',location.pathname+'#home');location.reload();return}
 if(a==='instX'){LS.set('tp-inst-x',Date.now()+7*864e5);$('#inst').hidden=true;return}
 if(a==='instGo'){if(DEFER){DEFER.prompt();DEFER=null}$('#inst').hidden=true;return}
});
document.addEventListener('change',e=>{const el=e.target,a=el.dataset?.act;
 if(el.id==='scanFile'){scanFile(el.files?.[0]);el.value=''}
 if(el.id==='impFile'){if(el.files?.[0])doImport(el.files[0]);el.value=''}
 if(a==='sndT'){SND.on=el.checked;LS.set('tp-snd',SND.on);setSnd();if(SND.on)SND.ding()}
 if(a==='motT'){MOT.on=el.checked;LS.set('tp-mot',MOT.on);applyTheme()}});
let swx=null;
document.addEventListener('pointerdown',e=>{swx=e.target.closest?.('#stage')?[e.clientX,e.clientY]:null},{passive:true});
document.addEventListener('pointerup',e=>{if(!swx)return;const dx=e.clientX-swx[0],dy=e.clientY-swx[1];swx=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3){swiped=Date.now();cycle(dx<0?1:-1)}},{passive:true});
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!$('#scan').hidden)return closeScan();for(const s of['#pass','#quick','#setSheet'])if(!$(s).hidden){$(s).hidden=true;return}});
for(const s of['#quick','#setSheet'])$(s).addEventListener('click',e=>{if(e.target===e.currentTarget)e.currentTarget.hidden=true});
$('#pass').addEventListener('click',e=>{if(e.target.classList.contains('pwrap'))$('#pass').hidden=true});
$('#pass').addEventListener('pointermove',e=>{const c=$('#pcard');if(!c||!MOT.on||e.pointerType==='touch')return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform=`perspective(900px) rotateY(${(x*8).toFixed(2)}deg) rotateX(${(-y*8).toFixed(2)}deg)`});
$('#themeBtn').onclick=()=>{const n={auto:'light',light:'dark',dark:'auto'}[TH.k];setTheme(n);toast([THN[n]])};
$('#setBtn').onclick=openSet;
