// Shared by hairfront.cjs and hairback.cjs: mass of the hair on the HEAD = skull + thickness (not the drawn outline; strands add 3-11 px). Rows [y,xl,xr,zf,zb,zc]
module.exports={
 ROWS:[[1462.4,-3,3,6,-16,-6],[1460.4,-16,16,24,-30,-7],[1456.2,-28.8,28.8,40,-41,-9],[1450.6,-39,39,55,-51,-11],[1442.4,-50.5,50.5,71,-62.5,-14],[1430,-62,62,87,-76,-17],[1412,-75.5,75.5,97,-89,-22],[1395,-85,85,101,-96,-26],[1375,-92.5,92.5,102,-102,-29],[1350,-96,96,101,-105,-30],[1320,-98,98,95,-106,-30],[1290,-98,98,84,-107,-32],[1265,-95.8,95.8,66,-108,-34],[1240,-95,95,42,-110,-36]]/* left = right: the drawn outline differs by 1-2 px a side, no reason to keep that */,
 WHORL:[0,1452,-25],            // back of the crown: the back strands start here
 PART:z=>{const t=Math.max(0,Math.min(1,(z+24)/78));return 14*t*t*(3-2*t)}, // x of the parting line, z from about 58 (hairline point, y about 1400) back to the whorl
 HAIRLINE:[14,1400],
 // border of the two makers: front = azimuth within about 80 degrees of the front (crown in front of the whorl, fringe, temples, side locks, tufts, pin); back = everything behind it, reaching 10-15 px under the front locks
 hull(F){return F.HU??=F.hairHull(module.exports.ROWS,{center:[0,1365,-18],skin:-9999,n:2.2})}};
