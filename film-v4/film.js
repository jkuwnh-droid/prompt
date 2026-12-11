/* Frame-driven film master for Shanxi University (山西大学).
   Coordinates are authored at 1280 × 720 and rendered at 1080p (30 fps, 1165 frames). */
const canvas=document.querySelector('canvas'), g=canvas.getContext('2d',{alpha:false});
const W=1280,H=720, paper='#eeeae2', ink='#1e2629', teal='#007d80', flagTeal='#008184', mist='#8be0db', gold='#dfc07c';
const sans='"Microsoft YaHei","Noto Sans CJK SC","PingFang SC",sans-serif';
const serif='"STZhongsong","Noto Serif CJK SC","Songti SC","SimSun",serif';
const mono='"Cascadia Mono","DejaVu Sans Mono","Consolas",monospace';
const images={};
const projectAssets='crowd president students moment dongshan lattice nature yunxian pengstar pengcert school art garden reading rubbing sport classroom museum gate avenue hall ioelab'.split(' ');
const range=(n,a,b)=>Math.max(0,Math.min(1,(n-a)/(b-a)));
const smooth=x=>x*x*(3-2*x);
const ease=x=>1-Math.pow(1-x,3);
const mix=(a,b,p)=>a+(b-a)*p;
const loadImage=(path)=>new Promise((resolve,reject)=>{let img=new Image;img.onload=()=>resolve(img);img.onerror=()=>reject(new Error('Missing '+path));img.src=path});
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function rounded(x,y,w,h,r,c){g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
function circle(x,y,r,c){if(r<=0)return;g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
function lines(coords,c,width=1){if(!coords.length)return;g.beginPath();g.moveTo(...coords[0]);for(let i=1;i<coords.length;i++)g.lineTo(...coords[i]);g.strokeStyle=c;g.lineWidth=width;g.stroke()}
function txt(text,x,y,size,color=ink,weight=400,family=sans,align='left'){g.fillStyle=color;g.font=(Math.round(weight/100)*100)+' '+size+'px '+family;g.textAlign=align;g.textBaseline='alphabetic';g.fillText(text,x,y)}
function type(text,x,y,size,color,align='left'){txt(text,x,y,size,color,500,mono,align)}
function cover(image,x,y,w,h,zoom=1,px=.5,py=.5){
 if(typeof image==='string') image=images[image];
 const scale=Math.max(w/image.width,h/image.height)*zoom, sw=w/scale,sh=h/scale;
 g.drawImage(image,(image.width-sw)*px,(image.height-sh)*py,sw,sh,x,y,w,h);
}
function fit(key,x,y,w,h){const im=images[key],s=Math.min(w/im.width,h/im.height);g.drawImage(im,x+(w-im.width*s)/2,y+(h-im.height*s)/2,im.width*s,im.height*s)}
function grad(x,y,x2,y2,stops){const gr=g.createLinearGradient(x,y,x2,y2);stops.forEach(([p,c])=>gr.addColorStop(p,c));return gr}
function withAlpha(alpha,fun){g.save();g.globalAlpha*=Math.max(0,Math.min(1,alpha));fun();g.restore()}
function frameBox(x,y,w,h,c,weight=1){g.strokeStyle=c;g.lineWidth=weight;g.strokeRect(x,y,w,h)}
function mapped(x,y,s,fn){g.save();g.translate(x,y);g.scale(s,s);fn();g.restore()}
function emblem(cx,cy,width){
 const seal=images.seal;
 // The independent plate includes twelve transparent pixels around its printed diameter.
 const side=width*seal.width/(seal.width-24);
 g.drawImage(seal,cx-side/2,cy-side/2,side,side);
}
function wordmark(cx,cy,width){const im=images.logo,hh=width*im.height/im.width;g.drawImage(im,cx-width/2,cy-hh/2,width,hh)}
let seed=19020508;function random(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
const stars=Array.from({length:275},()=>[random()*W,random()*H,random()]);
const grain=document.createElement('canvas');grain.width=grain.height=140;let gg=grain.getContext('2d'),gd=gg.createImageData(140,140);
for(let i=0;i<gd.data.length;i+=4){const v=random()>.5?255:0;gd.data[i]=gd.data[i+1]=gd.data[i+2]=v;gd.data[i+3]=Math.floor(16*random())}gg.putImageData(gd,0,0);
const texture=g.createPattern(grain,'repeat');
function sheet(){rect(0,0,W,H,paper);rect(0,0,W,H,texture)}
// Absolute, zero-based master frames. Key poses share the reference edit's 15-frame pulse.
function keys(f, points) {
  if (f<=points[0][0]) return points[0][1];
  for (let i=1;i<points.length;i++){
    const [end,val]=points[i],[start,prev]=points[i-1];
    if(f<=end) return mix(prev,val,smooth(range(f,start,end)));
  }
  return points[points.length-1][1];
}
function tap(f,start,duration=6){const t=range(f,start,start+duration);return Math.sin(Math.PI*t)*(1-t)}
function camera(x,y,z,fn,tx=640,ty=360){
  g.save();g.translate(tx,ty);g.scale(z,z);g.translate(-x,-y);fn();g.restore();
}
function ring(x,y,r,c,w=1){
  if(r<=0)return;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.strokeStyle=c;g.lineWidth=w;g.stroke();
}
function ellipseLine(x,y,rx,ry,rot,c,w=1,lo=0,hi=Math.PI*2){
  if(rx<.1||ry<.1||hi<=lo)return;
  g.beginPath();g.ellipse(x,y,rx,ry,rot,lo,hi);g.strokeStyle=c;g.lineWidth=w;g.stroke();
}
function vignette(power=.24){
 const v=g.createRadialGradient(625,340,205,640,350,790);
 v.addColorStop(0,'rgba(22,34,36,0)');v.addColorStop(.7,'rgba(24,42,45,'+power*.23+')');v.addColorStop(1,'rgba(18,34,37,'+power+')');rect(0,0,W,H,v);
}
function borderGlow(x,y,r,color){
 const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,color);a.addColorStop(1,'rgba(90,214,208,0)');circle(x,y,r,a);
}
function burst(f,seq) {return seq.reduce((s,v)=>s+tap(f,v,6),0)}
function widthOf(t,size,weight,face){g.font=weight+' '+size+'px '+face;return g.measureText(t).width}

/* SHOT 1 (0–83): Opener — 2026 Commencement, Academician Zhang Jing, Yuanzhi Gate, Library Clock Tower */
function opener(f){
 const shots=[['crowd',0,1.07,.50,.52],['president',23,1.06,.50,.16],['gate',38,1.08,.50,.50],['hall',53,1.08,.50,.48]];
 const [im,start,z,px,py]=shots.filter(s=>f>=s[1]).pop();
 const age=f-start,shock=[12,-6,3,-1,0][Math.min(age,4)],late=tap(f,73,7),j=1+(.045+.022*(start>0))*Math.exp(-age/2.3)+.07*late;
 cover(im,-18+shock*1.05,-12+shock*.65,W+36,H+24,z*j+(start===53?range(f,73,82)*.19:0),px,py);
 rect(0,0,W,H,grad(0,0,0,H,[[0,'#0c1e2228'],[.55,'#0d222634'],[1,'#09181c62']]));
 const s=keys(f,[[0,0],[7,0],[10,38],[21,38],[24,79],[35,79],[39,132],[50,132],[54,198],[65,198],[68,238],[72,238],[76,318],[82,318]]);
 if(s>0){
   g.save();g.translate(640,352);g.rotate(keys(f,[[0,-.17],[21,-.17],[24,.18],[36,.18],[39,-.20],[51,-.20],[55,.11],[66,.11],[69,-.065],[73,-.065],[76,0]]));
   g.shadowColor='#06262a';g.shadowBlur=6;withAlpha(.90,()=>emblem(0,0,s));g.restore();
 }
}

/* SHOT 2 (83–143): 16-flash editorial clippings locking “山西大学” at identical optical anchor */
const flashCards=[
 ['news','#ece7dc','#1c2426','#1c8e8e',54,'研究简报','由','张靖团队实现','扭转双层光晶格玻色-爱因斯坦凝聚。'],
 ['wire','#101619','#f0c46c','#dab364',58,'ASTEROID WIRE','在','举行命名仪式','192510 号小行星获名“彭堃墀星”。'],
 ['rank','#f5f4ee','#1d2426','#2c9595',52,'大学排名','世界排名，','跻身全球 500 强','软科世界大学学术排名 ARWU 2026 · 第 401–500 位'],
 ['code','#141d22','#c8e2ee','#58c4be',48,'RESEARCH INDEX','机构（','）','学科：光量子技术与超冷原子物理'],
 ['frame','#12171a','#f6f0e6','#c88c7e',55,'古人类演化','由','参与的国际团队，','在《Science》重绘“郧县人”谱系。'],
 ['search','#f4f3ef','#20272a','#2c9492',45,'馆藏搜索','','藏《清实录》','小红绫本与碑帖拓片'],
 ['wire','#131a1d','#ecc674','#d8b263',54,'量子通信','由','与山西移动共建','山西省首个量子通信城域网正式发布。'],
 ['letter','#eee9df','#1d2326','#268e8e',54,'学术论文 · 作者单位','作者单位：','光电研究所',''],
 ['news','#f7f5ee','#1f2629','#4d8e98',54,'国家标准','由','牵头编制的','《量子压缩光源技术规范》正式发布。'],
 ['social','#152730','#eaf5f3','#6cc6c2',51,'今日科研','','助力“九章 4.0”','光量子计算原型机发表于《Nature》。'],
 ['badge','#dfe5e6','#1f2729','#2a8b8d',51,'百年文脉','','','渊智园 · 校史馆'],
 ['news','#efe8da','#2b221e','#b36e5d',50,'考古新发现','','发掘昔阳钟村遗址','入选 2025 年度全国十大考古新发现'],
 ['red','#f3f0eb','#202528','#b84846',52,'双一流建设','','哲学 · 物理学','国家“双一流”学科 · ESI 前 1% 学科 12 个'],
 ['social','#f9f8f2','#223438','#289492',52,'百年山大','#','的这片书香与林荫',''],
 ['letter','#eae6da','#242422','#9f7c58',52,'哲学创新','来自','的郭贵春教授，','首创“语境分析法”入选原创研究方法。'],
 ['news','#eef0eb','#1b2528','#1e8b8d',50,'浩瀚星海','扎根','六十余载的彭堃墀，','“彭堃墀星”闪耀宇宙苍穹。']
];
function flashCard(i){
 const [kind,bg,fg,accent,baseSize,label,before,after,below]=flashCards[i];
 const fs=Math.round(baseSize*([3,7,10].includes(i)?1.16:1.34));
 const dark=[1,3,4,6,9].includes(i),muted=dark?'#ffffff32':'#384e523d',x=408,y=351;
 const face=['news','rank','letter','frame'].includes(kind)?serif:sans;
 rect(0,0,W,H,bg);rect(0,0,W,H,texture);
 for(let j=0;j<18;j++)rect(50,208+j*13,111+(j*37+i*23)%151,2,muted);
 if(kind==='wire'||kind==='code'){
   for(let j=0;j<90;j++)rect(0,j*9,W,1,'#ffffff06');
   type(kind==='code'?'01   QUERY  /  INSTITUTION':'SCIENCE   /   SXU WIRE',x,247,15,accent);
 }else if(kind==='badge'){
   rect(620,-40,40,205,'#0b7477');rounded(355,153,590,386,26,'#faf9f5');rect(356,170,588,47,'#2d8b8d');rounded(606,166,68,11,5,'#f4f7f5');txt(label,x,279,25,'#4c6c6e',500);
 }else if(kind==='search'){
   rounded(260,276,790,108,54,'#ffffff');ring(329,324,13,'#7d8f92',4);lines([[339,335],[351,347]],'#7d8f92',4);type('CATALOGUE   /   古籍善本与碑帖拓片 3400 余种',x,425,17,'#576c70');
 }else if(kind==='red'){
   rect(x,205,697,49,'#a83238');txt(label,x+12,241,25,'#fff7ee',700);
 }else if(kind==='social'){
   circle(x+10,226,11,dark?'#5bc0bc':'#1f8d8f');rect(x+34,218,94,5,muted);rect(x+34,229,148,3,muted);
 }else{
   if(kind==='letter')frameBox(199,68,907,562,muted,2);
   rect(300,193,800,2,muted);txt(label,x,234,18,dark?'#a9c4c8':'#5c6e72',600);
   for(let j=0;j<4;j++)rect(313,503+j*14,193+(j*73)%320,3,muted);
 }
 const word='山西大学',ww=widthOf(word,fs,800,face);
 const singular=['search','code','letter'].includes(kind)||i===13;
 const showBefore=before;
 const tail=kind==='badge'?'':after;
 if(i!==13)rect(x-2,y-10,ww+5,i%3===0?13:9,accent+'bc');
 if(kind==='badge'){txt(word,x,y,fs,fg,800,face);txt(below,x,y+64,46,fg,750,face)}
 else{
   txt(showBefore,x-3,y,fs,fg,600,face,'right');txt(word,x,y,fs,fg,800,face);txt(tail,x+ww+4,y,fs,fg,600,face);
   if(!singular&&below)txt(below,x,y+67,i===2||i===11||i===12?29:44,fg,600,face);
   if(kind==='code')txt(below,x,414,24,'#8fd8cb',500,mono);
   if(i===7)type('INSTITUTE OF OPTO-ELECTRONICS  ·  SKLQO',x,418,17,'#5c696b');
 }
 // Continuous signal trace across all 16 clippings; ends in vertical light wipe.
 let trace=[];for(let j=0;j<106;j++){const u=j/105;let y=664-23*u-9*Math.sin(u*4)-22*(u>.48)-10*(u>.67)+3*Math.sin(j*1.77);trace.push([j*12.3,y])}
 drawPath(trace,1,'#3ba099',2);vignette(.24);
}
function flash(f){
 const i=FLASH_STARTS.findIndex((v,j)=>j<16&&f>=v&&f<FLASH_STARTS[j+1]);
 if(f<138){flashCard(i);return}
 const lift=keys(f,[[138,0],[139,3],[140,48],[141,154],[142,345],[143,720]]);
 rect(0,0,W,H,'#131e21');
 g.save();g.translate(0,lift);flashCard(i);g.restore();
 const tip=keys(f,[[138,620],[139,398],[140,170],[141,-40]]);g.save();g.shadowColor='#5bf0e0';g.shadowBlur=16;
 rect(635,tip,9,H-tip,'#54d6cc');rect(638,tip,3,H-tip,'#dcfef9');g.restore();
}

/* SHOT 3 (143–188): SXU focus -> SHANXI UNIVERSITY reveal */
function identity(f){
 sheet();
 if(f<158){
  const p=ease(range(f,143,158));
  for(let j=0;j<19;j++){
   const a=j*2.399, r=(220+Math.sin(j*8.85)*150)*(1+1.95*p);
   const x=640+Math.cos(a)*r*1.4,y=360+Math.sin(a)*r*.7;
   g.save();g.translate(x,y);g.rotate(a*.6);g.beginPath();g.moveTo(-95,-33);g.lineTo(83,-26);g.lineTo(112,51);g.lineTo(-102,45);g.closePath();g.fillStyle=j%2?'#e8e4dd':'#f5f2e8';g.fill();g.restore();
  }
  withAlpha(1-range(f,143,155),()=>{const beam=grad(261,0,1019,0,[[0,'#fff0'],[.35,'#fffb'],[.5,'#fff'],[.65,'#fffb'],[1,'#fff0']]);rect(0,0,W,H,beam)});
 }
 const focus=ease(range(f,148,157)),spread=range(f,170,185);
 if(f<175){
   const op=1-range(f,170,175);withAlpha(op*focus,()=>{g.save();const blur=(1-focus)*10;if(blur>0.3)g.filter='blur('+blur.toFixed(2)+'px)';txt('SXU',640,423,151,ink,800,sans,'center');g.restore()});
 }
 if(f>=171){const s=ease(spread);withAlpha(range(f,171,176),()=>{
   const name='SHANXI UNIVERSITY';const size=72;const w=widthOf(name,size,800,sans),left=640-w/2;
   g.save();g.beginPath();g.rect(left,252,w*range(f,171,185)+1,216);g.clip();txt(name,left,398,size,ink,800);g.restore();
   if(f<184){const edge=left+w*s;lines([[edge+12,334],[edge+38,398]],flagTeal,11)}
 });}
 vignette(.13);
}

/* SHOT 4 (188–218): Four peer-level campus landmarks */
function landmarks(f){
 sheet();const words=['渊智园','令德湖','校史馆','求真广场'],active=f<196?0:f<203?1:f<211?2:3;
 const at=[188,196,203,211][active],y0=220,row=80;
 for(let i=0;i<4;i++){
  const y=y0+i*row,w=widthOf(words[i],57,700,serif);
  if(i===active){const expand=.83+.17*ease(range(f,at,at+2));rect(522,y-45,(w+14)*expand,52,'#74c8c4')}
  txt(words[i],527,y,57,i===active?'#132426':'#a4a9a7',i===active?700:500,serif);
 }
 vignette(.18);
}

/* SHOT 5 (218–272): Official SXU Teal brand screen + stepped seal + wordmark reveal */
function brand(f){
 rect(0,0,W,H,flagTeal);
 // Two accelerations cross the exact reference beats. Initial seal stays clearly legible.
 const scale=52+8*smooth(range(f,218,258))+49*smooth(range(f,227,236))+50*smooth(range(f,242,251));
 const reveal=ease(range(f,259,268));
 // logo.png is 958x300 (seal 300px + wordmark 658px); shift cx so full lockup lands dead-center at x=640.
 const cx=640-scale*1.096*reveal;
 emblem(cx,359,scale);
 if(reveal){
  const im=images.logo,cut=im.height+4,hh=scale,ww=(im.width-cut)/im.height*hh;
  g.save();g.beginPath();g.rect(cx+hh*.52,359-hh/2,ww*reveal+2,hh);g.clip();
  g.drawImage(im,cut,0,im.width-cut,im.height,cx+hh*.52,359-hh/2,ww,hh);g.restore();
 }
 const ghost=range(f,265,271);
 if(ghost){withAlpha(ghost*.64,()=>{let sc=mix(1.44,1,ghost);camera(640,360,sc,()=>{frameBox(437,225,406,270,'#004749',6);frameBox(486,262,308,193,'#004749',3);for(let j=0;j<10;j++){const x=461+j*39;lines([[x,200],[x,225]],'#004749',5);lines([[x,495],[x,520]],'#004749',5)}})})}
}

/* SHOT 6 (272–321): Research Terminal (Twisted-Bilayer Optical Lattice) + Nature Vol. 615 Plate Drop */
function terminalFrame(f){
 const settle=ease(range(f,272,279));rect(0,0,W,H,'#0d1316');
 if(f<280){
   withAlpha(1-settle,()=>{camera(640,360,1+3.2*settle,()=>brand(271))});
 }
 const hit=f>=305?[0,8,-4,2,0][Math.min(4,f-305)]:0;
 const zoom=keys(f,[[272,2.75],[274,1.43],[278,1],[304,1],[306,1.028],[307,1.015],[309,1]]);
 withAlpha(Math.max(.09,settle),()=>camera(640,360,zoom,()=>mapped(107,96,1,()=>{
   rounded(0,0,1066,529,11,'#141c20');rect(1,1,1064,42,'#1e292e');
   ['#ed8b8a','#e8c685','#7bd6be'].forEach((c,i)=>circle(22+i*17,21,4,c));type('SXU RESEARCH   /   CATALOGUE',89,27,13,'#9bbec2');
   frameBox(32,65,556,80,'#3b9799',1.5);rect(48,84,43,42,'#44b7b5');frameBox(56,92,27,26,'#11373a',2);
   txt('科研检索',106,115,31,'#eef8f8',700);type('RESEARCH INDEX',277,114,15,'#88cbc9');
   const q='› 检索  扭转双层光晶格',n=Math.ceil(range(f,276,287)*q.length),text=q.slice(0,n);txt(text,37,204,28,'#f4fbfb',650);
   if(f<289)rect(42+widthOf(text,28,600,sans),180,11,29,'#9ce2de');
   [['研究团队','张靖院士研究组',287],['实验体系','超冷原子玻色-爱因斯坦凝聚',291],['发表期刊','Nature · 2023',296]].forEach(([a,b,k],i)=>{
    if(f<k)return;const t=ease(range(f,k,k+2));withAlpha(.5+.5*t,()=>{txt(a,39,269+i*55,19,'#8eb1b5');txt(b,158+9*(1-t),269+i*55,i===1?23:27,i===1?'#7ee4c8':'#eef7f7',650)})});
   if(f>=288){const reveal=ease(range(f,288,293));g.save();g.beginPath();g.rect(640,69,390*reveal,332);g.clip();rounded(640,69,390,330,4,'#f8fafb');fit('lattice',648,75,374,318);g.restore();if(f>=293)type('TWISTED-BILAYER  /  OPTICAL LATTICE',640,427,13,'#9bc2c6')}
   if(f>=298){circle(44,469,5,'#78e6c6');type('RECORD FOUND  ·  VOL. 615',61,474,15,'#84e8cb')}
 }),640+hit,360-hit*.43));
}
function coverPose(f){
 // The glowing BEC diffraction peak at (0.497w, 0.49h) is the exact camera pivot through the cut into Shot 7.
 const x=keys(f,[[298,1470],[301,1100],[305,761],[306,726],[307,716],[309,726],[313,726],[317,663],[320,641]]);
 const y=keys(f,[[298,-245],[301,8],[305,320],[306,362],[307,369],[309,357],[313,357],[320,356]]);
 const height=keys(f,[[298,314],[301,360],[305,451],[306,464],[307,453],[309,463],[313,463],[315,570],[317,960],[320,1950]]);
 const angle=keys(f,[[298,-.55],[301,-.34],[305,-.11],[306,-.058],[307,-.02],[309,-.057],[313,-.057],[320,.002]]);
 return {x,y,height,angle};
}
function drawPaperPlate(f){
 const {x,y,height,angle}=coverPose(f);
 const im=images.nature,w=height*im.width/im.height,l=-w*.497,t=-height*.49;
 g.save();g.translate(x,y);g.rotate(angle);
 const lift=1-range(f,298,306);
 g.fillStyle='#090d10';g.shadowColor='rgba(0,4,8,.65)';g.shadowBlur=11+24*lift;
 g.shadowOffsetX=7+22*lift;g.shadowOffsetY=8+25*lift;g.fillRect(l,t,w,height);
 g.shadowBlur=g.shadowOffsetX=g.shadowOffsetY=0;
 rect(l+3,t+3,w,height,'#4b585c');rect(l+1,t+2,w,height,'#d2cec4');
 g.drawImage(im,l,t,w,height);g.restore();
}
function terminal(f){
 terminalFrame(f);
 if(f>=298){
  const dim=.30*ease(range(f,298,306));rect(0,0,W,H,'rgba(8,14,17,'+dim+')');drawPaperPlate(f);
  if(f>=315){const fade=smooth(range(f,314,321));rect(0,0,W,H,'rgba(15,21,24,'+fade+')')}
 }
}

function drawPath(points,progress,color,width=2){
 let lengths=[],total=0;for(let i=1;i<points.length;i++){let d=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]);lengths.push(d);total+=d}
 let left=total*progress,draw=[points[0]];
 for(let i=1;i<points.length;i++){const t=Math.min(1,left/(lengths[i-1]||1));draw.push([mix(points[i-1][0],points[i][0],t),mix(points[i-1][1],points[i][1],t)]);left-=lengths[i-1];if(left<=0)break}
 lines(draw,color,width);
}

