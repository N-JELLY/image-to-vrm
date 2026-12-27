// The fringe as ONE surface (F.fringeShell), the roof as ONE dome a side (F.crownShell), one picture for both and for the two big side locks (F.shellPicture). Only the tables are kasumi's own.
// Front: [x,y] read in concept.png, from her right temple to the parting; every edge ends where its two locks part. Corner: [f,y], f 1 = front of the fringe .. 0 forehead, from side.png
const fringe={by:'point',lead:24,ends:['under','corner'],bend:[0,0,1,3,1],curl:[1380,1312],edges:[
 [[12,1443],[-3,1443],[-18,1435],[-31,1421],[-41,1405],[-48,1389],[-52.5,1373],[-55.5,1357],[-57.5,1343]],
 [[13,1443.5],[2,1441],[-12,1432],[-23,1417],[-31,1401],[-36.5,1385],[-39.5,1370],[-41.4,1355]],
 [[13.6,1444],[6,1438],[-3,1426],[-11,1409],[-16.5,1393],[-20.3,1378],[-23.2,1364]],
 [[14,1444],[8.5,1437],[4,1422],[1,1405],[-2.5,1387],[-7,1369],[-12.5,1351],[-16,1340]],
 [[14.5,1444.5],[11.5,1434],[10.8,1418],[10.6,1400],[9.2,1382],[6.2,1366],[2.4,1353]],
 [[15,1445],[15.2,1433],[15.8,1417],[16.4,1400],[16.4,1383],[14.8,1366],[11.4,1350],[6.6,1337]]],
 tips:[[-53.2,1331],[-41,1330],[-21,1326],[-18.5,1311],[-6,1315]],
 corner:{edges:[[[.54,1445],[.54,1432],[.53,1416],[.52,1400],[.51,1383],[.5,1366],[.49,1348],[.48,1335]],[[.05,1443],[.05,1430],[.05,1414],[.05,1398],[.03,1381],[.02,1364],[.01,1347]]],tips:[[.74,1303],[.2,1319]]}};
const crown=PART=>({part:PART,inside:'#5a5690',rear:'#6865a2'});
let pic;const picture=(F,PART)=>pic??=F.shellPicture({fringe,crown:crown(PART),side:2,base:'#7f7bb6',root:'#625f9b',line:'#322e60',shade:'#433e78',shine:'#a9a5e4',lights:['#a9a5e4','#a3a0e0','#8c89c6','#a19ddd','#8a87c4'],tip:[[1372,'#b59ab8',0],[1342,'#b096b9',.62],[1314,'#cbb0c2',.95]],sideTip:[[1340,'#8f86ba',0],[1312,'#9088bb',.8]],
 grad:[[1448,'#625f9b'],[1420,'#6d6aa8'],[1395,'#7976b3'],[1365,'#7f7bb6'],[1310,'#7a76b1']],gradCrown:[[1458,'#64619d'],[1430,'#6d6aa8'],[1400,'#7774b1'],[1340,'#7a77b2'],[1240,'#7673ae']],
 cells:{fringe:[15,17,17,19,10,11,10,9],side:[24,24],crown:[21,24,24,24]},top:1452,bottom:1306,ends:[1343,1355,1364,1340,1353,1337,1331,1344,1347],crownEnds:[1300,1292,1268,1262,1244],
 fine:{10:[[.35,.42,1440,1330,1],[.68,.62,1420,1310,.8]],11:[[.34,.42,1458,1340,1.3],[.62,.55,1410,1285,.8]],12:[[.2,.28,1446,1350,.8],[.52,.5,1460,1290,1.5],[.8,.72,1420,1300,.9]],13:[[.35,.4,1440,1300,.9],[.7,.62,1410,1270,.9]],0:[[.5,.56,1412,1338,.8]],1:[[.34,.46,1426,1334,.9]],2:[[.6,.55,1410,1332,.9]],3:[[.3,.42,1424,1322,.9],[.72,.62,1398,1326,.6]],4:[],5:[],6:[],7:[],8:[[.3,.36,1424,1326,1],[.66,.58,1404,1318,.8]],9:[[.3,.42,1418,1322,1],[.7,.6,1400,1318,.75]]}});
module.exports={
build(F,Hu){F.fringeShell('FrShell',Hu,{...fringe,inside:'#5f5a92',pic:picture(F,require('./hull.cjs').PART)})},
roof(F,Hu,PART){F.crownShell('ToShell',Hu,{...crown(PART),pic:picture(F,PART)})},
// after F.strandLines: the two big side locks get their cells of the same picture
skin(F){pic.paint('FrE','side',0,{flip:true});pic.paint('FrL','side',1);const M=pic.mat;
 F.bigPicture(M); // only six pictures get a large place in the sheet
 pic.fine()}};
