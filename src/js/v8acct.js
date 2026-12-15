/* ---------- V8: accounts (Google or guest), personal space, family groups with roles ----------
   Firestore layout (rules in firestore.rules):
     users/{uid}/...            her own trips, items, visited: only she can read or write
     spaces/{sid}               {name, owner, members:[uid], roles:{uid:'owner'|'editor'|'viewer'}}
     spaces/{sid}/...           shared trips: members read, owner and editors write
     spaces/{sid}/members/{uid} {name, google, at}: each member writes only their own
     invites/{code}             {space, role, by, expires}: read by exact code only, never listed
   The Gemini key, the closet and settings never leave the device. */
LIBS.fbApp.local='vendor/firebase-app-compat.js';LIBS.fbAuth.local='vendor/firebase-auth-compat.js';LIBS.fbStore.local='vendor/firebase-firestore-compat.js';
const A8={cfg:null,mode:LS.get('tp-acct',''),space:LS.get('tp-space8',''),user:null,auth:null,fs:null,sp:null,members:[],inv:null,busy:false};
(()=>{try{A8.cfg=JSON.parse(localStorage.getItem('tp-fb8')||'null')}catch(e){}
 if(!A8.cfg){try{const o=JSON.parse(localStorage.getItem('tp-sync')||'null');if(o?.cfg?.projectId)A8.cfg=o.cfg}catch(e){}}
 if(!A8.cfg&&FB_BAKED)A8.cfg=FB_BAKED})();
const ROLE_N={owner:'صاحبة القروب',editor:'تعدّل',viewer:'تشوف بس'};
const A8C='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const a8Code=()=>{const a=new Uint32Array(10);crypto.getRandomValues(a);return[...a].map(n=>A8C[n%A8C.length]).join('')};
const a8Show=c=>String(c||'').replace(/^(.{5})(.{5})$/,'$1-$2');
const a8Norm=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const a8Id=()=>{const a=new Uint8Array(15);crypto.getRandomValues(a);return[...a].map(n=>n.toString(36).padStart(2,'0')).join('').slice(0,24)};

async function a8Init(){if(!A8.cfg)return null;await lib('fbApp');await lib('fbAuth');await lib('fbStore');
 const fb=window.firebase,app=fb.apps.length?fb.app():fb.initializeApp(A8.cfg);A8.auth=fb.auth(app);
 try{await A8.auth.setPersistence(fb.auth.Auth.Persistence.LOCAL)}catch(e){}
 try{await A8.auth.getRedirectResult()}catch(e){}
 A8.user=await new Promise(ok=>{const off=A8.auth.onAuthStateChanged(x=>{off();ok(x)})});return A8.auth}

/* replaces the round 7 connect: only a signed-in Google account syncs, a guest stays on the device */
SYNC.cfg=A8.mode==='google'&&A8.cfg?A8.cfg:null;SYNC.space=A8.space;
SYNC.connect=async function(){if(!A8.cfg||A8.mode!=='google')return null;await a8Init();const u=A8.user;if(!u||u.isAnonymous)return null;
 const fs=window.firebase.firestore();try{await fs.enablePersistence({synchronizeTabs:true})}catch(e){}A8.fs=fs;this.fs=fs;this.auth=A8.auth;this.user=u;
 let pre='users/'+u.uid+'/';
 if(A8.space){try{const d=await fs.doc('spaces/'+A8.space).get();const v=d.data();if(v&&(v.members||[]).includes(u.uid)){A8.sp={id:d.id,...v};pre='spaces/'+A8.space+'/'}else throw 0}
  catch(e){A8.space='';LS.set('tp-space8','');A8.sp=null;setTimeout(()=>toast(['ما عاد لك وصول لقروب العايلة، رجعتك لسفراتك الخاصة']),600)}}
 this.prefix=pre;this.space=A8.space;this.on=true;
 if(A8.sp)fs.doc(pre+'members/'+u.uid).set({name:ME?.name||u.displayName||'',google:true,at:Date.now()},{merge:true}).catch(()=>{});
 return fs};

/* a write the rules refuse gets a clear message, not a generic one */
const _a8fail=fail;
fail=function(e){if(e?.code==='permission-denied'){note(A8.sp&&A8.sp.roles?.[A8.user?.uid]==='viewer'?'صلاحيتك بالقروب مشاهدة بس، اطلبي من صاحبة القروب تخليك تعدلين.':'ما عندك صلاحية تعدلين هنا.');return}return _a8fail(e)};

