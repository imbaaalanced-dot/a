(() => {
  'use strict';
  const center={x:1536,y:1536};
  const point=(x,y)=>({x:center.x+x,y:center.y+y});
  const gates=[point(0,-600),point(600,0),point(0,600),point(-600,0)];
  const maze=[[-440,-440],[440,-440],[440,440],[-440,440],[-440,-160],[180,-160],[180,180],[0,180],[0,0]].map(([x,y])=>point(x,y));
  function segmentDistance(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy);}
  function pathDistance(p,path){let best=Infinity;for(let i=1;i<path.length;i++)best=Math.min(best,segmentDistance(p,path[i-1],path[i]));return best;}
  const laneSlots=[];
  for(const gate of gates){
    const dx=center.x-gate.x,dy=center.y-gate.y,length=Math.hypot(dx,dy),nx=-dy/length,ny=dx/length;
    for(const along of [165,325,485])for(const side of [-1,1]){
      const p={x:gate.x+dx*along/length+nx*104*side,y:gate.y+dy*along/length+ny*104*side};
      if(pathDistance(p,[gate,center])>=96&&Math.hypot(p.x-center.x,p.y-center.y)>145&&laneSlots.every(s=>Math.hypot(s.x-p.x,s.y-p.y)>94))laneSlots.push(p);
    }
  }
  const slots=[];
  for(let i=1;i<maze.length;i++){
    const a=maze[i-1],b=maze[i],length=Math.hypot(b.x-a.x,b.y-a.y),nx=-(b.y-a.y)/length,ny=(b.x-a.x)/length;
    for(let along=90;along<length-50;along+=160)for(const side of [-1,1]){
      const p={x:a.x+(b.x-a.x)*along/length+nx*88*side,y:a.y+(b.y-a.y)*along/length+ny*88*side};
      if(pathDistance(p,maze)>=70&&Math.hypot(p.x-center.x,p.y-center.y)>100&&slots.every(s=>Math.hypot(s.x-p.x,s.y-p.y)>100))slots.push(p);
    }
  }
  // Reference-derived layout: road along the lower edge, footpath to the left.
  // Joining points under tree crowns remain an approximation, not survey data.
  const kirchendePaths=[
    [[-340,-620],[-340,-260],[-250,-90],[0,0]],
    [[-700,480],[-340,480],[20,480],[20,180],[0,0]],
    [[700,480],[350,480],[20,480],[20,180],[0,0]],
    [[20,740],[20,480],[20,180],[0,0]]
  ].map(route=>route.map(([x,y])=>point(x,y)));
  const kirchendeSlots=[];
  const candidates=[[-450,-380],[-210,-360],[-470,-100],[-420,90],[-190,170],[-200,340],[270,310],[290,100],[190,-150],[20,-250],[430,320],[450,-150]];
  for(const [x,y] of candidates){const p=point(x,y);if(kirchendePaths.every(path=>pathDistance(p,path)>=64))kirchendeSlots.push(p);}
  // GPS reference: church OSM way 30729509 center approx 51.41905,7.42299;
  // memorial object/photo point approx 51.418844,7.423072 (Commons).
  // Approx 23 m north and 6 m west of lion at 22 playfield px/m.
  // Footprint is deliberately conservative; only relative layout is derived
  // from public geodata, not survey-grade building dimensions.
  const churchFootprint={left:-415,right:235,top:-700,bottom:-290};
  // User aerial reference, 18 October: northern lane follows the east side;
  // southern approaches share the village-road access. Illustrative, not surveyed.
  const churchPaths=[
    [[420,-1000],[420,-760],[420,-360],[350,-200],[200,-90],[0,0]],
    [[850,520],[450,520],[400,250],[250,100],[0,0]],
    [[-850,520],[-300,520],[-100,280],[-100,100],[0,0]],
    [[-850,-220],[-600,-220],[-420,-200],[-220,-180],[-100,-80],[0,0]]
  ].map(route=>route.map(([x,y])=>point(x,y)));
  // Keep a 40 px clearance from the wall for paths/tower markers.
  const outsideChurch=(x,y,padding=0)=>
    x<churchFootprint.left-padding||x>churchFootprint.right+padding||
    y<churchFootprint.top-padding||y>churchFootprint.bottom+padding;
  const churchSlots=[];
  // Upright roofs and the lion extend above their collision footprints.
  const churchCandidates=[
    [-760,-590],[-470,-810],[100,-900],[300,-850],[320,-680],
    [340,-345],[310,-210],[510,-210],[-740,-50],[-550,-65],
    [-380,20],[-220,-250],[-160,380],[100,330],[230,390],
    [440,340],[560,190],[380,60],[170,-220],[520,520]
  ];
  for(const [x,y] of churchCandidates){
    const pad=point(x,y);
    const clear=churchPaths.every(path=>pathDistance(pad,path)>=84)&&Math.hypot(x,y)>=165;
    if(clear&&outsideChurch(x,y,40)&&churchSlots.every(other=>Math.hypot(pad.x-other.x,pad.y-other.y)>95))
      churchSlots.push(pad);
  }
  // Annotated Goethestraße map: asymmetric park approaches and a separate air corridor.
  const goethePaths=[
    [[-900,720],[-600,570],[-770,340],[-660,70],[-440,-70],[-230,-50],[0,0]],
    [[730,-650],[730,-240],[750,130],[560,110],[290,50],[0,0]],
    [[1000,690],[760,490],[750,130],[560,110],[290,50],[0,0]]
  ].map(route=>route.map(([x,y])=>point(x,y)));
  const goetheSlots=[];
  for(const [x,y] of [[-600,-240],[-300,-280],[600,-240],[-450,60],[-300,60],[-600,210],[-450,510],[-450,660],[-150,210],[150,210],[450,210],[600,360],[600,660],[450,-90]]){
    const p=point(x,y);
    if(Math.hypot(x,y)>=190&&goethePaths.every(path=>pathDistance(p,path)>=92)&&
      goethePaths.some(path=>pathDistance(p,path)<245)&&goetheSlots.every(q=>Math.hypot(q.x-p.x,q.y-p.y)>120))goetheSlots.push(p);
  }
  // Aerial & oblique visitor references (18 Oct 2026): the pylon stands on an
  // elevated masonry plinth; a much broader lower forecourt faces the drop.
  // Rectangles and routes are GAMEPLAY approximations, not surveyed boundaries.
  // Offsets are relative to the monument objective at (0,0).
  const syburgTerrace={
    raised:{left:-380,right:300,top:-330,bottom:320},
    forecourt:{left:-800,right:900,top:280,bottom:690},
    stairs:[{x:-245,top:320,bottom:520,width:132},{x:218,top:320,bottom:525,width:136}],
    cliffY:740
  };
  // Two trails from the forest converge on the raised platform, while the
  // forecourt approach enters by the SE stairway. No imaginary fourth land gate.
  const syburgPaths=[
    [[-1080,-760],[-790,-600],[-565,-420],[-400,-250],[-180,-100],[0,0]],
    [[810,-840],[680,-630],[485,-440],[320,-260],[140,-100],[0,0]],
    [[1050,595],[795,545],[560,480],[345,430],[218,325],[135,155],[0,0]]
  ].map(route=>route.map(([x,y])=>point(x,y)));
  const syburgSlots=[];
  const syburgCandidates=[
    [-715,-420],[-410,-460],[-620,-80],[-520,150],[-380,390],
    [-180,440],[100,410],[360,390],[615,370],[600,-420],
    [420,-380],[520,-60],[400,130],[180,-390],[-80,-390],
    [-650,430],[-650,320],[-390,-600],[630,-550],[600,605]
  ];
  for(const [x,y] of syburgCandidates){
    const p=point(x,y);
    const raised=syburgTerrace.raised;
    const onRaised=x>=raised.left-45&&x<=raised.right+45&&y>=raised.top-45&&y<=raised.bottom+45;
    const onStairs=syburgTerrace.stairs.some(stair=>Math.abs(x-stair.x)<stair.width/2+65&&y>stair.top-65&&y<stair.bottom+65);
    if(Math.hypot(x,y)>=200&&Math.abs(x)<890&&y<syburgTerrace.cliffY-60&&
      !onRaised&&!onStairs&&syburgPaths.every(path=>pathDistance(p,path)>=90)&&
      syburgSlots.every(other=>Math.hypot(other.x-p.x,other.y-p.y)>115))syburgSlots.push(p);
  }
  // Kriegerdenkmal Westhofen (Schwerte, Reichshofstraße): memorial on a green
  // strip beside the street, bus stop at the roadside. The two street
  // approaches merge in front of the memorial (junction at +150) and share
  // the final approach, mirroring the real roadside convergence; the northern
  // green corridor stays separate. Rectangles and routes are GAMEPLAY
  // approximations from public aerial views and press photos, not survey data.
  const westhofenPaths=[
    [[-980,560],[-640,470],[-330,330],[-120,160],[0,150],[0,0]],
    [[960,600],[620,500],[360,300],[120,160],[0,150],[0,0]],
    [[120,-960],[80,-600],[-60,-320],[-70,-120],[0,0]]
  ].map(route=>route.map(([x,y])=>point(x,y)));
  const westhofenSlots=[];
  for(const [x,y] of [[-620,-300],[-300,-340],[320,-340],[640,-300],[-660,60],[660,60],[-180,-180],[180,-180],[0,320],[-520,180],[520,180],[-80,-560],[560,-560],[-560,-600],[360,-620],[-380,420],[-150,320],[150,320]]){
    const p=point(x,y);
    if(Math.hypot(x,y)>=190&&westhofenPaths.every(path=>pathDistance(p,path)>=90)&&
      westhofenSlots.every(q=>Math.hypot(q.x-p.x,q.y-p.y)>=115))westhofenSlots.push(p);
  }
  // Kriegerdenkmal Heven (Witten): four-pillar memorial on a raised stone
  // platform in a forest clearing; name-plate wall to the north, small stone
  // stairs at the southern entrance (reference: docs/WITTEN_HEVEN_PHOTO_REFERENCE_20261126.md).
  // Rectangles and routes are GAMEPLAY approximations from the reference photos,
  // not survey data. Offsets are relative to the monument objective at (0,0).
  const hevenPlatform={left:-300,right:300,top:-300,bottom:300,
    stair:{x:100,top:300,bottom:540,width:150}};
  const hevenWall={left:-420,right:420,top:-340,bottom:-270};
  const hevenPaths=[
    [[-1060,-430],[-760,-330],[-520,-210],[-330,-90],[0,0]],
    [[1040,-520],[760,-380],[520,-220],[300,-90],[0,0]],
    [[80,1060],[100,700],[100,540],[100,300],[0,0]]
  ].map(route=>route.map(([x,y])=>point(x,y)));
  const hevenCampaignPaths=[
    // West/east approaches bend around the raised memorial and meet at its
    // southern forecourt; the third gate joins the same final approach.
    [[-1060,-430],[-760,-330],[-540,-230],[-410,-120],[-385,30],[-365,180],[-305,260],[-180,285],[0,285],[0,0]],
    [[1040,-520],[760,-380],[540,-230],[410,-120],[385,30],[365,180],[305,260],[180,285],[0,285],[0,0]],
    [[80,1060],[100,700],[100,540],[100,300],[0,285],[0,0]]
  ].map(route=>route.map(([x,y])=>point(x,y)));
  const hevenOriginalSouthPath=[[80,1060],[40,700],[0,540],[0,0]].map(([x,y])=>point(x,y));
  const hevenSlots=[];
  for(const [x,y] of [[-620,-160],[-560,120],[-420,330],[-240,420],[-700,-60],[700,-160],[560,120],[420,330],[240,420],[700,60],[0,660],[-260,660],[260,660],[-860,-240],[860,-300]]){
    const p=point(x,y);
    const onPlatform=x>=hevenPlatform.left-45&&x<=hevenPlatform.right+45&&y>=hevenPlatform.top-45&&y<=hevenPlatform.bottom+45;
    const onStair=Math.abs(x-hevenPlatform.stair.x)<hevenPlatform.stair.width/2+65&&y>hevenPlatform.stair.top-65&&y<hevenPlatform.stair.bottom+65;
    const nearWall=x>=hevenWall.left-70&&x<=hevenWall.right+70&&y>=hevenWall.top-70&&y<=hevenWall.bottom+70;
    if(Math.hypot(x,y)>=190&&!onPlatform&&!onStair&&!nearWall&&
      hevenPaths.every(path=>pathDistance(p,path)>=90)&&pathDistance(p,hevenOriginalSouthPath)>=90&&
      hevenSlots.every(other=>Math.hypot(other.x-p.x,other.y-p.y)>115))hevenSlots.push(p);
  }
  // Four campaign pads follow the outer defense ring from the reference layout.
  // This keeps the monument face open while preserving all 17 balance-tested slots.
  const hevenCampaignOuterSlots=[[-190,-430],[190,-430],[-380,510],[380,510]].map(([x,y])=>point(x,y));
  const hevenCampaignSlots=hevenSlots.concat(hevenCampaignOuterSlots);
  const hevenMonumentCore={left:-145,right:145,top:-300,bottom:80};
  // The two woodland entrances follow the back walk. The meadow route
  // joins the eastern stairs on the transverse path below the terrace.
  const harkortbergPaths=[
    [[-1080,-140],[-840,-152],[-500,-156],[-215,-140],[-163,-70],[-162,0],[0,0]],
    [[1060,-88],[760,-102],[445,-118],[218,-134],[162,-70],[162,0],[0,0]],
    [[60,1080],[70,745],[48,400],[58,192],[164,188],[162,0],[0,0]]
  ].map(route=>route.map(([x,y])=>point(x,y)));
  const harkortbergSlots=[
    [-720,-275],[-320,-275],[320,-275],[720,-275],
    [-875,12],[-590,12],[-350,12],[350,12],[590,12],[875,12],
    [-355,340],[355,340],[-162,600],[245,600],[-145,845]
  ].map(([x,y])=>point(x,y));
  // Burg Blankenstein (Hattingen): three ground approaches plus an air lane
  // from the north over the Ruhr valley. All three paths meet at the gate
  // forecourt, just south of the playable castle footprint.
  const blankensteinPaths=[
    [[-780,820],[-640,520],[-560,260],[-380,220],[-180,180],[0,60],[0,0]],
    [[-120,980],[-160,640],[-220,420],[-180,180],[0,60],[0,0]],
    [[780,520],[560,380],[380,260],[200,160],[0,60],[0,0]]
  ].map(route=>route.map(([x,y])=>point(x,y)));
  const blankensteinSlots=[
    [-700,300],[-430,430],[-420,60],[-360,640],[20,640],[-300,330],
    [-40,300],[90,300],[300,430],[520,180],[330,60],[150,-440]
  ].map(([x,y])=>point(x,y));
  function configureHeven(mode){
    const l=levels[8],isCampaign=mode==='campaign';
    const paths=isCampaign?hevenCampaignPaths:hevenPaths;
    const changed=l.paths!==paths;
    l.paths=paths;
    l.slots=(isCampaign?hevenCampaignSlots:hevenSlots).slice();
    return changed;
  }
  const gutSchedePaths=[[[664.05,2605.81],[677.06,2586.08],[690.02,2490.95],[726.53,2290.25],[760.58,2191.02],[820.98,2150.26],[927.63,2027.06],[1065.33,1943.34],[1126.77,1953.87],[1209.67,1936.41],[1238.26,1921.95],[1261.86,1895.48],[1285.29,1846.82],[1306.67,1790.16],[1319.77,1706.21],[1330.23,1693.39],[1342.6,1686.05],[1361.6,1677.88],[1383.25,1676.35],[1396.07,1678.07],[1408.98,1682.91],[1453.48,1699.91],[1450.09,1648.3],[1466.17,1623.01],[1486.99,1610.54],[1515.55,1576.5],[1536.64,1570.06],[1538.72,1569.39],[1536,1536]],[[1752.43,2381.97],[1742.33,2338.01],[1725.63,2294.42],[1707.6,2269.42],[1687.11,2248.37],[1673.93,2232.22],[1669.75,2225.99],[1667.25,2215.69],[1666.21,2198.85],[1678.41,2161.92],[1701.67,2116.01],[1714.74,2069.87],[1715.77,2018.09],[1686.1,1972.26],[1625.13,1909.74],[1585.92,1870.37],[1538.97,1828.31],[1474.52,1785.71],[1463.92,1736.98],[1453.48,1699.91],[1450.09,1648.3],[1466.17,1623.01],[1486.99,1610.54],[1515.55,1576.5],[1536.64,1570.06],[1538.72,1569.39],[1536,1536]],[[1718.31,952.42],[1764.92,1109.71],[1827.35,1249.2],[1856.79,1380.01],[1855.73,1401.16],[1854.88,1414.22],[1851.44,1426.13],[1846.79,1433.56],[1841.25,1442.39],[1809.86,1467.92],[1784.32,1489.56],[1764.92,1508.62],[1753.87,1530.59],[1745.99,1548.19],[1730.41,1565.86],[1706.65,1578.37],[1671.51,1591.6],[1650.9,1592.03],[1627.12,1583.76],[1614.4,1576.81],[1598.44,1572.74],[1584.41,1569.6],[1569.19,1568.39],[1538.72,1569.39],[1536,1536]]].map(p=>p.map(([x,y])=>({x,y})));
  const gutSchedeSlots=[[1070,1810],[1630,2440],[1875,970],[650,2125],[1505,1915],[1920,1480],[790,1880],[1910,2125],[1525,900],[755,2020],[1975,2520],[1665,1180]].map(([x,y])=>({x,y}));
  // Ehrenmal Deilinghofen (Hemer): memorial on the old churchyard of the
  // Stephanus church. Loop path B runs east and north around the church;
  // the air lane crosses the church roof from the north. Rectangles and
  // routes are GAMEPLAY approximations from the reference photos and the
  // concept offsets, not survey data. Offsets are relative to the memorial
  // objective at (0,0).
  const deilinghofenPaths=[
    [[560,780],[430,620],[300,470],[160,330],[20,150],[0,40],[0,0]],
    [[1120,-120],[1000,-320],[880,-520],[760,-680],[520,-760],[300,-720],[120,-540],[-40,-300],[0,-90],[0,0]],
    [[-820,-780],[-560,-520],[-320,-300],[-160,-150],[-40,-40],[0,0]]
  ].map(route=>route.map(([x,y])=>point(x,y)));
  const deilinghofenSlots=[[-200,60],[-60,420],[120,560],[400,470],[-520,60],[-520,-260],[-330,-560],[-20,-640],[330,-640],[620,-560],[900,-200],[420,250]].map(([x,y])=>point(x,y));
  // Ehrenmal Hemer-Westig: small park between Iserlohner Strasse and
  // Lohstrasse. The arc wall is backdrop and objective; three gravel paths
  // converge on the dark bowed forecourt. Gameplay approximation.
  const westigPaths=[
    [[1040,90],[780,110],[520,100],[260,60],[80,20],[0,0]],
    [[880,-800],[760,-580],[620,-400],[430,-270],[230,-150],[60,-60],[0,0]],
    [[860,820],[620,690],[410,530],[230,360],[90,170],[0,70],[0,0]]
  ].map(route=>route.map(([x,y])=>point(x,y)));
  const westigSlots=[[240,-60],[40,-170],[320,270],[560,210],[360,-110],[660,-300],[850,-520],[520,-500],[560,520],[780,640],[450,340],[340,-380]].map(([x,y])=>point(x,y));
  function getWaveGates(level,wave,mode){
    if(level===12)return globalThis.DenkmalGutSchede.gates(wave);
    const p=mode==='campaign'?globalThis.DenkmalCampaign20?.describe(level,wave,'campaign'):null;
    if(p){
      // Expand the historic approach lanes during each 20-wave chapter.
      if(level===3||level===4){
        const n=p.localWave<=3?2:p.localWave<=7?3:4;
        return [0,1,2,3].slice(0,n);
      }
      if(level===5||level===7||level===8)return p.localWave<=3?[0,1]:[0,1,2];
    }
    if(level===13||level===14)return wave<3?[0]:wave<6?[0,1]:[0,1,2];
    if(level===3)return [0,1,2,3].slice(0,wave===9?2:wave===10?3:4);
    if(level===7)return wave===25?[0,1]:[0,1,2];
    if(level===8)return wave===29?[0,1]:[0,1,2];
    if(level===9)return wave===35?[0,1]:[0,1,2];
    if(level===11)return wave<2?[0]:wave<4?[0,1]:[0,1,2];
    if(level===4)return [0,1,2,3].slice(0,wave===13?2:wave===14?3:4);
    if(level===5)return wave===17?[0,1]:[0,1,2];
    return levels[level].gates.map((_,i)=>i);
  }
  const levels={
    1:{name:'EINLEITUNG',gates,paths:gates.map(g=>[g,center]),slots:laneSlots,firstWave:1},
    2:{name:'DAS LABYRINTH',gates:[maze[0]],paths:[maze],slots,firstWave:6},
    3:{name:'KRIEGERDENKMAL KIRCHENDE',gates:kirchendePaths.map(p=>p[0]),paths:kirchendePaths,slots:kirchendeSlots,gateLabels:['WALDRAND','STRASSE WEST','STRASSE OST','KIRCHENSEITE'],street:{y:480,left:-820,right:820,width:98},firstWave:9,lastWave:12,startEssence:180,maxTowers:8,approximate:true},
    5:{name:'HOHENSYBURG · KAISER-WILHELM-DENKMAL',gates:syburgPaths.map(path=>path[0]),paths:syburgPaths,slots:syburgSlots,syburgTerrace,airGate:point(160,1010),gateLabels:['WALDWEG WEST','PARKZUGANG OST','TERRASSENWEG'],firstWave:17,lastWave:20,startEssence:300,maxTowers:11,approximate:true},
    6:{name:'HERDECKE GOETHESTRASSE',gates:goethePaths.map(p=>p[0]),paths:goethePaths,slots:goetheSlots,airGate:point(170,950),gateLabels:['PARKWEG WEST','GOETHESTRASSE NORD','GOETHESTRASSE OST'],firstWave:21,lastWave:24,startEssence:320,maxTowers:12,approximate:true},
    7:{name:'KRIEGERDENKMAL WESTHOFEN',gates:westhofenPaths.map(p=>p[0]),paths:westhofenPaths,slots:westhofenSlots,airGate:point(60,940),gateLabels:['REICHSHOFSTRASSE WEST','REICHSHOFSTRASSE OST','GRÜNZUG NORD'],firstWave:25,lastWave:28,startEssence:180,maxTowers:12,approximate:true},
    8:{name:'KRIEGERDENKMAL HEVEN · WITTEN',gates:hevenPaths.map(p=>p[0]),paths:hevenPaths,slots:hevenSlots.slice(),hevenLegacySlots:hevenSlots,hevenCampaignSlots,hevenCampaignOuterSlots,hevenCampaignInnerSlots:hevenCampaignOuterSlots,hevenLegacyPaths:hevenPaths,hevenCampaignPaths,hevenMonumentCore,airGate:point(0,-1020),gateLabels:['WALDRAND WEST','WALDRAND OST','ZUGANG SÜD'],firstWave:29,lastWave:32,startEssence:360,maxTowers:12,approximate:true,hevenPlatform,hevenWall},
    9:{name:'HARKORTTURM · WETTER',gates:harkortbergPaths.map(p=>p[0]),paths:harkortbergPaths,slots:harkortbergSlots,airGate:point(0,-1040),gateLabels:['WALDWEG WEST','WALDWEG OST','WIESENWEG SÜD'],firstWave:33,lastWave:36,startEssence:380,maxTowers:12,approximate:true},
    4:{name:'DORFKIRCHE UND SCHLAFENDER LÖWE',gates:churchPaths.map(p=>p[0]),paths:churchPaths,slots:churchSlots,churchFootprint,gateLabels:['IN DEN EICHEN','DORFWEG OST','DORFWEG WEST','KIRCHHOF WEST'],firstWave:13,lastWave:16,startEssence:245,maxTowers:10,approximate:true},
    12:{name:'GUT SCHEDE · DAS FLÜSTERN IM WALD',gates:gutSchedePaths.map(p=>p[0]),paths:gutSchedePaths,slots:gutSchedeSlots,gateLabels:['WEST','SÜD','OBERER WALDWEG'],firstWave:1,lastWave:20,startEssence:400,maxTowers:12,approximate:true,prototype:true},
    11:{name:'BURG BLANKENSTEIN · DER SCHATTEN IM TOR',gates:blankensteinPaths.map(p=>p[0]),paths:blankensteinPaths,slots:blankensteinSlots,airGate:point(0,-1040),gateLabels:['WESTWEG','FREIHEIT','OSTWEG'],castleFootprint:{left:-260,right:210,top:-122,bottom:-16},firstWave:1,lastWave:20,startEssence:400,maxTowers:12,approximate:true},
    13:{name:'EHRENMAL DEILINGHOFEN · DIE NAMEN AM KIRCHHOF',gates:deilinghofenPaths.map(p=>p[0]),paths:deilinghofenPaths,slots:deilinghofenSlots,airGate:point(0,-1040),gateLabels:['HÖNNETALSTRASSE','BROCKHAUSER WEG','ALTER KIRCHHOF'],firstWave:1,lastWave:20,startEssence:400,maxTowers:12,approximate:true},
    14:{name:'EHRENMAL HEMER-WESTIG · DER MAHNRUF DER BOGENWAND',gates:westigPaths.map(p=>p[0]),paths:westigPaths,slots:westigSlots,airGate:point(1080,-120),gateLabels:['PARKWEG OST','PARKWEG NORDOST','PARKWEG SÜDOST'],firstWave:1,lastWave:20,startEssence:400,maxTowers:12,approximate:true}
  };
  // Presentation order is independent of IDs used by combat, saves and assets.
  const route=Object.freeze([7,3,4,5,6,8,9,11,13,14]);
  const progressKey='denkmal-progress-v2',progressVersion=1;
  const progressDefaults={level2:false,level4:false,level5:false,level6:false,level7:false,level8:false,level9:false,level11:false,level13:false,level14:false};
  // Levels 7, 8, 9 and 11 are additive: saves written before them lack the field and stay valid.
  const validateProgress=p=>!!p&&typeof p==='object'&&!Array.isArray(p)&&['level2','level4','level5','level6'].every(k=>typeof p[k]==='boolean')&&(p.introOnly===undefined||typeof p.introOnly==='boolean')&&(p.level7===undefined||typeof p.level7==='boolean')&&(p.level8===undefined||typeof p.level8==='boolean')&&(p.level9===undefined||typeof p.level9==='boolean')&&(p.level11===undefined||typeof p.level11==='boolean')&&(p.level13===undefined||typeof p.level13==='boolean')&&(p.level14===undefined||typeof p.level14==='boolean');
  let storage;try{storage=localStorage;}catch{}
  const progressStore=globalThis.DenkmalPersistence.create(storage);
  const oldKeys={level2:'denkmal-level2-unlocked-v1',level4:'denkmal-level4-completed-v1',level5:'denkmal-level5-completed-v1',level6:'denkmal-level6-completed-v1',level7:'denkmal-level7-completed-v1',level8:'denkmal-level8-completed-v1',level9:'denkmal-level9-completed-v1'};
  const progressLoaded=progressStore.load(progressKey,progressVersion,progressDefaults,validateProgress,s=>Object.fromEntries(Object.entries(oldKeys).map(([field,key])=>[field,s.getItem(key)==='true'])));
  const progress=progressLoaded.value;
  if(progress.level7===undefined)progress.level7=false;
  if(progress.level8===undefined)progress.level8=false;
  if(progress.level9===undefined)progress.level9=false;
    if(progress.level11===undefined)progress.level11=false;
    if(progress.level13===undefined)progress.level13=false;
    if(progress.level14===undefined)progress.level14=false;
  let storageAvailable=progressLoaded.writable;
  function saveFlag(flag){progress[flag]=true;storageAvailable=progressStore.save(progressKey,progressVersion,progress,validateProgress);return storageAvailable;}
  // Chapter transfer is deliberately separate from loot and developer preferences.
  const chapterFlags=['level2','level4','level5','level6','level7','level8','level9'],chapterFormat='denkmal-td2/chapter-flags/v1';
  // Legacy Westhofen victories also unlocked Heven. Only a new intro win
  // needs distinguishing, until Goethestraße unlocks Heven on the new route.
  const introFormat='denkmal-td2/chapter-flags/v2';
  const castleFormat='denkmal-td2/chapter-flags/v3',castleIntroFormat='denkmal-td2/chapter-flags/v4';
  const hemerFormat='denkmal-td2/chapter-flags/v5';
  const castleFlags=[...chapterFlags,'level11'];
  const hemerFlags=[...castleFlags,'level13','level14'];
  function exportCampaign(){
    const intro=progress.introOnly&&!progress.level6;
    if(progress.level13||progress.level14)return JSON.stringify({format:hemerFormat,flags:Object.fromEntries(hemerFlags.map(flag=>[flag,progress[flag]===true]))});
    const format=progress.level11?(intro?castleIntroFormat:castleFormat):(intro?introFormat:chapterFormat);
    const flags=progress.level11?castleFlags:chapterFlags;
    return JSON.stringify({format,flags:Object.fromEntries(flags.map(flag=>[flag,progress[flag]===true]))});}
  function readTransfer(text){
    if(typeof text!=='string'||text.length>65536)throw Error('Ungültige Kapitelsicherung');
    const envelope=JSON.parse(text);
    if(!envelope||typeof envelope!=='object'||Array.isArray(envelope)||![chapterFormat,introFormat,castleFormat,castleIntroFormat,hemerFormat].includes(envelope.format)||Object.keys(envelope).sort().join(',')!=='flags,format')throw Error('Ungültige Kapitelsicherung');
    const imported=envelope.flags;
    const flags=envelope.format===hemerFormat?hemerFlags:[castleFormat,castleIntroFormat].includes(envelope.format)?castleFlags:chapterFlags;
    if(!imported||typeof imported!=='object'||Array.isArray(imported)||Object.keys(imported).sort().join(',')!==flags.slice().sort().join(','))throw Error('Ungültige Kapitelsicherung');
    for(const flag of flags)if(typeof imported[flag]!=='boolean')throw Error('Ungültige Kapitelsicherung');
    return {flags:imported,introOnly:[introFormat,castleIntroFormat].includes(envelope.format)};
  }
  function validateCampaign(text){return readTransfer(text).flags;}
  function validCampaign(text){try{validateCampaign(text);return true;}catch{return false;}}
  function importCampaign(text){
    let transfer;try{transfer=readTransfer(text);}catch{return false;}
    const imported=transfer.flags;
    const next={...progress};let changed=false;
    if(imported.level7&&(!progress.level7||progress.introOnly&&!transfer.introOnly)){
      next.introOnly=transfer.introOnly;changed=true;
    }
    for(const flag of hemerFlags)if(imported[flag]&&!next[flag]){next[flag]=true;changed=true;}
    if(!changed)return true;
    // Persist first: quota errors and stale tabs must not alter either stored or live progress.
    storageAvailable=progressStore.save(progressKey,progressVersion,next,validateProgress);
    if(!storageAvailable)return false;
    Object.assign(progress,next);return true;
  }
  function unlock(){return saveFlag('level2');}
  function completeLevel4(){return saveFlag('level4');}
  function completeLevel5(){return saveFlag('level5');}
  function completeLevel6(){return saveFlag('level6');}
  function completeLevel7(){
    if(!progress.level7)progress.introOnly=true;
    return saveFlag('level7');
  }
  function hevenUnlocked(){return !!(progress.level6||progress.level8||progress.level7&&!progress.introOnly);}
  function completeLevel8(){return saveFlag('level8');}
  function completeLevel9(){return saveFlag('level9');}
  function completeLevel11(){return saveFlag('level11');}
  function completeLevel13(){return saveFlag('level13');}
  function completeLevel14(){return saveFlag('level14');}
  function nearestSlot(p,level=2,radius=88){let best=null,d=Infinity;for(const slot of (levels[level]?.slots||[])){const next=Math.hypot(p.x-slot.x,p.y-slot.y);if(next<d){best=slot;d=next;}}return d<=radius?best:null;}
  function advance(enemy,dt,path=maze){if(!path.length||!Number.isFinite(dt)||dt<=0)return;let budget=Math.max(0,enemy.speed*dt);while(enemy.waypoint<path.length&&budget>0){const p=path[enemy.waypoint],dx=p.x-enemy.x,dy=p.y-enemy.y,d=Math.hypot(dx,dy);if(d<=budget){enemy.x=p.x;enemy.y=p.y;budget-=d;enemy.waypoint++;}else{enemy.x+=dx/d*budget;enemy.y+=dy/d*budget;budget=0;}}}
  globalThis.DenkmalLevels={levels,center,route,hevenUnlocked,configureHeven,exportCampaign,validateCampaign,validCampaign,importCampaign,unlock,completeLevel4,completeLevel5,completeLevel6,completeLevel7,completeLevel8,completeLevel9,completeLevel11,completeLevel13,completeLevel14,get level5Completed(){return progress.level5;},get level6Completed(){return progress.level6;},get level7Completed(){return progress.level7;},get level8Completed(){return progress.level8;},get level9Completed(){return progress.level9;},get level11Completed(){return progress.level11;},get level13Completed(){return progress.level13;},get level14Completed(){return progress.level14;},nearestSlot,advance,pathDistance,getWaveGates,get level4Completed(){return progress.level4;},get unlocked(){return progress.level2;},get storageAvailable(){return storageAvailable;}};
})();
