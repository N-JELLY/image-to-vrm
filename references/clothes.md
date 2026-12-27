# Clothes and movement

Build garments the way the real thing is made. Before writing code look up (or recall) how it is cut, fastened and worn, and note it in structure.md. The drawing shows one frozen pose; the avatar must also be right with arms out, sitting and walking.

## Rules
- Inside out: skin → under layer → garment → belt → bow. Every layer is its own cloth, 8-10 mm away from the one below, never painted on it.
- Delete skin under closed clothes (`hide` in F.body), but not the legs under a long skirt (see Movement). At openings let the skin run on 2-3 cm inside.
- Every visible edge has thickness and a lining in a darker tone.
- Weights: `bone:'body'` for close garments. Cloth below the knee must follow the shin, not only the thigh.
- Stripes, flowers and crests are printed into the cloth as texture (see "Patterns"), only thick trims are mesh. Nothing finer than about 6 mm (optimizer.md).
- **Cloth held by a belt goes on behind the belt.** Never let an apron, skirt or ribbon end at the belt's edge: from above or from the side the gap opens. Look at every waist from 45° above. The line and the shadow under the belt also start behind it.
- **Ribbon tails in front** (`F.bow`): `lap:{y}` with y a little above the lap of the sitting figure (about the height of the hip joint plus the thickness of thigh and cloth). They hang while standing and walking and lie forward on the lap when sitting. Springs with colliders alone leave one tail in the air and the other in the cloth.
- **A layer that lies on another needs three things, or it looks printed on:** an outline at its hem, sides and folds (`F.apron` and `F.longSkirt` draw it with `edgeLine`), a cast shadow on the cloth below (`drop:{h:13,mat}`; a sash or bow: `F.print` pieces in the darker tone just below it), and slightly rounded corners.
- No vertex may need more than 4 bones. The packer keeps the 4 strongest; neighbours that drop different ones make steps and dents in the cloth. In own weight functions count the bones that can overlap.
- `F.wear`: `lift` and `shape` must agree where two body tags meet (trunk/arm, trunk/leg), otherwise the shirt splits there.
- The back is its own cut (centre seam, vent, collar), never a mirrored front.
- About one big motif per area, as large as drawn or slightly larger.

