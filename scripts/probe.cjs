'use strict';
// node probe.cjs slug az,el,x,y,z,span fx,fy [fx,fy ...] : which part is seen at a place of a zoom.cjs picture? fx, fy = place inside that picture, 0..1 from its upper left corner.
// Lists the first faces along the line of sight (before thinning): part, front or BACK of the face, point, material. A BACK in front of everything = one looks through the surface into the inside.
const {character}=require('./lib.cjs'),{sub,cross,dot,add,mul,norm}=require('./fkit.cjs');
const [slug,v,...P]=process.argv.slice(2),[az,el,x,y,z,span]=v.split(',').map(Number),F=character(slug),a=az*Math.PI/180,e=el*Math.PI/180;
const back=[Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)],right=norm(cross([0,1,0],back)),up=cross(back,right),D=mul(back,-1);
const T=F.parts.flatMap(p=>p.faces.map(f=>[p.name,f,f.c.map(c=>c.p)]));
for(const q of P){const [fx,fy]=q.split(',').map(Number),o=add(add([x,y,z],add(mul(right,(fx-.5)*span),mul(up,(.5-fy)*span))),mul(back,2000)),H=[];
  for(const [n,f,[A,B,C]] of T){const b=sub(B,A),c=sub(C,A),h=cross(D,c),k=dot(b,h);if(Math.abs(k)<1e-9)continue;const s=sub(o,A),u=dot(s,h)/k;if(u<0||u>1)continue;const w=cross(s,b),r=dot(D,w)/k;if(r<0||u+r>1)continue;const t=dot(c,w)/k;H.push([t,n,dot(cross(b,c),D)<0?'front':'BACK',add(o,mul(D,t)).map(v=>+v.toFixed(1)).join(' '),typeof f.m==='string'?f.m:'picture'])}
  H.sort((a,b)=>a[0]-b[0]);console.log(q);for(const h of H.slice(0,7))console.log('  ',h[2],h[1],'|',h[3],'|',h[4])}
