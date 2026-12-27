# Head, eyes, hair, ears, tail

## Head
`F.head({top,chin,w,d:1.2,cz:0,jaw:.75,skin,line:[[y,z],…],eyeT,noseT,cheek:0})`
- `top` = crown of the **skull** (4-8 px under the hair), `w` = half width at the cheeks without hair, `jaw` 0 pointed … 1 broad.
- `eyeT`, `noseT`: height of eye and nose, 0 chin … 1 crown. Tune the profile with `nose`, `bridge`, `socket`, `brow`.
- **`line` = the profile, `under` = the underside of the chin, both traced by a tool:** `node S/profile.cjs <slug> <y of the bridge> --check` follows the inked outline in side.png and prints them ready to paste; `--front-chin y --mouth y` when the chin sits lower in the front drawing. Look at the check picture, then **leave the line as it is.** Rounding or sharpening it by taste brought four complaints in a row ("chin juts out", "heavy", "too pointed", "why not simply the drawn outline?"). Without a traced line the profile is one smooth bulge and the character looks like nobody. `noseW` (.19; .28 for a big nose) = width of the nose ridge: raise it when a short line appears beside the nose at 45°.
- **The profile is held by a check, not by good intentions.** `profile.cjs` also prints `F.profileRef={from,to,chin,mouth,notch}`: put it into the character file, and beside it `F.frontRef=[[y,half width],…]`, 8-12 heights read in the front drawing. `facecheck.cjs` then measures the finished skin in one run from the side (≤ 1.5 % of the face width off the inked line), from the front (≤ 2 %) and from 20, 35, 50° above (no hollow in the edge, chin angle). A FAIL is not shown to anybody. Give all three heights `--front-chin --mouth --notch`: with the wrong ones the lips and the chin land up to 5 px too high.
- **Never mend the face for one view.** Complaint about the chin from above → somebody makes the middle line fuller → from the side the chin stands 11 mm too far forward (ren, about the 15th complaint about a chin; the from-above view had not even become better by it: chin angle 106° before, 109° with the drawn line). `base` of `F.lowerFace` is the drawn line without nose and lips; what one sees from above is changed with `a`, `b` and `edge` only.
- `wedge` (0…1, about .6) = how much the face narrows toward the front seen from above, `jawline` = how clearly the jaw edge shows, `temple:{d,x,y,f}` = how far the forehead falls back at the sides, `f(|x|,y)` px: positive = back, negative = out. The forehead stays round (see Hair, step 1).
- **Head too far back on the neck?** Front views hide it. Compare a side pair of the whole figure; `full({headForward:18})` moves head, hair and ears forward as one piece after building. Side pairs then show the model shifted by that much: count it out.
- Between the brows there is no dent. The fringe hides the forehead in most side drawings, so the traced line ends on the bridge; from there `F.head` carries it on in one rise to the fullest point of the forehead. Do not trace the fringe as forehead. Check clay at 0, 30, 60, 90°; `facecheck` measures it ("dent between the brows"). `brow` (±.03) moves the forehead forward or back.
- The chin is one rounded cap; traced points only shape the profile. `chinT` (.042) where the cap starts, `chinRound` [.42,.16] how round it is. Check it from below, 45° and the front in clay: one smooth curve, no steps.
- **The head is a round shell, not a wedge: always give `plan` and `outline`.** The older way (without `plan`) spreads the depth of nose and mouth over the whole width: cut at nose height the face is a beak, and from diagonally above it is a triangle ("the face is too pointed").
  ```js
  outline:[[1213,14.5],[1216,21],[1220,28.5],[1225,37.5],[1230,45.5],[1235,52.2],[1240,57.3],[1245,61],[1250,63.8],[1255,66]], // [y, half width] read from a zoomed front grid, chin to the lowest point the hair leaves free
  plan:{exp:2.35,jaw:.8,cheek:.8,chin:.12,eye:.55,socket:.15,socketX:.47,socketW:.28,nose:.15,lips:.2},brow:.07
  ```
  `exp` 2 = ellipse, more = fuller cheeks · `jaw` = extra fullness between chin and cheek (U instead of V), `cheek` its share up at the cheeks: fullest **just over the tip** of the chin; fuller higher up than at the tip makes a knob, 1/1 a square chin · `chin` = rest of the old point · `eye` = the eyes look forward: on a plain round arc their outer corners lie far back and rise when seen from above, and the look turns angry · `socket`, `socketX`, `socketW` = eyes a step behind the bridge of the nose; without it the far eye sticks out at 70° · `nose`, `lips` = half width of what stands out in the middle · `brow` = fuller forehead (facecheck "dent between the brows").
  Without `line` a plain default profile stands in (new.cjs starts that way); trace the real one next. Judge in this order: cuts in `shapecheck` (full arcs, never a V), clay at 0/30 and 45/30, then with hair and colour.
