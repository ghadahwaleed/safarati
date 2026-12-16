window.__fontCache=window.__fontCache||{};
window.__fam=async()=>{if(window.__fams)return window.__fams;const f=await figma.listAvailableFontsAsync();const m={};for(const x of f){(m[x.fontName.family]=m[x.fontName.family]||[]).push(x.fontName.style)}return window.__fams=m};
window.__pickFont=async(ff,fw,tx)=>{const F=await __fam();const ar=/[؀-ۿ]/.test(tx);let fam;
 if(/Panorama Scribble/i.test(ff))fam='Aref Ruqaa';else if(/Panorama Naskh/i.test(ff))fam='Amiri';else if(/Markazi/i.test(ff))fam='Markazi Text';else fam=ar?'Noto Sans Arabic':'Inter';
 const st=F[fam]||F['Inter'];if(!F[fam])fam='Inter';
 const want=fw>=700?['Bold','SemiBold','Medium','Regular']:fw>=600?['SemiBold','Semi Bold','Bold','Medium','Regular']:fw>=500?['Medium','Regular']:['Regular'];
 const style=want.find(s=>st.includes(s))||st[0];const fn={family:fam,style};const k=fam+'|'+style;if(!__fontCache[k]){await figma.loadFontAsync(fn);__fontCache[k]=1}return fn};
window.__b64=d=>{const s=atob(d.split(',')[1]);const u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u};
window.__sol=c=>({type:'SOLID',color:{r:c[0],g:c[1],b:c[2]},opacity:c[3]??1});
window.__build=async(data,name,X,Y)=>{
 const page=figma.currentPage;const S=figma.createFrame();S.name=name;S.resize(390,844);S.x=X;S.y=Y;S.clipsContent=true;S.fills=[__sol([0.95,0.95,0.97,1])];
 const links=[],fixed=[];let count=0;
 async function make(n,parent,px,py,isFixedRoot){
  if(n.tx!==undefined){const t=figma.createText();const fn=await __pickFont(n.ff,n.fw,n.tx);t.fontName=fn;t.fontSize=Math.max(1,n.fs);t.characters=n.tt==='uppercase'?n.tx.toUpperCase():n.tx;t.fills=[__sol(n.c)];
   if(n.ls)t.letterSpacing={unit:'PIXELS',value:n.ls};
   const al=n.al==='center'?'CENTER':(n.al==='right'||n.al==='end'&&n.dir==='ltr'||(n.al==='start'&&n.dir==='rtl'))?'RIGHT':(n.al==='justify'?'JUSTIFIED':'LEFT');t.textAlignHorizontal=al==='JUSTIFIED'?'RIGHT':al;
   if(n.lines>1){t.textAutoResize='HEIGHT';t.resize(Math.max(4,n.w+2),t.height);if(n.lh)t.lineHeight={unit:'PIXELS',value:n.lh}}else{t.textAutoResize='WIDTH_AND_HEIGHT';}
   t.name=n.tx.slice(0,30);parent.appendChild(t);
   const tw=t.width;let x=n.x-px;if(n.lines<=1){if(al==='RIGHT')x=n.x+n.w-tw-px;else if(al==='CENTER')x=n.x+n.w/2-tw/2-px}
   t.x=x;t.y=n.y-py+(n.vc?(n.h-t.height)/2:(n.h-t.height)/2);count++;return t}
  if(n.fixed&&!isFixedRoot){fixed.push(n);return null}
  let node;
  if(n.svg){try{node=figma.createNodeFromSvg(n.svg);node.resize(Math.max(1,n.w),Math.max(1,n.h));node.name='icon';parent.appendChild(node);node.x=n.x-px;node.y=n.y-py;count++;return node}catch(e){return null}}
  const hasKids=n.kids&&n.kids.length;
  node=hasKids||n.clip?figma.createFrame():figma.createRectangle();
  node.name=(n.name||n.tag||'box').slice(0,40);parent.appendChild(node);node.resize(Math.max(1,n.w),Math.max(1,n.h));node.x=n.x-px;node.y=n.y-py;
  const fills=[];if(n.bg)fills.push(__sol(n.bg));
  if(n.grad){const st=n.grad.map((c,i)=>({position:i/(n.grad.length-1),color:{r:c[0],g:c[1],b:c[2],a:c[3]??1}}));fills.push({type:n.gradLinear?'GRADIENT_LINEAR':'GRADIENT_RADIAL',gradientStops:st,gradientTransform:n.gradLinear?[[0,1,0],[-1,0,1]]:[[1,0,0],[0,1,0]]})}
  if(n.img){try{const im=figma.createImage(__b64(n.img));fills.push({type:'IMAGE',imageHash:im.hash,scaleMode:n.fit==='cover'?'FILL':'FIT'})}catch(e){}}
  node.fills=fills;
  if(n.r)node.cornerRadius=n.r;
  if(n.border){node.strokes=[__sol(n.border[1])];node.strokeWeight=n.border[0];node.strokeAlign='INSIDE'}
  if(n.shadow){const [c,x,y,b,s]=n.shadow;node.effects=[{type:'DROP_SHADOW',color:{r:c[0],g:c[1],b:c[2],a:c[3]},offset:{x,y},radius:b,spread:s||0,visible:true,blendMode:'NORMAL'}]}
  if(n.op!=null)node.opacity=n.op;
  if(node.type==='FRAME')node.clipsContent=!!n.clip;
  if(n.link)links.push({id:node.id,to:n.link});
  count++;
  if(hasKids)for(const k of n.kids)await make(k,node,n.x,n.y,false);
  return node}
 // root body: children directly into S
 for(const k of data.root.kids||[])await make(k,S,0,data.sy||0,false);
 // hoist fixed elements (positions are viewport-based)
 let nf=0;for(const f of fixed){const nd=await make(f,S,0,0,true);if(nd)nf++}
 S.overflowDirection='VERTICAL';S.numberOfFixedChildren=nf;
 return {id:S.id,count,links,nf}};
'ok'