## Which builder
| garment | builder |
|---|---|
| shirt, tights, gloves, socks, boots, bodysuit | `F.wear` with `tags`, `cut`, `lift` (3-6 tight, 10-16 loose), `shape` for folds |
| shirt body, trousers with a drawn outline | `F.wear` with `shape:F.trunkShape(rows)` / `shape:F.legShape(rows)` |
| rolled sleeve, turn-up | `F.cuff(name,a,b,prof,inner,{mat,lining,squash,wob})` |
| collar, bib, pocket, tab, placket, badge | `F.slab(name,grid,{mat,lining,edge,thick,out})`: cloth with thickness from a grid of points |
| buckle, ring | `F.ring(name,{p,n},{w,h,r,mat})` |
| painted fold shadow | `F.fold(name,polygon,{on,mat})` |
| jacket, coat, dress top | `F.loft` or `F.wear` with a large lift; collar and lapels as own `F.slab` |
| tailored coat, jacket, tailcoat | rings with `F.trunkShape` rows, each half one `F.cloth`, sleeves set in: see ren/clothes.cjs |
| cloth with thickness and lining from a grid | `F.cloth(name,P,{mat,lining,edge,thick,wp,open,bone})`; `thick` may be `(i,j)=>px` |
| round button | `F.dome(name,centre,normal,{r,h,mat})` |
| leather shoe with heel and laces | `F.laceShoe({s,at,turn,front,w,top,laces})`; laces are painted |
| low lace-up shoes | `F.sneaker({at,turn,scale,upper,sole,toe,lace,tongue})` |
| kimono body, collar layers, sash | `F.kimonoTop`, `F.kimonoCollar`, `F.obi` |
| long pleated skirt, hakama, robe | `F.longSkirt(name,{rows,pleats,marks,mat,hem,lining})` |
| apron or panel on a skirt | `F.apron(name,{on,bot,from,to,lift,pleats,marks,mat,tuck:{edge}})`; it needs an `F.longSkirt` below. `tuck.edge` = lower edge of the sash that holds it: the cloth runs on behind the sash and swells out only below it |
| apron, tabard over trousers | open `F.loft` (`from`,`to`) with `bone:F.lapBone({top,full})` |
| pleated skirt from the middle of the thigh to a hand below the knee | `F.kneeSkirt(name,{rows,pleats,cloth,stripe})`, see "Knee-length skirt" |
| own cloth on the same rig (tiers, a skirt without pleats) | `const W=F.kneeSkirtRig({rows,hem})`, then `bone:W` |
| the same length with an apron on it | `F.kneeSkirt`: the apron shares columns and rows with the skirt and hangs on the same `kneeSkirtRig`; the skirt below it is cut away (purin: sit and squat 0 cm²) |
| the same length, but with folds traced one by one with `{x},{z},{back}` | `F.longSkirt` with `rig:{short:true}` (mashiro/clothes.cjs); its thighs come through in a deep squat |
| stars, stripes, letters on any cloth | `F.clothPrint(name,{on,shapes,color,view})` |
| penny loafers | `F.both(s=>F.loafer({s,colors:{shoe,sole,stripe}}))`, after the socks or tights |
| wool, fluff, fur mass, pompon | **real form**: few big round lobes of unequal size, counted and placed on front, side and back drawing, inside calm and plain. Rows of small painted scallops on a flat body look like fish scales and were rejected at once. Test: in clay the fluff is still there |
| fleece or fur collar | closed roll as in mashiro/clothes.cjs: smooth body, scallops **only at the rim**. Lobes that run up the roll turn it into a shell |
| short skirt | `F.loft` with `folds`, `bone:'skirt'`, thick hem |
| furisode, wide kimono sleeve | `F.furisode(s,{depth,marks,mat,lining,collide})` (`F.kimonoSleeve` is the older one traced from the drawing: avoid) |
| bow, ribbon | `F.bow(name,{at,on,view,mat,dark,loops,tails,swing,clear})` |
| cape, cloak | `F.loft` open in front (`from`,`to`), `bone:'cape'`, or `F.drape` with chain columns |
| belt, strap, cord | `F.band` |
| split-toe sock, sandal | `F.tabi`, `F.zori` |
| stripe, blossom, leaf, stem, crest, letter | printed as texture, see "Patterns" |

Length: hem at mid-calf or lower → `F.longSkirt` without `short` (`kneeSkirt` still sits well there, but shins and feet come through the front when cross-legged). Shorter than a third of the thigh → `F.loft` with `folds`, `bone:'skirt'`.
Measures of tabi, zori, bow and body defaults fit a figure about 1376 px high; pass `scale` or own rows for others.

## Knee-length skirt: `F.kneeSkirt`

- **Rows** `[y, half width, z front, z back]` every 40-50 px from the waist to the hem: half width from the front drawing, both z from the side drawing. `exp` 2.1 = nearly an ellipse. The lowest row is the hem.
- **Pleats** are read as angles round the skirt: 0 = middle of the front, 90 = her left side, 180 = back. A drawn fold line at x on the hem lies at about `asin(x / half width)`. `pleats:[[21,1],[45,1],[76,1],[131,1],[164,-1]]` for one side, the other is mirrored; second value 1 = the panel nearer the front lies on top, -1 = the one nearer the back; a third value is the angle on her right, negative (-14.9), when the drawing differs there. `pleats:8` = eight a side, evenly.
- Each panel ends in an arc of its own: `hems` = lowest point per panel from front to back, `arc` = how far its corners rise. `stripe:{at:[[27,37]],to:46,color}` = stripe that lies 27-37 px above the hem.
- Colours: `cloth`; `fold` (in the pleat) and `lining` are darkened from it.
- Everything else (hinges, lever, springs, colliders) comes from hip joint and knee; do not tune it first. `rig:{split}` = angle at which the cloth changes from one leg to the other in the middle of the front. `rig:{front:(a,y)=>…}` shapes that change, for instance level under a print.
- Pattern over the middle of the front torn into steps when sitting: with legs close together the automatic `rig:{split}` (4°) is too small; purin needed 7.5.
- A child has the waist close to the hip: `rig` may be a function; fade the trunk weights in under the belt.
- How it moves: four columns a side; each bends in small hinges that copy a share of the turn of the thigh, the lap also hangs on a lever that rises more in a squat than on a chair. Springs only add the swing.
- **Look at** `sitcheck` (both sheets: chair, squat, cross-legged, high kick), `weightcheck slug legs`, `hullcheck`. sitcheck prints the leg that is covered at rest and seen from above, in cm2. Mashiro with the defaults: 1 / 0 / 3 / 16 (chair / squat / cross-legged / kick), with `rig.short` 31 / 179 / 129 / 175. Red in the middle of the lap = wrong; red just beyond the hem = the skirt rides up, natural for short ones.
- Thigh still in the lap in a squat: make it slimmer and flat in front under the cloth (examples/kasumi/lower.cjs, a quarter; mashiro needed nothing).
- Not solved: when sitting the back of the skirt hangs lower than the seat, on a chair it sinks in.