/* SHOT 7 (321–383): 7 Peer-Level Flagship Schools Star Map */
const galaxyDust=Array.from({length:2590},(_,i)=>{
 const radius=Math.sqrt(random()), arm=i%4,angle=arm*Math.PI/2+radius*5.1+(random()-.5)*(i%5===0?5:1.2);
 return {radius,angle,height:(random()-.5)*(.27-radius*.15),light:random(),warm:i%9===0};
});
function galaxy(f){
 const bg='#0f1518';rect(0,0,W,H,bg);
 const grow=keys(f,[[321,.17],[323,.35],[326,.60],[330,.84],[336,.98],[352,1.10],[365,1.22],[382,1.40]]);
 const pan=range(f,330,382),tilt=mix(.48,.29,smooth(pan)),rot=-.46+.46*ease(pan),cx=mix(641,553,pan),cy=mix(356,389,pan);
 function project(r,a,h){let u=Math.cos(a+rot)*r,v=Math.sin(a+rot)*r;const perspective=1/(1-v*.26);return [cx+u*646*grow*perspective,cy+(v*558*tilt-h*490)*grow*perspective,perspective]}
 const reach=keys(f,[[321,.15],[323,.32],[326,.56],[330,.86],[336,1.02]]);
 const ignition=Math.exp(-Math.max(0,f-321)/4),nextHit=f<336?0:Math.exp(-(f-336)/3);
 g.save();
 borderGlow(cx,cy,32+168*grow,'rgba(82,212,206,'+(.13+.24*ignition+.10*nextHit)+')');
 for(const s of galaxyDust){
   if(s.radius>reach)continue;
   const [x,y,d]=project(s.radius,s.angle,s.height),a=Math.min(1,(.16+.83*s.light+.27*Math.exp(-Math.abs(reach-s.radius-.06)*15))*Math.min(1,(reach-s.radius)*28+.20));
   const r=(.54+s.light*s.light*1.29)*Math.min(1,grow*2.5+.08)*d;
   circle(x,y,r,(s.warm?'rgba(232,198,132,':'rgba(196,238,236,')+a+')');
 }
 g.restore();
 const labels=[
  ['哲学学院',.43,2.51,331],
  ['物理电子工程学院',.50,3.16,336],
  ['历史文化学院',.65,4.52,341],
  ['考古文博学院',.65,5.36,346],
  ['化学化工学院',.61,.18,351],
  ['生命科学学院',.60,1.34,358],
  ['环境与资源学院',.81,1.98,365]
 ];
 labels.forEach(([name,r,a,k],i)=>{if(f<k)return;
   const [x,y]=project(r,a,.024),lit=ease(range(f,k,k+4)),glint=tap(f,k,8);
   withAlpha(lit,()=>{ring(x,y,5+13*glint,'rgba(130,226,220,'+(.34+.42*glint)+')',1.2);circle(x,y,2.5+glint*2,'#c8fffb');const side=[0,2,6].includes(i)?-1:1,dy=i===6?16:-12;
    lines([[x+5*side,y-1],[x+14*side,y+dy],[x+25*side,y+dy]],'#8dd6d2',1.25);
    g.save();g.shadowColor='#081012';g.shadowBlur=4;txt(name,x+29*side,y+dy+6,21,'#eef9f9',600,sans,side===1?'left':'right');g.restore()});
 });
 circle(cx,cy,3.6+3.8*ignition+1.6*nextHit,'#ffecc2');
 if(f>329)withAlpha(range(f,329,334),()=>txt('山西大学',cx+10,cy-8,24,'#8ceae4',750));
}

