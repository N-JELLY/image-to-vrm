'use strict';
// Plain geometry helpers: triangles are [colour,a,b,c]. +Y up, +Z front, +X = the character's own left.
const sub=(a,b)=>a.map((x,i)=>x-b[i]),add=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,s)=>a.map(x=>x*s);
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
const norm=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)};
const lerp=(a,b,t)=>Array.isArray(a)?a.map((x,i)=>x+(b[i]-x)*t):a+(b-a)*t;
const rad=d=>d*Math.PI/180;

const r2=p=>p.map(x=>Math.round(x*100)/100);
const area=(a,b,c)=>Math.hypot(...cross(sub(b,a),sub(c,a)));
// Drop slivers and orient closed shapes outwards by signed volume.
function finish(tris,closed=true){
  if(!tris.flat(2).every(x=>typeof x==='string'||Number.isFinite(x)))throw Error('Non-finite geometry');
  let out=tris.map(([c,...p])=>[c,...p.map(r2)]).filter(([,a,b,c])=>area(a,b,c)>.02);
  if(closed){
    const o=out[0][1],vol=out.reduce((s,[,a,b,c])=>s+dot(sub(a,o),cross(sub(b,o),sub(c,o))),0);
    if(vol<0)out=out.map(([k,a,b,c])=>[k,a,c,b]);
  }
  return out;
}
const pick=(c,...a)=>typeof c==='function'?c(...a):c;
function quads(P,color,wrapU,wrapV){
  const out=[],nu=P.length,nv=P[0].length;
  for(let i=0;i<(wrapU?nu:nu-1);i++)for(let j=0;j<(wrapV?nv:nv-1);j++){
    const a=P[i][j],b=P[(i+1)%nu][j],c=P[(i+1)%nu][(j+1)%nv],d=P[i][(j+1)%nv],k=pick(color,i,j);
    out.push([k,a,b,c],[k,a,c,d]);
  }
  return out;
}
// Ellipsoid, optionally cut by an elevation range (degrees) and capped flat.
function ball(c,r,color,{seg=14,rings=8,from=-90,to=90}={}){
  r=Array.isArray(r)?r:[r,r,r];
  const P=[];
  for(let i=0;i<seg;i++){P.push([]);for(let j=0;j<=rings;j++){
    const az=i/seg*2*Math.PI,el=rad(lerp(from,to,j/rings));
    P[i].push([c[0]+r[0]*Math.cos(el)*Math.sin(az),c[1]+r[1]*Math.sin(el),c[2]+r[2]*Math.cos(el)*Math.cos(az)]);
  }}
  const t=quads(P,color,true,false);
  for(const [j,cut,s] of [[0,from>-90,-1],[rings,to<90,1]])if(cut){
    const m=[c[0],P[0][j][1],c[2]];
    for(let i=0;i<seg;i++){const a=P[i][j],b=P[(i+1)%seg][j];t.push(s<0?[pick(color,i,0),m,b,a]:[pick(color,i,rings-1),m,a,b])}
  }
  return finish(t);
}
// Surface of revolution about +Y from [radius,y] profile (bottom outside -> top). Closed when it starts and ends at radius 0.
function lathe(c,profile,color,{seg=20,sx=1,sz=1,wave=null}={}){
  const P=[];
  for(let i=0;i<seg;i++){const a=i/seg*2*Math.PI;P.push(profile.map(([r,y],j)=>{
    const [dr,dy]=wave?wave(a,j):[0,0];
    return [c[0]+(r+dr)*Math.sin(a)*sx,c[1]+y+dy,c[2]+(r+dr)*Math.cos(a)*sz]}))}
  return finish(quads(P,color,true,false));
}
// Tapered tube through points. radii: number, or array per point; each entry may be [wide,thin].
function tube(pts,radii,color,{seg=8,up=[0,1,0],caps=true,closed=false}={}){
  const n=pts.length,P=Array.from({length:seg},()=>[]);let u=null;
  for(let i=0;i<n;i++){
    const a=closed?pts[(i+n-1)%n]:pts[Math.max(0,i-1)],b=closed?pts[(i+1)%n]:pts[Math.min(n-1,i+1)];
    const t=norm(sub(b,a));let base=u||up;
    let s=cross(base,t);if(Math.hypot(...s)<.05)s=cross([0,0,1],t);if(Math.hypot(...s)<.05)s=cross([1,0,0],t);
    s=norm(s);u=norm(cross(t,s));
    let r=Array.isArray(radii)&&!(radii.length===2&&n!==2)?radii[i]:radii;r=Array.isArray(r)?r:[r,r];
    for(let k=0;k<seg;k++){const q=k/seg*2*Math.PI;P[k].push(add(pts[i],add(mul(s,r[0]*Math.cos(q)),mul(u,r[1]*Math.sin(q)))))}
  }
  const t=quads(P,(k,i)=>pick(color,i,k),true,closed);
  if(!closed&&caps)for(let k=0;k<seg;k++){const l=(k+1)%seg;
    t.push([pick(color,0,k),pts[0],P[l][0],P[k][0]],[pick(color,n-2,k),pts[n-1],P[k][n-1],P[l][n-1]])}
  return finish(t);
}
function curve(ctrl,n=8){ // Catmull-Rom
  const out=[],p=[ctrl[0],...ctrl,ctrl.at(-1)];
  for(let s=0;s<ctrl.length-1;s++)for(let i=0;i<(s===ctrl.length-2?n+1:n);i++){
    const t=i/n,[a,b,c,d]=p.slice(s,s+4);
    out.push(b.map((_,k)=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)));
  }
  return out;
}
const taper=(n,a,b,p=1)=>Array.from({length:n},(_,i)=>lerp(a,b,Math.pow(i/(n-1),p)));
const ring=(c,r,n=20,plane='xy')=>Array.from({length:n},(_,i)=>{const a=i/n*2*Math.PI,[x,y]=Array.isArray(r)?r:[r,r],u=x*Math.cos(a),v=y*Math.sin(a);
  return add(c,plane==='xy'?[u,v,0]:plane==='xz'?[u,0,v]:[0,u,v])});
