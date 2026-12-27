# Called by cvcheck.cjs: python cvcheck.py <folder with pictures and meta.json> <sheet.png>
# Every length is compared in millimetres of the finished avatar; limits are shares of the face width, so small and tall characters are held to the same rule.
import cv2, numpy as np, json, sys, os
D, OUT = sys.argv[1], sys.argv[2]; M = json.load(open(os.path.join(D, 'meta.json'), encoding='utf8')); N = 1000; MM = M['mm']; W = M['W']; VS = M['views']; FW = W * MM
rd = lambda n: cv2.imread(os.path.join(D, n + '.png')); EL = lambda d: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (max(3, int(d) | 1),) * 2); u8 = lambda m: m.astype(np.uint8)
LINES = []; bad = 0
def say(state, text):
    global bad; bad += state == 'FAIL'; LINES.append(f'{state:<4} {text}')
IDS = {}
def ids(n):
    if n not in IDS:
        b, g, r = [c.astype(int) for c in cv2.split(rd(n + '-ids'))]; hi = lambda c: c > 200; lo = lambda c: c < 60
        IDS[n] = dict(hair=lo(r) & hi(g) & lo(b), face=hi(r) & lo(g) & lo(b), skin=hi(r) & (g >= 60) & (g <= 200) & lo(b), a=lo(r) & lo(g) & hi(b), b=hi(r) & hi(g) & lo(b), x=hi(r) & lo(g) & hi(b), any=(b + g + r) > 60)
    return IDS[n]
DM = {}
def drawn(n):
    # silhouette of the drawing. The kit floods the background from the border: what loose locks enclose (between a flick and the head) is still in it and is taken out here, above the chin only, where no white cloth can be mistaken for it
    if n not in DM:
        m = rd(n + '-mask')[..., 0] > 128; part = 'neck' if n.startswith('neck') else n.split('-')[1]; row = int(np.clip(N / 2 - (M['chin'] + .12 * M['HH'] - M[part]['y']) / (M[part]['span'] / N), 0, N)); L = cv2.cvtColor((rd(n + '-drawing') / 255).astype(np.float32), cv2.COLOR_BGR2LAB); out = ~m
        if out[:row].sum() > 500:
            b = np.median(L[:row][out[:row]], 0); q = (np.linalg.norm(cv2.GaussianBlur(L, (0, 0), 1) - b, axis=2) < 5) & m; q[row:] = False; k, c, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(u8(q), cv2.MORPH_OPEN, EL(5))); s2 = (M[part]['span'] / N) ** 2
            for i in range(1, k):
                if st[i, 4] * s2 <= .0006 * W * W: continue
                h = c == i; d = np.median(L[h], 0) - b
                if np.hypot(d[1], d[2]) < 1.9 and abs(d[0]) < 3: m &= ~(cv2.dilate(u8(h), EL(5)) > 0)  # a gap has the very hue of the background; a white part (fluff of an ear, a bead) is off by 2.3 and more
        DM[n] = m
    return DM[n]
built = lambda n: (np.abs(rd(n).astype(int) - np.array([232, 230, 228])).sum(2) > 10) | ids(n)['any']
# ---- 1 outline of the head, signed, by direction from its middle (0 = right in the picture, 90 = up). Opening first: loose locks and flicks do not count
S = M['head']['span'] / N; cy = M['chin'] + .45 * M['HH']; r0 = N / 2 - (cy - M['head']['y']) / S; RND = {}
for v in VS:
    m = [cv2.morphologyEx(u8(f(v + '-head')), cv2.MORPH_OPEN, EL(.26 * W / S)) for f in (drawn, built)]; row = []
    for t in range(0, 181, 15):
        q = []
        for k in m:
            g = []
            for u in (-6, -3, 0, 3, 6):
                R = np.arange(0, 700); y = np.round(r0 - R * np.sin(np.radians(t + u))).astype(int); x = np.round(N / 2 + R * np.cos(np.radians(t + u))).astype(int); ok = (y >= 0) & (y < N) & (x >= 0) & (x < N); on = np.where(k[y[ok], x[ok]])[0]; g.append(on.max() if len(on) else 0)
            q.append(np.median(g))
        row.append((q[1] - q[0]) * S * MM)
    RND[v] = row; lim = .03 * FW; acc = [a for a in M.get('accept', []) if a[0] == v]; free = [any(a[1] <= t <= a[2] for a in acc) for t in range(0, 181, 15)]; over = [abs(d) > lim and not f for d, f in zip(row, free)]; two = any(over[i] and over[i + 1] and row[i] * row[i + 1] > 0 and abs(row[i] + row[i + 1]) > 2.7 * lim for i in range(12))
    say('FAIL' if two else 'LOOK' if any(over) else 'OK', f'head outline {v}: model minus drawing in mm, right to left over the top: ' + ' '.join(f'{d:+.0f}' + ('*' if f else '') for d, f in zip(row, free)) + f'  (limit {lim:.0f}; correct the hull rows with the table)' + ''.join(f'  * accepted {a[1]}-{a[2]} deg: {a[3]}' for a in acc))
