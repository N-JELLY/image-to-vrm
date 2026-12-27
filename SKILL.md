---
name: image-to-vrm
description: Turns a character picture (front view, ideally also side and back) into a faithful full-body VRM 1.0 avatar written as code: real 3D eyes that blink, hair in locks, layered clothes, spring bones, toon outlines, checked in poses and after avatar-optimizer. Use when the user wants a VRM / VTuber / VRChat-style 3D avatar made from an illustration, character sheet or concept art ("画像からVRM", "このイラストを3Dアバターに", "そのままVRM", "設定画からアバター"), or wants to fix or extend an avatar made this way. Not for NeoRoid chibi avatars, not for editing somebody else's finished VRM.
---

# Picture → faithful VRM

You write one file, `characters/<slug>/full.cjs`, that builds the avatar from measured coordinates. The tools turn it into a VRM and into pictures you judge **by eye** against the drawing. Quality comes from the loop (measure → build → look → list faults → fix), not from the first build. Plan on 8-20 builds for one character; a build takes about 15 s, a full set of check pictures about a minute.

The yardstick: would a professional avatar maker ship this, and is it at first sight the same character as in the drawing? Silhouette percentages are only a warning light.

`S` below = this skill's `scripts/` folder. Node 20+ and Chrome or Edge are needed. The project folder is the nearest one above the current folder that contains `characters/` (or `--root DIR`).

## Before you start
- **Rights.** Only the user's own characters, or ones they may use. If the picture is a known character of someone else, say so and ask. Never copy mesh or textures of another avatar; other avatars are for studying proportions only.
- **Licence of the result** comes from `library.json` in the project (`authors`, `fullLicense`). Without that file the strictest VRM licence is written (only the author may use it). Ask the user once which terms they want if it matters.
- Once per machine: `node S/setup.cjs` (packages go to a cache folder, not into the project), then `node S/setup.cjs --cv` (Python with OpenCV for `cvcheck`, also in the cache; needs `uv` or Python 3.11+. Without it everything else still works).

## 1. Drawings
Needed: whole figure, standing, arms down and away from the body (A-pose), plain background, about 1300-1500 px tall. Best: front, the character's left side (facing the viewer's left) and back.
- Only a front picture: make side and back first. Use an image model if one is available here, with the front picture as reference, and this wording: *"Same character, same outfit, same proportions and height in the picture, strict orthographic view from the character's left side (facing left) / from behind, standing straight, arms as in the reference, hair falling exactly as in the front picture, also where it then covers the eye or the cheek: do not sweep it aside to show the face, plain light grey background, no text."* Show them to the user: everything not visible in the front picture is an invention, and they should agree to it. With no image model, ask the user for the views, or build the hidden sides from knowledge and say that you did.
- Drawings contradict each other. Front wins, then side, then back. Note each contradiction instead of averaging. **One thing stands above the front drawing: a construction that makes sense.** If tracing a garment gives a shape nobody could sew, build the real garment, keep the drawing's colours, pattern and proportions, and tell the user what differs.
- **Character sheets cheat with the hair to show the eye.** In the side view the fringe and the lock at the temple are often swept back or left out, so that eye and forehead lie bare; in the front view a lock may stop short of the eye. That is a habit of drawing, not the hairstyle. Never bend the hair to match it: build one head of hair that falls naturally and looks like the front picture, and let it cover part of the eye from the side. How to tell and what to build: head-hair.md, "Hair that is only drawn aside".

`node S/new.cjs <slug> --name "名前" --front a.png --side b.png --back c.png --height 1.5 --type girl` makes the folder and a starter that builds at once. Height is metres from the soles to the top of the skull, without ears, hat or hair.

## 2. Look and list
Open all drawings at full size. Write into `characters/<slug>/structure.md`: every garment, hair mass and prop, how the real thing is made (where fastened, which edges open, what lies over what, what hangs and swings), and a list of small features a fan would miss if absent. This list is your checklist at the end.

**Understand the design before you trace it.** The drawing shows an outline; the avatar needs a construction that explains it. For every garment and every body part that is not plainly human, answer in structure.md: What is it called? How is the real one cut and sewn, which edges are open, what does it hang from? What does it look like with the arms straight out, hanging down, sitting? Where on the body does it grow or start (a tail at the tail-bone, in the middle of the back; ears on the skull)? If your parts match the front picture but the answer would be "a tube with a bag stuck in the end", the construction is wrong, even at 95 % silhouette. Search for pictures of the real garment when you are not sure. When drawings hide or contradict something, the real construction decides.

