# Hair on a hull: one surface for fringe and crown, strands for the rest

**Which construction for which part.** One head usually takes all three; the hull (section 1) is common to them.
| part | builder | example |
|---|---|---|
| fringe that lies close and round, smooth crown | **one surface with the locks drawn on it**: `F.fringeShell`, `F.crownShell` (section 2b) | kasumi |
| locks that lie over one another or flick out, sides, short back, nape | strands: `F.strand`, `F.blade`, `F.hook`, `F.hairHem` (section 3) | ren |
| back hair that ends below the shoulder blades | `F.longHairRig`, `F.longHair`: [long-hair.md](long-hair.md) | kasumi |

After every change `node S/haircheck.cjs <slug>` (5 s; `look.cjs` runs it too): does the fringe curl back to the face, is it thick enough, are left and right the same. How to read it: review.md.

This holds for every head of hair that is not tied up. The older ways in head-hair.md (cap with traced locks, ink ribbons) copy the lines of three drawings and break wherever the drawings disagree. Finished avatars are built differently: one round hull over the skull, and 20-40 strands that run on it **from the whorl to their own point**. Two rounded backs that meet make a clean valley by themselves; no edge is ever traced twice. Full example: `examples/ren/hair.cjs`.

Before you start, look at two or three good finished avatars bald and with hair (see review.md, "Yardstick"): where the whorl lies, how few and how broad the strands are, how the points leave the head.

## 1. The hull is the mass without points
`const Hu=F.hairHull(rows)`, rows `[y,xl,xr,zf,zb,zc]` top to bottom. It is **skull + thickness** (8-14 px), not the drawn outline: only points reach the outline. Look at it alone, in clay, from straight above, 45/30 and from the side: an egg.
**The head is the same left and right** unless the design has a reason. Drawings differ by 1-3 px a side by accident; traced as they are, a user sees a crooked head at once. `F.hairHull` evens out differences up to 3 px by itself and warns above that: then either make both sides equal or write the reason, `F.asym='parting at his left, hair swept over'`, before the hull. Mirror the roots of the side locks too.
`F.strandCap('Cap',Hu,{mat,h:-5.5,hem:azimuth=>y})` closes the head under the strands. Where the whorl itself shows (few locks on the crown) add `fanOut:true`, else a round hole is seen from above. Its colour is one step darker than the hair, never near-black: it is seen in the gaps. `h` may be a function of the height: **the cap must lie under the valleys between the locks**, else its rim shows as a straight cut block. Nape about −11, middle −6.5, crown −3.6 (`h:y=>tab([[1345,-11],[1375,-6.5],[1455,-6.5],[1475,-3.6]],y)`).

**The hull is measured outward from one fixed centre, `F.hairHull(rows,{center:[0,1390,-20]})`, and only as far as 260 px.** Set `center` to the middle of your own skull (halfway between brow and crown); a head of another size or height, or hair wider than 260 px from there, comes out dented or cut off otherwise.

**Hair of two colours:** the line class of every hair colour must begin with `hair` (`hairPink`, `hairTeal`); `haircheck` and `cvcheck` find the hair by that name. A split goes exactly along x=0 through fringe, crown and back.

**Correct the rows from the table, not by eye.** As soon as the locks are on, run `cvcheck.cjs` and read `drawn/model` per height: new row = old row + (drawn − model). The locks add about 3-11 px to the hull, so the number for the hull comes out smaller than the drawn outline. Do front, back and side in one build. (ren: 4-14 mm too wide everywhere, unseen for hours, mended in one build; the next check showed two rows narrowed too much.)

