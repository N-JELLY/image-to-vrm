'use strict';
// node weightcheck.cjs slug [arms|hands|torso|legs ...] [--vrm file] [--clay] [--worst k]  -> work/<slug>-weight-<group>.png
// The standard weight test: plays motions/weight-check.vrma (43 poses, one per second, pose n holds from n to n+.5 s) with springs and prints every pose from the front and from behind.
// The second in the label is the number of the pose: names and what to look for are printed below. Angles lie near the human limit, so a little squashing is normal; holes, skin or cloth coming through, spikes, black patches and differences between left and right are not.
const path=require('node:path'),{spawn}=require('node:child_process'),{pathToFileURL}=require('node:url');const {work,character}=require('./lib.cjs');
const G={arms:[1,2,3,4,5,6,7,8,9],hands:[10,11,12,13,14,15,16],torso:[17,18,19,20,21,22,23,24,25,26,27,28,39,40,41],legs:[29,30,31,32,33,34,35,36,37,38]};
(async()=>{const a=process.argv.slice(2),pass=[];for(let i=0;i<a.length;)if(a[i]==='--clay')pass.push(...a.splice(i,1));else if(a[i].startsWith('--'))pass.push(...a.splice(i,2));else i++;
  const [slug,...g]=a;if(!slug){console.error('usage: node weightcheck.cjs slug [arms|hands|torso|legs]');process.exit(2)}
  const {POSES}=await import(pathToFileURL(path.join(__dirname,'motions/make-weight-check.mjs')).href),F=character(slug),d=(p,q)=>Math.hypot(...p.map((v,i)=>v-q[i])),sh=F.j('shoulder'),el=F.j('elbow'),wr=F.j('wrist'),x=sh[0]+d(sh,el)+d(el,wr)+30,top=F.H.top,todo=(g.length?g:Object.keys(G));
  const views=k=>k==='hands'?[`20,25,${x},${sh[1]},${sh[2]},200`,`160,-25,${x},${sh[1]},${sh[2]},200`]:k==='legs'?[`40,5,0,${top*.36},0,${top*.9}`,`-140,5,0,${top*.36},0,${top*.9}`]:[`30,5,0,${top*.6},0,${top*.95}`,`-150,5,0,${top*.6},0,${top*.95}`];
  const run=k=>new Promise(ok=>{const out=path.join(work,`${slug}-weight-${k}.png`),c=spawn(process.execPath,[path.join(__dirname,'anim.cjs'),'--out',out,'--times',G[k].map(n=>n+.35).join(),'--cols','6','--size','430',...pass,slug,path.join(__dirname,'motions/weight-check.vrma'),...views(k)],{stdio:['ignore','pipe','inherit']});let s='';c.stdout.on('data',b=>s+=b);c.on('close',e=>{if(e)process.exitCode=1;console.log((e?'FAILED ':'')+s.trim());ok()})});
  while(todo.length)await Promise.all(todo.splice(0,2).map(run)); // two browsers at once at most
  for(const k of (g.length?g:Object.keys(G)))console.log(k+': '+G[k].map(n=>`${n} ${POSES[n][1]}（${POSES[n][2]}）`).join(' / '))})();
