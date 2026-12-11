// Offline export of the same canvas functions used by index.html.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const {spawn, execFileSync} = require('child_process');
const {once} = require('events');
const {createCanvas, Image} = require('@napi-rs/canvas');

function resolveFfmpeg(){
  try{
    execFileSync('ffmpeg',['-version'],{stdio:'ignore'});
    return 'ffmpeg';
  }catch{
    const bundled=require('ffmpeg-static');
    if(bundled && fs.existsSync(bundled))return bundled;
    throw new Error('FFmpeg not found on PATH and ffmpeg-static binary is missing.');
  }
}

const args=process.argv.slice(2);
const stills=args[0]==='--stills';
const clipMode=args[0]==='--clip';

function defaultOutput(){
  for(let dir=__dirname; ; dir=path.dirname(dir)){
    if(path.basename(dir).toLowerCase()==='sxu')return path.join(dir,'output');
    if(dir===path.dirname(dir))break;
  }
  return path.resolve(__dirname,'..','output');
}

let target;
let frameList;
if(stills){
  target=args[1]?path.resolve(args[1]):path.join(defaultOutput(),'关键帧');
  const samples=[0,12,23,39,54,78,84,88,92,96,100,103,106,111,114,118,122,126,130,132,137,139,141,142,144,151,159,177,190,198,205,213,220,231,247,265,270,273,280,294,300,306,311,318,320,321,326,330,336,349,365,382,392,400,410,419,435,446,455,468,483,498,505,518,548,557,574,595,609,622,632,645,658,676,685,699,714,729,744,759,774,789,804,813,816,833,848,864,876,891,906,921,936,944,951,966,981,996,1014,1026,1045,1082,1103,1152,1164];
  const custom=args[2];
  frameList=custom?custom.split(',').map(Number):samples;
}else if(clipMode){
  // Usage: node render.cjs --clip <startFrame> <endFrame> <out.mp4>
  const startF=Number(args[1]||0), endF=Number(args[2]||143);
  target=path.resolve(args[3]||path.join(defaultOutput(),`clip_${startF}_${endF}.mp4`));
  frameList=Array.from({length:endF-startF},(_,i)=>startF+i);
}else{
  target=args[0]?path.resolve(args[0]):path.join(defaultOutput(),'山西大学宣传片.mp4');
  frameList=Array.from({length:1165},(_,i)=>i);
}

const width=1920, height=1080, film=createCanvas(width,height);
const base=__dirname;
const surface={
  document:{querySelector:s=>s==='canvas'?film:{},createElement:()=>createCanvas(140,140)},
  window:{}, console, Image:class extends Image{
    set src(file){super.src=fs.readFileSync(path.join(base,file))}
    get src(){return super.src}
  }
};
vm.createContext(surface);
for(const file of ['content.js','film.js']) vm.runInContext(fs.readFileSync(path.join(base,file),'utf8'),surface,{filename:file});

async function main(){
  await surface.window.filmReady;
  if(stills)fs.mkdirSync(target,{recursive:true});
  else fs.mkdirSync(path.dirname(target),{recursive:true});

  let mux=null, exit=null;
  if(!stills){
    const ffmpegBin=resolveFfmpeg();
    const audioArgs=clipMode
      ? ['-ss',(frameList[0]/30).toFixed(4),'-t',(frameList.length/30).toFixed(4),'-i',path.join(base,'assets/music.m4a'),'-c:a','aac','-b:a','192k']
      : ['-i',path.join(base,'assets/music.m4a'),'-c:a','copy'];
    const ffArgs=['-y','-hide_banner','-loglevel','error','-f','image2pipe','-vcodec','mjpeg','-framerate','30','-i','pipe:0',...audioArgs,'-map','0:v','-map','1:a','-c:v','libx264','-threads','4','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',target];
    mux=spawn(ffmpegBin,ffArgs,{stdio:['pipe','inherit','inherit']});
    exit=once(mux,'close');
  }

  for(let idx=0; idx<frameList.length; idx++){
    const f=frameList[idx];
    surface.window.drawFrame(f);
    const buf=await film.encode('jpeg',95);
    if(stills)fs.writeFileSync(path.join(target,String(f).padStart(4,'0')+'.jpg'),buf);
    else if(!mux.stdin.write(buf))await once(mux.stdin,'drain');
    if(!stills && idx%150===0)console.log('frame',idx,'of',frameList.length);
  }
  if(mux){
    mux.stdin.end();
    const [code]=await exit;
    if(code!==0)throw new Error('FFmpeg exited '+code);
    console.log('Exported:', target);
  }else{
    console.log('Exported', frameList.length, 'stills to', target);
  }
}

main().catch(e=>{console.error(e);process.exitCode=1});
