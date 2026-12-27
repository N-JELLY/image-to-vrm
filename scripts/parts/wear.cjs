'use strict';
// Everyday clothes and a few body parts: cloth with thickness, cuffs, trouser shape, lap weights, folds, rings, human ears, short hair flicks, sneakers.
// Author space: +X = the character's own left, Y up from the soles, Z toward the viewer.
const {curve}=require('../kit.cjs');
module.exports=(F,{clamp,smooth,dot,cross,len,lerp,add,sub,mul,norm,rad})=>{
  const table=(R,y)=>{R=R.slice().sort((a,b)=>b[0]-a[0]);if(y>=R[0][0])return R[0].slice(1);if(y<=R.at(-1)[0])return R.at(-1).slice(1);let i=0;while(R[i+1][0]>y)i++;const t=(R[i][0]-y)/(R[i][0]-R[i+1][0]);return R[i].slice(1).map((v,k)=>lerp(v,R[i+1][k+1],t))};
  const V=p=>({p,t:[.5,.5],a:[p[0],p[1]]});

  // ---- F.slab: flat cloth with real thickness from a grid of points G[i][j] (bib, pocket, collar, tab, placket, tongue, badge, lapel).
  // mat colour or (i,j)=>colour of a cell, lining = back side, edge = rim, out(p) = roughly which way is outside. At least 5 columns across a curved place.
  F.slab=(name,G,{mat,lining=null,thick=4,out=()=>[0,0,1],edge=null,...o})=>{const n=G.length,m=G[0].length;
    const N=G.map((c,i)=>c.map((p,j)=>{const a=sub(G[Math.min(n-1,i+1)][j],G[Math.max(0,i-1)][j]),b=sub(G[i][Math.min(m-1,j+1)],G[i][Math.max(0,j-1)]);let k=cross(a,b);k=len(k)>1e-6?norm(k):norm(out(p));return dot(k,out(p))<0?mul(k,-1):k}));
    const B=G.map((c,i)=>c.map((p,j)=>sub(p,mul(N[i][j],thick)))),M=typeof mat==='function'?mat:()=>mat,L=lining||M(0,0),f=[];
    const q=(a,b,c,d,mm)=>{const T=len(sub(a,c))<=len(sub(b,d))?[[a,b,c],[a,c,d]]:[[a,b,d],[b,c,d]];for(const t of T)f.push({m:mm,c:t.map(V)})};
    for(let i=0;i<n-1;i++)for(let j=0;j<m-1;j++){q(G[i][j],G[i+1][j],G[i+1][j+1],G[i][j+1],M(i,j));q(B[i][j+1],B[i+1][j+1],B[i+1][j],B[i][j],L)}
    for(let j=0;j<m-1;j++){q(G[0][j],G[0][j+1],B[0][j+1],B[0][j],edge||M(0,j));q(B[n-1][j],B[n-1][j+1],G[n-1][j+1],G[n-1][j],edge||M(n-2,j))}
    for(let i=0;i<n-1;i++){q(G[i+1][0],G[i][0],B[i][0],B[i+1][0],edge||M(i,0));q(G[i][m-1],G[i+1][m-1],B[i+1][m-1],B[i][m-1],edge||M(i,m-2))}
    let v=0;for(let k=0;k<4*(n-1)*(m-1);k+=4){const c=f[k].c.map(x=>x.p);v+=dot(cross(sub(c[1],c[0]),sub(c[2],c[0])),out(c[0]))}if(v<0)for(const x of f)x.c.reverse();
    return F.push(name,f,{smooth:100,...o})};

  // ---- F.cuff: rolled-up sleeve or trouser turn-up. A closed ring round the axis a -> b. prof [[px along the axis, outer radius],...], inner radius; squash = depth / width; wob = unevenness 0..0.02
  F.cuff=(name,a,b,prof,inner,{mat,lining,seg=28,squash=1,wob=0,...o})=>{const d=norm(sub(b,a)),x=norm(cross([0,0,1],d)),z=norm(cross(d,x)),t0=prof[0][0],t1=prof.at(-1)[0];
    const ring=[...curve(prof.map(p=>[p[0],p[1],0]),3).map(p=>[p[0],p[1],0]),[t1+.5,(prof.at(-1)[1]+inner)/2,0],[t1-4,inner,1],[t0+6,inner,1],[t0-.5,(prof[0][1]+inner)/2,1]];
    const P=Array.from({length:seg},(_,i)=>{const A=i/seg*2*Math.PI;return [...ring,ring[0]].map(([t,r])=>{const w=1+wob*Math.sin(A*3+t*.08);return add(a,add(mul(d,t+wob*40*Math.sin(A*2)),add(mul(x,r*w*Math.cos(A)),mul(z,r*w*squash*Math.sin(A)))))})});
    return F.push(name,F.orient(F.grid(P,(i,j)=>ring[j][2]?lining||mat:mat,{wrapU:true})),{bone:'body',smooth:70,...o})};

  // ---- F.legShape: `shape` option of F.wear for trousers. rows [y, inner x, outer x, z front, z back] of the +X leg from the crotch to the hem; blend [full, none]: height where the drawn shape takes over from the body.
  F.legShape=(rows,{blend=[rows[0][0]-8,rows[0][0]+42]}={})=>p=>{const k=smooth(blend[1],blend[0],p[1]);if(!k)return p;const s=p[0]<0?-1:1,[a,b,f,g]=table(rows,p[1]),cx=(a+b)/2,h=(b-a)/2,m=(f+g)/2,d=(f-g)/2,hp=F.j('leg'),kn=F.j('knee'),an=F.j('ankle');
    const ax=p[1]>kn[1]?lerp(kn,hp,(p[1]-kn[1])/(hp[1]-kn[1])):lerp(an,kn,(p[1]-an[1])/(kn[1]-an[1])),A=Math.atan2(s*p[0]-ax[0],p[2]-ax[2]);return lerp(p,[s*(cx+h*Math.sin(A)),p[1],m+d*Math.cos(A)],k)};
  // ---- F.trunkShape: `shape` option of F.wear for the body of a shirt. rows [y, half width, z front, z back]; tags: which skin it applies to; exp 2 ellipse .. 2.4 boxier
  F.trunkShape=(rows,{blend=[rows[0][0]-40,rows[0][0]+6],exp=2.15,tags=['torso']}={})=>(p,n,t)=>{if(!tags.includes(t))return p;const k=smooth(blend[1],blend[0],p[1]);if(!k)return p;const [h,f,b]=table(rows,p[1]),m=(f+b)/2,a=Math.atan2(p[0]/h,(p[2]-m)/((f-b)/2)),g=x=>Math.sign(x)*Math.pow(Math.abs(x),2/exp);return lerp(p,[h*g(Math.sin(a)),p[1],m+(f-b)/2*g(Math.cos(a))],k)};

  // ---- F.lapBone: weights for a panel that ends above the knee (apron, tabard, short skirt front): it follows the thighs early and completely, so it lies on the lap. top = height where it starts to move, full = height from which it follows
  F.lapBone=({top,full,hip=F.j('leg')[0]*1.5,back=.88})=>Object.assign(p=>{const w=lerp(back,1,smooth(-30,50,p[2]))*smooth(top,full,p[1]),l=smooth(-1,1,p[0]/hip);return {hips:1-w,leftUpperLeg:w*l,rightUpperLeg:w*(1-l)}},{hold:true});

  // ---- F.fold: a drawn fold shadow as a flat piece of darker colour lying on cloth. poly [[x,y],...]; on = part name or function (x,y) => z
  F.fold=(name,poly,{on,mat,lift=2.6,step=11,bone='body',...o})=>F.sheet(name,poly,{z:on,lift,puff:.3,step,mat,bone,outline:false,ao:{strength:0,cast:false},...o});

  // ---- F.ring: buckle, D-ring. at {p, n (outward), up}; w, h half measures, r radius of the wire, k cut corners
  F.ring=(name,{p,n,up=[0,1,0]},{w,h=w,r=2.6,k=Math.min(w,h)*.35,mat='#c99a50',...o})=>{const Nn=norm(n),X=norm(cross(up,Nn)),Y=cross(Nn,X),P=[[-w+k,h],[w-k,h],[w,h-k],[w,-h+k],[w-k,-h],[-w+k,-h],[-w,-h+k],[-w,h-k]].map(([u,v])=>add(p,add(mul(X,u),mul(Y,v))));return F.solidMesh(name,F.kit.tube(P,r,mat,{seg:6,closed:true,up:Nn}),{bone:'body',line:'a',smooth:180,...o})};

  // ---- F.humanEar: both ears. outline [[z,y],...] of the ear in the side drawing, going round; center [z,y] of the hollow; x = half width of the head there; flare = how far it stands off toward the back; shade = colour of the hollow
  F.humanEar=({outline,center,x,flare=.78,mat=F.face.skin,shade='#d99a78',name='Ear',levels=[[.55,-9,0],[.94,-5,0],[1,-1.5,0],[.97,2,0],[.82,2.6,0],[.66,-1.5,1],[.3,-3.5,1],[.01,-3.5,1]],...o})=>F.both((s,n)=>{const z0=Math.max(...outline.map(p=>p[0])),pt=([z,y],k,h)=>{const Z=lerp(center[0],z,k),Y=lerp(center[1],y,k),X=x+Math.max(0,z0-1-Z)*flare;return [s*(X+h*.8),Y,Z+h*.62]},cl=curve([...outline,outline[0]].map(p=>[...p,0]),2).slice(0,-1),P=cl.map(q=>levels.map(([k,h])=>pt(q,k,h)));
    F.push(name+n,F.orient(F.grid(P,(i,j)=>levels[j+1][2]&&levels[j][2]?shade:mat,{wrapU:true})),{bone:'head',line:'skin',smooth:70,...o})});

  // ---- F.ear: both ears, grown out of the head: root line on the cheek, rolled rim, groove, inner fold, hollow, soft lobe. Better than F.humanEar.
  // outline [[z,y],...] round the ear in the side drawing; root [[z,y] top, [z,y] bottom] = line where it grows out of the head (front edge); center [z,y] of the hollow; flare [lobe, top] = how far it stands off (.35 .6: tangent of the angle); shade, fold = colours of the hollow and of the groove
  F.ear=({outline,root,center,flare=[.3,.6],rim=2.6,mat=F.face.skin,shade='#d99a78',fold='#efbf9f',name='Ear',seg=30,art=null,...o})=>{
    const T=F.parts.find(p=>p.name==='Head').faces.map(f=>f.c.map(c=>c.p)),hx=(z,y)=>{let m=0;for(const [a,b,c] of T){const d=(b[2]-a[2])*(c[1]-a[1])-(c[2]-a[2])*(b[1]-a[1]);if(Math.abs(d)<1e-9)continue;const u=((z-a[2])*(c[1]-a[1])-(c[2]-a[2])*(y-a[1]))/d,v=((b[2]-a[2])*(y-a[1])-(z-a[2])*(b[1]-a[1]))/d;if(u<-1e-6||v<-1e-6||u+v>1+1e-6)continue;m=Math.max(m,a[0]+u*(b[0]-a[0])+v*(c[0]-a[0]))}return m};
    const [[za,ya],[zb,yb]]=root,rz=y=>lerp(zb,za,(y-yb)/(ya-yb)),ys=outline.map(p=>p[1]),y0=Math.min(...ys),y1=Math.max(...ys),memo=new Map,x0=y=>{const k=Math.round(clamp(y,yb,ya)*2)/2;if(!memo.has(k))memo.set(k,hx(rz(k),k));return memo.get(k)};
    const at=(z,y,h)=>{const d=Math.max(0,rz(y)-z),fl=lerp(flare[0],flare[1],smooth(y0,lerp(y0,y1,.6),y)),g=smooth(0,9,d),n=1/Math.hypot(1,fl),X=x0(y)+fl*(d-2.5*(1-Math.exp(-d/2.5)))+h*g*n-(1-g)*1.2;return [X,y,z+h*g*n*fl]};
    let c=curve([...outline,outline[0]].map(p=>[...p,0]),6).slice(0,-1),L=[0];for(let i=1;i<=c.length;i++)L.push(L[i-1]+len(sub(c[i%c.length],c[i-1])));const P=Array.from({length:seg},(_,i)=>{const t=i/seg*L.at(-1);let k=0;while(L[k+1]<t)k++;return lerp(c[k],c[(k+1)%c.length],(t-L[k])/(L[k+1]-L[k]||1))});
    const lv=[[.985,-rim*1.7],[1,-rim*.4],[.965,rim*.75],[.9,rim*.7],[.83,-rim*.7],[.73,-rim*.55],[.62,rim*.15],[.52,-rim*.3],[.38,-rim*2.4],[.01,-rim*2.8]],col=[mat,mat,mat,mat,fold,mat,mat,shade,shade,shade];
    /* art: what the drawing shows inside the ear, as SVG written in the side drawing's own numbers (x = z, y = height): crisp lines and flat tones instead of shaded relief */const zs=outline.map(p=>p[0]),z0=Math.min(...zs)-2,z1=Math.max(...zs)+2,yb0=y0-2,yb1=y1+2,pic=art&&F.svg(`<rect width="100" height="100" fill="${typeof mat==='string'?mat:'#ffdcc1'}"/><g transform="scale(${100/(z1-z0)} ${100/(yb1-yb0)}) translate(${-z0} ${yb1}) scale(1 -1)">${art}</g>`,{w:100,h:100}),K=[1,...lv.map(q=>q[0])],uv=(i,j)=>{const q=P[i%seg],k=K[j];return [(lerp(center[0],q[0],k)-z0)/(z1-z0),(yb1-lerp(center[1],q[1],k))/(yb1-yb0)]};
    return F.both((s,n)=>{const G=P.map(([z,y])=>{const d=Math.max(0,rz(y)-z),zb2=z+d*.5,b=[hx(zb2,y)-2.5,y,zb2];return [b,...lv.map(([k,h])=>at(lerp(center[0],z,k),lerp(center[1],y,k),h))].map(p=>[s*p[0],p[1],p[2]])});
      F.push(name+n,F.orient(F.grid(G,(i,j)=>pic?j>1?pic:mat:j?col[j]:mat,{wrapU:true,...(pic?{T:uv,art:(i,j)=>[j,0]}:{})})),{bone:'head',line:'skin',smooth:80,ao:{strength:.25},...(pic?{ao:false}:{}),...o});if(pic)for(const f of F.parts.at(-1).faces)if(f.m===pic){f.nl=f.c.every(c=>c.a[0]>=3);for(const c of f.c)c.n=norm(sub(c.p,[0,ya-18,-9]))}/* lit like the cheek beside it; the back keeps its own normals, the outline needs them */for(const f of F.parts.at(-1).faces)if(f.m===fold||f.m===shade)f.nl=true})};

  // ---- F.hairFlick: one entry for the locks of F.hairMass: a tuft on the mass, broad in the middle, whose tip leaves the head and turns up. For short messy hair.
  // az azimuth, y tip height, out how far the tip stands off, w half width in degrees, len length, turn = degrees the tip swings sideways (sign = direction)
  F.hairFlick=(n,az,y,{out=26,w=15,len:L=54,turn=6,...o}={})=>{const back=Math.abs(az)>125,e=k=>[[az+k*w*.6,y+L],[az+k*w,y+L*.66],[az+k*w*.72+turn*.2,y+L*.36],[az+k*w*.34+turn*.55,y+L*.08],[az+k*w*.12+turn*.85,y-1],[az+turn,y+(back?-3:5)]];
    return {n,l:e(-1),r:e(1),view:'az',lift:3,bulge:6,thick:8,sink:.5,rise:[.05,.45],curl:-out,curlAt:.35,nt:14,whorl:false,streak:false,...o}};

  // ---- F.sneaker: both low lace-up shoes. Written along the foot, fits a foot about 192 units long (figure about 1450 high): scale for others.
  // at [x,z] = point under the ankle of the +X foot, turn = toes outward in degrees; colours upper, sole, toe, lace, tongue, panel (stripe on the side)
  F.sneaker=({at=[F.j('ankle')[0],F.j('ankle')[2]],turn=10,scale=1,upper='#7b4a30',sole='#f6e8d5',soleUnder='#d9bd99',toe=sole,lace=sole,tongue='#f0dfc6',tongueIn='#dcc6a6',panel=null,bow=true,name='Shoe'}={})=>{
    const T0=rad(turn),K=scale,W=s=>(u,y,f)=>{u*=K;y*=K;f*=K;return [s*(at[0]+u*Math.cos(T0)+f*Math.sin(T0)),y,at[1]+f*Math.cos(T0)-u*Math.sin(T0)]},lin=(T,x)=>{if(x<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(x<=T[i][0])return lerp(T[i-1][1],T[i][1],(x-T[i-1][0])/(T[i][0]-T[i-1][0]));return T.at(-1)[1]};
    const HW=[[-43,8],[-41,15],[-36,22],[-26,27.5],[-10,30],[15,31.5],[42,34],[70,40],[95,43.5],[115,41.5],[131,34],[143,22],[149,9]],top=f=>lin([[-43,38],[0,36],[40,32],[75,30],[110,31],[150,37]],f),half=curve(HW.map(p=>[...p,0]),2),out=[...half.map(p=>[p[1],p[0]]),...half.slice().reverse().map(p=>[-p[1],p[0]])];
    const TT=[[-39.5,91],[-38,96],[-35,97],[-29,94],[-20,88],[-8,84],[6,87],[18,94],[28,97],[40,91],[56,79],[74,69],[92,62],[112,58],[128,51],[139,44],[146,38]],wo=f=>lin([[-38,6],[-35,12],[-29,20],[-20,26],[0,28],[16,26],[26,19],[32,13]],f),fs=[-39.5,-38,-35,-29,-20,-8,4,14,22,28,36,50,64,78,92,93,110,126,138,146],g0=f=>lin([[-43,4],[40,0],[90,0],[150,7]],f);
    return F.both((s,n)=>{const w=W(s),ins=(p,d)=>{const L=Math.hypot(p[0],(p[1]-50)*.5)||1;return [p[0]*(1-d/L),50+(p[1]-50)*(1-d/L*.5)]},lv=[[4.5,g0],[0,f=>4+g0(f)],[-.5,f=>top(f)-4],[1.5,top],[8,f=>top(f)+1]];
      const R=out.map(p=>[w(0,2,50),...lv.map(([d,y])=>{const q=ins(p,d);return w(q[0],y(p[1]),q[1])}),w(0,36,50)]);F.push(name+'Sole'+n,F.orient(F.grid(R,(i,j)=>j===0?soleUnder:sole,{wrapU:true})),{bone:'body',smooth:50,line:'a'});
      const G=fs.map(f=>{const hw=lin(HW,f)-5,b=top(f)-3,T=lin(TT,f),op=f<=28&&f>=-38.5,o=wo(f),H=op?[[hw,b],[hw+1,lerp(b,T,.3)],[lerp(hw,o,.55)+1,lerp(b,T,.7)],[o+1.5,T-1.5],[o-2,T+.5],[o-4,T+.5-lin([[-38,.5],[-35,2],[-28,9],[-18,15]],f)],[0,T-lin([[-38,1],[-35,4],[-28,12],[-18,17]],f)]]:[0,17,35,51,64,76,90].map(a=>[hw*Math.pow(Math.cos(rad(a)),.87),b+(T-b)*Math.pow(Math.sin(rad(a)),.8)]);H[6][0]=0;return [...H.map(([u,y])=>w(u,y,f)),...H.slice(0,-1).reverse().map(([u,y])=>w(-u,y,f))]});
      const A=w(0,62,-41),B=w(0,34,147),f0=F.grid(G,(i,j)=>i>=16?toe:i>=2&&i<9&&j>=4&&j<=7?tongueIn:panel&&i>=11&&i<=13&&(j<3||j>8)?panel:upper);for(const [g,c] of [[G[0],A],[G.at(-1),B]])for(let j=0;j<g.length;j++)f0.push({m:g===G[0]?upper:toe,c:[c,g[j],g[(j+1)%g.length]].map(V)});
      F.push(name+n,F.orient(f0),{bone:'body',smooth:62,line:'a'});
      F.slab(name+'Tongue'+n,[-1,-.6,0,.6,1].map(u=>[[50,84,15],[42,100,17],[36,114,17],[33,123,13],[32,127,6]].map(([f,y,h])=>w(u*h,y,f-3*u*u))),{mat:tongue,lining:tongueIn,thick:5*K,bone:'body',line:'a',out:()=>[0,.4,1]});
      if(!lace)return;[[82,70,24],[69,77,21],[57,85,18]].forEach(([f,y,h],k)=>F.band(name+'Lace'+n+k,[w(-h,y-11,f-5),w(-h*.5,y,f),w(0,y+3,f+1),w(h*.5,y,f),w(h,y-11,f-5)],{on:name+n,width:7.5*K,thick:3.4*K,n:8,mat:lace,line:'a',lineW:.6}));
      if(!bow)return;const lp=(P,nm,r)=>F.limb(name+nm+n,P.map(([u,y,f])=>[...w(u,y+108,f+49),r*K]),{mat:lace,bone:'body',seg:7,sub:3,round:false,line:'a',lineW:.6});
      for(const k of [1,-1]){lp([[k*2,0,0],[k*14,8,2],[k*29,5,0],[k*34,-7,-3],[k*26,-15,-2],[k*12,-6,3],[k*2,-1,2]],'Loop'+(k>0?'a':'b'),2.8);lp([[k*2,-2,3],[k*10,-14,9],[k*19,-27,11],[k*26,-37,10]],'End'+(k>0?'a':'b'),2.4)}
      F.solidMesh(name+'Knot'+n,F.kit.ball(w(0,108,52),[6*K,6.5*K,5*K],lace,{seg:8,rings:6}),{bone:'body',line:'a',lineW:.6})})};
};