- **A lean or adult face needs a real edge of the jaw: `plan.edge`, `plan.floor`.** Without it the cheek melts into the neck, and from 30 to 65° the contour runs in one straight line from ear to chin ("this does not look like a professional made it").
  ```js
  plan:{edge:[[1270,53],[1273,42],[1277,27],[1282,11],[1288,-3],[1296,-14],[1306,-21],[1316,-25],[1322,-26]], // [y, z] of the widest place of every level cut: the jaw line of the SIDE drawing
        floor:[[1270,53],[1271,38],[1273,24],[1276,14],[1281,4],[1288,-6],[1298,-18],[1310,-32],[1322,-45]], // [y, z] of the centre line of the underside, chin to neck
        edgeTop:[1314,1336], …} // between these heights the edge fades out into the cheek
  ```
  Read the edge in a `side:` pair, never by feeling: it leaves the chin **nearly level**, turns below the cheek (the angle of the jaw) and climbs steeply to the ear lobe. A straight ramp at 27° was wrong by 20 px at the turn. Face widths stay exactly as in the front drawing: do not widen the jaw or push the chin back to "soften" it.
  The neck must be narrower than the jaw above it, also at its front corners, else the line of the jaw disappears there: check front and 45°; compare the front of the neck with the side drawing too (`neck` and `head` joint z), keep `join` small (`{reach:1.1,drop:.3}`). Shade below the edge: `F.jawShade({low,high})` after `F.body`.
  From above the jaw must read as one curve that gets **steadily steeper** from chin to ear; a half-way kink is a wedge. Read it at 0/25, 0/40, 0/55 with the **whole chin in the picture**: these are the angles in which people look at an avatar and where most complaints came from. A level cut that is square near the tip makes a knob on the chin.
  `plan.facet` = soft plane from cheekbone to chin, `plan.dome` = roundness of the crown.
  Judge the bald head first (no hair, no clothes): 0, -30, -45, -65, -90, 0/25, 0/40, colour and clay, beside the side drawing.
- **Neck and head are one skin.** A neck that is only a post pushed into the skull shows a hard ring and a jump in colour as soon as somebody looks from below or behind. In finished avatars it widens upward and runs into the underside of the jaw and the back of the skull, and the shade under the chin fades out along it. `F.body` builds this join by itself (`F.neckJoin`, part `NeckJoin`; call `F.head` first and do not hide the tag `neck`). Settings: `join:{reach:2.3,drop:.55,shade}`. Check without hair from below, and with `zoom.cjs --pose headup|headdown|headturn|headtilt`.
- `cheek:0` for flat anime cheeks. Look at 45°: the outline from eye to chin must be as calm as in the drawing, no ball.
- `profile:[y0,y1]` is the automatic way, for quick drafts. It reads nose tip, bridge and depth from the side drawing between two heights **where only bare skin is visible** (not a fringe tip, not a hat).
- `raw:true` follows the side drawing freely: only for muzzles and beaks.

`F.faceArt(polygon)` takes nose, blush and brows out of the drawing: draw the polygon round them and **clear of every hair strand**, 4 px or more from a fringe tip (otherwise a faint smudge stays on the skin between the eyes); what is hidden by hair is drawn with `F.faceSvg(code)`, `F.blush(x,y,rx,ry)`.