# ---- 2 row tables
T = []
def span(m, y, c):
    i = int(round(N / 2 - (y - c['y']) / (c['span'] / N)))
    if not 0 <= i < N: return None
    x = np.where(m[i])[0]; return None if not len(x) else ((x.min() - N / 2) * c['span'] / N, (x.max() - N / 2) * c['span'] / N)
def table(part, ys, d):
    c = M[part]; K = {v: [cv2.morphologyEx(u8(f(v + '-' + part)), cv2.MORPH_OPEN, EL(d / (c['span'] / N))) for f in (drawn, built)] for v in VS}; far = []
    T.append(f'{part}: author px, drawn/model. +X = the character\'s own left, Z toward the viewer'); T.append('      y ' + ''.join({'front': '| front: right x      left x      ', 'side': '| side: front z       back z      ', 'back': '| back: right x       left x      '}[v] for v in VS))
    for y in ys:
        L = f'{y:7.0f} '
        for v in VS:
            a, b = span(K[v][0], y, c), span(K[v][1], y, c)
            if a and b:
                f = (lambda q: (q[0], q[1])) if v == 'front' else (lambda q: (-q[0], -q[1])) if v == 'side' else (lambda q: (-q[1], -q[0])); a, b = f(a), f(b)
                for i in (0, 1): far.append((((b[i] - a[i]) * (1 if (i == 1) != (v == 'side') else -1)) * MM, v, y, ('front', 'back')[i] if v == 'side' else ('right', 'left')[i]))
                L += f'| {a[0]:5.0f}/{b[0]:5.0f}  {a[1]:5.0f}/{b[1]:5.0f}   '
            else: L += '|     -            -          '
        T.append(L)
    return far
table('head', np.arange(np.floor((M['head']['y'] + M['head']['span'] / 2) / 10) * 10, M['chin'] - 1, -10 if M['HH'] > 120 else -5), .26 * W)
far = table('body', np.arange(M['chin'] - .02 * M['top'], .01 * M['top'], -.02 * M['top']), .05 * W); far.sort(key=lambda q: -abs(q[0])); seen = []
for d, v, y, s in far:
    if abs(d) > .06 * FW and not any(v == q[1] and s == q[3] and abs(y - q[2]) < .1 * M['top'] for q in seen): seen.append((d, v, y, s))
say('LOOK' if seen else 'OK', 'body outline, places further than %.0f mm from the drawing: ' % (.06 * FW) + ('; '.join(f'{v} y {y:.0f} {s} {d:+.0f}' for d, v, y, s in seen[:8]) or 'none') + ('  (+ = model wider)' if seen else ''))
# ---- 3 lines inside the hair: how much of the drawn line has a line of the model near it that runs the same way
def ridge(im, m):
    g = cv2.GaussianBlur(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY), (0, 0), 1.2).astype(np.float32); d = lambda a, b: cv2.Sobel(g, cv2.CV_32F, a, b, ksize=5); xx, yy, xy = d(2, 0), d(0, 2), d(1, 1)
    q = np.sqrt(((xx - yy) / 2) ** 2 + xy ** 2); l = ((xx + yy) / 2 + q) * m; t = max(18, .15 * np.percentile(l[m], 99)) if m.any() else 1e9; n, c, st, _ = cv2.connectedComponentsWithStats(u8(l > t), connectivity=8); keep = [i for i in range(1, n) if max(st[i, 2], st[i, 3]) * S > .12 * W]; return np.isin(c, keep), .5 * np.arctan2(2 * xy, xx - yy)