## 3. Measure with grids
`node S/grid.cjs [--side|--back] <slug> [x0 x1 y0 y1]` prints the drawing with author coordinates. Do the whole figure, then the head, the eyes, each hair area, every garment edge. Never guess a number you can read. Coordinates: drawing pixels, X right of the centre line (**+X = the character's own left**), Y up from the soles, Z toward the viewer. In `--back` the labels are the viewer's, so the character's X is minus the label.

## 4. Build in this order, looking after every step
1. **Joints and body** — `F.joints`, `F.body`. Shoulders, elbows, wrists on the drawn limbs.
2. **Head, face, eyes, mouth** — read [references/head-hair.md](references/head-hair.md). Must look right before hair goes on, **from every side, also in profile and from straight above**: `node S/shapecheck.cjs <slug>` shows the bare head in clay from 28 directions with horizontal cuts. Most people look at an avatar from diagonally above (45° aside, 20-35° up): a face that is good from the front and side can still be a pointed wedge there.
3. **Hair, ears** — [references/strands.md](references/strands.md) (hull, fringe and crown as one surface, strands), hair below the shoulder blades [references/long-hair.md](references/long-hair.md), ears in head-hair.md. First the smooth round mass, then locks, lines last. The largest share of the likeness; the most rounds. Two rules hold for nearly everybody: **the fringe rounds out and its points curl back to the face** (never straight in profile), and **left and right half of the head are equal** unless the design has a reason.
4. **Clothes from the inside out**, then belts, bows, trims — [references/clothes.md](references/clothes.md).
5. **Tail, props, loose strands.**
6. **Movement** — chains, colliders, skirt rig (clothes.md, "Movement").

[references/engine.md](references/engine.md) lists all builders and options: read it before writing code. Four finished characters lie beside their drawings and result pictures; start from the one nearest to yours: [examples/monaka/full.cjs](examples/monaka/full.cjs) (girl: fox ears, bob, furisode, apron, tail; take furisode, tail and ink-line hair from here), [examples/mashiro/full.cjs](examples/mashiro/full.cjs) (girl: lop ears, round head with `plan` and `outline`, fleece collar, puff sleeves, pleated skirt over the knee, shoes; hair and clothes in files of their own; **take the head from here: monaka's is built the older way**) and [examples/ren/full.cjs](examples/ren/full.cjs) with `hair.cjs` and `clothes.cjs` (young man: lean face with a real edge of the jaw, human ears, short flicked hair out of strands, tailcoat with set-in sleeves, trousers, leather shoes, fingers; **take jaw, ears, hands, tailored clothes and flicked short hair from here**), [examples/kasumi/full.cjs](examples/kasumi/full.cjs) (young woman: fringe and crown as one surface, straight hair to below the hip with its springs, fitted dress with stand collar and piping, bishop sleeves, knee-length pleated skirt with a print, bow, loafers; **the newest one: take round fringes, long hair, skirts and the layout of the files from here**).

**One file per part** (kasumi): `dims.cjs` holds every measured number, `face`, `hull`, `fringe`, `hairfront`, `hairback`, `hairrig`, `upper`, `lower` build one part each, `full.cjs` calls them in order, `stub.cjs` stands in for parts that do not exist yet, `tune.cjs` weighs the thinning of the whole avatar at the end. So several makers can build at once without touching each other's files, and each sees a whole figure from the first minute.
Copy their patterns, not their numbers. If no builder fits, write the mesh with `F.push` in the character file; when it turns out general, add it to `scripts/parts/` as a new function (every file there loads by itself). Do not change the behaviour of existing builders without rebuilding the example.

## 5. The loop
```
node S/look.cjs <slug> r1        # build, then all check pictures at once -> work/<slug>-r1-*.png
```
It writes body (turnaround, colour and clay), detail, pose, sit (sitting, walking), head close-ups, the head from above, holes (pink = one looks into the inside), T-pose, hull (outline shell seen as a patch in motion), hair (shape of the hair, measured) and, when the hair reaches below the shoulders, pierce (hair inside sleeves, body, skirt), plus the lines of `facecheck`, `restcheck`, `hullcheck`, `haircheck`. It takes 1-2 minutes: give the command a long timeout. Open **every** picture at full size; faults hide in small ones. Hands hang edge-on in the body and detail pictures: judge them with zoom. For one spot: `node S/zoom.cjs --out work/x.png [--pose A|T|down|step|sit|up] [--expr blink:1] <slug> az,el,x,y,z,span[,clay] …`.

Several characters or checks at the same time are fine: at most 8 browsers run on the whole machine (`VRM_BROWSERS=n` changes it), the next one waits for its turn by itself ("waiting for a free browser" is no error).

**Build first, then check.** Every build saves the numbers the check tools need (scale, joints, head) in `work/.facts/`; with them a picture takes 5-10 s, not 20-30. After an edit without a build the tools work the character out again by themselves: right, but slow, and the picture still shows the old `.vrm`. `NO_FACTS=1` switches it off. Notes like "strand … lies inside the hull" now come from the build only.

**Put the drawing beside the model at the same place and scale**; this finds more than any other picture:
```
node S/zoom.cjs --out work/x.png <slug> front:0,1260,480 side:0,1260,480 back:0,1260,480 side:80,1140,200
```
`front:x,y,span`, `side:z,y,span`, `back:x,y,span` give a pair of drawing and model each. Read missing coordinates straight off the pair. Do it for head, profile, one sleeve or hand, hem and feet in every round; a whole-figure picture hides wrong shapes.

**Measure what the eye forgives**, in every round from the first hair on, about 20 seconds:
```
node S/cvcheck.cjs <slug>        # work/<slug>-cv.png (sheet) and .txt (rows "drawn / model")
```
OpenCV lays drawing and model over each other: outline of the head by direction, lines in the hair, whole figure, jaw without hair, neck, collar, colours. After hours of looking, hair 10 mm too wide all round had passed every eye; the row table corrected it in one build. FAIL is mended before anybody sees the model, LOOK is opened in the sheet. How to read it, and its false alarms: review.md, "Reading cvcheck". It sees differences to the drawing, not beauty: it never replaces looking.

**The rest pose is a neutral T-pose, whatever the drawing shows**: arms straight out, thighs and shins straight down, toes forward, fingers level. Drawings stand with legs apart and toes out; a model that rests like that carries the angle into every animation (40 finished avatars had it: thighs 9° out, toes 25° out, seen only when a motion was played). You go on writing in the pose of the drawing, `full.cjs` turns the limbs, and pictures beside the drawing are put back into the drawn pose. `node S/restcheck.cjs <slug>` must say ok: every angle 0, soles on the floor, shoes and trouser legs clear of each other. Wide shoes that touch once the legs are straight: `cfg.apart` with the number it names moves both legs outward in parallel; never tilt them.

**Every garment also in the other poses**: `--pose T`, `down`, `up`, `sit`, `step`. A shape that fits the drawn pose and falls apart in the T-pose or with lowered arms is not finished; arms down is how the avatar is seen most of the time.

**Look from afar too** (`zoom.cjs … 130,5,0,<middle>,0,<2 x height>`, front and back): some faults show only when the figure is small.

**One sheet, at most two looks per build.** `node S/onesheet.cjs <slug>` puts everything into ONE picture (`work/<slug>-one.png`): drawing beside model for figure and head, the head from nine more directions, clay, the face lines of `cvcheck`, eye in profile, smile and blink. It runs `cvcheck` when needed and prints its FAIL and LOOK lines as text. Open that sheet once. If places need a closer look, collect them ALL into one `zoom.cjs` call (up to 12 views, one file) and open that once. Then mend everything you saw, build, and only then look again. Never open check pictures one after the other, never the sheets of the single checks (`-cv.png`, `-cv-face.png`, hair, faces, eyes …) when their text says OK; a picture opened stays in the context and is paid for again on every later turn (measured: 400-700 pictures per character, half of all tool calls). Motion sheets (`weightcheck`, `sitcheck`) only on the final build: join them into one picture first (`onesheet.cjs --join out.png a.png b.png …`).

**From every side, not only the drawn ones.** After each change to head or hair: `45,20 20,30 0,30 -35,20 70,0 -60,0 0,-25` in one zoom sheet, and `shapecheck.cjs`. Put a well made avatar the user may look at beside it from the same angles when something feels wrong and you cannot say what; look at its proportions, never copy its mesh.

**A complaint is finished when it passes by eye, not when the code changed.** Look at the exact view the user meant, large, and ask yourself whether you would accept it from someone else. If not, go on without being asked again. Never answer "fixed" from numbers or from a view that hides the fault.

Each round: write at least eight concrete lines "drawing has … / model has …", fix the worst first, rebuild, check that the fix worked **and** that nothing else moved. [references/review.md](references/review.md) has the checklist and a table fault → cause → fix. Tell the user in a line or two where you are. As soon as the character is recognisable, build the viewer (`node S/viewer.cjs <slug>`, one HTML file: drawing and model side by side, turn, move, zoom, poses, expressions) and show it: users point out in seconds what you overlook for hours. Their remark names a symptom; look for the cause and for the same fault elsewhere on the character.

**Weights: `node S/weightcheck.cjs <slug> arms`, then `torso`, `hands`, `legs`** plays the standard motion (43 poses near the human limit, the second in the label = number of the pose) with springs, front and back. Look at all four sheets after every change to body, clothes or rig and again on the final file. Then a real dance: `node S/anim.cjs --out x.png --times 1,3,5 <slug> dance.vrma 30,5,0,760,0,1700`. Still poses never show what twisted arms and crossed legs do.

**The same fault twice → change the construction.** If a fault is still there after two corrections, stop moving numbers. Say in one sentence why this construction must produce it, then build that part another way. (ren: sixteen single nape locks were moved four times and always left gaps from some side; one sheet with a cut edge, `F.hairHem`, had none on the second build. A tip that twists however its points are set: the width was taken from the wrong direction in the builder, not the points.)

**Finish line, fixed before you start.** Without one the loop never ends: there is always a smaller fault. The model is finished when all of these hold, and then you stop:
1. drawing and model side by side at the same scale, front, side, back, whole figure and head: the same character at first sight, every item of structure.md there;
2. head from 0, 20, 35, 50, 65° above at 0, ±35: whole chin in the frame, no wedge, no knob;
3. the checks of step 8 are clean, `cvcheck` without FAIL, `facecheck` with `F.profileRef`, `F.frontRef` and `F.sideRef` set (how far eye, brow and mouth lie behind the bridge of the nose; `F.profileRef=false` counts as FAIL, with a beard use `{from,stop:true}`), and `<sheet>-face.png` of `cvcheck` looked at (red and blue eye side by side = the face is too flat) and shown to the client: by eye alone a chin 11 mm too far forward was called "a good match" by the one who had built it;
4. a fresh art director (review.md) names no fault a buyer sees at 1-2 m.
Order of work: form in grey first, then parts in parallel (face, hair, clothes each in its own file), merge, checks, one art director for the whole, one correcting pass, deliver. Faults one sees only in a 40 px close-up go on a list for the user, not into another round. Tell the user how long it has taken and what is left whenever a part is done.

## 6. Outside eyes
You get blind to your own work. When you think it is finished, give the drawings and the pictures (not your opinion, not the code) to at least one other model or a fresh agent, with the brief in review.md. Check each point yourself in the pictures: fix what is true, drop what the drawing contradicts, and say which you dropped and why.

## 7. Must survive avatar-optimizer
`node S/optcheck.cjs <slug>` runs WebXR-JP avatar-optimizer (one 512 px texture, half the triangles) and renders before / after into `<slug>-full-opt.png`. The lower half must look like the upper half. Rules that make this work: [references/optimizer.md](references/optimizer.md). Read them before step 4, not after.

## 8. Deliver
Final run: `node S/full.cjs --thumb <slug>`, then `faces`, `facecheck`, `restcheck`, `hullcheck`, `haircheck`, `cvcheck`, `shapecheck`, `weightcheck` (all four groups), `optcheck`, `sitcheck`, and with hair below the shoulders `pierce` and `settle`. They do not depend on each other: run two at a time. Done means: 0 glTF errors; facecheck ok; cvcheck without FAIL (what the drawings contradict is named in `F.cvAccept`); hullcheck without a patch over about 400 mm² (smaller ones judged by eye in its sheet); haircheck, pierce and settle without FAIL and every LOOK looked at in its sheet (an uneven head of hair mended or explained in `F.asym='why'`); both sitcheck sheets looked at, the squat too, not only the chair; at most 15,000 triangles and as few as the look allows (the build does this by itself, engine.md "Few triangles"); all 18 standard VRM expressions made, seen working and shown to the user (`faces.png`); structure.md ticked off; optimizer picture clean. Give the user the `.vrm` path, a fresh `viewer.cjs` page (with the weight motion: `--motion S/motions/weight-check.vrma --motion-label ウェイト確認`), the review picture, what was invented (hidden sides) and what is still weaker than the drawing. Do not publish or upload the avatar unless asked.

## Commands
| | |
|---|---|
| `setup.cjs [--cv]` | install packages into the cache, once; `--cv`: OpenCV for `cvcheck` |
| `new.cjs slug --front …` | new character folder with a starter |
| `grid.cjs` | drawing with coordinates |
| `profile.cjs slug y --check` | traces the profile of the face from side.png for `F.head` `line`, `under` |
| `look.cjs slug tag` | build + all check pictures |
| `full.cjs [--thumb] [--no-review] slug` | build only, or with full-review.png and full-views.png |
| `zoom.cjs` | close-ups from any angle, pose, clay; one expression per view `…,span@happy:.5` (empty `@` = none), `--cols n --labels a,b`; pairs of drawing and model with `front: side: back:` |
| `faces.cjs slug [out.png]` | all standard expressions on one labelled sheet |
| `viewer.cjs slug [out.html]` | page to look at drawing and model together; send it to the user |
| `shapecheck.cjs slug [head\|body]` | bare clay from 7 directions × 4 heights + horizontal cuts; needs no build |
| `weightcheck.cjs slug [arms\|hands\|torso\|legs]` | the 43 test poses, front and back |
| `anim.cjs --out f --times a,b slug x.vrma az,el,x,y,z,span …` | frames of any VRM animation; `--worst 12` lists the most stretched places |
| `zoom.cjs … az,el,x,y,z,span,holes` | clay with pink where one looks into the inside; `look.cjs` makes `-holes` from 12 directions |
| `probe.cjs slug az,el,x,y,z,span fx,fy …` | names the part at a spot of such a picture (fx, fy = 0-1) |
| `headcmp.cjs out.png [--hair] a.vrm b.vrm slug` | heads beside finished avatars, clay, same size |
| `procmp.cjs out.png --clay a.vrm slug` | whole figures beside finished avatars |
| `eyecut.cjs out.png slug` | horizontal and vertical cut through the eye: lid, white, iris, pocket |
| `turn.cjs slug` | 8 angles, colour and clay |
| `compare.cjs slug` | drawing and model at the same scale (after a build with review) |
| `sitcheck.cjs out.png slug` | (picture name first, then the slug) sitting and walking `out-sit.png`; chair, squat, cross-legged, high kick `out-legs.png`, with the cm² of leg that came through the cloth |
| `haircheck.cjs slug\|file.vrm [--vrm file] [--out f.png\|--no-sheet]` | shape of the hair on the finished model: does the fringe bow out and curl back to the face, gap and thickness, tiles on the crown, left against right. OK / LOOK / FAIL and a sheet with the measured lines, 5 s |
| `pierce.cjs slug\|file.vrm [--only bow,m40] [--eye sit --az 45,135]` | hair inside sleeves, trunk, skirt, legs, face in 62 moments (poses, walk, run, turn, the 43 test poses), springs running; sheet of the worst with the sunken places as dots, 10-20 s. Skipped when the hair ends above the shoulders |
| `settle.cjs slug\|file.vrm [--chains ^hair] [--long]` | how hanging hair comes to rest after walking and after a turn of the head, at 15-90 frames a second, 3 s. `--chains '^Skirt\|^coat'` for cloth |
| `hullcheck.cjs slug [--vrm file]` | dark patches in motion: the outline shell in magenta over 17 leg and body poses, 18 views each; lists every place wider than a line, sheet with real colours beside it |
| `restcheck.cjs slug\|file.vrm …` | is the rest pose a neutral T-pose: angles of legs, feet, arms, fingers, soles on the floor, gap between the shoes; FAIL = not delivered |
| `neutral.cjs in.vrm out.vrm` | gives a finished VRM of an older builder the neutral T-pose; skirts and coats keep their form |
| `eyesidecheck.cjs slug` | does the eye look friendly from the side: white before the iris, iris whole, lean, at 90/75/60 deg; no browser |
| `facecheck.cjs slug` | construction of face and eyes; finished face against the side and the front drawing and from above, in one run. FAIL = not shown to anybody |
| `onesheet.cjs slug [--out f.png] [--vrm file] [--no-cv]` | everything to look at after a build in ONE picture, with the FAIL and LOOK lines of cvcheck as text; `--join out.png a.png b.png …` lays any pictures into one |
| `cvcheck.cjs slug [--out f.png] [--vrm file]` | finished model measured against the drawings with OpenCV: labelled sheet, OK / LOOK / FAIL, row table for the hair hull and the whole figure |
| `optcheck.cjs slug` | before / after avatar-optimizer |
