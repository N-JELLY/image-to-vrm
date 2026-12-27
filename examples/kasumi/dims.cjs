// Shared measurements of kasumi, author pixels (X +left of the character, Y up from the soles, Z toward the viewer). cx 508, sideFit dz -40. 1 px = 1.086 mm.
// Front drawing decides, then side, then back. Side drawing: its head is 5 % taller (chin 1228 instead of 1240) and shoulders, belt, hem lie 12-17 px lower: take only DEPTHS from it.
module.exports={
 cx:508,foot:1491,dz:-40,
 joints:{hips:[0,800,-5],neck:[0,1205,-10],head:[0,1262,-6],shoulder:[92,1160,-17],elbow:[163,985,-22],wrist:[234,815,-12],handEnd:[266,690,-6],leg:[56,745,0],knee:[104,420,-8],ankle:[130,98,-15],toe:[148,20,62]},
 head:{hairTop:1460,skullTop:1455,chin:1240,mouth:1270,noseDot:1289,irisY:1319,brow:1356,cheekHalf:60,noseTipZ:97,foreheadZ:62,cz:-6},
 // whole hair mass, [y, half width, z front, z back]; below 1240 only the BACK hair (it hangs behind the arms, z front = its front edge beside the body)
 hair:[[1460,4,30,-30],[1440,50,72,-66],[1400,84,98,-100],[1350,96,112,-113],[1300,99,60,-114],[1250,104,-20,-115],[1200,110,-40,-118],[1150,118,-62,-128],[1100,128,-66,-140],[1050,142,-68,-153],[1000,156,-70,-170],[950,170,-74,-190],[900,182,-84,-203],[850,192,-98,-212],[800,200,-112,-215],[750,204,-124,-213],[700,200,-130,-206],[650,172,-134,-185],[622,0,-160,-165]],
 // bodice [y, half width, z front, z back], outer face of the cloth
 bodice:[[1195,64,34,-46],[1180,84,44,-56],[1150,85,70,-64],[1130,85,84,-66],[1100,83,93,-67],[1075,79,95,-64],[1050,73,89,-59],[1025,66,80,-54],[1000,66,76,-54],[980,68,75,-56]],
 collar:{top:[1236,1214],bottom:1190,half:36,z:[32,-44]}, // stand collar: its upper edge falls from the side (1236) to the notch in front (1214)
 belt:{top:1022,bottom:978,half:67},
 // skirt [y, half width, z front, z back]; hem level at about 505 (the drawn hem 486 in the middle, 540 at the sides is only perspective)
 skirt:[[985,68,75,-56],[950,80,90,-62],[900,99,110,-76],[850,117,126,-91],[800,135,141,-106],[750,152,154,-121],[700,170,166,-135],[650,187,176,-148],[600,205,184,-160],[550,223,191,-171],[505,236,196,-179]],
 // sleeve axis runs shoulder-elbow-wrist; [share of the way shoulder->wrist, radius across, radius in depth]
 sleeve:[[0,34,34],[.15,36,36],[.35,38,37],[.55,46,42],[.75,60,52],[.86,62,54],[.93,48,42],[.97,30,27]],
 cuff:{from:.955,to:1.06,r:26},
 col:{hair:'#6f69ab',hairDark:'#4a4478',hairLine:'#3b3766',hairShine:'#a9a2e2',navy:'#2c3055',navyDark:'#1f2240',gold:'#e9b949',goldLight:'#fbcf6b',white:'#f7f0f3',whiteShade:'#d8cfe0',skin:'#ffe9de',tights:'#3c385a',shoe:'#2f3159',ink:'#1b1c33'}};
