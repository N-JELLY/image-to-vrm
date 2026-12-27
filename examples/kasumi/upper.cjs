// Upper clothes of kasumi: navy sleeveless bodice with stand collar, white bishop sleeves set into its armholes (one mesh with it), navy cuffs with a gold stripe, buttons, closing, hands.
// Bodice and sleeves are few, placed loops (F.armhole, F.sleeveTube) and stay out of the thinning. All numbers read from the three drawings; the side drawing gives only depths.
const {add,sub,mul,norm,dot,cross,len}=require('vrm-kit');
const S=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t,spow=(x,p)=>Math.sign(x)*Math.pow(Math.abs(x),p),g=(d,w)=>Math.exp(-((d/w)**2));
const tab=(T,v)=>{if(v<=T[0][0])return T[0][1];let i=0;while(i<T.length-2&&T[i+1][0]<v)i++;return T[i][1]+(T[i+1][1]-T[i][1])*Math.min(1,(v-T[i][0])/(T[i+1][0]-T[i][0]))};
const bis=(lo,hi,f)=>{for(let k=0;k<30;k++){const m=(lo+hi)/2;f(m)?lo=m:hi=m}return (lo+hi)/2};
// Painting on the finished mesh: the texture runs evenly along the real cloth; every texel asks its own triangle for its place in space (at: attributes to blend), so lines keep their distance from an armhole or a collar seam
const sampler=T=>{const N=64,B=new Map;T.forEach(t=>{const us=t.map(c=>c.uv[0]*N),vs=t.map(c=>c.uv[1]*N);for(let i=Math.floor(Math.min(...us))-1;i<=Math.max(...us)+1;i++)for(let j=Math.floor(Math.min(...vs))-1;j<=Math.max(...vs)+1;j++){const k=i*1000+j;(B.get(k)||B.set(k,[]).get(k)).push(t)}});
 return (u,v)=>{let best=-1e9,W=null,q=null;for(const t of B.get(Math.floor(u*N)*1000+Math.floor(v*N))||[]){const [a,b,c]=t.map(x=>x.uv),D=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);if(Math.abs(D)<1e-12)continue;const y=((u-a[0])*(c[1]-a[1])-(c[0]-a[0])*(v-a[1]))/D,z=((b[0]-a[0])*(v-a[1])-(u-a[0])*(b[1]-a[1]))/D,m=Math.min(1-y-z,y,z);if(m>best){best=m;q=t;W=[1-y-z,y,z];if(m>=0)break}}
  if(!q)return null;W=W.map(x=>Math.max(0,x));const n=W[0]+W[1]+W[2];return q[0].at.map((_,k)=>(q[0].at[k]*W[0]+q[1].at[k]*W[1]+q[2].at[k]*W[2])/n)}};