HL = {}
for v in VS:
    a, b = rd(v + '-head-drawing'), rd(v + '-head'); hm = ids(v + '-head')['hair']; m = cv2.erode(u8(cv2.morphologyEx(u8(hm), cv2.MORPH_CLOSE, EL(9)) > 0) & u8(drawn(v + '-head')), EL(9)) > 0
    if m.sum() * S * S < .1 * W * W: continue
    A, ta = ridge(a, m); B, tb = ridge(b, m); c = np.full(a.shape, 255, np.uint8); c[m] = (240, 235, 245)
    if A.sum() < 200 or B.sum() < 50: HL[v] = (None, c); continue
    di, ix = cv2.distanceTransformWithLabels(u8(~B), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); ys, xs = np.where(B); o = np.zeros(ix.max() + 1); o[ix[ys, xs]] = tb[ys, xs]; ok = (di * S < .042 * W) & (np.abs(np.cos(ta - o[ix])) > .8)
    p = 100 * (ok & A).sum() / A.sum(); c[B] = (230, 190, 120); c[A & ok] = (60, 160, 60); c[A & ~ok] = (40, 40, 230); HL[v] = (p, c); say('OK' if p >= 55 else 'LOOK', f'hair lines {v}: {p:.0f} % of the drawn lines have a line of the model beside them (red in the sheet = missing)')
# ---- 4 the bare face: no hollow in the edge of chin and jaw from any side or from above
fs_ = M['face']['span'] / N; J = {}
for e in M['EL']:
    for z in M['AZ']:
        s = u8(ids(f'face_{z}_{e}')['face'] | ids(f'face_{z}_{e}')['skin']); cs, _ = cv2.findContours(s, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        if not cs: J[(z, e)] = (0, 0, 0); continue
        c = max(cs, key=len)[:, 0]; k = c[c[:, 1] > c[:, 1].max() - .31 * W / fs_]; h = cv2.convexHull(k); low = {}
        for x, y in k: low[int(x)] = max(low.get(int(x), 0), int(y))
        J[(z, e)] = max(((cv2.pointPolygonTest(h, (float(x), float(y)), True) * fs_ * MM, x, y) for x, y in low.items()), default=(0, 0, 0))
w = max((J[k][0], k) for k in J if abs(k[0]) <= 30); jacc = [a for a in M.get('accept', []) if a[0] == 'jaw']; say(('LOOK' if jacc else 'FAIL') if w[0] > .01 * FW else 'OK', ''.join(f'* accepted: {a[-1]} | ' for a in jacc) + f'hollow in the edge of chin and jaw, seen up to 30 deg from the front, 0-50 deg from above: at most {w[0]:.1f} mm (from {w[1][0]} deg, {w[1][1]} above; limit {.01 * FW:.1f})')
w = max((J[k][0], k) for k in J if abs(k[0]) > 30); say('OK', f'the same from 45-75 deg: {w[0]:.1f} mm (the dip at the mouth and the angle of the jaw count here: natural up to about {.03 * FW:.0f} mm)')
# ---- 4b the face, large: the front line from the side (nose, brow, lips; no opening, so nothing is smoothed away) and the lines inside the face
CS = M['close']['span'] / N; FC = {}
def ink(im, m):
    g = cv2.GaussianBlur(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY), (0, 0), 2).astype(np.float32); d = lambda a, b: cv2.Sobel(g, cv2.CV_32F, a, b, ksize=5); xx, yy, xy = d(2, 0), d(0, 2), d(1, 1); l = ((xx + yy) / 2 + np.sqrt(((xx - yy) / 2) ** 2 + xy ** 2)) * m; n, c, st, _ = cv2.connectedComponentsWithStats(u8(l > max(18, .16 * np.percentile(l[m], 99.5))), connectivity=8); return np.isin(c, [i for i in range(1, n) if max(st[i, 2], st[i, 3]) * CS > .05 * W])
