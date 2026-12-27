// ウェイト破綻チェック用 VRMA 生成スクリプト（依存なし）
//   node make-weight-check.mjs [出力先.vrma]
// ポーズ n は t = n 秒ちょうどに完成し、HOLD 秒静止してから次へ移る。
// 角度を変えたいときは下の POSES を編集して再実行する。
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const HOLD = 0.5;          // 静止時間（秒）。1 ポーズは 1 秒固定
const MOVE_KEYS = 10;      // 移行中のキー数

// ---------- クォータニオン ----------
const mul = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
const ID = [0, 0, 0, 1];
const AXIS = { x: 0, y: 1, z: 2 };
// R('x40 z-75') = Rx(40°)・Rz(-75°)（右側が先に効く）
const R = (s) => s.trim().split(/\s+/).reduce((q, tok) => {
  const h = (parseFloat(tok.slice(1)) * Math.PI) / 360;
  const r = [0, 0, 0, Math.cos(h)];
  r[AXIS[tok[0]]] = Math.sin(h);
  return mul(q, r);
}, ID);
const rot = (q, v) => {
  const [x, y, z] = mul(mul(q, [...v, 0]), [-q[0], -q[1], -q[2], q[3]]);
  return [x, y, z];
};
const slerp = (a, b, t) => {
  let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  if (d < 0) { b = b.map((v) => -v); d = -d; }
  if (d > 0.99999) return a.map((v, i) => v + (b[i] - v) * t);
  const th = Math.acos(d), s = Math.sin(th);
  return a.map((v, i) => (v * Math.sin((1 - t) * th) + b[i] * Math.sin(t * th)) / s);
};
const add = (a, b) => a.map((v, i) => v + b[i]);
const smooth = (t) => t * t * (3 - 2 * t);

// ---------- 骨格（T ポーズ・+Z 向き・左手が +X） ----------
const BONES = []; // { name, parent, t }
const bone = (name, parent, t) => BONES.push({ name, parent, t });
bone('hips', null, [0, 0.95, 0]);
bone('spine', 'hips', [0, 0.07, 0]);
bone('chest', 'spine', [0, 0.12, 0]);
bone('upperChest', 'chest', [0, 0.12, 0]);
bone('neck', 'upperChest', [0, 0.14, 0]);
bone('head', 'neck', [0, 0.08, 0]);
for (const [side, s] of [['left', 1], ['right', -1]]) {
  const b = (n, p, t) => bone(side + n, p === 'hips' || p === 'upperChest' ? p : side + p, [t[0] * s, t[1], t[2]]);
  b('UpperLeg', 'hips', [0.085, -0.05, 0]);
  b('LowerLeg', 'UpperLeg', [0, -0.40, 0]);
  b('Foot', 'LowerLeg', [0, -0.42, 0]);
  b('Toes', 'Foot', [0, -0.06, 0.12]);
  b('Shoulder', 'upperChest', [0.03, 0.09, 0]);
  b('UpperArm', 'Shoulder', [0.10, 0, 0]);
  b('LowerArm', 'UpperArm', [0.25, 0, 0]);
  b('Hand', 'LowerArm', [0.23, 0, 0]);
  b('ThumbMetacarpal', 'Hand', [0.02, -0.01, 0.02]);
  b('ThumbProximal', 'ThumbMetacarpal', [0.028, 0, 0.028]);
  b('ThumbDistal', 'ThumbProximal', [0.02, 0, 0.02]);
  for (const [f, z, l] of [['Index', 0.025, 0.036], ['Middle', 0.005, 0.040], ['Ring', -0.014, 0.036], ['Little', -0.032, 0.028]]) {
    b(f + 'Proximal', 'Hand', [0.08, 0, z]);
    b(f + 'Intermediate', f + 'Proximal', [l, 0, 0]);
    b(f + 'Distal', f + 'Intermediate', [l * 0.65, 0, 0]);
  }
}
const FINGERS = ['Index', 'Middle', 'Ring', 'Little'];