const torus=(c,r,w,color,o={})=>tube(ring(c,r,o.n||20,o.plane||'xy'),w,color,{seg:o.seg||6,closed:true,up:o.plane==='xz'?[0,1,0]:o.plane==='yz'?[1,0,0]:[0,0,1]});
function ears2d(poly){ // ear clipping
  const idx=poly.map((_,i)=>i),out=[],cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  let A=0;poly.forEach((p,i)=>{const q=poly[(i+1)%poly.length];A+=p[0]*q[1]-q[0]*p[1]});
  if(A<0)idx.reverse();
  let guard=2000;
  while(idx.length>3&&guard--){let done=false;
    for(let i=0;i<idx.length;i++){const a=idx[(i+idx.length-1)%idx.length],b=idx[i],c=idx[(i+1)%idx.length];
      if(cr(poly[a],poly[b],poly[c])<=1e-9)continue;
      if(idx.some(k=>k!==a&&k!==b&&k!==c&&cr(poly[a],poly[b],poly[k])>=0&&cr(poly[b],poly[c],poly[k])>=0&&cr(poly[c],poly[a],poly[k])>=0))continue;
      out.push([a,b,c]);idx.splice(i,1);done=true;break}
    if(!done)break}
  out.push(idx.slice(0,3));return {tris:out,order:A<0?poly.map((_,i)=>i).reverse():poly.map((_,i)=>i)};
}
// Extrude a 2D outline by depth around z=0 (front +z). bulge puffs the front centre.
function plate(poly,depth,color,side=color){
  const {tris,order}=ears2d(poly),f=i=>[...poly[i],depth/2],b=i=>[...poly[i],-depth/2],t=[];
  for(const [i,j,k] of tris)t.push([color,f(i),f(j),f(k)],[side,b(i),b(k),b(j)]);
  order.forEach((i,n)=>{const j=order[(n+1)%order.length];t.push([side,b(i),b(j),f(j)],[side,b(i),f(j),f(i)])});
  return finish(t);
}
const star=(n,R,r,rot=90)=>Array.from({length:2*n},(_,i)=>{const a=rad(rot+i*180/n),q=i%2?r:R;return [q*Math.cos(a),q*Math.sin(a)]});
const disc=(R,n=16,ry=R)=>Array.from({length:n},(_,i)=>{const a=i/n*2*Math.PI;return [R*Math.cos(a),ry*Math.sin(a)]});
const heart=s=>[[0,-1],[.55,-.45],[.98,.12],[.9,.55],[.55,.75],[.2,.62],[0,.35],[-.2,.62],[-.55,.75],[-.9,.55],[-.98,.12],[-.55,-.45]].map(p=>mul(p,s));
const petal=(L,W)=>[[0,0],[W*.35,L*.25],[W*.5,L*.6],[W*.28,L*.92],[0,L],[-W*.28,L*.92],[-W*.5,L*.6],[-W*.35,L*.25]];
function gear(n,R,r){const o=[];for(let i=0;i<n;i++)for(const [f,q] of [[-.28,r],[-.18,R],[.18,R],[.28,r]]){const a=(i+f)/n*2*Math.PI;o.push([q*Math.cos(a),q*Math.sin(a)])}return o}
function box(c,s,color){const [x,y]=mul(s,.5);return move(plate([[-x,-y],[x,-y],[x,y],[-x,y]],s[2],color),c)}

