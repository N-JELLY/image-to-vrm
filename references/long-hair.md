# Long straight hair (`F.longHair`, `F.longHairRig`)

**Use this when the back hair ends below the shoulder blades.** `F.strand` measures from the middle of the head and has neither roll nor real thickness: it is right for the head, the fringe and everything down to the shoulders. Side locks that hang on the chest stay `F.strand`; only their chain comes from here. Tied hair: head-hair.md.
Whole example: `examples/kasumi` (hair to below the hip, every lock from the drawings: `hairrig.cjs`, `hairback.cjs`). Code: `scripts/parts/longhair.cjs`.

```js
F.longHairRig({rows:ROWS});                                        // after F.body, before all hair. side:true = also long locks on the chest
const Hu=F.hairHull(HULL,{…}),H=F.longHair(Hu,{rows:ROWS,colors:{base:'#7671b0'}});
H.standard({mirror:false,seed:0});                                 // the whole mass in one call …
…front hair with F.strand…
F.strandLines({quiet:7});H.finish();                               // after ALL hair: lines, outline, hidden faces
```
Start with `standard()`; it fits its locks to your width, depth and length. Look at it, then replace it lock by lock where the back drawing shows something else. Two characters with standard hair: different `mirror` and `seed`.

## 1. What to read in which drawing
`rows` `[y, half width, z front, z back]`, 6-15 of them from the join with the hull (about the mouth) to the tips = outer face of the mass without loose strands.
- **Half width: the back drawing decides.** Front and back drawing disagree (kasumi 225 px in front, 187 behind; built 204). Strands that show beside the arms from the front only became blades standing off in every other view. Same sizes for `drawn:[[y,half]]`, if the locks are read as printed but the mass is built wider.
- **z back: side drawing.** It runs straight down from the back of the head, swings over the seat and the skirt and comes in again at the tips.
- **z front = where the hair ends beside the body.** The hair hangs *behind* the arms: 5 px behind the rear of collar, sleeve and skirt at that height, never the outline of the front drawing. Depth of the mass 60-85 px. If it lies inside the clothes, the build says where and how far.
- Edges of the locks: back drawing, `[y,left,right]` x as printed, where neighbours overlap a little. Tips: x,y from behind, z from the side. Front edge beside the ear and the loose rim strand: side drawing `[z,y,half width,depth]`.
- A three-view sheet may sweep the side hair back to show the eye. Do not copy it (SKILL.md).

## 2. Layers, from outside to inside
| layer | call | depth of its crest under the surface `d` |
|---|---|---|
| 5 broad locks from the whorl to the tips | `H.LK(name,rows,{d,tip},{ridge,mat})` | middle one −4…0, its neighbours 5 and 0, the outer two −2…8: **neighbours never the same depth** |
| edge lock on each side, over the ear and down beside the arm | `H.edge(name,s,rows,{tip,root},{mat})` | 9-12 on the head and shoulders, 5 at the end |
| rim strand, hangs free at the edge | `H.rim(name,s,rows,space,{mat})` | 10 on the head → −3, then points in space |
| strip between the two with an end of its own at the waist | `H.strip(name,s,rows,[z,y],{mat})` | 9 → −3. Without it the front edge is a straight cut |
| 4-6 lower locks where the mass widens | `H.low(name,rows,{d,tip},{mat})` | 13-22 in the middle, 8 at the tips: they fill the gaps between the upper points |
| one dark ridged sheet with a cut hem | `H.core({front,hem})` | 30 at the shoulders, 42 below; hem 130-200 px over the longest tip |

- **A lock is a closed body**, arched on the back too (`h` 15 px drop to the edges, `t` 7 thick, `ridge` ±.1-.15: crest out of the middle). Flat locks beside each other are a board.
- **Roots run under the dome.** `seam:[[y,z]…]` = the line where the dome of the front hair ends: everything that reaches further forward dives under it, at the whorl all roots meet 3 px below. Without `seam` the edge locks start at the whorl themselves and close the side of the head as far as the ear, and `standard()` adds the cap (`cap:{hem:azimuth=>y}` for its front edge).
- Tips at 4-5 different heights over 40-60 px, bent a little to different sides. Five equal ones are a comb.
- Pictures: `H.picture(seed,{…})`, one per 1-2 locks, at most 5 (the build allows 6 big ones). Uneven on purpose: broad tones along the lock (`bands`, `locks`), dark in the valleys, one light band, ring of light on the crown (`s1`), light at the waist (`waist`). From `colors` only `base` is needed; `line` one step darker and `shine` if the drawing shows them, the rest is mixed.
- `H.finish` draws the painted line only in the valleys and the outline only where a lock hangs free; both together run in dashes. It also takes out faces nobody sees, but nothing below the ears: slits open there when the hair swings.
- Budget: about 3,000 triangles of 15,000 for the whole back hair (standard mass to the waist 2,700). The thinning weights are set by the builder.