/* SHOT 8 & 9 (383–503): Multi-cursor Research Page (Science 2025 Yunxian Cranium) & Dongshan Campus Project Page */
function pointer(x,y,label,color,side=1){
 g.save();g.translate(x,y);g.beginPath();g.moveTo(0,0);g.lineTo(2,20);g.lineTo(7,14);g.lineTo(14,22);g.lineTo(17,19);g.lineTo(11,11);g.lineTo(20,10);g.closePath();g.fillStyle=color;g.fill();g.strokeStyle='#152427';g.lineWidth=1;g.stroke();
 g.font='500 13px '+mono;const w=g.measureText(label).width+16;
 const xx=side===1?14:-w+1;rounded(xx,20,w,21,3,color);type(label,xx+7,35,13,'#162426');g.restore();
}
function screenChrome(title){
 rounded(0,0,1184,636,8,'#151c20');rect(0,0,1184,42,'#1e282d');
 ['#e67a7e','#e6c385','#7bd6be'].forEach((v,i)=>circle(20+18*i,20,5,v));
 rounded(92,9,520,24,10,'#0f1518');type(title,108,26,13,'#9bb8bc');
}
const cursorColors=['#7de2dc','#f0c988','#9ce6c5','#8ec4ec','#e5a7c8','#9be6e8','#e9a194','#b8d493'];
function constructLayer(f,job,draw,interactive,handles){
 const {box:[x,y,w,h],at,d=5,id,tag,corner=0}=job;
 if(!interactive){draw();return}
 if(f<at-4)return;
 const p=ease(range(f,at,at+d)),x0=(corner&1)?x+w:x,y0=(corner&2)?y+h:y,dx=(corner&1)?-w:w,dy=(corner&2)?-h:h;
 const t=ease(range(f,at-4,at));let px=x0+dx*p,py=y0+dy*p;
 if(f<at){px+=Math.sin(id*4.13+.4)*125*(1-t);py+=(id%2?90:-97)*(1-t)}
 const color=cursorColors[id%cursorColors.length];
 if(p>0){
  g.save();g.beginPath();g.rect(Math.min(x0,x0+dx*p)-2,Math.min(y0,y0+dy*p)-2,Math.abs(dx*p)+4,Math.abs(dy*p)+4);g.clip();draw();g.restore();
 }
 if(f<at+d+11){
   const opacity=1-range(f,at+d+3,at+d+11);
   handles.push(()=>withAlpha(opacity,()=>{
    if(f>=at){
     frameBox(Math.min(x0,px),Math.min(y0,py),Math.abs(px-x0),Math.abs(py-y0),color,1.25);
     [[x0,y0],[px,y0],[x0,py],[px,py]].forEach(([a,b])=>{rect(a-2,b-2,4,4,color)});
    }
    pointer(px,py,tag,color,px>990?-1:1);
   }));
 }
}
function researchPage(f,interactive=true){
 screenChrome('SXU  /  HISTORY & ARCHAEOLOGY  /  PUBLICATIONS');
 const cursors=[];
 function add(box,at,d,id,tag,corner,draw){constructLayer(f,{box,at,d,id,tag,corner},draw,interactive,cursors)}
 add([20,57,1143,56],386,7,0,'header',0,()=>{rect(20,57,1143,56,'#1c3236');txt('历史文化学院 · 考古文博学院',41,95,24,'#eff9f9',700);type('RESEARCH      PUBLICATIONS      ARCHIVE',689,94,15,'#a9c8cc')});
 add([44,143,462,38],388,4,1,'section',0,()=>type('PALEOANTHROPOLOGY  ·  CT MODELING',47,171,16,'#7cd9d4'));
 add([42,183,520,92],390,6,4,'title',2,()=>txt('“郧县人”颅骨',32,260,64,'#f4f8f8',750,serif));
 add([42,273,520,81],394,5,2,'subtitle',0,()=>txt('重绘东亚人类谱系',43,340,52,'#82ddd7',700,serif));
 add([581,138,553,334],391,8,1,'structure',0,()=>{rect(581,138,553,334,'#ffffff');fit('yunxian',583,142,549,326)});
 add([47,370,510,43],398,5,3,'byline',1,()=>txt('冯小波教授等  /  山西大学联合国际团队',47,401,21,'#cee0e2'));
 add([47,427,210,44],400,5,6,'journal',0,()=>{rounded(47,428,205,40,20,'#b8e8e4');type('SCIENCE  ·  2025',68,455,16,'#123134')});
 add([43,504,1092,99],403,6,7,'panel',2,()=>rect(43,504,1092,99,'#1d272c'));
 add([60,524,185,63],407,4,5,'metric',2,()=>txt('世界大学学术排名',62,566,21,'#e2f0f2',650));
 add([242,516,252,74],409,4,0,'rank',0,()=>txt('401–500',246,571,40,'#80e2dc',750));
 add([505,519,590,40],413,5,3,'index',0,()=>type('ARWU 2026  ·  GLOBAL TOP 500',507,550,20,'#dfeef0'));
 add([505,557,610,37],415,5,2,'source',1,()=>txt('软科世界大学学术排名 · 首次跻身全球前 500 强',506,582,17,'#a6c1c5'));
 if(interactive && f>=419 && f<444){
  const fixes=[[420,42,184,490,90,'type',0],[422,580,137,554,334,'figure',1],[425,44,428,206,42,'journal',6],[428,505,518,460,40,'index',3],[431,42,504,1092,98,'align',7]];
  fixes.forEach(([k,x,y,w,h,tag,id])=>{
    if(f<k||f>k+11)return;
    const d=ease(range(f,k,k+4)),o=1-range(f,k+6,k+11),px=x+w*(.77+.23*d),py=y+h;
    cursors.push(()=>withAlpha(o,()=>{frameBox(x,y,w*(.77+.23*d),h,cursorColors[id],1);rect(px-2,py-2,5,5,cursorColors[id]);pointer(px,py,tag,cursorColors[id],px>920?-1:1)}));
  });
 }
 cursors.forEach(paint=>paint());
}