## Eyes: never painted on
`F.eyes` cuts a hole in the face and builds a white socket, a flat iris on its own bone, a highlight in front, a solid lash and lids that really close.
1. `node S/grid.cjs <slug> -130 130 <chin> <brow>`; read the eye on +X.
2. `top` = lower edge of the lash, inner to outer corner. `bottom` = lower lid. The opening must be convex.
3. `iris:{x,y,rx,ry,mat}`: the **whole** iris, even the part under the lid. Draw it as `F.svg` with flat shapes copied from the drawing (dark ring, band, light area, glow, pupil); `F.irisMat({...})` for simple ones.
   **Always the complete iris.** `gap` = air to the lid, `dish` = how much it is hollow, `tilt` (.86) = it leans with the face. Behind the lids the wall first runs up behind the skin (`pocket`), so from below the iris goes on under the lid instead of being cut. Too deep in the socket the eye looks dead at 45°: `facecheck` allows 30 mm depth range.
4. `lash:{color,out,shape}`: the complete drawn lash as one closed outline with every point at both corners. This decides the character of the gaze: 20+ points are normal.
5. `shine:[[dx,dy,rx,ry]]`. `crease:{line:[[x,y],…],color,w,follow}` = the drawn fold over the eye, read from the grid: it leaves the picture and becomes a thin piece of its own that comes down with the lid (`{gap,color,w}` = parallel to the lid edge instead; `false` = the drawing has none). `lower` is painted on the skin and stays when the eye closes: leave it out.
   **How lashes move** (measured on finished avatars, VRoid and Seed-san; `F.eyes` does it, do not work against it):
   - The lash keeps its thickness in every look. A closed eye is one bold line, not a hairline. Every column rides on the lid edge under it and keeps its offset; it is never squashed or turned.
   - The outer corner, where the lids meet, is the pivot. The end of the outer tail stays there; only the middle and the inner end travel. `close:[yInner,sag,yOuter]` ends at the height of the tail end, almost flat.
   - The crease travels about three quarters of the way of the lid (`follow` .75).
   - Half-closed looks are small: 5-30 % of the eye height. `look:{angry:{in,out,low},sad:…,relaxed:…}`: angry lowers the inner end, sad the outer one, relaxed both, `low` lifts the lower lid.
   - Surprise opens the lid (`wide` .3) and makes the iris smaller (`small` .76); the lash goes up as a whole, the brows go up too. Eyes, brows and mouth must all say it: a round mouth alone is only the vowel "oh".
   - Brows are parts named `Brow…`, solid strips **on the skin of the forehead** (`z=F.on('Head')`), never laid over the hair: from any other angle they look projected on it. Drawings show brows through the fringe; a model shows them in the gaps. Open the gaps as drawn and put the brow low enough to be seen there. F.browLook moves them for every emotion.
6. `F.mouth({x,y,w,line,thick,open,ink,inner,tongue,teeth,smile,shapes})` (after `F.head` and `F.eyes`). The mouth is geometry of the face, as in finished avatars: a slit in the face mesh with an ink rim, a cavity with teeth and tongue behind it, and blendshapes (aa ih ou ee oh, happy, frown) that move those vertices and the jaw. **Never leave the drawn mouth in the texture and never lay a patch over it**: `F.mouth` fills the drawn line with the skin around it.
   - Closed mouth: `line` = the drawn line, right corner to left, 7-9 points; `thick` = `[[u,px]...]` its width, 0 where the drawing leaves a gap.
   - Mouth drawn open: `upper` and `lower` edges instead of `line`, `bare:{teeth,tongue}` = how much shows. That is then the resting shape.
   - **The smile belongs to the person.** `smile:'soft'` (lips closed, corners up; default for a closed mouth) or `'open'` (laughing with teeth; default for an open one), and `F.eyes({smile:[inner,rise,outer]})` low and flat for calm or sleepy people, high for lively ones. Tone down `shapes:{aa:{a,lo}}` for quiet people too.
   - **No edge under a shut eye.** The lids carry the face picture (`lidPic`, on by default): each point has the colour of the place it covers when shut. With one flat skin colour a pale half-moon shows under the eye in happy and blink wherever blush or shade is painted. Order: paint blush and shade AFTER `F.eyes`, else they are cut out with the drawn eye. Look at happy, blink and relaxed at 700 px.
   - Look at it: closed next to the drawing, every vowel, half weights (`@aa:.4`), 45°, from below, from the side: `zoom.cjs ... 45,0,0,1100,100,100@aa`. `F.mouthFolds` lists folded cells per shape; only 0 or slivers are fine.
   - `F.noseDot({x,y})` moves a drawn nose dot from the front drawing onto the tip of the modelled nose; front and side drawings often disagree by a few pixels, and the dot below the tip looks wrong from the side.