// ---------- ポーズ記述の部品（左側で書き、右側は鏡写し） ----------
const mirrorQ = ([x, y, z, w]) => [x, -y, -z, w];
const one = (side, o) => Object.fromEntries(Object.entries(o).map(([k, v]) => {
  const q = R(v);
  return [side + k, side === 'left' ? q : mirrorQ(q)];
}));
const L = (o) => one('left', o);
const Rt = (o) => one('right', o);
const both = (o) => ({ ...L(o), ...Rt(o) });
const mid = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, R(v)]));
const torso = (ax, deg) => mid({ spine: ax + deg * 0.35, chest: ax + deg * 0.35, upperChest: ax + deg * 0.3 });
const neck = (ax, deg) => mid({ neck: ax + deg * 0.45, head: ax + deg * 0.55 });

const DOWN = { UpperArm: 'z-75' };
const OPEN = { UpperArm: 'z-50' };   // 胴・脚の確認中に腕が邪魔をしない角度
const FIST = {
  ...Object.fromEntries(FINGERS.flatMap((f) => [[f + 'Proximal', 'z-80'], [f + 'Intermediate', 'z-95'], [f + 'Distal', 'z-60']])),
  ThumbMetacarpal: 'z-25 y15', ThumbProximal: 'y35', ThumbDistal: 'y50',
};
const SPREAD = {
  IndexProximal: 'y-15 z8', MiddleProximal: 'y-3 z8', RingProximal: 'y10 z8', LittleProximal: 'y22 z8',
  ThumbMetacarpal: 'y-10', ThumbProximal: 'y-5',
};
const HOOK = {
  ...Object.fromEntries(FINGERS.flatMap((f) => [[f + 'Intermediate', 'z-95'], [f + 'Distal', 'z-60']])),
  ThumbMetacarpal: 'z-40 y20', ThumbProximal: 'y20', ThumbDistal: 'y20',
};

