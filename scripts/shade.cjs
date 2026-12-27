'use strict';
// Contact shade for full.cjs: how much of the sky every vertex loses to nearby cloth, hair or skin in the rest pose (ambient occlusion with a short reach).
// The result moves the vertex along the shade ramp of its own colour (see the colour cells in fbrowser.cjs paint), so it needs no extra texture, no extra UV borders and stays clean at 512 px.
// Settings, all optional:
//   F.cfg.ao = false | {dist: reach as a share of the height (.034), strength: 1, from: .14, to: .74 (tone curve)}
//   part option  ao: false | {strength, cast: true|false}   lineW: 0 | .6 | 1 | 1.4 (outline width class)   line: 'hair'|'skin'|'a'|'b' (outline colour group)
//   F.shade({cast:[/Skirt/],hush:[/Tail/],off:[/Iris/],strength:[[/Head/,.5]],lineW:[[/Bow/,.6]]}) sets the same from one place (parts/trim.cjs).
// Hanging faces (spring bones) shade only their own family, so no shadow of their shape stays behind on the cloth below; parts authored in T-pose space (sleeves) do shade the arm inside them.
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads');
// ---- bounding volume tree over triangles, arrays only (shared with the workers) ----
function tree(P,n){const id=new Int32Array(new SharedArrayBuffer(4*n)),C=new Float32Array(3*n);for(let i=0;i<n;i++){id[i]=i;for(let k=0;k<3;k++)C[3*i+k]=(P[9*i+k]+P[9*i+3+k]+P[9*i+6+k])/3}
  const B=[],L=[],go=(a,b)=>{const me=L.length/2;L.push(0,0);const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],cl=[1e9,1e9,1e9],ch=[-1e9,-1e9,-1e9];for(let i=a;i<b;i++){const t=id[i];for(let k=0;k<3;k++){for(let v=0;v<3;v++){const x=P[9*t+3*v+k];if(x<lo[k])lo[k]=x;if(x>hi[k])hi[k]=x}const c=C[3*t+k];if(c<cl[k])cl[k]=c;if(c>ch[k])ch[k]=c}}
    for(let k=0;k<3;k++)B[6*me+k]=lo[k];for(let k=0;k<3;k++)B[6*me+3+k]=hi[k];const ax=[0,1,2].reduce((m,k)=>ch[k]-cl[k]>ch[m]-cl[m]?k:m,0);if(b-a<=4||ch[ax]-cl[ax]<1e-6){L[2*me]=-(b-a);L[2*me+1]=a;return me}
    const s=id.subarray(a,b);s.sort((p,q)=>C[3*p+ax]-C[3*q+ax]);const m=(a+b)>>1;L[2*me]=go(a,m);L[2*me+1]=go(m,b);return me};go(0,n);
  const share=(T,a)=>{const s=new T(new SharedArrayBuffer(a.length*4));s.set(a);return s};return {id,B:share(Float32Array,B),L:share(Int32Array,L)}}
const st=new Int32Array(128);
// nearest hit within max; ok(tri) filters occluders
function cast(T,P,ox,oy,oz,dx,dy,dz,max,ok){const {id,B,L}=T,ix=1/(dx||1e-9),iy=1/(dy||1e-9),iz=1/(dz||1e-9);let best=max,sp=0;st[sp++]=0;while(sp){const n=st[--sp],b=6*n;let a=(B[b]-ox)*ix,c=(B[b+3]-ox)*ix,lo=a<c?a:c,hi=a<c?c:a;a=(B[b+1]-oy)*iy;c=(B[b+4]-oy)*iy;if(a>c){const t=a;a=c;c=t}if(a>lo)lo=a;if(c<hi)hi=c;a=(B[b+2]-oz)*iz;c=(B[b+5]-oz)*iz;if(a>c){const t=a;a=c;c=t}if(a>lo)lo=a;if(c<hi)hi=c;if(hi<0||lo>hi||lo>best)continue;
    if(L[2*n]>0){st[sp++]=L[2*n];st[sp++]=L[2*n+1];continue}
    for(let i=L[2*n+1],e=i-L[2*n];i<e;i++){const t=id[i],q=9*t,x0=P[q],y0=P[q+1],z0=P[q+2],ax=P[q+3]-x0,ay=P[q+4]-y0,az=P[q+5]-z0,bx=P[q+6]-x0,by=P[q+7]-y0,bz=P[q+8]-z0,hx=dy*bz-dz*by,hy=dz*bx-dx*bz,hz=dx*by-dy*bx,d=ax*hx+ay*hy+az*hz;if(d>-1e-9&&d<1e-9)continue;const f=1/d,sx=ox-x0,sy=oy-y0,sz=oz-z0,u=f*(sx*hx+sy*hy+sz*hz);if(u<0||u>1)continue;const kx=sy*az-sz*ay,ky=sz*ax-sx*az,kz=sx*ay-sy*ax,v=f*(dx*kx+dy*ky+dz*kz);if(v<0||u+v>1)continue;const r=f*(bx*kx+by*ky+bz*kz);if(r>1e-4&&r<best&&ok(t))best=r}}
  return best}
