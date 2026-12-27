'use strict';
// F.eyeRim(o): the rim of the eye socket lies ON the eye instead of standing out before it. Call it right after F.eyeSide, before F.lashView, F.mouth, F.faceFinish.
// Why (user, purin, 27 Dec: the rim shows as an edge with an outline from behind the side, ugly as the rim of a socket; "can this edge not be drawn back?"): the cheek carries the lower lid forward, the iris stays
//   where the side drawing has it. Measured: the lower lid stood 6-14 px before the iris, 12-18 before the white: a hole cut into a mask, with a wall round it. The wall caught other light than the cheek (dark circles),
//   and its edge drew an outline of its own at 95-120 degrees.
// What it does, in depth only (the front view and the line of the profile stay): every point of the opening goes back until it stands `lid` before the iris, never forward; the skin round it follows and runs out softly
//   into the cheek within `reach`. The shut lid goes with it. The ring round the opening carries no outline.
// o (in half head widths): lid .04 thickness of the lid before the iris (.022 let the lower tip of the iris show past the lid from 100-110 degrees) · reach .36 downward and to the sides, up .18 upward · mid [.06,.26] |x| from the middle: inside the first nothing moves · quiet .14 ring without outline · k 1 share of the way
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),S=(a,b,v)=>{const t=cl((v-a)/(b-a));return t*t*(3-2*t)};
module.exports=F=>{F.eyeRim=({lid=.04,reach=.36,up=.18,mid=[.06,.26],quiet=.14,k=1}={})=>{const w=F.H.w,cx=F.H.cxo,Z0=F.on('Head'),part=n=>F.parts.find(p=>p.name===n),head=part('Head'),E=[];
  for(const e of F.face.eyes.filter(e=>!e.plate&&e.side)){const s=e.s,X=x=>s*(x-cx),H=[...e.T,...e.B.slice(1,-1).reverse()].map(p=>[X(p[0]),p[1]]),n=H.length,f=e.side.f,oy=(e.yt+e.yb)/2,
      // closed outline, evenly divided
      P=[];for(let i=0;i<n;i++){const a=H[i],b=H[(i+1)%n],m=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/(.04*w)));for(let j=0;j<m;j++)P.push([a[0]+(b[0]-a[0])*j/m,a[1]+(b[1]-a[1])*j/m])}
    let d=P.map(([u,y])=>Math.max(0,(Math.min(Z0(cx+s*u,y),e.Z(cx+s*u,y))-f(u,y)-lid*w)*k));for(let g=0;g<3;g++)d=d.map((v,i)=>(d[(i+d.length-1)%d.length]+2*v+d[(i+1)%d.length])/4);
    const inside=(u,y)=>{let o=false;for(let i=0,j=n-1;i<n;j=i++){const [ax,ay]=H[j],[bx,by]=H[i];if(ay>y!==by>y&&u<(bx-ax)*(y-ay)/(by-ay)+ax)o=!o}return o},
      dist=(u,y)=>{let b=1e9;for(let i=0;i<n;i++){const [ax,ay]=H[i],[bx,by]=H[(i+1)%n],vx=bx-ax,vy=by-ay,t=cl(((u-ax)*vx+(y-ay)*vy)/(vx*vx+vy*vy||1));b=Math.min(b,Math.hypot(u-ax-vx*t,y-ay-vy*t))}return b},
      D=(u,y)=>{if(u<0)return 0;const q=inside(u,y)?0:dist(u,y),R=w*(reach+(up-reach)*S(oy,e.yt+.05*w,y));if(q>=R)return 0;let a=0,b=0;P.forEach(([x,z],i)=>{const g=1/((u-x)**2+(y-z)**2+(.03*w)**2)**1.5;a+=g*d[i];b+=g});return a/b*(1-S(0,R,q))*S(mid[0]*w,mid[1]*w,u)};
    E.push({e,s,X,D,dist,inside,f});e.rimBack=d;if(process.env.RIMDBG)console.log('eyeRim',s,'back px, round the opening from the inner corner:',d.map(v=>v.toFixed(1)).join(' '))}
  const sink=(x,y)=>{for(const q of E){const u=q.X(x);if(u>=0)return q.D(u,y)}return 0},done=new Set;
  for(const f of head.faces)for(const c of f.c)if(!done.has(c)){done.add(c);if(c.p[2]>F.H.cz)c.p=[c.p[0],c.p[1],c.p[2]-sink(c.p[0],c.p[1])]}
  /* the grid F.mouth cuts its place out of */if(F.H.grid)for(const R of F.H.grid)for(let j=0;j<R.length;j++){const c=R[j];if(c[2]>F.H.cz){const b=sink(c[0],c[1]);if(b)R[j]=[c[0],c[1],c[2]-b,...c.slice(3)]}}
  /* the moved skin runs straight between its few corners, the edge of the wall has many: it goes onto the skin as it really lies now, else a slit of up to 2 mm lets the background through at the corners of the eye (vesper, 25 and 75-110 degrees) */const Z2=F.on('Head');let slit=0;
  for(const q of E){const {e,s,X,D,f}=q,gap=.012*w,Zl=e.Z;
    e.Z=(x,y)=>{const u=X(x),z=Zl(x,y)-D(u,y);return q.inside(u,y)?Math.max(z,Math.min(Zl(x,y),f(u,y)+gap)):z};
    // the wall between lid and white: its outer edge stays on the skin
    const W=part('EyeWhite'+(s>0?'L':'R')),seen=new Set;for(const g of W.faces)for(const c of g.c)if(!seen.has(c)){seen.add(c);const [x,y,z]=c.p,z0=Math.min(Zl(x,y),Z0(x,y)),b=D(X(x),y);if(Math.abs(z0-(e.rim||[1.005,.2])[1]-z)<.12){const zn=z-b,zs=Z2(x,y)-(z0-z),ok=isFinite(zs)&&Math.abs(zs-zn)<.04*w;if(ok)slit=Math.max(slit,Math.abs(zs-zn));c.p=[x,y,ok?zs:zn]}else c.p=[x,y,Math.min(z,z0-b-.006*w)]}
  }
  if(process.env.RIMDBG)console.log('eyeRim: edge of the wall laid on the skin, moved by up to',slit.toFixed(2),'px');
  /* what is laid on the skin afterwards goes with it (F.lineShell, brows, fringe): the outline shell of the face stood free before the sunk cheek, brown wedges at 100-120 degrees and on the far cheek (kurage) */if(F.skinZ){const Z=F.skinZ;F.rimSink=sink;F.skinZ=(x,y)=>Z(x,y)-sink(x,y)}
  if(quiet)for(const g of head.faces)if(g.c.every(c=>c.p[2]>F.H.cz&&E.some(q=>{const u=q.X(c.p[0]);return u>0&&(q.inside(u,c.p[1])||q.dist(u,c.p[1])<quiet*w)})))g.nl=true;
  return F};
return F};