for v in [v for v in ('front', 'side') if v in VS]:
    a, b = rd(v + '-close-drawing'), rd(v + '-close'); da, db_ = drawn(v + '-close'), built(v + '-close'); I = ids(v + '-close'); hair = cv2.dilate(u8(I['hair']), EL(9)) > 0
    m = (cv2.dilate(u8(da | db_), EL(9)) > 0) & ~hair; A, B = ink(a, m), ink(b, m); r = lambda k: cv2.dilate(u8(k), EL(.05 * W / CS)) > 0; c = np.uint8(b * .4 + 150); c[cv2.dilate(u8(B), EL(3)) > 0] = (225, 120, 30); c[cv2.dilate(u8(A & ~r(B)), EL(5)) > 0] = (40, 40, 235); c[cv2.dilate(u8(A & r(B)), EL(3)) > 0] = (60, 160, 60); FC[v] = c
    if A.sum() > 200: p = 100 * (A & r(B)).sum() / A.sum(); say('OK' if p >= 70 else 'LOOK', f'lines of the face {v}: {p:.0f} % of the drawn lines (eyes, brows, nose, mouth, ear) have a line of the model within {.025 * FW:.0f} mm (red in the sheet = drawn elsewhere)')
    if v == 'side':
        row = lambda y: int(round(N / 2 - (y - M['close']['y']) / CS)); q = []
        for i in range(max(0, row(M['chin'] + .55 * M['HH'])), min(N, row(M['chin'] + .02 * M['HH'])), 4):
            x, y = np.where(da[i])[0], np.where(db_[i])[0]
            if len(x) and len(y) and not I['hair'][i, y[0]:y[0] + 25].any(): q.append(((x[0] - y[0]) * CS * MM, M['close']['y'] + (N / 2 - i) * CS))
        if len(q) > 8:
            d = np.array(q); s = np.median(np.stack([np.roll(d[:, 0], k) for k in (-1, 0, 1)]), 0); s[[0, -1]] = d[[0, -1], 0]; k = int(np.abs(s).argmax()); say('LOOK' if abs(s[k]) > .025 * FW else 'OK', f'face line from the side, forehead to chin, where skin is in front: at most {s[k]:+.1f} mm (at y {d[k, 1]:.0f}; + = model too far forward; limit {.025 * FW:.1f}); mean {np.abs(s).mean():.1f} mm. A lock drawn in front of the face counts as face in the drawing')
# ---- 5 neck: a thin dark line that is no edge of anything
ns = M['neck']['span'] / N; NK = {}; CH = max(0, int(N / 2 - (M['chin'] - M['neck']['y']) / ns) + 15)  # row just below the chin
for z in M['NZ']:
    im = rd(f'neck_{z}'); I = ids(f'neck_{z}'); q = cv2.cvtColor((im / 255).astype(np.float32), cv2.COLOR_BGR2LAB)[..., 1:]; hue = np.degrees(np.arctan2(q[..., 1], q[..., 0])); tone = (np.abs(hue - np.median(hue[I["face"]])) < 12) & (np.hypot(q[..., 0], q[..., 1]) > 7) if I['face'].any() else I['skin']  # a white or cream cloth may share the material of the skin; the shade of the neck has its hue
    m = cv2.erode(cv2.morphologyEx(cv2.morphologyEx(u8(I['skin'] & tone), cv2.MORPH_OPEN, EL(9)), cv2.MORPH_CLOSE, EL(15)), EL(.018 * W / ns * 2)) > 0; bh = cv2.morphologyEx(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY), cv2.MORPH_BLACKHAT, EL(9)); m[:CH] = False; n, c, st, _ = cv2.connectedComponentsWithStats(u8((bh > 12) & m), connectivity=8); NK[z] = [tuple(int(q) for q in st[i, :4]) for i in range(1, n) if max(st[i, 2], st[i, 3]) * ns > .033 * W]
