# Engine: what a character file can use

Contents: file skeleton · coordinates · reading the drawing · colours · body · general shapes · parts and options · movement · limits.
Hair, ears, eyes: head-hair.md. Garments, bows, sandals, skirt rig: clothes.md.

## File skeleton
```js
const {full}=require('vrm-kit');
const F=full({slug:'mio',name:'みお',height:1.5,cx:490,foot:1511,sideFit:{dz:-60}});
F.joints({hips:[0,715,5],neck:[0,1035,5],head:[0,1078,4],shoulder:[88,985,0],elbow:[166,820,0],wrist:[234,672,2],handEnd:[299,580,8],leg:[48,665,2],knee:[49,370,4],ankle:[49,92,-6],toe:[50,40,60]});
F.head({...}); F.eyes({...}); F.mouth({...});   // head first: hair and face parts measure themselves on it. Meshes: Body, Face (head and mouth, mouth blendshapes), EyeLids (lids, lashes, crease). `F.addMorph(part,'happy',p=>[dx,dy,dz])` adds a movement of your own to any face part for that expression
F.body({...});                                    // before every garment that uses bone:'body', F.wear or F.tabi
// hair, clothes, props
module.exports=F.done();
```
`height` = metres from the soles to the crown of the skull, not counting ears, hat or hair. `cx`, `foot` = centre column and sole row in concept.png; new.cjs prints them, check them in the first grid (a long shadow or a tail can fool the detection; `cx` belongs on the nose and between the feet). Decide `type` and `height` before measuring anything else. `sideFit:{dz,k,dy}` and `backFit:{dx,dy,k}` shift and scale the other drawings; choose `dz` so that z = 0 lies in the middle of the body.

## Coordinates
Drawing pixels. X right of the centre line, **+X = the character's own left**. Y up from the soles. Z toward the viewer. Everything is written in the pose of the drawing; the packer turns the limbs into a **neutral T-pose** by the skin weights (rest.cjs): arms out, legs straight down, feet forward, fingers level, and lifts the figure so that the soles stand on the floor. Skirts and coats (`bone:'skirt'`, `space:'T'`, bones with `hold:true`) keep the drawn form. `F.j(name,s)` is the joint in the drawing, **`F.jT(name,s)` the leg joint at rest**: a helper that aims at the knee or ankle, or takes the rest angle of the thigh off, needs `F.jT`. `cfg.apart` (px) sets both legs outward in parallel, for wide shoes.
`F.both((s,n)=>…)` runs for the left (`s=1,n='L'`) and right (`-1,'R'`) side: write `s*x`. Joints are given for +X and mirrored; `elbowR:[…]` overrides one side.

## Reading the drawing in code
| | |
|---|---|
| `F.colorAt(x,y)` | average colour there; use it for skin and cloth |
| `F.trace(y0,y1,step,x0,x1)` | silhouette rows `[y,xl,xr]` |
| `F.sideTrace(y0,y1,step,zmin,zmax)`, `F.sideAt(y)` | depth from the side drawing |
| `F.wand(seeds,{tol,box,avoid,join,cut})` | outline of an area of similar colour |
| `F.on('Part' or ['A','B'])` | function (x,y) → z of the front surface of finished parts |
| `F.patch / patchBack / patchSide(poly,'#hex'\|'h'\|'v')` | paint something out of a drawing before it is projected (patchSide points are `[z,y]`) |

`mat:'art'` projects the drawing. Use it only for real pictures (the face through `F.faceArt`, an emblem). On hair, plain cloth, fur and skin it smears: use plain colours.

## Colours and pictures
`'#rrggbb'` plain · `F.grad(['#top',…,'#bottom'])` soft vertical gradient · `F.svg(code,{w:100,h:100})` small picture · a function that picks a colour per place. Contact shade and outline are computed; do not paint dark edges yourself. `full({line:2})` = outline width in drawing pixels for the whole figure. `F.cfg.shade=[r,g,b]` sets the toon shade tint (monaka `[.9,.83,.77]`).
Up to 512 plain colours, 32 gradients, 24 svg pictures (fewer if the drawing is taller than 3:2).