function campusPage(f,interactive=true){
 screenChrome('SXU  /  CAMPUS & GREEN COMPUTING  /  DONGSHAN');
 rect(0,44,69,592,'#1b2428');
 for(let i=0;i<8;i++)frameBox(23,71+i*51,19,19,i===2?'#76dad4':'#576e73',1.5);
 rect(87,57,876,550,'#1f282d');
 rect(980,57,190,550,'#212d32');
 type('LAYERS',999,92,15,'#a6c8cc');
 const handles=[];
 function layer(box,at,d,id,tag,corner,draw){
  constructLayer(f,{box,at,d,id,tag,corner},draw,interactive,handles);
 }
 // Continuous high-resolution Dongshan campus architecture plate.
 layer([98,73,850,519],449,12,1,'全景',0,()=>{
  cover('dongshan',98,73,850,519,1.08,.50,.32);
 });
 layer([98,255,850,337],457,6,3,'底色',2,()=>{
  rect(98,255,850,337,grad(0,255,0,592,[[0,'#00000000'],[.45,'#071d20b8'],[1,'#06181bf4']]));
 });
 const tags=['校区全景','图版底色','工程名称','绿色算力'];
 tags.forEach((name,i)=>{
  const y=114+41*i,k=[449,457,467,475][i];
  layer([990,y,167,31],k,4,4+i,'图层',i%2,()=>{
   rect(990,y,167,31,i===0?'#225256':'#2a383e');
   circle(1006,y+16,4,['#7de2dc','#93c3e5','#efc683','#aaddbb'][i]);
   txt(name,1021,y+23,15,'#ebf6f6');
  });
 });
 layer([121,372,495,39],460,4,5,'分类',0,()=>{
  type('CAMPUS & NATIONAL GREEN COMPUTING',124,402,15,'#b8f1ed');
 });
 layer([119,405,375,80],464,6,2,'标题',2,()=>{
  txt('东山校区',121,472,65,'white',700,serif);
 });
 layer([123,477,680,58],469,5,6,'项目名',0,()=>{
  txt('重大专项工程 · 国家绿色算力设施',125,523,33,'white',600);
 });
 layer([122,537,810,37],474,6,0,'署名',1,()=>{
  txt('规划占地近百万平方米   /   思创楼数据中心入选 2025 国家绿色算力设施',125,563,19,'#e4f4f4');
 });
 layer([990,315,174,95],470,6,4,'学科数',0,()=>{
  txt('12',993,398,74,'#83e4de',750);
 });
 layer([994,411,168,76],478,5,1,'指标',3,()=>{
  txt('ESI 全球前 1%',997,440,19,'#eef8f8',650);
  txt('涵盖 12 个学科',998,471,17,'#b5d4d6');
 });
 layer([995,500,168,70],483,5,3,'来源',0,()=>{
  txt('双一流 · 哲学 / 物理',998,530,14,'#9cc0c4');type('ESI  ·  2026',998,559,14,'#9cc0c4');
 });
 handles.forEach(draw=>draw());
}
function editor(f){
 rect(0,0,W,H,'#0d1316');
 if(f<449){const z=keys(f,[[383,.986],[389,1],[396,1.014],[399,1],[438,1],[442,1.035],[448,1.23]]);
  camera(640,360,z,()=>mapped(48,42,1,()=>researchPage(f)));
  if(f>=442){const p=ease(range(f,442,449));withAlpha(p,()=>camera(640,360,1.22-.22*p,()=>mapped(48,42,1,()=>campusPage(f,true))))}
 }else{
   const z=1+.012*burst(f,[456,471,486]);
   camera(640,360,z,()=>mapped(48,42,1,()=>campusPage(f,true)));
 }
}