## 2. Where the hair grows: whorl, parting line, hairline
Front and back drawing both show "the point where all lines meet", one in front of the crown, one behind it. Both are right: **the whorl lies at the back of the crown, a parting line runs from it over the crown, down to one point of the hairline.** Hair with a parting is built like that, never from one point in front (then the back is a set of thin vertical strips and the crown an umbrella).
- Back leaves start at the whorl: `WB=['b',40,1483,-3]`.
- Side locks start along the line, his left ones and his right ones, each reaching 4 px over it: `PL=(z,s)=>['p',...Hu.at([x0-4*s,y,z],-5)]`. Spacing 20-25 px, first half width 10-13. The roots dip 5 px under the hull: from both sides that makes a valley. Roots on top of the hull show an open end; `F.strand` pushes the first ring under the cap by itself.
- Front locks start **on the skin at the hairline point** (`F.hullZ`), rise and arch over to both sides. They do not hang down from the crown over a round hole. Root starts as a point (`w` .3) and dark, the shine begins where the lock turns over (`v:(p,t)=>t<.3?.15:…`).
- The hairline is a jagged line with two or three gaps between the first tufts, traced from the drawing, on a small mesh of its own just over the skin (ren: `HairRoot`), with a few flow lines that fan out from the hairline point. A smooth arc looks like a cap.
- Points on the crown: `T=(x,z,h)=>['p',...Hu.at([x,y,z],h)]`. Look from el 45 and 65, front and back: no dark flat patch of the cap between two groups. The triangle between whorl, parting line and the first side lock needs a small lock of its own.
- The parting is **calm ground plus one thin line**. Ground = a narrow strip over the root ends (`Part`), one step darker than the hair, nothing darker in the triangle beside it; every dark patch there reads as a diamond from above. On it, after `F.strandLines`, `F.partLine({x:z=>…,z:[front,back],color})`: one line that lies on the highest hair by itself.

**Layer on the skull.** The hull stands 25-35 px off the skull at the temples. Without hair that lies on the skull one looks under the lifted locks into the head. `['L',z,y,g]` / `['R',z,y,g]` = g px over the *skin* of his left / right side: 5-6 dark strands from the temple over the ear to the back, sideburns, one behind each ear down to the nape. On both sides, also where the drawing shows only one.

## 2b. Fringe and crown as one surface: `F.fringeShell`, `F.crownShell`

**The fringe of a rounded head is one surface with locks drawn on it, not a row of strands.** Inside a shell neighbouring locks share their edge down to the place where they part; below it each has a point of its own. The form is smooth from every side, the lines come from one picture whose cells run along the locks.
- **Shell**: fringes that lie close and round (straight, swept, parted) and a smooth crown.
- **Strands** (section 3): locks that lie *over* one another with air between them, everything that flicks out, all long hair at sides and back. Both mix: the side lock beside the fringe and the back hair stay strands.
- Side by side by hand the locks fail the same way each time: boards from the side (visor), roof tiles from above. Do not mend that lock by lock, change to the shell.

**What to read**
1. *Side drawing*: the hull (section 1). It limits the fringe: at most one layer (about 7 px on a head 215 px high) outside the hull plus the fullness at the brow. A wrong hull is a wrong profile; put it right first.
2. *Front drawing*, from her right to her left: `edges`, one list `[x,y]` per line between two locks, outer edges included, from the root down to **where the two locks part** (6-9 points). `tips`, one point per lock. n locks = n+1 edges = n tips. A lock half hidden by its neighbour: read only what shows, its tip beside the edge that covers it.
3. *Side drawing, only if the fringe ends beside a free forehead and shows locks there*: `corner:{edges:[[[f,y],…],…],tips:[[f,y],…]}`, f 1 = front of the fringe, 0 = forehead. Left out, the corner is closed by one lock of its own.

**Order**
```js
const fr={edges:[…],tips:[…]},cr={part:[x,zFront,zWhorl]};       // no parting: cr={}, all locks then run from the whorl
const pic=F.shellPicture({fringe:fr,crown:cr,side:2,base,tip,line}); // ONE picture for all; side = cells for strands beside it
F.strandCap(…); F.crownShell('ToShell',Hu,{...cr,pic}); F.fringeShell('FrShell',Hu,{...fr,pic}); /* strands */ 
F.strandLines(); pic.paint('SideL','side',0).paint('SideR','side',1,{flip:true});
```
Build with nothing but edges and tips, look at 0, 45, 90, -90 and at 45/45, 0/45, then `holes`. Only then touch an option:
- Profile: `curl:[y0,y1]` where the points begin to turn back and where they reach the face; `full` (4.5) more at the fullest place; `body` (10) thickness; `touch` (3) px over the skin at the points; `temple` (.5) flatter at the sides; `out:[[y,px],…]` = the whole profile read by hand, px over the skin. `bend:[px,…]` single points 1-3 px forward, so that the profile shows locks.
- Ends: `ends:[right,left]` 'corner' (free forehead), 'turn' (side hair beside it: wall down to the skin), 'under' (open, wholly hidden). Unset it goes by where the outer edge ends: beyond three quarters of the half width = 'turn'.
- Points: `{t:[x,y],l:[…],r:[…]}` instead of `[x,y]`, when the drawing shows how the free edges run; `lead` px the edge goes on before it bends.
- Crown: `edges` (5 lists `[z,y]` from the side drawing, front lock first), `roots`, `tips`, `whorl`; the default is four uneven locks a side, fitted to the hull. `melt:false` for short hair whose points are seen. The back hair must start at the whorl and lie over the rear edge.
- Picture: `root`, `shade`, `shine` come from `base` and `line`; `ring` = height of the light, `lineO`, `lightO`, `shadeO` strengths, `fine:{cell:[[u0,u1,y0,y1,k]]}` hairs of your own, `grad`, `tip:[[y,colour,opacity],…]`. Uneven edge lines are wanted: equal ones look like pleats.
All px scale with the head. Full example: `examples/kasumi/fringe.cjs` (tables only); swept over one eye: five strands of ren replaced by 4 edges and 3 tips.

