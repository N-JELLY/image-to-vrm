'use strict';
// node restcheck.cjs slug|file.vrm ... : is the rest pose a neutral T-pose? (0.3 s per avatar, no browser)
// Whatever the drawing shows: arms, thighs, shins straight, toes forward, fingers level, on both sides; soles on the floor; shoes and trouser legs do not run into each other.
// Seen from the side the natural bend of the knee is allowed: thigh and shin up to 6 deg.
const fs=require('node:fs'),path=require('node:path');
const mul=(a,b)=>{const o=Array(16).fill(0);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o};
const loc=n=>{if(n.matrix)return n.matrix;const [x,y,z,w]=n.rotation||[0,0,0,1],s=n.scale||[1,1,1],t=n.translation||[0,0,0];return [(1-2*(y*y+z*z))*s[0],2*(x*y+z*w)*s[0],2*(x*z-y*w)*s[0],0,2*(x*y-z*w)*s[1],(1-2*(x*x+z*z))*s[1],2*(y*z+x*w)*s[1],0,2*(x*z+y*w)*s[2],2*(y*z-x*w)*s[2],(1-2*(x*x+y*y))*s[2],0,...t,1]};
function restcheck(buf,scale){
  const n0=buf.readUInt32LE(12),j=JSON.parse(buf.slice(20,20+n0)),bin=buf.slice(28+n0),hb=j.extensions.VRMC_vrm.humanoid.humanBones,par=[];j.nodes.forEach((o,i)=>(o.children||[]).forEach(c=>par[c]=i));
  const W=[],w=i=>W[i]??=par[i]===undefined?loc(j.nodes[i]):mul(w(par[i]),loc(j.nodes[i])),P=k=>hb[k]?w(hb[k].node).slice(12,15):null,bad=[],num={};
  const ang=(name,a,b,f,max)=>{for(const [S,s] of [['left',1],['right',-1]]){const A=P(S+a),B=P(S+b);if(!A||!B)continue;const d=B.map((v,i)=>v-A[i]),t=Math.atan2(...f([d[0]*s,d[1],d[2]]))*57.2958;num[name]=Math.max(num[name]||0,Math.abs(t));if(Math.abs(t)>max)bad.push(`${S} ${name} ${t.toFixed(1)} deg`)}};
  const side=d=>[d[0],-d[1]],fwd=d=>[d[2],-d[1]],down=d=>[-d[1],d[0]],front=d=>[d[2],d[0]];
  ang('thigh out','UpperLeg','LowerLeg',side,.5);ang('shin out','LowerLeg','Foot',side,.5);ang('toe-out','Foot','Toes',d=>[d[0],d[2]],.5);ang('thigh forward','UpperLeg','LowerLeg',fwd,6);ang('shin back','LowerLeg','Foot',fwd,6);
  ang('arm down','UpperArm','LowerArm',down,.5);ang('forearm down','LowerArm','Hand',down,.5);ang('arm forward','UpperArm','LowerArm',front,2);ang('forearm forward','LowerArm','Hand',front,2);for(const f of ['Index','Middle','Ring','Little'])ang(f+' down',f+'Proximal',f+'Intermediate',down,.5);
  const legs={left:1,right:2},of={};for(const S in legs)for(const b of ['UpperLeg','LowerLeg','Foot','Toes'])if(hb[S+b])of[hb[S+b].node]=legs[S];const root=k=>{for(;k!==undefined;k=par[k])if(of[k])return of[k];return 0};
  const acc=a=>{const A=j.accessors[a],v=j.bufferViews[A.bufferView],nC={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[A.type],T={5126:4,5123:2,5121:1}[A.componentType],o=(v.byteOffset||0)+(A.byteOffset||0),st=v.byteStride||nC*T,rd={5126:'readFloatLE',5123:'readUInt16LE',5121:'readUInt8'}[A.componentType],dv=A.normalized?{2:65535,1:255}[T]:1;return {n:A.count,g:(i,k)=>bin[rd](o+i*st+k*T)/dv}};
  const an=P('leftFoot')[1]*1.15,kn=P('leftLowerLeg')[1]*1.25,shoe=[1e9,-1e9],wide=[1e9,-1e9],seen=new Set;let floor=1e9;
  for(const nd of j.nodes)if(nd.mesh!==undefined&&nd.skin!==undefined)for(const {attributes:a} of j.meshes[nd.mesh].primitives){if(seen.has(a.POSITION))continue;seen.add(a.POSITION);const jt=j.skins[nd.skin].joints,p=acc(a.POSITION),J=acc(a.JOINTS_0),V=acc(a.WEIGHTS_0);for(let i=0;i<p.n;i++){const y=p.g(i,1);if(y>kn)continue;const s=[0,0,0];for(let k=0;k<4;k++){const x=V.g(i,k);if(x)s[root(jt[J.g(i,k)])]+=x}const g=y<an?shoe:wide,x=p.g(i,0);if(s[1]>.9)g[0]=Math.min(g[0],x);if(s[2]>.9)g[1]=Math.max(g[1],x);if(Math.max(s[1],s[2])>.9)floor=Math.min(floor,y)}}
  const mm=g=>g[0]>1e8||g[1]<-1e8?null:(g[0]-g[1])*1000,a=mm(shoe),b=mm(wide);num.shoes=a;num.trousers=b;num.floor=floor*1000;
  const need=Math.max(a!==null&&a<0?(4-a)/2:0,b!==null&&b<-26?Math.min(25,(-25-b)/2):0);if(a!==null&&a<0)bad.push(`shoes overlap by ${(-a).toFixed(0)} mm`);if(b!==null&&b<-26)bad.push(`trouser legs overlap by ${(-b).toFixed(0)} mm`);if(need>.5)bad.push(`set the legs apart: cfg.apart ${scale?(need/1000/scale).toFixed(1)+' (drawing px)':'= '+need.toFixed(1)+' mm in drawing px'}`);
  if(Math.abs(num.floor)>4)bad.push(`soles ${num.floor.toFixed(1)} mm off the floor`);
  return {bad,num}}
module.exports={restcheck};
if(require.main===module){require('./lib.cjs');let c=0;for(const q of process.argv.slice(2)){let f=q,scale=0;if(!/\.vrm$/.test(q)){const L=require('./lib.cjs'),F=L.character(q);f=L.vrmOf(q);scale=F.cfg.height/F.H.top}const {bad,num}=restcheck(fs.readFileSync(f),scale),t=k=>num[k]===undefined||num[k]===null?'-':num[k].toFixed(1);if(bad.length)c=1;
  console.log(bad.length?'FAIL':'ok  ',path.basename(f,'.vrm').padEnd(16),`legs ${t('thigh out')} ${t('shin out')} toe-out ${t('toe-out')} arms ${t('arm down')} ${t('forearm down')} fingers ${t('Index down')} deg | between shoes ${t('shoes')} trousers ${t('trousers')} floor ${t('floor')} mm`,bad.length?'\n     '+[...new Set(bad)].join('; '):'')}process.exitCode=c}
