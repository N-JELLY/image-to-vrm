'use strict';
// node eyesidecheck.cjs [--root folder] slug... : does the eye look friendly from the side? No browser: head, white and iris are drawn from the character's parts (hair and lashes left out), both eyes, at 90, 75, 60 degrees.
//   white before the iris: white seen in front of the front edge of the iris, % of the seen iris. In drawings 0 at 90 degrees. Limits 2 / 4 / 14 %
//   iris whole: share of the iris that the lids leave free, against the same share from the front. Limit 85 % at 90 degrees
//   iris leans: middle of its upper against middle of its lower end, degrees (+ = the lower end stands forward). Drawings: 0 to -4. Limit +2.5 / -6 at 90 degrees
//   inner corner: how far the inner corner of the opening stands in front of the skin at the middle of the iris, % of half the head width. Much = rim and lash run on toward the nose (client: "the hole of the eye is pulled toward the nose"). Limit 8. Cure: F.eyeSeat
const {character}=require('./lib.cjs');
const N=420,lum=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
let bad=0;for(const slug of process.argv.slice(2)){const lg=console.log,wn=console.warn;let F;console.log=console.warn=()=>{};try{F=character(slug)}finally{console.log=lg;console.warn=wn}
  if(!F.face.eyes?.length){lg(slug,'no F.eyes');continue}const w=F.H.w,mm=127.2/w,sk=lum(typeof F.face.skin==='string'?F.face.skin:'#ffe5d5');
  // a face of the white counts as white unless its colour is near the skin (the thickness of the lid)
  const white=f=>typeof f.m!=='string'||f.m[0]!=='#'||lum(f.m).reduce((a,v,i)=>a+Math.abs(v-sk[i]),0)>60&&Math.min(...lum(f.m))>170;
  const run=(e,az)=>{const n=e.s>0?'L':'R',a=az/57.2958,D=[Math.sin(a)*e.s,Math.cos(a)],R=[Math.cos(a)*e.s,-Math.sin(a)],xs=[...e.T,...e.B].map(p=>p[0]),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(e.yt+e.yb)/2,cz=e.pivot[2]+30,sp=(e.yt-e.yb)*1.5,k=N/sp,
      // for her right eye the picture is turned over, so that the nose is always on the left
      pr=p=>[((p[0]-cx)*R[0]+(p[2]-cz)*R[1])*k+N/2,(cy-p[1])*k+N/2,(p[0]-cx)*D[0]+(p[2]-cz)*D[1]];
    const Z=new Float32Array(N*N).fill(-1e9),I=new Uint8Array(N*N),A=new Uint8Array(N*N),draw=(fs,id,alone)=>{for(const f of fs){const v=id===2&&!white(f)?1:id,P=f.c.map(c=>pr(c.p));for(let t=1;t<P.length-1;t++){const [p,q,r]=[P[0],P[t],P[t+1]],d=(q[0]-p[0])*(r[1]-p[1])-(r[0]-p[0])*(q[1]-p[1]);if(Math.abs(d)<1e-6)continue;
      const x0=Math.max(0,Math.floor(Math.min(p[0],q[0],r[0]))),x1=Math.min(N-1,Math.ceil(Math.max(p[0],q[0],r[0]))),y0=Math.max(0,Math.floor(Math.min(p[1],q[1],r[1]))),y1=Math.min(N-1,Math.ceil(Math.max(p[1],q[1],r[1])));
      for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const b=((x+.5-p[0])*(r[1]-p[1])-(r[0]-p[0])*(y+.5-p[1]))/d,c=((q[0]-p[0])*(y+.5-p[1])-(x+.5-p[0])*(q[1]-p[1]))/d;if(b<0||c<0||b+c>1)continue;const j=y*N+x;if(id===3)A[j]=1;const z=p[2]+b*(q[2]-p[2])+c*(r[2]-p[2]);if(z>Z[j]){Z[j]=z;I[j]=v}}}}};
    const part=q=>F.parts.find(p=>p.name===q)?.faces||[];draw(part('Head'),1);draw(part('EyeWhite'+n),2);draw(part('Iris'+n),3);
    let vis=0,all=0,before=0;const front=Array(N).fill(null),mid=Array(N).fill(null);for(let y=0;y<N;y++){let m=null,s=0,c=0;for(let x=0;x<N;x++){const j=y*N+x;if(A[j]){all++;s+=x;c++}if(I[j]===3){vis++;m??=x}}front[y]=m;if(c)mid[y]=s/c}
    const Y=front.map((v,y)=>v===null?-1:y).filter(y=>y>=0),near=y=>front[y]??front[Y.reduce((a,b)=>Math.abs(b-y)<Math.abs(a-y)?b:a,Y[0])];for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(I[y*N+x]===2&&x<near(y))before++;
    const M=mid.map((v,y)=>v===null?null:[y,v]).filter(Boolean),q=Math.floor(M.length*.1),u=M[q],l=M.at(-1-q),lean=Math.atan2(u[1]-l[1],l[0]-u[0])*57.2958;return {before:before/vis*100,mm2:before/k/k*mm*mm,free:vis/all,lean}};
  let F0=0;const R=[];for(const az of [90,75,60]){const q=F.face.eyes.map(e=>{const r=run(e,az),f=run(e,0);return {...r,whole:r.free/f.free*100}}),mx=k=>Math.max(...q.map(r=>r[k])),mn=k=>Math.min(...q.map(r=>r[k]));R.push({az,before:mx('before'),mm2:mx('mm2'),whole:mn('whole'),lean:q.reduce((a,b)=>Math.abs(b.lean)>Math.abs(a.lean)?b:a).lean})}
  const lim={90:2,75:4,60:14},f=[];for(const r of R){if(r.before>lim[r.az])f.push('white before the iris at '+r.az);if(r.az===90&&r.whole<85)f.push('iris cut by the lids at 90');if(r.az===90&&(r.lean>2.5||r.lean<-6))f.push(r.lean>0?'iris leans out over the lower lid at 90 (drawings: upright; F.eyeSide({lean:0}) and F.eyeRim())':'iris leans back at 90')}
  const ZH=F.on('Head'),inn=Math.max(...F.face.eyes.map(e=>{const a=e.T.reduce((m,p)=>Math.abs(p[0]-F.H.cxo)<Math.abs(m[0]-F.H.cxo)?p:m);return (ZH(a[0],a[1])-ZH(F.H.cxo+e.s*e.iris.x,e.iris.y))/w*100}));if(inn>8)f.push('inner corner of the eye pulled toward the nose (F.eyeSeat)');
  if(f.length)bad++;lg(`${slug.padEnd(8)} ${f.length?'FAIL':'ok  '} ${R.map(r=>`${r.az} deg: white before the iris ${r.before.toFixed(1)} % (${r.mm2.toFixed(0)} mm2), iris whole ${r.whole.toFixed(0)} %, leans ${r.lean.toFixed(0)}`).join(' | ')} | inner corner ${inn.toFixed(1)} % before the iris (<=8)${f.length?' >> '+f.join(', '):''}`)}
process.exitCode=bad?1:0;