**The round of a fringe seen from the side**: out from the hairline, fullest at the brow, points back to the skin. A fringe that comes down straight is wrong on nearly every character, however right it looks from the front; the front view hides it. Judge it at 90, -90 and 45 beside the side drawing before anybody sees the model.

## 3. Strands
`F.strand(name,Hu,{path,w,h,mat,…})`
- `path` = 6-10 points from the root to the tip, each read in the drawing where it is seen best: `['f',x,y,dh]` front, `['b',x,y,dh]` back (x as printed), `['l',z,y,dh]` / `['r',z,y,dh]` his left / right side, `['L',z,y,g]` / `['R',z,y,g]` over the skin, `['p',x,y,z]` a loose point in space. `dh` = px over the hull. A point `p` that lies inside the hull pulls the strand into the head: check it against the rows.
- `w` = half widths, one per path point, tip 0. **Both lists must be equally long** (else "non-finite geometry").
- `h` = layer. Lowest layer first (−9 nape, −4 middle, 0…5 upper), 1 px steps between neighbours.
- `fan:11` for all strands that start in the whorl: rings every 11° at the same distance from it, so that neighbours bend at the same places and the valleys do not wobble. `nt:5` = rings after that. Hold them out of thinning: `F.cfg.lean.w.unshift([/^(Fr|To|Ba|Si|Mi|Na)/,40])`. Few rings that stay beat many rings that get thinned. To save triangles: 6-9 instead of 40 changes nothing one sees. Tips that stand off need 3 more rings than the rest, else they are angular; `cols:2` pays for the rings on loose locks. Thinning weights by place: points that stand off 9, locks on the hull 7, nape 6.
- `taper:.2` (large) … `.12` (flick): the last part gets thinner evenly. Without it tips are thumbs.
- `under:.4` = from here on the strand has an underside, needed for every point that leaves the head. `inside` = its colour: only a little darker, else the flicks look like dark steps from behind.
- **`horn` for every point that leaves the head**: half thickness per path point (same length as `path`, 0 = as usual, about .8 × `w` on the last 4-7 points, 0 at the tip). The point is then a horn, about as thick as wide, and shows the same crescent from the front, the side and behind. A flat point is a blade from the side; a flat point turned with `twist` folds into notches. Give a flick 5-6 path points in space `p`, read in the drawing 5-7 px apart, and `nt` 9-13, `cols:2`.
- `plain:[left,right]` = no painted line and no outline on that side, for locks that belong together.
- `twist`, `twAt` turn the free end of a long sweep (at most 28°). Not for flicks. `high`, `sink` = height of the back, depth of the edges.
- `F.strandLines()` after all strands: lays the painted line of each strand into the visible valley, narrows strands that overlap too far, takes the outline hull from covered faces.