## 3. Movement
**The chains hang straight down although the drawn hair does not.** Gravity bends every link that is not vertical at rest, so a chain laid along the drawn curve sinks into the back. A vertical chain is in balance whatever the gravity and frame rate; the drawn curve lives in the mesh. Rest error 0.0 cm.
- 3 columns (half width ×.91, middle), 2-5 links of about 115 px, from the neck joint to 30 px over the tips, 17 px in front of the rear face at shoulder height. Weights across are shares of the half width *at that height*, so a lock keeps its column over its whole length.
- `stiffness` .4 .4 .45 .5 .5: **rising to the tips**. Falling (.4 → .12) it broke at the hip and crumpled in a twist. `drag` .22 → .38, `gravity` .45. Locks on the chest: stiffness .35 .25 .2, drag .14 .17 .2.
- Turning the head: hair on the back takes over 35 % (`hold`) through helper joints at neck and head; between ear and shoulder it runs out softly (`ease`).
- **Colliders are not the body but the body as the chain feels it**, in groups of their own (skirt and ribbons never touch them): rolls lying across the back, *as wide as the hair* (narrow ones let it slide off beside the body in a bow, into the arms) and flat (round ones part it in the middle); arms; thighs, if the hair reaches them. The rolls are fitted to the finished clothes by the build; `cloth:[[y,z]]` or `rolls` by hand if a big bow on the back leads it astray.
- **Chest locks further out than about 40 px slide past the kit's chest collider** (one round shape at x = 0) into the clothes when she walks. Give them flat rolls of their own lying across: per height y `F.collider(bone,[-88,y,z],[88,y,z],46)` with the front 4 px behind the chain, `Object.assign(F.colliders.at(-1),{group:'hairChest',own:true})`, four of them from upper chest to waist (raden).
- Locks on the chest collide with the chest and with the *place* of the lowered upper arm, not with the arms: a lifted arm would knot them under the chin.
- The build warns when a chain touches something in the drawn pose: the hair would be pushed out of its shape.

## 4. Check
1. `zoom.cjs` 180, ±135, 90, 160/45 in colour and clay; pairs `back:` and `side:`; `holes` also from below.
2. Poses: T, down, sit, headturn, headtilt, headdown, then `anim.cjs` with the check motion (bow, twist, arm up).
3. `node S/pierce.cjs slug --only T,down,up,sit,bow,turnL,turnR,walk`: hair inside sleeves, bodice, skirt, in cm² and mm, worst poses as pictures. Good: 0 at rest and sitting, below 20 mm and 50 cm² per place in motion. **At rest there is something → `rows`; only in motion → colliders.**
4. `node S/settle.cjs slug`: end-rest 0.0 after a stop, calm after about .5 s, the same at 15 and 90 frames.
5. After avatar-optimizer ([optimizer.md](optimizer.md)): dark layer coming through below the shoulder = `F.cfg.keep` was switched off.

## 5. Faults
| seen | cause | remedy |
|---|---|---|
| white slit at ±150° between rim and mass | rim stands 7-11 px off as drawn | rim in, edge lock out until they touch (`standard` does it) |
| dark spot in a valley at ear height | inner sheet comes through a deep valley | edge lock 2-3 px higher or `core({gap:[37,44]})` |
| the same, only with the head turned | rings thinned away where the turn runs out | leave the thinning weights of the builder alone |
| patches in another colour at the whorl | roots lie on the dome | `seam` 7 px in front of the locks' own border |
| zigzag along a lock, most of all on shorter hair | edges copied from hair that flares | fewer rows, straight on; `standard` evens them out |
| board, umbrella | all locks one tone, one width, one length | other seeds, `bands`, uneven widths (kasumi 40-60 px) and tips |
| dashes along the valleys | painted line and outline both | `H.finish()` missing, or called before `F.strandLines` |
| sliver of the lining colour high up | flat back of a strip on the hair | done in `finish`; for own parts take the back faces out |
| hair stands off or is pressed in at rest | chain starts inside a capsule | read the warning; move the chain back, not the capsule |
| ends sink into a wide skirt in a stride | the skirt swings on its own bones | z back of the last rows 15 px further out |

Known limits: both arms far back press the lower hair into creases; an arm up plus a twist lets hair into the shoulder; both are visible only from behind.