7. Large open eyes on a thin face: `d` of F.head up to 1.45, `eyeT` read from the drawing. If `lash.shape` already contains the lid fold, `crease:{gap:-1}`.

8. Seen from above the lash is a shelf: `out` 1.5 is enough, more becomes a thick black band.

Check: `facecheck.cjs` ok; zoom at 0, 40, 75, 90 degrees; `--expr blink:1`, `blink:.5`, `happy:1`, `aa:1`. A sleepy eye has a flat lid that cuts the iris; copying that matters more than any detail of the iris.

## Hair
**First choice: [strands.md](strands.md)** (one hull; fringe and crown as one surface, strands at the sides and the nape); hair below the shoulder blades: [long-hair.md](long-hair.md). What follows is the older way (examples monaka and mashiro: long bobs with few drawn lines); its rules on roundness, comparing pairs and movement hold for both.

Hair is one round mass from which locks grow; not a helmet with things stuck on, not paper strips. Work in this order and look after every step. Most of the rounds on monaka were lost by drawing locks before the mass was round.

**1. Round head first.** `const V=F.hairVolume(rows,{exp:2.1,expF:1.4,clear:-9999,skull:{gap,top,low,n,crest}})`, rows `[y,xl,xr,zf,zb,zc]` from the whorl (tiny first row) to the lowest tips.
   - Widths from the front drawing, front and back depth from the side one. `zc` = depth where the head is **widest: behind the ears**, not in the middle.
   - `skull.n` = shape of the front half seen from above, a number or `n(y)`: 2 is round, 1 a wedge. Monaka: 1.95 at the crown, 1.84 at the forehead, 1.64 and 1.38 further down, 1.15 beside the eyes, where hair hugs the temple. **Below 1.5 at the forehead the head is a triangle from above and everybody sees that "the roundness is missing", also from the front.** `gap` = thickness of the hair over the skin by |x|: about 14 px in the middle, 10 at the temple.
   - The forehead under it must be round too (`F.head` `temple.f` with negative values pushes it out), else the fringe stands off like a visor.
   - The side drawing often shows a flatter head than the front one needs. **Roundness wins, then the front drawing, then side depths.** Tell the user what stands further forward than drawn.
   - First rows nearly flat (`[1400,-3,3..],[1399,-34,34..],[1396,-58,58..]`), else the head ends in a point.
   - **Never fill both silhouettes with one solid.** A body that reaches the outline of the front drawing and of the side drawing everywhere is the largest one possible: from diagonally above it is a turnip on a narrow face. The mass is skull + thickness (ren: skull ±70, mass about ±100, drawn outline ±117); only loose tips that **start inside the mass** reach the drawn outline. Too slim is as wrong: then the tips stand off like the legs of an insect. Compare two or three widths side by side in `front:`, 0/25, 0/40 and -30/30.
   - Squeezing finished hair (see the end of examples/ren/hair.cjs): corner objects can be shared by two faces; keep a Set of those already moved, or the surface tears.
   - Look before going on, with only the smooth mass: from **straight above** (`0,85,0,<top>,0,480` in colour and `,clay`), 45°, side, back. Seen from above: an egg, no corner, no flat side, no dent beside the forehead.