**What makes it look designed**
- Read each leaf in the drawing as two edges (left, right) at 6-8 heights: the middle of both is the path, half the distance the width (`wk:1`). Where a neighbour lies on top, let the leaf reach 8 px under it. Which leaf lies on top decides `h`: the drawn line that runs through belongs to the upper one.
- **A flick leaves the head along it, not across it.** Its last 6-9 points begin on the hull in front of the ear and drift away bit by bit (ren `ToA1`: x 99→137 while z runs 24 px behind the start to 87), thick at the base. Bent away in one place it is a horn stuck on the head. And check the dome above it first: is the hull at y 1450-1470 wider than the drawing, the flick stands on a corner. Hull there = drawn outline minus 8 (the strands add that).
- **Two flicks at the same height left and right are cat ears from 30-45° above**, the angle people look from most. Let one sweep backward and the other outward (z of its tip 30 px further forward).
- **No point aims straight at a viewer.** A flick that points exactly backward is a knob in the back view, one that points forward a knob in the front view. Let it start at the whorl and sweep sideways, so that front, side and back each show it as a curve.
- A lock that flicks up at the side must leave the head **outward** (x grows), not only backward; else the front view shows a blunt lump instead of a point.
- Different sizes. Three big back tufts instead of six equal ones; big, small, big. Equal strips are an umbrella.
- Flicks are slim, asymmetrical, lean backward, and stand where the drawing breaks the outline. A row of equal hooks is a comb.
- A fringe over one eye is 3-4 blades of their own with **skin showing between their points**, not one curtain; but no gap in front of the hidden eye.
- **The points at the back are read in the SIDE drawing.** The back drawing gives x and y of a point, only the side drawing tells how far it stands off. Put `side:-75,1375,260` beside the back of the model: the outline goes in steps, one point turns out, the next lies back on the head, the next turns out. Three or four of the back leaves get their last 3 points as `p` with the z of the side drawing (12-28 px off the hull), the others end close to the head (`dh` 4-9). All leaves hanging straight down give a curtain with needles in the profile, however good the back view is. Seen from behind the points must keep going down (no last point that rises): else one sees a knob.
- **Nape: one sheet with a cut edge, `F.hairHem(name,Hu,{fins,h,top,bulge,mat,inside})`, never a row of single locks.** Single locks leave a gap, a step or a stripe from some side whichever way they are moved. `fins` go round from his left ear over the back to the right ear, each `{l,r,tip}`: two notches and a point, neighbours share the notch, all as `['p',x,y,z]`. Notches and points at the back are read in the back drawing (y 1282 and 1260 at ren), those beside the neck in the side drawing. The way to the tip comes by itself; do not set points in between (`m`) unless you must.
  - The sheet itself keeps to the neck. **The points that stand off at the corner between side and back are locks of their own over it, `F.blade`** (next point). One broad fin that turns round the corner twists and folds.
  - Fins beside the neck: `rise` 4.5, `deep` 5, `w:[1,.65]`. From 35° one sees them edge-on; thin at the root they look like beads on a string.
  - `back:[l,r]` leans the sheet back towards its top (0 is right when the front edge runs straight up behind the ear). `wall:.4` closes the space between the skin behind the ear and the edge of the sheet; `tuck:-4.5` dips the top edge under the cap.
  - `wallMat` = colour of that closing wall: between the two hair tones. In the lining colour it is a dark slot behind the ear.
  - The front edge beside the ear: first notch at the back rim of the ear (z), `back` near 0 (ren `[.08,.03]`). Leaning back it leaves a wedge of bare skin, leaning forward it covers the rim. Judge it at exactly 90 and at 120.
  - `top` lies well under the locks above, `bulge` 4-5 keeps the skull from coming through between two rows.
  - Thinning: only the points need care, `[/^NapeHem$/,p=>p[1]<1306?40:6]`. About 350 triangles for the whole nape.
  - Look at 0° (solid beside the neck, as in the drawing), 90, ±120, 150, 180, and at 35/35 and -35/35.
- **The nape is three layers that end one above the other**, never several points at the same height: upper leaves (longest in the middle), then the sheet, whose own point is the lowest one, and over it two single hooks a side that turn outward. Only the hooks form the outline; the sheet stays close to the neck so that **background shows between them**, as in the drawing. Points doubled up beside the neck look like a rosette.
- **A flick that turns up: `F.hook(name,Hu,s,[A,B,C,D],w,{mat,inside})`** = `F.blade` along one Bézier curve: A under the hair, B and C the handles, D the point (ren, per side: `[56,1336,-66] [62,1312,-78] [60,1288,-81] [74,1290,-93]`, w 6.4). A curve through hand-set points has a corner somewhere; this one cannot. The drawn sickle comes from C lying lower than D.
- **Small clean points: `F.blade(name,Hu,{path,w,thick,under,face,mat,inside})`** (in front of the ear, at the corner of the nape, any lock shorter than about 40 px). A closed prism with rings only at your 4-5 points, about 28 triangles. `F.strand` with its many rings frays in a short bend. First point 12 px under the hull (hidden), last ones as `p`. `face` = direction in which the broad side looks: outwards and back for the nape.
- **The three points of the nape are the same three in the front, side and back drawing.** Write one table: x,y from front and back, z from the side drawing (ren: (72,1287,-87) (60,1273,-93) (50,1260,-83)). Two points within 6 px of each other in one view read as a split end: put them exactly behind one another or 10 px apart.
- **The fringe lies on the skin.** Points in front of the face are given over the skin, `SK(x,y,g)=['p',x,y,F.hullZ(x,y)+g]` with g 6-14, never over the round hull: the hull stands 25 px off beside the eye, and from the side the fringe is then a visor. The dark layer under it (`FrU`) reaches as far forward as the fringe, else the white of the hidden eye shows through a slit from the side. Its `inside` is only one step darker than the hair; darker, the undersides are dark loops from 65° at the side.
- **Where fringe and ear meet**: the tip of the fringe is laid close to the skin (`L` points) and tapers *over* the ear, so that the ear shows from the front as in the drawing. One dark lock behind each ear (`BeE`), else background shows between ear and outer hair. The lock beside the free eye sits far enough back that half the iris shows at exactly 90° on that side.
- **Every root lies under another lock.** Look at 100, 120, 135, 160 on both sides: a square cut-off top beside the ear means that the root ends in the open.
- The nape is a calm dark mass, line only at the points (`F.strandMat({…,lineAt:[.68,.14]})`).
- Two sideburns in front of the ear; the fringe layer ends at the ear, not in front of it and not behind it. Fit the hair **after** the ear is where it belongs (head-hair.md, Human ears).

