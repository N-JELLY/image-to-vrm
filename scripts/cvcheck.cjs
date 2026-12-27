'use strict';
// node cvcheck.cjs slug [--out sheet.png] [--vrm file] : measures the finished model against the drawings with OpenCV (cvcheck.py). About a minute.
// Where the drawings contradict each other the character file says so: F.cvAccept=[['side',from deg,to deg,'reason'],['jaw',0,0,'beard: bare jaw checked without it, 0.6 mm'],…]; the reason is printed every time.
// Prints OK / LOOK / FAIL lines, writes the labelled sheet, and next to it <sheet>.txt with the row table "drawn / model": that table is the correction for the hull rows.
const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process'),{work,character,cvPython}=require('./lib.cjs'),{shots,fits}=require('./cvshots.cjs');
const a=process.argv.slice(2),opt=n=>{const i=a.indexOf(n);return i<0?null:a.splice(i,2)[1]},out0=opt('--out'),vrm=opt('--vrm'),slug=a[0];if(!slug){console.error('usage: node cvcheck.cjs slug [--out sheet.png] [--vrm file]');process.exit(2)}
const py=cvPython();if(!py){console.log('cvcheck: NOT RUN, Python with OpenCV is missing. Once per machine: node "'+path.join(__dirname,'setup.cjs')+'" --cv');process.exit(3)}
(async()=>{const lg=console.log;console.log=()=>{};const F=character(slug);console.log=lg;const H=F.H,HH=H.top-H.chin,W=2*H.w,out=path.resolve(out0||path.join(work,slug+'-cv.png')),dir=path.join(work,'cv-'+slug);fs.rmSync(dir,{recursive:true,force:true});
  // the head picture holds everything drawn above the chin: tall ears, hats, wide hair
  const fit=fits(slug,F);let top=H.top,half=.7*HH,foot=0;for(const [v,f] of Object.entries(fit)){let r0=null;for(let y=0;y<f.H;y++){let n=0,x0=1e9,x1=-1;for(let x=0;x<f.W;x++)if(!f.bg[y*f.W+x]){n++;x0=Math.min(x0,x);x1=Math.max(x1,x)}if(n<3)continue;const Y=(f.foot-y)*f.k;r0??=Y;if(Y>H.chin+.1*HH)half=Math.max(half,Math.abs(x0-f.cx)*f.k,Math.abs(x1-f.cx)*f.k)}top=Math.max(top,Math.min(r0,H.top+1.3*HH))}
  half=Math.min(half,1.5*HH);const lo=H.chin-.35*HH,span=Math.ceil(Math.max(top+.06*HH-lo,2.1*half)),cy=Math.round((top+.06*HH+lo)/2),full=Math.ceil(Math.max(top,H.top)*1.06),V=[];
  for(const p of ['front','side','back'])for(const [n,h,y,s] of [['head',0,cy,span],['body',0,Math.round(full/2-.02*full),full]])for(const mode of ['color','ids'])V.push({name:p+'-'+n+(mode==='ids'?'-ids':''),pair:p,h,y,span:s,mode});
  const fc=[0,Math.round(H.chin+.36*HH),0,Math.round(1.15*HH)],nc=[0,Math.round(H.chin-.33*HH),0,Math.round(1.08*HH)],AZ=[-75,-60,-45,-30,-15,0,15,30,45,60,75],EL=[0,20,35,50],NZ=[-45,-30,-15,0,15,30,45],BZ=[135,180,-135]/* behind: only the edge of the collar */;
  for(const e of EL)for(const z of AZ)V.push({name:`face_${z}_${e}-ids`,cam:[z,e,...fc],mode:'ids',only:'^Face'});
  for(const [z,e] of [[0,0],[30,20],[0,35],[30,50]])V.push({name:`face_${z}_${e}-normal`,cam:[z,e,...fc],mode:'normal',only:'^Face'});
  for(const z of [...NZ,...BZ])for(const mode of ['color','ids'])V.push({name:`neck_${z}`+(mode==='ids'?'-ids':''),cam:[z,0,...nc],mode,hide:'Hair'});
  for(const p of ['front','back'])for(const mode of ['color','ids'])V.push({name:'neck'+p+(mode==='ids'?'-ids':''),pair:p,h:0,y:nc[1],span:nc[3],mode});
  // the face itself, large: front and side, drawing beside model
  let zf=-1e9;for(const p of F.parts)if(p.name==='Head')for(const f of p.whole||p.faces)for(const c of f.c)zf=Math.max(zf,c.p[2]);const cc={y:Math.round(H.chin+.36*HH),span:Math.round(.84*HH),h:Math.round(zf-.34*HH)};
  for(const p of ['front','side'])for(const mode of ['color','ids'])V.push({name:p+'-close'+(mode==='ids'?'-ids':''),pair:p,h:p==='side'?cc.h:0,y:cc.y,span:cc.span,mode});
  if(F.sideMap)console.log('NOTE face from the side: heights of the side drawing matched to the front one by F.sideMap '+JSON.stringify(F.sideMap)+' (depths untouched)');
  const n=await shots(slug,V,dir,{vrm});fs.writeFileSync(path.join(dir,'meta.json'),JSON.stringify({slug,views:Object.keys(fit),mm:1000*F.cfg.height/H.top,W,chin:H.chin,top:H.top,HH,head:{y:cy,span},body:{y:Math.round(full/2-.02*full),span:full},face:{span:fc[3]},close:cc,neck:{y:nc[1],span:nc[3]},AZ,EL,NZ,BZ,accept:F.cvAccept||[]}));
  const r=spawnSync(py,['-I',path.join(__dirname,'cvcheck.py'),dir,out],{encoding:'utf8',env:{...process.env,PYTHONUTF8:'1'}});process.stdout.write(r.stdout||'');if(r.stderr)process.stderr.write(r.stderr.split('\n').slice(-12).join('\n'));process.exitCode=r.status??1})().catch(e=>{console.error(e);process.exitCode=2});