/* SHOT 10 (503–561): Multi-screen Research & Campus Matrix */
const tilePics=['lattice','school','students','rubbing','sport','reading','pengcert','rydberg','museum','art','moment','classroom'];
const tileNames=['扭转双层光晶格','国立山西大学牌坊','毕业学子','馆藏碑帖拓片','校园马拉松','图书馆书香','彭堃墀星颁证','里德堡原子精密测量','昔阳钟村考古','山西大学美术馆','师生风采','智慧课堂'];
function tile(kind,p){
 if(kind===0)return campusPage(502,false);
 if(kind===1)return researchPage(1,false);
 if(kind===2){
  // Custom dark graphic card: Jiuzhang 4.0 Photonic Quantum Computing (Nature 2026)
  rect(0,0,1184,636,'#0f1820');
  for(let i=0;i<110;i++){let s=stars[i];circle(s[0]*.93,s[1]*.88,.7+s[2]*1.4,'#8ec4c8')}
  // Optical interferometer waveguide mesh
  for(let r=0;r<7;r++){
   const y=135+r*48;
   lines([[520,y],[1110,y]],r%2?'#369b9d':'#235b66',2.2);
   for(let c=0;c<6;c++){
    const x=575+c*92+(r%2)*35;
    if(r<6)lines([[x,y],[x+32,y+48]],'#7de2dc66',1.8);
    circle(x,y,5.5,(c+r)%3===0?'#f0cb82':'#82e6e0');
   }
  }
  type('PHOTONIC QUANTUM COMPUTING  ·  NATURE 2026',52,87,22,'#7de2dc');
  txt('九章 4.0',48,451,76,'white',650,serif);
  txt('苏晓龙团队助力 · 3050 光子高斯玻色采样',55,528,31,'#d5eaec',500);
  return;
 }
 if(kind===3){
  // Custom dark graphic card: Shanxi's First Quantum Metropolitan Network (CV-QKD, 2026)
  rect(0,0,1184,636,'#10191e');
  const nodes=[[580,150],[760,118],[960,175],[670,295],[865,280],[1050,335],[740,425],[955,445]];
  const edges=[[0,1],[1,2],[0,3],[1,4],[2,5],[3,4],[4,5],[3,6],[4,6],[4,7],[5,7],[6,7]];
  edges.forEach(([a,b])=>lines([nodes[a],nodes[b]],'#42b5b288',2.5));
  nodes.forEach(([nx,ny],i)=>{ring(nx,ny,16,'#7ee2dc44',1.5);circle(nx,ny,7,i%3===0?'#f2cb80':'#82e8e2')});
  type('QUANTUM METROPOLITAN NETWORK  ·  2026',52,87,22,'#e5c57e');
  txt('量子通信城域网',48,451,70,'white',650,serif);
  txt('CV-QKD 连续变量密钥分发 · 全长超 35 公里',55,528,31,'#d8ecec',500);
  return;
 }
 let k=(kind-4)%tilePics.length;
 if(tilePics[k]==='rydberg'){
  rect(0,0,1184,636,'#142a2e');
  for(let j=0;j<16;j++){
   let a=[];for(let i=0;i<120;i++){
    const x=i*10,dx=(i-60)/8;
    const peak=180*Math.exp(-dx*dx*.35)-110*Math.exp(-(dx-.9)*(dx-.9)*1.4)-110*Math.exp(-(dx+.9)*(dx+.9)*1.4);
    a.push([x,340-peak+j*8]);
   }
   lines(a,j%3===0?'#8de8df':'#4ca3a0',2.1);
  }
  type('RYDBERG ATOM MICROWAVE ELECTROMETRY',52,82,20,'#9de8e0');
 }else if(tilePics[k]==='lattice'){
  rect(0,0,1184,636,'#f6f8f9');fit('lattice',24,20,1136,596);
 }else cover(tilePics[k],0,0,1184,636);
 rect(0,0,1184,636,grad(0,240,0,636,[[0,'#0000'],[1,'#091619cc']]));txt(tileNames[k],39,577,47,'white',650);
}
const cache=[];
function cacheTiles(){
 for(let i=0;i<16;i++){
  const renderScale=i===0?Math.min(canvas.width/W,canvas.height/H):1;
  const thumbScale=i===0?renderScale:.5;
  const cn=document.createElement('canvas');cn.width=Math.round(1184*thumbScale);cn.height=Math.round(636*thumbScale);
  g.save();g.setTransform(renderScale,0,0,renderScale,0,0);tile(i,.5);g.restore();
  cn.getContext('2d').drawImage(canvas,0,0,1184*renderScale,636*renderScale,0,0,cn.width,cn.height);
  cache[i]=cn;
 }
}
function mosaic(f){
 let p=range(f,503,559);const t=keys(f,[[503,0],[509,.09],[515,.10],[519,.37],[529,.38],[534,.63],[543,.64],[549,.82],[553,.83],[558,1]]);
 let scale=Math.exp(-3.12*t)*1.03+.025;
 rect(0,0,W,H,'#0d1316');g.save();g.translate(640,360);g.scale(scale,scale);const pan=smooth(range(p,.04,.47));g.translate(-592-605*pan,-318-332*pan);
 const hx=Math.ceil(640/(scale*1206))+1,hy=Math.ceil(360/(scale*659))+1;
 for(let j=-hy;j<=hy;j++){for(let i=-hx;i<=hx;i++){let id=((i*5+j*7)%16+16)%16;if(i===0&&j===0)id=0;else if(i===1&&j===0)id=1;else if(i===0&&j===1)id=2;else if(i===1&&j===1)id=3;
 g.drawImage(cache[id],i*1210,j*664,1184,636)}}g.restore();
 if(f>=554){const p=smooth(range(f,554,561));withAlpha(p,()=>landmarkScene(562));}
}