// painted shade: 0 = plain cloth, 1 = the full shade of the drawing, more = line
const NAVY=[[-1,'#50527b'],[0,'#43456b'],[1,'#36385a'],[1.6,'#292a49'],[2.4,'#1f2040']],WHITE=[[-.5,'#fefafb'],[0,'#faf2f4'],[.5,'#e9e2ea'],[1,'#d7d0dd'],[1.7,'#a7a0ba']];
const navy='#41436a',navyIn='#26284a',gold='#fad184',goldD='#8a5e2c',edge='#d7d0dd';
module.exports={
 body:{lite:['armL','armU','torso','pelvis'],fit:{neck:[25,27]},hide:(p,t)=>/torso|pelvis|arm|hand|finger/.test(t)||t==='neck'&&p[1]<1203},
 build(F){
 const {curve}=F.kit,part=n=>F.parts.find(p=>p.name===n);
 F.shoulderHelper(1);F.shoulderHelper(-1);F.armpit(1,[56,1207,-17],.5,{half:true});F.armpit(-1,[-56,1207,-17],.5,{half:true});
 F.cfg.lean.w.unshift([/^(Bodice|Collar|CuffArm|Closing|GoldButton)/,40]);
 // ---- hand: palm to the front, fingers spread as drawn; the cuff runs through the wrist joint
 const WR=F.j('wrist'),CD=norm([18,-38.5,0]),CU=add(WR,mul(CD,-22)),cuU=p=>dot(sub([Math.abs(p[0]),p[1],p[2]],CU),CD);
 F.cfg.shades={...F.cfg.shades,a:[.87,.86,.92]}; // white cloth stays light from behind, as drawn
 F.fineHand({wrist:{at:CU,dir:CD,r:[16.5,12],u:14},turn:-8,long:1,curl:.85,thumb:[[[36,38,-7.5],9.3,8.6,9.6],[[43.5,45,-9.5],7.9,7.4,8.4],[[50.5,51.200,-11],7.4,6.9,7.2],[[56.5,56.800,-12],6.7,5.7,7.1],[[61.5,61,-12.2],5,4.1,5],[[64,63.200,-12],2.8,2.3,2.7]],crease:[[26,1],[35,3.500],[43,8.500],[48,16],[49.5,24],[47.500,31]],creaseW:4.6,ink:'#f7cfc3',fingers:{Index:{a:18,L:55},Middle:{a:7,L:64},Ring:{a:-2,L:60},Little:{a:-16,L:48}}});
 /* fineHand marks the sides of the hand with the tag 'foot' (fine outline): whoever paints legs and feet by tag later must not reach them */for(const f of part('Body').faces)if(f.tag==='foot'&&Math.abs(f.c[0].p[0])>200){const m=f.m;Object.defineProperty(f,'m',{get:()=>m,set(){},enumerable:true})}
 // ---- form of the trunk [y, half width, z front, z back, exponent]; the bust is two soft forms bridged by the cloth
 const BR=curve([[1216,33,20,-44,2.1],[1211,40,24,-49,2.1],[1206,53,28,-53,2.1],[1201.5,69,31,-56,2.15],[1197,84,35,-58.5,2.2],[1190,88,40,-61,2.25],[1178,87.5,48,-64,2.25],[1163,86,59.5,-66,2.25],[1143,85,77,-67.5,2.25],[1123,85.5,91,-67.5,2.25],[1108,86,96.5,-66.5,2.25],[1093,85,96.5,-65,2.25],[1075,81,93,-61.5,2.2],[1055,76.5,88.5,-58,2.15],[1040,73,85,-56,2.1],[1031,71.5,82,-54.5,2.1],[1024,68,77.5,-52.5,2.1],[1016,63,72,-51,2.1],[1000,62,71,-51,2.1],[966,61,70,-51,2.1]],3);
 const row=y=>{if(y>=BR[0][0])return BR[0];let i=0;while(i<BR.length-2&&BR[i+1][0]>y)i++;const t=Math.min(1,(BR[i][0]-y)/(BR[i][0]-BR[i+1][0]));return BR[i].map((v,k)=>mix(v,BR[i+1][k],t))};
 const at0=(az,y)=>{const [,h,f,b,e]=row(y),a=az*Math.PI/180,X=h*spow(Math.sin(a),2/e),c=spow(Math.cos(a),2/e),x=Math.abs(X),w=S(.1,.5,c);return [X,y,(f+b)/2+(f-b)/2*c+w*(6.5*g(x-38,19)*g(y-1106,26)-4*g(x,14)*g(y-1108,36))]};
 const nB=(az,y)=>{const d=1.2,a=sub(at0(az+d,y),at0(az-d,y)),b=sub(at0(az,y+d),at0(az,y-d));return norm(cross(b,mul(a,-1)))},at=(az,y,l=0)=>l?add(at0(az,y),mul(nB(az,y),l)):at0(az,y),azX=(x,y,back)=>back?180-bis(0,90,a=>at0(180-a,y)[0]<x):bis(0,90,a=>at0(a,y)[0]<x),frontZ=(x,y)=>at0(azX(Math.abs(x),y),y)[2];
 // seam of the collar by turn, its upper edge
 const seamY=az=>tab([[0,1193],[15,1194],[30,1197],[49,1201],[70,1205],[90,1207.5],[130,1210.5],[180,1212]],Math.abs(az));
 // ring of the collar: turn, height, px outward
 const ringC=(az,y,l=0,cx=0)=>{const a=az*Math.PI/180,t=Math.max(0,Math.min(1.1,(y-seamY(az))/28)),rx=mix(39.5,35.5,t)+l,f=mix(33.5,31.5,t)+l,b=mix(-51,-42,t)-l;return [cx*(1-Math.abs(az)/180)+rx*spow(Math.sin(a),2/2.1),y,(f+b)/2+(f-b)/2*spow(Math.cos(a),2/2.1)]};
 // ---- armhole: an oval on the cloth, shared by bodice and sleeve
 const AHc=[1152,-12,43,37],armhole=t=>{const a=t*2*Math.PI,y=AHc[0]+AHc[2]*Math.cos(a),z=AHc[1]-AHc[3]*Math.sin(a),az=bis(20,170,q=>at(q,y)[2]>z);return {p:at(az,y),uv:[az/180,y]}},NA=16,AH=Array.from({length:NA},(_,k)=>armhole(k/NA)),hole=F.nearest(Array.from({length:180},(_,k)=>armhole(k/180).p),40);
 // ---- weights: the top of the shoulder goes with the arm, the side below the armpit is drawn up a little
 const cW=p=>{const t=S(1160,1194,p[1]),X=Math.abs(p[0]),hd=S(1150,1178,p[1])*S(86,104,X)*S(-41,-19,p[2]);return F.chestW(p,mix(.6*(1-.42*S(-2,40,p[2])),.89,hd),{x:[48+20*t,85+22*t],y:[1092,1172]})},pitW=p=>{const x=Math.abs(p[0]),w=cW(p),n=(p[0]<0?'right':'left')+'Shoulder_half',q=+(process.env.PQ||.26)*S(68,90,x)*S(1026,1108,p[1]),h=w[n]||0;return h>=q?w:F.mixW([w,(1-q)/(1-h)],[{[n]:1},1-(1-q)/(1-h)])};
 const elbowW=(s,w)=>{const q=s>0?'left':'right',E=F.j('elbow'),A=norm(sub(E,F.j('shoulder'))),B=norm(sub(F.j('wrist'),E)),m=norm(add(A,B));F.helper(q+'Elbow_half',{parent:q+'UpperArm',like:q+'LowerArm',constraint:{rotation:{source:q+'LowerArm',weight:.5}}});return p=>{const o=w(p),d=dot(sub([s*p[0],p[1],p[2]],E),m),a=S(-42,-3,d),b=S(3,42,d),t=(o[q+'UpperArm']||0)+(o[q+'LowerArm']||0);if(!t||a<=0)return o;const r={...o};delete r[q+'UpperArm'];delete r[q+'LowerArm'];for(const [k,v] of [[q+'UpperArm',1-a],[q+'Elbow_half',a-b],[q+'LowerArm',b]])if(v>1e-3)r[k]=t*v;return r}};
 // ---- sleeve: slim over the upper arm, full above the cuff [outer x,y, inner x,y, z front, z back]
 const SL=F.sleeveForm([[86,1184,68,1166,4,-40],[94,1195.5,69,1158,12,-47],[103,1195.5,69.5,1151,16,-51],[112,1186,70,1143.5,18,-53],[119.5,1173,71,1136,19,-54],[128,1150,70,1126,19,-54.5],[136,1125,73,1099.5,19,-54.5],[144,1099,79.500,1072,19,-54.5],[153.5,1070,90,1043.5,19,-54],[166,1045,99,1018,19.5,-54],[178,1027,106,1000,21,-55],[185,1008,111,981,23,-57],[194.500,988,117,958,27,-60],[211,969,123,933,32,-64],[230,949.5,130.5,908,38,-69],[246,932,137.5,886,43,-72.500],[255.5,911,146,866.500,45,-73.5],[256.5,890,159,850,43,-71.5],[251.5,872.5,174,840,34,-61.5],[246,864,187,837,23,-48],[241.5,860.4,194.3,838.4,14,-38],[238.6,854.7,200.6,836.900,9,-33],[238.5,850.2,204.1,834,7,-31]],{step:8,round:260});
 const vAt=y=>bis(0,1,v=>{const r=SL.row(v);return (r[1]+r[3])/2>y});
 F.seamOf(SL,AH.map(q=>q.p),46,pitW);
 // drawn folds, points of the drawing (back: x without its sign): [depth, ...outline]
 const W0=[
  [.75,[95,1168],[100,1152],[105,1134],[111,1118],[121,1104],[133,1092],[145,1081],[151,1070],[156,1054],[145,1065],[133,1078.5],[121,1094],[112,1107],[104,1121],[97,1139],[93.5,1156]],[1.4,[114,1104],[134,1079.5],[156,1056],[156,1052.5],[133,1076]],
  [.95,[111,1085],[122,1070],[134,1058],[147,1047],[159,1038],[170,1027],[178,1016],[183,1004],[190,989],[176,998],[164,1004.5],[152,1011.5],[143,1022],[136,1035],[128,1051],[119,1068]],
  [[1,1128,1078],[97,1130],[104,1082],[113,1045],[121,1022],[129,1000],[138,975],[147,953],[157,935],[166,918],[175,909],[186,904],[197,907],[206,908],[215,905],[223,897],[228,884],[229,870],[226,856],[221,856],[210,867.5],[197,879],[184,892],[170,907.5],[158,920.5],[143,937.5],[130,955],[121,968],[127,950],[134,930],[140,908],[145,893],[150,880],[158,874],[172,869.5],[190,864],[205,857.5],[216,852],[205,842],[190,822],[155,832],[120,860],[100,920],[80,1000],[60,1040],[55,1080],[55,1130]],
  [1.35,[188,889],[205,873],[222,859],[222,856],[204,870.5]],[1.35,[163,866],[184,862],[205,854],[210,850],[196,855.5],[180,860]],
  [.4,[203,962],[205,945],[210,930],[220,919],[229,909],[234,900],[236,915],[235,930],[230,941],[221,950],[212,956]],
  [.65,[232.5,858],[236,874],[242,890],[248,902],[251,908],[255,905],[256,890],[251,872],[245,856]],[1.25,[231.5,858],[238,880],[247.500,901],[239.500,879],[234,858]],
  [.4,[101,1184],[106,1178],[109,1163],[103,1173]]],
 W1=[
  [.7,[105,1162],[112,1143],[122,1122],[134,1106],[147,1090],[156,1072],[164,1053],[156,1062],[143,1081],[130,1100],[118,1117],[109,1136],[104,1152]],
  [.8,[110,1092],[122,1074],[137,1055],[155,1035],[172,1020],[181,1010],[188,998],[197,982],[184,994],[172,1006],[157,1023],[142,1041],[127,1060],[115,1078]],
  [[.95,1128,1078],[100,1130],[112,1080],[121,1030],[133,1000],[145,975],[157,948],[166,928],[176,912],[190,903],[205,900],[218,895],[228,885],[233,870],[231,855],[226,853],[212,867],[196,882],[180,897],[163,914],[148,930],[136,948],[124,970],[132,945],[138,920],[143,896],[150,879],[160,873],[174,868],[190,863],[205,857],[219,848],[205,836],[185,825],[150,840],[115,880],[95,940],[80,1000],[60,1050],[55,1085],[55,1130]],
  [1.3,[196,884],[214,869],[230,855],[230,852],[212,867]],[1.25,[176,864],[196,858],[214,848],[205,851],[190,858]],
  [.35,[205,958],[218,948],[232,932],[240,915],[238,900],[228,915],[216,930],[208,945]],[.65,[236,858],[245,878],[253,895],[257,905],[260,890],[256,872],[249,856]]];
 const inPoly=(P,x,y)=>{let d=1e9,o=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [ax,ay]=P[j],[bx,by]=P[i],ux=bx-ax,uy=by-ay,t=Math.max(0,Math.min(1,((x-ax)*ux+(y-ay)*uy)/(ux*ux+uy*uy||1)));d=Math.min(d,Math.hypot(x-ax-ux*t,y-ay-uy*t));if(ay>y!==by>y&&x<(bx-ax)*(y-ay)/(by-ay)+ax)o=!o}return o?d:-d};
 // round the outer side the cloth is unrolled: folds of the front and of the back end there in their own taper and do not meet as rings
 const swK=(a,p,v)=>{const q=((a%1)+1)%1,o=Math.cos(q*2*Math.PI),r=SL.row(v),hx=(r[0]-r[2])/2,hy=(r[1]-r[3])/2,hw=Math.hypot(hx,hy),hd=(r[4]-r[5])/2,t=Math.max(-1,Math.min(1,(p[2]-(r[4]+r[5])/2)/hd));
  const one=(L,t)=>{const E=o>0&&t<.5?hw*(.888-Math.pow(1-Math.pow(Math.abs(t),2.15),1/2.15))+hd*(.5-t):0,x=p[0]+hx/hw*E,y=p[1]+hy/hw*E;let k=0;for(const [d,...P] of L)k=Math.max(k,(d[0]?d[0]*S(d[1],d[2],y):d)*S(-.6,1.5,inPoly(P,x,y)));return k},up=p[1]>930,F0=one(W0,t)*(o>0?S(-.2,.35,t):1),B0=one(W1,-t)*(o>0?S(.2,.62,-t):1);
  return o>0?Math.max(F0,B0):mix(B0,F0,S(.44,.56,q))};
 const sleeveArt=look=>F.bake((a,w0)=>{const m0=look(a,w0);if(!m0)return 0;const v=m0[3],p=SL.at(a,v),q=((a%1)+1)%1,o=Math.cos(q*2*Math.PI),d=hole(m0),y=(SL.row(v)[1]+SL.row(v)[3])/2;let k=swK(a,p,v);
  k-=.35*g(Math.min(Math.abs(q-.84),1),.08)*S(60,120,d)*(1-S(.75,.9,v));
  // gathers: above the cuff two round loops on the outer side, short lines all round; at the cap two soft wedges
  for(const m of [-.075,.08]){const w=(q>.5?q-1:q)-m*mix(.55,1.35,S(852,892,y)),h=S(849,858,y)*S(899,884,y);k=Math.max(k,.7*h*S(.052,.03,Math.abs(w)*(1+.6*S(872,896,y))),1.25*h*S(884,866,y)*S(.012,.004,Math.abs(w+Math.sign(m)*.012)))}
  for(let i=0;i<14;i++){const m=(i+.3*Math.sin(i*2.3))/14,w=Math.min(Math.abs(q-m),1-Math.abs(q-m)),t=S(870+6*Math.sin(i*1.7),852,y);k=Math.max(k,.95*t*S(.016*t+.004,.003,w))}
  for(const [m,l] of [[-.045,48],[.06,56]]){const w=Math.abs((q>.5?q-1:q)-m)*260;k=Math.max(k,.5*S(10,16,d)*S(l,16,d)*S(6.5*S(l+10,10,d)+1,1,w))}
  // the seam of the blouse 10 px beside the edge of the dress, and the shadow of that edge
  k=Math.max(k,1.25*S(1.5,.7,Math.abs(d-9.5))*S(-.45,-.05,o),.8*S(4.5,.5,d)*S(-.3,.1,o));
  /* under the arm, seen only when it is raised: shade runs on into the armhole, three folds fan out from the armpit */{const u=S(-.1,-.62,o)*S(150,60,d);k=Math.max(k,.98*u);for(const [m,l,A] of [[.36,62,.5],[.46,80,.42],[.6,66,.5]]){const w=Math.abs(q-m-(q-.5)*.35*S(0,90,d))*230;k=Math.max(k,u*(.98+A*S(l,l*.4,d)*S(6.5*S(l,0,d)+1,.8,w)))}k=Math.max(k,.98*S(12,3,d)*S(-.15,-.6,o))}
  k+=.5*S(857,850,y);return k},WHITE,{key:{file:__filename,id:'sleeve'}});
 // ---- bodice
 const TOP=1218,BOT=966,poly=(L)=>{const c=curve(L.map(q=>[...q,0]),4);return (x,y)=>{let b=1e9;for(let i=0;i<c.length-1;i++){const [ax,ay]=c[i],ux=c[i+1][0]-ax,uy=c[i+1][1]-ay,t=Math.max(0,Math.min(1,((x-ax)*ux+(y-ay)*uy)/(ux*ux+uy*uy)));b=Math.min(b,Math.hypot(x-ax-ux*t,y-ay-uy*t))}return b}},
  prF=poly([[76,1146],[69,1132],[61,1114],[57,1103],[53,1080],[47.5,1050],[43,1022],[42,1000]]),prB=poly([[66,1158],[60,1135],[55,1110],[50,1080],[45,1050],[42,1020],[42,1000]]),bustY=x=>1100+S(38,80,x)*26;
 const neck=F.nearest(Array.from({length:120},(_,k)=>ringC(k/119*180,seamY(k/119*180))),30);
 const bodK=look=>(u,v)=>{const p=look(u,v);if(!p)return 0;const y=p[1],x=p[0],az=p[3]*180,fr=az<90,h=hole(p),d=neck(p);let k=0;
  if(fr){k+=.95*S(1.6,-1.6,y-bustY(x))*S(88,76,az)*(.86+.14*S(1100,1040,y));k-=.35*g(y-1138,30)*g(x-38,30)}
  k+=.75*S(70,100,az)*S(1130,1085,y)*(fr?S(76,88,az):1);if(!fr)k-=.25*g(y-1140,34)*g(x-40,22);
  k+=.45*S(1052,1030,y);
  k=Math.max(k,2*S(1.5,.6,(fr?prF:prB)(x,y))*S(3,10,h)*(fr?mix(.72,1,S(1118,1100,y)):.9));if(!fr)k=Math.max(k,1.9*S(1.3,.5,x)*S(178,179,az)*0+1.7*S(1.4,.5,x));
  /* line and soft shadow under the collar; edge of the armhole */k=Math.max(k,2.2*S(4.4,3.2,d),.95*S(11,4,d));if(fr)for(const by of [1169.8,1121.5,1061.5])k=Math.max(k,1.5*S(13.5,9.5,Math.hypot(x,y-by+3)));k=Math.max(k,1.6*S(2.6,1.4,h));return k};
 const AZ=[0,13,27,42,57,72,82,94,105,116,126,135,149,165,180],seat=az=>[0,1,2].map(q=>tab([[0,[1197,1188,1179][q]],[45,[1202,1191,1181][q]],[72,[1209,1204,1199][q]],[135,[1213.5,1207,1201][q]],[180,[1215,1206,1197][q]]],az)),Y=[0,0,0,1195,1152,1109,1100,1084,1064,1045,1032,1024,1014,966],Yf=[[3,1170],[4,1148],[5,1124],[6,1108],[7,1092]];
 {const grid=AZ.map(az=>{const s=seat(az),k=1-S(42,72,az);return Y.map((y,j)=>{const f=Yf.find(q=>q[0]===j);return [az/180,j<3?s[j]:f?mix(y,f[1],k):y]})}),HO=F.armhole(grid,{i0:5,i1:11,j0:3,j1:5,hold:8,K:AH.map(q=>q.uv)}),uv=HO.uv,half=uv.map(c=>c.map(([u,y])=>at(u*180,y)));HO.id.forEach(([i,j],k)=>half[i][j]=AH[k].p);
  /* neckline: the cloth comes out from under the collar and runs straight to the shoulder */for(let i=0;i<AZ.length;i++){const a=AZ[i],y=seamY(a),q=uv[i][3];uv[i][0]=[a/180,y+4];uv[i][1]=[a/180,y];uv[i][2]=[mix(a/180,q[0],.5),mix(y,q[1],.48)];half[i][0]=ringC(a,y+1.6,-7);half[i][1]=ringC(a,y,2.6);half[i][2]=F.kit.lerp(add(F.kit.lerp(half[i][1],half[i][3],.48),[0,.8*Math.sin(a*Math.PI/180),1]),at(uv[i][2][0]*180,uv[i][2][1]),S(95,130,a))}
  const NT=half.map((c,i)=>c.slice(0,3).map((p,j)=>{const N=cross(sub(half[Math.min(half.length-1,i+1)][j],half[Math.max(0,i-1)][j]),sub(half[i][j+1],half[i][Math.max(j-1,0)])),o=i===0||i===half.length-1?[0,N[1],N[2]]:N;return norm(dot(o,[p[0],12,p[2]+10])<0?mul(o,-1):o)}));
  const AL=half.map(c=>{let d=0;const L=c.map((p,j)=>d+=j?len(sub(p,c[j-1])):0);return L.map(x=>x/d)}),TR=[];
  const nu=AZ.length,nv=Y.length,split=(i,j)=>{const q=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]],P=q.map(([a,b])=>half[a][b]);return (len(sub(P[0],P[2]))<=len(sub(P[1],P[3]))?[[0,1,2],[0,2,3]]:[[0,1,3],[1,2,3]]).map(t=>t.map(x=>q[x]))};
  for(let i=0;i<nu-1;i++)for(let j=0;j<nv-1;j++)if(!HO.hole(i,j))for(const t of split(i,j))TR.push(t.map(([a,b])=>({uv:[AZ[a]/180,AL[a][b]],at:[...half[a][b],uv[a][b][0]]})));
  const bodArt=F.bake(bodK(sampler(TR)),NAVY,{key:{file:__filename,id:'bodice'}});
  const fs=[];for(const s of [1,-1])for(let i=0;i<nu-1;i++)for(let j=0;j<nv-1;j++){if(HO.hole(i,j))continue;const c=(a,b)=>{const p=half[a][b],[u,y]=uv[a][b],n=b<3?NT[a][b]:nB(u*180,y);return {p:[s*p[0],p[1],p[2]],n:[s*n[0],n[1],n[2]],t:[AZ[a]/180,AL[a][b]],a:[s*p[0],p[1]]}};for(const t of split(i,j)){const f=t.map(([a,b])=>c(a,b));if(dot(cross(sub(f[1].p,f[0].p),sub(f[2].p,f[0].p)),f[0].n)<0)f.reverse();fs.push({m:bodArt,c:f})}}
  F.push('Bodice',fs,{bone:pitW,line:'a',lineW:.6,smooth:100,ao:{strength:0}});
  const ring=(y,e)=>{const v=vAt(y);return [v,v,e]};
  F.both((s,n)=>{const SD=s>0?'left':'right',eW=elbowW(s,()=>({[SD+'UpperArm']:1}));
   F.sleeveTube('Bodice',SL,{s,from:AH.map(q=>q.p),mat:'#faf2f0',edge,lining:edge,wall:{r:12,up:6},hem:.8,rings:[1080,1044,1012,985,955,926,903,885,869,858,849.4].map(y=>ring(y)).concat([[1,1]]),
    near:{x:46,root:p=>pitW([Math.abs(p[0]),p[1],p[2]]),fit:q=>q,rings:[{f:c=>.25-.23*S(.4,.97,c),h:c=>.55+.17*S(.1,.95,c),m:c=>.08+.06*S(.1,.95,c),up:a=>-3*S(0,.9,-Math.cos(a*2*Math.PI)),on:c=>.8*S(.5,.95,c)},{f:c=>.52-.45*S(.4,.97,c),h:c=>.55+.05*S(.1,.95,c),m:c=>.3+.04*S(.1,.95,c),up:a=>-4*S(0,.9,-Math.cos(a*2*Math.PI)),on:c=>.8*S(.5,.95,c)},{f:c=>.78-.48*S(.4,.97,c),h:c=>.32+.08*S(.1,.95,c),m:c=>.63-.05*S(.1,.95,c),up:a=>-2*S(0,.9,-Math.cos(a*2*Math.PI)),on:c=>.8*S(.5,.95,c)},{f:1,h:.08,m:.92}]},
    weights:p=>eW([s*p[0],p[1],p[2]])})});
  /* the closed end of the sleeve is never seen: the cuff closes itself against the wrist */{const B=part('Bodice');B.faces=B.faces.filter(f=>!(f.tag==='sleeve'&&f.m===edge))}
  /* the first ring over the top of the shoulder lies on the drawn corner */{const B=part('Bodice'),key=p=>p.map(v=>v.toFixed(2)).join(),V=new Map,mv=new Map,b0=B.bone;for(const f of B.faces)if(f.tag==='sleeve'&&f.m==='#faf2f0')for(const c of f.c){const k=Math.round(c.t[0]*NA)%NA+(c.p[0]>0?0:100);(V.get(k)||V.set(k,new Set).get(k)).add(c.t[1])}
   const R1=new Map([...V].map(([k,L])=>[k,[...L].sort((a,b)=>a-b)[1]])),done=new Set;for(const f of B.faces)if(f.tag==='sleeve')for(const c of f.c){const i=Math.round(c.t[0]*NA)%NA,s=c.p[0]>0?1:-1,q=S(.55,1,Math.cos(i/NA*2*Math.PI));if(!q||c.t[1]!==R1.get(i+(s>0?0:100))||done.has(c))continue;done.add(c);const o=c.p,n=add(o,[-8.5*q*s,3.6*q,0]);mv.set(key(n),o);c.p=n}
   B.bone=p=>{const o=mv.get(key(p));return b0(o||p)};
   /* no ink line in the hollow of the armpit */for(const f of B.faces)if(f.tag==='sleeve'){const m=f.c.reduce((q,c)=>q+Math.cos(c.t[0]*2*Math.PI),0)/3,k=Math.round(f.c[0].t[0]*NA)%NA+(f.c[0].p[0]>0?0:100),L=[...V.get(k)].sort((a,b)=>a-b);if(m<-.2&&Math.min(...f.c.map(c=>c.t[1]))<L[m>-.88?3:1]-1e-6)f.nl=true}}
  /* the texture of the sleeve runs by the real length of each column */{const Q=part('Bodice').faces.filter(f=>f.tag==='sleeve'&&f.m==='#faf2f0'),C=new Map;for(const f of Q)for(const c of f.c){const s=c.p[0]>0?1:-1,k=Math.round(c.t[0]*NA)%NA*s+(s>0?100:-100);(C.get(k)||C.set(k,new Map).get(k)).set(c.t[1],c.p)}
   for(const [k,M] of C){const L=[...M].sort((a,b)=>a[0]-b[0]);let d=0;const D=L.map(([v,p],i)=>d+=i?len(sub(p,L[i-1][1])):0);C.set(k,new Map(L.map(([v],i)=>[v,D[i]/d])))}
   const T=[],seen=new Set;for(const f of Q){const s=f.c.some(c=>c.p[0]<0)?-1:1,n=f.c.map(c=>({uv:[c.t[0],C.get(Math.round(c.t[0]*NA)%NA*s+(s>0?100:-100)).get(c.t[1])],at:[...c.p,c.t[1]]}));if(s>0)T.push(n);f.n0=n}
   const art=sleeveArt(sampler(T));for(const f of Q){f.m=art;f.c.forEach((c,i)=>c.t=f.n0[i].uv);delete f.n0}}
  // the bend of the shoulder is spread along its ridge, from the collar to the upper arm [x,y, half joint, arm, joint at the root of the neck]
  const RG=[[58,1204,0,0,0],[70,1201,.2,0,.3],[80,1198.5,.42,0,.3],[94,1196,.62,.06,.2],[108,1189,.55,.25,.2],[118,1175,.35,.45,.2],[126,1155,.13,.65,.22],[141,1108,.01,.94,.05],[153,1070,0,1,0]];
  const ridgeW=own=>p=>{const w=own(p),X=Math.abs(p[0]);if(X<58||X>158||p[1]<1070||p[1]>1216)return w;let bd=1e9,r=null;for(let i=0;i<RG.length-1;i++){const [A,B]=[RG[i],RG[i+1]],ux=B[0]-A[0],uy=B[1]-A[1],t=Math.max(0,Math.min(1,((X-A[0])*ux+(p[1]-A[1])*uy)/(ux*ux+uy*uy))),d=Math.hypot(X-A[0]-ux*t,p[1]-A[1]-uy*t,(p[2]+17)*.9);if(d<bd){bd=d;r=F.kit.lerp(A,B,t)}}const e=1-S(13,41,bd),q=p[0]<0?'right':'left';if(e<.004)return w;const T=F.trunkW(p[1]);return F.mixW([w,1-e],[{[q+'Shoulder_half']:r[2],[q+'UpperArm']:r[3],[q+'Armpit']:r[4],...Object.fromEntries(Object.entries(T).map(([b,v])=>[b,v*(1-r[2]-r[3]-r[4])]))},e])};
  F.settle('Bodice',part('Bodice').bone=ridgeW(part('Bodice').bone))}
 // ---- stand collar: the gold follows its free edge at an even distance and turns down at the notch
 {const cx=1.4,ring=(az,y,l=0)=>ringC(az,y,l,cx),R=37,
  E0=[[.9,1193],[.9,1204],[1,1213],[2.1,1217.8],[4.3,1221.4],[7.5,1224.4],[12,1227],[20,1229.4],[30,1231.4]].map(([x,y])=>[Math.asin(x/36.5)*180/Math.PI,y]).concat([[76,1233.6],[100,1236],[128,1238.4],[155,1239.7],[180,1240]]),n=E0.length,sx=R*Math.PI/180;
  const off=d=>E0.map((p,i)=>{if(!d)return p;const a=E0[Math.max(0,i-1)],b=E0[Math.min(n-1,i+1)],tx=(b[0]-a[0])*sx,ty=b[1]-a[1],l=Math.hypot(tx,ty);return i===0?[p[0]+d/sx,p[1]]:i===n-1?[180,p[1]-d]:[p[0]+ty/l*d/sx,p[1]-tx/l*d]}),D1=off(4.2),D2=off(8.8);
  const low=D2.map((p,i)=>{const az=i<3?D2[0][0]+i*2.2:Math.max(p[0],D2[0][0]+i*2.2);return [az,seamY(az)-1.2]});low[0]=[D2[0][0],seamY(D2[0][0])-1.2];for(const q of [E0,D1,D2])q[0][1]=seamY(q[0][0])-1.2;
  const fs=[],V=(p,s,nn)=>({p:[s>0?p[0]:2*cx*(1-Math.min(1,p.az/180))-p[0],p[1],p[2]],t:[.5,.5],a:[p[0],p[1]]}),P=(q,l=0,dy=0)=>{const p=ring(q[0],q[1]+dy,l);p.az=q[0];return p};
  const strip=(A,B,m,s,nl)=>{for(let i=0;i<n-1;i++){const q=[A[i],A[i+1],B[i+1],B[i]],same=(a,b)=>len(sub(a,b))<.05,T=len(sub(q[0],q[2]))<=len(sub(q[1],q[3]))?[[0,1,2],[0,2,3]]:[[0,1,3],[1,2,3]];for(const t of T){const c=t.map(x=>q[x]);if(same(c[0],c[1])||same(c[1],c[2])||same(c[0],c[2]))continue;const f=(s>0?c:c.slice().reverse()).map(p=>V(p,s));fs.push({m,...(nl?{nl:true}:{}),c:f})}}};
  const e=E0.map(q=>P(q)),d1=D1.map(q=>P(q)),d2=D2.map(q=>P(q)),lo=low.map(q=>P(q,.6)),ie=E0.map((q,i)=>P([Math.max(q[0],i<3?1.4:0),q[1]],-3.2,i<3?0:-.4)),wl=E0.map((q,i)=>{const a=i<3?0:q[0],p=[cx+20*Math.sin(a*Math.PI/180),1203.5-3.5*Math.cos(a*Math.PI/180),-10+22*Math.cos(a*Math.PI/180)];p.az=q[0];return p});
  for(const s of [1,-1]){strip(e,d1,navy,s);strip(d1,d2,gold,s);strip(d2,lo,navy,s);strip(ie,e,navy,s,true);strip(wl.slice(),ie,navyIn,s,true)}
  // back of the slit between the two front edges
  {const z=ring(0,1200)[2]-1.6,q=[[cx-1.8,1191],[cx+1.8,1191],[cx+1.8,1213],[cx-1.8,1213]].map(([x,y])=>({p:[x,y,ring(0,y)[2]-1.6],t:[.5,.5],a:[x,y],n:[0,0,1]}));fs.push({m:'#1d1e3a',nl:true,c:[q[0],q[1],q[2]]},{m:'#1d1e3a',nl:true,c:[q[0],q[2],q[3]]})}
  /* outward faces: navy and gold look away from the neck, the lining to it */for(const f of fs){const [a,b,c]=f.c.map(v=>v.p),N=cross(sub(b,a),sub(c,a)),o=[a[0]-cx,0,a[2]+8],k=f.m===navyIn?-1:1,up=f.m===navy&&dot(N,o)*0||0;if(f.m===navyIn?N[1]<0&&dot(N,o)>0||dot(N,o)>0:Math.abs(N[1])/len(N)>.8?N[1]<0:dot(N,o)<0)f.c.reverse()}
  F.push('Collar',fs,{bone:p=>{const k=.45*S(1203,1238,p[1]);return F.mixW([cW(p),1-k],[{neck:1},k])},line:'a',lineW:.6,smooth:40,ao:{strength:0}})}
 // ---- closing: gold piping from the notch in a bow to the side and down behind the belt, a thin dark edge on both sides
 {const C=F.evenCurve([[5.5,1193],[8.6,1189.5],[11.4,1185],[13.6,1179.5],[15.2,1173],[16.6,1162],[17.6,1148],[18.6,1125],[19,1100],[18.2,1077],[16.8,1050],[15.5,1026],[15,1012]].map(q=>[...q,0]),6.5).filter((_,i,a)=>i<5||(i-4)%3===0||i===a.length-1).map(q=>[q[0],q[1]]),n=C.length-1,R=[[-3.5,.5],[-2.35,1.2],[0,2.3],[2.35,1.2],[3.5,.5]],G=C.map((p,i)=>{const a=C[Math.max(0,i-1)],b=C[Math.min(n,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=(b[1]-a[1])/l,ny=-(b[0]-a[0])/l;return R.map(([o,h])=>{const x=p[0]+nx*o,y=p[1]+ny*o;return at(azX(x,y),y,h-2*S(1180,1192,y))})});
  const f=F.grid(G,(i,j)=>j===0||j===3?'#24254a':gold,{});for(const q of f)if(cross(sub(q.c[1].p,q.c[0].p),sub(q.c[2].p,q.c[0].p))[2]<0)q.c.reverse();F.push('Closing',f,{bone:pitW,outline:false,smooth:90,ao:{strength:0,cast:false}})}
 // ---- three domed gold buttons; the outer ring of the picture is cloth with their shadow
 {const pic=F.svg(`<defs><radialGradient id="g" cx=".4" cy=".34" r=".7"><stop offset="0" stop-color="#fff0c0"/><stop offset=".4" stop-color="#fbd27f"/><stop offset=".75" stop-color="#eebb66"/><stop offset="1" stop-color="#b98546"/></radialGradient></defs><rect width="100" height="100" fill="#b07c3e"/><circle cx="50" cy="50" r="50" fill="url(#g)"/><ellipse cx="39" cy="35" rx="7" ry="5" fill="#fffbe6" transform="rotate(-32 39 35)"/>`,{w:100,h:100});
  /* cuts for avatar-optimizer: every column of the collar, the neckline and the cuffs, the gathered end of the sleeve */
  const SJ=F.j('shoulder'),EJ=F.j('elbow'),WX=SJ[0]+len(sub(EJ,SJ))+len(sub(WR,EJ))-22/* these functions get points of the T-POSE: the arm lies along x */,cuffA=p=>Math.floor((Math.atan2(p[2]-SJ[2],p[1]-SJ[1])+Math.PI)/(Math.PI/8)),sd=p=>p[0]>0?100:0;
  F.cfg.keep.push([/^Collar/,p=>Math.floor((Math.atan2(p[0]-1.4,p[2]+8)+Math.PI)/.24)],[/^CuffArm/,p=>sd(p)+cuffA(p)],[/^Bodice/,p=>{const t=Math.abs(p[0])-WX;if(p[1]>1190&&Math.abs(p[0])<62)return 5000+Math.floor((Math.atan2(p[0],p[2]+8)+Math.PI)/.26);return t<-42?0:1+sd(p)+cuffA(p)+(t>-22?1000:0)}],[/^GoldButton/,p=>Math.floor(p[1]/8)+(p[0]>3.3?1000:0)]);
  [[2.7,1169.8,8.8],[4,1121.5,9.2],[3.3,1061.5,9]].forEach(([x,y,r],i)=>{const q=(a,b)=>frontZ(x+a,y+b),d=norm([(q(-8,0)-q(8,0))/16*.5,(q(0,-8)-q(0,8))/16,1]);F.dome('GoldButton'+i,[x,y,frontZ(x,y)+1.6],d,{r:r+1.2,h:7,n:12,rings:[[-4.5,1],[2.6,.9],[6.4,.55],[7.8,0]],mat:pic,bone:()=>F.trunkW(y),outline:false,smooth:120})})}
 // ---- cuffs: round, standing off the wrist, their rim at the wrist joint; the rim goes half the way with the hand
 F.both((s,n)=>{const SD=s>0?'left':'right',WJ=F.j('wrist',s);F.helper(SD+'Hand_tip',{parent:SD+'Hand',like:SD+'Hand',at:F.j('handEnd',s)});F.helper(SD+'Wrist_bend',{parent:SD+'LowerArm',like:SD+'LowerArm',at:WJ,constraint:{aim:{source:SD+'Hand_tip',axis:s>0?'PositiveX':'NegativeX',weight:1}}});
  const cuffW=p=>{const k=.5*S(3,24,cuU(p));return k>1e-3?{[SD+'LowerArm']:1-k,[SD+'Wrist_bend']:k}:{[SD+'LowerArm']:1}};part('Wrist'+n).bone=cuffW;
  const X=norm(cross([0,0,1],CD)),Z=[0,0,1],R=[[-15.8,26.4],[-1,27.6],[7,27.6],[26.4,27.2],[27.6,25],[7,14.5]],N=16,G=Array.from({length:N},(_,i)=>{const a=i/N*2*Math.PI;return R.map(([t,r],j)=>{const p=add(CU,add(mul(CD,t),add(mul(X,r*Math.cos(a)),mul(Z,r*(j===5?.76:1)*Math.sin(a)))));return [s*p[0],p[1],p[2]]})});
  F.push('CuffArm'+n,F.orient(F.grid(G,(i,j)=>j===1?gold:j>=4?navyIn:navy,{wrapU:true})).map(f=>f.m===navyIn?{...f,nl:true}:f),{bone:cuffW,line:'a',lineW:.6,smooth:60,ao:{strength:0}})});
 }};
