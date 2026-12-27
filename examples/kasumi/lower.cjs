// Lower clothes of kasumi: tights, pleated skirt with its own rig, belt, bow, penny loafers.
const {add,sub,mul,norm,dot,cross,len}=require('vrm-kit');
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),S=(a,b,v)=>{const t=cl((v-a)/(b-a));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t,tab=(T,v)=>{if(v<=T[0][0])return T[0][1];let i=0;while(i<T.length-2&&T[i+1][0]<v)i++;return T[i][1]+(T[i+1][1]-T[i][1])*Math.min(1,(v-T[i][0])/(T[i+1][0]-T[i][0]))};
const spow=(x,p)=>Math.sign(x)*Math.pow(Math.abs(x),p),V=(p,n,t)=>({p,t:t||[.5,.5],a:[p[0],p[1]],...(n?{n}:{})}),mean=P=>mul(P.reduce((a,p)=>add(a,p),[0,0,0]),1/P.length);
const side=s=>s>0?'left':'right',mixW=(...L)=>{const w={};for(const [o,k] of L)if(k>1e-4)for(const b in o)w[b]=(w[b]||0)+o[b]*k;return w};
// read from the drawing with F.colorAt
const C0={skirt:'#393b5c',strip:'#2b2d4a',lining:'#25273f',gold:'#f5c97c',goldS:'#c5945a',belt:'#363859',bow:'#44476a',bowS:'#30324f',tights:'#3b3955',glow:'#4d4867',edge:'#1f2039',dark:'#29283d',shorts:'#26253a',shoe:'#3e4063',shoeS:'#2f3150',shine:'#7d7eab',sole:'#35364f',welt:'#4b4c6d'};
const C=C0;

// ---------------------------------------------------------------- body
// legs as drawn: [y, inner, outer, z front, z back]
const LEG=[[560,53,125,49,-39],[500,57,126,46,-37],[480,60.5,128,43,-38],[460,66,134,38,-42],[440,71,140,33,-46],[420,72,147,31,-51],[400,73.5,153,29,-56],[380,75.5,156.5,27,-60],[360,78,158.5,25,-61.5],[340,81.5,158.5,23,-61.5],[320,86,158,21,-59.5],[300,91,157,18.5,-57],[280,97,155.5,16.5,-53.5],[260,102,154,14.5,-50],[240,106,153,12.5,-46.5],[220,109,152.5,11,-43.5],[200,111.5,152,10,-41],[180,113.5,152.5,9.5,-39.5],[160,113.5,153.5,9.5,-39.5],[140,112.5,156.5,11,-40],[120,113,158,15,-41.5],[104,114,158,20,-45],[86,115,159,24,-47],[60,114,161,30,-49]];
// the drawn leg leans outward and its calf stands beside the line knee-ankle; with the legs straight down that reads as bowed: the shin goes back over its joints
for(const r of LEG){const d=6*S(480,390,r[0])*S(130,260,r[0]);r[1]-=d;r[2]-=d-4*S(480,370,r[0])*S(240,310,r[0])}
const body={fit:{thigh:49,midThigh:39,knee:33,calf:36,shin:22,ankle:20,hip:[98,52,70],belly:[77,50,52],foot:[24,118]},lite:['legU','foot'],
 hide:(p,t)=>t==='foot'&&p[1]<46};

// ---------------------------------------------------------------- skirt: form and rig
// Form [y, half width, z front, z back]. A place on the skirt = angle a round it (0 front, 90 her left, 180 back, negative = her right) and height.
const HEM=490,FORM=[[1000,60,69,-49],[980,63.5,72,-52],[966,72,81,-57],[950,81,90,-63],[900,100,109,-77],[850,118,125,-91],[800,136,140,-106],[750,153,153,-120],[700,170,165,-134],[650,187,175,-147],[600,204,183.5,-159],[550,221.5,190.5,-170],[520,233,196,-177],[485,236,197,-180]];
module.exports={body,build(F){const D=F.D,part=n=>F.parts.find(p=>p.name===n),Tw=F.trunkWeights();
 // ==== Tights: the skin of the legs, shaped as drawn, one picture: u = round the leg (0 front, 1 back), v = height. Short drawers and the shade under the hem are in the picture
 const yT=1000,yB=90,vy=y=>((yT-y)/(yT-yB)*100).toFixed(2),tights=F.svg(`<defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${C.glow}"/><stop offset=".22" stop-color="${C.glow}"/><stop offset=".62" stop-color="${C.tights}"/><stop offset="1" stop-color="${C.tights}"/></linearGradient><linearGradient id="d" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${C.tights}" stop-opacity="0"/><stop offset="1" stop-color="${C.tights}"/></linearGradient><linearGradient id="s" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${C.dark}"/><stop offset="1" stop-color="${C.dark}" stop-opacity="0"/></linearGradient></defs><rect width="100" height="100" fill="url(#g)"/><rect y="${vy(330)}" width="100" height="${vy(330+0)-0>0?(vy(170)-vy(330)):0}" fill="url(#d)"/><rect y="${vy(170)}" width="100" height="40" fill="${C.tights}"/><rect width="100" height="${vy(498)}" fill="${C.dark}"/><rect y="${vy(498)}" width="100" height="${vy(498-34)-vy(498)}" fill="url(#s)"/><rect width="100" height="${vy(668)}" fill="${C.shorts}"/>`,{w:100,h:100});
 {const shape=F.legShape(LEG,{blend:[545,600]}),done=new Set;for(const f of part('Body').faces){if(!/leg|foot|pelvis/.test(f.tag)&&!(f.tag==='torso'&&f.c.every(c=>c.p[1]<985)))continue;
   if(/leg|foot/.test(f.tag))for(const c of f.c){if(done.has(c.p))continue;done.add(c.p);const q=shape(c.p);for(let k=0;k<3;k++)c.p[k]=q[k];
    if(Math.abs(q[0])<170/* the hands carry the tag foot too */){/* thighs under the skirt are a quarter thinner and flat in front: in a squat they would come up through the lap */const u=1-.27*S(488,530,q[1])*S(790,720,q[1]),m=Math.sign(q[0])*(56+48*cl((745-q[1])/325));c.p[0]=m+(q[0]-m)*u;c.p[2]=q[2]*(q[2]>0?1-(1-u)*2.8:u)}}}
  for(const f of part('Body').faces){if(!/leg|foot|pelvis/.test(f.tag)&&!(f.tag==='torso'&&f.c.every(c=>c.p[1]<985)))continue;f.m=tights;for(const c of f.c){const [x,y,z]=c.p,s=x<0?-1:1,r=y<560?[tab(LEG.map(q=>[q[0],(q[1]+q[2])/2]).reverse(),y),tab(LEG.map(q=>[q[0],(q[3]+q[4])/2]).reverse(),y)]:[mix(91,56,S(560,745,y)),4],a=Math.abs(Math.atan2(s*x-r[0],z-r[1]))/Math.PI;c.t=[.04+.92*a,cl((yT-y)/(yT-yB),.01,.99)]}}
  // a part of their own: the outline of cloth, not the red-brown one of the skin
  const B=part('Body'),own=B.faces.filter(f=>f.m===tights);B.faces=B.faces.filter(f=>f.m!==tights);for(const f of own)if(f.c.every(c=>c.p[1]>610))f.nl=true;/* under the skirt: without outline, whose shell lay open as a dark patch when the legs are crossed */F.push('Tights',own,{bone:'body',line:'a',smooth:180,ao:{strength:.12}})}

 // ==== Skirt: pleated panels that overlap, bending in four columns a side
 const sk=F.kneeSkirt('Skirt',{rows:FORM,hem:HEM,pleats:[[21,1,-14.9],[45.5,1],[76,1],[131,1],[164,-1]],hems:[485,495,506,509,498,490],arc:[10,10,6,6,6,10],wide:235,hemLean:[236,190],ys:[1000,972,930,890,855,818,775,725,678,636,600,567,HEM+46,HEM],
  between:(k,s,a0,a1)=>k===0?[[0,.25],...(s>0?[[5.5,.27],[11,.28]]:[[a1*.55,.28]])]/* under the print the cloth must not sag: small triangles */:k===3?[[104,.3],[118,.3]]:k===5?[[172.5,.28],[180,.25]]:[],
  cloth:C0.skirt,fold:C0.strip,lining:C0.lining,stripe:{at:[[27.5,37.5]],to:46,color:C0.gold,shade:C0.goldS},keep:false,foldInk:true,
  rig:{front:(a,y)=>mix(S(-8.5,8.5,a),(S(-15,-8,a)+S(2.5,9.5,a))/2,S(500,590,y))/* level under the middle star: it keeps its shape in a step */}});
 (F.cfg.keep??=[]).push( // how closely the thinned parts are held stands in tune.cjs. Here: what avatar-optimizer may not thin: the cloth under the print and the print itself triangle by triangle, the bends of the skirt in tiles, tails, gold bands of the strap
  [/^SkirtStar$/,p=>p.map(v=>Math.round(v*8)).join()],[/^Skirt$/,p=>p[2]>60&&p[1]>545&&p[1]<700&&Math.abs(p[0])<140?p.map(v=>Math.round(v*4)).join():p[1]<930?Math.floor(p[1]/42)+':'+Math.floor((sk.angle(p)+180)/12):0],[/^Strap/,p=>Math.floor((Math.abs(p[0])-100)/9)+':'+Math.floor(p[1]/9)],[/^BowTail/,p=>Math.floor(p[1]/28)]);
 // Print: three stars and their line
 {const L=[[-98,575,18.3],[-8,613,24.5],[97,657,20]];F.clothPrint('SkirtStar',{on:'Skirt',color:C0.gold,shapes:[...L.flatMap(q=>F.starShape(...q)),...[0,1].map(k=>F.barShape(L[k],L[k+1],5.6,[L[k][2]*.4,L[k+1][2]*.4]))],where:p=>p[2]>=40,lift:p=>2+3*S(34,14,Math.abs(p[0]+8))/* between the legs the cloth is torn most in a step */,keep:false})}

 // ==== Belt: closed ring, the gold stripes are printed
 const beltT=F.trunk([[1023,68.5,77.5,-58],[1000,68.5,78,-58],[978,69,78.5,-58.5]],{exp:2.2}),bv=y=>((1024-y)/47*100).toFixed(2),beltM=F.svg(`<rect width="100" height="100" fill="${C.belt}"/><rect y="${bv(1021)}" width="100" height="${bv(1015.5)-bv(1021)}" fill="${C.gold}"/><rect y="${bv(989)}" width="100" height="${bv(983.5)-bv(989)}" fill="${C.gold}"/>`,{w:100,h:100});
 {const n=24,y=[1023.5,1001,977.5];F.cloth('Belt',Array.from({length:n},(_,i)=>y.map(y=>beltT.at(i*360/n,y))),{mat:beltM,uv:(i,j)=>[.08+.84*Math.abs(((i/n*4)%2)-1),(1024-y[j])/47],lining:C.bowS,edge:C.belt,thick:4,wrap:true,out:p=>[p[0],0,p[2]-8],bone:p=>Tw(p[1]),smooth:80,line:'a',ao:{strength:.1}})}
 // ==== Bow: two filled loops with gold edges, a knot, two tails
 const back=F.on(['Belt','Skirt']),rig=y=>Tw(y);
 {const pick=(c,u)=>{const f=u*(c.length-1),k=Math.min(c.length-2,Math.floor(f));return [mix(c[k][0],c[k+1][0],f-k),mix(c[k][1],c[k+1][1],f-k)]},cu=A=>F.kit.curve(A.map(p=>[p[0],p[1],0]),6);
  const loops={1:{T:cu([[15,1010],[29,1016.5],[45,1021],[58,1023],[68.5,1022.5]]),B:cu([[15,993.5],[28,987.5],[43,981.5],[54,977],[63.5,972]]),dn:8},[-1]:{T:cu([[3,1010],[-12,1016],[-29,1020],[-42,1021],[-53,1019.5]]),B:cu([[3,993],[-11,986.5],[-24,980.5],[-34,975.5],[-42,970.5]]),dn:7}};
  const zb=x=>back(cl(x,-60,62),1000)+mix(12,7,S(6,50,Math.abs(x-8)));
  for(const s of [1,-1]){const n=s>0?'L':'R',{T,B,dn}=loops[s],us=[0,.13,.28,.45,.62,.79,.93,1];
   const R=us.map(u=>{const a=pick(T,u),b=pick(B,u),h=Math.hypot(a[0]-b[0],a[1]-b[1]),g=5.4/h,w=u<.66?(6.2*Math.sin(Math.PI*cl(u/.66*.86+.08)))/h*.5:.02,puff=(6+11*Math.sin(Math.PI*Math.min(1,.1+.62*u)))*(u>.9?1-(u-.9)*3:1),P=(t,z)=>{const x=mix(a[0],b[0],t),y=mix(a[1],b[1],t);return [x,y,zb(x)+z]},f=t=>puff*Math.pow(Math.sin(Math.PI*(.06+.88*t)),.6),d=dn*Math.sin(Math.PI*Math.min(1,.06+.9*u));
     const low=P(1,-1);low[1]-=d;low[0]-=s*d*.1;return [P(0,f(0)),P(g,f(g)),P(.43-w,f(.4)),P(.43,f(.43)-3.5*(1-S(.3,.7,u))),P(.43+w,f(.46)),P(1-g,f(1-g)),P(1,f(1)),low,P(.8,-5),P(.25,-5)]});
   F.closed('BowLoop'+n,R,{mat:(k,j)=>j===0||j===5?C.gold:(j===2||j===3)&&us[k+1]<=.63?C.bowS:j===6?'#3a3449':j>=7?C.bowS:C.bow,bone:p=>rig(1000),line:'a',smooth:60,ao:{strength:.1}});
   {const K=new Set([...R.at(-1).map(p=>p.join()),mean(R.at(-1)).join()]);for(const f of part('BowLoop'+n).faces)if(f.c.every(c=>K.has(c.p.join())))f.m=C.bowS}}
  {const r=[[984.5,8,-3],[987.5,8.6,0],[1001,9.2,2],[1013,9.4,0],[1016,8.4,-3]].map(([y,w,d])=>Array.from({length:10},(_,i)=>{const a=i/10*2*Math.PI;return [9+w*spow(Math.sin(a),.7),y,back(9,1000)+12+(10+d)*spow(Math.cos(a),.7)]}));F.closed('BowKnot',r,{mat:(k,j)=>k===0?C.bowS:['#4c4f77','#3f4268',C.bowS,C.bowS,C.bowS,C.bowS,C.bowS,'#3f4268','#4c4f77','#54577f'][j],bone:p=>rig(1000),line:'a',smooth:70,ao:{strength:.15}})}
  // tails: cloth with a gold stripe along both edges, cut slanting. They hang on two joints each and swing in front of the skirt
  const tails={1:{I:cu([[11.5,988],[12.5,968],[15.5,940],[20.5,908],[25,880],[29.3,854]]),O:cu([[17,988],[33,973],[44,950],[55,922],[64,898],[71,880]])},[-1]:{I:cu([[1,988],[-6.5,968],[-10.5,940],[-15.5,908],[-20,880],[-24.6,854]]),O:cu([[-4,988],[-31,966],[-43,940],[-54,914],[-62,894],[-68,880]])}};
  for(const s of [1,-1]){const n=s>0?'L':'R',{I,O}=tails[s],m=9,z=(x,y)=>Math.max(back(x,y),back(x,y-14),back(x*.8,y))+mix(6,12,S(985,940,y)),G=Array.from({length:m+1},(_,k)=>{const u=k/m,a=pick(I,u),b=pick(O,u),h=Math.hypot(a[0]-b[0],a[1]-b[1]),g=Math.min(.3,5.6/h);return [0,g,.5,1-g,1].map((t,q)=>{const x=mix(a[0],b[0],t),y=mix(a[1],b[1],t);return [x,y,z(x,y)+3*Math.sin(Math.PI*t)*S(980,940,y)]})}),P=G[0].map((_,q)=>G.map(r=>r[q]));
   const mid=y=>{const k=G.reduce((b,r,i)=>Math.abs(r[2][1]-y)<Math.abs(G[b][2][1]-y)?i:b,0);return G[k][2]};
   F.clothChain('BowTail'+n,[mid(966),mid(915),G[m][2]],{parent:'spine',stiffness:[1,.8,.8],gravity:.12,drag:.4,radius:.004,collide:['bowTail']});
   F.cloth('BowTail'+n,P,{mat:(i,j)=>i===0||i===3?C.gold:j<1?C.bowS:C.bow,lining:C.bowS,edge:C.bow,thick:3,out:()=>[0,0,1],bone:p=>{const h=S(976,950,p[1]),q=S(930,896,p[1]);return mixW([rig(p[1]),1-h],[{['BowTail'+n+'_0']:1-q,['BowTail'+n+'_1']:q},h])},line:'a',smooth:60,ao:{strength:.12}})}
  // what the tails rest on: front of the skirt and the lap
  F.colliders.push({bone:'spine',a:[-45,948,2],b:[45,948,2],r:86,group:'bowTail',own:true},{bone:'hips',a:[-55,868,26],b:[55,868,26],r:90,group:'bowTail',own:true},...[1,-1].map(s=>({bone:side(s)+'UpperLeg',a:[s*50,735,0],b:[s*80,560,0],r:54,group:'bowTail',own:true})))}

 // ==== Penny loafers
 F.both(s=>F.loafer({s,at:[138.5,-30],turn:.085,fit:false,colors:{shoe:C.shoe,strap:C.shoe,shade:C.shoeS,low:'#30324f',shine:C.shine,shine2:'#6c6e9b',shine3:'#585a84',glow:'#54567f',vamp:'#43466b',line:'#1d1e36',stitch:'#26273f',rim:'#4b4d73',sole:C.sole,welt:C.welt,bottom:'#24253a',stripe:C.gold}}));
}};
