const {full}=require('vrm-kit'),fs=require('node:fs'),path=require('node:path');
const D=require('./dims.cjs'),has=n=>fs.existsSync(path.join(__dirname,n+'.cjs')),stub=require('./stub.cjs');
const F=full({slug:'kasumi',name:'カスミ',height:1.58,line:2,cx:D.cx,foot:D.foot,sideFit:{dz:D.dz}}); // height: metres from the soles to the crown of the skull
F.joints(D.joints);F.D=D;
F.cfg.lines={hair:D.col.hairLine,skin:'#5b3a3a',a:D.col.ink,b:'#7a5520'};F.cfg.shades={hair:[.82,.8,.88],skin:[.97,.88,.86],a:[.8,.79,.87],b:[.9,.78,.62]};F.cfg.aoTint=[.86,.82,.9];
F.cfg.lean={limit:+(process.env.LIM||14700),w:[]};F.cfg.keep=[];
const part=n=>has(n)?require('./'+n+'.cjs'):stub[n]; // every maker owns one file; missing ones are replaced by a stand-in
const face=part('face'),upper=part('upper'),lower=part('lower'),rig=part('hairrig'),hair=require('./hair.cjs');
face.head(F);                       // F.head, eyes, mouth, brows, ears
{const a=upper.body||{},b=lower.body||{},hs=[a.hide,b.hide].filter(Boolean);
F.body({type:'woman',roll:88,mat:F.face.skin,...a,...b,fit:{...(a.fit||{}),...(b.fit||{})},lite:[...(a.lite||[]),...(b.lite||[])],...(hs.length?{hide:(p,t)=>hs.some(h=>h(p,t))}:{})});}
face.neck?.(F);                     // work on the join of neck and head
rig.setup(F);                       // hair chains, colliders, F.hairW; before all hair
if(!process.env.NOHAIR)hair.build(F);
upper.build(F);lower.build(F);
rig.after?.(F);
face.finish?.(F);                   // very last: faceFinish, lineShell
require('./tune.cjs')(F);
module.exports=F.done();