## Body
`F.body({type,roll,fit,mat,hide,lite,chin,flush,under})`. `under:[y0,y1,k]`: thighs k times as thick above y1, for legs under a long skirt; y0 just below the knee, shins stay full. Types: child, girl, woman, boy, man, big. `fit` changes single measures: `[half width, front, back]` for neck chest under waist belly hip; radii for thigh midThigh knee calf shin ankle arm midArm elbow fore wrist finger; `palm:[w,t]`, `foot:[w,length]`, `bust`. `roll` = how far the palms open to the front in the A-pose (about 60). `hide:(p,tag)=>true` deletes skin that clothes cover (tags: neck torso pelvis armU armL hand finger legU legL foot). **Always delete covered skin**, otherwise it shows through after the optimizer. `lite:[tags]` halves the mesh density there. Hands: `spread` (fingers apart), `curl`, `tipR` (.6 = round tips), `fit.finger`. `chin:[y0,y1,k]` = painted shadow under the jaw.

## General shapes
| | |
|---|---|
| `F.loft(name,rows,o)` | closed rings, rows `[y,xl,xr,zFront,zBack]`: torso, skirt, hat, cuff, bucket. `exp` 2 = ellipse, 2.5 = boxier; `thick,lining,hem,folds,skip,from,to,capTop,capBot` |
| `F.limb(name,[[x,y,z,r],…],o)` | tube, `r` or `[rSide,rFront]`: sticks, straps, horns, trouser legs |
| `F.strand(name,pts,w,o)` | flattened tapering tube; `spring:true` gives it its own chain |
| `F.sheet(name,outline,o)` | traced outline standing on a surface: badge, pocket, wing, patch. `z:'Part'` rests on it, `puff`, `round` (1 = as thick as wide), `lift` |
| `F.band(name,path,{on,width,thick})` | flat strip laid on other parts: belt, strap, ribbon, thong |
| `F.wear(name,{tags,lift,cut,mat,shape})` | copies the body skin and pushes it out: shirt, tights, gloves, shoes, trousers. `cut:[p=>…]` keeps the side where the function is ≥ 0 and gives a clean hem |
| `F.solidMesh`, `F.kit` | balls, lathes, plates for beads, buttons, buckles |
| `F.grid(P,mat,{wrapU})` + `F.orient` + `F.push` | your own mesh from a grid of points |

Own mesh: share vertices (same coordinates), keep triangles well shaped, close the ends, then `F.push(name,F.orient(faces),{bone,…})`.

## Finishing builders (in use in examples/ren and examples/kasumi; options in the comments at the top of each file)
They come after the plain builders and lift a figure from "right" to "well made". Take them for every new character.
| builder | file | what it does |
|---|---|---|
| `F.lowerFace` | facefinish | before F.head: cheeks, jaw and chin as one convex form, nose and lips small forms on it. From no height above does the outline show a corner or a straight V |
| `F.earForm`, `F.earFinish` | facefinish | human ear out of its traced outline, grown out of the cheek, no line at its root |
| `F.faceFinish` | facefinish | last: soft warm shade computed from the form, no seam; `chinFlat:[half width,height,z from,colour]` one plain colour for the level underside of the chin |
| `F.lineShell` | facefinish | very last: the outline of the lower face as a mesh of its own; no scratches inside the face in any expression |
| `F.eyeSeat({inner,iris,y:[low,high]})` | eyeseat | before `F.head`, on every human face: the skin from the middle of the iris to the inner corner lies nearly level instead of running round toward the nose, else the opening and the lash look pulled to the nose from 45-90 deg. `inner` = x of the innermost point of the lash, `iris` = x of the middle of the iris, `y` = lowest and highest point of eye and lash; `keep` .4 (still over 8 % in `eyesidecheck`: .3). At the very end `F.eyeSeat.quiet()` (not on a muzzle, it would erase its outline; parts laid on the skin there, nostrils, need a little more lift); in `F.lineShell` set `ridge.x[2..3]` beyond the middle of the iris, else scratches beside the nose |
| `F.eyeSide(o)` | eyeside | call once after `F.eyes` and `F.eyeWhites`, on every human face: from the side the iris stands upright and whole at the front of the eye, white only behind it, no glare. First turn the skin back (`F.sideRef` in facecheck), then this. After `F.eyeSeat` the lash ends in a thin point swept forward (`head` .3, `front` .03: only the lash, not the opening). Options at the top of `parts/eyeside.cjs`; check with `eyesidecheck.cjs slug` |
| `F.browStrip`, `F.eyeWhites` | facefinish | brows that lie on the skin, shadow of the lid on the white |
| `F.fineHand` | hand | after F.body: hand with thumb pad, knuckles, webs, jointed fingers, nails; about 650 triangles a pair |
| `F.oxford` | shoes | leather lace-up shoe with heel, welt, tongue, laces |
| `F.clothFolds` | garment | folds as ridges of the cloth and as painted soft wedges, traced in the drawing |
| `F.sleeveForm`, `F.armhole`, `F.sleeveTube`, `F.armpit`, `F.settle` | garment | sleeve sewn into a round armhole, one mesh with the coat; even tube in the T-pose, no bag under the arm |
| `F.trouserForm`, `F.trouserMesh` | garment | trousers with crease and folds, closed hem |
| `F.hairHull`, `F.strand`, `F.strandCap`, `F.hairHem`, `F.blade`, `F.hook`, `F.strandLines`, `F.partLine` | strand | hair, see strands.md |
| `F.fringeShell`, `F.crownShell`, `F.shellPicture` | shell | fringe and crown as one surface each, locks and light from one picture; strands.md, 2b |
| `F.longHairRig`, `F.longHair` | longhair | hair below the shoulder blades: layers, springs, colliders; long-hair.md |
| `F.kneeSkirt`, `F.kneeSkirtRig` | kneeskirt | pleated skirt that ends near the knee, holds in chair, squat and step; clothes.md |
| `F.clothPrint`, `F.starShape`, `F.barShape` | kneeskirt | sharp plain shapes printed into cloth |
| `F.loafer` | loafer | penny loafer with strap, sole, heel |