# ---- the normals of the bare face: calm and the same on both sides. The toon shade follows them: a rough field gives patches of shade round nose, mouth and sockets as soon as the head turns (user, himari, 27 Dec)
def facenormals():
    im = rd('face_0_0-normal')[..., ::-1].astype(np.float32) / 255; m = cv2.erode(u8(im.max(2) > .06), np.ones((15, 15))) > 0; n = im * 2 - 1; n /= np.maximum(np.linalg.norm(n, axis=2, keepdims=True), 1e-6)
    ys, xs = np.where(m); w = xs.max() - xs.min(); b0 = ys.max(); cx = (xs.max() + xs.min()) / 2; Y = np.mgrid[:m.shape[0], :m.shape[1]][0]
    def bl(a, k, s): return cv2.GaussianBlur(a * k[..., None], (0, 0), s) / np.maximum(cv2.GaussianBlur(k.astype(np.float32), (0, 0), s), 1e-3)[..., None]
    def an(a, b): return np.degrees(np.arccos(np.clip((a * b).sum(2) / np.maximum(np.linalg.norm(a, axis=2) * np.linalg.norm(b, axis=2), 1e-6), -1, 1)))
    T = np.float32([[-1, 0, 2 * cx], [0, 1, 0]]); sz = m.shape[::-1]; f = cv2.warpAffine(n, T, sz); f[..., 0] *= -1; mf = cv2.warpAffine(u8(m), T, sz) > 0; low = m & (Y > b0 - .95 * w)
    r = float(np.percentile(an(n, bl(n, m, w * .05))[low & (Y < b0 - .03 * w)], 90)); lr = float(np.percentile(an(bl(n, m, w * .012), bl(f, mf, w * .012))[low & mf], 90))
    acc = [a for a in M.get('accept', []) if a[0] == 'normals']  # tufts, warts or wrinkles that the drawing shows on the face count here too: accepted by the lead after a look, stays a LOOK
    say(('LOOK' if acc else 'FAIL') if r > 10 or lr > 4.5 else 'LOOK' if r > 9 or lr > 3.5 else 'OK', ''.join(f'* accepted: {a[-1]} | ' for a in acc) + f'normals of the face: roughness {r:.1f} deg (limit 10, monaka 4.8), left against right {lr:.1f} deg (limit 4.5) - rough = patches of shade round nose and mouth when the head turns; the build smooths them by itself (F.cfg.faceN), so a FAIL means it was switched off or the form is uneven')
facenormals()
n = sum(map(len, NK.values())); say('LOOK' if n else 'OK', f'thin lines on the bare neck: {n}' + (' (from ' + ', '.join(f'{z} deg' for z in NK if NK[z]) + '; not drawn there? then the cross-section is hollow: fix the form, not the line)' if n else ''))
# ---- 6 edge between dark and light cloth at the collar: steps show as inward corners. The front view holds the designed ones
CO = {}
def corners(n, drawing=False):
    I = ids(n); im = rd(n + '-drawing') if drawing else rd(n); cl = cv2.morphologyEx(u8(I['a'] | I['b'] | I['x']), cv2.MORPH_CLOSE, EL(5)) > 0; L = cv2.cvtColor(cv2.bilateralFilter(im, 7, 40, 5), cv2.COLOR_BGR2LAB)[..., 0].astype(int)
    if cl.sum() < 5000: return None
    lo, hi = np.percentile(L[cl], (8, 92))
    if hi - lo < 100: return None
    dk = u8(cl & (L < (lo + hi) / 2)); k = cv2.morphologyEx(dk, cv2.MORPH_OPEN, EL(11)); lt = cv2.dilate(cv2.morphologyEx(u8(cl & (L > (lo + hi) / 2)), cv2.MORPH_OPEN, EL(11)), EL(15)) > 0; R = []
    for c in cv2.findContours(k, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0]:
        if len(c) < 300: continue
        ap = cv2.approxPolyDP(c, .014 * W / ns, True)[:, 0].astype(float); sg = np.sign(cv2.contourArea(ap.astype(np.float32).reshape(-1, 1, 2), True))
        for i in range(len(ap)):
            p, q, s = ap[i - 1], ap[i], ap[(i + 1) % len(ap)]; u, w_ = q - p, s - q; ang = np.degrees(np.arctan2(u[0] * w_[1] - u[1] * w_[0], u @ w_)) * sg; x, y = int(q[0]), int(q[1])
            if ang < -22 and 12 < x < N - 12 and CH < y < N - 12 and lt[y, x]: R.append((x, y))
    return R
for z in M['NZ'] + M['BZ']: CO[z] = corners(f'neck_{z}')
DR = {v: corners('neck' + v, True) for v in ('front', 'back') if v in VS}; cnt = lambda c: len(c) if c is not None else 0; df, db = max(cnt(DR.get('front')), cnt(CO.get(0))), cnt(DR.get('back'))
if CO.get(0) is not None:
    say('LOOK' if max(cnt(CO[z]) for z in M['NZ']) > df + 1 or max(cnt(CO[z]) for z in M['BZ']) > db + 2 else 'OK', f'inward corners in the edge between dark and light cloth (drawn: front {cnt(DR.get("front"))}, back {db}): ' + ', '.join(f'{z} deg {len(CO[z])}' for z in CO if CO[z] is not None) + ' (many more than drawn = the edge runs in steps or the cloth below comes through it)')
