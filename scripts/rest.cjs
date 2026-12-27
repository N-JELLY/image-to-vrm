'use strict';
// The rest pose of every avatar is a NEUTRAL T-POSE, whatever the drawing shows: arms straight out, legs straight down, feet forward, fingers straight.
// Animations turn the bones away from the rest pose. Legs drawn apart would stay apart by the same angle in every motion, toes drawn outward would stay outward.
// Characters are still written in the pose of the drawing; the builder turns limbs into the T-pose with the inverse of the skinning. Seen from the side the natural bend of the knee stays (market avatars: thigh about 1 deg forward, shin 2-4 deg back).
// Skirts and coats do not hang on the leg bones: they keep the drawn form.
const rz=t=>{const c=Math.cos(t),s=Math.sin(t);return [[c,-s,0],[s,c,0],[0,0,1]]},ry=t=>{const c=Math.cos(t),s=Math.sin(t);return [[c,0,s],[0,1,0],[-s,0,c]]};
const ap=(R,p)=>R.map(r=>r[0]*p[0]+r[1]*p[1]+r[2]*p[2]),mm=(A,B)=>A.map(r=>[0,1,2].map(j=>r[0]*B[0][j]+r[1]*B[1][j]+r[2]*B[2][j]));
const sub=(a,b)=>a.map((v,i)=>v-b[i]),add=(a,b)=>a.map((v,i)=>v+b[i]);
// one leg: turns (radians) and T-pose places of its joints; drop = how much further down the ankle is than in the drawing
// apart (cfg.apart, drawing px): both legs go outward side by side, still straight; for wide shoes or trousers that would run into each other when the legs are straight (restcheck.cjs names the number)
function legRest(J,s,apart=0){const [a,k,n,t]=['leg','knee','ankle','toe'].map(q=>J(q,s)),down=(p,q)=>{const d=sub(q,p);return Math.PI/-2-Math.atan2(d[1],d[0])},w=x=>Math.atan2(Math.sin(x),Math.cos(x)),t1=w(down(a,k)),t2=w(down(k,n)),d=sub(t,n),t3=-Math.atan2(d[0],d[2]);
  const R=[rz(t1),rz(t2),ry(t3)],K=add(a,ap(R[0],sub(k,a))),N=add(K,ap(R[1],sub(n,k))),O=add(N,ap(R[2],d));return {t:[t1,t2,t3],R,o:[a,k,n,t],q:[a,K,N,O].map(p=>[p[0]+s*apart,p[1],p[2]]),drop:n[1]-N[1]}}
const lift=J=>Math.max(legRest(J,1).drop,legRest(J,-1).drop); // the whole figure goes up by this, so that the soles stand on the floor again
const rotTo=(a,b)=>{const v=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],c=a[0]*b[0]+a[1]*b[1]+a[2]*b[2],k=1/(1+c),[x,y,z]=v;return [[x*x*k+c,x*y*k-z,x*z*k+y],[y*x*k+z,y*y*k+c,y*z*k-x],[z*x*k-y,z*y*k+x,z*z*k+c]]};
// the hand: straight out, palm down
const handTurn=(F,s)=>{const d=sub(F.j('handEnd',s),F.j('wrist',s)),l=Math.hypot(...d),R=rotTo(d.map(v=>v/l),[s,0,0]),a=(F.handRoll||0)*Math.PI/180,c=Math.cos(a),q=Math.sin(a);return [R[0],R[1].map((x,k)=>x*c-R[2][k]*q),R[1].map((x,k)=>x*q+R[2][k]*c)]};
// a finger (not the thumb): turn about Z that makes it level in the T-pose
const fingerTurn=(F,s,name)=>{const g=F.fingers?.[(s>0?'left':'right')+name];if(!g||name==='Thumb')return 0;const d=ap(handTurn(F,s),sub(g[1],g[0]));return -s*Math.atan2(d[1],s*d[0])};
// The pose of the drawing again, for pictures beside the drawing: turns of the normalized bones as quaternions, and how far the hips go down
function drawn(F){const q={},z=t=>[0,0,Math.sin(t/2),Math.cos(t/2)],y=t=>[0,Math.sin(t/2),0,Math.cos(t/2)],mul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
  for(const [s,S] of [[1,'left'],[-1,'right']]){const {t:[a,b,c]}=legRest(F.j,s);q[S+'UpperLeg']=z(-a);q[S+'LowerLeg']=z(a-b);q[S+'Foot']=mul(z(b),y(-c));for(const n of ['Index','Middle','Ring','Little']){const t=fingerTurn(F,s,n);if(t)q[S+n+'Proximal']=z(-t)}}
  return {q,drop:lift(F.j)*F.cfg.height/F.H.top}}
module.exports={legRest,lift,handTurn,fingerTurn,drawn,rz,ry,ap,mm};
