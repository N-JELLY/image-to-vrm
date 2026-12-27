const {add,sub,mul,norm,dot,cross,len}=require('vrm-kit');
const S=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)},tab=(T,v)=>{if(v<=T[0][0])return T[0][1];let i=0;while(i<T.length-2&&T[i+1][0]<v)i++;return T[i][1]+(T[i+1][1]-T[i][1])*Math.min(1,(v-T[i][0])/(T[i+1][0]-T[i][0]))};
const white='#fbf6f1',ink='#3a2d29';
const coat='#f8c9c7',coatS='#dd9b9f',pinkL='#d98f96',whiteS='#ddd2cb',org='#fa9b57',orgD='#c86c38',shoe='#ec9ba2',shoeD='#c9747d',cream='#f6ebdf';
module.exports=F=>{
const {lerp,curve}=F.kit,part=n=>F.parts.find(p=>p.name===n),dye=(name,f)=>{for(const t of part(name).faces)for(const c of t.c)c.s=Math.max(0,Math.min(1,f(c.p)))}; // dye: painted shade 0..1 by place
const spow=(x,p)=>Math.sign(x)*Math.pow(Math.abs(x),p),V=(p,n)=>({p,t:[.5,.5],a:[p[0],p[1]],...(n?{n}:{})}),mean=P=>mul(P.reduce((a,p)=>add(a,p),[0,0,0]),1/P.length);
const side=s=>s>0?'left':'right',mixW=(...L)=>{const w={};for(const [o,k] of L)if(k>1e-4)for(const b in o)w[b]=(w[b]||0)+o[b]*k;return w};
F.shoulderHelper(1);F.shoulderHelper(-1);

// ---- Base body
F.body({type:'girl',roll:60,mat:F.face.skin,chin:[1172,1196,.7],flush:.22,lite:['hand','finger','armL','legU'],fit:{neck:[27,27],arm:25,midArm:26,elbow:24,fore:22,wrist:14.5,knee:35,calf:33,shin:27,ankle:23,palm:[25.5,11.5],finger:6.9},
 hide:(p,t)=>/pelvis|foot/.test(t)||t==='legU'&&p[1]>705||t==='legL'&&p[1]<300||t==='armU'&&dot(sub([Math.abs(p[0]),p[1],p[2]],[157,1009,-33]),norm([17,-33,0]))<6||t==='torso'&&!(p[2]>-30&&p[1]>1160&&Math.abs(p[0])<46)||t==='neck'&&p[1]<1156});
for(const f of part('Body').faces)if(f.tag==='legL'&&f.c.every(c=>c.p[1]<336))f.nl=true; // no skin outline behind the edge of the sock

// ---- One cloth with thickness from a grid G[i][j]: front, rim, lining. The rim normals point sideways in the plane of the cloth, so every free edge gets its ink line.
// open: which edges are free {i0,i1,j0,j1}; wrap: closed in i; deep: how many rows of lining count for the line
const cloth=(name,G,{mat,lining,edge,thick=4,out,open={},wrap=false,shadeRow=null,...o})=>{const n=G.length,m=G[0].length,I=i=>wrap?(i+n)%n:Math.max(0,Math.min(n-1,i)),J=j=>Math.max(0,Math.min(m-1,j)),op={i0:!wrap,i1:!wrap,j0:true,j1:true,...open},M=typeof mat==='function'?mat:()=>mat,Ed=edge||M(0,0),f=[];
  const N=G.map((c,i)=>c.map((p,j)=>{let k=cross(sub(G[I(i+1)][j],G[I(i-1)][j]),sub(G[i][J(j+1)],G[i][J(j-1)]));k=len(k)>1e-6?norm(k):norm(out(p));return dot(k,out(p))<0?mul(k,-1):k}));
  const E=G.map((c,i)=>c.map((p,j)=>{let e=[0,0,0];const t=(a,b)=>{const d=sub(a,b);e=add(e,len(d)>1e-6?norm(d):[0,0,0])};if(op.j0&&j===0)t(p,G[i][1]);if(op.j1&&j===m-1)t(p,G[i][m-2]);if(op.i0&&i===0)t(p,G[1][j]);if(op.i1&&i===n-1)t(p,G[n-2][j]);return len(e)>.1?norm(e):null}));
  const B=G.map((c,i)=>c.map((p,j)=>sub(p,mul(N[i][j],thick)))),fn=(i,j)=>E[i][j]&&norm(add(E[i][j],mul(N[i][j],.5))),bn=(i,j)=>E[i][j]?norm(add(E[i][j],mul(N[i][j],-.3))):mul(N[i][j],-1);
  const q=(a,b,c,d,mm,nl)=>{const T=len(sub(a.p,c.p))<=len(sub(b.p,d.p))?[[a,b,c],[a,c,d]]:[[a,b,d],[b,c,d]];for(const t of T)f.push({m:mm,...(nl?{nl}:{}),c:t.map(x=>({...x}))})},g=(i,j)=>V(G[i][j]),r=(i,j)=>V(G[i][j],fn(i,j)),b=(i,j)=>V(B[i][j],bn(i,j)),ni=wrap?n:n-1;
  for(let i=0;i<ni;i++)for(let j=0;j<m-1;j++){const k=I(i+1);q(g(i,j),g(k,j),g(k,j+1),g(i,j+1),M(i,j));q(b(i,j+1),b(k,j+1),b(k,j),b(i,j),lining,!(E[i][j]||E[k][j]||E[i][j+1]||E[k][j+1]))}
  const nF=f.length;for(let i=0;i<ni;i++){const k=I(i+1);if(op.j0)q(r(k,0),r(i,0),b(i,0),b(k,0),Ed);if(op.j1)q(r(i,m-1),r(k,m-1),b(k,m-1),b(i,m-1),Ed)}
  for(let j=0;j<m-1;j++){if(op.i0)q(r(0,j),r(0,j+1),b(0,j+1),b(0,j),Ed);if(op.i1)q(r(n-1,j+1),r(n-1,j),b(n-1,j),b(n-1,j+1),Ed)}
  let v=0;for(let k=0;k<nF;k+=4){const c=f[k].c.map(x=>x.p);v+=dot(cross(sub(c[1],c[0]),sub(c[2],c[0])),out(c[0]))}if(v<0)for(const x of f)x.c.reverse();
  return F.push(name,f,{smooth:80,...o})};
// ---- Closed skin over rings R[k] (k along, i round), ends closed with a fan
const closed=(name,R,{mat,wrapK=false,...o})=>{const M=typeof mat==='function'?mat:()=>mat,f=F.grid(R.map(r=>[...r,r[0]]),(k,i)=>M(k,i),{}).map(t=>({...t,c:t.c.map(c=>V(c.p))}));for(const [r,k,rev] of [[R[0],0,0],[R.at(-1),R.length-2,1]]){const c=mean(r);r.forEach((p,i)=>{const t=[c,p,r[(i+1)%r.length]];if(rev)t.reverse();f.push({m:M(k,i),c:t.map(p=>V(p))})})}
  return F.push(name,F.orient(f),o)};
const mirror=c=>c.map(p=>[-p[0],p[1],p[2]]);

// ==== Clothes ====
// Short drawers: closes the view from below
F.wear('Drawers',{tags:['pelvis','legU'],mat:whiteS,thick:2,cut:[p=>p[1]-672],lift:4,outline:false,ao:false});
// Blouse: tucked into the band; seen between the edges of the bolero
F.wear('Blouse',{tags:['torso','neck'],mat:white,thick:3,line:'a',ao:{strength:.2},cut:[p=>p[1]-972,p=>p[2]>-10?Math.abs(p[0])*.7-(p[1]-1165):1180-p[1]],lift:(p,t)=>3.5,shape:F.trunkShape([[1125,86,80,-74],[1090,88,91,-78],[1055,87,95,-78],[1020,84,94,-76],[985,80,87,-72],[960,79,84,-70]],{blend:[1090,1150]})});
// Shirt collar: two flaps that meet under the chin
{const C=[[0,1197,-52],[18,1196,-48],[29,1194,-30],[32,1191,-6],[29,1187,14],[17,1178,34],[1.2,1167,47]],E=[[0,1180,-60],[26,1180,-54],[43,1178,-32],[47,1174,-4],[45,1166,24],[34,1156,48],[19,1149.5,60]],m=(P,g)=>{const c=curve(P,2);return g.map(t=>{const x=t*(c.length-1),i=Math.min(c.length-2,Math.floor(x));return lerp(c[i],c[i+1],x-i)})},g=[0,.16,.32,.48,.62,.74,.84,.92,1];
 const half=m(C,g).map((p,k)=>{const e=m(E,g)[k],o=norm([p[0],14,p[2]+4]);return [add(p,[0,-9,0]).map((v,q)=>q===1?v:v*.93),p,add(lerp(p,e,.45),mul(o,4)),e]});
 cloth('Collar',[...half.slice(1).reverse().map(mirror),...half],{mat:white,lining:whiteS,thick:2.6,out:p=>[p[0],26,p[2]+4],open:{j0:false},bone:'torso',smooth:70,line:'a',lineW:.6,ao:{strength:.25}});for(const f of part('Collar').faces)if(f.c.every(c=>Math.abs(c.p[0])<9&&c.p[2]>30))f.nl=true;}
// Waistband with its top seam
const bandR=[[989,79,87,-71],[966,82,87.5,-73.5],[940,86.5,84.5,-75]],bandT=F.trunk(bandR,{exp:2.25});
cloth('Band',Array.from({length:32},(_,i)=>[990,966,940].map(y=>bandT.at(i*11.25,y))),{mat:white,lining:whiteS,wrap:true,thick:3,out:p=>[p[0],0,p[2]+6],bone:'body',line:'a',lineW:.6,smooth:80,ao:{strength:.15}});
F.push('BandLine',F.orient(F.grid(Array.from({length:13},(_,i)=>[988.4,986.9].map(y=>bandT.at(-48+8*i,y,1.3))),ink)).map(f=>f),{bone:'body',outline:false,ao:{strength:0,cast:false}});
if(dot(cross(...(c=>[sub(c[1].p,c[0].p),sub(c[2].p,c[0].p)])(part('BandLine').faces[0].c)),[0,0,1])<0)for(const f of part('BandLine').faces)f.c.reverse();
// Skirt: knife pleats, sixteen round
const skR=[[944,-83,83,80,-72],[920,-98,98,86,-85],[900,-110,110,93,-95],[860,-133,133,106,-114],[820,-155,155,119,-132],[780,-175,175,131,-149],[740,-194,194,143,-166],[700,-212,212,155,-182],[660,-229,229,166,-197],[620,-244,244,176,-211],[580,-257,257,185,-223],[540,-269,269,193,-234],[500,-279,279,200,-243],[460,-287,287,206,-250],[424,-293,293,211,-255]];
F.longSkirt('Skirt',{rows:skR,exp:2.1,ys:[944,915,880,835,785,730,670,610,550,495,455,424],linTop:560,pleats:[{z:-22,side:1,d:7,w:11},{z:-22,side:-1,d:7,w:11},...[-277,-228,-148,-51,57,152,230,277].flatMap(x=>{const o=Math.abs(x)>200?{d:7,w:11}:{d:10.5,w:16};return [{x,...o},{x,back:true,...o}]})],lining:whiteS,back:whiteS,waistPleat:.55,fold:{strip:17},hemRound:0,gapIn:11,backIn:9,linJoin:true,twinBack:true,edgeW:1.6,hem:(q,p,c)=>c.fold?0:3.5*Math.pow(2*c.t-1,2),mat:({shade})=>shade?whiteS:white,ao:{strength:.12},line:'a',lineW:1,rig:{short:true,lap:{lean:1},front:{droop:.1},side:{follow:1},back:{lift:[20,70],kick:.4}}});
for(const f of part('Skirt').faces)for(const c of f.c)if(c.n)c.n=norm(c.n);

// ---- weights of the upper garments
const J=n=>F.j(n),hy=J('hips')[1],ny=J('neck')[1],at4=[.22,.45,.7].map(t=>lerp(hy,ny,t)),TN=['hips','spine','chest','upperChest'],trunkW=y=>{const w={};let k=1;for(let i=2;i>=0;i--){const t=S(at4[i]-42,at4[i]+42,y);w[TN[i+1]]=k*t;k*=1-t}w.hips=k;return w};
// chest cloth: near the shoulder it goes along with the half-turned shoulder joint
const chestW=(p,k=.6)=>{const s=p[0]<0?-1:1,x=Math.abs(p[0]);return mixW([trunkW(p[1]),1-(k*=S(60,104,x)*S(1035,1125,p[1]))],[{[side(s)+'Shoulder_half']:1},k])};
const SH=J('shoulder'),AD=norm(sub(J('elbow'),SH)),armW=s=>p=>{const v=sub([s*p[0],p[1],p[2]],SH),u=dot(v,AD),a=S(-46,26,u),b=S(0,92,u);return mixW([{[side(s)+'Shoulder']:.45,upperChest:.55},1-a],[{[side(s)+'Shoulder_half']:1},a*(1-b)],[{[side(s)+'UpperArm']:1},a*b])};
// Bolero: one cloth from front edge round the back to front edge; the corner at the hem is round
const boR=[[1166,74,36,-60],[1140,95,62,-76],[1110,101,82,-84],[1080,104,93,-88],[1050,106,98,-90],[1020,108,100,-91],[990,113,100,-93],[965,121,99,-95],[935,128,98,-98]],boT=F.trunk(boR,{exp:2.3});
{const edge=[[24,1042],[26.5,1022],[29,1004],[33,986],[39,970],[47,958],[58,950.5],[72,946],[90,944.5]],sd=[63,76,90,104,118,132,148,164,180],azOf=(x,y)=>{let lo=0,hi=89;for(let k=0;k<30;k++){const m=(lo+hi)/2;boT.at(m,y)[0]<x?lo=m:hi=m}return lo};
 const cols=[...edge.map(([x,y])=>({x,b:y})),...sd.map(a=>({a,b:a<=90?945+(a-63)*.26:952-16*Math.sin((a-90)/90*Math.PI/2)}))],half=cols.map(c=>[1166,1143,1115,1085,1050,1010,975,950].map((y0,j)=>{const y=lerp(1166,c.b,j/7),a=c.a??azOf(c.x,y);return boT.at(a,y,0)}));
 cloth('Bolero',[...half.map(mirror),...half.slice(0,-1).reverse()],{mat:coat,lining:pinkL,edge:coatS,thick:4,out:p=>[p[0],0,p[2]],open:{j0:false},bone:p=>chestW(p),smooth:80,line:'a',ao:{strength:.22}});
 // level normals: the flare at the hem does not catch the light from above
 const P=new Map,k=p=>p.map(v=>Math.round(v*50)).join();for(const f of part('Bolero').faces)if(f.m===coat){const c=f.c.map(x=>x.p),n=cross(sub(c[1],c[0]),sub(c[2],c[0]));for(const x of f.c)P.set(k(x.p),add(P.get(k(x.p))||[0,0,0],n))}
 for(const f of part('Bolero').faces)if(f.m===coat)for(const x of f.c){const n=P.get(k(x.p));x.n=norm([n[0],n[1]*(x.p[1]>1120?1:.15),n[2]])}}
// The ink ring is printed flat across the disc (plain projection, no wrapped strip): thinning may drop corners and the picture stays
const btn=F.svg('<rect width="100" height="100" fill="#d9c9b8"/><circle cx="50" cy="50" r="46" fill="'+ink+'"/><circle cx="50" cy="50" r="39" fill="'+cream+'"/>',{w:100,h:100}),button=(name,c,d,rows,bone)=>{const x=norm(cross([0,1,0],d)),y=cross(d,x),n=12,at=[49.5,46,39,24,0],P=Array.from({length:n},(_,i)=>{const a=i/n*2*Math.PI;return rows.map(([h,r])=>add(c,add(mul(d,h),add(mul(x,r*Math.cos(a)),mul(y,r*Math.sin(a))))))});F.push(name,F.orient(F.grid(P,btn,{wrapU:true,T:(q,j)=>[.5+at[j]/100*Math.cos(q/n*2*Math.PI),.5-at[j]/100*Math.sin(q/n*2*Math.PI)]})),{bone,outline:false,smooth:60,ao:false})};
const onB=F.on('Bolero');
F.both((s,n)=>{const p=[65,1001],q=(x,y)=>onB(s*(65+x),1001+y),z=Math.max(q(0,0),(q(12,0)+q(-12,0))/2,(q(0,12)+q(0,-12))/2)+1,d=norm([s*(q(-12,0)-q(12,0))/24,(q(0,-12)-q(0,12))/24,1]);
 button('Button'+n,[s*p[0],p[1],z],d,[[-1,13.6],[1.8,14.1],[2.6,12.2],[5.4,8.5],[6.4,.05]],()=>trunkW(1001))});
// Puff sleeves: rows outer point, inner point, z front, z back. Shade and gathers are printed
const puff=F.svg(`<rect width="100" height="100" fill="${coat}"/><path d="M0 100V93Q3 93 5 90Q7 85 10.500 85Q14 86 16 90.500Q19 95 25 92Q32 88 37 70Q41 48 43.500 30L45.500 22Q46.500 44 45 60Q50 72 55 60Q53.500 44 54.500 22L56.500 30Q59 48 63 70Q68 88 75 92Q81 95 84 90.500Q86 86 89.500 85Q93 85 95 90Q97 93 100 93V100Z" fill="${coatS}"/><g fill="none" stroke="#8d5257" stroke-width=".55" stroke-linecap="round"><path d="M16.500 100Q15 92 10.500 87M8.500 100Q7.500 95 6.500 91M83.500 100Q85 92 89.500 87M91.500 100Q92.500 95 93.500 91M27 100Q26 97 24.500 95M73 100Q74 97 75.500 95"/></g>`,{w:100,h:100,big:true});
F.both((s,n)=>{const R=curve([[100,1164,62,1148,-14,-58],[121,1156,84,1124,-3,-69],[140,1140,97,1106,4,-77],[153,1122,103,1084,9,-85],[166,1104,106,1062,14,-91],[185,1092,107,1044,20,-98],[199,1078,107,1030,23,-103],[204.5,1060,108.500,1018,23,-104],[202,1043,112,1009,15,-96],[196,1032,117,1003,4,-85],[189,1026,121,1001,-4,-76]],2),nu=26,L=[0];for(let i=1;i<R.length;i++)L.push(L[i-1]+Math.hypot(R[i][0]+R[i][2]-R[i-1][0]-R[i-1][2],R[i][1]+R[i][3]-R[i-1][1]-R[i-1][3])/2);
 const P=Array.from({length:nu},(_,i)=>R.map(([ox,oy,ix,iy,f,b])=>{const a=i/nu*2*Math.PI,c=spow(Math.cos(a),2/2.25),z=spow(Math.sin(a),2/2.25);return [s*((ox+ix)/2+(ox-ix)/2*c),(oy+iy)/2+(oy-iy)/2*c,(f+b)/2-(f-b)/2*z]}));
 F.push('Puff'+n,F.orient(F.grid(P,puff,{wrapU:true,T:(q,j)=>[q/nu,L[j]/L.at(-1)]})),{bone:armW(s),line:'a',smooth:180,ao:false});
 // turned cuff
 const top=[154.5,1015,-40],d=norm([.47,-.883,0]),a=[s*top[0],top[1],top[2]],D=[s*d[0],d[1],0];
 F.cuff('Cuff'+n,a,add(a,mul(D,37)),[[1,33.5],[2.5,38.5],[12,39.5],[30,39.5],[35,37.5]],29,{mat:white,lining:whiteS,squash:1.01,seg:24,bone:side(s)+'UpperArm',line:'a',smooth:60,ao:{strength:.2}});
 dye('Cuff'+n,p=>{const v=sub([s*p[0],p[1],p[2]],top),o=dot(v,[.883,.47,0]);return .85*S(-23,-27,o)});});
// Fleece collar: a thick closed roll, scalloped at both edges, open in front
{const O=[[24,1106,88],[44,1099,87],[60,1097,83],[76,1099,75],[90,1106,63],[102,1115,46],[114,1127,23],[124,1141,-1],[131,1151,-24],[130,1151,-48],[120,1139,-71],[103,1124,-87],[82,1112,-97],[58,1103,-101],[30,1098,-103],[0,1097,-104]],I=[[21,1148,64],[28,1161,55],[34,1172,43],[38,1180,31],[41,1188,16],[42,1194,0],[42,1198,-15],[40,1200,-30],[33,1199,-43],[23,1197,-52],[11,1195,-57],[0,1195,-58]],M=[[23,1128,72],[42,1136,64],[58,1144,54],[70,1152,42],[79,1160,27],[85,1168,9],[87,1174,-12],[84,1175,-34],[78,1170,-53],[68,1161,-68],[54,1153,-77],[38,1149,-81],[20,1147,-83],[0,1146,-84]];
 const lobes=10,per=6,N=lobes*per,rs=P=>{const c=curve(P,8),L=[0];for(let i=1;i<c.length;i++)L.push(L[i-1]+len(sub(c[i],c[i-1])));return t=>{const v=t*L.at(-1);let i=0;while(i<c.length-2&&L[i+1]<v)i++;return lerp(c[i],c[i+1],(v-L[i])/(L[i+1]-L[i]||1))}},o=rs(O),i0=rs(I),m=rs(M),lob=(t,k)=>Math.pow(Math.abs(Math.sin(Math.PI*k*t)),.6);
 const half=Array.from({length:N+1},(_,k)=>{const t=k/N,a=i0(t),b=o(t),c=m(t),w=norm(sub(b,a)),lb=lob(t,lobes),B=add(b,mul(w,11*(lb-.7))),A=a,up=norm([c[0]*1.1,60,c[2]+18]),h=(t<.1?13+110*t:24)
  return [[.03,-7],[-.02,-1],[.04,.46],[.17,.84],[.38,1],[.6,.98],[.78,.8],[.9,.5],[.975,.2],[1,-.1],[.93,-6]].map(([u,v])=>{const q=1-u,base=[0,1,2].map(j=>q*q*A[j]+2*q*u*(2*c[j]-(A[j]+B[j])/2)+u*u*B[j]);return add(base,mul(up,v<-.5?v:v*h*lerp(1,lerp(.7,1.06,lb),S(.77,.95,u))))})});
 closed('Fleece',[...half,...half.slice(0,-1).reverse().map(mirror)],{mat:(k,j)=>j>=8?whiteS:'#f8f3ee',bone:p=>chestW(p,.35),line:'a',smooth:180,ao:{strength:.12}});}
// Bow: two filled loops, a knot, and two tails that swing
{const fz=F.on(['Blouse','Bolero','Fleece']),cy=1136,pick=(A,u)=>{const f=u*(A.length-1),k=Math.min(A.length-2,Math.floor(f));return lerp(A[k],A[k+1],f-k)},T=curve([[8,1144,0],[22,1149,0],[44,1143.5,0],[64,1130,0]],6),B=curve([[7,1124,0],[18,1110,0],[33,1099.5,0],[48,1092,0]],6),zb=(x,y)=>{const a=Math.abs(x),z=(d,e)=>fz(Math.min(60,a+d),y+e);return Math.max(84+4*S(4,22,a)-20*S(26,68,a)-4*S(1125,1148,y),Math.max(z(0,0),z(5,0),z(-5,0),z(0,6),z(0,-6))+8.5)};
 const rigid=()=>({upperChest:1});
 F.both((s,n)=>{const us=[0,.1,.24,.4,.56,.72,.87,.96,1],W=[0,.05,.18,.36,.54,.72,.88,.97],R=us.map((u,k)=>{const a=pick(T,u),b=pick(B,u),e=u>.9?1-(u-.9)*4.5:1,h=(5+13*Math.sin(Math.PI*Math.min(1,.12+.62*u)))*e,P=(t,z)=>{const p=lerp(a,b,t),x=p[0]+4*u*u*Math.sin(Math.PI*t);return [s*x,p[1],zb(x,p[1])+z]};
   return [...W.map(t=>P(t,h*Math.pow(Math.sin(Math.PI*(.05+.9*t)),.6)-(u<.45&&t>.3&&t<.4?3:0))),P(1,0),P(.9,-6*e),P(.5,-9*e),P(.1,-6*e)]});
  closed('BowLoop'+n,R,{mat:(k,j)=>j>=7?orgD:org,bone:rigid,line:'b',lineW:1,smooth:75,ao:{strength:.15}});
  // shade fold beside the knot: a leaf lying on the loop
  {const lz=F.on('BowLoop'+n),Q=(u,v)=>{const x=s*(20+u*.97+v*.24),y=1133.5-u*.24+v*.97;return [x,y,Math.max(lz(x,y),lz(x+2,y),lz(x-2,y))+2.4]},E=[[-11,.5],[-6,3.2],[0,4.6],[6,4.4],[10,2],[11,-1],[8,-3.8],[2,-4.6],[-5,-2.6]].map(p=>Q(...p)),c=Q(1,0),f=E.map((p,i)=>({m:orgD,c:(s>0?[c,E[(i+1)%E.length],p]:[c,p,E[(i+1)%E.length]]).map(p=>V(p,[0,0,1]))}));F.push('BowFold'+n,f,{bone:rigid,outline:false,fine:6,ao:{strength:0,cast:false}})}
  // tail: one cloth from under the knot, cut slanting
  const O=curve([[7,1126,0],[24,1106,0],[41,1082,0],[56.500,1047,0]],2),I=curve([[2,1126,0],[7.500,1106,0],[11,1076,0],[15.500,1034,0]],2),tz=(x,y)=>Math.max(fz(x,y),fz(x*.6+6,y),fz(x,y-10),fz(x+8,y))+6;
  const G=O.map((o,k)=>[0,.33,.67,1].map(t=>{const p=lerp(I[k],o,t);return [s*p[0],p[1],tz(p[0],p[1])+4*S(1100,1050,p[1])+2.5*Math.sin(t*Math.PI*1.5+k*.35)*S(1118,1090,p[1])]}));
  const mid=k=>mean([G[k][1],G[k][2]]);F.clothChain('bowTail'+n,[mid(0),mid(3),mid(6)],{parent:'upperChest',stiffness:1,gravity:.04,drag:.35,radius:.006,collide:['bowTail']});
  cloth('BowTail'+n,G,{mat:(k,j)=>k<2?orgD:org,lining:orgD,edge:orgD,thick:3,out:()=>[0,0,1],chain:'bowTail'+n,line:'b',smooth:60,ao:{strength:.25}});});
 F.collider('chest',[-34,1050,10],[34,1050,10],82);Object.assign(F.colliders.at(-1),{group:'bowTail',own:true});
 const kw=y=>lerp(8,10.8,S(1123,1147,y)),K=[[1121.5,.8,-4],[1124,.97,0],[1136,1,2],[1146,1,0],[1149.5,.8,-5]].map(([y,k,d])=>Array.from({length:12},(_,i)=>{const a=i/12*2*Math.PI;return [kw(y)*k*spow(Math.sin(a),.6),y,87+(d+15)*spow(Math.cos(a),.6)*(Math.cos(a)<0?.8:1)]}));
 closed('BowKnot',K,{mat:k=>k<1?orgD:org,bone:rigid,line:'b',lineW:1,smooth:75,ao:{strength:.2}});}
// Socks with a scalloped edge, the foot goes into the shoe
F.both((s,n)=>{const R=F.trunk([[330,39.8,12,-76],[322,39.6,11.5,-75.5],[300,37,8,-72.5],[275,33.5,4,-69],[250,29.5,0,-65],[225,26,-4,-61],[200,23,-6,-58],[175,21.5,-7,-55.5],[150,23.5,-6,-56],[132,25.5,1,-60],[118,26,9,-63],[106,27,19,-66],[90,26.5,39,-68],[80,26,51,-69],[72,25.5,58,-69],[52,25,60,-68]],{exp:2.05}),cxs=y=>tab([[52,130],[90,129.5],[118,128.5],[150,127.5],[200,126],[250,123.5],[300,121],[330,119]],y),N=48;
 const P=Array.from({length:N},(_,i)=>{const a=i/N*360,top=317+7*Math.pow(Math.abs(Math.sin(Math.PI*i/4)),.6),at=(y,l=0)=>{const p=R.at(a,y,l);return [s*(cxs(y)+p[0]),p[1],p[2]]};return [at(top-24,-6),at(top-1,-2),at(top,1),...[303,282,258,232,204,176,150,132,118,106,94,82,72,54].map(y=>at(y,y>290?1:0))]});
 F.push('Sock'+n,F.orient(F.grid(P,(i,j)=>j<1?whiteS:white,{wrapU:true})),{bone:'body',side:s,line:'a',ao:{strength:.2}});
 // Mary Jane: sole with a heel block, upper from the sole to the rim of the opening; stations run from toe to heel
 const cx=131,z2u=z=>(z-15)/92,sx=(u,n)=>Math.pow(Math.max(0,1-Math.abs(u)**n),1/n),solT=z=>tab([[-77,43],[-40,38],[-14,29],[0,24],[20,18.5],[50,17],[80,20],[107,24]],z),W=z=>36+7.5*S(-45,50,z);
 const Z=[107,105.5,100,90,75,56,36,16,-2,-14,-16,-34,-52,-66,-74,-77],ring=(z,side,y,k=0)=>[s*(cx+side*(W(z)*sx(z2u(z),2.6)+(Math.abs(z2u(z))<.999?k:0))),y,z],B=z=>z<=-16?0:tab([[-14,11],[8,5],[32,0],[80,0],[107,3]],z),wall=side=>Z.map(z=>[ring(z,side,B(z),-1),ring(z,side,B(z)+2,.3),ring(z,side,solT(z)-2,.3),ring(z,side,solT(z),-2)]);
 const q=(g,m)=>F.grid(g,m,{}),wl=wall(1),wr=wall(-1);
 /* under side and top each get their own direction: turned together with the walls the under side faced inward and one saw a black sole */const cap=(k,sg)=>{const f=q(wl.map((r,i)=>[r[k],wr[i][k]]),()=>'#6b5049');for(const t of f){const [a,b,c]=t.c.map(x=>x.p);if(((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]))*sg<0)t.c.reverse()}return f};
 F.push('Sole'+n,[...F.orient([...q(wl,(k,j)=>j===2?ink:'#83655b'),...q(wr.map(r=>r.slice().reverse()),(k,j)=>j===0?ink:'#83655b')]),...cap(0,-1),...cap(3,1)],{bone:'body',line:'a',smooth:50,ao:false});
 const U=[1,.985,.94,.85,.7,.5,.27,.04,-.17,-.33,-.53,-.72,-.87,-.96,-1],rimY=z=>tab([[-68,114],[-60,108],[-45,98],[-25,90],[-8,82],[5,73],[20,65],[35,60.5],[50,58.5],[62,59.5]],z);
 const col=(u,side)=>{const z=15+91*u,zr=-3+65*u,b=[side*(W(z)*sx(u,2.6)-2.4),solT(z)-3,z],r=[side*29*sx(u,2.5)-1,rimY(zr),zr],f=Math.max(0,u),k=Math.max(0,-u),c=[lerp(b[0]*1.01,r[0],.12*(1-f)),lerp(lerp(r[1]*.9,r[1]+8,f**1.5),76,k**2),lerp(b[2],r[2],.05)+3*f-3*k],i=side*(sx(u,2.5)>.2?-2.6:0),iz=u>.8?-3:u<-.8?3:0;
  return [...[0,.14,.3,.46,.62,.78,.9,1].map(t=>[0,1,2].map(j=>(1-t)*(1-t)*b[j]+2*t*(1-t)*c[j]+t*t*r[j])),[r[0]+i,r[1]-1,r[2]+iz],[r[0]+i,r[1]-12,r[2]+iz]].map(p=>[s*(cx+p[0]),p[1],p[2]])},G=[...U.map(u=>col(u,1)),...U.slice(1,-1).reverse().map(u=>col(u,-1))];
 F.push('Shoe'+n,F.orient(F.grid(G,(i,j)=>j>=8?shoeD:shoe,{wrapU:true})),{bone:'body',line:'a',smooth:75,ao:{strength:.15}});
 F.band('ShoeStrap'+n,[[99,82,-20],[101,95,-10],[108,107,2],[118,113,9],[129,115,11],[140,113,9],[151,107,2],[159,95,-10],[162,82,-20]].map(([x,y,z])=>[s*x,y,z]),{on:'Sock'+n,width:[17,16,16,16,17],thick:3,lift:2.4,mat:shoe,line:'a',bone:'body',ao:{strength:.15}});
 button('ShoeButton'+n,[s*161.5,87,-18],norm([s,.34,.1]),[[-3,13.4],[5,13.9],[6,12],[9,8.5],[10,.05]],side(s)+'Foot');
 F.band('ShoeShine'+n,[[114,40,101],[122,42,103],[131,43,104],[141,42,103],[149,40,101]].map(([x,y,z])=>[s*x,y,z]),{on:'Shoe'+n,width:[1,2.6,3,2.6,1],thick:.2,crown:.2,lift:.5,n:6,mat:'#f9c6c9',outline:false,bone:'body',ao:{strength:0,cast:false}});});
};