// [区分, 名前, 見る場所, 回転, 接地させる足（既定は両足）]
export const POSES = [
  ['基準', 'Tポーズ', 'バインド姿勢の歪み', {}],

  ['肩・腕', '腕を下ろす', '脇・肩の丸み', both(DOWN)],
  ['肩・腕', 'バンザイ', '脇・肩の上・胸の引っ張られ', both({ Shoulder: 'z20', UpperArm: 'z65' })],
  ['肩・腕', '前ならえ', '脇の前・胸・肩甲骨まわり', both({ Shoulder: 'y-12', UpperArm: 'y-78' })],
  ['肩・腕', '胸の前で抱える', '胸の潰れ・肩の後ろ', both({ Shoulder: 'y-18', UpperArm: 'y-87 z-10', LowerArm: 'y-65' })],
  ['肩・腕', '腕を後ろへ引く', '肩の前・脇の後ろ', both({ Shoulder: 'y10', UpperArm: 'x45 z-72' })],
  ['肩・腕', '肩をすくめる', '首の付け根・鎖骨', both({ Shoulder: 'z25', UpperArm: 'z-85' })],
  ['肩・腕', '肘90°で前腕を上へ', '上腕のねじれ・肘の角', both({ UpperArm: 'x-85', LowerArm: 'y-90' })],
  ['肩・腕', '肘90°で前腕を下へ', '上腕の逆ねじれ・肩', both({ UpperArm: 'x65', LowerArm: 'y-90' })],
  ['肩・腕', '肘を最大まで曲げる', '肘の内側の潰れ・外側の尖り', both({ LowerArm: 'y-140' })],

  ['手首・指', '前腕ねじり（手のひら前）', '前腕・肘の雑巾絞り', both({ LowerArm: 'x-75' })],
  ['手首・指', '前腕ねじり（手のひら後ろ）', '前腕・肘の雑巾絞り', both({ LowerArm: 'x75' })],
  ['手首・指', '手首を下へ曲げる', '手首の甲側・袖口', both({ Hand: 'z-70' })],
  ['手首・指', '手首を上へ反らす', '手首の内側・袖口', both({ Hand: 'z65' })],
  ['手首・指', '指を開く＋手首を親指側へ', '指の股・親指の付け根', both({ Hand: 'y-20', ...SPREAD })],
  ['手首・指', '指の第2関節から曲げる', '隣の指への影響・指の腹', both({ Hand: 'y25', ...HOOK })],
  ['手首・指', '握りこぶし', '拳の角・指の潰れ', both(FIST)],

  ['胴', '前に曲げる', '腹の潰れ・背中の伸び', { ...both(OPEN), ...torso('x', 65) }],
  ['胴', '後ろに反らす', '腹・胸の伸び・腰', { ...both(OPEN), ...torso('x', -40) }],
  ['胴', '左に倒す', '脇腹の潰れと伸び', { ...both(OPEN), ...torso('z', -40) }],
  ['胴', '右に倒す', '脇腹の潰れと伸び', { ...both(OPEN), ...torso('z', 40) }],
  ['胴', '左にひねる', 'くびれの細り', { ...both(OPEN), ...torso('y', 55) }],
  ['胴', '右にひねる', 'くびれの細り', { ...both(OPEN), ...torso('y', -55) }],

  ['首＋足首', 'うつむく＋つま先立ち', 'のど・うなじ／足首・足指', { ...both({ ...DOWN, Foot: 'x40', Toes: 'x-40' }), ...neck('x', 45) }],
  ['首＋足首', '見上げる＋かかと立ち', 'のど・うなじ／足首の前', { ...both({ ...DOWN, Foot: 'x-25' }), ...neck('x', -50) }],
  ['首＋足首', '左を向く＋足裏を内へ', '首のねじれ・髪・襟／くるぶし', { ...both({ ...DOWN, Foot: 'z20' }), ...neck('y', 75) }],
  ['首＋足首', '右を向く＋足裏を外へ', '首のねじれ・髪・襟／くるぶし', { ...both({ ...DOWN, Foot: 'z-15' }), ...neck('y', -75) }],
  ['首＋足首', '首を左へ傾ける', '首すじ・襟', { ...both(DOWN), ...neck('z', -40) }],
  ['首＋足首', '首を右へ傾ける', '首すじ・襟', { ...both(DOWN), ...neck('z', 40) }],

  ['股・膝', '左脚を前・右脚を後ろ', '鼠径部・尻・スカート', { ...both(OPEN), ...L({ UpperLeg: 'x-85' }), ...Rt({ UpperLeg: 'x25' }) }, 'right'],
  ['股・膝', '右脚を前・左脚を後ろ', '鼠径部・尻・スカート', { ...both(OPEN), ...Rt({ UpperLeg: 'x-85' }), ...L({ UpperLeg: 'x25' }) }, 'left'],
  ['股・膝', '開脚', '股下・内もも・腰の横', both({ ...OPEN, UpperLeg: 'z50' })],
  ['股・膝', 'つま先を外へ', '太もものねじれ・尻', both({ ...OPEN, UpperLeg: 'y45' })],
  ['股・膝', 'つま先を内へ', '太もものねじれ・腰の横', both({ ...OPEN, UpperLeg: 'z8 y-35' })],
  ['股・膝', '左の膝を最大まで曲げる', '膝裏の潰れ・膝の皿', { ...both(OPEN), ...L({ LowerLeg: 'x135' }) }, 'right'],
  ['股・膝', '右の膝を最大まで曲げる', '膝裏の潰れ・膝の皿', { ...both(OPEN), ...Rt({ LowerLeg: 'x135' }) }, 'left'],
  ['股・膝', '椅子に座る', '股関節の折れ目・尻の角', both({ ...OPEN, UpperLeg: 'x-90 z6', LowerLeg: 'x90' })],
  ['股・膝', '深くしゃがむ', '股・膝・尻の同時の潰れ', { ...both({ ...OPEN, UpperLeg: 'x-115 z14', LowerLeg: 'x130', Foot: 'x-25' }), ...mid({ hips: 'x10' }), ...torso('x', 20) }],
  ['股・膝', 'あぐら', '股の外回し＋膝', both({ ...OPEN, UpperLeg: 'y50 x-82 y75', LowerLeg: 'x120' })],

  ['複合', '前屈して手を下へ', '背中〜尻〜もも裏の伸び', { ...both({ UpperArm: 'y-90', UpperLeg: 'x-65' }), ...mid({ hips: 'x65' }), ...torso('x', 60) }],
  ['複合', '左腕を上げて右へ倒しひねる', '脇〜脇腹〜腰のつながり', {
    ...L({ Shoulder: 'z20', UpperArm: 'z65' }), ...Rt({ UpperArm: 'z-50', LowerArm: 'y-90' }),
    ...mid({ spine: 'y-14 z10', chest: 'y-14 z10', upperChest: 'y-10 z8' }), ...neck('y', -40),
  }],
  ['複合', '右腕を上げて左へ倒しひねる', '脇〜脇腹〜腰のつながり', {
    ...Rt({ Shoulder: 'z20', UpperArm: 'z65' }), ...L({ UpperArm: 'z-50', LowerArm: 'y-90' }),
    ...mid({ spine: 'y14 z-10', chest: 'y14 z-10', upperChest: 'y10 z-8' }), ...neck('y', 40),
  }],
  ['基準', 'Tポーズに戻る', 'ループのつなぎ', {}],
];