**2. Movement.** `F.hairBones(V,{chains:[{name,az,root,tip},…]})`: 5-8 chains (front, sides, back). Azimuth 0 = front, 90 = +X, 180 = back. The crown stays on the head bone.

**3. Colour.** `const paint=F.hairPaint(V,{base,tip,shade,mid,band:[y0,y1],arc,blocks,shadows,strokes,tone})`: one cloth for the whole head, so the light band runs on over all locks. `tone` = height of the tips, the same for all locks. `strokes` = soft shade painted beside a line (`w:0`). `F.cfg.shades={hair:[.975,.94,.9]}` keeps the toon shade light: big brown shade areas make the head look faceted.

**4. Smooth cap.** `F.hairMass('Hair',V,{paint,hem,under,ao:false,locks:[]})`. `hem(azimuth)` = where the smooth base ends: above the brows in front; at the side and back only about 25 px above the tips, so that no hole shows between two locks.

**5. Locks: smooth shapes without a line of their own.** `{n:'S1',l:[[x,y]…],r:[[x,y]…],view:'front'|'side'|'back',pair:1,…}` = left and right edge exactly as drawn, root (at the whorl) to a shared tip. Options that work together:
```js
const cl={rim:false,ao:false,fine:3,lap:0,fall:false,nt:18,nu:3,dense:1.25,drop:5.5,rise:[.1,.45],sink:1,bulge:2.5,thick:5,from:.66,curl:14,curlAt:.66};
```
   - `rim:false` = a thin lens without outline, `fine` = thinning keeps the traced edge, `ao:false` = no contact shade (on locks it turns into brown blotches), `curl` = tip bends in to the neck or face, `skin` = px the tip keeps over the face.
   - Neighbours use the **same line** for their common edge: store it in a constant. Smooth curves of 5-9 points; three points make a stick.
   - **Every lock ends in ONE clean point.** Both edges and both lines run into it in one bend. A drawing often has a small flick or double line at the tip; copied literally it looks like a kinked, frayed end in 3D.
   - Uneven widths. Which lines exist decides the drawing: count them and make only those.
   - A line that is seen from the front and from the side (parting line round the head to the side lock) is **one** 3D line: take the front arc, turn its points into depths with `V.at(V.azOf(x,y),V.sAt(y))[2]`, and go on from there with the side drawing.
   - `drop`, `line0` (share of the lock without an outline at the root): raise them when short stray lines appear beside the parting.

**6. Lines are ink, laid on last.** `F.hairInk('FrInk',V,[{view,p:[[x,y]…],w:2.2,taper:[.12,.3],both:1}],{on:/^(Hair$|Fr)/,up:.5,fine:3.5})`: tapered ribbons on whatever hair lies on top there. One line runs from the parting to the tip without a break, thick in the middle, thin at both ends, as a pen does it. Outlines of single locks cannot do this: they break wherever a lock sinks into the mass.
   - Call it after all hair parts. `on` = names of the parts it may lie on. `up` = height above them: .5 in front, 1.8 at side and back, where the surface is thinned more; lines with gaps = `up` too small.
   - Soft shade beside a line: a second call with wide pale strips (`w:6,base:'#f3d6b2',c:'#dfb88d',up:.7`). The fringe's shadow on the forehead the same way, `on:/^Head$/,bone:'head'`, a darker skin tone.

**7. Dark layer** `under:{mat,inside,rim:false,ao:false,a:[72,288],n,tips,from,lift:-20,full}`: fills the space beside the neck. Only a little darker than the hair: a dark one shows as brown holes between the locks. If background shows between neck and hair from the front, raise `full` (.95). Do not widen `a` toward the front.
**8. Loose strands** `F.lock(name,pts,widths,{soft:true,bone:F.hairW})`: thick in the middle, fine tip, both ends inside the mass.

