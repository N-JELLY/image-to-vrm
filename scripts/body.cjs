'use strict';
// Shared base body (素体). One quad cage for neck, torso, arms, five-finger hands, legs and feet, smoothed by Catmull-Clark subdivision, with skin weights carried along.
// const B=build({type:'girl', joints, fit:{...}}) -> {faces:[{q:[i,i,i,i],tag,side}], pos, w, fingers}. Author space: Y up from the soles, +X = character's own left, A-pose from the joints.
const {add,sub,mul,dot,cross,norm,len,lerp,clamp,smooth}=require('./fkit.cjs');
const rad=a=>a*Math.PI/180;
// Body types. All numbers for a body whose neck joint is at 1000. [half width, depth front, depth back] ; radii.
const TYPES={
  child:{heads:4.4,joints:{hips:[0,690,0],neck:[0,1000,-4],head:[0,1040,0],shoulder:[94,952,-4],elbow:[168,800,-8],wrist:[236,662,2],handEnd:[284,566,10],leg:[50,640,0],knee:[52,356,2],ankle:[52,72,-8],toe:[54,14,62]},
    neck:[32,30],trap:.52,chest:[92,58,62],bust:0,under:[86,60,56],waist:[82,62,50],belly:[88,66,54],hip:[96,58,68],thigh:50,midThigh:44,knee:33,calf:35,shin:25,ankle:23,arm:31,midArm:27,elbow:22,fore:24,wrist:17,palm:[25,12],finger:7.4,foot:[30,118]},
  girl:{heads:6,joints:{hips:[0,662,0],neck:[0,1000,-6],head:[0,1032,0],shoulder:[88,958,-6],elbow:[158,800,-10],wrist:[224,652,2],handEnd:[272,556,10],leg:[46,618,0],knee:[48,342,4],ankle:[48,64,-10],toe:[50,12,54]},
    neck:[24,23],trap:.5,chest:[80,50,54],bust:10,under:[70,48,46],waist:[60,42,38],belly:[72,46,46],hip:[88,48,64],thigh:47,midThigh:39,knee:28,calf:31,shin:20,ankle:18,arm:23,midArm:20,elbow:16.5,fore:18.5,wrist:12.5,palm:[20,9.5],finger:5.6,foot:[24,108]},
  woman:{heads:7.2,joints:{hips:[0,650,0],neck:[0,1000,-8],head:[0,1030,-2],shoulder:[92,956,-8],elbow:[164,786,-12],wrist:[230,630,2],handEnd:[280,532,10],leg:[47,604,0],knee:[48,334,5],ankle:[48,62,-12],toe:[50,11,48]},
    neck:[22,21.5],trap:.5,chest:[80,48,52],bust:19,under:[69,46,44],waist:[56,40,36],belly:[73,44,46],hip:[93,46,66],thigh:48,midThigh:39,knee:26.5,calf:30,shin:18.5,ankle:16.5,arm:22,midArm:19,elbow:15.5,fore:18,wrist:11.6,palm:[19,8.8],finger:5.1,foot:[22,104]},
  boy:{heads:6.6,joints:{hips:[0,650,0],neck:[0,1000,-8],head:[0,1032,-2],shoulder:[104,954,-8],elbow:[180,786,-12],wrist:[250,634,2],handEnd:[302,534,10],leg:[46,606,0],knee:[48,336,4],ankle:[48,64,-12],toe:[50,12,54]},
    neck:[27,27],trap:.56,chest:[90,54,58],bust:2,under:[82,52,50],waist:[70,48,42],belly:[74,48,48],hip:[88,49,61],thigh:44,midThigh:39,knee:30,calf:33,shin:22,ankle:20,arm:27,midArm:23,elbow:19,fore:22,wrist:14.5,palm:[23,11],finger:6.3,foot:[27,116]},
  man:{heads:7.4,joints:{hips:[0,646,0],neck:[0,1000,-10],head:[0,1030,-3],shoulder:[122,948,-10],elbow:[202,778,-14],wrist:[272,622,2],handEnd:[328,516,10],leg:[48,602,0],knee:[52,334,5],ankle:[54,62,-14],toe:[57,12,54]},
    neck:[32,33],trap:.6,chest:[108,66,68],bust:5,under:[97,62,60],waist:[82,54,48],belly:[85,54,54],hip:[97,55,68],thigh:50,midThigh:45,knee:34,calf:39,shin:25,ankle:22,arm:36,midArm:31,elbow:24,fore:29,wrist:18,palm:[27,13],finger:7.4,foot:[30,122]},
  big:{heads:6,joints:{hips:[0,640,0],neck:[0,1000,-6],head:[0,1036,0],shoulder:[142,936,-8],elbow:[226,762,-12],wrist:[298,606,4],handEnd:[358,496,12],leg:[66,590,0],knee:[70,328,5],ankle:[72,62,-14],toe:[78,13,58]},
    neck:[48,50],trap:.62,chest:[134,86,88],bust:6,under:[136,98,86],waist:[140,112,82],belly:[138,112,82],hip:[137,96,90],thigh:71,midThigh:60,knee:44,calf:47,shin:32,ankle:28,arm:48,midArm:42,elbow:33,fore:38,wrist:25,palm:[34,17],finger:9.6,foot:[37,138]},
};
// curl: how far the resting fingers bend (1 = relaxed, 0 = straight). lite: regions that keep half the mesh density (they still lie on the same smooth surface).
function build({type='girl',joints={},fit={},roll=0,level=2,thumb=1,curl=1,tipR=.3/* fingertip: .3 pointed, .6 round */,spread=1/* how far the resting fingers stand apart */,lite=['hand','finger']}={}){
  const T0=TYPES[type];if(!T0)throw Error('body type '+type+' ('+Object.keys(TYPES).join(' ')+')');
  const J3=p=>p.length===2?[...p,0]:p,has=joints.neck?J3(joints.neck):null,k0=has?has[1]/1000:1,mix=(a,b)=>Array.isArray(b)?b.map((v,i)=>v??a[i]):b;
  const M={};for(const k of Object.keys(T0)){if(k==='joints'||k==='heads')continue;const v=k==='trap'?T0[k]:mul0(T0[k],k0);M[k]=fit[k]===undefined?v:mix(v,fit[k])}
  function mul0(v,k){return Array.isArray(v)?v.map(x=>x*k):v*k}
  const J=(n,s)=>{const R=s<0&&joints[n+'R'],v=R||joints[n]||mul0(T0.joints[n],k0),a=J3(v);return R?[-a[0],a[1],a[2]]:a}; // everything is built on +X and mirrored
  const P=[],W=[],Q=[],vt=(p,w)=>{P.push(p);W.push(w);return P.length-1},quad=(tag,s,...q)=>Q.push({q:s<0?q.reverse():q,tag,s});
  const hips=J('hips'),neck=J('neck'),head=J('head'),hy=hips[1],ny=neck[1],lp=(f)=>lerp(hy,ny,f);
  // ---- torso ---- seven columns from the front centre line (0) over the side (3) to the back (6)
  const ANG=[0,31,60,90,120,149,180],spine=y=>{const t=clamp((y-hy)/(ny-hy));return {hips:1-smooth(.02,.24,t),spine:smooth(.02,.24,t)*(1-smooth(.26,.5,t)),chest:smooth(.26,.5,t)*(1-smooth(.55,.76,t)),upperChest:smooth(.55,.76,t)}};
  const sh=J('shoulder',1),leg=J('leg',1),aR=M.arm,cz=y=>{const t=(y-hy)/(ny-hy);return lerp(hips[2],neck[2],clamp(t))};
  const ring=(y,[w,f,b],o={})=>ANG.map((a,i)=>{const s=Math.sin(rad(a)),c=Math.cos(rad(a)),e=o.e??2.25,p=2/e,x=i===0||i===6?0:w*Math.pow(s,p),z=Math.sign(c)*Math.pow(Math.abs(c),p)*(c>0?f:b)+cz(y)+(o.z||0);return [x,y+(o.dy?.[i]||0),z+(o.dz?.[i]||0)]});
  const chinY=Math.max(head[1]+4,ny+24*k0),armpit=sh[1]-aR*1.18,topY=sh[1]+aR*.86,nk=M.neck,CH=M.chest,sw=Math.abs(sh[0]),S0f=Math.max(CH[1]*.68,nk[1]*1.14);
  const rows=[
    {n:'N0',p:ring(chinY,[nk[0]*.96,nk[1],nk[1]],{e:2,z:(head[2]-cz(chinY))*.6}),w:{neck:.35,head:.65}},
    {n:'N1',p:ring(ny+8*k0,[nk[0],nk[1],nk[1]*1.04],{e:2,dy:[-10,-6,0,6,8,8,8].map(v=>v*k0*.6)}),w:{neck:.8,upperChest:.2}},
    {n:'N2',p:ring(lerp(ny,topY,.45),[nk[0]*1.5,lerp(nk[1],S0f,.62),nk[1]*1.35],{e:2,dy:[-16,-10,2,8,10,8,6].map(v=>v*k0*.7)}),w:{neck:.3,upperChest:.7}},
  ];
  {const y=topY,w=sw*.93,f=S0f,b=CH[2]*.74;rows.push({n:'S0',p:[[0,y-16*k0,f+cz(y)],[w*.46,y-6*k0,f*.98+cz(y)],[w*.84,y-6*k0,sh[2]+aR*.62],[w*.97,y,sh[2]],[w*.84,y-3*k0,sh[2]-aR*.66],[w*.46,y,-b+cz(y)],[0,y-2*k0,-b*1.02+cz(y)]]})}
  const midA=(y,f,b,x2)=>{const r=ring(y,[sw*.98,f,b],{e:2.3});r[2]=[x2,y,sh[2]+aR*.92];r[4]=[x2,y,sh[2]-aR*.96];r[3]=[sw,y,sh[2]];return r};
  rows.push({n:'S1',p:midA(lerp(topY,armpit,.36),Math.max(CH[1]*.86,S0f*1.1),CH[2]*.93,sw*.87)});rows.push({n:'S2',p:midA(lerp(topY,armpit,.7),CH[1]*.95,CH[2],sw*.85)});
  {const r=ring(armpit,[CH[0],CH[1]*1.0,CH[2]],{e:2.35});r[3]=[Math.min(CH[0]*1.02,sw*.92),armpit-aR*.05,sh[2]];r[2]=[r[2][0],armpit+aR*.1,Math.max(r[2][2],sh[2]+aR*.8)];r[4]=[r[4][0],armpit+aR*.1,Math.min(r[4][2],sh[2]-aR*.85)];rows.push({n:'S3',p:r})}
  const ay=(armpit-hy)/(ny-hy);
  {const y=lp(ay*.83);const r=ring(y,[lerp(CH[0],M.under[0],.35),CH[1],lerp(CH[2],M.under[2],.4)],{e:2.3});if(M.bust){r[1][2]+=M.bust;r[2][2]+=M.bust*.55;r[0][2]+=M.bust*.3}rows.push({n:'T1',p:r})}
  rows.push({n:'T2',p:ring(lp(ay*.64),M.under)});rows.push({n:'T3',p:ring(lp(ay*.42),M.waist,{z:5*k0})});rows.push({n:'T4',p:ring(lp(ay*.17),M.belly,{z:2*k0})});
  const cy=leg[1]-M.thigh*.62; // crotch
  rows.push({n:'T5',p:ring(lerp(hy,leg[1],.55),M.hip,{e:2.3})});
  {const r=ring(cy+M.thigh*.55,[Math.max(M.hip[0]*.99,leg[0]+M.thigh*.93),Math.max(M.hip[1]*.9,M.thigh*1.0),M.hip[2]*.95],{e:2.35,dy:[-M.thigh*.32,-M.thigh*.12,M.thigh*.06,M.thigh*.14,0,-M.thigh*.2,-M.thigh*.4]});r[0][2]*=.86;r[6][2]*=.8;rows.push({n:'T6',p:r,leg:true})}
  const torso=[1,-1].map(()=>rows.map(()=>[]));
  rows.forEach((r,j)=>r.p.forEach((p,i)=>{
    const base=()=>r.w?{...r.w}:spine(p[1]);
    for(const [si,s] of [[0,1],[1,-1]]){if(i===0||i===6){if(si){torso[1][j][i]=torso[0][j][i];continue}torso[0][j][i]=vt(p,base());continue}
      const S=s>0?'left':'right';let w=base();const bl=(o,k)=>{for(const q in w)w[q]*=1-k;for(const q in o)w[q]=(w[q]||0)+o[q]*k};
      if(r.n==='S0')bl({[S+'Shoulder']:.62,[S+'UpperArm']:.38},[0,.3,.85,.95,.85,.35][i]);
      if(r.n==='S1')bl({[S+'Shoulder']:.5,[S+'UpperArm']:.5},[0,.15,.8,1,.8,.2][i]);if(r.n==='S2')bl({[S+'Shoulder']:.42,[S+'UpperArm']:.58},[0,.06,.62,1,.62,.1][i]);if(r.n==='S3')bl({[S+'Shoulder']:.35,[S+'UpperArm']:.65},[0,0,.34,.5,.34,0][i]);
      if(r.n==='N2')bl({[S+'Shoulder']:1},[0,0,.15,.25,.15,0][i]);
      if(r.leg)w={hips:[1,.62,.5,.5,.45,.5][i],[S+'UpperLeg']:[0,.38,.5,.5,.55,.5][i]};if(r.n==='T5')w={hips:[1,.92,.86,.84,.86,.92][i],[S+'UpperLeg']:[0,.08,.14,.16,.14,.08][i]};
      torso[si][j][i]=vt([s*p[0],p[1],p[2]],w)}}));
  const iS=rows.findIndex(r=>r.n==='S0'),nR=rows.length;
  for(const [si,s] of [[0,1],[1,-1]])for(let j=0;j<nR-1;j++)for(let i=0;i<6;i++){if(j>=iS&&j<iS+3&&(i===2||i===3))continue;const t=torso[si],n=rows[j].n;quad(j<2?'neck':j<nR-2-0&&j>=nR-3?'pelvis':'torso',s,t[j][i],t[j+1][i],t[j+1][i+1],t[j][i+1])}
  const fingers={};
  for(const [si,s] of [[0,1],[1,-1]]){
    const S=s>0?'left':'right',t=torso[si],mir=p=>[s*p[0],p[1],p[2]],V=(p,w)=>vt(mir(p),w);
    // ---- arm ---- ten vertices round: 0 front top, 1 top, 2 back top, 3-4 back, 5-7 below, 8-9 front
    const sj=J('shoulder',s),el=J('elbow',s),wr=J('wrist',s),he=J('handEnd',s),u=norm(sub(el,sj)),l=norm(sub(wr,el)),h=norm(sub(he,wr)),La=len(sub(el,sj)),Lf=len(sub(wr,el)),L=len(sub(he,wr));
    let prev=[t[iS][2],t[iS][3],t[iS][4],t[iS+1][4],t[iS+2][4],t[iS+3][4],t[iS+3][3],t[iS+3][2],t[iS+2][2],t[iS+1][2]];
    const fr=(d,r)=>{let f=norm(sub([0,0,1],mul(d,d[2]))),up=cross(f,d);const R=rad(r);return [add(mul(f,Math.cos(R)),mul(up,Math.sin(R))),add(mul(up,Math.cos(R)),mul(f,-Math.sin(R)))]};
    const tube=(tag,c,d,[a,b],r,w,o=[0,0])=>{const [f,up]=fr(d,r),R=[];for(let i=0;i<10;i++){const A=rad(90+(i-1)*36);R.push(V(add(c,add(mul(f,Math.cos(A)*a+o[0]),mul(up,Math.sin(A)*b+o[1]))),typeof w==='function'?w(i):w))}for(let i=0;i<10;i++){const k=(i+1)%10;quad(tag,s,prev[i],R[i],R[k],prev[k])}prev=R;return R};
    const U=S+'UpperArm',D=S+'LowerArm',H=S+'Hand',mid=norm(add(u,l)),A=t=>add(sj,mul(u,La*t)),B=t=>add(el,mul(l,Lf*t));
    tube('armU',A(.2),norm(add(u,[.35,.1,0])),[M.arm*1.02,M.arm*1.03],0,{[S+'Shoulder']:.12,[U]:.88});tube('armU',A(.42),u,[M.midArm*1.05,M.midArm*1.06],0,{[U]:1});tube('armU',A(.72),u,[M.midArm*.93,M.midArm*.93],0,{[U]:1});
    tube('armU',A(.9),u,[lerp(M.elbow,M.midArm,.2),lerp(M.elbow,M.midArm,.2)],0,{[U]:.86,[D]:.14});tube('armL',el,mid,[M.elbow*1.02,M.elbow],0,{[U]:.5,[D]:.5});tube('armL',B(.12),l,[M.elbow*1.06,M.elbow*1.0],roll*.1,{[U]:.12,[D]:.88});
    tube('armL',B(.32),l,[M.fore*1.03,M.fore*.97],roll*.25,{[D]:1});tube('armL',B(.66),l,[lerp(M.wrist,M.fore,.5),lerp(M.wrist,M.fore,.45)],roll*.6,{[D]:1});tube('armL',B(.9),l,[M.wrist*1.1,M.wrist*.88],roll*.9,{[D]:.85,[H]:.15});
    // ---- hand ---- +f = thumb side, up = back of the hand
    const [f,up]=fr(h,roll),[pw,pt]=M.palm,at=(x,v,z)=>add(wr,add(mul(h,x*L),add(mul(f,v*pw),mul(up,z*pt)))),hv=(p,w={[H]:1})=>V(p,w);
    tube('hand',at(.035,0,0),h,[M.wrist*1.06,M.wrist*.84],roll,{[D]:.3,[H]:.7});
    // Palm: rows from the wrist to the finger roots, five columns = the two rims and the three gaps between the fingers. Thumb ball, little-finger ball and a hollow in between.
    const vs=[1.0,.5,0,-.5,-.97],row=(x,w,back,palm,dx=[0,0,0,0,0])=>{const T=vs.map((v,i)=>hv(at(x+dx[i],v*w,back[i]))),Bt=vs.map((v,i)=>hv(at(x+dx[i],v*w*.97,-palm[i])));return [T[1],T[2],T[3],T[4],Bt[4],Bt[3],Bt[2],Bt[1],Bt[0],T[0]]};
    const wk=M.wrist/pw,R1=row(.15,lerp(wk,1,.5),[.5,.92,1.0,.88,.42],[.85,1.12,.9,1.0,.7]),R2=row(.32,1.0,[.5,.95,1.05,.88,.35],[.75,1.02,.72,.92,.72]),R3=row(.5,1.02,[.42,.66,.74,.62,.3],[.62,.62,.6,.6,.6],[.0,.028,.034,.012,-.05]);
    const ringQ=(a,b,skip=-1)=>{for(let i=0;i<10;i++){if(i===skip)continue;const k=(i+1)%10;quad('hand',s,a[i],b[i],b[k],a[k])}};ringQ(prev,R1);ringQ(R1,R2,8);ringQ(R2,R3); // quad 8 (palm front to back front) is the root of the thumb
    // Fingers: root quad = [back a, back b, palm b, palm a], the shared edges are the webs. Each one leaves its knuckle, bends at two joints and narrows to a soft point.
    const fr0=M.finger,limb=(base,name,pts,r,ups,tag)=>{const [m,n]=name==='Thumb'?['Metacarpal','Proximal']:['Proximal','Intermediate'],K=S+name;fingers[K]=[mir(pts[0]),mir(pts[2])];let pv=base;const N=pts.length;
      for(let j=1;j<N;j++){const g=norm(sub(pts[Math.min(N-1,j+1)],pts[j-1])),y=norm(sub(ups[j],mul(g,dot(ups[j],g)))),x=norm(cross(y,g)),q=dot(x,f)<0?mul(x,-1):x,R=r[j],w=j===1?{[H]:.35,[K+m]:.65}:j===2?{[K+m]:.55,[K+n]:.45}:{[K+n]:1};
        const ringv=[[1,1],[-1,1],[-1,-1],[1,-1]].map(([a,b])=>hv(add(pts[j],add(mul(q,a*R*.95),mul(y,b*R*.92))),w));for(let i=0;i<4;i++){const k=(i+1)%4;quad(tag,s,pv[i],ringv[i],ringv[k],pv[k])}pv=ringv}
      quad(tag,s,pv[3],pv[2],pv[1],pv[0])};
    const LF=[.475,.525,.485,.385],FA=[5,1,-3.5,-9],CU=[[5,10,7],[7,12,8],[9,14,9],[12,16,10]],gap=.51*pw;
    ['Index','Middle','Ring','Little'].forEach((nm,i)=>{const R=Math.min(fr0*(i===3?.86:i===1?1.03:1),gap*.46),v0=(vs[i]+vs[i+1])/2*1.02,x0=.5+[.012,.03,.02,-.02][i],Ln=LF[i]*L,a0=rad(FA[i]*spread);
      let p=at(x0,v0,.04),c=0;const pts=[p],ups=[up],dir=c=>add(mul(add(mul(h,Math.cos(a0)),mul(f,Math.sin(a0))),Math.cos(c)),mul(up,-Math.sin(c))),go=(l,dc)=>{c+=rad(dc)*curl;const d=dir(c);p=add(p,mul(d,l));pts.push(p);ups.push(add(mul(up,Math.cos(c)),mul(h,Math.sin(c))))};
      go(Ln*.17,CU[i][0]);go(Ln*.31,0);go(Ln*.24,CU[i][1]);go(Ln*.18,CU[i][2]);go(Ln*.1,3);
      limb([R3[(i+9)%10],R3[i],R3[[7,6,5,4][i]],R3[[8,7,6,5][i]]],nm,pts,[0,R*1.04,R*.98,R*.9,R*Math.max(.78,tipR*1.5),R*tipR],ups,'finger')});
    {const R=Math.min(fr0*1.1,gap*.52),g=[at(.17,.85,-.35),at(.31,1.2,-.62),at(.45,1.5,-.95),at(.56,1.68,-1.1),at(.635,1.77,-1.17),at(.685,1.82,-1.2)],n=norm(add(mul(f,.55),mul(up,.85)));if(thumb)limb([R1[9],R2[9],R2[8],R1[8]],'Thumb',g,[0,R*1.32,R*1.06,R*.98,R*Math.max(.8,tipR*1.5),R*tipR],g.map(()=>n),'finger');else quad('hand',s,R1[8],R2[8],R2[9],R1[9])}
    // ---- leg ---- eight vertices: 0 inner front, 1 front, 2 outer front, 3 outer, 4 outer back, 5 back, 6 inner back, 7 inner
    const bt=t[nR-1],cr=build.cr??=null;if(si===0)build._c=vt([0,cy,cz(cy)-M.hip[2]*.12],{hips:1});let lp0=[...bt,build._c];const lj=J('leg',s),kn=J('knee',s),an=J('ankle',s),toe=J('toe',s),lr=(tag,c,[a,b],w,o={})=>{const R=[];for(let i=0;i<8;i++){const A=rad(-45+45*i),sx=Math.sin(A),czz=Math.cos(A);R.push(V([c[0]+sx*a*(i===7?o.inn??1:1),c[1]+(o.dy?.[i]||0),c[2]+czz*b*(czz<0?o.bk??1:1)+(o.dz?.[i]||0)],w))}for(let i=0;i<8;i++){const k=(i+1)%8;quad(tag,s,lp0[i],R[i],R[k],lp0[k])}lp0=R;return R};
    const LU=S+'UpperLeg',LL=S+'LowerLeg',FT=S+'Foot',TO=S+'Toes',th=t=>lerp(lj,kn,t),ca=t=>lerp(kn,an,t),y1=cy-M.thigh*.3,t1=clamp((lj[1]-y1)/(lj[1]-kn[1]));
    const inner=Math.max(2*k0,1);const c1=th(t1),rt=Math.min(M.thigh,c1[0]-inner,Math.max(M.hip[0],leg[0]+M.thigh*.93)-c1[0]-1);lr('legU',c1,[rt,M.thigh*1.02],{hips:.12,[LU]:.88},{bk:1.12});lr('legU',th(lerp(t1,1,.36)),[Math.min(M.midThigh,th(.5)[0]-inner),M.midThigh*1.04],{[LU]:1},{bk:1.06});lr('legU',th(lerp(t1,1,.72)),[lerp(M.knee,M.midThigh,.4),lerp(M.knee,M.midThigh,.45)],{[LU]:1});
    lr('legU',th(.93),[M.knee,M.knee*1.04],{[LU]:.85,[LL]:.15});lr('legL',ca(.0),[M.knee*.97,M.knee*1.05],{[LU]:.5,[LL]:.5},{bk:.92});lr('legL',ca(.1),[M.knee*.95,M.knee*.96],{[LU]:.12,[LL]:.88});
    lr('legL',ca(.3),[M.calf,M.calf*.96],{[LL]:1},{bk:1.22});lr('legL',ca(.62),[lerp(M.shin,M.calf,.45),lerp(M.shin,M.calf,.4)],{[LL]:1},{bk:1.12});lr('legL',ca(.88),[M.shin*.94,M.shin],{[LL]:1});
    const [fw,fl]=M.foot,ax=an[0],az=an[2],g=(x,y,z,w)=>V([ax+x*fw,y,az+z],w),ah=an[1],hl=fl*.27,ftr=(tag,R)=>{for(let i=0;i<8;i++){const k=(i+1)%8;quad(tag,s,lp0[i],R[i],R[k],lp0[k])}lp0=R};
    const F1={[LL]:.35,[FT]:.65},F0={[FT]:1},FB={[FT]:.5,[TO]:.5},FO={[TO]:1},r=M.ankle/fw;
    ftr('legL',[[-.72*r,1.0,.75*M.ankle],[0,1.0,1.02*M.ankle],[.72*r,1.0,.75*M.ankle],[1.02*r,.98,-.05*M.ankle],[.7*r,.95,-.8*M.ankle],[0,.93,-1.02*M.ankle],[-.7*r,.95,-.8*M.ankle],[-1.02*r,1.02,-.05*M.ankle]].map(([x,y,z])=>g(x,y*ah,z,F1)));
    ftr('foot',[[-.66,.74,.2*fl],[0,.8,.23*fl],[.62,.68,.19*fl],[.78,.36,.0*fl],[.56,.42,-hl*.86],[0,.46,-hl*1.03],[-.56,.42,-hl*.86],[-.74,.42,.02*fl]].map(([x,y,z])=>g(x,y*ah,z,F0)));
    ftr('foot',[[-.84,.5,.36*fl],[-.05,.58,.39*fl],[.7,.42,.34*fl],[.86,.05,.1*fl],[.5,.02,-hl*.72],[0,.02,-hl*.88],[-.5,.02,-hl*.72],[-.72,.08,.1*fl]].map(([x,y,z])=>g(x,Math.max(y*ah,0),z,F0)));
    const sxT=(toe[0]-an[0])/fw;ftr('foot',[[-.96,.33,.56*fl],[-.05,.38,.58*fl],[.8,.26,.52*fl],[1.02,.1,.42*fl],[.7,0,.4*fl],[0,0,.42*fl],[-.72,0,.44*fl],[-1.02,.12,.5*fl]].map(([x,y,z])=>g(x+sxT*.6,y*ah,z,FB)));
    ftr('foot',[[-.8,.22,.76*fl],[-.02,.24,.74*fl],[.66,.17,.66*fl],[.84,.08,.6*fl],[.58,0,.61*fl],[0,0,.68*fl],[-.62,0,.72*fl],[-.92,.09,.72*fl]].map(([x,y,z])=>g(x+sxT,y*ah,z,FO)));
    const cc=g(sxT-.05,.1*ah,.8*fl,FO);for(const i of [0,2,4,6])quad('foot',s,cc,lp0[i+1],lp0[i],lp0[(i+7)%8]);
  }
  // ---- make the smooth surface pass through the cage points, then subdivide ----
  const names=[...new Set(W.flatMap(Object.keys))],sd=(pos,wts,faces)=>{const E=new Map,ek=(a,b)=>a<b?a*1e6+b:b*1e6+a,F=faces.length,nv=pos.length,fp=faces.map(f=>mul(f.q.reduce((s,i)=>add(s,pos[i]),[0,0,0]),.25)),D=wts?wts[0].length:0,fw=wts&&faces.map(f=>{const r=new Float64Array(D);for(const i of f.q)for(let k=0;k<D;k++)r[k]+=wts[i][k]/4;return r});
    const vf=Array.from({length:nv},()=>[]),ve=Array.from({length:nv},()=>[]);faces.forEach((f,fi)=>f.q.forEach((a,k)=>{const b=f.q[(k+1)%4],key=ek(a,b);let e=E.get(key);if(!e){E.set(key,e={a,b,f:[],i:0});ve[a].push(e);ve[b].push(e)}e.f.push(fi);vf[a].push(fi)}));
    const np=[],nw=[];for(let v=0;v<nv;v++){const bd=ve[v].filter(e=>e.f.length<2);if(!vf[v].length)np.push(pos[v]);else if(bd.length>=2){let q=mul(pos[v],.75);for(const e of bd.slice(0,2))q=add(q,mul(pos[e.a===v?e.b:e.a],.125));np.push(q)}else{const n=vf[v].length;let q=mul(pos[v],(n-3)/n+1/n);for(const fi of vf[v])q=add(q,mul(fp[fi],1/(n*n)));for(const e of ve[v])q=add(q,mul(pos[e.a===v?e.b:e.a],1/(ve[v].length*n)));np.push(q)}if(wts)nw.push(wts[v])}
    const f0=np.length;fp.forEach((p,i)=>{np.push(p);if(wts)nw.push(fw[i])});for(const e of E.values()){e.i=np.length;const m=mul(add(pos[e.a],pos[e.b]),.5);np.push(e.f.length<2?m:add(mul(m,.5),mul(add(fp[e.f[0]],fp[e.f[1]]),.25)));if(wts){const r=new Float64Array(D);for(let k=0;k<D;k++)r[k]=(wts[e.a][k]+wts[e.b][k])/2;nw.push(r)}}
    const nf=[];faces.forEach((f,fi)=>f.q.forEach((a,k)=>{const b=f.q[(k+1)%4],z=f.q[(k+3)%4];nf.push({...f,q:[a,E.get(ek(a,b)).i,f0+fi,E.get(ek(z,a)).i]})}));return [np,nw,nf]};
  let cage=P.map(p=>p.slice());for(let it=0;it<6;it++){let p=cage,f=Q;for(let l=0;l<2;l++)[p,,f]=sd(p,null,f);cage=cage.map((c,i)=>add(c,mul(sub(P[i],p[i]),.8)));for(const [i,p0] of P.entries())if(p0[0]===0)cage[i][0]=0}
  let p=cage,w=W.map(o=>Float64Array.from(names,n=>o[n]||0)),f=Q;for(let l=0;l<level;l++){const last=f,lit=new Set(lite);[p,w,f]=sd(p,w,f);if(l&&l===level-1&&last.some(q=>lit.has(q.tag))){ // lite regions: keep the coarser faces, with the extra points of a finer neighbour on their rim
      const nv=Math.max(...last.flatMap(q=>q.q))+1,F4=f,mid=new Map,keep=[],ek=(a,b)=>a<b?a+'_'+b:b+'_'+a;last.forEach((q,i)=>{for(let k=0;k<4;k++){const e=ek(q.q[k],q.q[(k+1)%4]),m=F4[4*i+k].q[1],o=mid.get(e)||mid.set(e,{m,fine:false}).get(e);if(!lit.has(q.tag))o.fine=true}});
      last.forEach((q,i)=>{if(!lit.has(q.tag)){keep.push(...F4.slice(4*i,4*i+4));return}const P=[];for(let k=0;k<4;k++){P.push(q.q[k]);const o=mid.get(ek(q.q[k],q.q[(k+1)%4]));if(o.fine)P.push(o.m)}if(P.length===4){keep.push(q);return}const c=F4[4*i].q[2];for(let k=0;k<P.length;k++)keep.push({...q,q:[c,P[k],P[(k+1)%P.length],P[(k+1)%P.length]]})});f=keep}}
  const wo=w.map(a=>{let s=0;for(const x of a)s+=x;const o={};names.forEach((n,i)=>{if(a[i]>.003)o[n]=a[i]/s});return o});
  const nr=p.map(()=>[0,0,0]);for(const {q} of f){const n=cross(sub(p[q[2]],p[q[0]]),sub(p[q[3]],p[q[1]]));for(const i of q)nr[i]=add(nr[i],n)}
  return {pos:p,w:wo,nor:nr.map(norm),faces:f,fingers,M,k:k0,joints:n=>J(n,1),cageCount:Q.length};
}
module.exports={build,TYPES};