# the same edge, how ragged: mean distance between the edge and its smoothed line. A torn edge (cloth below comes through) has many small teeth and no corner
def smooth(p, s):
    r = int(4 * s); w = np.exp(-.5 * (np.arange(-r, r + 1) / s) ** 2); w /= w.sum(); q = np.vstack([p[-r:], p, p[:r]]); return np.stack([np.convolve(q[:, k], w, 'valid') for k in (0, 1)], 1)
def ragged(n, drawing=False):
    I = ids(n); im = rd(n + '-drawing') if drawing else rd(n); cl = cv2.morphologyEx(u8(I['a'] | I['b'] | I['x']), cv2.MORPH_CLOSE, EL(5)) > 0; L = cv2.cvtColor(im, cv2.COLOR_BGR2LAB)[..., 0].astype(int)
    if cl.sum() < 5000: return None
    lo, hi = np.percentile(L[cl], (8, 92))
    if hi - lo < 100: return None
    k = cv2.morphologyEx(u8(cl & (L < (lo + hi) / 2)), cv2.MORPH_OPEN, EL(3)); lt = cv2.dilate(cv2.morphologyEx(u8(cl & (L > (lo + hi) / 2)), cv2.MORPH_OPEN, EL(11)), EL(9)) > 0; R = []
    for c in cv2.findContours(k, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0]:
        if len(c) < 300: continue
        p = c[:, 0].astype(float); d = np.hypot(*(smooth(p, 2) - smooth(p, 9)).T); R += list(d[lt[c[:, 0, 1], c[:, 0, 0]] & (p[:, 1] > CH) & (p[:, 1] < N - 12) & (p[:, 0] > 12) & (p[:, 0] < N - 12)])
    return float(np.mean(R)) if len(R) > 200 else None
RG = [(v, ragged('neck' + v, True), ragged('neck' + v)) for v in ('front', 'back') if v in VS]; RG = [q for q in RG if None not in q]
if RG: say('LOOK' if any(m > d + .35 for _, d, m in RG) else 'OK', 'raggedness of that edge, drawn / model: ' + ', '.join(f'{v} {d:.2f} / {m:.2f}' for v, d, m in RG) + ' (over 0.35 more than drawn = torn: the cloth below comes through, lift the edge)')
# ---- 7 colours, and soft grey on light cloth
lab = lambda im: cv2.cvtColor((im / 255).astype(np.float32), cv2.COLOR_BGR2LAB); C = []
for v in VS:
    a, b = lab(rd(v + '-body-drawing')), lab(rd(v + '-body')); dm = cv2.erode(u8(drawn(v + '-body')), EL(9)) > 0
    for k, t in (('hair', 'hair'), ('a', 'cloth A'), ('b', 'cloth B')):
        m = (cv2.erode(u8(ids(v + '-body')[k]), EL(9)) > 0) & dm
        if m.sum() < 1500: continue
        e = float(np.linalg.norm(np.median(a[m], 0) - np.median(b[m], 0))); C.append((e, f'{v} {t} {e:.0f}'))
say('LOOK' if any(e > 9 for e, _ in C) else 'OK', 'colour difference (dE of the medians, over 9 is visible): ' + ', '.join(t for _, t in C))
def grey(im, m):
    L = lab(im)[..., 0]; m = cv2.erode(u8(m), EL(9)) > 0
    if m.sum() < 3000 or np.percentile(L[m], 60) < 82: return None
    return 100 * float(((np.percentile(L[m], 60) - cv2.GaussianBlur(L, (0, 0), 3))[m] > 3).mean())
if 'front' in VS:
    I = ids('neckfront'); m = (I['a'] | I['b'] | I['x']) & drawn('neckfront'); L = lab(rd('neckfront'))[..., 0]; L2 = lab(rd('neckfront-drawing'))[..., 0]; m &= (L > 70) & (L2 > 70); g = [grey(rd(n), m) for n in ('neckfront-drawing', 'neckfront')]
    if None not in g: say('LOOK' if g[1] > g[0] + 4 else 'OK', f'soft grey on the light cloth of the chest: drawn {g[0]:.0f} %, model {g[1]:.0f} %')
# ---- sheet
from PIL import Image, ImageDraw, ImageFont
def font(s):
    for f in ('C:/Windows/Fonts/meiryob.ttc', '/System/Library/Fonts/ヒラギノ角ゴシック W6.ttc', '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'):
        if os.path.exists(f): return ImageFont.truetype(f, s), True
    return ImageFont.load_default(s), False