**Compare SIDE and BACK pairs from the second round on**, not at the end: `zoom.cjs … side:0,1250,420 back:0,1250,420`. A head that is right only from the front was the longest list of complaints.
Fringe in profile: one outward arc from the crown to the tip, no dent, no S, **and the last part curls back in to the face**: fullest at the brow, points near the skin. Straight hanging points are a curtain or a visor. `haircheck` measures it; look at 90, -90 and 45. Hairpins and sticks: everything that is one rigid thing in reality lies on **one straight line** (take two points on the hair and put balls and stick on the line through them).
Tied hair: the locks run from the hairline **into** the tie; the tail is a second set starting there with its own volume and chains. Long hair: the same as the bob, down to the drawn length, 3-4 chain links.
Older way: locks with their own outline (`rim` on), `sink` 0 = line at the edge, 3-5 = melted in, `lift` = layer height. Quicker, but the lines break up; good enough for short tufts.

**Short messy hair.** A hugging mass with a high `hem`, front locks as drawn, and 15-30 tufts `F.hairFlick(name,az,tipY,{out,w,len,turn})` in `locks`: their tips leave the head and turn up. Most of them where the drawn outline has points; nape tufts in a darker paint. Locks beside the eye go on a second, narrower volume (`on:Vc`), otherwise they hide the eye from the side. `pair:1` does not work with `view:'side'`: write both sides.

**Solid locks with their own line** (mashiro: pale hair, few drawn lines; quicker than ink ribbons and holds up from every side). Each lock runs from the whorl to its tip with `rim` on, `whorlDip:-.5`, `fineTip:true`, `nblend:.95`, `lap:0`, `ao:false`.
- All locks start in **one** whorl. Two partings, or roots pushed off the crown, are seen at once from above.
- Twenty tips meeting there draw a black star: set `nl` on faces within about 24 px of the whorl (last lines of mashiro/full.cjs), and lower the skull a little under it so that no skin shows.
- `skin` works only over the face; elsewhere it would press both sides of a lock together (black dots).
- A lock over the cheek needs many rows (`nt:36`) and a smooth lower edge, else its corner looks bitten off.
- Pale hair: outline a mid grey-brown, shade colour light (`[.965,.95,.945]`), else the toon border looks ragged.

**Short hair with sweeps and flicks** (example ren: parting, fringe over one eye, side sweeps, turned-up tips).
- Edges are lists of `[azimuth,y]`: the part up to |x| of about 72 from the front drawing, the part behind z of about 20 from the side drawing. The two are joined by **shape**: a line of the front continues in the line of the side that lies nearest to it, not in the one with the same number.
- Front and side drawing often contradict each other in the height of one line (up to 45 px on ren). Copying the front alone gives level bands and a fringe like a blindfold in profile. **Meet in the middle: move the line about 10 px in front and let it fall slanting to the side line.** A bend hardly shows in front, level bands show at once from the side.
- One crescent = one lock whose own edge is the line. Extra crescents laid on top of locks give two sets of lines that cross at the side.
- Both temples need hair, also the one no drawing shows: a layer under the sweep that runs back to the ear and one tip in front of it.
- **Flicks: `F.flick(name,V,{o,i,z,d,nt,mat,view,root,bare})`.** Trace both edges `o` and `i` up to the same tip; rows lie closer at the tip. Hold them with `lean:{w:[[/^Flick/,30]]}`. Start those behind the ear behind it, else they come through the ear. `bare:.45` = no outline on the root, which seen from the side is a blade on edge and draws heavy bars.
- A tip that looks angular is mostly a coarse edge, not thinning: check with `DENSE=1`.
- **Holes:** look past the forehead at the far side (az 25, 35, 45) and between temple and side locks from the front. Hair has no back faces, so the sky shows. Close them with a small dark sheet from the skull to the inside of the lock (`HairGap` in ren/hair.cjs), its corners well inside the hair.
- `F.clump` = thick tuft along a path, for tips in front of the ear and the nape.

**Lines that kink.** An edge put together from the front and the side drawing has a corner where the two meet, and every kink shows as a zigzag from above. Smooth the points of the edge itself (examples/ren/hair.cjs, before `E0`), not only the ink on it; ink lines need a high weight in `lean.w` (13).
**Black blots in the hair** are the line hull of a lock that lies less than about 4 px under another one. Faces covered by another lock get `nl` (test at the end of examples/ren/hair.cjs). Do not switch off the line of the inner faces of a thin lock: the line at its edge comes from exactly those.
**Slivers over the ear** seen from the side are flicks that were drawn only for the front view. Leave them out and give the front view its fullness with one broad lock lying along the head.

