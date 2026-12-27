'use strict';
// node turn.cjs [--out file] slug... : volume check of <slug>-full.vrm. Per slug two rows, 8 angles each (0..315 deg):
// textured, and clay (no drawing, plain shading) so flat parts cannot hide. Prints depth/width per body band.
const fs=require('node:fs'),path=require('node:path');const {root,work,charDir,vrmOf,character,launch,bundle}=require('./lib.cjs');
async function turn(b64s){
  const n=300,H=480,cv=document.createElement('canvas');cv.width=n*8;cv.height=H*2*b64s.length;const x=cv.getContext('2d'),r=window.R??=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(n,H);const info=[];
  for(let k=0;k<b64s.length;k++){const L=new GLTFLoader();L.register(p=>new VRMLoaderPlugin(p));const g=await L.parseAsync(Uint8Array.from(atob(b64s[k]),c=>c.charCodeAt(0)).buffer,''),v=g.userData.vrm,S=new T.Scene();S.background=new T.Color(0xe4e6e8);S.add(g.scene);g.scene.traverse(o=>o.frustumCulled=false);
    const h=v.humanoid;h.getNormalizedBoneNode('leftUpperArm').rotation.z=-1.05;h.getNormalizedBoneNode('rightUpperArm').rotation.z=1.05;v.update(0);v.springBoneManager?.reset();for(let i=0;i<30;i++)v.update(1/40);S.updateMatrixWorld(true);
    const P=[],q=new T.Vector3();g.scene.traverse(o=>{if(!o.isSkinnedMesh)return;const a=o.geometry.attributes.position,used=new Set(o.geometry.index.array);for(const i of used){o.getVertexPosition(i,q).applyMatrix4(o.matrixWorld);P.push([q.x,q.y,q.z])}});
    const y0=Math.min(...P.map(p=>p[1])),y1=P.reduce((a,p)=>Math.max(a,p[1]),-9),c=new T.Vector3(0,(y0+y1)/2,0),span=(y1-y0)*1.06,sun=new T.DirectionalLight(0xffffff,2.7);S.add(sun,new T.AmbientLight(0xffffff,.25));
    const bone=m=>h.getRawBoneNode(m).getWorldPosition(new T.Vector3()).y,hd=bone('head'),nk=bone('neck'),hp=bone('hips'),ch=bone('chest'),kn=bone('leftLowerLeg'),sh=Math.abs(h.getRawBoneNode('leftUpperArm').getWorldPosition(new T.Vector3()).x);
    const band=(nm,a,b,lim)=>{const s=P.filter(p=>p[1]>=a&&p[1]<=b&&Math.abs(p[0])<lim);if(s.length<8)return nm+' -';const e=i=>{const t=s.map(p=>p[i]).sort((m,n)=>m-n);return t[Math.floor(t.length*.985)]-t[Math.floor(t.length*.015)]};return `${nm} ${(e(2)/e(0)).toFixed(2)}`};
    info.push([band('head',hd+(y1-hd)*.15,hd+(y1-hd)*.7,9),band('chest',ch,nk-(nk-ch)*.25,sh*.95),band('waist',hp,hp+(ch-hp)*.8,sh*1.2),band('lower',kn,hp-(hp-kn)*.2,9)].join('  '));
    const clay=new T.MeshStandardMaterial({color:0xb9b4ae,roughness:.85,side:T.DoubleSide}),orig=[];
    for(let pass=0;pass<2;pass++){if(pass)g.scene.traverse(o=>{if(o.isSkinnedMesh){orig.push(o);const m=[].concat(o.material);if(Array.isArray(o.material)){o.material=clay;const G=o.geometry;const vis=G.groups.filter(z=>!m[z.materialIndex]?.isOutline);G.clearGroups();vis.slice(0,1).forEach(z=>G.addGroup(z.start,z.count,0))}else o.material=clay;if(o.name==='Face')o.visible=false}});
      for(let i=0;i<8;i++){const a=i*Math.PI/4,cam=new T.OrthographicCamera(-span/2*n/H,span/2*n/H,span/2,-span/2,.01,20);cam.position.set(6*Math.sin(a),c.y,6*Math.cos(a));cam.lookAt(c);const s=a+.7;sun.position.set(4*Math.sin(s),c.y+4,4*Math.cos(s));sun.target.position.copy(c);S.add(sun.target);sun.target.updateMatrixWorld();r.render(S,cam);x.drawImage(r.domElement,i*n,(k*2+pass)*H)}}
    g.scene.traverse(o=>{o.geometry?.dispose()})}
  return [cv.toDataURL().split(',')[1],info];
}
(async()=>{let a=process.argv.slice(2),out=path.join(root,'work','turn.png');const i=a.indexOf('--out');if(i>=0){out=a[i+1];a.splice(i,2)}
  const code=bundle("window.turn="+turn);
  const b=await launch();
  try{const p=await b.newPage();await p.route(/^https?:/,r=>r.abort());p.on('pageerror',e=>console.error(e.message));await p.addScriptTag({content:code});const [png,info]=await p.evaluate(z=>window.turn(z),a.map(s=>fs.readFileSync(vrmOf(s)).toString('base64')));fs.writeFileSync(out,Buffer.from(png,'base64'));a.forEach((s,i)=>console.log(s.padEnd(10),'depth/width:',info[i]))}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
