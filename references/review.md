# Review

## Checklist, every round
Open each picture at full size. Drawing and model side by side: `node S/zoom.cjs --out work/x.png <slug> front:… side:… back:…` (SKILL.md, step 5).

**Likeness** (front, then side, then back): same face at first sight? eye shape, lash points, height of the iris under the lid · proportion head : body, hand size · hair outline, number and place of the drawn lines, fringe tips · every item of structure.md present, right size, right side · colours next to each other.
**Construction** (clay, 45°, **straight above**, below): no flat cut-outs · crown closed and round, seen from the front · look up from below: chin and neck closed, nothing dark · sticks and pins straight · neck joins the collar · nose, mouth, chin in profile; iris set back behind the lash, not on the skin · garments have thickness · no specks, seams, double lines, scratches on the face at 3/4.
**Sense**: could a tailor sew each garment as you built it? does everything that grows on the body start at the right bone? is it still the same garment in the T-pose and with the arms down?
**Pose** (T, arms down, step, sit, arm up): shoulders and armpits · cloth does not stick out · nothing pokes through · ribbons lie on the lap · fingers.
**Expressions**: `node S/faces.cjs <slug>` puts all 18 standard VRM expressions on one sheet; make all of them and show the sheet to the user. Each must be recognised without its label. Then the eye alone from close up at blink .5 and 1, happy .5 and 1, sad, relaxed, angry, surprised. blink closes fully, half blink clean, smile without any leftover line or dot round the eye, all mouth shapes, seen from the front, 45° and the side; the mouth is geometry (nothing of the drawn mouth left in the texture); the smile suits the character; in the viewer press the expressions one after another, each must still work after the one before.
**After the optimizer**: same again, briefly.

**Always the whole head with the chin in the frame** when you judge the face, from el 0, 20, 35, 50, 65 at az 0, ±35, ±60. A crop that cuts the jaw hides the fault users name most often.
**Holes**: `…,holes` in zoom from 16 directions and more, head and clothes: no pink.
**Grey first**: the form has to stand beside a finished avatar in clay before colours, lines and patterns are worth any time.

Write "drawing has … / model has …", at least eight lines, before changing anything. Change the worst first. Two or three related changes per build, so that you know what did what.