// ---------- 接地（腰の高さと前後左右） ----------
const CONTACT = [ // [ボーン, 局所位置]
  ['hips', [0, -0.13, -0.06]],
  ...['left', 'right'].flatMap((s) => [
    [s + 'LowerLeg', [0, 0, 0.05]],
    [s + 'Foot', [0, -0.08, -0.05]], [s + 'Toes', [0, -0.02, 0]], [s + 'Toes', [0, -0.02, 0.07]],
  ]),
];
function fk(rotOf) {
  const w = {};
  for (const b of BONES) {
    const p = b.parent ? w[b.parent] : { q: ID, p: [0, 0, 0] };
    w[b.name] = { q: mul(p.q, rotOf(b.name)), p: b.parent ? add(p.p, rot(p.q, b.t)) : [0, 0, 0] };
  }
  return w; // 腰を原点とする
}
const hipsHeight = (w) => -Math.min(...CONTACT.map(([b, o]) => w[b].p[1] + rot(w[b].q, o)[1]));
const REST = fk(() => ID);
const HEIGHT_FIX = BONES[0].t[1] - hipsHeight(REST);
function hipsXZ(w, foot) {
  const feet = foot ? [foot + 'Foot'] : ['leftFoot', 'rightFoot'];
  return [0, 2].map((i) => feet.reduce((s, f) => s + REST[f].p[i] - w[f].p[i], 0) / feet.length);
}

// ---------- キーフレーム ----------
const rotAt = (pose) => (name) => pose[3][name] ?? ID;
const anchors = POSES.map((p) => hipsXZ(fk(rotAt(p)), p[4]));
const rotKeys = Object.fromEntries(BONES.map((b) => [b.name, { t: [], v: [] }]));
const posKeys = { t: [], v: [] };
const same = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 1e-6);
const sampleHips = (time, rotOf, xz) => {
  posKeys.t.push(time);
  posKeys.v.push([xz[0], hipsHeight(fk(rotOf)) + HEIGHT_FIX, xz[1]]);
};
const pushRot = (name, time, q) => {
  const k = rotKeys[name], last = k.v.at(-1);
  if (last && last.reduce((s, v, i) => s + v * q[i], 0) < 0) q = q.map((v) => -v);
  k.t.push(time); k.v.push(q);
};
const DURATION = POSES.length - 1;
POSES.forEach((pose, i) => {
  const cur = rotAt(pose), next = POSES[i + 1] && rotAt(POSES[i + 1]);
  if (i === 0) for (const b of BONES) pushRot(b.name, 0, cur(b.name));
  sampleHips(i, cur, anchors[i]);
  if (!next) {
    for (const b of BONES) if (rotKeys[b.name].t.at(-1) < i) pushRot(b.name, i, cur(b.name));
    return;
  }
  const at = (u) => (name) => slerp(cur(name), next(name), u);
  for (let k = 0; k <= MOVE_KEYS; k++) {
    const u = smooth(k / MOVE_KEYS), time = i + HOLD + ((1 - HOLD) * k) / MOVE_KEYS;
    for (const b of BONES) if (!same(cur(b.name), next(b.name))) pushRot(b.name, time, at(u)(b.name));
    if (k < MOVE_KEYS) sampleHips(time, at(u), anchors[i].map((v, j) => v + (anchors[i + 1][j] - v) * u));
  }
});

