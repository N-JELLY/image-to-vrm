// Hair = front part + back part, each in its own file; missing ones are replaced by a stand-in
const fs=require('node:fs'),path=require('node:path'),has=n=>fs.existsSync(path.join(__dirname,n+'.cjs')),stub=require('./stub.cjs');
module.exports={build(F){
 const back=has('hairback')?require('./hairback.cjs'):stub.hairback,front=has('hairfront')?require('./hairfront.cjs'):stub.hairfront;
 back.build(F);front.build(F);
 front.finish?.(F);back.finish?.(F);          // work on parts of both
 if(F.parts.some(p=>p.strand))F.strandLines({quiet:7,...(front.lines||{})});
 front.after?.(F);back.after?.(F);}};
