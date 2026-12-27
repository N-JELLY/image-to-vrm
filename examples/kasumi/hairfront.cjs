// Front hair of kasumi: everything in front of the ears + cap for the whole head ('HfCap'). Strands on the shared hull (hull.cjs), see references/strands.md of the skill.
// f = front drawing, l / r = her left / right side [z,y], p = point in space. Her left = +X.
const {add,sub,mul,norm,cross,dot}=require('vrm-kit');
const S=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)},tab=(T,v)=>{if(v<=T[0][0])return T[0][1];let i=0;while(i<T.length-2&&T[i+1][0]<v)i++;return T[i][1]+(T[i+1][1]-T[i][1])*Math.min(1,(v-T[i][0])/(T[i+1][0]-T[i][0]))};
const {PART}=require('./hull.cjs');
const C={hair:'#7a77b2',root:'#706dab',tip:'#7774b0',shade:'#454179',line:'#524e88',shine:'#aeaae6',edge:'#484479',inner:'#57548c',capC:'#514e84',dark:'#4a4678',darker:'#413e6c'};
// outer face of the bodice, for the side locks: superellipse rows of dims.cjs
const surf=(F,x,y)=>{const R=F.D.bodice;if(y>R[0][0]||y<R.at(-1)[0])return -99;let i=0;while(i<R.length-2&&R[i+1][0]>y)i++;const t=(R[i][0]-y)/(R[i][0]-R[i+1][0]),[w,f,b]=[1,2,3].map(k=>R[i][k]+(R[i+1][k]-R[i][k])*t),u=Math.abs(x)/w;return u>=1?-99:(f+b)/2+(f-b)/2*Math.pow(1-Math.pow(u,2.3),1/2.3)};
const pw=v=>typeof v==='function'?v:typeof v==='string'?()=>({[v]:1}):()=>({head:1});
module.exports={lines:{},
build(F){
F.cvAccept=[...(F.cvAccept||[]),['side',45,150,'the side drawing draws the head 5 % taller than the front drawing (chin 1228 instead of 1240); the front height wins'],['side',151,180,'side drawing sweeps the hair aside to show the eye and lets the fringe stand off the forehead']];
const Hu=require('./hull.cjs').hull(F),hairW=p=>pw(F.hairW)(p),frontW=p=>pw(F.rigW?.front)(p);
F.cfg.lean.w.unshift([/^Fr[EL]$/,p=>p[1]<1360?20:9],[/^FrK/,14],[/^ToShell/,p=>p[1]>1330?9:4],[/^FrShell$/,+(process.env.FH||8)],[/^Fr[AB]$/,14],[/^Fr[A-Z]$/,p=>p[1]>1420?14:7],[/^(To|Si)[LR]\d$/,p=>p[1]>1412?14:p[1]<1300?2:4],[/^Sl[LR]\d$/,2.4],[/^Tu[LR]\d$/,15],[/^Te[LR]/,3],[/^HfCap$/,p=>p[1]<1330?2:.5],[/^HfRoot$/,14],[/^HfLoose$/,9],[/^HfStar$/,14]);
F.cfg.keep.push([/^(Fr|Si[LR][23]|To[LR][34]|Tu)/,p=>Math.floor(p[1]/11)+':'+Math.floor(p[0]/13)],[/^HfStar$/,p=>(p[0]>67?1:0)+':'+(p[1]>1383?1:0)]);
// one ring of light round the whole head: lower in the middle (front and back), higher at the sides, as drawn; a little up and down from strand to strand
const ringTop=p=>1405+9*S(12,55,Math.abs(p[0])),vh=(p,j=0,k=1)=>.2+(ringTop(p)+j-p[1])*.0052*k,jit=n=>{let h=7;for(const c of n)h=(h*31+c.charCodeAt(0))%97;return (h/96-.5)*7};
const str=n=>.8+.5*((jit(n+'q')/7)+.5); // the light is longer on one lock and shorter on the next
const v0=(low,j=0,k=1)=>p=>{const v=vh(p,j,k);if(v<.5)return Math.max(.02,v);const y5=ringTop(p)+j-.3/.0052/k;return .5+.5*Math.min(1,(y5-p[1])/Math.max(20,y5-low))};
// the light: single streaks along the lock, every one with its own length above and below the ring; four pictures, so that neighbours never repeat
const streaks=(o,seed)=>{const old=F.svg;let got;F.svg=(a,b)=>{got=[a,b];return null};F.strandMat(o);F.svg=old;let r=seed*7919;const rn=()=>(r=(r*1103515245+12345)%2147483648)/2147483648,q=(u,v)=>(30+40*u).toFixed(1)+' '+(v*200).toFixed(1),n=4;let d='';for(let i=0;i<n;i++){const a=-.1+1.2*i/n+(rn()-.5)*.05,b=-.1+1.2*(i+1)/n+(rn()-.5)*.05,m=.225+(rn()-.5)*.012,U=.03+rn()*.02,L=.06+rn()*.07,c=(a+b)/2;d+=`M${q(a,m-U*.6)}Q${q(a+(b-a)*.3,m+.012)} ${q(c,m+.012)}Q${q(b-(b-a)*.3,m+.012)} ${q(b,m-U*.8)}L${q(b,m+.035)}Q${q(c+(b-a)*.12,m+.045)} ${q(c,m+L+.03)}Q${q(c-(b-a)*.16,m+.05)} ${q(a,m+.03)}Z`}if(0)for(let i=0;i<n;i++){const u=-.08+1.16*(i+.5)/n+(rn()-.5)*.05,w=.075+rn()*.05,L=i%3===seed%3?.085+rn()*.05:.022+rn()*.034,U=.03+rn()*.035,m=.243+(rn()-.5)*.016;d+=`M${q(u,m-U)}Q${q(u+w*1.1,m-U*.2)} ${q(u+w*.75,m+L*.25)}Q${q(u+w*.3,m+L*.7)} ${q(u,m+L)}Q${q(u-w*.3,m+L*.7)} ${q(u-w*.75,m+L*.25)}Q${q(u-w*1.1,m-U*.2)} ${q(u,m-U)}Z`}
 const t=got[0].replace(new RegExp('(<path filter="url\\(#f\\)" fill="'+o.shine+'" opacity="[^"]*" d=")[^"]*'),(_,a)=>a+d);if(t===got[0])throw Error('strandMat has changed: no shine path');return F.svg(t,got[1])};
const matT=[1,2].map(k=>streaks({fallO:.4,base:C.hair,root:C.root,tip:C.tip,shade:'#524e8a',line:'#3f3a70',shine:C.shine,shineO:.72,lineO:.5,shadeO:.5,edge:C.edge,edgeW:.02},k)),mat=matT[0]; // two pictures only: more than six big ones do not fit into the sheet
const matF=streaks({base:'#807cb5',root:C.root,tip:'#c0a5ba',shade:C.shade,line:'#5f5890',shine:C.shine,band:[.2,.285],shineO:.62,lineO:.22,shadeO:.42,fallO:.55,edge:'#4c467c',edgeW:.026},5),vF=n=>p=>{const v=.2+(1400+13*S(4,62,Math.abs(p[0]))-p[1])*.0052;return p[1]>1380?Math.max(.02,Math.min(.4,v)):tab([[1322,.95],[1368,.66],[1380,.4]],p[1])}; // fringe: lighter and pinker toward its points
const low=F.strandMat({base:'#524f86',root:C.dark,tip:'#504c82',shade:C.darker,line:'#464274',shine:'#6f6ba6',shineO:0,lineO:.3,fallO:.25,edge:C.darker,edgeW:.02,lineAt:[.68,.14]});
const lowT='#5f5b96'; // temples: a recess, but no dark hole
const matL=F.strandMat({base:'#7673ae',root:'#625f9b',tip:'#6d69a5',shade:'#504c86',line:'#57538d',shine:'#a29edb',shineO:0,shadeO:.35,fallO:.3,lineO:.4,edge:C.edge,edgeW:.022}); // long side locks
const st=(n,path,w,o={})=>F.strand(n,Hu,{path,w,mat,inside:C.inner,v:v0(path.at(-1)[2],jit(n)*1.5,str(n)),taper:.16,lineW:.6,high:+(process.env.HI||3.2),sink:5,under:.35,fan:11,nt:7,fitMin:.6,...o});
const PL=(z,s,d=-4)=>['p',...Hu.at([PART(z)-7*s,1470,z],d)]/* every root starts beyond the parting line and dives there: both sides cross exactly on it, no ditch */;const CH=1.2,CS=1.5; // the crown is one calm curve: low backs, neighbours at nearly the same height
// fringe surface: over the skin with room for the body of the locks, one outward arc from the crown to the points; never further out than the hull. k = layer
// fringe surface: one rounded wall round the forehead. This is the MIDDLE of locks 10-13 px thick (horn): inner side 6-8 px off the forehead, front 20-22 px, at the temples less; the points curve in to the bridge of the nose. k = layer
const G=[[1308,9],[1320,11],[1335,14],[1350,15],[1365,15],[1380,15.5],[1395,16.5],[1411,19]],SK=(x,y,k=0)=>{const w=1-.5*Math.pow(Math.min(1,Math.abs(x)/54),2.2);return ['p',x,y,F.hullZ(x,y)+Math.max(k<-4?3.5:6,tab(G,y)*w+k)]};
F.strandCap('HfCap',Hu,{mat:'#5f5b96',rim:'#5a5690',h:y=>tab([[1290,-11],[1345,-11],[1375,-9],[1402,-5],[1418,-3],[1436,-2.6],[1449,-2.4],[1456,-2.4],[1470,-2.2]],y),hem:a=>tab([[-180,1235],[-150,1235],[-128,1275],[-100,1336],[-84,1355],[-70,1385],[-50,1412],[-25,1424],[0,1426],[20,1426],[45,1414],[68,1386],[84,1355],[100,1336],[128,1275],[150,1235],[180,1235]],a)});
// ---- fringe, from the parting point (14,1433) to her right: D C B A, clearly different widths; U V = dark layers on the skin, they close the view behind the locks
// the side of the fringe toward the parting: broad side to her left, from the front of the wall back to the forehead. Without it one looks between fringe and forehead from the side
// fringe: one surface with eight points (fringe.cjs)
{require('./fringe.cjs').build(F,Hu,SK)}
// temple locks: the side drawing sweeps them back over the ear only to show the eye. Built from the FRONT drawing: root at the parting, over the round of the forehead, past the temple, falling in front of the ear close to the cheek; the tip turns away from the cheek by 1-2 cm
st('FrE',[['f',15,1446,-7.6],['f',2,1447,-5.4],['f',-20,1437,-2],['f',-39,1418,.9],['f',-54,1392,-.9],['f',-62,1368,-3.8],['p',-67.5,1349,51],['p',-73.5,1333,45],['p',-82,1321.5,40],['p',-93,1314.5,35],['p',-104,1314,29],['p',-113,1319,24]],[3,6,11.5,14.5,16,16.5,15.5,13.5,10.5,7.4,3.8,0],{h:+(process.env.HE||3.2),horn:[0,0,0,0,0,0,0,2.4,2.8,2.4,1.4,0],nt:11,taper:.14,under:.2,fitMin:1});
// her left: from the parting along the forehead over the temple
st('FrL',[['f',13,1446,-8],['f',21,1439,-4.4],['f',31,1422,-1.6],['f',41,1403,-1.4],['f',48.5,1386,-2.4],['f',54,1370,-3.4],['p',60.5,1354,55],['p',68,1340,49],['p',77,1328,44],['p',87,1319.5,38],['p',97,1317.5,32],['p',106,1321,27]],[3,8,11.5,13.5,15,15.4,13.8,12,9.6,6.8,3.6,0],{h:+(process.env.HL||4),horn:[0,0,0,0,0,0,0,2.4,2.8,2.4,1.4,0],nt:12,taper:.14,under:.06,fitMin:1});
// ---- roof: one dome a side from the parting to behind the ears (fringe.cjs)
require('./fringe.cjs').roof(F,Hu,PART);
// ---- hair on the skull at the temples and behind the ears
const tm=(n,path,w,o={})=>st(n,path,w,{mat:lowT,high:3,sink:3.5,h:0,nt:6,cols:2,taper:.2,calm:1,under:2,lineFrom:0,fan:0,outline:false,...o});
F.both((s,n)=>{const L=(z,y,g)=>[s>0?'L':'R',z,y,g];
 tm('Te'+n+'1',[L(24,1366,0),L(14,1360,1),L(0,1352,2.5),L(-12,1346,4),L(-26,1340,6)],[9,13,15,15,12]);
 tm('Te'+n+'2',[L(38,1388,4),L(28,1368,4),L(12,1350,4),L(-6,1338,5),L(-24,1326,8)],[10,12,12,11,8]);
 tm('Te'+n+'3',[L(28,1356,3),L(18,1340,3),L(5,1324,4),L(-9,1311,6.5)],[9,10,10,8]);
});
// ---- tufts in front of the ears
const crv=(P,n)=>{const X=F.kit.curve(P,8),N=X.length-1;return Array.from({length:n+1},(_,i)=>X[Math.round(i/n*N)])};
const tu=(n,path,w,k=7)=>{const Q=crv(path.map(q=>q.slice(1)),k),W=crv(w.map(q=>[q,0,0]),k).map(q=>Math.max(0,q[0]));W[k]=0;F.blade(n,Hu,{path:Q.map(q=>[path[0][0],...q]),w:W,thick:.3,under:.16,mat:matF,inside:'#6f6496',v:[.55,.9],lineW:.6})};
tu('TuL1',[['L',31,1342,1],['L',30,1323,4],['L',31,1307,4.6],['L',36,1296,4.4],['L',44,1289,3.4],['L',54,1287,2.4]],[9,11.5,11,7.6,4,0]);
tu('TuL2',[['L',15,1338,2],['L',15,1318,5],['L',17,1301,5.6],['L',23,1287,5.4],['L',31,1278,4.4],['L',42,1273.5,3]],[8,10.5,10,7.6,4,0]);
tu('TuR1',[['R',32,1341,1],['R',31,1322,4],['R',32,1306,4.6],['R',38,1294,4.4],['R',47,1286.5,3.4],['R',58,1284,2.4]],[9,11.5,11,7.6,4,0]);
tu('TuR2',[['R',15,1338,2],['R',15,1318,5],['R',18,1301,5.6],['R',25,1288,5.4],['R',34,1280,4.4],['R',46,1276.5,3]],[8,10.5,10,7.6,4,0]);
// ---- long side locks: from under the flick, outside the ear, over the front of the shoulder to the waist
{const sl=(n,s,rows,o={})=>{const P=rows.map(([x,y,z])=>[x,y,Math.max(z,surf(F,x,y)+11)]),W=rows.map(r=>[r[3]]),k=o.n||14,Q=crv(P,k),w=crv(W.map(q=>[q[0],0,0]),k).map(q=>q[0]);w[k]=0;
 F.blade(n,Hu,{path:Q.map(([x,y,z])=>['p',s*x,y,z]),w,thick:o.thick||.42,under:.42,face:[s*(o.fx??.55),0,1],mat:matL,inside:C.inner,v:[.36,.93],bone:frontW,lineW:.6})};
F.both((s,n)=>{const d=.8,e=4;
 sl('Sl'+n+'1',s,[[80,1386,2,4],[80.5,1366,-4,9],[79,1344,-13,10.5],[77,1322,-20,11],[75,1298,-21,12],[72.5,1272,-17,11.6],[71,1246,-6,10.6],[70.5,1220,8,10],[71.5,1196,23,9.6],[76,1172,36,8.4],[82.5,1148,43,6.4],[87+d,1124,46,5.8],[90+d,1098,46,5.6],[91.5+d,1072,44,5.4],[91+d,1046,40,4.8],[88.5+d,1020,34,3.6],[84+d,996,28,2],[79+d,976,23,0]],{n:16});
 sl('Sl'+n+'2',s,[[82,1172,39,.2],[89,1146,44,1.8],[96+d,1122,46,2.4],[100+d,1098,45,2.6],[102.5+d,1074,42,2.5],[103+d,1050-e,38,2],[101+d,1028-e,34,1.2],[98+d,1010-e,31,0]],{n:10,thick:.7});
 sl('Sl'+n+'3',s,[[66,1332,2,3],[65.5,1312,-2,4.4],[63.5,1290,-3,4.8],[60.5,1264,2,4.4],[58.5,1240,12,3.8],[58.5,1214,25,3.4],[61.5,1190,39,3.2],[69,1166,48,3.4],[77,1142,53,3.6],[82,1118,53,3.4],[84.5,1094,51,3.1],[85,1070,47,2.7],[83.5,1046+e,42,2.1],[80.5,1024+e,37,1.2],[77,1006+e,33,0]],{n:12});
})}
// ---- loose strand at her right
if(0)F.blade('HfLoose',Hu,{path:[['p',-68,1413,20],['p',-80,1394,20],['p',-92,1370,16],['p',-99,1346,12.5],['p',-101,1326,8],['p',-99.5,1309,4],['p',-95,1295,2],['p',-90,1285,1]],w:[.3,1.1,1.6,1.8,1.7,1.3,.8,0],thick:.8,under:.8,face:[-.5,0,1],mat:'#5f5b98',inside:'#5f5b98',outline:false});
// ---- hairline: dark roots on the skin, jagged, seen in the triangle beside the parting
{const x0=-60,y1=1452,W=124,H=124,X=x=>(x-x0).toFixed(1),Y=y=>(y1-y).toFixed(1),fl=(a,b,c,w)=>`<path fill="none" stroke="${C.darker}" stroke-width="${w}" stroke-linecap="round" d="M${X(a[0])} ${Y(a[1])}Q${X(b[0])} ${Y(b[1])} ${X(c[0])} ${Y(c[1])}"/>`;
const ROOT=F.svg(`<rect width="${W}" height="${H}" fill="#565289"/>${[[[15,1400],[20,1408],[34,1396]],[[15.5,1405],[22,1414],[38,1400]],[[16,1411],[25,1421],[44,1402]],[[15,1396],[19,1401],[28,1396]],[[13,1400],[4,1408],[-14,1398]],[[13,1408],[0,1418],[-26,1398]]].map(q=>fl(...q,1.1)).join('')}`,{w:W,h:H});
const E=[[-46,1386],[-36,1391],[-25,1394],[-15,1395.6],[-6,1396.6],[2,1397],[9,1396.4],[13,1398.6],[14.6,1402],[16,1397.6],[18.6,1396.6],[20.6,1399],[22.4,1396.2],[25.6,1396.8],[27.4,1394.6],[30.4,1395],[32.6,1392.4],[35.6,1391.4],[38.4,1386.8],[42,1381],[46,1371],[50,1360],[53,1350]],N=2;
const P=E.map(([x,y])=>Array.from({length:N+1},(_,j)=>{const t=j/N,q=[x+(14-x)*.3*t,y+(1440-y)*t*(x>30?.72:1)];return [...q,F.hullZ(...q)+1+4.5*Math.min(1,t*2)]})),fs=[],c=p=>({p,t:[(p[0]-x0)/W,(y1-p[1])/H],a:[p[0],p[1]]});
for(let i=0;i<P.length-1;i++)for(let j=0;j<N;j++)for(const T of [[P[i][j],P[i+1][j],P[i+1][j+1]],[P[i][j],P[i+1][j+1],P[i][j+1]]])fs.push({m:ROOT,c:T.map(c)});
F.push('HfRoot',fs,{bone:'head',outline:false,ao:false,soft:true})}
// ---- parting: calm darker ground over the root ends, from the hairline point back to the whorl
{const c=[];for(const [y,w,h,z] of [[1455,12,-6.4,48],[1449,11,-6.6,62],[1441,9,-6.6,74],[1430,8,-7,84]])c.push([-1,-.5,0,.5,1].map(d=>Hu.at([14+d*w,y,z],h-(Math.abs(d)===1?2.5:0))));F.push('HfPartF',F.orient(F.grid(c,()=>'#5b5892')),{bone:'head',outline:false,ao:false,soft:true})} // closes the front end of the parting, where all roots meet
// ---- hair between the last tiles and the back strands: beside the whorl one saw the sky under them from the side
{const c=[];for(let i=0;i<=6;i++){const x=-42+i*14;c.push([[-12,-4],[-22,.5],[-34,2],[-47,1.6],[-60,-5]].map(([z,d])=>Hu.at([x,1470-Math.abs(x)*.25,z],d-(Math.abs(x)>40?5:0)-(z>-25&&Math.abs(x)<5?2:0))))}F.push('HfWhorl',F.orient(F.grid(c,()=>'#6b66a5')),{bone:'head',outline:false,ao:false,soft:true})}
// ---- star hairpin: a domed star with a rim, lying on the hair
{const c0=Hu.at(Hu.pt(['f',66.5,1384]).p,7.6),n=norm([.52,.13,.85]),u=norm(cross([0,1,0],n)),v=cross(n,u),R=19.8,tilt=-6*Math.PI/180,at=(a,r,h,w=.4)=>{const q=add(c0,add(mul(u,Math.sin(a+tilt)*r*1.15),mul(v,Math.cos(a+tilt)*r))),on=Hu.at(q,4);return add(q.map((e,i)=>e+(on[i]-e)*w),mul(n,h))}/* bent with the head: it lies on the hair, no plate */,fs=[],gold=F.grad(['#fdd374','#f2c25a','#e3ad43']),side='#d29a3a',O=[],I=[],B=[];
for(let i=0;i<5;i++){const a=i*2*Math.PI/5,b=a+Math.PI/5;for(const [q,r] of [[a-.075,R],[a+.075,R],[b,R*.5]]){O.push(at(q,r*.99,1.6));I.push(at(q,r*(r===R?.8:.84),3.8));B.push(at(q,r,-2.4,.8))}}
const top=at(0,0,6),y0=c0[1],V=p=>({p,t:[.5,Math.max(.05,Math.min(.95,(y0+R-p[1])/(2*R)))],a:[p[0],p[1]]}),tri=(m,a,b,d)=>fs.push({m,c:[a,b,d].map(V)});
const bk=at(0,0,-2.4);for(let i=0;i<15;i++){const j=(i+1)%15;tri(side,bk,B[i],B[j]);tri(gold,top,I[j],I[i]);tri(gold,I[i],I[j],O[j]);tri(gold,I[i],O[j],O[i]);tri(side,O[i],O[j],B[j]);tri(side,O[i],B[j],B[i])}
if(dot(cross(sub(I[1],top),sub(I[0],top)),n)<0)for(const f of fs)f.c.reverse();
F.push('HfStar',fs,{bone:'head',line:'b',ao:false,smooth:180,lineW:.6})}
},
finish(F){ // roots instead of skin above the hairline, under the temple strands and behind the ears; skull a little lower under the parting
const H=F.parts.find(p=>p.name==='Head'),hairline=p=>{const [x,y,z]=p,a=Math.abs(x);if(z<-24)return y>1262;if(z>34&&a<44)return y>1403;/* temple */return z<tab([[1300,-20],[1318,-6],[1338,18],[1350,36],[1380,44],[1400,48],[1410,60]],y)&&y>1310||y>1404};
for(const f of H.faces){const m=[0,1,2].map(i=>f.c.reduce((a,c)=>a+c.p[i]/3,0));if(f.c.every(c=>hairline(c.p))||Math.abs(m[0])>58&&m[1]>1352)f.m=C.capC}
const Hu=require('./hull.cjs').hull(F),seen=new Map;for(const f of H.faces)for(const c of f.c)if(!c.low&&(c.p[1]>1408||c.p[1]>1352&&Math.abs(c.p[0])>58)){const k=c.p.map(v=>v.toFixed(2)).join();if(!seen.has(k))seen.set(k,Hu.over(c.p)>-13?Hu.at(c.p,-13):c.p);c.p=seen.get(k);c.low=1}},
after(F){
for(const p of F.parts)if(p.strand)for(const f of p.faces)f.nl0=!!f.nl;/* hidden by a neighbour; tune.cjs needs it */for(const p of F.parts)if(/^Fr[A-D]$/.test(p.name))for(const f of p.faces){const x=(f.c[0].p[0]+f.c[1].p[0]+f.c[2].p[0])/3,y=(f.c[0].p[1]+f.c[1].p[1]+f.c[2].p[1])/3;if(p.name!=='FrB'/* the outline of the profile: whole, a shell with holes stands off as a white slit */&&y>1364&&(p.name!=='FrA'||f.c.reduce((s,c)=>s+(c.su?c.su[0]:0),0)*(p.strand.O.at(-1)[3][0]>p.strand.O[0][3][0]?1:-1)<.5))f.nl=true}/* the outline starts where the point leaves its neighbour, above that the lines are painted and taper */{const p=F.parts.find(p=>p.name==='FrE'),O=p.strand.O,m=O[0].length>>1,u=O[0][m][0]>O.at(-1)[m][0]?-1:1;for(const f of p.faces)if(f.c.some(c=>c.su&&c.su[0]===u)&&f.c.some(c=>c.p[1]>1366))f.nl=true}/* its edge on the fringe: painted line only, the outer edge keeps the outline */const of=/^(Fr|Si|To|Ba|Part|Wh)/;F.partLine({name:'HfPartLine',x:z=>PART(z),z:[74,-22],n:18,w:.8,color:C.edge,of})}};
