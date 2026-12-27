'use strict';
// node new.cjs slug --name "Name" --front a.png [--side b.png] [--back c.png] [--height 1.4] [--type child|girl|woman|boy|man|big]
// Makes characters/<slug>/ with the drawings (any format Chrome reads becomes PNG), meta.json and a starter full.cjs that builds at once. Never overwrites a file.
const fs=require('node:fs'),path=require('node:path'),{charDir,launch}=require('./lib.cjs');
(async()=>{const a=process.argv.slice(2),slug=a.shift(),o={};while(a.length){const k=a.shift().replace(/^--/,'');o[k]=a.shift()}
if(!slug||!/^[a-z0-9-]+$/.test(slug)||!o.front){console.error('usage: node new.cjs slug --name "Name" --front a.png [--side b.png] [--back c.png] [--height 1.4] [--type girl]');process.exit(2)}
const dir=charDir(slug);fs.mkdirSync(dir,{recursive:true});let browser=null;
for(const [k,n] of [['front','concept.png'],['side','side.png'],['back','back.png']])if(o[k]){const t=path.join(dir,n),b=fs.readFileSync(o[k]);if(fs.existsSync(t)){console.log('kept',t);continue}
  if(b.readUInt32BE(0)===0x89504e47&&b[24]===8&&(b[25]===2||b[25]===6)&&!b[28]){fs.writeFileSync(t,b);continue}
  browser??=await launch();const p=await browser.newPage(),u=await p.evaluate(async s=>{const i=new Image();i.src='data:image/*;base64,'+s;await i.decode();const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;c.getContext('2d').drawImage(i,0,0);return c.toDataURL('image/png').split(',')[1]},b.toString('base64'));fs.writeFileSync(t,Buffer.from(u,'base64'))}
if(browser)await browser.close();
const {concept}=require('./fkit.cjs'),{TYPES}=require('./body.cjs'),type=o.type||'girl',T=TYPES[type];if(!T)throw Error('type '+Object.keys(TYPES).join(' '));
const C=concept(slug),H=C.foot-C.top,k=H/(1000*T.heads/(T.heads-1)),r=v=>Math.round(v),J=Object.entries(T.joints).map(([n,v])=>`${n}:[${v.map(x=>r(x*k)).join(',')}]`).join(','),chin=r(1035*k),hh=H-chin;
const code=`const {full}=require('vrm-kit');
// Read references/engine.md. Numbers marked GUESS come from an average body: replace them with what grid.cjs shows.
const F=full({slug:'${slug}',name:${JSON.stringify(o.name||slug)},height:${o.height||1.5},cx:${C.cx},foot:${C.foot}}); // height: metres from the soles to the crown of the skull (no ears, hat, hair)
F.joints({${J}}); // GUESS
// ---- Head
F.head({top:${H},chin:${chin},w:${r(hh*.38)},d:1.2,cz:0,jaw:.4,skin:F.colorAt(0,${r(chin+hh*.18)}),cheek:0,brow:.07,
  plan:{exp:2.35,jaw:.8,cheek:.8,chin:.12,eye:.55,socket:.15,socketX:.47,socketW:.28,nose:.15,lips:.2}}); // GUESS top, chin, w. The profile is a plain default: replace it by line and under (profile.cjs) and add outline:[[y,half width],…] from the front grid
// ---- Hair, ears
// ---- Base body
F.body({type:'${type}',roll:60,mat:F.face.skin});
// ---- Clothes
// ---- Tail, props
module.exports=F.done();
`;
const w=(f,s)=>{const t=path.join(dir,f);if(fs.existsSync(t))console.log('kept',t);else fs.writeFileSync(t,s)};
w('full.cjs',code);w('meta.json',JSON.stringify({slug,name:o.name||slug},null,1)+'\n');
const box=[C.W,C.H].join(' x ');console.log(`ready: ${dir}\npicture ${box}, centre line x=${C.cx}, soles y=${C.foot}, figure ${H} px high`);
if(H<1000)console.log('WARNING: the figure is small. 1300-1500 px from soles to top gives sharp eyes and exact tracing.');
if(!o.side||!o.back)console.log('WARNING: side.png / back.png missing. See SKILL.md step 1.')})().catch(e=>{console.error(e.message);process.exit(1)});