## Fault → cause → fix
| fault | usual cause | fix |
|---|---|---|
| thigh comes up through the lap in a squat, sitting is fine | one hinge for the whole lap | `F.kneeSkirt` (several hinges and a lever); always test the squat, not only the chair |
| knee looks through the front of the skirt in a kick, on the inner side | the cloth in the middle still hangs half on the other leg | smaller `rig.split`, and a column of vertices exactly there |
| black squares at the corners of the pleats, pale skirt, leg lifted | normals of the hem also set on the cloth folded in | leave those faces their own normals (`foldInk:false`) |
| hem ends in torn points at the side when sitting | pleats as deep at the side as in front | `sideDepth` .2 |
| print blurred or sunk into the cloth | print as a texture, or as a part with weights of its own | `F.clothPrint` |
| looking into a shoe through its sole | `F.orient` over walls and bottom together | under side and top get their own direction, as in `F.loafer` |
| lips flat in profile, although the skin has them | the shell of the outline bridges the hollow between them | `F.lineShell({follow:[.9,.85],ridge:{y:[…],x:[…],mid:.4,sink:.9}})` as in examples/kasumi/face.cjs; compare at exactly 90 beside side.png |
| fringe straight or like a board from the side, tiles on the crown, one side of the head fuller | strands.md, sections 1 and 2b | `haircheck` names it before the user does |
| hair in sleeves, back or skirt, hair that swings on and on | long-hair.md, Movement | `pierce`, `settle` |
| **face pointed or triangular from diagonally above** | head built as a wedge, jaw narrower than drawn | `plan` + traced `outline` (head-hair.md); look at 45/20, 20/30, 0/30 |
| from diagonally above the head is a turnip or an inverted triangle, although the face is right | hair solid fills front and side silhouette at once | mass = skull + thickness, only tips reach the outline (head-hair.md, Hair, step 1) |
| straight line from ear to chin at 45°, jaw melts into the neck | no edge of the jaw, or a straight ramp | `plan.edge`, `plan.floor` traced in the side drawing |
| line of the jaw missing in front of the neck | neck as wide as the jaw above it, or join too big | narrow the front of the neck, `join:{reach:1.1,drop:.3}` |
| same complaint twice | the symptom was moved, not the cause | stop, look at the exact view at the size the user sees, name the cause in one sentence, only then change anything |
| angry look from above only | eyes wrapped round the head | `plan.eye` .55 |
| far eye sticks out, nose line broken at 70° | eyes as far forward as the bridge | `plan.socket` |
| knob or square end on the chin | fullness not highest just over the tip | `plan.jaw`, `cheek` |
| black star at the whorl | outlines of all roots meet | `nl` near the whorl |
| black dots along a lock | both sides pressed together | thickness ≥ 3 px, `skin` only over the face |
| fine printed lines on the face broken | points moved after printing | current full.cjs leaves the face print alone |
| thigh through the side of the skirt in a squat | cloth follows the twist of the leg | `rig.short` with its aim-only helper |
| black or dark patches in motion: soles, under a lifted hem, in the folds of a skirt, at a bent knee | one looks at the outline, a larger shell drawn from its inside, where the surface is missing or turned the wrong way | `hullcheck` shows every place in magenta. Soles and caps: give under side and top their own direction, never `F.orient` together with the walls. Linings: `twinBack`, `f.twin`. Two-sided cloth and folding faces are done by full.cjs |
| legs under the skirt thin as sticks | `under` begins at the sock | `under` from just below the knee; check with the leg poses of `weightcheck` |
| a leg kicked forward bares the standing leg behind | both halves of the back mixed over a wide middle | `rig:{back:{mix:.35}}` |
| only seen in a dance or squat, not in poses | no test in motion | `weightcheck`, `anim` |
| looks like a different character | lash outline, iris height, head width | re-trace with a zoomed grid; compare only the face until right |
| eye looks like a sticker | iris follows the skin, painted eye | F.eyes defaults; no old depth values |
| dent between the brows | traced profile let go above the bridge, forehead too far forward | end `line` on the bridge, `F.head` goes on from there; `brow` lower |
| faint smudge beside the eye or nose | fringe tip inside the `F.faceArt` polygon | move the polygon away from the hair |
| neck looks stuck into the head, ring or colour jump under the chin | no join between neck and head | `F.head` before `F.body`, neck not hidden, `join` not false; look from 30° below and behind |
| second mouth over a painted one, skin patch visible round the mouth | mouth left in the face picture | `F.mouth` with `line` or `upper`/`lower`: real slit, cavity, blendshapes |
| laughing smile on a calm character | default shapes | `smile:'soft'`, low `smile` arcs in `F.eyes`, smaller `shapes.aa` |
| speech or blink dead after a smile | expression override `block` with a trace of weight left | overrides are `blend`; players should set tiny weights to 0 |
| nose dot below the nose tip | front and side drawing differ | `F.noseDot({x,y})` |
| gap in the profile line at the mouth | the rim had no outline | ink rim belongs to the head part, both lips share one normal |
| scratch beside nose or mouth at 3/4 | outline on a small hollow | the head already leaves this out; own meshes: set `nl=true` on those faces |
| profile one smooth bulge, puffed cheeks | no traced profile | `F.head` `line`, `cheek:0` |
| line or dot stays round a closed or smiling eye | `lower` painted on the skin, drawn fold left in the picture | no `lower`; `crease:{line}` |
| lash gets thin, slides off the corner or breaks into steps when the eye closes | lash scaled or moved by its x position only | leave it to `F.eyes`; trace `lash.shape` with the tail down to the outer corner |
| brows look projected on the hair | brow strip laid over the fringe | on the skin, seen through the gaps of the fringe |
| gap between belt and the cloth under it | cloth ends at the belt's edge, or stands out further than the belt | `tuck:{edge}`; look from 45° above |
| surprise does not look surprised | only the mouth moves | `wide`, `small`, brows named `Brow…` |
| chin jagged | traced points used raw, flat closing disc | chin cap of `F.head`, fewer points under the mouth |
| dark hairs on the skin round the eyes, gaps in surprise | outline or open seams of thin cut triangles | current `F.eyes` closes the seams and leaves the outline out there |
| short line beside the nose at 45° | nose ridge too narrow | raise `noseW` |
| the natural roundness of the head is missing | front half of the hair is a wedge seen from above, forehead flat | look from straight above in clay; `skull.n` 1.8-1.95 at the forehead, `zc` behind the ears; round forehead; head-hair.md Hair step 1 |
| dent or hollow beside the forehead | volume pulled back to the side drawing's depth at the temple | round section wins over side depths |
| fringe stands off the forehead like a visor | forehead falls back too much, `gap` too large | forehead rounder, `gap` about 14 in the middle, 10 at the temple |
| fringe edge jagged, lines broken into dashes | outline of single locks on a coarse mesh | `rim:false`, `fine`, lines as `F.hairInk`; `up` larger where the line has gaps |
| skin or a black slit between two lifted locks above the ear | the strands on the skull run with a gap between them | one more strand in the gap, 1-2 px lower than its neighbours; look from -90 to -35 and 0-40° above |
| pink wedge at the side of the neck in the holes picture | a later step moved points of the ring along the wall that runs straight back, skin folds over | leave the points beyond 90 % of the half width alone |
| streaks under the chin from slightly below | the underside lies level, in the picture seen from the side it is one row of dots | `F.faceFinish({chinFlat:[half width, height, z from, colour]})` |
| a loose curl is a wire | width of the lock taken from its line in the drawing, or drawn flat | half widths 5-6.5 px in the middle, `flat` .7, tip .4 |
| background seen under a lock of the crown from 50° above | cap lies too low there | cap 2.5-4 px under the hull above the parting, 6.5 below |
| tips of the fringe look kinked or frayed | small flick of the drawing copied literally | one clean point per lock |
| brown blotches on locks | contact shade on thinned locks | `ao:false` on locks and cap |
| brown holes between side or back locks | cap ends too high, under layer too dark | `hem` about 25 px above the tips, under layer near the hair colour |
| short stray lines beside the parting | roots of the middle locks come out of the cap | `drop` 10, `line0` .65 |
| fold or step in colour on the cap | cap rows sheared, different `tone` | same `tone` everywhere, current `F.hairMass` |
| head sits too far back | joints read from the front only | side pair of the whole figure, `headForward` |
| chin juts, too heavy or too pointed | profile restyled by hand | `profile.cjs`, use the line as it is |
| iris cut off at the top, or dark deep eye at 45° | wall of the socket cuts it; iris too deep | current `F.eyes` (pocket), `gap`, `dish`; facecheck |
| wool looks like fish scales, fluff only painted, too fine | scallops in the texture on a flat body | few big lobes in the mesh, plain inside; compare clay with the drawing |
| fur in the ear looks like a star or leaves | single tufts | `fluff` loop traced from the drawing |
| brow or fringe shadow half gone | forehead changed after they were placed | put them on again: `z=F.on('Head')` + 5, ink `up` .8 |
| head ends in a point, no line on the crown | first rows of the volume too steep | flatter rows, `whorlDip` |
| ear looks stuck on | base read by guess | trace its first and last point, front and back |
| apron looks printed | no edge line, no cast shadow | `edgeLine`, `drop`, clothes.md |
| hair like a cage | lines too thick | `full({line:2})` |
| hair like a helmet | smooth base visible, too few locks from the whorl | raise `hem`, start locks at the whorl, give them different `lift` |
| hair like a comb | equal widths, too many lines | fewer, uneven locks; `sink` 3-5 where no line is drawn |
| background shows beside the neck | dark under layer too narrow or short | `under.full` .9, lower tips behind the neck |
| "^" marks on fur | outline on tips that face the viewer | normals straight out / in (F.furTail does it) |
| pale bead has no contour | it fell into the pale line group | `line:'a'` on it and its neighbours |
| cloth sticks out when sitting | bound to the thigh only | skirt rig, `bone:'skirt'` |
| ribbon sinks into the lap | chain radius smaller than the cloth is thick | `swing:{radius:.02}`, 'lap' colliders |
| legs stay apart or toes point outward in every animation | rest pose traced from the drawing | neutral T-pose: `restcheck`; own helpers aim with `F.jT` |
| shoes run into each other at rest | wide shoes, legs now straight | `cfg.apart` with the number from `restcheck` |
| shin comes through the skirt | rig too stiff, too narrow | clothes.md, Movement |
| sleeve = tube with a pouch in the cuff | outline copied, construction not understood | build the flat bag in the T-pose, do not trace it: `F.furisode`, clothes.md "Kimono sleeve" |
| shoulder square or pinched, dark wedge at the armpit | chest straight to upper arm; sleeve starts outside the body | `F.shoulderHelper`, sleeve begins inside the body |
| tail grows out of the hip | placed after the front drawing only | root at the tail-bone, head-hair.md "Tail" |
| hanging cloth disappears in the skirt with the arms down | sleeve hangs inside the arm's line | acceptable for a furisode; let its outer edge rest on capsules in the group 'skirt' |
| cloth snaps after the limb like a board | gravity and drag far too high | gravity .2-.3, drag .15-.2 |
| hem flips up in a quick move | short end links as loose as the first | stiffness .4-.5 on the end links |
| steps or dents in cloth when a limb moves | more than 4 bones on a vertex | fewer overlapping bones in the weight function |
| flower stretched when the arm is out | print follows sheared cloth | `rigid:true` |
| stripes kink, pattern breaks when the arm is out | share of hanging changes inside the pattern | same share over the whole decorated part, `rigid:'all'` |
| skirt flat like a board when sitting, no legs inside | side cloth turns with the thigh; legs deleted | thigh chain `rig.lap`, legs kept with `under`, clothes.md Movement |
| legs come through when sitting, but not in your own pictures | spring on colliders fails at a low frame rate | sitcheck row 2; carry the cloth with bones, clothes.md Movement |
| dark X at armpit or neck opening | outline on a small hollow | `nl=true` on those faces |
| dark slot in the closed end of an own mesh | cap wound the wrong way | reverse the cap triangles, or `F.orient` |
| skin through cloth | skin not deleted | `hide` in F.body, more `lift` |
| side view flat | depth guessed | side grid; hair as deep as wide |
| shards of cloth at sash or belt | layers closer than the thinning error | `clear` 6 for the tucked cloth, hold the upper layer more |
| dark dashes on hair or skin, only from afar | the texture is shrunk and a neighbour's colour runs in | `padOf` in full.cjs gives every place a wide border; own uv must stay inside its cell |
| flower half gone or cut when sitting | patch sinks into the thinned cloth | `skirt.paint` prints into the cloth itself |
| black slivers in pleats or on straps | outline of a thin layer comes through after thinning | no outline on fold strips (built in), hold the part more: `lean:{w:[[/^Strap/,3]]}` |
| beads and balls angular | thinned too far | `lean:{w:[[/^Bead/,2.6]]}` |
| scratches beside the mouth in sad or angry | outline on skin that folds | left out there by `F.mouth`; own faces: `nl=true` |
| one line too thick or thin | line class | `lineW` .6 / 1.4 |
| temple and side of the face bare at 35-60°, tip like a thorn beside the eye | side drawing copied, where the hair is swept aside only to show the eye | build the lock of the front drawing falling naturally: head-hair.md, "Hair that is only drawn aside" |
| fringe like a blindfold in profile, level bands | front lines carried round the head at one height | slant them between front and side drawing (head-hair.md) |
| sky seen inside the hair | no back faces | small dark sheet from skull to lock |
| muscles on a sleeve | folds mirrored front and back | few folds, front only |
| leg through the coat in walking | cloth hangs from the hips alone | a little thigh weight at the back, wider collider set back |
| dark triangles at a hem | normals pulled by the turned-in edge | own normals on the outside |
| brown or bright strip on a small part, only from afar | neighbour in the sheet runs in | margin in the picture and uv |
| old picture judged by mistake | output name used before | new name or number for every sheet; check the time |
| a fix changed something else | shared option or builder changed | look at all pictures, not only the zoom |

