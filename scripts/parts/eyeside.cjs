'use strict';
// F.eyeSide(o): makes the eyes of F.eyes friendly from the side. Call it once, after F.eyes AND after F.eyeWhites (if used), before full() packs. For every character; no numbers of one face in here.
//   F.eyeSide();     // defaults were right for purin, neon, kasumi and mashiro. Check: eyesidecheck.cjs
// Why: F.eyes puts the iris on a FLAT plane behind lids that BOW (the cheek carries the lower lid forward). At its lower edge the iris stands 10-20 mm behind the lid. From the side one sees that depth as
//   a white wedge before the iris (wall and floor of the pit) and as a slanting lower lid that cuts the iris (it hides what lies deep). Both read as a glare out of the corner of the eye.
// What it does, in depth only (x and y stay, so the front view does not change):
//   1 iris on a gently bowed shell (one quadric through the lids, half their bow, at most 7 degrees of lean) as close behind them as `gap` allows. The eye bone goes to the middle of its ball, along the normal of the shell, so it slides under the lids when the eye turns
//   2 white = the same shell a little deeper, a bowl just so deep that the turning iris clears it, never further forward than the front edge of the iris at that height: from the side all white lies behind the iris
//   3 the wall between lid and white is the thickness of the lid: skin, not white
//   4 lash: the tail stands off a little instead of wrapping round the temple; at the inner end the lower edge runs forward and the upper one stays on the skin: a point instead of a slab; its lower edge laps over the lid edge, no slivers
// o (lengths in half head widths): gap .017 air between lid and iris; under .03 white below the iris; bow .5 share of the bow of the lids; lean 0 share of their slope from top to bottom (0 = the iris stands upright as in side drawings; needs F.eyeRim after it), most .12 its limit (dz/dy); wall colour of the lid's thickness; tail .35 (0 = on the skin, 1 = straight out); front .04 (.03 after F.eyeSeat) how far the inner point of the lash (only the lash, not the opening) runs forward, as drawn; head .3 (after F.eyeSeat, else 1) thickness of the lash at its inner end; out 1 factor on lash.out; lap .007 lash over the lid edge; near .022 how close to the lid edge a point of the lash counts as its lower edge (thinner lash: less, else the blink line breaks)
// e.side of every F.face.eyes afterwards: {f,edge,white,bowl,poke (> 0: the turning iris would come through the skin),gapLow}
const lerp=(a,b,t)=>a+(b-a)*t,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),S=(a,b,v)=>{const t=cl((v-a)/(b-a));return t*t*(3-2*t)};
// least squares, normal equations
const fit=(R,V)=>{const n=R[0].length,A=Array.from({length:n},()=>Array(n+1).fill(0));R.forEach((r,k)=>{for(let i=0;i<n;i++){for(let j=0;j<n;j++)A[i][j]+=r[i]*r[j];A[i][n]+=r[i]*V[k]}});for(let i=0;i<n;i++){let p=i;for(let k=i;k<n;k++)if(Math.abs(A[k][i])>Math.abs(A[p][i]))p=k;[A[i],A[p]]=[A[p],A[i]];for(let k=0;k<n;k++)if(k!==i){const f=A[k][i]/A[i][i];for(let j=i;j<=n;j++)A[k][j]-=f*A[i][j]}}return A.map((r,i)=>r[n]/r[i])};
const dark=(h,f)=>'#'+[1,3,5].map((i,k)=>Math.round(parseInt(h.slice(i,i+2),16)*f[k]).toString(16).padStart(2,'0')).join('');
module.exports=F=>{F.eyeSide=(o={})=>{const w=F.H.w,cx=F.H.cxo,gap=(o.gap??.017)*w,un=(o.under??.03)*w,lean=o.lean??0/* upright, as twelve side drawings of twelve show it; .55 before 27 Dec: the lower end of the iris leaned out over the lower lid (user: "does the iris not stand out of the eye socket?"). The lower lid comes back to it with F.eyeRim */,bow=o.bow??.5,skin=typeof F.face.skin==='string'?F.face.skin:'#fde3d2',wall=o.wall||dark(skin,[1,.965,.95]);
  F.solid(wall);
  for(const e of F.face.eyes){const s=e.s,n=s>0?'L':'R',I=e.iris,ix=I.x,iy=I.y,Zl=e.Z,X=x=>s*(x-cx),
    at=(C,u)=>{let i=0;while(i<C.length-2&&X(C[i+1][0])<u)i++;const a=C[i],b=C[i+1];return lerp(a[1],b[1],cl((u-X(a[0]))/(X(b[0])-X(a[0])||1)))},u0=X(e.T[0][0]),u1=X(e.T.at(-1)[0]),
    part=q=>F.parts.find(p=>p.name===q+n);
    // samples of the lid surface over the iris, seen through the opening
    const P=[];for(let i=-10;i<=10;i++)for(let j=-10;j<=10;j++){const u=ix+I.rx*i/10,y=iy+I.ry*j/10;if((i*i+j*j)/100>1.02||u<u0||u>u1)continue;if(y>at(e.T,u)||y<at(e.B,u))continue;P.push([u,y,Zl(cx+s*u,y)])}
    const base=([u,y])=>[1,u-ix,(u-ix)**2,y-iy],q=fit(P.map(base),P.map(p=>p[2])),piv=Math.abs(e.pivot[2]-Zl(cx+s*ix,iy));
    /* never hollow, never more bent than the ball round the eye bone, else the iris leaves the lids when it turns */q[2]=cl(q[2],-.5/piv*Math.pow(1+q[1]*q[1],1.5),0)*bow;q[3]=cl(q[3]*lean,-(o.most??.12),o.most??.12);
    // bow again with slope and bend as they are now, then back until no visible point stands closer to the lids than gap
    const f=(u,y)=>q[0]+q[1]*(u-ix)+q[2]*(u-ix)**2+q[3]*(y-iy);q[0]-=Math.max(...P.map(p=>f(p[0],p[1])-p[2]))+gap;
    const con0=I.dish??w*.014,con=con0,kk=(x,y)=>Math.min(1,((X(x)-ix)/I.rx)**2+((y-iy)/I.ry)**2),done=new Set,mv=(p,g)=>{for(const fc of p.faces)for(const c of fc.c)if(!done.has(c)){done.add(c);c.p=[c.p[0],c.p[1],g(c.p[0],c.p[1])]}};
    mv(part('Iris'),(x,y)=>f(X(x),y)-con*(1-kk(x,y)));
    for(const p of F.parts.filter(p=>p.name.startsWith('Shine'+n)))mv(p,(x,y)=>f(X(x),y)-con*(1-kk(x,y))+w*.007);
    /* the eye turns about the middle of its ball: straight behind the iris ALONG ITS NORMAL. With the point straight behind it in z the leaning shell sank into the white at the first glance to the side */
    const nl=Math.hypot(q[1],q[3],1),nv=[-q[1]/nl,-q[3]/nl,1/nl],C=[ix-piv*nv[0],iy-piv*nv[1],f(ix,iy)-piv*nv[2]];e.pivot=[cx+s*C[0],C[1],C[2]];
    const turn=(P,yaw,pit)=>{let x=P[0]-C[0],y=P[1]-C[1],z=P[2]-C[2];const a=Math.cos(pit),b=Math.sin(pit);[y,z]=[y*a+z*b,z*a-y*b];const c=Math.cos(yaw),d=Math.sin(yaw);[x,z]=[x*c+z*d,z*c-x*d];return [x+C[0],y+C[1],z+C[2]]},
      rho=(u,y)=>((u-ix)/I.rx)**2+((y-iy)/I.ry)**2,open=(u,y,g=0)=>u>u0-g&&u<u1+g&&y<at(e.T,u)+g&&y>at(e.B,u)-g,D=Math.PI/180;
    /* bowl of the white: just so deep that the iris clears it in every glance the avatar can take (12 deg to the nose, 15 out, 10 up and down) */let bowl=0,poke=0,deep=0/* deepest point any glance needs */,far=0/* how far out (rho) the turned iris comes */;
    for(const yaw of [-12,-6,0,7.5,15])for(const pit of [-10,-5,0,5,10])for(let i=0;i<32;i++)for(const k of [1,.75,.5,.25]){const A=i/16*Math.PI,u=ix+I.rx*k*Math.cos(A),y=iy+I.ry*k*Math.sin(A),R=turn([u,y,f(u,y)-con0*(1-k*k)],yaw*D,pit*D);if(open(R[0],R[1],w*.01)){const o2=rho(R[0],R[1]);const nd=f(R[0],R[1])-un+w*.006-R[2];if(o2>.15)bowl=Math.max(bowl,nd/o2);deep=Math.max(deep,nd);far=Math.max(far,o2)}else poke=Math.max(poke,R[2]-Math.min(Zl(cx+s*R[0],R[1]),1e9))}
    // front edge of the iris at every height; above and below it goes on as it ends
    const edge=y=>{const t=cl((y-iy)/I.ry,-.96,.96),u=ix-I.rx*Math.sqrt(1-t*t);let m=-1e9;for(let k=0;k<=8;k++)m=Math.max(m,f(lerp(u,ix,k/8),y));return m},
      /* no deeper than a glance needs, and up to the lid again where no iris ever comes: else the outer corner of the eye is a pit 12 mm deep and lies far behind the drawn one */
      white=(u,y)=>{const o3=rho(u,y),ou=cl((o3-far)/(.35*far));let z=f(u,y)-un-Math.min(bowl*o3,deep)*(1-ou*ou*(3-2*ou));const t=cl((y-iy)/I.ry,-.96,.96),in1=ix-I.rx*Math.sqrt(1-t*t);if(u<in1)z=Math.min(z,edge(y)-w*.006);return z},
      Zs=F.on('Head'),skinZ=(u,y)=>Math.min(Zl(cx+s*u,y),Zs(cx+s*u,y));
    const old=part('EyeWhite'),sample=old.faces[0].m,H=[...e.T,...e.B.slice(1,-1).reverse()],ox=H.reduce((a,p)=>a+p[0],0)/H.length,oy=(e.yt+e.yb)/2,rim=e.rim||[1.005,.2],
      pocket=(x,y,up)=>{const t=(X(x)-ix)/(I.rx*1.35);if(Math.abs(t)>=1)return y;const v=iy+up*(I.ry+w*.03)*Math.sqrt(1-t*t);return up>0?Math.max(y,v):Math.min(y,v)},
      rg=[[rim[0],0],[Math.max(1.06,rim[0]-.02),1],[.96,2],[.74,2],[.4,2],[.02,2]],
      W=H.map((p,i)=>rg.map(([k,m])=>{const up=i<e.T.length?1:-1,x=ox+(p[0]-ox)*k;let y=oy+(p[1]-oy)*k;const u=X(x);if(m===0)return [x,y,skinZ(u,y)-rim[1]];if(m===1)y=pocket(x,y,up);return [x,y,Math.min(white(u,y),skinZ(u,y)-gap*.6)]}));
    const x0=X(e.T[0][0])-3,x1=X(e.T.at(-1)[0])+3,y0=e.yb-3,y1=e.yt+3,fs=F.grid(W,sample,{wrapU:true,T:(i,j)=>{const p=W[i%H.length][j];return sample.svg!==undefined?[cl((X(p[0])-x0)/(x1-x0),.02,.98),cl((y1-p[1])/(y1-y0),.02,.98)]:[.5,cl((e.yt-p[1])/(e.yt-e.yb))]}});
    let v=0;for(const {c:[a,b,c]} of fs){v+=(b.p[0]-a.p[0])*(c.p[1]-a.p[1])-(b.p[1]-a.p[1])*(c.p[0]-a.p[0])}if(v<0)for(const g of fs)g.c.reverse();
    // the wall is skin
    const key=p=>p.map(t=>Math.round(t*100)).join(),R0=new Set(W.map(r=>key(r[0])));for(const g of fs)if(g.c.some(c=>R0.has(key(c.p))))g.m=wall;
    old.faces=fs;
    // surprise: iris, highlight and white stay on their shells while they move (before: straight up, on a plane)
    const again=(p,g,skip=()=>false)=>{const m=p.morph?.surprised;if(m)p.morph.surprised=c=>{const d=m(c);return skip(c)?d:[d[0],d[1],g(X(c[0]+d[0]),c[1]+d[1])-g(X(c[0]),c[1])]}};
    again(part('Iris'),f);for(const p of F.parts.filter(p=>p.name.startsWith('Shine'+n)))again(p,f);{/* the front edge of the wall goes with the edge of the lid; found by x and y only, F.eyeRim moves it in depth afterwards (saboten: in surprise one looked through at the inner corner at 60-90) */const k2=p=>Math.round(p[0]*100)+','+Math.round(p[1]*100),R2=new Set(W.map(r=>k2(r[0]))),m=old.morph?.surprised,wz=(u,y)=>Math.min(white(u,y),skinZ(u,y)-gap*.6);if(m)old.morph.surprised=c=>{const d=m(c),u=X(c[0]);if(!d[1])return d;const hm=R2.has(k2(c))&&F.parts.find(p=>p.name==='Head')?.morph?.surprised;return hm?[d[0],d[1],hm(c)[2]]:[d[0],d[1],wz(u,c[1]+d[1])-wz(u,c[1])]}}
    // lash
    if(e.lash&&(F.seat||o.head!==undefined))e.lash={...e.lash,head:o.head??.3};
    if(o.out!==0&&e.lash)e.lash={...e.lash,out:(e.lash.out??7)*(o.out??1)};
    /* where the lash runs along the lid its lower edge laps over it: on the same line rim, wall and white shine through as slivers */if(e.lash?.shape){const lap=(o.lap??.007)*w,near=(o.near??.022)*w;e.lash={...e.lash,shape:e.lash.shape.map(([x,y])=>{if(x<u0+w*.02||x>u1-w*.02)return [x,y];const d=y-at(e.T,x);return Math.abs(d)<near?[x,y-lap-Math.max(0,d)]:[x,y]})}}
    const tail=o.tail??.35,front=(o.front??(F.seat?.03:.04))*w,cz=Zs(...e.T.at(-1)),EH=e.yt-e.yb,ox2=(e.T[0][0]+e.T.at(-1)[0])/2,/* the upper edge of the moving lid (as full.cjs lays it) stays on the skin, only the lash runs forward */lidTop=new Set(e.T.map(([x,y])=>{const a=(x-ox2)/Math.abs(e.T.at(-1)[0]-e.T[0][0]),b=(y-(e.yt+e.yb)/2)/EH,l=Math.hypot(a,b)||1;return (x+a/l*1.6).toFixed(4)+','+(y+b/l*1.6).toFixed(4)}));
    // lower edge of the lash itself over u (its tip lies before the corner of the eye, where the lid edge says nothing)
    const SH=e.lash?.shape,low=u=>{if(!SH)return at(e.T,Math.max(u,u0));const tip=SH.reduce((a,b)=>b[0]<a[0]?b:a);if(u<=tip[0])return tip[1];let m=1e9;SH.forEach((a,i)=>{const b=SH[(i+1)%SH.length];if((a[0]-u)*(b[0]-u)<=0&&a[0]!==b[0])m=Math.min(m,a[1]+(b[1]-a[1])*(u-a[0])/(b[0]-a[0]))});return m},
      /* the fold over the eye rides on the lid and passes through here on its way down: its columns stay on the skin */fold=new Set;
    if(e.creaseLine){const P=e.creaseLine.line,L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));for(let k=0;k<=16;k++){const d=k/16*L.at(-1);let i=0;while(i<P.length-2&&L[i+1]<d)i++;fold.add((cx+s*lerp(P[i][0],P[i+1][0],cl((d-L[i])/(L[i+1]-L[i]||1)))).toFixed(4))}}
    if(tail||front)e.Z=(x,y)=>{const z=Zl(x,y),u=X(x);if(u>u1&&y<e.yt+w*.12)return Math.max(z,lerp(z,cz,tail*S(0,w*.03,u-u1)));
      if(front&&u<ix&&!fold.has(x.toFixed(4))){const d=y-low(u),k=Math.pow(cl((ix-u)/(ix-u0)),1.2)*S(-.013*w,-.005*w,d)*(1-cl(d/(.075*w)));/* the lower edge runs forward, the upper one stays on the skin: a point, no slab */if(k>0&&!lidTop.has(x.toFixed(4)+','+y.toFixed(4)))return z+front*k}return z};
    e.side={f,edge,white,bowl,poke,gapLow:Math.max(...P.map(p=>p[2]-f(p[0],p[1])))};
  }return F}};
