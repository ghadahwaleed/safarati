const {JSDOM}=require('jsdom');
const fs=require('fs');
const html=fs.readFileSync(process.argv[2],'utf8');const mode=process.argv[3]||'pwa';
const bw=fs.readFileSync(__dirname+'/../pwa/vendor/bwip-js.min.js','utf8');
const store={};
const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://example.org/#home',pretendToBeVisual:true,beforeParse(w){w.matchMedia=()=>({matches:true,addEventListener(){}});w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};
 w.eval(bw);
 if(mode==='claude'){const subs={};const mk=c=>({onSnapshot(cb){(subs[c]??=[]).push(cb);setTimeout(()=>cb(snap(c)),0);return()=>{}},add:async x=>{const id='i'+Math.random().toString(36).slice(2,7);(store[c]??={})[id]=x;emit(c);return{id}},doc:id=>({set:async x=>{(store[c]??={})[id]=x;emit(c)},update:async x=>{Object.assign(store[c][id],x);emit(c)},delete:async()=>{delete store[c][id];emit(c)}})});
  const snap=c=>({metadata:{fromCache:false},docs:Object.entries(store[c]||{}).map(([id,v])=>({id,data:()=>v}))});const emit=c=>(subs[c]||[]).forEach(f=>f(snap(c)));
  w.claude={use:async k=>k==='db'?{collection:mk}:k==='downloads'?{save:async o=>{w.__saved=o;return{status:'saved'}}}:null}}}});