const RAYS=(()=>{const n=30,o=[];for(let i=0;i<n;i++){const u=(i+.5)/n,r=Math.sqrt(u),a=i*2.399963;o.push([r*Math.cos(a),r*Math.sin(a),Math.sqrt(1-u)])}return o})();
// tri flags: fam (family that always shades itself), free (1 = hanging: shades only its family)
function occlude(w,from,to,out){const {T,P,fam,free,S,dist}=w;for(let i=from;i<to;i++){const s=8*i,f=S[s+6];if(f<0){out[i]=0;continue}let nx=S[s+3],ny=S[s+4],nz=S[s+5];const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;const g=Math.abs(ny)<.9?[0,1,0]:[1,0,0];let tx=g[1]*nz-g[2]*ny,ty=g[2]*nx-g[0]*nz,tz=g[0]*ny-g[1]*nx;const m=Math.hypot(tx,ty,tz);tx/=m;ty/=m;tz/=m;const bx=ny*tz-nz*ty,by=nz*tx-nx*tz,bz=nx*ty-ny*tx,ok=t=>!free[t]||fam[t]===f;
    const ox=S[s]+nx*1.1,oy=S[s+1]+ny*1.1,oz=S[s+2]+nz*1.1;let a=0,W=0;for(const [x,y,z] of RAYS){const dx=tx*x+bx*y+nx*z,dy=ty*x+by*y+ny*z,dz=tz*x+bz*y+nz*z,k=Math.max(.2,.65+.6*dy),h=cast(T,P,ox,oy,oz,dx,dy,dz,dist,ok);W+=k;if(h<dist)a+=k*(1-h/dist)}out[i]=a/W}}
if(!isMainThread&&workerData?.bake){const w=workerData.w,m=w.out.length;for(;;){const a=Atomics.add(w.next,0,2000);if(a>=m)break;occlude(w,a,Math.min(m,a+2000),w.out)}parentPort.postMessage(1);return}


// verts: [{q position, n normal, fam, ao strength, small}], tris: [{v:[i,i,i], fam, free, cast}] -> per vertex 0..1
async function shade(verts,tris,{height,ao}){
  const A={dist:.034,strength:1,from:.14,to:.74,...ao},n=tris.length,P=new Float32Array(new SharedArrayBuffer(36*n)),fam=new Int32Array(new SharedArrayBuffer(4*n)),free=new Uint8Array(new SharedArrayBuffer(n)),F=new Map,id=f=>{if(!F.has(f))F.set(f,F.size);return F.get(f)};
  tris.forEach((t,i)=>{t.v.forEach((k,c)=>P.set(verts[k].q,9*i+3*c));fam[i]=id(t.fam);free[i]=t.free||t.cast===false?1:0});
  const S=new Float32Array(new SharedArrayBuffer(32*verts.length));verts.forEach((v,i)=>S.set([...v.q,...v.n,v.ao?id(v.fam):-1,0],8*i));
  const T=tree(P,n),m=verts.length,out=new Float32Array(new SharedArrayBuffer(4*m)),w={T,P,fam,free,S,dist:A.dist*height,out,next:new Int32Array(new SharedArrayBuffer(4))};
  if(m<3000)occlude(w,0,m,out);else await Promise.all(Array.from({length:Math.min(8,Math.ceil(m/4000))},()=>new Promise((ok,no)=>{const x=new Worker(__filename,{workerData:{bake:true,w}});x.on('message',ok);x.on('error',no)})));
  // one light smoothing along the surface, then the tone curve
  const s=new Float32Array(m),k=new Float32Array(m);for(const t of tris)for(let a=0;a<3;a++)for(let b=1;b<3;b++){s[t.v[a]]+=out[t.v[(a+b)%3]];k[t.v[a]]++}
  return verts.map((v,i)=>{const o=k[i]?out[i]*.6+.4*s[i]/k[i]:out[i],t=Math.max(0,Math.min(1,(o-A.from)/(A.to-A.from)));return Math.min(1,t*t*(3-2*t)*A.strength*v.ao)})}
module.exports={shade};