/* ----- first screen: Google or guest ----- */
const GLOGO='<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
const SHIELD='<svg viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>';
function a8Gate(){if(!IS_PWA||A8.mode)return;let g=$('#v8auth');if(!g){g=document.createElement('div');g.id='v8auth';document.body.appendChild(g)}
 g.innerHTML=`<div class="art"></div>
<div class="box"><div class="brand"><b>سفراتي</b><span>رفيقتك من أول تذكرة لين آخر صورة</span></div>
<div class="panel"><h3 style="margin:0 0 6px">ادخلي بحسابك</h3><p class="muted" style="margin:0 0 12px">بياناتك تنحفظ بحسابك وتلقينها بأي جهاز، وتقدرين تشاركين سفراتك مع أهلك.</p>
<button class="gbtn" data-act="a8google">${GLOGO}<span>كملي بحساب قوقل</span></button>
<button class="ghost" style="width:100%;margin-top:10px;min-height:52px" data-act="a8guest">كملي كضيفة</button>
<p class="v8-secure" style="margin-top:14px">${SHIELD}<span>الضيفة بياناتها على جوالها بس. وتقدرين تدخلين بقوقل بعدين وترفعين كل شي لحسابك.</span></p>
<p class="muted" id="a8out" role="status"></p></div></div>`;g.hidden=false;
 const t=st.trips[0]||null,c=t?((t.stays||[])[0]?.city||t.city):'Edinburgh';
 Promise.resolve().then(()=>cityPhoto(t,c)).then(p=>{if(p?.src)g.querySelector('.art').style.setProperty('--photo',`url("${p.src}")`)}).catch(()=>{})}

async function a8Google(){const o=$('#a8out')||$('#a8sOut');
 if(!A8.cfg){if(o)o.textContent='الدخول بقوقل يحتاج تجهيز مشروع Firebase المجاني مرة وحدة. فتحت لك الخطوات.';setTimeout(()=>{a8Guest(true);openFam()},900);return}
 if(A8.busy)return;A8.busy=true;if(o)o.textContent='أفتح قوقل…';
 try{await a8Init();const fb=window.firebase,p=new fb.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});
  try{await A8.auth.signInWithPopup(p)}catch(e){if(['auth/popup-blocked','auth/operation-not-supported-in-this-environment','auth/cancelled-popup-request','auth/web-storage-unsupported'].includes(e?.code)){LS.set('tp-acct','google');await A8.auth.signInWithRedirect(p);return}throw e}
  LS.set('tp-acct','google');
  const loc=await a8LocalCount();if(loc&&!LS.get('tp-pushed8',0)){LS.set('tp-sync-push',1);LS.set('tp-pushed8',1)}
  history.replaceState(null,'',location.pathname+'#home');location.reload()}
 catch(e){A8.busy=false;if(o)o.textContent=e?.code==='auth/unauthorized-domain'?'قوقل رفض هذا الرابط. لازم يضاف ghadahwaleed.github.io بالنطاقات المسموحة في Firebase.':e?.code==='auth/popup-closed-by-user'?'سكرتي نافذة قوقل قبل ما تخلص. جربي مرة ثانية.':'ما قدرت أفتح قوقل هنا. جربي من سفاري نفسه، أو كملي كضيفة الحين.'}}
async function a8LocalCount(){let d=null;try{d=await KV.get('tp-local')}catch(e){}if(!d||!Object.keys(d).length)d=LS.get('tp-local',{});return Object.keys(d?.trips||{}).length}
function a8Guest(keep){LS.set('tp-acct','guest');A8.mode='guest';const g=$('#v8auth');if(g){g.hidden=true}if(!keep&&!ME?.name)showWelcome()}
async function a8Out(){try{await a8Init();await A8.auth.signOut()}catch(e){}LS.set('tp-acct','guest');LS.set('tp-space8','');location.reload()}

/* ----- family groups ----- */
async function a8Members(){if(!A8.sp||!A8.fs)return[];try{const q=await A8.fs.collection('spaces/'+A8.sp.id+'/members').get();return q.docs.map(d=>({uid:d.id,...d.data()}))}catch(e){return[]}}
async function a8NewGroup(name){const u=A8.user,id=a8Id();
 await A8.fs.doc('spaces/'+id).set({name:String(name||'سفرات العايلة').slice(0,40),owner:u.uid,members:[u.uid],roles:{[u.uid]:'owner'},at:Date.now()});
 return id}
