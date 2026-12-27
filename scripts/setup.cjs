'use strict';
// node setup.cjs [--cv] : installs the pinned npm packages once into the user's cache folder (never into the project). --cv: only Python with OpenCV for cvcheck.cjs, in its own environment there (needs uv, or Python 3.11+)
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process'),{CACHE,CV,cvPython}=require('./lib.cjs');
if(process.argv.includes('--cv')){const home=require('node:os').homedir(),win=process.platform==='win32',run=(c,a)=>spawnSync(c,a,{stdio:'inherit'}).status===0,pk=['opencv-python-headless==5.1.0.95','numpy==2.4.6','pillow==13.0.0'],py=path.join(CV,win?'Scripts/python.exe':'bin/python');
  const uv=['uv',path.join(home,'.local/bin',win?'uv.exe':'uv')].find(c=>spawnSync(c,['--version']).status===0);let ok=false;
  if(uv)ok=run(uv,['venv','--clear','--python','3.11',CV])&&run(uv,['pip','install','--python',py,...pk]);else for(const c of ['python3','python','py'])if(!ok&&spawnSync(c,['--version']).status===0)ok=run(c,['-m','venv',CV])&&run(py,['-m','pip','install',...pk]);
  console.log(ok&&cvPython()?'ready: '+CV:'Python with OpenCV could not be installed. Install uv (https://docs.astral.sh/uv/) and run this again; everything except cvcheck.cjs works without it.');process.exit(ok?0:1)}
fs.mkdirSync(CACHE,{recursive:true});for(const f of ['package.json','package-lock.json']){const s=path.join(__dirname,f);if(fs.existsSync(s))fs.copyFileSync(s,path.join(CACHE,f))}
const lock=fs.existsSync(path.join(CACHE,'package-lock.json'));
const r=spawnSync('npm',[lock?'ci':'install','--ignore-scripts','--no-audit','--no-fund'],{cwd:CACHE,stdio:'inherit',shell:process.platform==='win32'});if(r.status){console.error('npm failed');process.exit(1)}
// esbuild without install scripts: its platform package is an optional dependency and is already there
for(const n of ['three','esbuild','@pixiv/three-vrm','gltf-validator','pngjs','playwright-core','@webxr-jp/avatar-optimizer/package.json'])try{require.resolve(n,{paths:[CACHE]})}catch(e){if(!/ERR_PACKAGE_PATH/.test(e.code)){console.error('missing after install:',n);process.exitCode=1}}
console.log('ready:',CACHE);