/* SHOT 11 (561–684): Dot Matrix -> Vector Line-Art of 1902 山西大学堂旧址教学大楼 (Clock Tower at 8:00) */
function archPts(cx,cy,rx,ry,steps=10){
 const out=[];for(let i=0;i<=steps;i++){const a=Math.PI+Math.PI*i/steps;out.push([cx+Math.cos(a)*rx,cy+Math.sin(a)*ry])}return out;
}
const hallPaths=[
 // 0: Ground plinth baseline
 [[228,508],[1052,508]],
 // 1: Left & right main two-story wing silhouettes
 [[272,508],[272,344],[260,344],[260,332],[520,332],[520,508]],
 [[760,508],[760,332],[1020,332],[1020,344],[1008,344],[1008,508]],
 // 2: Central grand pavilion & twin corner turrets
 [[520,508],[520,284],[510,284],[510,264],[536,264],[536,294],[744,294],[744,264],[770,264],[770,284],[760,284],[760,508]],
 // 3: Central Clock Tower rising with corner pinnacles & spire
 [[576,294],[576,184],[566,184],[566,162],[590,162],[590,180],[690,180],[690,162],[714,162],[714,184],[704,184],[704,294]],
 // 4: Clock Tower central finial spire
 [[640,180],[640,116]],
 // 5: Central grand arched entrance portal
 [[602,508],[602,442],...archPts(640,442,38,34,12),[678,508]],
 // 6: Central second-story triple window cornice & horizontal stringcourses
 [[272,418],[1008,418]],
 // 7: Wing cornice & central plaque frame
 [[550,334],[730,334],[730,362],[550,362],[550,334]],
 // 8: Left wing upper & lower windows
 [[302,354],[340,354],[340,398],[302,398],[302,354]],
 [[364,354],[402,354],[402,398],[364,398],[364,354]],
 [[426,354],[464,354],[464,398],[426,398],[426,354]],
 // 9: Right wing upper windows
 [[816,354],[854,354],[854,398],[816,398],[816,354]],
 [[878,354],[916,354],[916,398],[878,398],[878,354]],
 [[940,354],[978,354],[978,398],[940,398],[940,354]],
 // 10: Left wing lower arched windows
 [[302,494],[302,452],...archPts(321,452,19,16,8),[340,494]],
 [[364,494],[364,452],...archPts(383,452,19,16,8),[402,494]],
 [[426,494],[426,452],...archPts(445,452,19,16,8),[464,494]],
 // 11: Right wing lower arched windows
 [[816,494],[816,452],...archPts(835,452,19,16,8),[854,494]],
 [[878,494],[878,452],...archPts(897,452,19,16,8),[916,494]],
 [[940,494],[940,452],...archPts(959,452,19,16,8),[978,494]],
 // 12: Central flanking side arches
 [[544,496],[544,448],...archPts(564,448,20,17,8),[584,496]],
 [[696,496],[696,448],...archPts(716,448,20,17,8),[736,496]]
];
const nodeX=492,nodeY=345;
function landmarkScene(f){
 sheet();
 if(f<625){
  const hit=burst(f,[562,576,583,591,598,606,613]),jump=keys(f,[[559,.98],[572,1],[596,1],[606,1.035],[611,1.09],[615,1.38],[618,2.4],[621,5.2],[624,17]]);
  const move=ease(range(f,606,623));
  camera(mix(640,nodeX,move),mix(360,nodeY,move),jump,()=>{
    const edges=[[2,1],[4,0],[5,1],[7,2],[8,3],[6,5],[3,5],[3,2]];
    for(let j=0;j<7;j++)for(let i=0;i<13;i++){
     const phase=(j*3+i*2)%7,beat=15,local=((f-561-phase)%beat+beat)%beat;
     const r=2.6+.95*Math.sin((i+j)*.6)**2+4*Math.exp(-local/2.9);
     circle(nodeX+(i-4)*73,nodeY+(j-3)*73,r,'#2c383b');
    }
    edges.forEach(([i,j],n)=>{const s=594+n*2;if(f<s)return;const end=[nodeX+(i-4)*73,nodeY+(j-3)*73];drawPath([[nodeX,nodeY],end],ease(range(f,s,s+8)),'#0b8c8e',1.8);circle(...end,3.1,'#0b8c8e')});
    if(f>=590){const s=ease(range(f,590,599)),r=4+13*s+hit*4;circle(nodeX,nodeY,r,flagTeal);ring(nodeX,nodeY,r+8+12*hit,'#55b8ba78',1)}
  });
  if(f>=621){const end=range(f,621,625);circle(640,360,85+620*end*end,flagTeal)}
  return;
 }
 const entry=range(f,625,632);
 const frameZoom=keys(f,[[625,2.22],[628,1.28],[633,.97],[638,1],[650,1],[653,1.04],[657,1],[665,1],[669,1.035],[673,1.03],[677,1.26],[680,2.0],[683,5.2]]);
 const cx=640,cy=keys(f,[[625,310],[634,352],[673,352],[683,240]]);
 camera(cx,cy,frameZoom,()=>{
  // Stroke-by-stroke reveal of 1902 Shanxi Imperial University Clock Tower Hall
  const groups=[
   {idxs:[4,5],at:625,d:12,w:4.2},
   {idxs:[3],at:628,d:12,w:4.0},
   {idxs:[6,8],at:631,d:10,w:3.2},
   {idxs:[1,2],at:633,d:10,w:3.4},
   {idxs:[7],at:636,d:9,w:2.6},
   {idxs:[9,10,11,12,13,14],at:638,d:9,w:2.1},
   {idxs:[15,16,17,18,19,20,21,22],at:642,d:9,w:2.1},
   {idxs:[0],at:646,d:9,w:3.8}
  ];
  groups.forEach(({idxs,at,d,w})=>{
   const t=ease(range(f,at,at+d));
   if(t<=0)return;
   idxs.forEach(k=>{if(hallPaths[k])drawPath(hallPaths[k],t,ink,w)});
  });
  // Clock dial at (640, 232) pointing to 8:00 (official emblem motif!)
  if(f>=632){
   const ct=ease(range(f,632,640));
   withAlpha(ct,()=>{
    ring(640,234,25,teal,3.2);
    ring(640,234,20,'#5d8f92',1.2);
    // Minute hand at 12:00, hour hand at 8:00 (angle = 150 deg from +x = 2.618 rad)
    lines([[640,234],[640,217]],ink,2.6);
    lines([[640,234],[640-12.5,234+7.2]],ink,3.0);
    circle(640,234,2.8,teal);
   });
  }
  if(f>=640)withAlpha(range(f,640,646),()=>txt('山 西 大 学 堂',640,354,18,teal,700,serif,'center'));
  if(f>=651)withAlpha(range(f,651,657),()=>type('SHANXI IMPERIAL UNIVERSITY   /   1902',640,558,14,'#536d70','center'));
 });
 if(f<632){const r=(1-entry)**2*650;circle(640,360,r,flagTeal)}
 if(f>=678){let r=keys(f,[[678,1],[680,30],[682,250],[683,800]]);circle(640,360,r,flagTeal)}
}

/* SHOT 12 (684–814): 8 Milestone History Cards (1902 -> 2026) */
function cardIllustration(kind){
 const x=-142,y=215,w=284,h=105;
 if(kind==='route'){
  rect(x,y,w,h,'#e6ebe8');
  const pts=[[-114,238],[-36,258],[38,274],[106,252]];
  lines(pts,teal,2.2);
  pts.forEach(([a,b],i)=>{circle(a,b,3.2,teal);txt(['太原','晋南','三原','克难坡'][i],a,b+(i===2?20:-10),12,ink,600,sans,'center')});
  return;
 }
 if(kind==='books'){
  rect(x,y,w,h,'#e4dfd3');
  for(let i=0;i<5;i++){g.save();g.translate(-94+i*38,227+i%2*7);g.rotate(-.075+i*.018);rect(0,0,36,71,['#1b5c60','#2c6f72','#4b7e7f','#18484c','#3b6e6d'][i]);rect(7,5,6,47,'#ebe2c8');g.restore()}
  return;
 }
 if(kind==='rydberg'){
  rect(x,y,w,h,'#162c30');
  const pts=[];for(let i=0;i<=100;i++){const u=(i-50)/12;const v=30*Math.exp(-u*u*.6)-18*Math.exp(-(u-.9)*(u-.9)*2.2)-18*Math.exp(-(u+.9)*(u+.9)*2.2);pts.push([x+20+i*2.44,282-v])}
  lines(pts,'#8ce8df',2.2);type('RYDBERG  EIT',x+16,y+22,13,'#bdeee9');
  return;
 }
 if(kind==='dfc'){
  rect(x,y,w,h,'#dcf0ee');
  txt('双一流',0,275,44,teal,800,serif,'center');
  type('1902 — 2022 · 120 YEARS',0,305,12,'#36686b','center');
  return;
 }
 if(kind==='lattice'){rect(x,y,w,h,'#fff');fit('lattice',x+8,y+2,w-16,h-4);return}
 cover(kind,x,y,w,h,1,.5,kind==='pengstar'?.44:.5);
}