async function a8Invite(role){const code=a8Code(),exp=window.firebase.firestore.Timestamp.fromMillis(Date.now()+6.5*864e5);
 await A8.fs.doc('invites/'+code).set({space:A8.sp.id,role,by:A8.user.uid,expires:exp});A8.inv={code,role,exp:exp.toMillis()};return code}
async function a8Join(code){const fs=A8.fs,u=A8.user,inv=(await fs.doc('invites/'+code).get()).data();if(!inv)throw{code:'a8/no-invite'};
 const ref=fs.doc('spaces/'+inv.space);
 await ref.update({members:window.firebase.firestore.FieldValue.arrayUnion(u.uid),['roles.'+u.uid]:inv.role,join:code});
 return inv.space}
async function a8Leave(){const u=A8.user,FV=window.firebase.firestore.FieldValue;
 await A8.fs.doc('spaces/'+A8.sp.id).update({members:FV.arrayRemove(u.uid),['roles.'+u.uid]:FV.delete()});
 try{await A8.fs.doc('spaces/'+A8.sp.id+'/members/'+u.uid).delete()}catch(e){}}
async function a8SetRole(uid,role){const FV=window.firebase.firestore.FieldValue,ref=A8.fs.doc('spaces/'+A8.sp.id);
 if(role==='remove')await ref.update({members:FV.arrayRemove(uid),['roles.'+uid]:FV.delete()});else await ref.update({['roles.'+uid]:role});
 const d=await ref.get();A8.sp={id:d.id,...d.data()}}
