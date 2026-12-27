'use strict';
// node onesheet.cjs slug [--out f.png] [--vrm file] [--no-cv] : EVERYTHING one has to look at after a build, in ONE picture of 2576 x 2576 (work/<slug>-one.png). Open this and nothing else.
// Rule: at most TWO openings per build: this sheet, then, if something needs a closer look, ONE zoom.cjs sheet with all the places together. Every picture opened stays in the context and is paid for again on every later turn.
// Rows 1-2: drawing | model, figure and head, front, side, back. Row 3: head at 45, -45, -90, 135, -135, from above. Row 4: clay 0, 90, 150, from above; colour behind from above, from below.
// Bottom left: face of cvcheck, drawing | model | lines (green = both, red = drawn only, blue = model only). Bottom right: eye at 90 beside the drawing, at 60; smile, shut eyes, smile at 45.
// node onesheet.cjs --join out.png a.png b.png … : any pictures packed into one of at most 2576 x 2576 (motion, seat, optimizer), name on each.
// Runs cvcheck first when its pictures are older than the model, and prints its FAIL and LOOK lines: the numbers are read as text, never from its own sheets.
const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process'),{work,facts,vrmOf,cvPython}=require('./lib.cjs'),{fits}=require('./cvshots.cjs');
if(process.argv[2]==="--join"){const [o,...f]=process.argv.slice(3),py=cvPython();if(!o||!f.length||!py){console.error(py?"usage: node onesheet.cjs --join out.png a.png b.png …":"needs setup.cjs --cv");process.exit(2)}
const code=`
import sys,os,cv2,numpy as np
out,fs=sys.argv[1],sys.argv[2:];M=2576;I=[cv2.imdecode(np.fromfile(f,np.uint8),1) for f in fs]
best=None
for c in range(1,len(I)+1):                       # columns: the layout that leaves the pictures largest
    w=M//c;col=[[0,[]] for _ in range(c)]
    for k,m in sorted(enumerate(I),key=lambda q:-q[1].shape[0]/q[1].shape[1]):
        t=min(col,key=lambda q:q[0]);t[0]+=w*m.shape[0]/m.shape[1];t[1].append(k)
    s=min(1,M/max(q[0] for q in col));v=w*s
    if best is None or v*v*sum(m.shape[0]/m.shape[1] for m in I)>best[0]: best=(v*v*sum(m.shape[0]/m.shape[1] for m in I),int(v),col)
_,w,col=best;C=np.full((M,w*len(col),3),255,np.uint8);hm=0
for x,(_,ks) in enumerate(col):
    y=0
    for k in ks:
        m=I[k];h=min(M-y,int(w*m.shape[0]/m.shape[1]));C[y:y+h,x*w:x*w+w]=cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA);t=os.path.basename(fs[k])[:-4];cv2.rectangle(C,(x*w+4,y+4),(x*w+12+int(9.5*len(t)),y+24),(255,255,255),-1);cv2.putText(C,t,(x*w+8,y+20),0,.52,(60,30,30),1,cv2.LINE_AA);y+=h
    hm=max(hm,y)
cv2.imencode(".png",C[:hm])[1].tofile(out)
`,r=spawnSync(py,["-c",code,o,...f],{encoding:"utf8"});if(r.status){console.error(r.stderr.slice(-1500));process.exit(1)}console.log("joined "+f.length+" pictures: "+path.resolve(o));process.exit(0)}
const a=process.argv.slice(2),opt=n=>{const i=a.indexOf(n);return i<0?null:a.splice(i,2)[1]},flag=n=>{const i=a.indexOf(n);return i>=0&&!!a.splice(i,1)},out=opt('--out'),vrm=opt('--vrm'),noCv=flag('--no-cv'),slug=a[0];
if(!slug){console.error('usage: node onesheet.cjs slug [--out f.png] [--vrm file] [--no-cv]');process.exit(2)}
const py=cvPython();if(!py){console.log('onesheet: needs Python with OpenCV, once per machine: node "'+path.join(__dirname,'setup.cjs')+'" --cv');process.exit(3)}
const lg=console.log;console.log=()=>{};const F=facts(slug),fit=fits(slug,F);console.log=lg;
const H=F.H,HH=H.top-H.chin,O=path.resolve(out||path.join(work,slug+'-one.png')),model=vrm||vrmOf(slug),run=(s,...q)=>spawnSync(process.execPath,[path.join(__dirname,s),...q],{encoding:'utf8',maxBuffer:1<<26});
// cvcheck: its face picture and its lines of text
const own=!!vrm,cv=own?O.slice(0,-4)+'-cv.png':path.join(work,slug+'-cv.png'),face=cv.slice(0,-4)+'-face.png',txt=cv.slice(0,-4)+'.txt',age=f=>fs.existsSync(f)?fs.statSync(f).mtimeMs:0;
if(!noCv&&age(face)<age(model)){const r=run('cvcheck.cjs',slug,'--out',cv,...(vrm?['--vrm',vrm]:[]));if(!age(face))console.log((r.stdout+r.stderr).trim().slice(-800))}
if(!noCv&&age(txt))console.log(fs.readFileSync(txt,'utf8').split('\n').filter(l=>/^(FAIL|LOOK)/.test(l.trim())).map(l=>l.slice(0,260)).join('\n')||'cvcheck: no FAIL, no LOOK');
// what is drawn highest and widest: tall ears, hats, horns, wide hair
let top=H.top,half=.7*HH;for(const f of Object.values(fit)){let r0=null;for(let y=0;y<f.H;y++){let n=0,x0=1e9,x1=-1;for(let x=0;x<f.W;x++)if(!f.bg[y*f.W+x]){n++;x0=Math.min(x0,x);x1=Math.max(x1,x)}if(n<3)continue;const Y=(f.foot-y)*f.k;r0??=Y;if(Y>H.chin+.1*HH)half=Math.max(half,Math.abs(x0-f.cx)*f.k,Math.abs(x1-f.cx)*f.k)}top=Math.max(top,Math.min(r0,H.top+1.3*HH))}half=Math.min(half,1.5*HH);
const n=v=>+v.toFixed(1),lo=H.chin-.25*HH,hs=n(Math.max(top+.05*HH-lo,2.1*half)),hy=n((top+.05*HH+lo)/2),full=n(Math.max(top,H.top)*1.06),by=n(full/2-.02*full),cxo=H.cxo||0,cz=n(H.cz||0);
const {x:ex,y:ey,z:ez}=F.eyeSpot,es=n(H.w*1.15),fs1=n(H.w*2.1),fy=n(ey-H.w*.12),h=(az,el,k='')=>`${az},${el},${n(cxo)},${hy},${cz},${hs}${k}`,f1=(az,x)=>`${az},0,${n(cxo)},${fy},${cz},${fs1}@${x}`;
const V=[...['front','side','back'].map(p=>`${p}:0,${by},${full}`),...['front','side','back'].map(p=>`${p}:0,${hy},${hs}`),h(45,0),h(-45,0),h(-90,0),h(135,0),h(-135,0),h(30,40),h(0,0,',clay'),h(90,0,',clay'),h(150,0,',clay'),h(35,45,',clay'),h(180,35),h(0,-25),
 `side:${ez},${ey},${es}`,`60,0,${ex},${ey},${ez},${es}`,f1(0,'happy'),f1(0,'blink'),f1(45,'happy')];