/* SHOT 13 (814–874): Asteroid 192510 "Pengkunchi" Naming Record Board */
function missionPanel(f){
 const full=f===-1;
 rounded(0,0,1120,546,9,'#10181c');g.save();g.beginPath();g.rect(0,0,1120,546);g.clip();
 const tm=full?814:f;for(let j=-1;j<4;j++)type('◆ SHANXI UNIVERSITY   /   ASTEROID 192510 PENGKUNCHI    ',j*640-(tm-814)*1.9,42,17,'#7edbd6');
 lines([[0,63],[1120,63]],'#2c5256',1);
 if(!full&&f>=815){
  const a=ease(range(f,815,821));withAlpha(.3+.7*a,()=>{type('IAU MINOR PLANET NAMING    /    2026',61,133,17,'#9ec6ca');txt('彭堃墀星',56+(1-a)*33,270,92,'#f4faf9',750,serif)});
  lines([[61,319],[1057,319]],'#2c5256',1);
  const parts=[['2026.11.21','正式命名仪式',831],['192510','国际永久编号',846],['量子光学','致敬彭堃墀院士',861]];
  parts.forEach(([a,b,k],i)=>{if(f<k)return;let p=ease(range(f,k,k+3)),x=61+i*340;
   withAlpha(.3+.7*p,()=>{type('0'+(i+1),x,369,15,'#75d6d0');txt(a,x,430+(1-p)*13,a.length>7?39:44,i===2?'#ebd08e':'#eef8f8',700,i===0||i===1?mono:sans);txt(b,x+1,472,18,'#9cb9bd')});
  });
 }
 for(let y=0;y<546;y+=5)rect(0,y,1120,1,'#050a0d26');g.restore();
}
function history(f){
 sheet();let cursor=0;
 for(let i=1;i<=8;i++){const k=692+(i-1)*15;cursor+=keys(f,[[k-1,0],[k+2,.76],[k+4,1.055],[k+7,1]])}
 const shift=640-cursor*398,bump=burst(f,[692,707,722,737,752,767,782,797]);
 const zoom=keys(f,[[684,1.12],[690,1],[801,1],[805,1.15],[811,2.32],[814,3.02]]);
 const anchorY=keys(f,[[684,360],[801,360],[814,293]]),skew=keys(f,[[684,-.046],[802,-.046],[814,0]]);
 camera(640,anchorY,zoom,()=>{
  g.save();g.translate(0,45);g.transform(1,skew,0,1,0,-640*skew);lines([[-32,480],[1315,480]],ink,3);
  for(let j=-18;j<117;j++){const x=shift+j*398/12;if(x>=-80&&x<W+80)lines([[x,480],[x,480+(j%3===0?13:6)]],'#728a8c',1)}
  HISTORY.forEach(([year,title,sub,img],i)=>{
   const x=shift+i*398;if(x<-220||x>1500)return;const near=1-Math.min(1,Math.abs(x-640)/490);
   g.save();g.translate(x,0);const s=.92+.08*near+.009*bump*near;g.scale(s,s);
   g.shadowColor='#2d454831';g.shadowBlur=15;g.shadowOffsetY=6;rounded(-163,116,326,263,5,'#fcfaf6');g.shadowBlur=g.shadowOffsetY=0;frameBox(-162,117,324,261,'#c6d3d2',1);
   type(year,-142,149,16,teal);txt(title,-143,193,title.length>7?23:28,ink,700,serif);cardIllustration(img);txt(sub,-142,354,16,'#4b5c5f');g.restore();
   lines([[x,386],[x,480]],'#599fa1',1.5);circle(x,480,5+4*near,teal);if(near>.7)ring(x,480,14+bump*9,'#5ab4b6a0',1.2);
   txt(year,x,555,33+20*near,near>.65?ink:'#91a1a3',750,sans,'center');
  });
  const bx=shift+8*398;lines([[bx,348],[bx,480]],'#599fa1',1.5);circle(bx,480,7,teal);
  if(bx<W+240){mapped(bx-163,166,326/1120,()=>missionPanel(-1))}
  g.restore();
 });
 if(f===684)withAlpha(.62,()=>rect(0,0,W,H,flagTeal));
}
function board(f){
 sheet();const move=ease(range(f,814,818)),hit=burst(f,[816,831,846,861]);
 const s=mix(.88,1,move)+hit*.014+range(f,869,874)**2*.36;
 const y=mix(355,360,move);
 mapped((W-1120*s)/2,y-546*s/2,s,()=>{g.shadowColor='#0d292d44';g.shadowBlur=20;g.shadowOffsetY=8;rounded(0,0,1120,546,9,'#10181c');g.shadowBlur=g.shadowOffsetY=0;missionPanel(f)});
 if(f>=871)withAlpha(range(f,871,874),()=>rect(0,0,W,H,'#0d1417'));
}

/* SHOT 14 (874–961) & SHOT 15 (961–1032): Quantum Laser Ascent -> Asteroid 192510 "Pengkunchi" & Orbital Track -> SXU Sign-Off */
const spaceInk='#0d1417',silver='#e9f6f6',jadeGlow='#7be0da';
function quantumBeamHead(x,y,s,rot,pulse){
 // Sleek coherent photon wavepacket / laser dart rising from Shanxi University's optical lab into deep space
 g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);
 function poly(p,c){g.beginPath();p.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.fillStyle=c;g.fill()}
 // Glowing outer tail plume
 poly([[-11,16],[-5,50+pulse*11],[0,76+pulse*16],[5,50+pulse*11],[11,16]],'#3eb8b4');
 poly([[-5,16],[0,54+pulse*10],[5,16]],'#f5dca2');
 // Crystalline diamond photon core
 poly([[0,-46],[10,-12],[12,18],[0,26],[-12,18],[-10,-12]],'#eefcfc');
 poly([[0,-46],[10,-12],[12,18],[0,26]],'#86dad5');
 // Optical interference side wings
 poly([[-10,-2],[-22,18],[-18,24],[-8,12]],'#d8b878');
 poly([[10,-2],[22,18],[18,24],[8,12]],'#d8b878');
 // Luminous focal node
 circle(0,-12,4.5+pulse*2,'#fff7dc');
 g.restore();
}
function asteroidIcon(x,y,r,rot){
 if(r<=.1)return;
 // Sculpted sunlit minor planet "192510 Pengkunchi" with warm mineral gold/slate facets, craters & crisp starlight rim
 g.save();g.translate(x,y);
 borderGlow(0,0,r*2.2,'rgba(125,226,220,0.28)');
 g.rotate(rot);
 g.beginPath();
 // Subtle authentic irregular-spheroid minor-planet contour
 const pts=24;
 for(let i=0;i<=pts;i++){
  const a=i/pts*Math.PI*2;
  const rr=r*(1+.055*Math.cos(a*3+.4)+.035*Math.sin(a*5-.7));
  const px=Math.cos(a)*rr,py=Math.sin(a)*rr;
  if(i===0)g.moveTo(px,py);else g.lineTo(px,py);
 }
 g.closePath();g.save();g.clip();
 // Base sunlit warm-gold to deep cosmic-slate sphere gradient
 const base=g.createRadialGradient(-r*.38,-r*.42,r*.08,0,0,r*1.12);
 base.addColorStop(0,'#f7e4b4');
 base.addColorStop(.38,'#c8a96e');
 base.addColorStop(.72,'#4c6a72');
 base.addColorStop(1,'#142126');
 rect(-r*1.2,-r*1.2,r*2.4,r*2.4,base);
 // Subtle crater relief discs
 [[-.28,-.18,.22],[.22,.16,.27],[-.06,.34,.15],[.30,-.26,.14],[-.42,.22,.13]].forEach(([cx,cy,cr])=>{
  circle(cx*r,cy*r,cr*r,'rgba(18,32,38,0.28)');
  ring(cx*r-cr*r*.12,cy*r-cr*r*.12,cr*r*.9,'rgba(247,232,190,0.26)',Math.max(.6,r*.025));
 });
 // Specular sunlight limb
 const rim=g.createRadialGradient(-r*.52,-r*.58,0,0,0,r*1.18);
 rim.addColorStop(0,'rgba(255,250,228,0.58)');rim.addColorStop(.55,'rgba(255,250,228,0)');rim.addColorStop(1,'rgba(8,16,20,0.72)');
 circle(0,0,r*1.15,rim);
 g.restore();
 // Crisp luminous starlight outline
 g.strokeStyle='#e8d29c';g.lineWidth=Math.max(.8,r*.028);g.stroke();
 // Tiny 4-point star sparkle on sunlit edge
 g.strokeStyle='rgba(255,250,230,0.85)';g.lineWidth=1.4;
 const sx=-r*.55,sy=-r*.55,sp=r*.28;
 lines([[sx-sp,sy],[sx+sp,sy]],'rgba(255,250,230,0.85)',1.3);
 lines([[sx,sy-sp],[sx,sy+sp]],'rgba(255,250,230,0.85)',1.3);
 g.restore();
}
function onBeatStep(f,beat){
 const age=f-beat;
 if(age<=-3)return 0;
 if(age>=3)return 1;
 return [.035,.17,.72,.92,.986][age+2];
}
function onBeatFlash(f,beat){
 if(f<beat)return 0;
 return Math.exp(-(f-beat)/2.2);
}
const liftSteps=[[876,.106],[884,.038],[891,.174],[899,.036],[906,.192],[914,.030],[921,.203],[929,.039],[936,.182]];
function quantumAscent(f){
 rect(0,0,W,H,spaceInk);
 const hit=[876,891,906,921,936].reduce((best,k)=>Math.max(best,onBeatFlash(f,k)),0);
 const a=liftSteps.reduce((u,[beat,step])=>u+step*onBeatStep(f,beat),0);
 function track(t){return [336+493*t*t,632-493*t+28*Math.sin(t*Math.PI)]}
 stars.slice(0,118).forEach(([x,y,r],i)=>{if(i%3!==0||f>909)circle(x,y,r*.75+.24,'rgba(205,238,238,'+(.10+r*.30)+')')});
 const z=1+.018*hit*(1-range(f,936,944));
 camera(640,360,z,()=>{
  const lengthFade=1-onBeatStep(f,951);
  const pts=Array.from({length:110},(_,i)=>track(i/109*a));if(a>.005)withAlpha(lengthFade,()=>{
   lines(pts,'#2c7c80',3.4);
   for(let j=0;j<22;j++){const t=j/22,v=Math.min(a,(j+.60)/22);if(v<=t)break;
    lines([track(t),track(v)],j%5===2?'#e8c882':'#6fe0da',j%4===0?8:6);}
  });
  for(let i=0;i<16;i++){const t=i/15;if(t>a-.014||lengthFade<.03)break;let [x,y]=track(t);
   const tx=986*t,ty=-493+28*Math.PI*Math.cos(t*Math.PI);const n=Math.hypot(tx,ty);const w=(i%3===0?9:4);
   withAlpha(lengthFade,()=>lines([[x-ty/n*w,y+tx/n*w],[x+ty/n*w,y-tx/n*w]],i%3===0?'#b5eeea':'#4e888c',1.4));
   if(i%3===0)withAlpha(lengthFade,()=>circle(x,y,3.4,'#d8fbf8'));
  }
  const [x,y]=track(a),d=onBeatStep(f,936),angle=Math.atan2(986*a,493-28*Math.PI*Math.cos(Math.PI*a));
  if(f<939){
   borderGlow(x,y,30+42*hit,'rgba(105,226,220,'+(.09+.25*hit)+')');
   withAlpha(1-d,()=>quantumBeamHead(x,y,.92+.14*hit,angle,.22+1.35*hit));
  }
  if(f>=934&&f<949){
   withAlpha(d,()=>asteroidIcon(x,y,10+25*d,-.32+.55*d));
   if(f>=936){const q=ease(range(f,936,948));ring(x,y,33+24*q,'rgba(130,230,224,'+(.42*(1-q))+')',1.8)}
  }
  if(f>=892&&f<946){const alpha=ease(range(f,892,897))*(1-range(f,937,946));withAlpha(alpha,()=>{
   txt('量子光学六十余载',98,157,36,silver,600,serif);txt('从三晋实验室照向浩瀚星海',100,197,21,'#9dc5c8',500);lines([[100,220],[182,220]],'#4cb8b5',2);
  })}
 });
 if(f>=949)orbitalPlate(f,onBeatStep(f,951));
}
function orbitalPlate(f,entry=1){
 withAlpha(entry,()=>rect(0,0,W,H,spaceInk));const p=range(f,951,1008),cx=mix(829,630,entry)-80*ease(p),cy=mix(139,377,entry)+12*p;
 const orbitZoom=1+.145*onBeatStep(f,966)-.095*onBeatStep(f,981)+.32*onBeatStep(f,989)+1.28*onBeatStep(f,996)+2.9*onBeatStep(f,1004);
 const rad=(32+163*ease(entry))*orbitZoom;
 const twist=-.38+.15*p,z=rad/144;
 stars.forEach(([x,y,r],i)=>{if(i%2===0)circle(x,y,r*.9+.2,'rgba(208,238,238,'+(.15+r*.35)+')')});
 g.save();g.translate(cx,cy);g.rotate(twist);
 // Subtle golden solar focus dot inside the orbital system
 withAlpha(entry*.85,()=>{borderGlow(-rad*.22,0,22*Math.min(2,z),'rgba(245,212,135,0.45)');circle(-rad*.22,0,4.2*Math.min(1.6,z),'#fff2c6')});
 const m=.045+.24*onBeatStep(f,951)+.10*onBeatStep(f,959)+.31*onBeatStep(f,966)+.09*onBeatStep(f,974)+.215*onBeatStep(f,981);
 const glow=Math.max(onBeatFlash(f,951),onBeatFlash(f,966),onBeatFlash(f,981));
 for(let n=0;n<5;n++){
  const rx=rad*(.92+.22*n),ry=rad*(.38+.095*n);
  ellipseLine(0,0,rx,ry,0,n===2?(glow>.4?'#e8fffd':'#8ae8e2'):n===1?'#65b8b6':'#3d767a',n===2?3+1.4*glow:n===1?1.6:1,0,Math.PI*2*Math.min(1,m*(1.26-.07*n)));
 }
 const count=Math.min(49,Math.ceil(48*m));for(let j=0;j<count;j++){
  const a=j/48*Math.PI*2,rx=rad*1.36,ry=rad*.57;
  const x=Math.cos(a)*rx,y=Math.sin(a)*ry;
  circle(x,y,j%4===0?4.4:2.2,j%4===0?'#f0d494':'#78d2cc');
  if(j%4===0)lines([[x*.98,y*.98],[x*1.04,y*1.04]],'#73b6b6',1);
 }
 g.restore();
 const a=-.57+.24*onBeatStep(f,966)+.25*onBeatStep(f,981)+.16*ease(p),x=rad*1.36*Math.cos(a),y=rad*.57*Math.sin(a),sx=cx+x*Math.cos(twist)-y*Math.sin(twist),sy=cy+x*Math.sin(twist)+y*Math.cos(twist);
 const enterSat=ease(entry);asteroidIcon(mix(cx,sx,enterSat),mix(cy,sy,enterSat),33+2*entry+Math.min(15,4*z),-.32+.6*p);
 if(f>=965&&f<993){const op=ease(range(f,965,970))*(1-range(f,986,993));withAlpha(op,()=>{
   type('SHANXI UNIVERSITY   /   ASTEROID 192510',76,107,15,'#8cc4c6');txt('彭堃墀星',73,163,40,silver,650,serif);
   txt('国际永久编号 192510 号 · 轨道示意',77,201,17,'#9ebec2',500);
 })}
}
function asteroidOrbit(f){
 if(f<1011)orbitalPlate(f);
 if(f>=1003){const a=ease(range(f,1003,1011));withAlpha(a,()=>rect(0,0,W,H,spaceInk));
  if(f>=1006){const enter=ease(range(f,1006,1019)),size=mix(193,121,enter),dx=mix(34,0,enter);
   withAlpha(enter,()=>{g.save();g.translate(640+dx,360);txt('SXU',-9,size*.36,size,'#f4faf9',800,sans,'center');
    const ww=widthOf('SXU',size,800,sans);lines([[ww/2+4,-size*.36],[ww/2+23,size*.35]],'#2bc4c0',Math.max(5,size*.075));g.restore()});
  }
 }
}