## Options of every part
| option | meaning |
|---|---|
| `bone` | `'body'` (takes the weights of the nearest skin; default choice for clothes), `'torso'`, `'kimono'` (torso, near the shoulder partly with the half-turned shoulder joint), `'arm'`, `'sleeve'`, `'leg'`, `'skirt'`, `'cape'`, `'head'`, any VRM bone name for hard things, or a function p → `{bone:weight}` |
| `chain` | name of a spring chain it follows |
| `side` | ±1 on per-side parts whose points cross the centre line |
| `smooth` | crease angle in degrees: 180 all soft, 50 keeps edges |
| `outline:false`, `lineW` | no line, or line class 0 / .6 fine / 1 / 1.4 strong |
| `line` | outline colour group `'hair' \| 'skin' \| 'a' \| 'b'`. **Neighbouring small parts of different colours need the same group**, otherwise a pale one loses its contour |
| `ao` | contact shade: `false` or `{strength,cast}`. `false` still casts on others; a flat print or fold needs `{strength:0,cast:false}` |
| `soft:true` | belongs to the hair (line and shade together with it) |
| `space:'T'` | the part is written in the T-pose |

`F.shade({lineW:[[/re/,w]],strength:[[/re/,k]],off:[/re/]})` sets the same for many parts by name.

## Movement
- `F.chain(name,[root,…,tip],{parent,stiffness,gravity,drag,radius})` + part option `chain:name`. Stiff 1-1.6 for hair and ears, .5-.7 for ribbons and tails, .1-.3 with gravity for hanging cloth. 2-4 joints are enough.
- `F.collider(bone,a,b,r)`: capsule the chains slide off. `F.colliders.at(-1).group='lap'` marks capsules that ribbons should lie on when the figure sits.
- `radius` of a chain (share of height × .6) is the air between the joint and the collider. If a ribbon sinks into cloth lying on the thigh, raise it to about the thickness of that cloth (monaka: .02).
- `F.helper(name,{parent,like,constraint})`: extra bone that follows others by a VRM node constraint (used in sleeves and skirts). `half:true` with `like` = turns half as far. `rot:[x,y,z,w]` = rest rotation: under a parent turned by it, a copied angle becomes a turn about another axis (see `dropA`…`dropE` and `foldA`…`foldC` in parts/cloth.cjs); turn it back with a child before cloth hangs on it.
- `space:'H'` in F.clothChain: points given in the drawn pose that hang straight down in every pose (sleeves). `collide:['skirt',…]` = only these collider groups.
- Hard things (armour, buckles, beads) hang on one bone and never bend.