def tag(im, ja, en, c=(20, 20, 20), s=24):
    f, j = font(s); p = Image.fromarray(cv2.cvtColor(im, cv2.COLOR_BGR2RGB)); ImageDraw.Draw(p).text((12, 6), ja if j else en, font=f, fill=c); return cv2.cvtColor(np.array(p), cv2.COLOR_RGB2BGR)
def over(n):
    a, b = drawn(n), built(n); c = np.uint8(rd(n) * .45 + 135); o = lambda m: cv2.morphologyEx(u8(m), cv2.MORPH_OPEN, EL(5)) > 0; c[o(b & ~a)] = (40, 60, 235); c[o(a & ~b)] = (225, 120, 30); return c
fit = lambda im, w, h=None: cv2.resize(im, (w, h or w), interpolation=cv2.INTER_AREA); n = len(VS); w = 1680 // n; jv = {'front': '正面', 'side': '左横', 'back': '後ろ'}; rows = []
line = lambda L: rows.append(np.hstack(L)[:, :1680] if sum(i.shape[1] for i in L) >= 1680 else cv2.copyMakeBorder(np.hstack(L), 0, 0, 0, 1680 - sum(i.shape[1] for i in L), cv2.BORDER_CONSTANT, value=(255, 255, 255)))
line([tag(fit(rd(v + '-head-drawing'), w), jv[v] + ' 設定画', v + ' drawing') for v in VS]); line([tag(fit(rd(v + '-head'), w), 'モデル', 'model') for v in VS])
line([tag(fit(over(v + '-head'), w), '赤=はみ出し 青=足りない', 'red = too wide, blue = missing') for v in VS])
if HL: line([tag(fit(HL[v][1], w), '緑=線が一致 赤=設定画だけの線', 'green = line found, red = only drawn') if v in HL else np.full((w, w, 3), 255, np.uint8) for v in VS])
for v in FC: line([tag(fit(rd(v + '-close-drawing'), 560), '顔 設定画', 'face, drawing'), tag(fit(rd(v + '-close'), 560), '顔 モデル', 'face, model'), tag(fit(FC[v], 560), '緑=線が一致 赤=設定画だけ 青=モデル', 'green = found, red = only drawn, blue = model')])
def jaw(z, e):
    im = rd(f'face_{z}_{e}-normal'); d, x, y = J[(z, e)]
    if d > .006 * FW: cv2.circle(im, (int(x), int(y)), 34, (255, 255, 255), 7)
    return tag(fit(im, 420), f'顔だけ {z}° 上{e}° 凹み{d:.1f}mm', f'face {z} deg, {e} above: hollow {d:.1f} mm', (255, 255, 255), 20)
line([jaw(0, 0), jaw(30, 20), jaw(0, 35), jaw(30, 50)])
def neck(z):
    im = rd(f'neck_{z}')
    for x, y, a, b in NK.get(z, []): cv2.rectangle(im, (x - 10, y - 10), (x + a + 10, y + b + 10), (200, 0, 200), 5)
    for x, y in CO[z] or []: cv2.circle(im, (x, y), 24, (0, 0, 255), 5)
    return tag(fit(im, 560), f'首と襟 {z}° (赤丸=襟の角 紫=首の線)', f'neck {z} deg (red = corner, purple = line)', s=20)
line([neck(-45), neck(0), neck(45)]); line([neck(z) for z in M['BZ']]); line([tag(fit(over(v + '-body'), w), '全身 赤=はみ出し 青=足りない', 'whole figure') for v in VS])
os.makedirs(os.path.dirname(OUT) or '.', exist_ok=True)
if FC: cv2.imencode('.png', np.vstack([np.hstack([fit(rd(v + s), 560) for s in ('-close-drawing', '-close')] + [fit(FC[v], 560)]) for v in FC]))[1].tofile(OUT[:-4] + '-face.png')  # the face alone, to show to the client
cv2.imencode('.png', np.vstack(rows))[1].tofile(OUT); open(OUT[:-4] + '.txt', 'w', encoding='utf8').write('\n'.join(LINES + [''] + T) + '\n'); print('\n'.join(LINES)); print(f'{M["slug"]}: {bad} FAIL. Sheet {OUT}, row table {OUT[:-4]}.txt'); sys.exit(1 if bad else 0)