## Hair that is only drawn aside
Before the first lock, follow every lock of the front drawing (fringe left and right of the parting, temple lock, side lock) into the side drawing and write into structure.md: root, way, tip, and whether both drawings can be the same lock.
- **Signs of a cheat**: in front the lock falls beside the eye, from the side the same lock runs back over the ear and the whole eye, brow and forehead are free; the lock is missing from the side; a tip points outward in front and backward at the side; the edge of the hair bends round the eye.
- **Not a cheat**: a pin, clip, braid or band holds the hair there, or it is tucked behind the ear, and the front drawing shows that too; or there is a real gap between fringe and side lock that both drawings show (monaka, mashiro), or both show the eye covered (ren).
- **What to build then**: x, y, length and tip from the front drawing. The depth comes from the head, not from the side drawing: the lock grows from the hairline at the parting, lies on the round of the forehead, passes the temple and falls down in front of the ear, close to the cheek. From the side drawing take only what cannot be a cheat: height and depth of the whole mass, length of the back, colour, direction of the lines behind the ear.
- **From 90° the outer part of the eye may be covered.** From the front both eyes stay as free as drawn: move the lock outward along the round of the head, do not lift it off or push it back.
- A flick that points outward in front is a tip that turns away from the cheek by one or two centimetres at the end of a falling lock. It is not a spike that stands out sideways or lies back over the ear.
- **Check** at 0, 35, 60, 90 and -35, -60, -90° beside each other: every lock is one calm curve from root to tip, falling, with no bend round the eye; the temple is covered; nothing sticks out like a thorn. Ask: would hair hang like this on a person who has just turned the head? If not, the drawing is wrong here, not the hair.
- The rows of `cvcheck` that differ for this reason go into `F.cvAccept` ("side drawing sweeps the hair aside to show the eye"), and the user is told. Do not mend them.
Example: kasumi's side sheet sweeps the temple hair back under the hair pin. Copied, the face lay bare from the ear to the nose at 35-60° and the tip stood out beside the eye like a thorn.

## Human ears
**Where: in the plane through the crown, parallel to the face.** The middle of the ear lies exactly under the crown (`F.H.cz`), measured the same on every good finished avatar; from the front of the face to the front of the ear there is about one third of the head height. Set `outline` and `center` from there. **Do not trace the depth from the side drawing**: illustrators put the ear too far back, and with it the angle of the jaw, the sideburn and the hairline all move back and the profile stops looking like a head. Height: top at the brow, lobe at the base of the nose. After that come the angle of the jaw (just in front of the lobe), the sideburn in front and the hairline behind the ear. `facecheck` reports an ear that is away from this plane. The normals at the root of the ear take over those of the head, else a dark ring shows there.
`F.ear({outline,root,center,flare,rim,shade,fold})` is the better one: a bowl with rim, inner fold and hollow. `outline` and `center` as [z,y] from the side drawing, `root:[top,bottom]` where it grows out of the head, `flare:[front,back]` how far it stands off. Look at it from the front, from behind and at 45 degrees.
`art:'<path …>'` draws hollow, fold and tragus as SVG in the coordinates of the side drawing: looks drawn, costs no triangles. `flare` about `[.27,.54]`; more than that reads as elf ears at 45°.
Older, flatter: `F.humanEar({outline:[[z,y],…],center:[z,y],x,flare,shade})`: outline from the side drawing, `x` = half width of the head there. Without ears a face with short hair looks unfinished.

