/* ---------- start ---------- */
applyTheme();
route();render();if(!ME?.name)showWelcome();a8Gate();startReword();gemInit();
let started=false;
const startLocal=msg=>{if(started)return;started=true;note(msg??'البيانات محفوظة على هذا الجهاز بس، لأن الحفظ المشترك ما اشتغل هنا.');boot()};
if(IS_PWA){
 (async()=>{
  assets=localAssets;
  try{const k=await KV.get('tp-local');if(k&&typeof k==='object'&&(k._at||0)>=(local.data._at||0))local.data=k}catch(e){}
  const join=readJoin(),join8=a8ReadJoin();
  if(SYNC.cfg){const tm=setTimeout(()=>note('أحاول أوصل للمزامنة… البيانات تشتغل من الجوال لين يرجع النت.'),9000);
   try{db=await SYNC.connect();clearTimeout(tm);note('');
    if(LS.get('tp-sync-push',0)){LS.set('tp-sync-push',0);await pushLocal();toast(['رفعت بياناتك، وصارت متزامنة'])}}
   catch(e){clearTimeout(tm);db=null;SYNC.on=false;SYNC.prefix='';SYNC.err='ما قدرت أتصل بحسابك. تأكدي من النت، وبياناتك تشتغل من الجوال لين يرجع.'}}
  startLocal(db?'':'');render();instBanner();v8Ready();a8AfterConnect();
  if(join8)setTimeout(()=>a8OpenJoin(join8),400);else if(join)setTimeout(()=>openJoin(join),400);
  if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
 })();
}else if(!window.claude?.use){startLocal();v8Ready()}else{v8Ready();
  const tm=setTimeout(startLocal,12000);
  claude.use('db').then(d=>{if(d){db=d;clearTimeout(tm);if(started){started=true;note('');}started=true;boot()}else{clearTimeout(tm);startLocal()}}).catch(()=>{clearTimeout(tm);startLocal()});
  claude.use('sample').then(async s=>{if(!s)return;sample=s;$('#askBtn').hidden=false;try{const l=await s.limits();ws=!!l?.webSearch}catch(e){}}).catch(()=>{});
  const noAs=()=>{['#rPhotoWrap','#clFileWrap','#bkFileWrap'].forEach(x=>{$(x).hidden=true})};claude.use('assets').then(a=>{assets=a;if(!a)noAs();render()}).catch(noAs);
}