facecheck and silhouette numbers find gross faults only. .90 and more is normal for a good match; .95 with a wrong face is worthless.

## Reading cvcheck
`cvcheck.cjs` renders the model in the pose and place of each drawing, takes both silhouettes and compares. Lengths are millimetres of the finished avatar, limits are shares of the face width.
| line | what to do |
|---|---|
| **head outline** (13 directions, 0 = right in the picture, 90 = up, loose locks taken off first) | FAIL from about 4 % of the face width over two neighbouring directions. Open the `.txt`: every 10 px of height it prints `drawn/model` for front, side and back. Move the rows of the hull by that difference. Compare front **and** back before you believe one: if both say the same, it is the model. Do all rows in one go, build once |
| **body outline** | the places furthest off. First ask whether the drawings agree with each other (ren: the far front panel of the coat stands forward in the side drawing, the near one does not) |
| **hair lines** | share of the drawn lines with a line of the model beside them. Red in the sheet = a lock that is missing or runs another way. Above 55 % is good, 100 % is neither possible nor wanted |
| **hollow of chin and jaw** | seen 0-50° from above, hair away. FAIL is a real dent: `F.head` `outline`, `line`, `plan`; then `facecheck` |
| **thin lines on the bare neck** | a loose line means the cross-section has a hollow there and shows the outline of its far side. Switching the line off leaves a gap from another side; make the ring convex (ren: `F.slimNeck`) |
| **corners between dark and light cloth** | those of the front view are the design. More at 45° = the edge of the collar runs in steps: clothes.md, "Collar edge" |
| **raggedness of that edge** | mean distance of the edge from its own smoothed line, front and back, beside that of the drawing. LOOK = many small teeth = the cloth below comes through. The corner count does not see this: lift the edge (clothes.md, "Collar edge") |
| **soft grey** | painted shade broader than what the texture can draw: remove it or paint it as a line |
| **colour** | over 9 one sees it side by side |