const map=(t,f)=>t.map(([c,...p])=>[c,...p.map(f)]);
const move=(t,d)=>finish(map(t,p=>add(p,d)),false);
const scale=(t,s,o=[0,0,0])=>finish(map(t,p=>p.map((x,i)=>o[i]+(x-o[i])*(Array.isArray(s)?s[i]:s))),true);
function rot(t,[rx=0,ry=0,rz=0],o=[0,0,0]){
  const [a,b,c]=[rx,ry,rz].map(rad);
  return finish(map(t,p=>{let [x,y,z]=sub(p,o);
    [x,y]=[x*Math.cos(c)-y*Math.sin(c),x*Math.sin(c)+y*Math.cos(c)];
    [y,z]=[y*Math.cos(a)-z*Math.sin(a),y*Math.sin(a)+z*Math.cos(a)];
    [x,z]=[x*Math.cos(b)+z*Math.sin(b),-x*Math.sin(b)+z*Math.cos(b)];
    return add([x,y,z],o)}),false);
}
const flip=t=>t.map(([k,a,b,c])=>{const m=p=>[-p[0],p[1],p[2]];return [k,m(a),m(c),m(b)]});
const both=t=>[...t,...flip(t)];
// Push only the listed edges of a UV polygon outward, so painted boundaries stay exactly on the design line.
function place(t,{p,n},{roll=0,lift=0}={}){
  let x=cross([0,1,0],n);x=Math.hypot(...x)<.05?[1,0,0]:norm(x);const y=cross(n,x),q=rad(roll),o=add(p,mul(n,lift));
  return finish(map(t,([a,b,c])=>{const u=a*Math.cos(q)-b*Math.sin(q),v=a*Math.sin(q)+b*Math.cos(q);
    return o.map((k,i)=>k+x[i]*u+y[i]*v+n[i]*c)}),false);
}

const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(lerp(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),t)).toString(16).padStart(2,'0')).join('');
let paintGroup=0;const paintOf=new Map();
module.exports={mix,ball,lathe,tube,curve,taper,ring,torus,plate,star,disc,heart,petal,gear,box,move,scale,rot,flip,both,place,map,lerp,add,sub,mul,norm,rad};