/* SHOT 16 (1032–1103): Official 16-Character Motto over Campus Montage */
function motto(f){
 let n=f-1032,i=Math.min(5,Math.floor(n/12)),t=n/71;
 let key=['reading','gate','rubbing','garden','hall','school'][i];
 cover(key,0,0,W,H,1.42+.18*t,.50,.48);
 rect(0,0,W,H,i%2?'#09212486':'#0c181d8c');
 const pair=n<35?['中西会通','求真至善']:['登崇俊良','自强报国'];
 g.save();g.shadowColor='rgba(4,16,18,0.65)';g.shadowBlur=18;
 txt(pair[0],640,336,84,'#fffcf7',700,serif,'center');
 txt(pair[1],640,446,84,'#fffcf7',700,serif,'center');
 g.restore();
}

/* SHOT 17 (1103–1165): Serene Campus Panorama + Centered Official White Lockup */
function closing(f){
 const p=range(f,1103,1165);cover('avenue',0,0,W,H,1.03+p*.045,.50,.50);
 rect(0,0,W,H,grad(0,0,0,H,[[0,'#07191c7d'],[.5,'#072023c4'],[1,'#0615189e']]));
 withAlpha(.85+.15*range(p,0,.2),()=>wordmark(640,352,468+8*ease(p)));
}

const scenes=[opener,flash,identity,landmarks,brand,terminal,galaxy,editor,editor,mosaic,landmarkScene,history,board,quantumAscent,asteroidOrbit,motto,closing];
function drawFrame(frame){
 const f=Math.max(0,Math.min(1164,Math.floor(frame)));
 g.save();g.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);g.lineJoin='round';g.lineCap='round';
 let i=SHOTS.findIndex(k=>f<k[1]);scenes[i](f);g.restore();
}
window.drawFrame=drawFrame;
window.filmReady=(async()=>{
 await Promise.all(projectAssets.map(async k=>{images[k]=await loadImage('assets/'+k+'.jpg')}));
 [images.logo,images.seal]=await Promise.all(['logo','seal'].map(key=>loadImage('assets/'+key+'.png')));
 cacheTiles();drawFrame(0);
})();
const play=document.querySelector('#play'),scrub=document.querySelector('#scrub'),audio=document.querySelector('audio'),clock=document.querySelector('#clock');
let running=false,start=0,req=0;
function display(f){drawFrame(f);scrub.value=f;clock.value=(f/30).toFixed(2)+' / 38.83'}
function stop(){running=false;audio.pause();cancelAnimationFrame(req);play.textContent='播放'}
function tick(now){if(!running)return;let f=Math.min(1164,Math.floor(audio.currentTime*30));display(f);if(f>=1164||audio.ended){display(1164);stop()}else req=requestAnimationFrame(tick)}
play.onclick=async()=>{await window.filmReady;if(running){stop();return}let f=Number(scrub.value);if(f>=1164)f=0;
 audio.currentTime=f/30;await audio.play();running=true;play.textContent='暂停';start=performance.now()-f/30*1000;req=requestAnimationFrame(tick)};
scrub.oninput=async()=>{await window.filmReady;stop();display(Number(scrub.value))};