What the drawings contradict among themselves goes into the character file with its reason, `F.cvAccept=[['side',120,180,'why']]`; it is printed every time and marked `*`. Hair that the side drawing sweeps aside to show the eye belongs here too. Never use it for something you could not mend. False alarms so far: props the drawing shows at another place than the model; an open mouth or a beard makes the "jaw" hollow at 45-75°; white cloth on a white background.

Before a check is trusted, run it once on a model whose faults you know (`--vrm old.vrm`): it has to find them. This one missed the neck line and the grey patches until its limits were set that way.

## Reading haircheck, pierce, settle
None of the three needs a drawing. They read the finished `.vrm`, so they also work on somebody else's file, for comparison.

`haircheck` (limits set on twelve builds of kasumi, faulty and mended, and on ren, mashiro, monaka and 15 older avatars):
| line | what it means, what to do |
|---|---|
| **fringe curl** | share of the fringe whose points stand off the face **and** come down straight. FAIL from 45 %, or when the outer line ends more than 0.3 face widths in front of the skin. A real fringe rounds out from the hairline and its points come back to the face: more bow in the upper half, the last 20-25 mm turned in by 25-35°. Shortening it or pushing all of it back does not help |
| **fringe bow** | how far the outer line bows out from its chord, 12-19 % on good heads. Judged only on a fringe that stands off; one that lies on the forehead may be flat |
| **fringe gap** | inner side of the points to the skin. FAIL from 0.32 face widths: a visor. Fill it with thickness (an inner side nearer to the forehead), do not press the outside flat |
| **fringe thickness** | LOOK below about 2 mm: paper. "not measurable" = the build removed the inner side as never seen, or it rests on the skin |
| **crown steps** | edges running across the way from the hairline to the whorl. Up to 0.5 = one smooth dome. LOOK from 0.6: open the two pictures from above. Several parallel edges like roof tiles, starting right at the parting = build the crown as one surface and let the locks part further down. A few big locks lying over each other (mashiro, monaka) give the same number and are right: the number cannot tell, so it never says FAIL |
| **left/right** | smoothed head of hair against its mirror image. FAIL from 1 mm on average: that is what a user saw at once. Mirror the hull and the roots of the side locks. When the drawing wants it (parting at one side, side tail): `F.asym='why'` in `full.cjs`, the line then stays as a note |

