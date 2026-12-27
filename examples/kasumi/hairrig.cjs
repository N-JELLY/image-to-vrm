// カスミ: movement of the hair = F.longHairRig (parts/longhair.cjs) with her numbers. Back hair 3 columns x 5 links, the long side locks one chain x 3 links each.
// All numbers are measured from D.hair, D.bodice, D.skirt, D.sleeve
module.exports={setup(F){F.longHairRig({rows:F.D.hair,ease:false,
 back:{y:[1215,1100,985,870,755,640],x:100,z:-110},side:{y:[1222,1160,1098,1036],x:100,z:64},
 // [bone, half length, y, z of the rear side, radius]; thighs: the skirt goes along with a leg that swings back; chest: bust, and the place of the lowered upper arm
 rolls:[['upperChest',110,1145,-48],['spine',110,1025,-37],['hips',110,900,-37],['hips',110,800,-41],['hips',20,665,-78,36]],
 thigh:[[56,690,12],[88,540,12],58],chest:{a:[0,1120,42],b:[0,1050,42],r:84,arm:66}})}};