## Animal ears
`F.furEar(name,{front,inner,back,rear,mat,rootMat,lining,deep,chain:true,tufts})`: four curves from the base to the shared tip = front rim, middle of the closed side, back of the ear, rear rim. Read x,y from the front, z from the side drawing. **Where the ear starts decides whether it looks grown or stuck on:** read the point where its inner edge meets the crown line, and the lowest point of its outer edge, in the front *and* the back drawing, and check them in pairs. The opening may face sideways. `tufts:[{p,w}]` = stacked small locks, deepest first; 5 good ones are better than 12. Let some of them cross the rim as drawn, by 5-15 px and not more: look from the side, where a long tuft lies across the back of the ear like a star.
Better than single tufts: `fluff:{loop:[[x,y,z]…],out:[x,y,z],bulge,core,mat}` = the whole patch of fur as one soft body with the drawn jagged outline: 25-35 points, two or three per flank of a tip, tips curved. x,y from the front, z from the side drawing. Compare the shape of its edge with the drawing in a pair, front and side.

**Hanging ears**: `F.lopEar(name,{…,thick:12,back:2})`: `back` = bulge of the rear side; without it the ear is a stick from the edge. They need their own chain and a collider at head and shoulder.

## Tail
`F.furTail(name,{path:[[x,y,z,r],…],clumps,colors,tipColor,white,tilt,shade})`: one brush, thick soon after the root, ending in a point. It grows out of the **tail-bone: the middle of the back, below the waist**, under the sash or between the ends of a back bow, and only then swings to the side. Never start it at the side of the hip because the front drawing shows it there. First points: one inside the body, then straight out to the back, then the curve (`[[-4,752,-48,15],[0,734,-82,19],[14,712,-114,29],[54,697,-158,53],…]`). Check from behind, from 150° and 205°, and sitting.
`clumps:[{a,s,w,len,out,gold}]` put fur points where the drawing breaks the outline (a: 0 = +X, 90 = viewer, 180 = −X, 270 = back; s: share of the length). Place most of them on the silhouette. Their normals point straight out on top and straight in below, so they get a line only on the silhouette; this is on purpose. For your own fur, feathers or leaf tips do the same, otherwise every tip facing the viewer draws a "^".

## Normals of the face, rim of the eye
- **Normals.** The toon shade follows the normals, not the form. The mesh round nose, mouth and sockets is cut and warped, its own normals give patches of shade as soon as the head turns or bends. The build therefore smooths them over .17 half head widths and makes both sides equal (`F.cfg.faceN={r:.17,k:1,sym:true}`, `false` = own normals). Nose, lips and sockets stay in the outline and in the painted shade of `F.faceFinish`. `cvcheck`, line "normals of the face": roughness up to 10 deg, left against right up to 4.5 deg. Look at `work/cv-<slug>/face_0_0-normal.png` too.
- **Rim.** `F.eyeRim()` right after `F.eyeSide()`, before the lash and `F.mouth`: the cheek carries the lower lid 6-14 px before the iris, a hole cut into a mask. It lays the rim 2 px before the iris, lets the skin run out softly into the cheek and takes the outline off the ring.
- **Thickness of the lid.** The skin-coloured wall between lid and white wears the face picture and the normals of the cheek; with a colour of its own it turned dark before the cheek did: dark circles.
- **Look** with the head bent down and tilted (`zoom.cjs --pose headdown`, `headtilt`) and at the eye from 90, 100, 110, 120 degrees. The neutral pose hides all three faults.

The shut lid takes the normals of the skin round the opening too (automatic; `VRM_LID_N=old` = before): with its own round normals a patch with an edge stood round the shut eye when the head bent. `F.eyeRim` moves `F.skinZ` as well, so `F.lineShell`, brows and fringe laid afterwards follow the sunk cheek. Look at blink and happy with the head bent, from 30 degrees below and 20 above.

**The iris stands upright.** From the side the middle of the iris is as far forward at its lower end as at its upper end, or a little further back; in twelve side drawings out of twelve. The lids lean (the cheek carries the lower lid forward); an iris that leans with them comes out over the lower lid and reads as an eye that falls out of its socket, worst at 90 to 110 degrees. `F.eyeSide({lean:0})` (default), then `F.eyeRim()` brings the lower lid back to it. `eyesidecheck.cjs` fails above +2.5 degrees. Compare the eye at 90 beside `side.png`, then 105.
