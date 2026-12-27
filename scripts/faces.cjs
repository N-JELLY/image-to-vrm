'use strict';
// node faces.cjs slug [out.png] : every standard VRM expression in one labelled picture (emotions, vowels, blinks, looks). Emotions must fit the person and be told apart without the label.
const {spawnSync}=require('node:child_process'),path=require('node:path'),{character,work}=require('./lib.cjs');
const [slug,out]=process.argv.slice(2);if(!slug){console.error('usage: node faces.cjs slug [out.png]');process.exit(2)}
const F=character(slug),h=F.H,y=h.chin+h.H*.36,E=['neutral','happy','angry','sad','relaxed','surprised','aa','ih','ou','ee','oh','blink','blinkLeft','blinkRight','lookUp','lookDown','lookLeft','lookRight'];
const r=spawnSync(process.execPath,[path.join(__dirname,'zoom.cjs'),'--out',out||path.join(work,slug+'-faces.png'),'--cols','6','--labels',E.join(','),slug,...E.map(e=>`0,0,${h.cxo},${y.toFixed(1)},${h.cz+h.w},${(h.w*2.15).toFixed(1)}@${e==='neutral'?'':e}`)],{stdio:'inherit'});process.exitCode=r.status;
