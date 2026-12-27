'use strict';
// Shared by all tools: where the characters are, where npm packages are, how to start the browser.
// Project folder = --root DIR, VRM_ROOT, or the nearest folder upwards from the current one that contains characters/, else the current folder.
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const args=process.argv,ri=args.indexOf('--root');let root=ri>0?path.resolve(args.splice(ri,2)[1]):process.env.VRM_ROOT&&path.resolve(process.env.VRM_ROOT);
if(!root){let d=process.cwd();for(;;){if(fs.existsSync(path.join(d,'characters'))){root=d;break}const u=path.dirname(d);if(u===d)break;d=u}root??=process.cwd()}
const work=path.join(root,'work');fs.mkdirSync(work,{recursive:true});
const CACHE=process.env.VRM_DEPS||path.join(process.env.LOCALAPPDATA||path.join(require('node:os').homedir(),'.cache'),'image-to-vrm','v1');
// Python with OpenCV for cvcheck.cjs, in its own environment beside the npm packages (setup.cjs --cv); VRM_CV_PYTHON overrides. null = not installed
const CV=path.join(CACHE,'..','cv'),cvPython=()=>[process.env.VRM_CV_PYTHON,path.join(CV,'Scripts','python.exe'),path.join(CV,'bin','python')].find(p=>p&&fs.existsSync(p))||null;
function dependency(name){try{return require.resolve(name,{paths:[CACHE]})}catch{console.error(`Package "${name}" is missing. Run once: node "${path.join(__dirname,'setup.cjs')}"`);process.exit(2)}}
// Characters write require('vrm-kit'); the old library path ../../tools/fkit.cjs works too.
const resolve=Module._resolveFilename;Module._resolveFilename=function(q,...a){return q==='vrm-kit'||/(^|\/)tools\/fkit\.cjs$/.test(q)?path.join(__dirname,'fkit.cjs'):resolve.call(this,q,...a)};
const charDir=slug=>path.join(root,'characters',slug);
const vrmOf=s=>/\.vrm$/i.test(s)?path.resolve(s):path.join(charDir(s),s+'-full.vrm');
const character=slug=>require(path.join(charDir(slug),'full.cjs'));
const exe=()=>{const L=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser'],p=L.find(p=>p&&fs.existsSync(p));if(!p)throw Error('Chrome or Edge not found; set CHROME_PATH');return p};
// Turns for browsers, over the whole machine: several characters can be built at once without starving each other. At most VRM_BROWSERS (default: a third of the processor threads, 3-8) are open, the next one waits for its turn.
// A turn = folder <cache>/turns/<n> with the process number inside; that of a dead process is free again. A process that has one gets its other browsers, and those of the tools it starts, without waiting.
const TURNS=path.join(CACHE,'..','turns'),most=()=>+process.env.VRM_BROWSERS||Math.max(3,Math.min(8,Math.floor(require('node:os').cpus().length/3)));let held=null,open=0;
const turn=async()=>{if(process.env.VRM_TURN){return}fs.mkdirSync(TURNS,{recursive:true});const t0=Date.now();for(let said=false;;){
  for(let i=0;i<most();i++){const d=path.join(TURNS,String(i));try{fs.mkdirSync(d);fs.writeFileSync(path.join(d,'pid'),String(process.pid));held=d;process.env.VRM_TURN='1';process.once('exit',giveBack);return}catch(e){if(e.code!=='EEXIST'&&e.code!=='EPERM')throw e;
    let pid=0,age=0;try{age=Date.now()-fs.statSync(d).mtimeMs;pid=+fs.readFileSync(path.join(d,'pid'),'utf8')}catch{}let alive=!!pid;if(pid)try{process.kill(pid,0)}catch(e){alive=e.code==='EPERM'}if(age>18e5||!alive&&age>3000)try{const gone=d+'.'+process.pid+'.'+Date.now();fs.renameSync(d,gone);fs.rmSync(gone,{recursive:true,force:true})}catch{}}}
  if(Date.now()-t0>9e5)return console.error('waited 15 minutes for a browser, going on without a turn');if(!said&&Date.now()-t0>2e4){said=true;console.error('waiting for a free browser (other builds are running)')}await new Promise(r=>setTimeout(r,250+Math.random()*250))}};
const giveBack=()=>{if(!held)return;const d=held;held=null;delete process.env.VRM_TURN;try{fs.rmSync(d,{recursive:true,force:true})}catch{}};
// SWIFT=1: software rendering, for machines without a usable GPU
let asking=null;const launch=async()=>{open++;await(asking??=turn());/* a normal close took 25-45 s on Windows: the browser we started ourselves is ended at once, and what is left of its process does not hold the script */const pw=require(dependency('playwright-core')).chromium,s=await pw.launchServer({executablePath:exe(),headless:true,args:process.env.SWIFT||process.platform!=='win32'?['--enable-unsafe-swiftshader','--use-angle=swiftshader']:['--ignore-gpu-blocklist','--use-angle=d3d11']}),b=await pw.connect(s.wsEndpoint(),{maxPayload:1<<30});let shut=false;b.close=async()=>{await Promise.race([s.kill().catch(()=>{}),new Promise(r=>setTimeout(r,2000))]);if(!shut){shut=true;if(!--open){asking=null;giveBack()}}const c=s.process();for(const h of [c,c?.stdin,c?.stdout,c?.stderr,...(c?.stdio||[])])h?.unref?.()};return b};
// noShell(gltf)(false): hides the line mesh of the face (F.lineShell), which would cover the face in grey pictures; (true) shows it again
const SHELL=";window.noShell=g=>{const L=[];g.scene.traverse(o=>{const S=o.geometry?.userData?.lineShell;if(!S)return;const I=o.geometry.index,q=I.array.slice();for(const t of S)q[3*t+1]=q[3*t+2]=q[3*t];L.push([o.geometry,I,new T.BufferAttribute(q,1)])});return on=>L.forEach(([g,a,b])=>g.setIndex(on?a:b))};";
// asDrawn(vrm,rest.drawn(F)): legs, feet and fingers as in the drawing, for pictures beside it. After the cloth has settled; skirts and coats stay as they are. asDrawn(vrm) alone: back to normal
const DRAWN=";window.asDrawn=(v,d,only)=>{if(v._ncm){v.nodeConstraintManager=v._ncm;v._ncm=null}if(!d)return;v._ncm=v.nodeConstraintManager;v.nodeConstraintManager=undefined;const h=v.humanoid;for(const [n,q] of Object.entries(d.q))if(!only||only.test(n))h.getNormalizedBoneNode(n)?.quaternion.fromArray(q);h.getNormalizedBoneNode('hips').position.y-=d.drop;h.update();v.scene.updateMatrixWorld(true)};";
// Bundle browser code: `source` may use T (three), GLTFLoader, VRMLoaderPlugin
const bundle=(source,extra='',more={})=>require(dependency('esbuild')).buildSync({stdin:{contents:"import * as T from 'three';import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';import {VRMLoaderPlugin} from '@pixiv/three-vrm';"+extra+SHELL+DRAWN+source,resolveDir:CACHE},bundle:true,write:false,format:'iife',logLevel:'error',...more}).outputFiles[0].text;
module.exports={root,work,CACHE,CV,cvPython,dependency,charDir,vrmOf,character,launch,bundle};