`pierce`: a pose counts from 8 cm² of outer hair sunk deeper than 10 mm. LOOK = at least one such pose, normal for long hair. FAIL = more than 32 cm² per pose on average (kasumi before her rig was mended: 38-112, finished: 22). FAIL is mended in the chains, not in the locks. What took kasumi from 57 to 22: 5 wide chains down the back instead of 7, the joints of all of them 63 mm thick instead of 24 in the middle, stiffness rising to .5 at the tip instead of falling to .1; see [long-hair.md](long-hair.md). `--only` gives numbers for some poses while working, never FAIL.
- armL/armR in `m40`, `m41`, `m2`, `wave`: a raised arm lies against the head and goes through the side hair on every avatar, also on the best. Ignore it unless hair comes out on the far side.
- `spin`, `run`: one moment of fast hair. Look only when it is also there in slow poses.
- bow, sit, nod, back, walk: these are seen in use. Mend them first.
- Not covered: hair against hair, against wings, tails or things in the hand; hair floating away from the body.

`settle`: **rest** = seconds until the tip stays within 1 cm. FAIL over 1.8 s, LOOK over 1.3 s; the slowest case is 15 frames a second, as on a phone in a full world, while 60 looks fine. Remedy: more drag (kasumi: .12-.22 → .22-.38 from root to tip) and stiffness that does not fall towards the tip; that took her from 2.4 to 1.1 s. **past** = swings through to the other side; LOOK over 30 % of the length: harmless on a 20 cm strand that rests within 0.7 s, wrong on hair down the back. **END** = does not come back to its place: a collider pushes it already at rest.

