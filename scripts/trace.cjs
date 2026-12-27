'use strict';
// trace(slug,F,{from,to,chin,mouth,notch}) : the inked outline of the face in side.png, from the bridge of the nose (height from) down over nose, mouth and chin and back along the underside to z = to.
// Returns {P:[[z,y]…] top to back, low: index of the lowest point, tip:[z,y]} in author px. Used by profile.cjs (to build with) and facecheck.cjs (to check with): the same line, so that nobody can move the chin without being told.
// Front and side drawing rarely agree in the height of mouth and chin: chin = height of the chin in the FRONT drawing, mouth = height of the line of the mouth there, notch = height of the notch between the lips in the SIDE drawing.
// With all three the part below the notch goes to mouth…chin and the part between notch and tip of the nose to mouth…tip; the tip itself stays. Depths (z) are never touched.
const path=require('path'),{concept}=require('./fkit.cjs');
module.exports=(slug,F,{from:yTop,to:zEnd=null,chin=null,mouth=null,notch=null})=>{const S=F.sideFit;if(!S||!yTop)throw Error('needs side.png and the height of the bridge of the nose');const C=concept(slug,'side.png'),{W,H,D}=C;
const lum=(x,y)=>{const f=(i,j)=>{const k=4*(j*W+i);return .3*D[k]+.59*D[k+1]+.11*D[k+2]},i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;return (f(i,j)*(1-u)+f(i+1,j)*u)*(1-v)+(f(i,j+1)*(1-u)+f(i+1,j+1)*u)*v};
// darkest place on the way through the line, to a fraction of a pixel
const ink=(x,y,nx,ny,a,b)=>{let m=[1e9,0];for(let s=a;s<=b;s+=.25){const l=lum(x+nx*s,y+ny*s);if(l<m[0])m=[l,s]}const q=s=>lum(x+nx*s,y+ny*s),l=q(m[1]-.75),r=q(m[1]+.75),o=l+r-2*m[0];return [x+nx*(m[1]+(o>0?.375*(l-r)/o:0)),y+ny*(m[1]+(o>0?.375*(l-r)/o:0)),m[0]]};
let y=S.foot-yTop/S.k,x=0;while(C.bg[Math.round(y)*W+x])x++;let P=[ink(x,y,1,0,-1,6)],dir=[0,1];
for(let n=0;n<3000;n++){const p=P.at(-1),st=1,nx=dir[1],ny=-dir[0];/* inward normal: the face lies to the right of a way that runs down */let q=ink(p[0]+dir[0]*st,p[1]+dir[1]*st,nx,ny,-1.6,1.6);const L=Math.hypot(q[0]-p[0],q[1]-p[1])||1;let d=[(q[0]-p[0])/L,(q[1]-p[1])/L];dir=[dir[0]*.55+d[0]*.45,dir[1]*.55+d[1]*.45];const l=Math.hypot(...dir);dir=dir.map(v=>v/l);P.push(q);const z=(S.zero-q[0])*S.k;if(q[2]>165||(zEnd!==null&&dir[0]>.9&&z<zEnd)||dir[1]<-.75)break}
P=P.map(([x,y])=>[(S.zero-x)*S.k,(S.foot-y)*S.k]);for(let r=0;r<2;r++)P=P.map((p,i)=>i&&i<P.length-1?[0,1].map(k=>(P[i-1][k]+2*p[k]+P[i+1][k])/4):p);
const low=P.reduce((a,b,i)=>b[1]<P[a][1]?i:a,0),tip=P.reduce((a,b)=>b[0]>a[0]?b:a);
if(chin!==null){const lo=P[low][1];if(notch!==null&&mouth!==null)P=P.map(([z,y])=>[z,y>=tip[1]?y:y>=notch?mouth+(y-notch)*(tip[1]-mouth)/(tip[1]-notch):mouth-(notch-y)*(mouth-chin)/(notch-lo)]);else{const my=mouth??chin+(yTop-chin)*.3,k=(my-chin)/(my-lo);P=P.map(([z,y])=>[z,y<my?my-(my-y)*k:y])}}
return {P,low,tip}};