## Print on cloth: `F.clothPrint`

The shapes are cut along the triangles of the cloth and get exactly their weights: they bend with it, cannot sink in and stay sharp in a small texture. `shapes` = polygons in drawing coordinates, `F.starShape(x,y,r)` (spread it with `...`), `F.barShape(a,b,width,[cut a,cut b])`, or `{poly,color}`. `view` 'front', 'back' (x as seen in the back picture: negative = its left = her left), 'left', 'right' (points are z,y). For big plain shapes; flowers go into `sk.paint` or `F.printArt`. A print over the middle of the front is pulled in a step: keep it inside one leg, or use `rig.front`.

## Loafers: `F.loafer`

Size from ankle and toe joint, width and place from the sock that stands in it; what of the foot would come through the leather is pulled in. `colors:{shoe}` is enough; `stripe` adds two bands on the strap and one at the heel. `scale:[wide,high,long]`, `turn`, `strap:false`, `heelBand:false`. For the exact shape of a drawing: `at:[x,z],turn,fit:false`.

## Patterns
Patterns are texture, not mesh: sharp enough at the size of one cell and nearly free of triangles.
- **Stripes along a hem**: `F.stripeMat([[34,53],[61,69]],{cloth,stripe,to:78})` as the colour returned by `mat({h})` for `h<to`, the plain colour above; put `to` into `marks`.
- **Flowers, twigs, crests on a skirt or apron**: `sk.paint({q:.15},172,shapes,{on:'#84863f',scale:.86,mirror,pad:38})`. The faces of the cloth themselves get the picture, so it cannot sink in, lift off or tear when the wearer sits. `on` = colour of the cloth there. It stops at folds and says so when `pad` is too small. Patterns side by side go into **one** call, a face carries one picture.
- **On sleeves, chests, props**: `F.printArt(name,surface,shapes,{on,scale,lift,mirror,space:'T',rigid})` = one small patch lying on the cloth, all copies share a cell. `rigid:true` for flowers on a sleeve (they keep their shape); print the twig apart, without it.
- Shapes: `F.blossom(x,y,r,colour,mark)`, `F.leafShape`, `F.stemShape`, or own `{color,poly:[[x,y]…]}`, later ones on top. `F.print` (pieces of mesh) only for one or two plain shapes, such as a cast shadow.

