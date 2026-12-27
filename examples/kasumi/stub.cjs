// Stand-ins, so that every maker can build at once. Not part of the finished avatar.
const S=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)};
module.exports={
 face:{head(F){const h=F.D.head;F.head({top:h.skullTop,chin:h.chin,w:66,d:1.36,cz:h.cz,jaw:.4,skin:F.D.col.skin,cheek:0,brow:.07,eyeT:.37,noseT:.23,plan:{exp:2.35,jaw:.8,cheek:.8,chin:.12,eye:.55,socket:.15,socketX:.47,socketW:.28,nose:.15,lips:.2}})}},
 hairrig:{setup(F){F.hairW='head';F.rigW={back:'head',front:'head'}}}, // the real one gives functions p=>{bone:weight}: F.hairW decides by place, F.rigW.back / .front for the long back hair / the long side locks on the chest
 hairfront:{build(F){const c=F.D.col.hair,bone=p=>typeof F.hairW==='function'?F.hairW(p):{head:1},bf=p=>typeof F.rigW.front==='function'?F.rigW.front(p):{head:1};F.loft('HairStub',F.D.hair.filter(r=>r[0]>1330).map(([y,w,f,b])=>[y,-w,w,Math.min(f,84),-20]),{mat:c,bone,soft:true});
  F.both((s,n)=>F.limb('SideStub'+n,[[84,1330,8,9],[86,1260,2,12],[84,1200,10,13],[88,1130,34,13],[94,1080,30,10],[98,1035,22,1]].map(([x,y,z,r])=>[s*x,y,z,[r,r*.6]]),{mat:c,bone:bf,soft:true}))}},
 hairback:{build(F){const c=F.D.col.hair,bone=p=>typeof F.rigW.back==='function'?F.rigW.back(p):{head:1};F.loft('HairStubTop',F.D.hair.filter(r=>r[0]>1330).map(([y,w,f,b])=>[y,-w,w,10,b]),{mat:c,bone,soft:true});
  const R=F.D.hair.filter(r=>r[0]<=1360),n=24,ring=([y,w,f,b],k,d)=>Array.from({length:n+1},(_,i)=>{const a=(i/n-.5)*Math.PI;return [Math.sin(a)*w*k,y,Math.min(f,0)+(b+d-Math.min(f,0))*Math.cos(a)]});
  F.push('HairStubBack',[...F.grid(R.map(r=>ring(r,1,0)),c,{}),...F.grid(R.map(r=>ring(r,.93,16).reverse()),F.D.col.hairDark,{})],{bone,soft:true})}},
 upper:{body:{},build(F){const D=F.D;F.loft('Bodice',D.bodice.map(([y,w,f,b])=>[y,-w,w,f,b]),{mat:D.col.navy,bone:'body',exp:2.3});
  F.both((s,n)=>{const [a,,b]=[D.joints.shoulder,0,D.joints.wrist];F.limb('Sleeve'+n,D.sleeve.map(([t,r,q])=>[s*(a[0]+(b[0]-a[0])*t),a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,[r,q]]),{mat:D.col.white,bone:'arm',side:s})})}},
 lower:{body:{},build(F){const D=F.D;F.longSkirt('Skirt',{rows:D.skirt.map(([y,w,f,b])=>[y,-w,w,f,b]),pleats:[{x:-61},{x:-167},{x:84},{x:170},{x:-66,back:true},{x:66,back:true},{x:-168,back:true},{x:168,back:true}],mat:()=>D.col.navy,lining:D.col.navyDark,rig:{short:true}});for(const f of F.parts.find(p=>p.name==='Body').faces)if(/leg|foot|pelvis/.test(f.tag))f.m=D.col.tights}}};