const a8Link=code=>{const b=btoa(unescape(encodeURIComponent(JSON.stringify({cfg:A8.cfg,code})))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');return location.origin+location.pathname+'#join8='+b};
function a8ReadJoin(){const m=location.hash.match(/^#join8=([\w-]+)$/);if(!m)return null;try{const j=JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g,'+').replace(/_/g,'/')))));if(j?.cfg?.projectId&&/^[A-Z0-9]{10}$/.test(j.code||''))return j}catch(e){}return null}
function a8Use(space){LS.set('tp-space8',space||'');history.replaceState(null,'',location.pathname+'#home');location.reload()}

/* the account and family sheet (replaces the round 7 family sheet) */
const FB_RULES8_NOTE='القواعد تتأكد إن اللي يقرا أو يكتب عضو بالقروب فعلاً، وصلاحيته تسمح، مو بس يعرف الرمز.';
openFam=async function(){$('#more').hidden=true;$('#setSheet').hidden=true;const h=$('#famSheet h2');if(h)h.textContent='الحساب والعايلة';renderFam();$('#famSheet').hidden=false;SND.pop();
 if(A8.sp){A8.members=await a8Members();renderFam()}};
renderFam=function(){const b=$('#famBody');if(!b)return;
 if(!IS_PWA){b.innerHTML=`<div class="card"><p>الحساب وقروب العايلة يشتغلون بالتطبيق المثبت على الجوال. افتحيه من الرابط اللي ثبتيه منه، وتلقينهم تحت «المزيد».</p></div>`;return}
 const u=A8.user&&!A8.user.isAnonymous?A8.user:null,o=[];
 if(!A8.cfg){o.push(`<div class="card"><h3>تجهيز الحساب أول مرة (مجاني)</h3><p class="muted">الدخول بقوقل والمزامنة بين الأجهزة يحتاجون مشروع Firebase مجاني على خطة Spark، بدون بطاقة. تسوينه مرة وحدة، والباقي علي.</p>
<ol class="steps7"><li>ادخلي console.firebase.google.com بحساب قوقل، واضغطي Create a project، وسميه safarati، وخلي Google Analytics مطفي.</li>
<li>من Build اختاري Authentication ثم Get started، وفعّلي Google.</li>
<li>بنفس الصفحة: Settings ثم Authorized domains ثم Add domain، واكتبي ghadahwaleed.github.io</li>
<li>من Build اختاري Firestore Database ثم Create database، واختاري أقرب مكان، وابدئي بـ production mode.</li>
<li>افتحي تبويب Rules، وامسحي اللي فيه، والصقي القواعد اللي تحت، واضغطي Publish.</li>
<li>ارجعي لـ Project settings، تحت Your apps اضغطي أيقونة الويب، سجلي التطبيق، وانسخي كود firebaseConfig كامل والصقيه هنا.</li></ol>
<pre class="rules" data-raw>${esc(FB_RULES8)}</pre><button class="small ghost" data-act="a8rules">انسخي القواعد</button>
<p class="v8-secure" style="margin-top:10px">${SHIELD}<span>${FB_RULES8_NOTE}</span></p>
<textarea id="fbCfg8" dir="ltr" placeholder="const firebaseConfig = { apiKey: ..., projectId: ..., appId: ... }" style="margin-top:10px"></textarea>
<button style="margin-top:8px" data-act="a8cfg">احفظي الإعدادات</button><p class="muted" id="a8sOut" role="status"></p></div>`);b.innerHTML=o.join('');return}
 if(!u){o.push(`<div class="card"><h3>حسابك</h3><p class="muted">داخلة كضيفة، وبياناتك على هذا الجوال بس. ادخلي بقوقل عشان تنحفظ بحسابك وتلقينها بأي جهاز.</p><button class="gbtn" data-act="a8google">${GLOGO}<span>ادخلي بحساب قوقل</span></button><p class="muted" id="a8sOut" role="status"></p></div>`);b.innerHTML=o.join('');return}
 o.push(`<div class="card"><h3>حسابك</h3><p class="muted">داخلة بقوقل${u.email?' ('+esc(u.email)+')':''}. ${SYNC.on?'<span class="v8-badge on"><i></i>متزامن</span>':'<span class="v8-badge"><i></i>بدون اتصال الحين</span>'}</p>
<div class="row"><button class="small ${A8.sp?'ghost':''}" data-act="a8mine">سفراتي الخاصة</button>${A8.sp?`<button class="small">${esc(A8.sp.name||'قروب العايلة')}</button>`:''}</div>
<details class="add" style="margin-top:8px"><summary>اطلعي من الحساب</summary><p class="muted">بياناتك تبقى بحسابك، والجوال يرجع يحفظ لحاله.</p><button class="small ghost" data-act="a8out">اطلعي</button></details></div>`);
 if(A8.sp){const me=A8.sp.roles?.[u.uid],own=me==='owner';
  o.push(`<div class="card"><h3>${esc(A8.sp.name||'قروب العايلة')}</h3><p class="muted">صلاحيتك: ${ROLE_N[me]||''}. كل تعديل يوصل للكل بنفس اللحظة، والدولاب يبقى خاص لكل واحد.</p>
<ul class="v8-members" data-raw>${(A8.sp.members||[]).map(id=>{const m=A8.members.find(x=>x.uid===id)||{},n=m.name||(id===u.uid?(ME?.name||'أنتي'):'عضو'),r=A8.sp.roles?.[id];
 return `<li><span class="av">${esc(n.slice(0,1))}</span><span>${esc(n)}${id===u.uid?' (أنتي)':''}</span>${own&&id!==u.uid?`<select data-a8role="${esc(id)}" aria-label="صلاحية ${esc(n)}" style="margin-inline-start:auto;min-height:36px;width:auto"><option value="editor"${r==='editor'?' selected':''}>تعدّل</option><option value="viewer"${r==='viewer'?' selected':''}>تشوف بس</option><option value="remove">شيليه من القروب</option></select>`:`<span class="rl">${ROLE_N[r]||''}</span>`}</li>`}).join('')}</ul></div>`);
  if(own)o.push(`<div class="card"><h3>ادعي أحد من أهلك</h3><p class="muted">اختاري صلاحيته، وأرسلي له الرابط. الرابط يشتغل لمدة أسبوع، ويدخل فيه بحساب قوقل حقه.</p>
<div class="row"><button class="small" data-act="a8inv" data-k="editor">يعدّل</button><button class="small ghost" data-act="a8inv" data-k="viewer">يشوف بس</button></div>
${A8.inv?`<div class="gcode" data-raw style="margin-top:10px">${esc(a8Show(A8.inv.code))}</div><p class="muted">صلاحيته: ${ROLE_N[A8.inv.role]}. ينتهي ${esc(new Date(A8.inv.exp).toLocaleDateString(L,{day:'numeric',month:'long'}))}.</p><div class="row"><button class="small" data-act="a8copy">انسخي الرابط</button>${navigator.share?'<button class="small ghost" data-act="a8share">شاركيه</button>':''}</div>`:''}<p class="muted" id="a8sOut" role="status"></p></div>`);
  else o.push(`<details class="add"><summary>اطلعي من القروب</summary><p class="muted">ترجعين لسفراتك الخاصة، وبيانات القروب تبقى عندهم.</p><button class="small ghost" data-act="a8leave">اطلعي</button></details>`)}
 else o.push(`<div class="card"><h3>قروب العايلة</h3><p class="muted">سوي قروب تشاركين فيه السفرات مع أهلك، وكل واحد له صلاحيته: يعدّل أو يشوف بس.</p>
<div class="row"><input id="a8name" placeholder="اسم القروب، مثلاً: سفرات آل المبارك" style="flex:1"><button class="small" data-act="a8new">سوي قروب</button></div>
<label class="tgl"><input type="checkbox" id="a8copyTrips" checked><span>انقلي سفراتي الحالية للقروب</span></label>
<h3 style="margin-top:14px">عندي رمز دعوة</h3><div class="row"><input id="a8code" dir="ltr" maxlength="11" placeholder="ABCDE-23456" style="flex:1;text-transform:uppercase"><button class="small" data-act="a8join">انضمي</button></div>
<p class="muted" id="a8sOut" role="status"></p></div>`);
 b.innerHTML=o.join('')};

const FB_RULES8=`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function signedIn() { return request.auth != null && request.auth.token.firebase.sign_in_provider == 'google.com'; }
    function me() { return request.auth.uid; }
    function sp(s) { return get(/databases/$(database)/documents/spaces/$(s)).data; }
    function isMember(s) { return signedIn() && me() in sp(s).members; }
    function canEdit(s) { return isMember(s) && sp(s).roles[me()] in ['owner', 'editor']; }

    // her own data: only her account
    match /users/{owner}/{doc=**} {
      allow read, write: if signedIn() && me() == owner;
    }

    // a family group: who is in it and what each may do
    match /spaces/{s} {
      allow get: if signedIn() && me() in resource.data.members;
      allow create: if signedIn()
        && request.resource.data.keys().hasOnly(['name', 'owner', 'members', 'roles', 'at'])
        && request.resource.data.owner == me()
        && request.resource.data.members == [me()]
        && request.resource.data.roles.keys().hasOnly([me()])
        && request.resource.data.roles[me()] == 'owner';
      allow update: if ownerEdit() || joining(s) || leaving();
      allow delete: if signedIn() && resource.data.owner == me();

      function ownerEdit() {
        let d = request.resource.data; let o = resource.data;
        return signedIn() && o.owner == me()
          && d.diff(o).affectedKeys().hasOnly(['name', 'members', 'roles'])
          && d.owner == o.owner && o.owner in d.members && d.roles[o.owner] == 'owner'
          && d.roles.keys().toSet() == d.members.toSet()
          && d.members.toSet().difference(o.members.toSet()).size() == 0;
      }
      function joining(s) {
        let d = request.resource.data; let o = resource.data;
        let inv = get(/databases/$(database)/documents/invites/$(d.join)).data;
        return signedIn() && !(me() in o.members)
          && d.diff(o).affectedKeys().hasOnly(['members', 'roles', 'join'])
          && d.members == o.members.concat([me()])
          && d.roles.diff(o.roles).affectedKeys().hasOnly([me()])
          && d.roles[me()] == inv.role
          && inv.space == s && inv.expires > request.time;
      }
      function leaving() {
        let d = request.resource.data; let o = resource.data;
        return signedIn() && me() in o.members && me() != o.owner
          && d.diff(o).affectedKeys().hasOnly(['members', 'roles'])
          && d.members.toSet() == o.members.toSet().difference([me()].toSet())
          && !(me() in d.roles) && d.roles.diff(o.roles).affectedKeys().hasOnly([me()]);
      }

      // each member writes only their own name card
      match /members/{m} {
        allow read: if isMember(s);
        allow create, update: if isMember(s) && me() == m
          && request.resource.data.keys().hasOnly(['name', 'google', 'at']);
        allow delete: if signedIn() && (me() == m || sp(s).owner == me());
      }
      // shared trips and everything in them
      match /{coll}/{doc=**} {
        allow read: if isMember(s);
        allow write: if coll != 'members' && canEdit(s);
      }
    }

    // invites: opened only by their exact code, never listed, a week at most
    match /invites/{code} {
      allow get: if signedIn() && resource.data.expires > request.time;
      allow create: if signedIn() && code.size() == 10
        && request.resource.data.keys().hasOnly(['space', 'role', 'by', 'expires'])
        && request.resource.data.by == me()
        && request.resource.data.role in ['editor', 'viewer']
        && request.resource.data.expires < request.time + duration.value(7, 'd')
        && sp(request.resource.data.space).owner == me();
      allow delete: if signedIn() && resource.data.by == me();
    }
  }
}`;

async function a8CopyTrips(toPrefix){
 const src=st.trips.length?st.trips:[];const fs=A8.fs;
 for(const t of src){const{id,...v}=t;await fs.doc(toPrefix+'trips/'+id).set(v);const its=await fs.collection(SYNC.prefix+'trips/'+id+'/items').get();for(const x of its.docs)await fs.doc(toPrefix+'trips/'+id+'/items/'+x.id).set(x.data())}}

document.addEventListener('click',async e=>{const b=e.target.closest('[data-act^="a8"]');if(!b)return;const k=b.dataset.act;e.preventDefault();e.stopPropagation();SND.tap();
 const out=t=>{const o=$('#a8sOut')||$('#a8out');if(o)o.textContent=t};
 try{
 if(k==='a8google')return a8Google();
 if(k==='a8guest')return a8Guest();
 if(k==='a8out')return a8Out();
 if(k==='a8rules')return copyText(FB_RULES8,b);
 if(k==='a8cfg'){const c=parseCfg($('#fbCfg8').value);if(!c)return out('ما عرفت الإعدادات. انسخي كود firebaseConfig كامل من صفحة المشروع.');try{localStorage.setItem('tp-fb8',JSON.stringify(c))}catch(err){}A8.cfg=c;out('انحفظت. الحين ادخلي بقوقل.');renderFam();return}
 if(k==='a8mine')return a8Use('');
 if(k==='a8new'){if(!SYNC.on)return out('لازم اتصال بالنت عشان أسوي القروب.');b.disabled=true;out('أسوي القروب…');const id=await a8NewGroup($('#a8name').value.trim());
  if($('#a8copyTrips')?.checked){out('أنقل سفراتك للقروب…');await a8CopyTrips('spaces/'+id+'/')}return a8Use(id)}
 if(k==='a8join'){const c=a8Norm($('#a8code').value);if(c.length!==10){$('#a8code').focus();return out('الرمز عشرة حروف وأرقام، مثل ABCDE-23456')}if(!SYNC.on)return out('لازم اتصال بالنت عشان تنضمين.');b.disabled=true;out('أدخلك القروب…');return a8Use(await a8Join(c))}
 if(k==='a8inv'){b.disabled=true;await a8Invite(b.dataset.k);renderFam();return}
 if(k==='a8copy')return copyText(a8Link(A8.inv.code),b);
 if(k==='a8share'){try{await navigator.share({title:'سفراتي',text:'انضم لسفراتنا على سفراتي',url:a8Link(A8.inv.code)})}catch(err){}return}
 if(k==='a8leave'){await a8Leave();return a8Use('')}
 }catch(err){b.disabled=false;out(err?.code==='a8/no-invite'||err?.code==='permission-denied'?'الرمز غلط أو انتهى. اطلبي رابط جديد من صاحبة القروب.':'ما زبط، تأكدي من النت وجربي مرة ثانية.')}},true);
document.addEventListener('change',async e=>{const s=e.target.closest?.('[data-a8role]');if(!s)return;const r=s.value;
 if(r==='remove'&&!confirm('أكيد تشيلينه من القروب؟'))return renderFam();
 try{await a8SetRole(s.dataset.a8role,r);A8.members=await a8Members();renderFam();toast([r==='remove'?'شلته من القروب':'تغيرت صلاحيته'])}catch(err){toast(['ما زبط، جربي مرة ثانية']);renderFam()}});

/* an invite link opened on a phone */
function a8OpenJoin(j){if(!A8.cfg){A8.cfg=j.cfg;try{localStorage.setItem('tp-fb8',JSON.stringify(j.cfg))}catch(e){}}
 const go=async()=>{if(!SYNC.on||!A8.user){LS.set('tp-join8',j.code);return a8Google()}try{a8Use(await a8Join(j.code))}catch(e){toast(['الرابط انتهى أو غلط، اطلبي رابط جديد'])}};
 openSet();$('#setBody').insertAdjacentHTML('afterbegin',`<div class="card joinc"><h3>دعوة لسفرات العايلة</h3><p>انضمي بحساب قوقل حقك، وتشوفين سفراتهم وتتحدث عند الكل.</p><div class="row"><button id="a8go">انضمي</button><button class="ghost" data-act="closeSet">لا</button></div></div>`);
 $('#a8go').onclick=go}

/* after the app connects: finish a join that waited for the Google sign-in */
async function a8AfterConnect(){const c=LS.get('tp-join8','');if(!c||!SYNC.on||!A8.user)return;LS.set('tp-join8','');
 try{a8Use(await a8Join(c))}catch(e){toast(['رابط الدعوة انتهى أو غلط، اطلبي رابط جديد'])}}