## Notes from finished characters
**Coat (ren).** Cut it like the real one: two halves, each one cloth from the front edge round to the middle of the back, open below the waist.
- Weights: `F.chestW` above, below the waist two spring chains a side; the front goes with the thigh so that it lies on the lap, the back keeps about .15 of the thigh or the leg comes through in walking. Leg colliders as wide as the trousers, set back to where the calf really is.
- The lining takes the weights of the cloth in front of it (built in, `wp`). Edges 4 px thick, the hanging part inside about 17 px, else the dark outline of the outside comes through the lining after the optimizer.
- Trousers, waistband and knit stay 12-20 px inside the coat, or they come out in a forward bend.
- Sleeve: ring 0 lies inside the coat and has the weights of the coat, then `F.sleeveW`. Collar and lapels are kept outside the coat by distance.
- Skin under a roll collar is hidden up to near its top edge, skin in a tight cuff up to 10 px before the edge, and the wrist made thinner in there: a hand that turns would push it through.
- **Tails kick**: a helper bone turns the back cloth by a share of the thigh going back, else the heel comes through in a stride.
- **Shirt cuff and hand are made together**: the rim of the cuff ends at the wrist joint, its axis runs through that joint, about twice as wide as the wrist (ren: 28.5 against 17 × 12.5); the skin goes on inside. A cuff off the axis cuts the hand when it turns.
- `F.clothChain` for chains with colliders (`F.chain` takes no `collide`).
- Small round buttons: 8 corners and one ring are enough; more is thinned into a potato.
- **Sleeve and back are one coat, also with raised arms.** Look at `--pose up` from behind in clay and in colour. If clay shows no step but colour does, it is only the painted seam: let it fade out towards the armpit and across the shoulder blade. `F.sleeveTube` `near.rings`: `on` = the ring lies on the cloth of the coat, not on the tube.
- **Folds are few and one-sided.** Trace them on the front. Mirrored to the back they meet at the outer edge and read as muscles: give the back only the elbow fold, shorter and lower, and end all lines before the outer edge.
- Hem of trousers: the turned-in edge pulls the normals down and dark triangles appear in the cloth. Set the normals of the outside there yourself (`q.n`, ren/clothes.cjs).
**Skirt that stands out too far at the sides**: the side cloth was turned by the angle the leg already has at rest. The rig now takes that angle off (`aimRest`); own rigs must do the same, measured with `F.jT` (the legs hang straight at rest, not as drawn).
**Pleated skirt.** `rows:[[y,xl,xr,zf,zb]…]` from the waist to the hem. `pleats:[{x:82},{z:62,side:1},{x:85,back:true},{q:.5,seam:true}]` = places of the drawn fold lines at the hem. `marks` = heights above the hem where a stripe begins or ends; `mat({h,shade,turn})` returns the colour of that row. `sk.surface({x|z|back|q})` gives the place for prints; keep a print inside one panel, across a pleat it breaks.
**Kimono sleeve (furisode, any wide sleeve with a hanging part): `F.furisode`.** The real one is **one flat rectangular bag** hanging straight down from the arm. The hand comes out at the top of the outer edge; below that the edge is sewn shut and runs round a soft corner into the straight lower edge. It is sewn to the body only round the arm; below that the inner edge hangs free. Stripes run along the lower edge, flowers sit above them.
**Do not trace the drawn sleeve.** A picture with the arms half lowered shows folds that cannot be turned back into one garment: traced, it became a tube with a pouch, then one with two layers, and was rejected each time. Build the flat bag in the T-pose, take only its measures and colours from the drawing (depth, width, stripes, flower), and let the lowered shape follow from the bones. Tell the user that the sleeve differs from the drawing and why.
```js
const slB=[[16,38],[50,62]]; // stripes: distance from the lower edge and from the cuff
F.both((s,n)=>{const S=F.furisode(s,{depth:290,lining,inner,marks:slB.flat(),edge:slB.flat(),collide:['skirt'],mat:({h,e,turn})=>turn?GR:bands(Math.min(h,e),slB,GR,GS,false)});
  F.printArt('SlTwigF'+n,S.place(231,142),twig,{on:GR,scale:.62,lift:3,space:'T'});F.printArt('SlFlowerF'+n,S.place(231,142),F.blossom(0,0,29,CR,GR),{on:GR,scale:.62,lift:5,space:'T',rigid:true})}); // a second one on the forearm: place(222,268), lift 2 and 3
```
`marks` cuts rows along the lower edge, `edge` columns along the outer edge; `min(h,e)` makes one border that runs round the cuff and along the bottom. Pattern at the wrist is what one sees first with the arms down.
- Measures: `depth`, `armhole` (depth of the part round the upper arm), `mouth` (hand opening), `seam` (where the bag begins along the arm), `end`, `corner`, `top:[shoulder,wrist]` height of the fold over the arm, `thick`, `slope` (rise toward the neck, so the shoulder line has no notch).
- **Natural movement comes before clean contact** (user's decision): the sleeve hangs from the arm, lags behind it, swings out once and may sink into skirt and body. A sleeve that turned to the back by itself to stay clear of the skirt (`yaw`>0) looked wrong; leave `yaw` 0. Only the outer edge rests on the skirt (`collide`).
- Springs: gravity about .3 with drag .17 behaves like real weight; gravity 1 with drag .5 snaps like a board. Links at the hem are stiff against the one above (`stiffness:[.02,.4,.5]`), else the hem flips up when the arm drops quickly.
- Large shape without springs, from copies of joint angles: `drop`, `keep` = inner edge slides down as the arm lowers, the lower edge stays nearer to level; `fold` (.55) = with the forearm lifted (waving) the outer line goes up only part of the way, else the bag folds over itself.
- Below .585 of the depth no arm bone is left, so no vertex needs a fifth bone; a cut-off one tears dark slits into the cloth.
- `S.place(u,h,back)`: u along the arm from the shoulder, h above the lower edge. `rigid:true` keeps every flower round, `lift:6` keeps it out of the bent cloth.
Look at `--pose T` (flat rectangle, straight stripes), `A`, `down`, `up`, `sit`, then at **frames of the change** in the viewer (T → standing, waving → standing, walking): still poses do not show snapping, flipping hems or folding.
**Shoulder of a kimono or any loose top.** Chest straight to upper arm pinches the armpit and squares the shoulder. `F.shoulderHelper(s)` adds `left/rightShoulder_half`, a joint that turns half as far as the arm; weights go chest → half → arm over about half the upper arm (`F.furisode` does it), and the body cloth near the shoulder takes a share of it too (`bone:'kimono'`, default of F.kimonoTop). The sleeve must begin well inside the body, otherwise its open end shows as a dark wedge at the back of the armpit.
**Collar.** Two layers with separate front, over and back curves, crossing left over right (seen from the wearer: left side on top).
**Bow.** Trace `loops` (top, end, bottom) and `tails` (outer, inner) in local units from the knot. `clear:(x,y)=>z` keeps the tails in front of everything below. Off-centre bows stay off-centre.
**Sandals.** Lift ankle and toe joints by the height of the sole first. The strap runs from between the toes to both sides, over the sock.
**Straps.** `F.band` with `on` lies on other parts; `free:[a,b]` lets the ends before a and after b leave the surface.
**Shoes.** Sole, upper, opening with thickness; left and right are often drawn turned: use per-side numbers.

## Movement
**Skirt over the knee** (`rig.short`): an aim-only helper on each thigh carries the cloth, so a turned-out leg does not twist it; its pivot is the leg joint, else the thigh comes out at the side in a squat. `back.kick` (.4) lets the back swing over the heel when the heel is pulled up and does nothing when sitting.
**Skirt that ends near the knee**: `F.kneeSkirt` (above) has its own rig and is the first choice; what follows is `F.longSkirt`.
**Black patches under moving cloth** are the back of the outline hull: it shows wherever cloth turns its unseen side to the viewer. `twinBack:true` on a skirt, `f.twin='#colour'` on own faces makes a reversed copy exactly on the cloth after thinning. A separate back mesh drifts away from the cloth in thinning.
**Sleeve bag** (furisode): springs per joint, not one value: stiffness [.02,.8,1.2], gravity [.3,.08,.06], drag [.36,.2,.1].
**Tailored sleeve**: a tube of even thickness up to the real armpit (about 45 px under the shoulder joint), not up to the low armhole of the drawing at full arm weight. The side of the coat under the armpit stays with the trunk (`chestW` y range).
**Trousers under a jacket or short coat:** both hang on the same `F.thighHelper` bones above mid-thigh, otherwise the trousers come through when sitting cross-legged. In the middle of the back let the change from left to right leg be narrow (about 30 px at the hem) (tetra).

**Long coat**: the side cloth follows the thigh to about .9 through `F.thighHelper` (no twist), the tail hangs free on springs.
**Collar edge**: the free edge of collar and lapel lies on the coat (2-3 px over it) and is one line from the front **and** from 45°: x−z grows evenly from point to point. Check with `cvcheck` (corners between dark and light cloth). **Behind the neck** it needs more air, 3.5-6 px over the coat along the whole edge, and more points kept (`lean.w` 3): the coat has few triangles there and comes through as white teeth after thinning, which one never sees from the front. Black cloth on light cloth needs no outline there either (`f.nl=true` for the faces behind z about -14): the line sinks into the coat in places and leaves a step at each end. Look at 180, 135, 90 and at 25° above. No painted shade along it: a band narrower than about 8 px of the atlas comes out as grey blotches on light cloth.
**Collar corners**: rows of the collar meet the tip at an open angle, else the cloth folds over there. The inner ring of a roll collar ends inside the neck, and the skin of the neck goes on 10 px below its edge.
**Pleats** move as one piece (`p.hold`), else they open into spikes. Chest cloth near the arms needs its own weights.
`F.longSkirt` brings its own rig: lap, sides and back are carried by bones that copy thigh and shin; only the cloth below the knee swings. Options `rig:{lap:{lean,drop,gravity,stiffness},side:{stiffness,gravity},back:{…},front:{…},between,gap}`: `lean` (.92) = how much the lap turns with the thigh, less slopes it down to the knee; `drop` lowers the lap (px) when the legs are made thin with `under`.
- **Never let a spring that rests on colliders be the only thing that keeps cloth on a leg.** At 15 to 30 frames a second the chain slips through and the legs are bare, while at 60 everything looks right. Large shapes follow bones or constraints; springs only add the swing. `sitcheck` row 2 sits down at a low frame rate and must look like row 1.
- **Sitting must show a body in the skirt.** The rig has a chain beside each thigh (`rig:{lap:{gravity,stiffness}}`), so the side cloth falls past the thigh instead of lying there like a board: from the side you must read lap, underside of the thigh, knee and shin.
- **Keep the legs under a long skirt**: they are seen from below, when walking and when sitting. `hide` removes only what is above mid-thigh and inside the sock; `under:[y0,y1,.7]` in F.body makes the **thighs** thinner under the cloth so they do not come through when sitting. Begin just below the knee, never at the sock: with thin shins the girl walks on sticks as soon as the skirt lifts (monaka was published like that and the user saw it at once). Calf about 1.3 times the ankle, knee narrower than the calf. If full legs come through, mend the cloth, not the leg: `rig:{shin}` = real radius of the calf (it pushes the back of the skirt), `rig:{back:{mix:.35}}` = the kicking leg no longer pulls the cloth off the standing leg, `lap:{drop}` smaller = lap higher, `hide` the kneecap (front of the knee, always under the cloth); add 'legU','legL' to `lite`.
- Inside of the skirt: the lining ends just below the knee, above it the cloth shows its own back (`back:` = shade colour of the cloth). No lid across the skirt, it cuts through the cloth in a stride.
- A deep side pleat over the knee breaks up when the knee bends: keep pleats at the side shallow (`d:3.5,w:7`).
- Skirt sticks out like a cannon when sitting → cloth below the knee is bound to the thigh only.
- A shin comes through in a step → raise `between`, soften `side`/`back`, or make the skirt wider at the back.
- Ribbon tails: `swing:{radius:.02}` and two capsules on the thighs with `group='lap'`:
```js
F.collider('leftUpperLeg',[8,655,10],[8,430,12],84);F.collider('rightUpperLeg',[-8,655,10],[-8,430,12],84);
F.colliders.slice(-2).forEach(c=>c.group='lap');
```
- Add capsules for `hips` and `spine` when sleeves or tails sink into the trunk.

Look at `work/<slug>-<tag>-sit.png` after every change to cloth, then zoom: `node S/zoom.cjs --out work/x.png --pose sit <slug> 35,20,0,700,80,360`. A long skirt will always cut a corner somewhere in a wide step; it is good when nothing pokes through and the outline is one curve.
