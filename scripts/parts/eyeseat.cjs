'use strict';
// F.eyeSeat(o): the eye sits in the face instead of being pulled round it toward the nose. Call it before F.head (after F.lowerFace, F.facePads).
// Why: the front of a head is round. The inner corner of the eye lies near the nose, so it stands far IN FRONT of the iris (10-19 % of half the head width). From 45-90 deg the rim of the
//   opening and the front end of the lash then run on toward the nose, away from the iris, with a wedge of eyelid between them. In a side drawing the eye ends where the iris ends.
// What it does: from the middle of the iris inward to the inner corner the skin stays nearly as deep as the iris (`keep` = share of the old rise that is left), then it climbs to the bridge in one soft slope.
//   Depth only: the front view, the line of the profile (x = 0) and everything outside the middle of the iris stay as they were.
// Afterwards, last of all (after F.lineShell): F.eyeSeat.quiet() takes the outline off the skin beside the nose, which is steeper now and would draw scratches there
// o: inner = |x| of the innermost point of opening AND lash · iris = |x| of the middle of the iris · y:[lowest, highest point of the eye with lash] · keep .4 · foot .05 half head widths: inside this |x| from the middle nothing moves (back of the nose) · fade [.32,.3] half head widths: how far below and above the eye it runs out
const S=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)},lerp=(a,b,t)=>a+(b-a)*t;
module.exports=F=>{F.eyeSeat=({inner,iris,y:[ya,yb],keep=.4,foot=.05,fade=[.32,.3]})=>{const w=()=>F.H.w,M=new Map;F.seat={inner,iris,ya,yb,foot,fade};
  // depth of the section at height y and distance X from the middle
  const at=(f,y,X)=>{const H=F.H,n=H.H*2,v=Math.max(0,Math.min(1,(y-H.chin)/H.H))*n,row=q=>{if(!M.has(q))M.set(q,Array.from({length:46},(_,i)=>{const p=f(i*2,q/n);return [Math.abs(p[0]-H.cxo),p[2]]}));const A=M.get(q);let i=1;while(i<A.length-1&&A[i][0]<X)i++;return lerp(A[i-1][1],A[i][1],Math.max(0,Math.min(1,(X-A[i-1][0])/(A[i][0]-A[i-1][0]||1))))},a=Math.floor(v);return lerp(row(a),row(a+1),v-a)};
  return F.faceWarp((p,az,f)=>{const X=Math.abs(p[0]-F.H.cxo),y=p[1],W=w();if(p[2]<F.H.cz||X>=iris)return p;
    const k=S(ya-fade[0]*W,ya,y)*S(yb+fade[1]*W,yb,y);if(!k)return p;
    const z0=at(f,y,iris),rise=p[2]-z0;if(rise<=0)return p;
    // 0 on the back of the nose, 1 from just inside the inner corner on
    const t=S(foot*W,Math.max(foot*W+1,inner-.02*W),X);return [p[0],y,z0+rise*lerp(1,keep,t*k)]})};
  F.eyeSeat.quiet=()=>{const s=F.seat,W=F.H.w;if(!s)return F;for(const f of F.parts.find(p=>p.name==='Head').faces){const c=[0,1,2].map(k=>f.c.reduce((a,q)=>a+q.p[k]/f.c.length,0)),X=Math.abs(c[0]-F.H.cxo);if(c[2]>F.H.cz&&X>s.foot*W&&X<s.iris+.1*W&&c[1]>s.ya-s.fade[0]*W&&c[1]<s.yb+s.fade[1]*W)f.nl=true}return F};
  return F};