**Where two locks meet**
- A lock is wholly above its neighbour or ends under it. A flick that dips into the next lock shows as a loose splinter; a thin tip that runs past the neighbour as a needle: raise it or stop it earlier.
- Two neighbours never swap which one lies on top along their way: that is a zigzag notch in the edge.
- A dark spot between two locks: widen the lower **lock** under its neighbour. Do not enlarge the dark layer below, it comes out somewhere else as a blot.
- A lock that starts under another one gets no shine at its root (`v:(p,t)=>…`), else a bright sliver looks out.
- The strip along the parting lies deep (−4.6) and dark: it must read as a groove, not as a plank.
- Not sure which part it is? `PARTS='^(Si|To)' node S/full.cjs --no-review slug` paints every matching part in a colour of its own and prints the names. One look saves five guesses. Build again without it.

## 4. Colour and line: soft
`const mat=F.strandMat({base,root,tip,shade,line,shine,edge,edgeW:.022,lineO:.38})`
- **The line of the hair is the hair colour one step darker** (ren: hair `#87414c`, line `#5b2832`), never near-black, and about half as wide as on clothes: `lineW:.6` for strands and ahoge, and the same colour as `lines` of the hair in `full.cjs`. With dark thick lines every strand is a board and the hair looks stiff; users see that at once.
- **Shadow under the upper lock**: `fallO` (.72 hair, .25 nape). `F.strandLines` finds which side of a strand lies under a neighbour and gives that side the half of the picture with a cel shadow. Without it the locks melt into one lump, however good the form.
- Dark places of the drawing under a sweep are a layer of its own in the dark material (ren: `FrU`, temple strands), not shade.
- `root` only a little darker than `base`. One ring of shine for the whole head: `v` = height on the head, not the length of the strand.
- The hair gets a picture sheet of its own (`F.cfg.hairSheet`, set by `F.strandMat`). In a shared sheet, faces seen edge-on read the smallest copy of it, the average of skin and white cloth, and light hairs appear in dark hair from afar.

## 5. Nobody looks into the head
`node S/zoom.cjs --out x.png <slug> az,el,x,y,z,span,holes …` = clay, pink wherever one looks at the back of a surface. At least 16 directions, also from below (el -25) and el 40; no pink on the head. `node S/probe.cjs <slug> az,el,x,y,z,span fx,fy` names the parts at one spot of such a picture. The cap has a wall from its rim to the skull (`close`, on by default): hold it out of thinning (`[/^Cap$/,p=>p[1]<1345?3:.6]`).