False alarms so far: crown steps (above); left/right on an old file without `full.cjs` (LOOK, no reason can stand there); a hat or hood: the rays look through it at the hair below, so crown steps and left/right may name what nobody sees. Hair is found by `Hair` in the material name, ears, tails and ahoge by the bone name (`ear`, `tail`, `ahoge`): name them so.

## Yardstick and art director
- Numbers and your own eye drift. Put the model beside two or three **good** finished avatars of the same type (same sex, similar style), bald and with hair, same size, same angles: `node S/headcmp.cjs out.png [--hair] [--views 0,0/45,0/90,0/0,35/0,50] a.vrm b.vrm <slug>`, whole figure `node S/procmp.cjs out.png --clay a.vrm <slug>`. For study only: never copy mesh, texture or numbers. A simple sample avatar is no yardstick.
- **Every finished piece (face, hair, clothes, hands and shoes, whole figure) goes to an art director**: a fresh agent, better another model, that made nothing of it. It lists what is not reached yet and gives a verdict, pass or not reached. Fix, then a new art director without the old list. Repeat until pass. Give it its own copy of the folder, so that you can go on working.
- Its brief: change nothing, look before reading, render own angles, compare with drawing and finished avatars at the same size, at most 15 points: where, from which view, what the model has, what it should have, what to do about the form; mark form / line / colour / likeness / bug; three points that lift most; what must not be broken. Tell it the triangle budget, so that it asks for triangles to be moved, not added.
- Check each point in the pictures yourself. Then split by piece: makers can work on face, hair and clothes at the same time if each has its own file and folder.
- Environment variables for experiments: search the character files for the name first. A second use of the same name changes the face while you try the hair.

## Brief for an outside reviewer
Use another model where one is available, else a fresh agent without your history. Give files, not opinions:

> You are an experienced avatar maker reviewing a 3D model before sale. Drawings: concept.png (front, decides), side.png, back.png. Pictures of the model: [list, full size]. Do not read the code. Compare them and list the faults a buyer would notice, worst first, at most 12. For each: which picture and where in it (pixel position), what the drawing shows, what the model shows, how bad (high / medium / low). Then: what would you refuse to ship? Do not praise, do not guess about things you cannot see.

For a second round add the earlier list and ask for each point: fixed, better, same or worse, plus new faults.
Check every point in the pictures yourself. Reviewers often misread construction (a furisode really is a wide panel in the T-pose) or ask for changes the drawing contradicts: drop those and tell the user which and why.