const tmp=O.slice(0,-4)+'.tmp.png',r=run('zoom.cjs','--out',tmp,'--cols','6',...(vrm?['--vrm',vrm]:[]),slug,...V);if(r.status||!fs.existsSync(tmp)){console.error((r.stderr||r.stdout).slice(-1500));process.exit(1)}
const code=`
import sys,cv2,numpy as np
z,face,out=sys.argv[1:4]
rd=lambda f:cv2.imdecode(np.fromfile(f,np.uint8),1)
Z=rd(z);q=Z.shape[1]//6;c=[Z[i//6*q:i//6*q+q,i%6*q:i%6*q+q] for i in range(30)]
L=['drawing','model']*3+['head: drawing','model']*3+['45','-45','-90','135','-135','above 40']+['clay 0','clay 90','clay 150','clay above 45','behind, above 35','below 25']+['eye 90: drawing','model','eye 60','smile','blink','smile 45']
def cell(i,w,h):
    k=cv2.resize(c[i],(w,h),interpolation=cv2.INTER_AREA);t=L[i];cv2.rectangle(k,(4,4),(12+int(9.5*len(t)),24),(255,255,255),-1);cv2.putText(k,t,(8,20),0,.52,(60,30,30),1,cv2.LINE_AA);return k
W=2576;xs=[round(W*i/6) for i in range(7)];rows=[np.hstack([cell(r*6+i,xs[i+1]-xs[i],429) for i in range(6)]) for r in range(4)]
B=W-4*429;h=B//2;R=np.vstack([np.hstack([cell(24+3*r+i,xs[4+i]-xs[3+i],h) for i in range(3)]) for r in range(2)])
try: fc=cv2.resize(rd(face),(W//2,2*h),interpolation=cv2.INTER_AREA)
except Exception: fc=np.full((2*h,W//2,3),235,np.uint8);cv2.putText(fc,'cvcheck not run',(40,80),0,1,(0,0,200),2)
S=np.vstack(rows+[np.hstack([fc,R])]);cv2.imencode('.png',S)[1].tofile(out)
`;
const p=spawnSync(py,['-c',code,tmp,face,O],{encoding:'utf8'});fs.rmSync(tmp,{force:true});if(p.status){console.error(p.stderr.slice(-1500));process.exit(1)}
console.log(`${slug}: one sheet ${O}. Open it once; for details ONE zoom sheet with all places together, then stop.`);
