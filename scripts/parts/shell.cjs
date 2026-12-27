'use strict';
// Fringe and crown as ONE surface each. Locks laid on one another one by one look like boards from the side (fringe = visor) and like roof tiles from above (crown). Here all locks of a group lie in one surface:
// neighbours share their edge as far as the place where they part, below it every lock ends in a point of its own. The form is smooth from every side, the locks are drawn on it by a picture whose cells run along the locks.
//   const fr={edges,tips},cr={part};                                    the same tables go to the picture and to the builders
//   const pic=F.shellPicture({fringe:fr,crown:cr,side:2,base,tip,line});   one picture for all of them: only six large pictures fit into the sheet
//   F.fringeShell('FrShell',Hu,{...fr,pic})      F.crownShell('ToShell',Hu,{...cr,pic})      after F.strandLines: pic.paint('FrE','side',0)
// All lengths without a unit in the tables are drawing pixels; the defaults are shares of the head (chin to crown) and scale with it.
module.exports=(F,util)=>{
  const {dot,cross,add,sub,mul,norm}=util;
  const sm=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)},tab=(T,v)=>{if(v<=T[0][0])return T[0][1];let i=0;while(i<T.length-2&&T[i+1][0]<v)i++;return T[i][1]+(T[i+1][1]-T[i][1])*Math.min(1,(v-T[i][0])/(T[i+1][0]-T[i][0]))};
  const cr=(P,t)=>{const n=P.length-1,f=Math.min(n-1e-9,t*n),i=Math.floor(f),k=f-i,a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(n,i+2)];return b.map((_,q)=>.5*(2*b[q]+(c[q]-a[q])*k+(2*a[q]-5*b[q]+4*c[q]-d[q])*k*k+(3*b[q]-a[q]-3*c[q]+d[q])*k*k*k))};
  const even=(P,m=24)=>{/* the same curve with points at even distances: the rows of neighbouring edges then lie side by side, however unevenly the points were read */if(P.length<3)return P;const X=[],K=16,n=(P.length-1)*K;for(let i=0;i<=n;i++)X.push(cr(P,i/n));const L=[0];for(let i=1;i<=n;i++)L.push(L[i-1]+Math.hypot(...X[i].map((v,k)=>v-X[i-1][k])));return Array.from({length:m+1},(_,j)=>{const d=j/m*L[n];let i=0;while(i<n-1&&L[i+1]<d)i++;const t=(d-L[i])/(L[i+1]-L[i]||1);return X[i].map((v,k)=>v+(X[i+1][k]-v)*t)})};
  const half=v=>Math.round(v*2)/2,head=()=>{const {chin,H,w}=F.H;return {U:H/215,w,Y:s=>half(chin+s*H)}}; // U: pixels of this head per pixel of a head 215 px high
  const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),mix=(a,b,t)=>'#'+hex(a).map((v,i)=>Math.round(v+(hex(b)[i]-v)*t).toString(16).padStart(2,'0')).join(''),r2=v=>v.toFixed(2),lum=c=>{const [r,g,b]=hex(c);return .3*r+.59*g+.11*b},darker=(base,line,k,most)=>mix(base,line,Math.min(k,most/Math.max(1,lum(base)-lum(line))))/* a share of the way to the line colour, at most so many steps of 255: white hair keeps clean roots */,lighter=(c,v)=>'#'+hex(c).map(x=>Math.min(255,x+v).toString(16).padStart(2,'0')).join('')/* added, not mixed with white: that looks chalky on red or blue hair */;

  // ---------- common core. L,R: rows of points of the left and right edge as far as the split; cutL,cutR(t): the free edge from the split (0) to the point (1); T the point itself.
  // One direction for all corners of the point: else its outline splits into needles. The inner side is a lens, so that the points have a body.
  const tipDir=(L,R,T,n0)=>norm(add(mul(norm(sub(T,mul(add(L.at(-1),R.at(-1)),.5))),.85),mul(n0,.5)));
  const tri=(fs,m,a,b,d,want,o={})=>{const g=cross(sub(b.p,a.p),sub(d.p,a.p));if(Math.hypot(...g)<1e-3)return;const v=o=>({p:o.p,n:o.n,t:o.t,a:o.a});fs.push({m,...o,c:(dot(g,want)<0?[a,d,b]:[a,b,d]).map(v)})};
  // rows(k): {a,b,na,nb}; body(k,...): lifts the points between the edges; quiet(i,k): no outline there
  const lock=(fs,{NR,NT,US,row,place,tilt,L,R,T,uv,mat,inside,deep,from,rim,quiet,quietIn})=>{const rows=[],N=NR+NT,mid=US.length>>1,e4=US.length-1;
    for(let k=0;k<=N;k++){const low=k>NR,t=low?(k-NR)/NT:0,{a,b,na,nb}=row(k,low,t),wd=Math.hypot(...sub(b,a)),sd=norm(sub(b,a).map(v=>v||1e-6)),out=[];
      for(const u of US){const m=(u+1)/2,{p,n0}=place({k,low,t,u,m,a,b,na,nb,wd}),n=k===N?tipDir(L,R,T,n0):norm(add(n0,mul(sd,u*tilt(k,low,t))));out.push({p,n,n0,t:uv(u,p),a:[p[0],p[1]]})}
      const q=add(out[mid].p,mul(out[mid].n0,-Math.min(deep[0],wd*deep[1])*(k===N?0:1)));out.in={p:q,n:k===N?out[mid].n:mul(out[mid].n0,-1),t:[.5,.5],a:[q[0],q[1]]};rows.push(out)}
    for(let k=0;k<N;k++){const A=rows[k],B=rows[k+1];for(let i=0;i<e4;i++){const w=add(A[i].n0,B[i+1].n0),e=quiet(i,k)?{nl:true}:{};tri(fs,mat,A[i],A[i+1],B[i+1],w,e);tri(fs,mat,A[i],B[i+1],B[i],w,e)}
      if(k>=from){const w=mul(A[mid].n0,-1),bk=(q,e)=>e||!rim?q:{...q,n:norm(add(mul(q.n,.7),mul(q.n0,-.7)))},end=k+1===N,a=bk(A[0]),b=bk(B[0],end),c=bk(A[e4]),d=bk(B[e4],end),o=quietIn(k)?{nl:true}:{};
        tri(fs,inside,a,A.in,B.in,w,o);tri(fs,inside,a,B.in,b,w,o);tri(fs,inside,A.in,c,d,w,o);tri(fs,inside,A.in,d,B.in,w,o)}}};

  // ---------- one picture for fringe, side locks and crown: across = the lock, down = height on the head. So the light is one ring round the head, and no view smears the picture (printed from the front it is drawn out at the sides).
  // cell widths come from the tables (or cells:{fringe:[px…],side:[…],crown:[…]}); ends = heights where the edges part; every edge has a strength of its own, or the whole looks like pleats
  F.shellPicture=({fringe=null,crown=null,side=0/* how many side locks get a cell, or [[top,tip],…] */,base,root,tip=null,line,shine,shade,
    seed=5,ring=null/* height of the light */,lightO=.85,lineO=1/* strength of all drawn lines */,shadeO=.5,tipO=.95,sideTip=null/* tip, sideTip: a colour, or stops [[y,colour,opacity],…] */,
    cells={},ends=null,fine={}/* {cell:[[u0,u1,y0,y1,strength],…]} instead of the hairs made here */,top=null,bottom=null,crownTop=null,crownBottom=null,crownEnds=null,edgeK=[1,.7,1,.5,.85,.4,.9,.55,.4],edgeO=[.9,.7,.9,.45,.8,.25,.8,.45,.3],lift=[1,6,-4,6,-6,1,5,0,4,-3]/* the light sits a little higher or lower in every lock */,grad=null,gradCrown=null,lights=null,texel=1.6}={})=>{
    const {U,Y}=head();root??=darker(base,line,.28,20);shine??=lighter(base,40);shade??=darker(base,line,.55,44);
    const fe=fringe?frame(fringe):null,nF=fe?fe.locks.length:0,nS=Array.isArray(side)?side.length:side,nC=crown?(crown.edges?.length||5)-1:0;
    // width of a cell = width of the lock in the middle of its length
    const auto=fe?fe.locks.map(({l,r,kind})=>{const at=(e,t)=>cr(e,t),d=[.45,.65,.85].map(t=>{const a=at(l,t),b=at(r,t);return Math.abs(a[0]-b[0])*(kind==='s'?22*U:1)}),w=d.reduce((a,b)=>a+b)/3/U;return Math.round(Math.max(9,Math.min(26,w*1.1)))}):[];
    const CW=[...(cells.fringe||auto),...(cells.side||Array(nS).fill(24)),...(cells.crown||[21,24,24,24,24,24].slice(0,nC))],n0=(cells.fringe||auto).length,n1=n0+(cells.side?.length??nS),CX=CW.map((_,i)=>CW.slice(0,i).reduce((a,b)=>a+b,0)+3),W=CW.reduce((a,b)=>a+b,0)+6;
    const YT=top??(fe?fe.top+7*U:Y(.986)),YB=bottom??Math.min(fe?fe.low-5*U:1e9,...(Array.isArray(side)?side.map(s=>s[1]-5*U):[]),fe?1e9:Y(.307)),SP=YT-YB,H=SP/U,RT=crownTop??Y(1.0326),RB=crownBottom??Y(-.0372),ym=y=>YT-(RT-y)*SP/(RT-RB),yp=y=>(YT-y)/U;
    const rg=ring??Y(.7256),en=ends||fe?.ends||[],ce=crownEnds||(crown?crownTable(crown).edges.map(e=>e.at(-1)[1]-6*U):[]),pick=(A,i)=>A[i%A.length];
    const rib=(P,w,n=22)=>{const A=[],B=[],at=t=>{const f=t*(w.length-1),i=Math.min(w.length-2,Math.floor(f));return w[i]+(w[i+1]-w[i])*(f-i)};for(let i=0;i<=n;i++){const [x,y]=cr(P,i/n),h=at(i/n)/2;A.push(r2(x-h)+' '+r2(yp(y)));B.unshift(r2(x+h)+' '+r2(yp(y)))}return 'M'+[...A,...B].join('L')+'Z'};
    let s0=seed;const rn=()=>(s0=(s0*1103515245+12345)%2147483648)/2147483648,lines=[],soft=[],light=[],hairs=[];
    // edge between two locks: thick dark wedge at the root, where the locks are narrow, thin line down to the split
    const d=v=>YT-v*U,edge=(x,y1,k=1,l=.75)=>{lines.push([rib([[x,d(6)],[x,d(28)],[x,d(48)],[x,(d(48)+y1)/2],[x,y1-3*U]],[7*k*k,2.6*k,1.5*k,1.1*k,1.4*k]),l*lineO]);soft.push(rib([[x+1.5,d(5)],[x+1.5,d(32)],[x+1.2,d(57)],[x+1.2,y1]],[15,8,5.5,5.5]))};
    if(n0)for(let i=0;i<=n0;i++)edge(i<n0?CX[i]:CX[n0-1]+CW[n0-1],en[i]??en.at(-1),pick(edgeK,i),pick(edgeO,i));
    for(let c=n0;c<n1;c++)for(const x of [CX[c],CX[c]+CW[c]])edge(x,Array.isArray(side)?side[c-n0][1]:d(142));
    if(CW.length>n1)for(let i=n1;i<=CW.length;i++){const x=i<CW.length?CX[i]:CX.at(-1)+CW.at(-1),j=i-n1,e=ym(ce[j]??ce.at(-1)),k=pick([.9,.5,1,.55,.75],j),y=v=>ym(RT-v*U);lines.push([rib([[x,y(0)],[x,y(18)],[x,y(47)],[x,(y(47)+e)/2],[x,e]],[1.8*k,2.1*k,1.7*k,1.1*k,j===0?1.3:.05]),pick([.8,.5,.85,.5,.6],j)*lineO]);soft.push(rib([[x+1.5,y(0)],[x+1.5,y(32)],[x+1.5,y(82)],[x+1.5,e]],[9*k,8*k,6*k,.5]))}
    // hairs drawn inside the lock when nothing is given: one in narrow, two in wide locks, never equal
    const HP=[[.5,.56,.28,.78,.8],[.34,.46,.18,.81,.9],[.6,.55,.29,.82,.9],[.3,.42,.19,.89,.9],[.66,.58,.33,.92,.8],[.42,.36,.25,.84,.7]],HC=[[.35,.42,.09,.57,1],[.62,.55,.22,.77,.8],[.52,.5,.01,.74,1.5],[.2,.28,.07,.48,.8],[.7,.62,.22,.83,.9]],hair=c=>{if(fine[c])return fine[c];const w=CW[c],hi=c>=n1,Q=hi?HC:HP,T=hi?RT:YT,B=hi?RB:YB,n=w>20?2:w>=10?1:0,o=[];for(let i=0;i<n;i++){const [a,b,p,q,k]=pick(Q,c*2+i*3);o.push([a,b,T-(T-B)*p,T-(T-B)*q,k*(i?.8:1)])}return o};
    for(let c=0;c<CW.length;c++){const w=CW[c],x0=CX[c],X=u=>x0+w*u,big=w>13,hi=c>=n1,my=hi?ym:y=>y;
      for(const [u0,u1,y0,y1,k] of hair(c)){const a=(rn()-.5)*.08,e=(rn()-.5)*14*U;hairs.push([rib([[X(u0+a),my(y0+e)],[X(u0+(u1-u0)*.35+a),my(y0+e-(y0-y1)*.35)],[X(u0+(u1-u0)*.7+a),my(y0+e-(y0-y1)*.7)],[X(u1),my(y1)]],[.1,.95*k,1.05*k,.15]),.6*lineO])}
      // light: scooped from above, ends in long points below
      const m=(hi?rg+pick([10,-4,7,-2],c-n1)*U:rg+pick(lift,c)*U)+(rn()-.5)*3*U,n=big?(w>20?3:2):1,RG=hi&&pick([[0,1],[.26,1],[0,.8],[.1,1]],c-n1)||[0,1],P=[];P.push([.1,m+(11+rn()*4)*U]);P.push([.24,m+8*U]);P.push([.42,m+1*U]);P.push([.6,m]);P.push([.78,m+6*U]);P.push([.9,m+(13+rn()*3)*U]);
      const lo=[];for(let i=0;i<n;i++){const a=.92-.84*i/n,b=.92-.84*(i+1)/n,l=13+rn()*13;lo.push([a,m-(5+rn()*3)*U],[a*.62+b*.38,m-(10+l*.4)*U],[(a+b)/2,m-(10+l)*U],[a*.3+b*.7,m-(8+l*.35)*U])}lo.push([.08,m-3*U]);
      const Q=[...P,...lo,P[0]],K=[];for(let i=0;i<=120;i++){const [u,y]=cr(Q,i/120);K.push(r2(X(RG[0]+(RG[1]-RG[0])*Math.max(.04,Math.min(.96,u))))+' '+r2(yp(hi?ym(y):y)))}light.push('M'+K.join('L')+'Z')}
    const st=(o,c,a)=>`<stop offset="${o}" stop-color="${c}"${a===undefined?'':` stop-opacity="${a}"`}/>`,f=y=>r2((YT-y)/SP),lg=(id,s,x='')=>`<linearGradient id="${id}" ${x||'x1="0" y1="0" x2="0" y2="1"'}>${s}</linearGradient>`,
      G=grad||[[.0274,root],[.219,mix(root,base,.4)],[.39,mix(root,base,.8)],[.596,base],[.973,mix(base,root,.2)]].map(([k,c])=>[YT-SP*k,c]),GC=gradCrown||[[.0174,root],[.139,mix(root,base,.4)],[.27,mix(root,base,.75)],[.53,base],[.965,mix(base,root,.25)]].map(([k,c])=>[RT-(RT-RB)*k,c]),
      [l0,l1,l2,l3=l1,l4=l2]=lights||[shine,mix(shine,base,.12),mix(shine,base,.6)],lx=(a,b)=>`gradientUnits="userSpaceOnUse" x1="0" y1="${yp(a)}" x2="0" y2="${yp(b)}"`,CT=CX[n1]??W,ST=CX[n0]??CT;
    const TT=!tip?null:Array.isArray(tip)?tip:[[d(80),mix(tip,base,.25),0],[d(110),mix(tip,base,.35),r2(.62*tipO/.95)],[d(138),tip,tipO]],t2=sideTip||(typeof tip==='string'?mix(tip,base,.7):null),TS=!t2?null:Array.isArray(t2)?t2:[[d(112),t2,0],[d(140),t2,r2(.8*tipO/.95)]];
    const code=`<defs>${lg('g',G.map(([y,c])=>st(f(y),c)).join(''))}${lg('g3',GC.map(([y,c])=>st(f(ym(y)),c)).join(''))}${TT?lg('t',TT.map(([y,c,o])=>st(f(y),c,o)).join('')):''}${TS?lg('t2',TS.map(([y,c,o])=>st(f(y),c,o)).join('')):''}
${lg('l3',st(0,l0)+st(.5,l3)+st(1,l4),lx(ym(rg+24*U),ym(rg-22*U)))}${lg('l',st(0,l0)+st(.5,l1)+st(1,l2),lx(rg+16*U,rg-28*U))}<filter id="b" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.5 2.5"/></filter><filter id="c"><feGaussianBlur stdDeviation=".3"/></filter></defs>
<rect width="${W}" height="${H}" fill="url(#g)"/><rect x="${CT}" width="${W-CT}" height="${H}" fill="url(#g3)"/>${TT?`<rect width="${ST}" height="${H}" fill="url(#t)"/>`:''}${TS&&CT>ST?`<rect x="${ST}" width="${CT-ST}" height="${H}" fill="url(#t2)"/>`:''}
<g filter="url(#b)" fill="${shade}" opacity="${shadeO}">${soft.map(d=>`<path d="${d}"/>`).join('')}</g><g filter="url(#c)" fill="url(#l)" opacity="${lightO}">${light.map((d,i)=>`<path ${i>=n1?'fill="url(#l3)" ':''}d="${d}"/>`).join('')}</g><g fill="${line}">${[...hairs,...lines].map(([d,o])=>`<path opacity="${o}" d="${d}"/>`).join('')}</g>`;
    let mat=null;const start={fringe:0,side:n0,crown:n1},pic={code,size:[W,H],base,root,line,shade,
      get mat(){return mat??=F.svg(code,{w:W,h:H,big:true})},
      // place in the picture: group and number of the lock, u -1…1 across it, y height
      uv(group,c,u,y){const i=start[group]+c,v=group==='crown'?ym(y):y;return [Math.max(.004,Math.min(.996,(CX[i]+CW[i]*(.5+u*.5))/W)),Math.max(.01,Math.min(.99,(YT-v)/SP))]},
      // a strand that lies beside the shell gets a cell of the same picture; call it after F.strandLines. flip: its left and right edge are changed over
      paint(name,group='side',c=0,{flip=false}={}){const m=pic.mat;for(const p of F.parts.filter(p=>typeof name==='string'?p.name===name:name.test(p.name)))for(const f of p.faces)if(f.c.every(c=>c.su)&&typeof f.m!=='string'){f.m=m;for(const q of f.c)q.t=pic.uv(group,c,q.su[0]*.94*(flip?-1:1),q.p[1])}pic.fine();return pic},
      fine(k=texel){const m=pic.mat;if(m.svg>=100)F.cfg.texel={...F.cfg.texel,['w'+(m.svg-100)]:k};return pic}};
    return pic};

  // ---------- tables of the fringe, completed: edges from her right to her left, then the corner. Used by the picture and by the builder
  const frame=({edges,tips,corner=null,ends=[],bend=[],by='length'})=>{const {U,w:HW}=head(),q=e=>by==='point'?e:even(e),FE=edges.map(q),n=FE.length;if(tips.length!==n-1)throw Error(`fringeShell: ${n} edges need ${n-1} tips, there are ${tips.length}`);
    const locks=[],T=tips.map(t=>Array.isArray(t)?{t}:t),E=[0,1].map(k=>ends[k]||(Math.abs(edges[k?n-1:0].at(-1)[0])>.75*HW?'turn':'corner'));
    // corner = the side of the fringe toward a free forehead: from its front face back to the skin. Without it one looks between fringe and forehead. Made up here unless read in the side drawing
    const side=k=>{const given=corner&&(corner.edges?(k?corner:null):corner[k?'end':'start']);if(given)return {edges:given.edges.map(q),tips:given.tips,bend:given.bend||[]};if(E[k]!=='corner')return null;const e=FE[k?n-1:0],y0=e[0][1],y1=e.at(-1)[1],y=t=>y0+(y1-y0)*t,tt=T[k?n-2:0].t,g=.5*(y1+tt[1]);
      return {edges:[Array.from({length:9},(_,i)=>[.05-.04*i/8,y(i/8)+(i===8?2*U:0)])],tips:[[.42,Math.min(y1-14*U,g-2*U)]],bend:[]}};
    const [a,b]=[side(0),side(1)];
    if(a){const S=[FE[0].map(([,y])=>[1,y]),...a.edges];for(let i=a.edges.length;i>0;i--)locks.push({kind:'s',q:-1,l:S[i],r:S[i-1],il:i,ir:i-1,tip:{t:a.tips[i-1],z:a.bend[i-1]}})}
    for(let i=0;i<n-1;i++)locks.push({kind:'f',q:0,l:FE[i],r:FE[i+1],i,tip:{...T[i],z:T[i].z??bend[i]},c0:i===0&&!!a,c1:i===n-2&&!!b});
    if(b){const S=[FE[n-1].map(([,y])=>[1,y]),...b.edges];for(let i=0;i<b.edges.length;i++)locks.push({kind:'s',q:1,l:S[i],r:S[i+1],il:i,ir:i+1,tip:{t:b.tips[i],z:b.bend[i]}})}
    const last=e=>e.at(-1)[1];return {FE,locks,under:[!a&&E[0]!=='corner',!b&&E[1]!=='corner'],turn:[!a&&E[0]==='turn',!b&&E[1]==='turn'],ends:[...locks.map(l=>last(l.l)),last(locks.at(-1).r)],top:Math.max(...FE.map(e=>e[0][1])),low:Math.min(...T.map(t=>t.t[1]))}};

  // F.fringeShell(name,Hu,{edges,tips,…})
  // edges  [[x,y],…] per line between two locks, front drawing, from her right to her left, each from the root (on the parting or crown) down to the place where its two locks part. The outer edges too. n locks have n+1 edges
  // tips   the n points: [x,y], or {t:[x,y],l:[[x,y],…],r:[…],z} with free edges read in the drawing (l,r: points between split and tip, for long gaps where skin shows) and z px forward or back
  // ends   [right,left] how the surface stops at her right and left: 'corner' = goes round back to the forehead (free forehead beside it), 'turn' = a side lock lies beside it: turned in to the skin without a point or an outline, so that nobody looks in between, 'under' = open edge, wholly hidden under another lock. Unset: 'turn' when that edge ends at the temple, else 'corner'
  // corner {edges:[[[f,y],…],…],tips:[[f,y],…]} the same read in the side drawing: f 1 = front of the fringe … 0 = forehead; first the one next to the front. {start,end} for both sides
  // out    [[y,px],…] distance of the front from the skin in the profile, read in the side drawing; without it a round: out from the root, fullest over the brows, points back to the face
  F.fringeShell=(name,Hu,{edges,tips,corner=null,ends=[],bend=[]/* px per lock: single points a little forward or back, the profile then shows locks and no board */,by='length',
    out=null,body=null/* px between the inner side and the front, about 10 on a head 215 px high */,full=null/* px it stands out more at the fullest place */,curl=null/* [y where the points begin to turn back, y where they reach the face] */,curlPow=2.3,touch=null/* px over the skin there */,temple=.5/* how much closer it lies at the temple */,
    rows=9,tipRows=6,ridge=null,lead=null/* px the free edge goes on in its own direction before it bends into the point; default: half the gap */,pic=null,colors=null,cell='fringe',inside=null,bone=F.hairW||'head',lineW=.6,...o})=>{
    const {U,w:HW,Y}=head(),fr=frame({edges,tips,corner,ends,bend,by});pic??=F.shellPicture({fringe:{edges,tips,corner,ends,bend,by},...colors}).fine();inside??=darker(pic.base,pic.line,.35,30);body??=10*U;full??=4.5*U;touch??=3*U;ridge??=2.1*U;
    const root=fr.top,low=fr.low,c0=curl?curl[0]:half(low+Math.min(.27*F.H.H,.56*(root-low))),c1=curl?curl[1]:low,dc=c0-c1,hx=half(.794*HW),y0=Y(.767),y1=Y(.93),yh=Y(.8),yr=Y(.9535);
    const G=[[.3163,9],[.3721,11],[.4419,14],[.5116,15],[.5814,15],[.6512,15.5],[.7209,16.5],[.7953,19]].map(([s,v])=>[Y(s),v*U]),steep=x=>1+1.2*sm(.88*HW,1.02*HW,Math.abs(x)); // at the temple the skin runs back: the same depth there is less thickness
    // z of the front. Over the skin as far up as the hairline, above it on the round of the hair
    // the hull holds the profile read in the side drawing: the fringe stands at most one layer outside it, else a high crown gets a knee over the forehead
    const skin=(x,y)=>F.hullZ(x,y),lim=(x,y,z)=>y>=Hu.top-.6*U?z:Math.max(Math.min(z,Hu.pt(['f',x,y]).p[2]+(3.2+4.3*sm(Y(.955),Y(.885),y)+40*sm(c1,c1-.05*dc,y))*U),y>y0?-1e9:skin(x,y)+13*U),wall=(x,y)=>{const t=Math.max(0,Math.min(1.05,(c0-y)/dc)),tu=touch*steep(x);if(out){const v=skin(x,y)+tab(out,y)*(1-temple*Math.pow(Math.min(1,Math.abs(x)/hx),2.2))*steep(x);return v}
      const wd=1-temple*Math.pow(Math.min(1,Math.abs(x)/hx),2.2),b=lim(x,y,skin(x,y)+Math.max(6*U,tab(G,y)*wd)*steep(x)+body)+full*sm(c0-45*U,c0-12*U,y)*sm(c0+32*U,c0+5*U,y);return b+(skin(x,y)+tu-b)*Math.pow(t,curlPow)},
      zF=(x,y)=>{if(y<=y0)return wall(x,y);const t=sm(y0,y1,y),u=(y-y0)/(40*U),h=Hu.pt(['f',x,Math.min(y,Hu.top-.6*U)]).p[2]+2*U;return lim(x,y,(1-t)*(wall(x,y0)-u*22*U*(1-t))+t*h)};
    const exOf=q=>{/* the outer edge, carried on below its end: the point of the corner hangs there */const Q=[...fr.FE[q>0?fr.FE.length-1:0]].reverse().map(([x,y])=>[y,x]),g=Math.max(-.55,Math.min(.55,1.5*(Q[1][1]-Q[0][1])/(Q[1][0]-Q[0][0]||1)));return y=>y<Q[0][0]?Q[0][1]+(y-Q[0][0])*g:tab(Q,y)},EX={1:exOf(1),[-1]:exOf(-1)};
    const back=(x,y)=>y>yh?Hu.pt(['f',x,y]).p[2]-12*U*sm(yr,yh,y)-1*U:F.hullZ(x,y)+1.5*U;
    const P=(kind,q,v)=>{if(kind==='s'){const [f,y]=v,x=EX[q](y),b=zF(x,y)-1.5*U,a=Math.min(b-6*U,back(x,y));return [x+q*(.8*U)-q*(1.6*U)*Math.pow(f-.5,2)*4*.5,y,a+(b-a)*f]}return [v[0],v[1],zF(v[0],v[1])]};
    const NR=rows,NT=tipRows,memo=new Map,high=fr.top>F.H.top/* roots on the crown: there a small step down is a long way to the front, so the rows are spaced in space and not in the drawing */,pts=(kind,q,e,id)=>{const k=id;if(memo.has(k))return memo.get(k);const r=high?even(Array.from({length:49},(_,i)=>P(kind,q,cr(e,i/48))),NR).map((p,k)=>p[1]<y1-8*U?p:Hu.at(p,k?Math.max(Hu.over(p),3.8*U*sm(y1-8*U,y1+6*U,p[1])):-1.5*U)):Array.from({length:NR+1},(_,k)=>P(kind,q,cr(e,Math.pow(k/NR,.92))));memo.set(k,r);return r};
    const nF=p=>{const e=1.5*U,[x,y]=p;if(y>Hu.top-7*U)return Hu.nor(p);return norm([-(zF(x+e,y)-zF(x-e,y))/(2*e),-(zF(x,y+e)-zF(x,y-e))/(2*e),1])},
      nS=(q,i,p)=>{const n=nF(p);return i===0?norm([q*.75,n[1]*.6,.7]):norm([q,n[1]*.25,i===1?.16:.1])};
    const fs=[],mat=pic.mat,nL=fr.locks.length,fN=fr.FE.length;
    fr.locks.forEach((l,c)=>{const s=l.kind==='s',q=l.q,corn=s||l.c0||l.c1,
        id=(r)=>s?((r?l.ir:l.il)===0?'f'+(q>0?fN-1:0):q+'s'+(r?l.ir:l.il)):'f'+(l.i+r),
        edgePts=r=>{const k=id(r);if(k[0]==='f')return pts('f',0,fr.FE[+k.slice(1)],k);return pts('s',q,r?l.r:l.l,k)},L=edgePts(0),R=edgePts(1),
        nE=(r,p)=>s?nS(q,r?l.ir:l.il,p):(r===0&&l.c0)?nS(-1,0,p):(r===1&&l.c1)?nS(1,0,p):nF(p),NL=L.map(p=>nE(0,p)),NRr=R.map(p=>nE(1,p)),
        US=corn?[-1,0,1]:[-1,-.5,0,.5,1],tp=l.tip.t,T=P(l.kind,q,tp).map((v,k)=>k===2?v+(l.tip.z||0):v),
        // the free edge: goes on in its own direction and bends into the point; or as read in the drawing
        cut=(E,r)=>{const src=r?l.r:l.l,[ax,ay]=src.at(-1),[bx,by]=src.length>12?src.at(-3):src.at(-2),ln=Math.hypot(ax-bx,ay-by)||1,A=[ax,ay],ld=lead??Math.min(24*U,.55*Math.hypot(tp[0]-ax,tp[1]-ay)),D=[(ax-bx)/ln*ld,(ay-by)/ln*ld],m=[0,1].map(i=>(A[i]+D[i])*.5+(A[i]+tp[i])*.25),read=r?l.tip.r:l.tip.l,way=read&&even([A,...read,tp]);
          return k=>{const v=way?cr(way,k):[0,1].map(i=>(1-k)*(1-k)*A[i]+2*k*(1-k)*m[i]+k*k*tp[i]),p=P(l.kind,q,v);if(k===1)return [...T];const e=E.at(-1),p0=P(l.kind,q,A);return p.map((z,i)=>z+(e[i]-p0[i])*(1-k)*(1-k))}},cl=cut(L,0),cR=cut(R,1);
      lock(fs,{NR,NT,US,L,R,T,mat,inside,deep:[6*U,.42],from:3,rim:true,uv:(u,p)=>pic.uv(cell,c,u*.96,p[1]),
        row:(k,low,t)=>({a:low?cl(t):L[k],b:low?cR(t):R[k],na:NL[Math.min(k,NR)],nb:NRr[Math.min(k,NR)]}),
        place:({k,u,m,a,b,na,nb,wd})=>{const n0=norm(add(mul(na,1-m),mul(nb,m))),h=Math.min(ridge,wd*.2)*sm(0,3,k),round=(s?Math.min(l.il,l.ir)===0:l.c0||l.c1)?wd*.10*(1-u*u):0;return {n0,p:add(add(mul(a,1-m),mul(b,m)),mul(n0,h*(1-u*u)+round))}},
        tilt:(k,low,t)=>low?.75+.5*t:.5*sm(0,3,k),
        quiet:(i,k)=>k<NR-1&&(c===0&&fr.under[0]&&i<2||c===nL-1&&fr.under[1]&&i>=US.length-3),quietIn:k=>k<NR-1});
      for(const [k,q] of [[0,-1],[1,1]])if(fr.turn[k]&&c===(k?nL-1:0)){const E=k?R:L,cu=k?cR:cl,W=[];for(let i=1;i<=NR+NT-1;i++){const p=i<=NR?E[i]:cu((i-NR)/NT);const n=norm([q,.1,.35]),b=p[1]>y1?Hu.at([p[0]-q*2*U,p[1],p[2]],-4*U)/* on the crown: down into the hull */:[p[0]-q*2*U,p[1],Math.min(p[2]-1,back(p[0],p[1]))],g=(p,u)=>({p,n,t:pic.uv(cell,c,u,p[1]),a:[p[0],p[1]]});W.push([g(p,q*.96),g(b,q*.7)])}for(let i=1;i<W.length;i++){const [a,b]=W[i-1],[d,e]=W[i];const iv=v=>({...v,p:[v.p[0]-q*1.2*U,v.p[1],v.p[2]],n:mul(v.n,-1),t:[.5,.5]})/* a little further in: two faces in one place flicker */,w=[q,.3,.1],w2=mul(w,-1);tri(fs,mat,a,b,e,w,{nl:true});tri(fs,mat,a,e,d,w,{nl:true});tri(fs,inside,iv(a),iv(b),iv(e),w2,{nl:true});tri(fs,inside,iv(a),iv(e),iv(d),w2,{nl:true})}}});
    F.push(name,fs,{bone,soft:true,ao:false,lineW,...o});return {zF,pic,name,part:F.parts.at(-1)}};

  // ---------- the crown. The tables are those of a head 215 px high (hull 98 px to each side, 101 to the front, 107 to the back), laid over the hull of this one
  const mapZ=Hu=>{const {Y}=head();if(!Hu)return {z:v=>v,x:v=>v};const [xl,xr,zf,zb,zc]=Hu.row(Y(.5116));return {z:v=>half(v>-30?zc+(v+30)/131*(zf-zc):zc+(v+30)/75*(zc-zb)),x:v=>half(v/96*(xr-xl)/2)}};
  const crownTable=({edges=null,tips=null,roots=null}={},Hu=null)=>{const {Y,U}=head(),M=mapZ(Hu),y=v=>Y((v-1240)/215),e=edges||[[[74,1433],[80,1412],[79,1392],[71,1372],[59,1352],[46,1334]],[[43,1441],[39.5,1421],[33.5,1397],[26.5,1372],[18,1347],[9,1322]],[[13,1447],[5,1429],[-3.5,1403],[-12,1376],[-20,1346],[-27,1314]],[[-16,1449],[-30,1433],[-42.5,1409],[-50.5,1380],[-55,1346],[-57,1306]],[[-38,1449],[-58,1434],[-76,1410],[-86,1380],[-88,1348],[-86,1306]]].map(e=>e.map(([a,b])=>[M.z(a),y(b)]));
    return {edges:e,roots:roots||[62,51,27,-7,-25].map(M.z),tips:tips||[['p',M.x(89),y(1286),M.z(10)],['p',M.x(93),y(1244),M.z(-20)],['l',M.z(-47),y(1210),-2*U],['l',M.z(-76),y(1236),-9*U]]}};
  // F.crownShell(name,Hu,{part,…}) -> parts name+'L', name+'R': one closed dome a side, from the parting line to behind the ears, four uneven locks a side
  // part   z => x of the parting line, or [x at the hairline, z there, z of the whorl]. Left out: no parting, all locks run from the whorl (whorl: its z; default the top of the hull)
  // edges  [[z,y],…] x5 from the side drawing, from the parting (front lock first) down to where the locks part; both sides use the same table. roots: z of their five starting points on the parting line. tips: four, ['p',|x|,y,z] in space or ['l',z,y,px over the hull]
  // melt   the first lock keeps its outline, the ends of the others run without one into the long hair they lie on (false: short hair, every point is seen)
  F.crownShell=(name,Hu,{part=null,whorl=null,edges=null,roots=null,tips=null,high=[1.6,1.8,2,2.2,2.4]/* px over the hull at the parting */,low=[.2,.2,.2,1.2,3.4]/* … and further down */,melt=true,rows=10,tipRows=5,ridge=1.3,turn=true,pic=null,colors=null,cell='crown',inside=null,rear=null,bone=F.hairW||'head',lineW=.6,...o})=>{
    const {U}=head(),T0=crownTable({edges,roots,tips},Hu),E=T0.edges,wz=part||roots?null:whorl??Hu.row(Hu.top)[4],RZ=wz===null?T0.roots:T0.roots.map((_,i)=>wz+[9,6,2,-3,-7][i]*U),TP=T0.tips,n=E.length-1,NR=rows,NT=tipRows,pick=(A,i)=>A[Math.min(i,A.length-1)],HP=E.map((_,i)=>pick(high,i)*U),HE=E.map((_,i)=>pick(low,i)*U),R=ridge*U;
    pic??=F.shellPicture({crown:T0,...colors}).fine();inside??=darker(pic.base,pic.line,.35,30);rear??=darker(pic.base,pic.line,.22,18);
    const PX=typeof part==='function'?part:(([x,a,b])=>z=>{const t=Math.max(0,Math.min(1,(z-b)/(a-b)));return x*t*t*(3-2*t)})(part||[0,1,0]),mat=pic.mat,zt=40*U;
    for(const s of [1,-1]){const fs=[],at=(z,y,h)=>Hu.at(Hu.pt([s>0?'l':'r',z,y]).p,h),
        root=RZ.map((z,i)=>Hu.at([PX(z),Hu.top+7.6*U-(z>zt?(z-zt)*.9:0),z],HP[i])),
        X=E.map((e,i)=>{const C=[root[i],...e.map(([z,y])=>at(z,y,HE[i]))];const V=wz===null?null:even(C,NR);return Array.from({length:NR+1},(_,k)=>{const p=V?V[k]:cr(C,Math.pow(k/NR,1.05)),h=HP[i]+(HE[i]-HP[i])*sm(0,.5,k/NR);return k?Hu.at(p,h):p})}),NO=X.map(e=>e.map(p=>Hu.nor(p)));
      for(let c=0;c<n;c++){const L=X[c],Rr=X[c+1],q=TP[c],T=q[0]==='p'?[s*q[1],q[2],q[3]]:at(q[1],q[2],q[3]),
          cut=A=>k=>{const a=A.at(-1),d=sub(a,A.at(-2));return a.map((v,i)=>{const m=v+d[i]*1.4;return (1-k)*(1-k)*v+2*k*(1-k)*(m*.5+(v+T[i])/2*.5)+k*k*T[i]})},cl=cut(L),cR=cut(Rr);
        lock(fs,{NR,NT,US:[-1,-.5,0,.5,1],L,R:Rr,T,mat,inside,deep:[4*U,.3],from:NR-2,rim:false,uv:(u,p)=>pic.uv(cell,c,u*.97,p[1]),
          row:(k,lo,t)=>{const a=lo?cl(t):L[k],b=lo?cR(t):Rr[k];return {a,b,na:lo?Hu.nor(a):NO[c][k],nb:lo?Hu.nor(b):NO[c+1][k]}},
          place:({k,low:lo,t,u,m,a,b,na,nb,wd})=>{const rg=R*sm(1,4,k);let p=add(mul(a,1-m),mul(b,m));if(!lo&&k){const h=(Hu.over(a)*(1-m)+Hu.over(b)*m);p=Hu.at(p,h+rg*(1-u*u))}else if(lo)p=add(p,mul(norm(add(mul(na,1-m),mul(nb,m))),(rg+1.2*U*t)*(1-u*u)+Math.min(2.5*U,wd*.1)*(1-u*u)));return {p,n0:k&&lo?norm(add(mul(na,1-m),mul(nb,m))):Hu.nor(p)}},
          tilt:(k,lo,t)=>lo?.35+.5*t:.22*sm(1,4,k),quiet:(i,k)=>melt&&c>0&&k>=NR-2&&(c===1||i===0||i===3||k>=NR+3),quietIn:k=>melt&&c>0||k<NR+1})}
      // the rear edge turned in under the back hair: an open edge there shows its outline as a loose line above the crown
      if(turn){const e=X[n],N=NO[n],lo=e.map(p=>Hu.at(add(p,[0,0,-3*U]),-5*U)),v=(p,n)=>({p,n,t:[.5,.5],a:[p[0],p[1]]});for(let k=0;k<NR-2;k++){const w=[s*.25,.35,-1],q=[v(e[k],norm(add(N[k],[0,0,-.4]))),v(e[k+1],norm(add(N[k+1],[0,0,-.4]))),v(lo[k+1],norm(add(N[k+1],[0,0,-2]))),v(lo[k],norm(add(N[k],[0,0,-2])))];for(const t of [[0,1,2],[0,2,3]]){const [a,b,c]=t.map(i=>q[i]),g=cross(sub(b.p,a.p),sub(c.p,a.p));if(Math.hypot(...g)>1e-3)fs.push({m:rear,c:dot(g,w)<0?[a,c,b]:[a,b,c]})}}}
      F.push(name+(s>0?'L':'R'),fs,{bone,soft:true,ao:false,lineW,...o})}
    return {pic,edges:E,roots:RZ,tips:TP}};
  F.shellPicture.crownTable=crownTable;
};