// ---------- GLB 書き出し ----------
export function build() {
  const chunks = [], bufferViews = [], accessors = [];
  let offset = 0;
  const accessor = (rows, type) => {
    const flat = new Float32Array(rows.flat());
    const buf = Buffer.from(flat.buffer);
    bufferViews.push({ buffer: 0, byteOffset: offset, byteLength: buf.length });
    chunks.push(buf); offset += buf.length;
    const a = { bufferView: bufferViews.length - 1, componentType: 5126, count: rows.length, type };
    if (type === 'SCALAR') { a.min = [Math.min(...flat)]; a.max = [Math.max(...flat)]; }
    return accessors.push(a) - 1;
  };
  const index = Object.fromEntries(BONES.map((b, i) => [b.name, i + 1]));
  const nodes = [{ name: 'root', children: [1] }, ...BONES.map((b) => {
    const children = BONES.filter((c) => c.parent === b.name).map((c) => index[c.name]);
    return { name: b.name, translation: b.t, ...(children.length && { children }) };
  })];
  const samplers = [], channels = [];
  const channel = (node, path, keys, type) => {
    samplers.push({ input: accessor(keys.t.map((t) => [t]), 'SCALAR'), output: accessor(keys.v, type), interpolation: 'LINEAR' });
    channels.push({ sampler: samplers.length - 1, target: { node, path } });
  };
  channel(index.hips, 'translation', posKeys, 'VEC3');
  for (const b of BONES) channel(index[b.name], 'rotation', rotKeys[b.name], 'VEC4');
  const json = {
    asset: { version: '2.0', generator: 'make-weight-check.mjs' },
    extensionsUsed: ['VRMC_vrm_animation'],
    extensions: {
      VRMC_vrm_animation: {
        specVersion: '1.0',
        humanoid: { humanBones: Object.fromEntries(BONES.map((b) => [b.name, { node: index[b.name] }])) },
      },
    },
    scene: 0, scenes: [{ nodes: [0] }], nodes,
    animations: [{ name: 'WeightCheck', samplers, channels }],
    accessors, bufferViews, buffers: [{ byteLength: offset }],
  };
  let j = Buffer.from(JSON.stringify(json));
  j = Buffer.concat([j, Buffer.alloc((4 - (j.length % 4)) % 4, 0x20)]);
  const bin = Buffer.concat(chunks);
  const u32 = (...n) => { const b = Buffer.alloc(n.length * 4); n.forEach((v, i) => b.writeUInt32LE(v, i * 4)); return b; };
  return Buffer.concat([
    u32(0x46546c67, 2, 12 + 8 + j.length + 8 + bin.length),
    u32(j.length, 0x4e4f534a), j, u32(bin.length, 0x004e4942), bin,
  ]);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const out = process.argv[2] ?? 'weight-check.vrma';
  const glb = build();
  writeFileSync(out, glb);
  console.log(`${out}: ${POSES.length} ポーズ / ${DURATION} 秒 / ${(glb.length / 1024).toFixed(0)} KB`);
}
