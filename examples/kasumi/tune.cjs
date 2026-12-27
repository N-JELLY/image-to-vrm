// How closely the thinned parts keep to the dense shape, weighed against each other for the whole avatar (the makers' own values were set part by part)
const sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
module.exports=F=>{if(process.env.NOTUNE)return;
 if(!process.env.NOHAIR)require('./fringe.cjs').skin(F);
 // the outline of the fringe in profile is one curve: a little fuller over the brow
 {const FZ=+(process.env.FZ||8),w=p=>FZ*sm(1446,1392,p[1])*(p[0]<0?sm(-92,-40,p[0]):sm(34,12,p[0])),done=new Set();for(const p of F.parts)if(/^Fr[A-Z]$/.test(p.name)&&!/^Fr[EL]$/.test(p.name))for(const f of p.faces)for(const c of f.c)if(!done.has(c.p)){done.add(c.p);const z=F.skinZ?F.skinZ(c.p[0],Math.min(c.p[1],1400)):null,k=z==null||!isFinite(z)?1:sm(4,14,c.p[2]-z);c.p[2]+=w(c.p)*k}}
 // the rim strands of the long hair (BkR) stood 7-11 px off it and showed a white slit from behind: rim in, edge lock (BkE) out until they touch
 {const D=[[840,0],[880,4],[920,8],[960,11],[1160,11],[1200,8],[1240,5],[1310,0]],tb=y=>{if(y<=840||y>=1310)return 0;for(let i=1;i<D.length;i++)if(y<=D[i][0]){const[a,p]=D[i-1],[b,q]=D[i];return p+(q-p)*(y-a)/(b-a)}return 0},done=new Set();
  for(const p of F.parts){const r=/^BkR[LR]/.test(p.name),e=/^BkE[LR]/.test(p.name),q=/^BkS/.test(p.name);if(q)for(const f of p.faces)for(const c of f.c)if(!done.has(c.p)){done.add(c.p);c.p[0]-=Math.sign(c.p[0])*11*sm(1075,985,c.p[1])}if(r||e)for(const f of p.faces)for(const c of f.c)if(!done.has(c.p)){done.add(c.p);c.p[0]+=Math.sign(c.p[0])*tb(c.p[1])*(r?-.7:.55*sm(78,96,Math.abs(c.p[0])));if(r)c.p[2]-=.6*tb(c.p[1])}}}
const L=[[/^MouthLine/,5],[/^Mouth$/,p=>p[2]>70?5:2.5],[/^Body$/,p=>p[1]>1150?2.05:1.3],
 [/^Bodice$/,p=>Math.abs(p[0])<40&&p[1]>1185?6:2.2],[/^Collar/,7],[/^(Closing|GoldButton)/,9],[/^CuffArm/,6],
 [/^SkirtStar$/,30],[/^Skirt$/,p=>p[2]>60&&p[1]>545&&p[1]<690&&Math.abs(p[0])<135?40/* under the print: exact, or the stars sink in */:p[1]<570?4.6:p[1]<870?4.8:1.25],[/^Tights$/,p=>p[1]>560?.12:2.4],[/^Shoe/,p=>p[2]<-10&&p[1]>62?9:2.2],[/^Sole/,1.8],[/^Strap/,2.6],[/^BowTail/,1.6],[/^Bow/,3.2],
 [/^Si[LR]3$/,p=>p[1]>1404?26:p[1]<1340?6:4.7],[/^(To[LR][34]|Si[LR][23])$/,p=>p[1]>1412?13:p[1]<1340?6:4.7], [/^BkCore$/,.85],[/^BkS/,2.5],[/^(Bk|Bm|Bl)[A-Z0-9]/,p=>p[1]<770?14:p[1]>1385?17:p[1]>1325?13:p[1]>1180?5:2.3],[/^HfCap$/,p=>p[1]<1340?4:p[1]>1402?1.6:.4]];
F.cfg.lean.w.unshift(...L);
 (F.cfg.keep??=[]).unshift([/^GoldButton/,p=>p.map(v=>Math.round(v*8)).join()]); // avatar-optimizer: every triangle of a button stays, else it turns into a polygon
 // roof tiles: whole outline shell on the crown (a shell with single faces taken out stands off as a white slit), none where they lie on the back hair (dark bars)
 for(const p of F.parts)if(/^(To[LR][34]|Si[LR]3)$/.test(p.name))for(const f of p.faces)f.nl=f.nl0||f.c.some(c=>c.p[1]<1414&&c.p[2]<8||c.p[1]<1345);
 for(const p of F.parts)if(/^Fr[EL]$/.test(p.name))for(const f of p.faces)if(!f.back&&f.c.every(c=>c.p[1]>1384))f.nl=false; // whole shell here too
 // at the parting point all roots meet: pieces of outline there look like scratches, the painted lines are enough
 for(const p of F.parts)if(/^(Fr[EL]|Si[LR][23]|To[LR]3)$/.test(p.name))for(const f of p.faces)if(f.c.every(c=>c.p[1]>1425&&Math.abs(c.p[0]-5)<42))f.nl=true;
 // front hem: seen from below in a high kick its outline shell opened as a dark patch
 for(const p of F.parts)if(p.name==='Skirt')for(const f of p.faces)if(f.c.every(c=>c.p[1]<548&&Math.abs(c.p[0])<62&&c.p[2]>90)&&f.c.some(c=>c.p[1]<512))f.nl=true;
 // hollow between thumb and palm: the outline of the folded skin showed there as a black scratch
 for(const p of F.parts)if(p.name==='Body')for(const f of p.faces){const c=[0,1,2].map(k=>(f.c[0].p[k]+f.c[1].p[k]+f.c[2].p[k])/3),x=Math.abs(c[0]);if(x>262&&x<289&&c[1]>780&&c[1]<803&&c[2]>-6){const [A,B,C]=f.c.map(c=>c.p),u=B.map((v,k)=>v-A[k]),w=C.map((v,k)=>v-A[k]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...n)||1;if(Math.sign(c[0])*n[0]/l<.25&&n[2]/l>.1)f.nl=true}}
 // the top of the ear lies under the temple lock and came through it as a speck of skin
 for(const p of F.parts)if(/^Ear[LR]$/.test(p.name))p.faces=p.faces.filter(f=>!f.c.every(c=>c.p[1]>1306))};
