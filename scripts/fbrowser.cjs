'use strict';
// Shared headless Chrome session: atlas painting + avatar review renders.
const fs=require('node:fs'),path=require('node:path');
const {launch,bundle}=require('./lib.cjs');
async function paint(o){ // runs in the page
  const load=async s=>{const i=new Image();i.src=s;await i.decode();return i},svg=(c,w,h,vb)=>load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}" preserveAspectRatio="none">${c}</svg>`));
  const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  const src=mk(o.W,o.H),s=src.getContext('2d',{willReadFrequently:true});s.drawImage(await load(o.concept),0,0);
  const patch=(s,list)=>{for(const {poly,fill} of list){const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]),x0=Math.max(0,Math.floor(Math.min(...xs))),x1=Math.min(o.W-1,Math.ceil(Math.max(...xs))),y0=Math.max(0,Math.floor(Math.min(...ys))),y1=Math.min(o.H-1,Math.ceil(Math.max(...ys)));
    s.save();s.beginPath();poly.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));s.closePath();
    if(fill[0]==='#'){s.fillStyle=fill;s.fill();s.restore();continue}
    if(fill==='m'){s.clip();const t=mk(o.W,o.H);t.getContext('2d').drawImage(s.canvas,0,0);s.translate(2*o.cx,0);s.scale(-1,1);s.drawImage(t,0,0);s.restore();continue} // copy of the other half
    const w=x1-x0+1,h=y1-y0+1,m=mk(w,h),mc=m.getContext('2d');mc.translate(-x0,-y0);mc.beginPath();poly.forEach((p,i)=>i?mc.lineTo(...p):mc.moveTo(...p));mc.fill();const M=mc.getImageData(0,0,w,h).data,D=s.getImageData(x0,y0,w,h),d=D.data,q=(x,y)=>4*(y*w+x),ver=fill==='v';
    for(let a=0;a<(ver?w:h);a++){let run=-1;const n=ver?h:w,at=b=>ver?q(a,b):q(b,a);for(let b=0;b<=n;b++){const on=b<n&&M[at(b)+3]>127;if(on&&run<0)run=b;if(!on&&run>=0){const L=Math.max(0,run-2),R=Math.min(n-1,b+1);for(let k=run;k<b;k++){const t=(k-L)/(R-L||1);for(let j=0;j<3;j++)d[at(k)+j]=d[at(L)+j]*(1-t)+d[at(R)+j]*t}run=-1}}}
    s.putImageData(D,x0,y0);s.restore()}};patch(s,o.patches);
  const U8=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0)),bleed=(s,mask)=>{const D=s.getImageData(0,0,o.W,o.H),d=D.data;let bg=mask.slice();
    // Drop the drawn contour (4 px) first: the model has its own outline, and ink must not smear over the sides.
    for(let g=0;g<4;g++){const n=bg.slice();for(let i=o.W;i<bg.length-o.W;i++)if(!bg[i]&&(bg[i-1]||bg[i+1]||bg[i-o.W]||bg[i+o.W]))n[i]=1;bg=n}
    let fr=[];for(let i=0;i<o.W*o.H;i++)if(!bg[i])fr.push(i);
    for(let g=0;g<260&&fr.length;g++){const nx=[];for(const i of fr)for(const j of [i-1,i+1,i-o.W,i+o.W])if(j>=0&&j<bg.length&&bg[j]){bg[j]=0;d.copyWithin(4*j,4*i,4*i+4);nx.push(j)}fr=nx}s.putImageData(D,0,0)};
  const back=mk(o.W,o.H),bk=back.getContext('2d',{willReadFrequently:true});let bm=U8(o.bg);if(o.back){const b=o.back,im=await load(b.src);const put=(c,i)=>{c.save();c.translate(o.cx,o.foot);c.scale(-b.k,b.k);c.drawImage(i,-b.cx,-b.foot);c.restore()};const t=mk(b.W,b.H),tc=t.getContext('2d'),td=tc.createImageData(b.W,b.H),g=U8(b.bg);for(let i=0;i<g.length;i++)td.data[4*i+3]=g[i]?0:255;tc.putImageData(td,0,0);const q=mk(o.W,o.H),qc=q.getContext('2d');put(qc,t);const Q=qc.getImageData(0,0,o.W,o.H).data;for(let i=0;i<bm.length;i++)bm[i]=Q[4*i+3]>200?0:1;put(bk,im)}else bk.drawImage(src,0,0);patch(bk,o.backPatches);bleed(s,U8(o.bg));bleed(bk,bm);
  const sdc=mk(o.W,o.H),sd=sdc.getContext('2d',{willReadFrequently:true});if(o.side){const b=o.side,im=await load(b.src),t=mk(b.W,b.H),tc=t.getContext('2d'),td=tc.createImageData(b.W,b.H),g=U8(b.bg);for(let i=0;i<g.length;i++)td.data[4*i+3]=g[i]?0:255;tc.putImageData(td,0,0);const put=(c,i)=>{c.save();c.translate(o.cx,o.foot);c.scale(-b.k,b.k);c.drawImage(i,-b.zero,-b.foot);c.restore()},q=mk(o.W,o.H),qc=q.getContext('2d');put(qc,t);const Q=qc.getImageData(0,0,o.W,o.H).data,sm=new Uint8Array(o.W*o.H);for(let i=0;i<sm.length;i++)sm[i]=Q[4*i+3]>200?0:1;put(sd,im);patch(sd,o.sidePatches);bleed(sd,sm)}
  const N=2048,A=mk(4096,N),a=A.getContext('2d');a.fillStyle='#808080';a.fillRect(0,0,4096,N);a.imageSmoothingQuality='high';a.drawImage(src,0,0,1024,o.H*1024/o.W);a.drawImage(back,2048,0,1024,o.H*1024/o.W);if(o.side)a.drawImage(sdc,3072,0,1024,o.H*1024/o.W);
  // Face, 1024 square at (1024,0)
  const [x0,x1,yb,yt]=o.face.box,K=1024/(x1-x0),fx=x=>(x+o.cx),F=mk(1024,1024),f=F.getContext('2d');f.imageSmoothingQuality='high';f.fillStyle=o.face.skin;f.fillRect(0,0,1024,1024);
  for(const l of o.face.layers){if(l.kind==='svg'){f.drawImage(await svg(`<g transform="scale(1,-1)">${l.code}</g>`,1024,1024,`${x0} ${-yt} ${x1-x0} ${yt-yb}`),0,0,1024,1024);continue}
    const t=mk(1024,1024),c=t.getContext('2d'),P=p=>[(p[0]-o.cx-x0)*K,(p[1]-(o.foot-yt))*K];c.filter=`blur(${l.feather*K*.5}px)`;c.fillStyle='#000';c.beginPath();l.poly.forEach((p,i)=>i?c.lineTo(...P(p)):c.moveTo(...P(p)));c.fill();c.filter='none';c.globalCompositeOperation='source-in';c.imageSmoothingQuality='high';
    c.drawImage(src,x0+o.cx,o.foot-yt,x1-x0,yt-yb,0,0,1024,1024);f.drawImage(t,0,0)}
  a.drawImage(F,1024,0);
  for(const v of o.svgs){const i=v.i;if(i>=100){a.drawImage(await svg(v.code,1024,1024,`0 0 ${v.w} ${v.h}`),3072+i%2*512,Math.floor((i-100)/2)*512,512,512);continue}const X=i<8?1024+i%4*256:2048+(i-8)%8*256,Y=i<8?1024+Math.floor(i/4)*256:1536+Math.floor((i-8)/8)*256;a.drawImage(await svg(v.code,512,512,`0 0 ${v.w} ${v.h}`),X,Y,256,256)}
  for(const g of o.grads){const X=g.i%32*64,Y=1536+Math.floor(g.i/32)*256,G=a.createLinearGradient(0,Y+6,0,Y+250);g.colors.forEach((c,i)=>G.addColorStop(i/(g.colors.length-1),c));a.fillStyle=G;a.fillRect(X,Y,64,256);
    let r=7;for(let i=0;i<g.lines;i++){r=(r*73+31)%97;a.strokeStyle=g.dark;a.globalAlpha=.1+.12*(r%5)/5;a.lineWidth=1+(r%3)*.6;const x=X+4+56*((i+.5)/g.lines);a.beginPath();a.moveTo(x,Y+r%60);a.lineTo(x+(r%7-3),Y+256-r%90);a.stroke();a.globalAlpha=1}}
  // colour cells: left = plain, right = contact shade (darker, warmer, more of its own hue), bottom = warm flush. Must match rampAt in full.cjs.
  const deep=c=>{const v=[1,3,5].map((i,k)=>Math.pow(parseInt(c.slice(i,i+2),16)/255,1.5)*(o.aoTint||[.8,.68,.68])[k]*255);return 'rgb('+v.map(Math.round)+')'},ramp=(G,c0,c1)=>{G.addColorStop(0,c0);G.addColorStop(.32,c0);G.addColorStop(.86,c1);G.addColorStop(1,c1);return G};
  for(const g of o.grads)if(!g.lines){const X=g.i%32*64,Y=1536+Math.floor(g.i/32)*256;a.globalCompositeOperation='multiply';a.fillStyle=ramp(a.createLinearGradient(X,0,X+64,0),'#ffffff','#ab8f88');a.fillRect(X,Y,64,256);a.globalCompositeOperation='source-over'}
  o.solids.forEach((c,i)=>{const X=i%64*32,Y=1792+Math.floor(i/64)*32;a.fillStyle=ramp(a.createLinearGradient(X,0,X+32,0),c,deep(c));a.fillRect(X,Y,32,32);a.globalCompositeOperation='multiply';a.fillStyle=ramp(a.createLinearGradient(0,Y,0,Y+32),'#ffffff','#ffd0c4');a.fillRect(X,Y,32,32);a.globalCompositeOperation='source-over'});
  // Drawn lids: two cells with alpha, only for faces without F.eyes
  const B=mk(1024,256),b=B.getContext('2d');b.imageSmoothingQuality='high';let k=0;for(const c of o.decals){b.drawImage(await svg(c,512,512,'0 0 100 100'),k*512,0,512,256);k++}
  window.sheets={A,B};const th=mk(1024,512),tx=th.getContext('2d');tx.drawImage(A,0,0,1024,512);const td=tx.getImageData(0,0,1024,512).data;let ts='';for(let i=0;i<td.length;i+=32768)ts+=String.fromCharCode(...td.subarray(i,i+32768));return {w:1024,h:512,d:btoa(ts)}; // for mean colours of parts
}
function compose(m){ // print the used places of the painted sheet into the final one, each with a border of its own colours
  const {A,B}=window.sheets,c=document.createElement('canvas');c.width=m.SW;c.height=m.SH;const x=c.getContext('2d');x.fillStyle='#808080';x.fillRect(0,0,m.SW,m.SH);x.imageSmoothingQuality='high';
  for(const q of m.map){const kx=q.w0/q.w,ky=q.h0/q.h,P=q.P,l=Math.max(q.X+.5,q.x0-P*kx),r=Math.min(q.X+q.W-.5,q.x0+q.w0+P*kx),t=Math.max(q.Y+.5,q.y0-P*ky),b=Math.min(q.Y+q.H-.5,q.y0+q.h0+P*ky);
    x.drawImage(A,l,t,r-l,b-t,q.dx-P,q.dy-P,q.w+2*P,q.h+2*P);x.drawImage(A,l,t,r-l,b-t,q.dx+(l-q.x0)/kx,q.dy+(t-q.y0)/ky,(r-l)/kx,(b-t)/ky)}
  return {atlas:c.toDataURL('image/jpeg',.93).split(',')[1],decal:B.toDataURL('image/png').split(',')[1]};
}
async function shoot(b64,concept,m){ // review sheet
  const loader=new GLTFLoader();loader.register(p=>new VRMLoaderPlugin(p));const gl=await loader.parseAsync(Uint8Array.from(atob(b64),c=>c.charCodeAt(0)).buffer,''),v=gl.userData.vrm;
  const S=new T.Scene();S.add(gl.scene);if(!m.thumb)S.background=new T.Color(0xe4e6e8);const l=new T.DirectionalLight(0xffffff,Math.PI*.95);l.position.set(.6,1.4,3);S.add(l,new T.AmbientLight(0xffffff,.12));
  gl.scene.traverse(o=>o.frustumCulled=false);
  const h=v.humanoid,B=n=>h.getNormalizedBoneNode(n),pose=p=>{asDrawn(v);h.resetNormalizedPose();for(const [n,r] of Object.entries(p))B(n)?.rotation.set(...r);v.update(0);v.springBoneManager?.reset();for(let i=0;i<40;i++)v.update(1/40);if(p===A&&!m.thumb)asDrawn(v,m.drawn,/Leg|Foot/);S.updateMatrixWorld(true)};
  const A={leftUpperArm:[0,0,m.arm[0]],rightUpperArm:[0,0,-m.arm[0]],leftHand:[m.roll,0,0],rightHand:[m.roll,0,0],...Object.fromEntries(['Index','Middle','Ring','Little'].flatMap(f=>[['left',-1],['right',1]].flatMap(([s,k])=>[[s+f+'Proximal',[0,0,k*.3]],[s+f+'Intermediate',[0,0,k*.45]]]))),leftLowerArm:[0,0,m.arm[1]],rightLowerArm:[0,0,-m.arm[1]]};
  const r=window.R??=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:true}),cv=document.createElement('canvas'),x=cv.getContext('2d');
  const shot=(w,hh,az,el,c,span,dx,dy)=>{r.setSize(w,hh);const k=span/2,q=new T.OrthographicCamera(-k*w/hh,k*w/hh,k,-k,.001,30),d=6;q.position.set(c[0]+d*Math.sin(az)*Math.cos(el),c[1]+d*Math.sin(el),c[2]+d*Math.cos(az)*Math.cos(el));q.lookAt(...c);r.render(S,q);x.drawImage(r.domElement,dx,dy)};
  const ex=o=>{for(const e of ['blink','happy','aa','ih','ou','relaxed','sad','angry','surprised'])v.expressionManager.setValue(e,o[e]||0);v.update(0)};
  if(m.thumb){cv.width=640;cv.height=900;pose(A);shot(640,900,.3,.05,[0,m.total/2,0],Math.max(m.total,m.width*900/640)*1.06,0,0);return cv.toDataURL().split(',')[1]}
  const H=900,W=600;cv.width=W*5;cv.height=H+500+300;x.fillStyle='#e4e6e8';x.fillRect(0,0,cv.width,cv.height);
  const im=new Image();im.src='data:image/png;base64,'+concept;await im.decode();const span=im.height*m.scale,mid=[0,(m.foot-im.height/2)*m.scale,0],k=H/im.height;
  x.drawImage(im,W/2-m.cx*k,0,im.width*k,H);pose(A);ex({});shot(W,H,0,0,mid,span,W,0);shot(W,H,.65,.06,mid,span,W*2,0);shot(W,H,Math.PI/2,0,mid,span,W*3,0);shot(W,H,Math.PI*.93,.05,mid,span,W*4,0);
  const f=m.face,fc=[0,(f.top+f.chin)/2,f.z],fs=(f.top-f.chin)*1.75,n=500;const fk=n/(fs/m.scale);x.save();x.beginPath();x.rect(0,H,n,n);x.clip();x.drawImage(im,n/2-m.cx*fk,H+n/2-(m.foot-fc[1]/m.scale)*fk,im.width*fk,im.height*fk);x.restore();
  shot(n,n,0,0,fc,fs,n,H);shot(n,n,.6,0,fc,fs,n*2,H);shot(n,n,-1.05,0,fc,fs,n*3,H);shot(n,n,2.5,.2,fc,fs,n*4,H);shot(n,n,.2,.6,fc,fs*1.1,n*5,H);
  const y=H+n,q=300;[{blink:1},{blink:.5},{happy:1},{aa:1},{ou:1},{surprised:1}].forEach((e,i)=>{ex(e);shot(q,q,0,0,[0,fc[1]-(f.top-f.chin)*.12,f.z],fs*.62,q*i,y)});ex({});
  h.resetNormalizedPose();pose({});shot(600,q,0,0,mid,span*.62,q*6,y);
  pose({...A,leftUpperArm:[0,-.7,.35],leftLowerArm:[0,-1,0],rightUpperArm:[0,0,1.0],leftUpperLeg:[-.7,0,0],leftLowerLeg:[.8,0,0],head:[.1,.4,.1],spine:[0,.2,0]});shot(300,q,.35,.05,mid,span,q*8,y);shot(300,q,-.6,.05,mid,span,q*9,y);
  gl.scene.traverse(o=>{o.geometry?.dispose();[].concat(o.material||[]).forEach(m=>m.dispose())});return cv.toDataURL().split(',')[1];
}
async function views(b64,m,imgs){ // drawings beside renders and clay, plus silhouette overlap
  const loader=new GLTFLoader();loader.register(p=>new VRMLoaderPlugin(p));const gl=await loader.parseAsync(Uint8Array.from(atob(b64),c=>c.charCodeAt(0)).buffer,''),v=gl.userData.vrm,S=new T.Scene();S.add(gl.scene);gl.scene.traverse(o=>o.frustumCulled=false);
  const sun=new T.DirectionalLight(0xffffff,3),amb=new T.AmbientLight(0xffffff,.12);S.add(sun,sun.target,amb);const h=v.humanoid,pose=(a,b)=>{asDrawn(v);h.resetNormalizedPose();const R=(n,x,y,z)=>h.getNormalizedBoneNode(n).rotation.set(x,y,z);R('leftUpperArm',0,0,a);R('rightUpperArm',0,0,-a);R('leftLowerArm',0,0,b);R('rightLowerArm',0,0,-b);v.update(0);v.springBoneManager?.reset();for(let i=0;i<30;i++)v.update(1/40);asDrawn(v,m.drawn);S.updateMatrixWorld(true)};
  const r=window.R??=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:true}),W=560,H=840,cv=document.createElement('canvas');cv.width=W*6;cv.height=H*2+700;const x=cv.getContext('2d',{willReadFrequently:true}),span=m.H*m.scale,mid=(m.foot-m.H/2)*m.scale,k=H/m.H;x.fillStyle='#e4e6e8';x.fillRect(0,0,cv.width,cv.height);r.setSize(W,H);const info=[];
  const cam=az=>{const q=new T.OrthographicCamera(-span/2*W/H,span/2*W/H,span/2,-span/2,.01,30);q.position.set(8*Math.sin(az),mid,8*Math.cos(az));q.lookAt(0,mid,0);sun.position.set(5*Math.sin(az+.5),mid+4,5*Math.cos(az+.5));sun.target.position.set(0,mid,0);return q};
  const clay=new T.MeshStandardMaterial({color:0xb9b4ae,roughness:.85,side:T.DoubleSide}),L=[];gl.scene.traverse(o=>{if(o.isSkinnedMesh)L.push([o,o.material,o.geometry.groups.slice()])});
  const mode=c=>L.forEach(([o,mt,g])=>{o.geometry.clearGroups();if(c){o.material=clay;o.visible=!/^FaceDecal/.test(o.name);const M=[].concat(mt),q=g.find(z=>!M[z.materialIndex]?.isOutline);if(q)o.geometry.addGroup(q.start,q.count,0)}else{o.material=mt;o.visible=true;g.forEach(z=>o.geometry.addGroup(z.start,z.count,z.materialIndex))}});
  const mask=c=>{const d=c.getContext('2d').getImageData(0,0,W,H).data,o=new Uint8Array(W*H);for(let i=0;i<o.length;i++)o[i]=d[4*i+3]>128?1:0;return o};
  for(let i=0;i<3;i++){const az=[0,Math.PI/2,Math.PI][i],g=imgs[i];pose(...(i===1?[-1.45,0]:m.arm));const ref=document.createElement('canvas');ref.width=W;ref.height=H;
    if(g){const im=new Image();im.src=g.src;await im.decode();const t=document.createElement('canvas');t.width=im.width;t.height=im.height;const tc=t.getContext('2d');tc.drawImage(im,0,0);const D=tc.getImageData(0,0,im.width,im.height),bg=Uint8Array.from(atob(g.bg),c=>c.charCodeAt(0));for(let q=0;q<bg.length;q++)if(bg[q])D.data[4*q+3]=0;tc.putImageData(D,0,0);const c=ref.getContext('2d');c.setTransform(g.k*k,0,0,g.k*k,W/2,m.foot*k);c.drawImage(t,-g.cx,-g.foot)}
    x.drawImage(ref,i*2*W,0);const q=cam(az);mode(false);S.background=null;r.setClearAlpha(0);r.render(S,q);const rr=document.createElement('canvas');rr.width=W;rr.height=H;rr.getContext('2d').drawImage(r.domElement,0,0);x.drawImage(rr,(i*2+1)*W,0);
    const A=mask(ref),B=mask(rr);let I=0,U=0;const ov=x.createImageData(W,H);for(let z=0;z<A.length;z++){const a=A[z],b=B[z];if(a&&b)I++;if(a||b)U++;const c=a&&b?[150,155,160]:a?[230,60,60]:b?[50,110,235]:[228,230,232];ov.data.set([...c,255],4*z)}if(g){x.putImageData(ov,i*2*W,H);info.push((I/U).toFixed(3))}else info.push('-');
    mode(true);r.render(S,q);x.fillStyle='#e4e6e8';x.fillRect((i*2+1)*W,H,W,H);x.drawImage(r.domElement,(i*2+1)*W,H)}
  // head close-ups: side drawing, model side (textured, clay), 3/4 (textured, clay), clay front
  if(m.face){const f=m.face,n=560,hh=700,c=[0,(f.top+f.chin)/2,f.z],sp=(f.top-f.chin)*1.75,kk=hh/(sp/m.scale);pose(...m.arm);r.setSize(n,hh);S.background=null;const g=imgs[1]||imgs[0];if(g){const im=new Image();im.src=g.src;await im.decode();x.save();x.beginPath();x.rect(0,H*2,n,hh);x.clip();x.setTransform(g.k*kk,0,0,g.k*kk,n/2+(imgs[1]?c[2]/m.scale*kk:0),H*2+hh/2+c[1]/m.scale*kk);x.drawImage(im,-g.cx,-g.foot);x.restore()}
    [[Math.PI/2,0],[Math.PI/2,1],[Math.PI/4,0],[Math.PI/4,1],[0,1]].forEach(([az,cl],i)=>{const q=new T.OrthographicCamera(-sp/2*n/hh,sp/2*n/hh,sp/2,-sp/2,.01,30);q.position.set(c[0]+8*Math.sin(az),c[1],c[2]+8*Math.cos(az));q.lookAt(...c);sun.position.set(5*Math.sin(az+.5),c[1]+3,5*Math.cos(az+.5));sun.target.position.set(...c);sun.target.updateMatrixWorld();mode(!!cl);r.render(S,q);x.fillStyle='#e4e6e8';x.fillRect((i+1)*n,H*2,n,hh);x.drawImage(r.domElement,(i+1)*n,H*2)})}
  gl.scene.traverse(o=>o.geometry?.dispose());return [cv.toDataURL().split(',')[1],info];
}
async function open(){
  const code=bundle("window.T=T;window.paint="+paint+";window.compose="+compose+";window.shoot="+shoot+";window.views="+views),b=await launch();
  return {close:()=>b.close(),page:async()=>{const p=await b.newPage();await p.route(/^https?:/,r=>r.abort());p.on('pageerror',e=>console.error('page:',e.message));p.on('console',m=>{if(m.type()==='error')console.error('page:',m.text())});await p.addScriptTag({content:code});return p}};
}
module.exports={open};
