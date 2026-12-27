# Surviving avatar-optimizer

https://github.com/WebXR-JP/avatar-optimizer (0.9.1). The avatar is finished only when it looks the same **after** it. `node S/optcheck.cjs <slug>` writes `<slug>-full-opt.png`: upper half before, lower half after (512 px sheet, half the triangles, KTX2). `--res 1024` for comparison.

## What it does
1. All textures become one small sheet. Only places covered by a triangle's UV are kept. The packer here handles that for you; pictures with fine detail still turn soft.
2. MToon materials merge into one draw call per kind (opaque / cut-out / transparent, one- / two-sided). So: opaque and one-sided; build a real lining instead of a two-sided material.
3. Outline-width textures and vertex colours are lost. A different line width needs its own material (`lineW` does that).
4. Meshes used by expressions are neither merged nor simplified: keep them few and light (they are).
5. Everything else is simplified to half the triangles with about 1 cm tolerance. Open borders, hard edges and colour borders are locked.

## Design rules
- Stripes and patterns = printed cells (`F.stripeMat`, `skirt.paint`, `F.printArt`), trims and hems with thickness = mesh in plain colour.
- Few, big motifs; nothing finer than about 6 mm.
- Layers 8-10 mm apart; no hidden skin or cloth below.
- Smooth closed meshes with shared vertices simplify well; needle triangles, open strips and split normals do not.
- ≤ 15,000 triangles before, about 10,500 after. From such a light mesh it takes a little more than one likes: a thin dark sliver in a pleat is acceptable, a dark patch is not (hold that part more with `lean:{w}`).

- Colours at the very edge of a picture run into the neighbour in the sheet as soon as the avatar is small on screen (a brown strip on a black heel). Keep a margin: uv from .05 to .95, picture scaled to match.
- Look at the written file itself in the viewer once, not only at the mesh: weights packed as 16-bit numbers made whole avatars vanish in avatar-optimizer. Keep them as floats or bytes.

- Whatever has expressions loses its outline there, a **moustache or beard** that moves with the lip too: give it a darker lower edge and drawn hair lines in its picture, so that it reads without the shell.
- `keep` cuts and high `lean` weights on one part push the thinning onto the others (merrin: a round tail became a pentagon). After each such line look at the small round parts and hold them too.
- An own `lean.w` line for `Head` stands before the built-in ones and switches off their protection of eye rims, nose and mouth. Limit it to the spot you mean, or leave `Head` alone.

- A place that tears in the simplifier although neighbours are fine: cut it along an invisible border with `F.cfg.keep=[[/^Collar/,p=>p[0]>0?1:0]]` (part names, and a function that gives each point its side). The tool locks such borders; nothing changes for the eye.
- Every new lock of the fringe must be in the `keep` pattern too: ren's two added ones had dark patches at their lower end until their names were in it.
- **Hair in strands and small round things need `keep` cuts too.** Without them the fringe gets dark triangles (a ring is gone, the painted shade runs out across the lock) and one of three buttons vanishes. Cut the fringe and the big front sweeps into small tiles, buttons into halves and rings: `(F.cfg.keep??=[]).push([/^(Fr|Si)/,p=>Math.floor(p[1]/11)+':'+Math.floor(p[0]/13)],[/^Button/,p=>Math.floor(p[1]/8)+(p[0]>xm?1000:0)])`. Costs a few vertices, no triangles. Look at the head from 0, 25 and 45/35 in close-ups with `--views`: the small standard picture hides it.
- `optcheck --views '[["A","head",[0,0.07,0],0.36,az,el],…]'` (JSON) shows before and after from your own angles: look at 0/40 and 180/20 too, not only the front.

## Reading the picture
| after the optimizer | cause |
|---|---|
| skin or under layer shows through | not hidden, or layers too close |
| dark blotches | contact shade on a coarse mesh: lower `strength` for that part or give it more even triangles |
| jagged hem or stripe | too few columns, or the border is texture instead of mesh |
| lost lash or brow points | too thin: at least 2-3 mm |
| lashes, brows or a small part turn black | its colour cell is used by single points only; full.cjs puts a hidden swatch in the head for every colour, lids included. Own packer changes must keep that |
| part gone black | picture squeezed to a line: use a plain colour |
The outline of the **face** is lost after the optimizer (meshes with expressions lose their outline pass). This is a limit of the tool, not a fault of the model: face, jaw and neck must read by colour and shade alone, so keep the shade under the chin.
Small softening of painted shade is acceptable. A changed face, holes, or changed silhouette is not.
- `optcheck` also compares the OUTLINE before and after and prints `outline after the optimizer: LOOK A head 90/0 9 mm lost`, with a red ring at the place on the lower half. Look at every ring: a lost curl of a thin ornament is harmless, a round hat crown that turned into a peak, or a strap that turned into a spike, is not. Mend: spread the rings of the crown evenly, so that no single ring holds the roundness, and give flat hidden faces up first.
