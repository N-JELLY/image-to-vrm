'use strict';
// node compare.cjs slug : drawing and model at the same scale, side by side -> work/cmp-<slug>-head.png and -body.png (needs full-review.png from full.cjs)
const fs=require('fs'),path=require('path'),{dependency,charDir,work}=require('./lib.cjs'),{PNG}=require(dependency('pngjs')),s=process.argv[2],p=PNG.sync.read(fs.readFileSync(path.join(charDir(s),'full-review.png')));
const crop=(x,y,w,h,k,o,dx)=>{for(let j=0;j<h*k;j++)for(let i=0;i<w*k;i++){const a=((y+(j/k|0))*p.width+x+(i/k|0))*4;p.data.copy(o.data,(j*o.width+dx+i)*4,a,a+4)}};
let o=new PNG({width:2000,height:1000});crop(0,900,500,500,2,o,0);crop(500,900,500,500,2,o,1000);fs.writeFileSync(path.join(work,'cmp-'+s+'-head.png'),PNG.sync.write(o));
o=new PNG({width:1200,height:900});crop(0,0,1200,900,1,o,0);fs.writeFileSync(path.join(work,'cmp-'+s+'-body.png'),PNG.sync.write(o));
