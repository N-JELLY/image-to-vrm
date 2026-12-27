'use strict';
// node look.cjs slug [tag] : build, then every check picture at once -> work/<slug>-<tag>-*.png
const {spawn}=require('node:child_process'),path=require('node:path'),{root,work,character}=require('./lib.cjs');
const [slug,tag='now']=process.argv.slice(2);if(!slug){console.error('usage: node look.cjs slug [tag]');process.exit(2)}
const run=(tool,...a)=>new Promise(ok=>{const p=spawn(process.execPath,[path.join(__dirname,tool),'--root',root,...a],{cwd:root}),o=[];p.stdout.on('data',d=>o.push(d));p.stderr.on('data',d=>o.push(d));p.on('close',c=>ok({c,o:Buffer.concat(o).toString().trim()}))});
(async()=>{const b=await run('full.cjs','--no-review',slug);console.log(b.o);if(b.c)process.exit(1);
const {H}=character(slug),h=H.top-H.chin,eye=H.chin+h*.33,out=n=>path.join(work,`${slug}-${tag}${n}.png`),v=(az,el,y,s)=>[az,el,0,Math.round(y),0,Math.round(s)].join(','),m=H.chin+h*.45,s=h*1.5;
const holes=()=>run('zoom.cjs','--cols','6','--out',out('-holes'),slug,...[[0,0],[45,0],[90,0],[135,0],[180,0],[-45,0],[-90,0],[-135,0],[45,-25],[-45,-25],[0,40],[180,40]].map(([a,e])=>v(a,e,m,s)+',holes'),...[[0,0],[90,0],[180,0],[-90,0],[30,-20],[180,-20]].map(([a,e])=>v(a,e,H.top*.5,H.top*1.1)+',holes'));
const R=await Promise.all([run('vis.cjs',out(''),slug),run('sitcheck.cjs',out(''),slug),
 run('zoom.cjs','--out',out('-head'),'--pose','A',slug,v(0,0,m,s),v(45,0,m,s),v(90,0,m,s),v(-45,0,m,s),v(0,50,H.top,s),v(180,0,m,s),v(135,0,m,s),v(35,-10,eye,h*.9),v(-140,0,m,s)),
 // users look from diagonally above: always the whole head with the chin in the frame
 run('zoom.cjs','--cols','5','--out',out('-above'),slug,...[0,35,-35].flatMap(az=>[20,35,50,65,-20].map(el=>v(az,el,m,s*1.12)))),
 run('zoom.cjs','--out',out('-tpose'),'--pose','T',slug,v(0,0,H.top*.55,H.top*1.15),v(180,0,H.top*.55,H.top*1.15),v(35,10,H.top*.55,H.top*1.15)),run('facecheck.cjs',slug),run('restcheck.cjs',slug)]);
// two browsers at most from here on; pierce leaves by itself when the hair ends above the shoulders
const [A,P]=await Promise.all([(async()=>[await holes(),await run('hullcheck.cjs',slug,'--out',out('-hull')),await run('haircheck.cjs',slug,'--out',out('-hair'))])(),run('pierce.cjs',slug,'--rows','3','--out',out('-pierce'))]);R.push(...A.slice(0,2),P);const hair=A[2];
for(const r of R){console.log(r.o.split('\n').filter(l=>!/^(strand |hair hull:)/.test(l)/* the build has said it already */).slice(-3).join('\n'));if(r.c)process.exitCode=1}
console.log(hair.o.split('\n').filter(l=>/^(FAIL|LOOK|ok|skip)|^  (FAIL|LOOK|note)/.test(l)).join('\n'));if(hair.c)process.exitCode=1;
console.log('look at: '+['-body','-detail','-pose','-sit','-head','-above','-holes','-hull','-hair','-tpose',...(/^skip/m.test(P.o)?[]:['-pierce'])].map(n=>out(n)).join('\n         '))})();