const w=dom.window,d=w.document;const errs=[];w.addEventListener('error',e=>errs.push(e.message));w.console.error=(...a)=>errs.push(a.join(' '));
const sub=f=>f.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));const wait=ms=>new Promise(r=>setTimeout(r,ms));
const T=s=>(d.querySelector(s)?.textContent||'').replace(/\s+/g,' ').trim();
setTimeout(async()=>{
 console.log('mode',mode,'eff:',d.documentElement.dataset.eff,'theme btn:',d.querySelector('#themeBtn').getAttribute('aria-label'));
 d.querySelector('#themeBtn').click();console.log('theme ->',d.documentElement.dataset.theme,d.documentElement.dataset.eff);
 d.querySelector('#tName').value='اسكتلندا';d.querySelector('#tCountry').value='بريطانيا';d.querySelector('#tCities').value='Edinburgh';d.querySelector('#tStart').value='2027-01-01';d.querySelector('#tEnd').value='2027-01-07';sub(d.querySelector('#f-trip'));await wait(60);
 w.location.hash='#home';await wait(40);console.log('sky:',d.querySelector('#dash').dataset.sky,d.querySelector('#dash').dataset.ph,!!d.querySelector('#dash .sky'));
 d.querySelector('#fab').click();await wait(10);console.log('quick open:',!d.querySelector('#quick').hidden,T('#passList').slice(0,40));
 d.querySelector('#quick [data-act=scan]').click();await wait(10);console.log('scan open:',!d.querySelector('#scan').hidden,T('#scanMsg').slice(0,60));
 const bcbp='M1TRAVELER/TEST       EABC123 RUHEDISV 0123 001Y012A0001 100';
 d.querySelector('#scanManual').value=bcbp;d.querySelector('[data-act=scanManual]').click();await wait(40);
 console.log('after scan hash:',w.location.hash,'title:',d.querySelector('#bkTitle').value,'ref:',d.querySelector('#bkRef').value,'date:',d.querySelector('#bkDate').value,'out:',T('#bkScanOut'));
 sub(d.querySelector('#f-book'));await wait(60);console.log('bk list:',T('#bkList').slice(0,140));
 const pb=d.querySelector('#bkList [data-act=pass]');console.log('pass btn:',!!pb);pb?.click();await wait(80);
 console.log('pass open:',!d.querySelector('#pass').hidden,T('.proute'),'| meta:',T('.pmeta'),'| svg:',!!d.querySelector('#pcode svg'));
 d.querySelector('[data-act=passClose]').click();
 d.querySelector('#fab').click();await wait(10);console.log('passList:',T('#passList'));d.querySelector('[data-act=closeQ]').click();
 // welcome
 console.log('welcome shown:',!d.querySelector('#welcome').hidden);
 d.querySelector('#wName').value='غدو';d.querySelector('#welcome [data-act=wG][data-k=m]').click();d.querySelector('#welcome [data-act=pickSkin][data-k=sadu]').click();d.querySelector('[data-act=wGo]').click();await wait(40);
 console.log('after welcome:',d.querySelector('#welcome').hidden,'skin:',d.documentElement.dataset.skin,'hi:',T('#dash .hi'),'| male words:',T('#quick').includes('افتحي')?'still fem':'ok');
 // more sheet
 d.querySelector('.tabs [data-act=more]').click();await wait(10);console.log('more open:',!d.querySelector('#more').hidden,d.querySelectorAll('#more button').length);
 d.querySelector('#more [data-act=closeMore]').click();
 // closet board
 w.location.hash='#closet';await wait(30);console.log('board:',!!d.querySelector('#cboard'),'more tab on:',d.querySelector('.tabs a[data-v=more]').classList.contains('on'));
 const cid=await w.eval("__tp.S.add(__tp.IC(),{kind:'cloth',name:'جاكيت',cat:'outer',photo:''})");await wait(60);
 d.querySelector(`[data-act=cloth][data-id="${cid}"]`)?.click();await wait(60);console.log('pieces:',d.querySelectorAll('#cboard .pc').length,'sel:',!!d.querySelector('.pc.sel'));
 d.querySelector('[data-act=cb][data-k=big]')?.click();await wait(40);d.querySelector('[data-act=lookSave]')?.click();await wait(60);console.log('looks:',d.querySelectorAll('.looks [data-act=lookUse]').length);
 // my list
 w.location.hash='#places';await wait(30);d.querySelector('#mlName').value='Mimi\'s Bakehouse';d.querySelector('#mlSec').value='bf';sub(d.querySelector('#f-ml'));await wait(60);console.log('mylist:',T('#mlBody').slice(0,80));
 d.querySelector('[data-act=mlCsv]').click();await wait(20);console.log('csv out:',T('#mlOut').slice(0,40));
 // settings + backup
 (d.querySelector('#setBtn')||d.querySelector('[data-act=openSetM]')).click();await wait(10);console.log('settings:',T('#setBody').slice(0,160));
 console.log('me card:',!!d.querySelector('#meCard'));let saved=null;w.URL.createObjectURL=b=>{saved=b;return 'blob:x'};w.URL.revokeObjectURL=()=>{};w.HTMLAnchorElement.prototype.click=function(){};
 d.querySelector('#bkPh').checked=false;d.querySelector('[data-act=export]').click();await wait(200);console.log('export:',T('#expOut'));
 if(!saved&&w.__saved)saved=new w.Blob([w.__saved.data]);console.log('dl name:',w.__saved?.filename);if(saved){const txt=await new Promise(r=>{const fr=new w.FileReader();fr.onload=()=>r(fr.result);fr.readAsText(saved)});const j=JSON.parse(txt);console.log('backup keys:',Object.keys(j),'trips:',j.trips.length,'items:',Object.values(j.items).map(l=>l.length));
  // import into same app: modify title, reimport
  j.trips[0].name='اسكتلندا ٢';const f=new w.File([JSON.stringify(j)],'b.json',{type:'application/json'});
  const inp=d.querySelector('#impFile');Object.defineProperty(inp,'files',{value:[f],configurable:true});inp.dispatchEvent(new w.Event('change',{bubbles:true}));await wait(200);console.log('import:',T('#expOut'),'| top:',T('#topTrip'))}
 d.querySelector('[data-act=closeSet]').click();
 
 console.log('dup ids:',(()=>{const m={};d.querySelectorAll('[id]').forEach(e=>m[e.id]=(m[e.id]||0)+1);return Object.entries(m).filter(x=>x[1]>1)})());
 console.log('errors:',errs);process.exit(0);
},400);