## Faults
| seen | cause | fix |
|---|---|---|
| fringe a visor or a row of boards from the side | single locks, each with its own surface | `F.fringeShell` |
| roof tiles, steps on the crown | strands laid over one another there | `F.crownShell` |
| fringe hangs straight in profile, points stand off the face | no way back to the skin | `curl`, `touch`; check at ±90 beside side.png |
| knee above the forehead in profile | hull too far out in front, or `out` read too high | rows of the hull from the side drawing |
| lines and light smeared at the temples | picture printed from the front | cells along the locks (`pic`, `pic.paint` for strands) |
| hair of one part suddenly blurred | more than six large pictures | one `shellPicture` for fringe, crown and side locks |
| one looks between fringe and forehead | end 'under' with nothing over it | 'turn' or 'corner' |
| small hook at a point | tip read outside its two edges, or `lead` too long | tip between the edges, `lead` smaller |
| dirty grey roots on white hair, chalky light on dark hair | colours mixed by share | leave `root`, `shade`, `shine` to the default |
| one side of the head fuller than the other | drawn outline traced as it is | `F.hairHull` evens it out up to 3 px; above that see section 1 |
| black diamonds or dashes between strands | outline hull of an underside pokes through the neighbour | keep the hull only on whole runs that hang free (`F.strandLines` does it) |
| light hairs in dark hair, only from afar | edge-on faces read the average of the sheet | own hair sheet, narrow uv at narrow places |
| valleys wobble | rings of neighbours at different heights | `fan` for all, no thinning (`lean.w` 40) |
| thumbs instead of points | width drops only on the last ring | `taper` |
| helmet | hull traced from the drawn outline | hull = skull + thickness |
| comb, umbrella | equal sizes, equal spacing | fewer, different, unevenly placed |
| dark steps from behind | `inside` too dark | one step darker than the hair |
| stiff, board-like hair | line too dark or too thick | section 4 |
| one lump instead of locks | no shadow of the upper on the lower lock; no dark layer under sweeps | `fallO`, dark layer |
| back = thin vertical strips | all hair starts at a point in front | whorl at the back, parting line (section 2) |
| hairline a smooth round arc | locks hang from the crown over a hole | front locks start at the hairline point, jagged hairline mesh |
| inside of the head at the temple | nothing between hull and skull | strands on the skull with `L` / `R` |
| dark flat patch on the crown | gap between the group of the whorl and the group of the parting | wider roots, one more lock from the line |
| points split into needles, line doubled at the tip | corners of the last ring have different normals, the outline hull opens there | one common normal for the tip (`F.strand` does it) |
| knob or cashew where a flick should be | flat point with `twist`, or seen end-on | `horn`; let z run on at the tip, so that it is a point from the side too |
| background shows between neck and back hair, stripes or steps at the nape | nape made of single locks | one sheet, `F.hairHem` |
| tip twisted or knotted where it leaves the head | normal taken from the surface under it, flips as soon as the tip runs along that normal | keep the width direction, let the normal turn with the path (built into `F.hairHem`) |
| two points of the outline beside one point of the hair | the outline hull is open on the inner side, or the normal of the tip looks sideways | points closed all round, both sides of an edge share one normal, normal of the tip along the hair (built into `F.blade`, `F.hairHem`, `F.strand`) |
| slits and holes in a bent lock, on one side of the head only | winding decided face by face from the normals | one winding for the whole piece |
| fringe like the peak of a cap from the side | path over the hull instead of over the skin | `SK` points, section 3 |
| flakes in front of the ear, frayed small tips | `F.strand` with many rings on a short lock | `F.blade` |
| a short dark dash at the end of a valley | the outline of the upper lock stops and starts again | take the outline (`nl`) off the last stretch |
| inner side comes through the outer one | inner face flat, outer one hollow | inner side 2 px further in, along the same direction for shared points |
| straight cut block at the nape | cap lies above the valleys | `h` of the cap lower there |
| loose splinter on top of a sweep | a flick dips into its neighbour | "Where two locks meet" |
| zigzag notch in the edge of the fringe | two locks swap which lies on top | one `h` order along the whole edge |
| short thick dashes, broken line or a diamond of the other lock between two locks | their edges lie within 1 px of each other and swap after thinning | upper lock 2 px and more above the lower one along the whole common edge; `probe.cjs` prints both depths |
| dark diamonds on the crown | several dark strips and gaps beside the parting | calm ground, `F.partLine` |
| pair of horns or cat ears from above | equal flicks on both sides, tips rising and running back | section 3: along the head, one back, one outward |
| knob in the middle of the back or front | a point aims at the viewer | sweep it sideways |
| rosette of points beside the neck | corner fins and single hooks at one height | three layers, section 3 |
| sheet of the nape bulges over the hooks | (old builds) its upper rows were pushed away from the middle of the head, which carries points near the neck far down | now pushed sideways at their own height; copy the present strand.cjs |
| pink dots at roots | root stands on the hull, open end | start at h -5 |
| cut-off lump at the temple in the front view | tip runs backward behind the head | let the tip go outward |