## Limits
≤ 15,000 triangles in the file, file about 1 MB, ≤ 150 bones, swaying joints ≤ 64 where possible.

## Few triangles
Write the shapes dense (50,000-60,000 is normal) and let the build thin them: `scripts/lean.cjs` takes out every vertex that changes nothing in shape, toon shade, print, weights (sitting and stepping included) and expressions, then drops faces no camera can see in six poses. It prints `53807 -> 14379 triangles, error up to 3.56 px` (1 px = about 1 mm). **Fewer is better as long as the look stays; the look decides.** Compare with the dense version from close by: build once with `lean:false`, keep that .vrm, then `zoom.cjs --vrm dense.vrm …` and the same without `--vrm`, standing, `--pose sit`, and with `@sad`, `@angry`.
`full({lean:{…}})`: `w:[[/^Skirt$/,2],[/^Dango/,2.6]]` holds parts more exactly (>1) or less (<1), also `p=>number` by place · `limit` (15000) · `err` (1) start and `max` (3.6) largest error in px · `see:[/re/]` never dropped as hidden · `lean:false`. Face, mouth, eyes, hair tips and prints are held by built-in rules. Head and eyes stay whole: never cut away the covered part of an iris, the eye turns.
`LEAN_LOG=1 node S/full.cjs --no-review slug` lists triangles per part. When the error goes past about 3.5 px, save on the biggest parts first: patterns as texture instead of mesh (clothes.md "Patterns"), no doubled layers, fewer small loose pieces.
Hold more: round things (beads 2.6), thin straps and ribbons (2-3, else the outline shows through as black patches), pleated cloth (2), anything lying close on another layer.

- `lean.w` **replaces** the built-in hold of that part. A rule for Head must hold jaw (3), nose (6) and the rims of the eye holes (5) itself, else the iris is cut, the jaw gets corners and a scratch appears over the nose (copy mashiro's).
- `PARTS='^(Si|To)' node S/full.cjs --no-review slug` gives every part with such a name its own colour and prints the names: shows at once which part a splinter, notch or blot belongs to.
- Mouth: about 10-12 on `MouthLine` and the rim of the mouth, else round vowels get corners.
- `DENSE=1 node S/full.cjs --no-review slug` builds without thinning: a fault that is still there is a modelling fault, one that is gone needs a higher hold. Decide this before you repair anything.
- `f.nl=true` on a face = no outline there.
- `fine:true` or a number on a part = its edges were traced to be looked at closely; the thinning keeps them (locks 3, ink 3.5-9).
- Skin faces (head, neck, ears) whose outline would turn over, standing or in an expression, get none: no more scratches on jaw and cheek. Never do this on hair, it loses its lines.
- Faces that fold when the skin moves get no outline by themselves (mouth corners, lids).
- A cell of the picture sheet is 256 px. `F.svg(code,{w,h,big:true})` is twice as fine, for thin lines on a large surface. Only 6 of them get a large place in the sheet, in the order in which they are used; the build says when a seventh falls into a small one. `F.bigPicture(mat)` at the end gives that picture a large place: it changes places with the large one that covers the least surface.

## Smaller hints
`F.cfg.shades={hair:[r,g,b],skin:[…]}` toon shade per kind (over `F.cfg.shade`) · `F.cfg.lines={hair:'#83593b',skin,a,b}` outline colours read from the drawing · `full({headForward:18})` · `F.skinZ(x,y)` depth of the face skin, `F.hullZ(x,y)` the same with the eye holes closed: for placing things on the face.
Options worth knowing that are easy to miss: hairLock `curl, curlAt, nt, whorl, on, streak, round, rim, fine, line0, skin, drop` · loft `from, to, hem, hemPow, sway` · body `curl` (fingers), `lite, fit, chin` · `F.trunk(rows)` gives `.z(x,y)`, `.at(az,y,lift)`, `.n(az,y)` of a trunk shape to lay things on · `F.kit.tube, F.kit.ball`.
Joints: the head joint sits at ear height, not at the chin.
The full list of options with defaults is in the comments and signatures of `scripts/fkit.cjs` and `scripts/parts/*.cjs`; `grep -n "F.bow=" scripts/parts/*.cjs` is quicker than guessing.
