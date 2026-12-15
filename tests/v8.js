// V8 checks: account gate, guest path, family sheet without Firebase, theme switch, ambient layers
const {JSDOM}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(process.argv[2],'utf8');const errs=[];
const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://example.org/safarati/v8/#home',pretendToBeVisual:true,beforeParse(w){w.matchMedia=()=>({matches:true,addEventListener(){}});w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};w.fetch=()=>Promise.reject(new Error('offline'));w.addEventListener('error',e=>errs.push(String(e.message)))}});
const w=dom.window,d=w.document,$=s=>d.querySelector(s);
setTimeout(()=>{
 const g=$('#v8auth');console.log('gate shown:',!!g&&!g.hidden,'| google btn:',!!g?.querySelector('[data-act=a8google]'));
 g.querySelector('[data-act=a8guest]').click();console.log('guest hides gate:',g.hidden,'| mode:',w.localStorage.getItem('tp-acct'));
 console.log('layers:',['#v8stars','#v8sand','#v8palm','#v8weave','#v8net','#v8load'].map(s=>s+(d.querySelector(s)?'✓':'✗')).join(' '));
 d.querySelector('[data-act=openFam]').click();console.log('fam sheet:',!$('#famSheet').hidden,'| title:',$('#famSheet h2').textContent,'| setup steps:',d.querySelectorAll('#famBody .steps7 li').length,'| rules has membership check:',/me\(\) in sp\(s\)\.members/.test($('#famBody pre.rules').textContent));
 $('#setBtn').click();for(const k of['samar','sadu','waha','ula']){const b=d.querySelector('#setBody .skins button[data-k='+k+']');b?.click();console.log('skin',k,'->',d.documentElement.dataset.skin,'font link:',(d.getElementById('skinFont')?.href||'').split('family=')[1]?.split(':')[0])}
 console.log('theme-color:',d.querySelector('meta[name=theme-color]')?.content);
 console.log('errors:',errs);process.exit(0)},2500);
