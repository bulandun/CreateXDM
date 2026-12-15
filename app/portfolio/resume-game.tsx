"use client";
import {useEffect,useRef,useState} from "react";

const skills=[
["TECHNICAL PROTOTYPING","ProtoDrone / working 3D design prototype"],
["0-TO-1 INCUBATION","DesignXDM: concept to public MVP"],
["CREATIVE TECHNOLOGY","AI-assisted creative design tools"],
["GENAI / LLM PIPELINES","DesignXDM agentic visual intelligence"],
["MULTIMODAL MEDIA","Visual references and AI-assisted ideation"],
["WEBGL / THREE.JS","ProtoDrone interactive 3D exploration"],
["INTERACTIVE WEB","Conversational portfolio prototype"],
["CONCEPT VALIDATION","DesignXDM MVP: 200+ sign-ups"],
["UX BENCHMARKING","Iterative testing of portfolio journeys"],
["TECHNICAL FEASIBILITY","ProtoDrone: balancing form and function"],
["CROSS-FUNCTIONAL TEAMS","Lynk & Co: creative and technical teams"],
["TECHNICAL PROGRAM MGMT","Co:lab: 3 programmes / 20 universities"],
["END-TO-END EXECUTION","Independent prototyping and deployment"],
["PRODUCTION HANDOVER","Co:lab: 10 concepts into development"],
["TECHNICAL ADVISORY","AI and design workshops"],
["STAKEHOLDER ALIGNMENT","Oxford, industry and education partners"],
["CULTURAL INNOVATION","Visual intelligence for cultural artefacts"],
["USER ADOPTION","100,000+ mood board GPT conversations"],
["DESIGN INTENT","Provenance and creative rationale"],
["ANALYTICAL WRITING","MIT Press Design Issues publication"]
];
const W=960,H=480, lime="#c7fa42";
type ArcadeArtwork={art:HTMLCanvasElement[];scenery:HTMLImageElement|null;face:HTMLCanvasElement|null};
function arcadeImage(src:string,cors=false):Promise<HTMLImageElement>{return new Promise((resolve,reject)=>{const img=new window.Image();if(cors)img.crossOrigin="anonymous";const timer=window.setTimeout(()=>{img.onload=null;img.onerror=null;reject(Error("Artwork loading timed out"));},12000);img.onload=()=>{window.clearTimeout(timer);resolve(img);};img.onerror=()=>{window.clearTimeout(timer);reject(Error("Artwork could not load"));};img.src=src;});}
let artworkPromise:Promise<ArcadeArtwork>|null=null;
function loadArcadeArtwork(){if(!artworkPromise)artworkPromise=(async()=>{const [atlas,scenery,portrait]=await Promise.all([arcadeImage("https://res.cloudinary.com/gz176tbz/image/upload/v1796065761/tfnuclana1vpikhjrlrw.png",true),arcadeImage("https://res.cloudinary.com/gz176tbz/image/upload/v1796066023/ypuapxqeif9f7o0kwwra.webp").catch(()=>null),arcadeImage("/portfolio/IMG_4915.JPG").catch(()=>null)]);const art:HTMLCanvasElement[]=[];const sw=atlas.naturalWidth/2,sh=atlas.naturalHeight/2;for(let n=0;n<4;n++){const layer=document.createElement("canvas");layer.width=n===3?768:512;layer.height=n===3?384:512;const p=layer.getContext("2d");if(!p)throw Error("Sprite canvas unavailable");p.drawImage(atlas,(n%2)*sw,Math.floor(n/2)*sh,sw,sh,0,0,layer.width,layer.height);if(n!==3){const d=p.getImageData(0,0,layer.width,layer.height);let minX=layer.width,minY=layer.height,maxX=0,maxY=0;for(let y=0;y<layer.height;y++)for(let x=0;x<layer.width;x++){const i=(y*layer.width+x)*4;const red=d.data[i],green=d.data[i+1],blue=d.data[i+2];if(red>110&&blue>110&&red>green*1.55&&blue>green*1.55&&Math.abs(red-blue)<100)d.data[i+3]=0;else{minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}}p.putImageData(d,0,0);if(maxX>minX&&maxY>minY){const cropped=document.createElement("canvas");cropped.width=maxX-minX+1;cropped.height=maxY-minY+1;cropped.getContext("2d")?.drawImage(layer,minX,minY,cropped.width,cropped.height,0,0,cropped.width,cropped.height);art.push(cropped);}else art.push(layer);}else art.push(layer);}if(art.length!==4)throw Error("Incomplete sprite sheet");let face:HTMLCanvasElement|null=null;if(portrait){try{face=document.createElement("canvas");face.width=88;face.height=106;const p=face.getContext("2d");if(!p)throw Error("Portrait canvas unavailable");const w=portrait.naturalWidth,h=portrait.naturalHeight;p.drawImage(portrait,w*.24,h*.015,w*.59,h*.82,0,0,88,106);const data=p.getImageData(0,0,88,106);for(let i=0;i<data.data.length;i+=4)for(let k=0;k<3;k++)data.data[i+k]=Math.round(data.data[i+k]/20)*20;p.putImageData(data,0,0);}catch{face=null;}}return {art,scenery,face};})().catch(e=>{artworkPromise=null;throw e;});return artworkPromise;}
export default function ResumeGame({onClose}:{onClose:()=>void}){
 const canvas=useRef<HTMLCanvasElement>(null),keys=useRef(new Set<string>()),pointer=useRef<{x:number;y:number}|null>(null),beam=useRef(false),laser=useRef(false),waveButton=useRef(false);
 const [stage,setStage]=useState<"intro"|"play"|"win"|"lost">("intro"),[run,setRun]=useState(0);
 const close=useRef<HTMLButtonElement>(null);
 const [artwork,setArtwork]=useState<ArcadeArtwork|null>(null),[artError,setArtError]=useState(false),[artAttempt,setArtAttempt]=useState(0);
 useEffect(()=>{let active=true;setArtError(false);loadArcadeArtwork().then(a=>{if(active)setArtwork(a);},()=>{if(active)setArtError(true);});return()=>{active=false;};},[artAttempt]);
 const audio=useRef<AudioContext|null>(null),muted=useRef(false);const [soundOff,setSoundOff]=useState(false),[audioReady,setAudioReady]=useState(false);
 function unlockAudio(){if(muted.current)return;try{const AudioCtor=window.AudioContext||(window as Window & {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;if(!AudioCtor)return;if(!audio.current||audio.current.state==="closed"){const a=new AudioCtor();audio.current=a;a.onstatechange=()=>{if(audio.current===a)setAudioReady(a.state==="running");};}const a=audio.current;setAudioReady(a.state==="running");if(a.state!=="running")void a.resume().then(()=>{if(audio.current===a)setAudioReady(a.state==="running");}).catch(()=>{});}catch{setAudioReady(false);}}
 function tone(freq:number,duration=.12,type:OscillatorType="square",volume=.045,delay=0,endFreq=freq){const a=audio.current;if(!a||muted.current||a.state!=="running")return;try{const o=a.createOscillator(),v=a.createGain(),s=a.currentTime+delay;o.type=type;o.frequency.setValueAtTime(freq,s);o.frequency.exponentialRampToValueAtTime(Math.max(35,endFreq),s+duration);v.gain.setValueAtTime(.001,s);v.gain.exponentialRampToValueAtTime(Math.min(.18,volume*1.6),s+.009);v.gain.exponentialRampToValueAtTime(.001,s+duration);o.connect(v);v.connect(a.destination);o.onended=()=>{o.disconnect();v.disconnect();};o.start(s);o.stop(s+duration+.02);}catch{/* Audio must never interrupt gameplay. */}}
 useEffect(()=>()=>{const a=audio.current;audio.current=null;if(a){a.onstatechange=null;if(a.state!=="closed")void a.close().catch(()=>{});}},[]);
 function toggleSound(){if(!muted.current&&stage!=="intro"&&audio.current?.state!=="running"){unlockAudio();return;}muted.current=!muted.current;setSoundOff(muted.current);if(!muted.current)unlockAudio();}

 const [ending,setEnding]=useState(0);
 useEffect(()=>{const image=new window.Image();image.src="/portfolio/Mission%20Complete_%20Employment%20Contract.png";},[]);
 useEffect(()=>{if(stage!=="win"||ending>=3)return;if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){setEnding(3);return;}const timer=window.setTimeout(()=>setEnding(n=>Math.min(3,n+1)),[1550,2100,1850][ending]);return()=>window.clearTimeout(timer);},[stage,ending]);
 useEffect(()=>{if(stage!=="win")return;const notes=ending===0?[220,330]:ending===1?[330,440,550]:ending===2?[440,554,659]:[392,494,587,784,988];notes.forEach((n,i)=>tone(n,ending===3?.38:.16,"triangle",.065,i*.14));},[stage,ending]);
 useEffect(()=>{close.current?.focus();const f=(e:KeyboardEvent)=>{if(e.key==="Escape"){e.preventDefault();onClose();}};window.addEventListener("keydown",f);return()=>window.removeEventListener("keydown",f);},[onClose]);
 useEffect(()=>{
 if(stage!=="play"||!artwork)return;
 const c=canvas.current,ctx=c?.getContext("2d");if(!c||!ctx)return;
 const g=ctx;let frame=0,last=0,t=0,x=125,y=240,charge=0,hit=0,shield=3,notice="",noticeUntil=0,spawn=0,ended=false;
 const {art,scenery,face}=artwork;const artReady=true,faceReady=!!face;
 let capture:{start:number;sx:number;sy:number;bx:number;by:number;beat:number}|null=null;
 let bossStart=-1,reflectNext=0,rivalProgress=0,rivalCooldown=0,shotNext=0,bossShotNext=0,coreHits=0,musicNext=0,musicStep=0,beamNext=0;const rivals=Array.from({length:3},(_,i)=>({next:8+i*2,disabled:0,hp:3}));const cash:{x:number;y:number;vx:number;vy:number}[]=[];const shots:{x:number;y:number;vy:number;power:number;radius:number}[]=[],enemyShots:{x:number;y:number;vx:number;vy:number}[]=[];const drones=Array.from({length:4},()=>({hp:2,downUntil:0,next:0}));const reflected:{x:number;y:number;vx:number;vy:number}[]=[];
 function sprite(n:number,xx:number,yy:number,w:number,h:number){const a=art[n];if(!a)return;const scale=Math.min(w/a.width,h/a.height);g.save();g.imageSmoothingEnabled=false;g.drawImage(a,xx-a.width*scale/2,yy-a.height*scale/2,a.width*scale,a.height*scale);g.restore();}
 let launchStart=-1,launchBeat=-1,achievement=-1,achievementUntil=0,rapid=0,mega=0,barrier=0,barrierFlash=0;let nextPower=2,powerCount=0,magnet=0,turbo=0,bonus=0,waveCharge=0,waveHeld=false,spreadUnlocked=false,podUnlocked=false,podReady=0;const powers:{i:number;x:number;y:number}[]=[];const powerLabels=["PLASMA SPREAD","GUARDIAN POD","AI MAGNET","BRAND SHIELD","CREATIVE TURBO","RAPID FIRE","MEGA LASER","ENERGY BARRIER"];const powerColors=["#68f4df","#ffce71","#a6f7b3","#ffe6a4","#ff92dc","#ff745e","#a3a1ff","#77bbff"];
 const collected=new Set<number>(),items:{i:number;x:number;y:number}[]=[],particles:{x:number;y:number;vx:number;vy:number;life:number}[]=[];
 const stars=Array.from({length:120},(_,i)=>({x:(i*137.51)%W,y:(i*83.17)%H,s:1+i%3}));
 const down=(e:KeyboardEvent)=>{if(!muted.current&&audio.current?.state!=="running")unlockAudio();if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," ","w","a","s","d","z","Z","x","X","c","C"].includes(e.key)){e.preventDefault();keys.current.add(e.key);}};
 const up=(e:KeyboardEvent)=>keys.current.delete(e.key);
 const blur=()=>{keys.current.clear();pointer.current=null;beam.current=false;laser.current=false;waveButton.current=false;waveHeld=false;waveCharge=0;};
 const recoverAudio=()=>{if(!muted.current&&audio.current?.state!=="running")unlockAudio();};window.addEventListener("pointerdown",recoverAudio,true);window.addEventListener("keydown",down);window.addEventListener("keyup",up);window.addEventListener("blur",blur);document.addEventListener("visibilitychange",recoverAudio);
 function rect(x:number,y:number,w:number,h:number,color:string){g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),w,h);}
 function poly(p:number[][],color:string){g.fillStyle=color;g.beginPath();p.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.fill();}
 function label(s:string,x:number,y:number,size=14,color=lime){g.font="bold "+size+"px monospace";g.fillStyle=color;g.fillText(s,x,y);}
 function metal(x:number,y:number,w:number,h:number){rect(x,y,w,h,"#060b13");rect(x+2,y+2,w-4,h-4,"#35434b");rect(x+3,y+3,w-6,3,"#819296");rect(x+3,y+h-5,w-6,2,"#101820");for(let j=7;j<w-5;j+=9){rect(x+j,y+7,4,Math.max(2,h-14),"#17252e");rect(x+j,y+7,1,Math.max(2,h-14),"#607079");}}
 function orb(x:number,y:number,r:number,color:string,t:number){g.save();g.translate(x,y);g.rotate(t);g.strokeStyle=color;g.lineWidth=2;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke();for(let i=0;i<4;i++){g.rotate(Math.PI/2);rect(-3,-r-5,6,9,"#b5c0c2");rect(-2,-r-4,4,3,color);}g.restore();const a=g.createRadialGradient(x-3,y-3,1,x,y,r);a.addColorStop(0,"#ffffff");a.addColorStop(.25,color);a.addColorStop(1,"#111c26");g.fillStyle=a;g.beginPath();g.arc(x,y,r*.73,0,Math.PI*2);g.fill();}
 function burst(a:number,b:number){for(let i=0;i<25;i++){const ang=i*2.4;particles.push({x:a,y:b,vx:Math.cos(ang)*100,vy:Math.sin(ang)*100,life:.7});}}
 function finish(s:"win"|"lost"){if(ended)return;ended=true;if(s==="win")setEnding(0);else [330,262,196,98].forEach((n,i)=>tone(n,.25,"triangle",.09,i*.13));setStage(s);}
 function damage(){if(t<=hit||ended)return;if(t<barrier){barrier=0;barrierFlash=t+.32;hit=t+.65;burst(x,y);tone(660,.18,"triangle",.06,0,320);tone(980,.08,"sine",.04,.04,700);return;}shield--;hit=t+1.485;tone(155,.22,"sawtooth",.07,0,45);burst(x,y);if(shield<=0)finish("lost");}
 function enemyFire(a:number,b:number,speed=250,spread=0){const angle=Math.atan2(y-b,x-a)+spread;enemyShots.push({x:a,y:b,vx:Math.cos(angle)*speed*.9,vy:Math.sin(angle)*speed*.9});}
 function bolt(a:number,b:number,dx:number,dy:number,color:string){g.save();g.shadowColor=color;g.shadowBlur=13;g.strokeStyle=color;g.lineWidth=7;g.beginPath();g.moveTo(a,b);g.lineTo(a-dx,b-dy);g.stroke();g.shadowBlur=0;g.strokeStyle="#fff";g.lineWidth=2;g.stroke();g.restore();}
 function drawCapture(now:number){
 if(!capture)return;
 const c=capture,elapsed=(now-c.start)/1000;
 const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 if(elapsed>=3.8||reduced){finish("win");return;}
 const beat=elapsed<.8?0:elapsed<2.7?1:2;
 if(beat!==c.beat){c.beat=beat;if(beat===1){tone(120,.8,"triangle",.075,0,540);tone(260,.6,"sine",.06,0,780);}if(beat===2){[523,659,784,1047].forEach((n,i)=>tone(n,.24,"triangle",.08,i*.12));}}
 const smooth=(v:number)=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v);};
 const settle=smooth(elapsed/.55),pull=smooth((elapsed-.8)/1.9),secured=elapsed>=2.7;
 const sx=c.sx+(225-c.sx)*settle,sy=c.sy+(250-c.sy)*settle;
 const bx=c.bx+(730-c.bx)*settle,by=c.by+(245-c.by)*settle;
 const tx=bx+(sx+57-bx)*pull,ty=by-45+(sy-(by-45))*pull;
 g.save();g.globalAlpha=1;g.globalCompositeOperation="source-over";rect(0,0,W,H,"#07101c");
 const bg=scenery&&scenery.naturalWidth?scenery:art[3];if(bg){g.drawImage(bg,0,0,W,H);rect(0,0,W,H,"#03071188");}
 for(const star of stars){const xx=((star.x-elapsed*(20+star.s*28))%W+W)%W;rect(xx,star.y,star.s,star.s,"#b7d1bb88");}
 rect(0,0,W,55,"#07101be8");rect(0,H-82,W,82,"#07101bf0");
 label("HR COMMAND / FINAL ACQUISITION",20,23,14,"#68f4df");label("SKILLS 20/20  •  CAPTURE 100%",610,23,14,lime);
 for(let i=0;i<20;i++)rect(20+i*16,36,12,4,lime);
 const shipX=secured?sx+(W+70-sx)*smooth((elapsed-2.95)/.85):sx;
 const shipY=sy;
 if(!secured){
 const shrink=1-.86*pull;g.save();g.globalAlpha=1-pull*.82;sprite(2,bx,by,390*shrink,390*shrink);g.restore();
 const beamWidth=22+35*Math.sin(pull*Math.PI);
 const beamGradient=g.createLinearGradient(sx+42,sy,tx,ty);beamGradient.addColorStop(0,"#68f4df22");beamGradient.addColorStop(.5,"#c7fa4266");beamGradient.addColorStop(1,"#68f4dfaa");
 g.save();g.globalCompositeOperation="lighter";g.fillStyle=beamGradient;g.beginPath();g.moveTo(sx+42,sy-5);g.lineTo(tx,ty-beamWidth);g.lineTo(tx,ty+beamWidth);g.lineTo(sx+42,sy+5);g.closePath();g.fill();
 g.strokeStyle="#c7fa42";g.shadowColor="#68f4df";g.shadowBlur=16;g.lineWidth=2;
 for(let n=0;n<3;n++){g.beginPath();g.moveTo(sx+42,sy);for(let j=1;j<=32;j++){const q=j/32;g.lineTo(sx+42+(tx-sx-42)*q,sy+(ty-sy)*q+Math.sin(q*28-elapsed*15+n*2)*Math.sin(q*Math.PI)*19);}g.stroke();}
 for(let i=0;i<36;i++){const q=1-((elapsed*.9+i/36)%1);const px=sx+42+(tx-sx-42)*q,py=sy+(ty-sy)*q+Math.sin(i*5+elapsed*8)*beamWidth*q*.65;rect(px,py,3,3,i%2?lime:"#68f4df");}g.restore();
 const radius=44-26*pull;g.save();g.shadowColor="#68f4df";g.shadowBlur=16;g.strokeStyle="#68f4df";g.lineWidth=3;g.beginPath();g.arc(tx,ty,radius+7,0,Math.PI*2);g.stroke();g.shadowBlur=0;g.beginPath();g.arc(tx,ty,radius,0,Math.PI*2);g.clip();rect(tx-radius,ty-radius,radius*2,radius*2,"#102a3a");if(face){g.imageSmoothingEnabled=false;g.drawImage(face,tx-radius,ty-radius*1.15,radius*2,radius*2.3);}else sprite(2,tx,ty,radius*2,radius*2);rect(tx-radius,ty-radius,radius*2,radius*2,"#68f4df22");g.restore();
 for(let i=0;i<4;i++){const a=elapsed*2+i*Math.PI/2;rect(tx+Math.cos(a)*(radius+14)-3,ty+Math.sin(a)*(radius+14)-3,6,6,lime);}
 }else{
 const pulse=1-smooth((elapsed-2.7)/.5);g.save();g.globalAlpha=pulse;g.strokeStyle=lime;g.lineWidth=3;g.beginPath();g.arc(sx+57,sy,22+80*(1-pulse),0,Math.PI*2);g.stroke();g.restore();
 orb(shipX+42,shipY,12,lime,elapsed*4);
 }
 const flame=20+Math.sin(elapsed*35)*8+(secured?30:0);poly([[shipX-42,shipY-7],[shipX-42-flame,shipY],[shipX-42,shipY+7]],"#68f4df");sprite(0,shipX,shipY,145,90);
 const title=beat===0?"TARGET LOCKED":beat===1?"CAPTURING TALENT":"EMPLOYEE SECURED!";
 g.textAlign="center";label(title,W/2,H-43,30,secured?lime:"#68f4df");label(beat===0?"FINAL CANDIDATE IDENTIFIED":beat===1?"TRANSFER TO RECRUITER SHIP IN PROGRESS":"PERFECT HIRE ON BOARD  /  PREPARING CONTRACT",W/2,H-21,13,"#e8ffed");g.textAlign="left";
 rect(0,H-5,W,5,"#16312e");rect(0,H-5,W*Math.min(1,elapsed/2.7),5,lime);
 g.restore();frame=requestAnimationFrame(loop);
 }
 function loop(now:number){
 if(launchStart<0)launchStart=now;
 const launch=(now-launchStart)/1000;
 if(launch<3.6&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
 const q=Math.max(0,Math.min(1,(launch-1.35)/2.1)),sx=45+80*q*q,sy=240;
 rect(0,0,W,H,"#07101c");const bg=scenery||art[3];if(bg)g.drawImage(bg,0,0,W,H);rect(0,0,W,H,"#03071166");
 for(const star of stars){const px=((star.x-launch*launch*(8+star.s*10))%W+W)%W;rect(px,star.y,star.s+q*12,star.s,"#b7d1bb88");}
 metal(0,295,Math.max(1,180*(1-q)),24);
 const beat=launch<.65?0:launch<1.3?1:launch<2?2:3;
 if(beat!==launchBeat){launchBeat=beat;tone(beat===3?220:440+beat*110,beat===3?.75:.15,"triangle",.07,0,beat===3?680:440+beat*110);}
 poly([[sx-36,sy-8],[sx-40-75*q-Math.sin(launch*45)*8,sy],[sx-36,sy+8]],"#68f4df");sprite(0,sx,sy,126,76);
 rect(0,0,W,52,"#07101be8");label("HR COMMAND / INTERCEPTOR LAUNCH",20,32,19,lime);
 rect(205,110,550,108,"#07101be8");g.textAlign="center";label(beat===3?"GO!":"READY / "+(3-beat),W/2,155,36,beat===3?lime:"#68f4df");label(beat===3?"COLLECT EXPERIENCE • DEFEAT RIVALS":"ENGINES ONLINE / MISSION: FIND THE PERFECT HIRE",W/2,188,15,"#ffffff");g.textAlign="left";
 rect(0,H-7,W,7,"#203c40");rect(0,H-7,W*Math.min(1,launch/3.6),7,lime);
 last=now;frame=requestAnimationFrame(loop);return;
 }
 if(capture){drawCapture(now);return;}
 const dt=Math.min((now-(last||now))/1000,.04);last=now;t+=dt;const k=keys.current;if(t>=musicNext){musicNext=t+.22;const melody=[220,330,440,330,262,392,523,392,196,294,392,294,175,262,349,262];tone(melody[musicStep%16],.17,"triangle",.027);if(musicStep%4===0)tone(melody[musicStep%16]/2,.2,"square",.019);musicStep++;}
 x+=((k.has("ArrowRight")||k.has("d")?1:0)-(k.has("ArrowLeft")||k.has("a")?1:0))*(t<turbo?420:280)*dt;
 y+=((k.has("ArrowDown")||k.has("s")?1:0)-(k.has("ArrowUp")||k.has("w")?1:0))*(t<turbo?420:280)*dt;
 if(pointer.current){x+=(pointer.current.x-x)*Math.min(1,dt*9);y+=(pointer.current.y-y)*Math.min(1,dt*9);}
 if(t>=nextPower&&collected.size<skills.length){nextPower=t+4.5;powers.push({i:powerCount++%powerLabels.length,x:W+40,y:120+(powerCount*113)%250});}
 const boss=collected.size===skills.length;if(boss&&bossStart<0){bossStart=t;shield=Math.max(shield,3);enemyShots.length=0;}x=Math.max(32,Math.min(boss?490:760,x));y=Math.max(65,Math.min(414,y));
 const spread=spreadUnlocked||collected.size>=5,pod=podUnlocked||collected.size>=10;
 const charging=waveButton.current||k.has("c")||k.has("C");
 if(charging){if(!waveHeld)tone(150,.5,"triangle",.04,0,510);waveCharge=Math.min(1,waveCharge+dt/1.35);waveHeld=true;}
 else if(waveHeld){if(waveCharge>=.15){const p=waveCharge;shots.push({x:x+48,y,vy:0,power:p>=.95?4:p>=.5?2:1,radius:12+30*p});tone(210,.4,"sawtooth",.045,0,65);tone(620,.24,"triangle",.045,0,170);}waveHeld=false;waveCharge=0;}
 if((laser.current||k.has("z")||k.has("Z")||(!boss&&k.has(" ")))&&t>=shotNext){shotNext=t+(t<rapid?.065:spread?.13:.15);shots.push({x:x+48,y,vy:0,power:t<mega?3:1,radius:t<mega?9:3});if(spread)for(const sign of [-1,1])shots.push({x:x+35,y:y+sign*12,vy:sign*180,power:1,radius:3});tone(880,.075,"square",.025,0,330);}
 for(let j=shots.length-1;j>=0;j--){const p=shots[j];p.x+=(p.radius>10?480:650)*dt;p.y+=p.vy*dt;if(p.x>W+60||p.y< -60||p.y>H+60)shots.splice(j,1);}
 function guard(px:number,py:number){if(!pod||t<podReady||Math.hypot(px-(x+48),py-y)>43)return false;podReady=t+1.8;burst(px,py);tone(740,.12,"triangle",.06,0,350);return true;}
 if(!boss&&t>=spawn){spawn=t+1.65;const i=skills.findIndex((_,i)=>!collected.has(i)&&!items.some(a=>a.i===i));if(i>=0)items.push({i,x:W+120,y:95+((i*109+Math.floor(t)*31)%290)});}
 const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,"#040610");sky.addColorStop(.55,"#172941");sky.addColorStop(1,"#07131b");g.fillStyle=sky;g.fillRect(0,0,W,H);const glow=g.createRadialGradient(710,210,20,710,210,200);glow.addColorStop(0,"#40576b");glow.addColorStop(.65,"#233c53");glow.addColorStop(.85,"#395f70");glow.addColorStop(1,"#15283900");g.fillStyle=glow;g.fillRect(500,0,420,420);
 for(let i=0;i<12;i++){const a=((i*121-t*33)%1450+1450)%1450-120;poly([[a,0],[a+95,0],[a+112,45],[a+75,73],[a+32,49]],"#243c45");for(let j=0;j<5;j++){rect(a+15+j*13,8,7,27,"#415b66");rect(a+15+j*13,38,7,3,j%2?"#668a8b":"#a3d342");}}
 for(const s of stars){const a=((s.x-t*(12+s.s*24))%W+W)%W;rect(a,s.y,s.s,s.s,s.s===3?"#b7d1bb":"#34465a");}
 for(let i=0;i<9;i++){const a=((i*151-t*20)%1200+1200)%1200-120;poly([[a,480],[a+35,330],[a+70,350],[a+100,265],[a+135,480]],"#101e2b");rect(a+48,370,12,55,"#203a40");}
 for(let i=0;i<13;i++){const a=((i*97-t*55)%1100+1100)%1100-80;rect(a,452,64,28,"#263b40");rect(a+8,455,40,3,"#536953");rect(a,0,64,20,"#24353d");}
 if(artReady){const offset=(t*19)%W;g.save();g.imageSmoothingEnabled=false;g.drawImage(art[3],-offset,38,W,H-38);g.drawImage(art[3],W-offset,38,W,H-38);g.globalAlpha=.18;g.fillStyle="#020610";g.fillRect(0,38,W,H-38);g.restore();}
 if(scenery&&scenery.complete&&scenery.naturalWidth){const off=(t*23)%W;g.drawImage(scenery,-off,38,W,H-38);g.drawImage(scenery,W-off,38,W,H-38);rect(0,38,W,H-38,"#03071144");}
 if(!artReady&&!(scenery&&scenery.complete&&scenery.naturalWidth))for(let i=0;i<8;i++){const a=((i*168-t*76)%1344+1344)%1344-168;const top=62+(i%3)*9;for(let j=0;j<2;j++){const yy=j===0?38:H-58;metal(a,yy,154,20);for(let k=0;k<3;k++){const xx=a+18+k*48;poly([[xx,yy+20],[xx+15,yy+20],[xx+37,yy+42],[xx+28,yy+42]],"#38434a");rect(xx+6,yy+4,18,3,"#9caa9b");}}metal(a+44,H-92,54,32);orb(a+71,H-76,10,"#b4ed59",t*.5+i);g.strokeStyle="#6f4b43";g.lineWidth=5;g.beginPath();g.moveTo(a+8,top);g.bezierCurveTo(a+35,top+22,a+110,top-11,a+154,top+16);g.stroke();}
 for(let j=items.length-1;j>=0;j--){const a=items[j];a.x-=162*dt;if(t<magnet&&Math.abs(a.x-x)<280){a.y+=(y-a.y)*Math.min(1,dt*5);}const dx=a.x-x,dy=a.y-y;
 if(Math.abs(dx)<106&&Math.abs(dy)<33){collected.add(a.i);tone(523,.1,"triangle",.07);tone(784,.15,"triangle",.07,.09);achievement=a.i;achievementUntil=t+1.4;notice="";noticeUntil=0;burst(a.x,a.y);items.splice(j,1);continue;}
 if(a.x< -240){items.splice(j,1);continue;}
 const width=skills[a.i][0].length*8+38;rect(a.x-14,a.y-16,width,32,"#122d2d");rect(a.x-14,a.y-16,width,2,lime);rect(a.x-14,a.y+14,width,2,"#668b34");orb(a.x,a.y,11,lime,t*2+a.i);label(skills[a.i][0],a.x+16,a.y+5,13,"#e8ffbc");}
 for(let j=powers.length-1;j>=0;j--){const p=powers[j];p.x-=145*dt;if(p.x< -150){powers.splice(j,1);continue;}if(!boss&&Math.hypot(p.x-x,p.y-y)<48){if(p.i===0)spreadUnlocked=true;if(p.i===1){podUnlocked=true;podReady=0;}if(p.i===2)magnet=t+12;if(p.i===3)shield=Math.min(5,shield+1);if(p.i===4)turbo=t+12;if(p.i===5)rapid=t+15;if(p.i===6)mega=t+15;if(p.i===7)barrier=t+20;bonus+=250;tone(440,.12,"triangle",.07);tone(660,.12,"triangle",.07,.1);tone(880,.15,"triangle",.07,.2);notice=powerLabels[p.i]+" ACTIVATED";noticeUntil=t+2.5;burst(p.x,p.y);powers.splice(j,1);continue;}if(!boss){const color=powerColors[p.i];g.shadowColor=color;g.shadowBlur=18;poly([[p.x-17,p.y],[p.x-9,p.y-17],[p.x+9,p.y-17],[p.x+17,p.y],[p.x+9,p.y+17],[p.x-9,p.y+17]],color);g.shadowBlur=0;rect(p.x-8,p.y-8,16,16,"#102333");orb(p.x,p.y,19,color,t*3);label(["S","G","M","+","»","R","L","B"][p.i],p.x-5,p.y+5,14,"#07131b");label(powerLabels[p.i],p.x+24,p.y+5,12,color);}}
 if(!boss){if(t>12&&Math.floor(t)%14<5){const rx=850-((t%14)*90),ry=100+Math.sin(t*2)*34;if(artReady)sprite(1,rx,ry,80,54);else orb(rx,ry,18,"#ffcc65",t);label("RIVAL RECRUITER",rx-55,ry-35,11,"#ffcc65");if(t>rivalCooldown){const target=items.find(a=>Math.hypot(a.x-rx,a.y-ry)<65);if(target){items.splice(items.indexOf(target),1);notice="RIVAL RECRUITER INTERCEPTED A SKILL — RETRY!";noticeUntil=t+2;rivalCooldown=t+3;}}}for(let i=0;i<4;i++){const d=drones[i];if(t<d.downUntil)continue;const a=((950+i*280-t*135)%1200+1200)%1200-80,b=80+(i*103+Math.sin(t+i)*35)%310;for(let j=shots.length-1;j>=0;j--){const p=shots[j];if(Math.abs(p.x-a)<35+p.radius&&Math.abs(p.y-b)<27+p.radius){shots.splice(j,1);d.hp-=p.power;burst(a,b);if(d.hp<=0){d.downUntil=t+7;d.hp=2;bonus+=150;break;}}}if(t<d.downUntil)continue;if(a>x+100&&a<W-15&&t>=d.next){d.next=t+3.2+i*.25;enemyFire(a-20,b,220);}if(artReady){sprite(1,a,b,72,66);}else{g.save();g.translate(a,b);g.rotate(t*.9+i);for(let n=0;n<6;n++){g.rotate(Math.PI/3);poly([[-6,-10],[-3,-25],[5,-19],[8,-8]],"#88939b");rect(-2,-20,3,7,"#e2b2a2");}g.restore();orb(a,b,13,"#ef6584",t+i);}if(Math.hypot(x-a,y-b)<27)damage();}}
 if(boss){
 const bx=755+Math.sin(t*.85)*55,by=240+Math.sin(t*1.7)*95;const exposed=coreHits>=6;const cycle=charge>.55?4.8:6;const phase=(t-bossStart)%cycle,reflecting=phase>=cycle*.55,warning=phase>=cycle*.43&&phase<cycle*.55;
 const coreY=by+45;
 if(t>=bossShotNext&&t-bossStart>2){bossShotNext=t+(charge>.55?1.25:2)/.95;enemyFire(bx-110,by,261.25);if(charge>.55){enemyFire(bx-100,by+45,251.75,.22);enemyFire(bx-100,by-45,251.75,-.22);}}
 for(let j=shots.length-1;j>=0;j--){const p=shots[j];if(Math.abs(p.x-(bx-85))<55+p.radius&&Math.abs(p.y-coreY)<35+p.radius){shots.splice(j,1);if(!reflecting&&!exposed){coreHits=Math.min(6,coreHits+p.power);tone(240,.12,"square",.04);burst(bx-85,coreY);bonus+=50;}}}

 rivalProgress=Math.min(1,rivalProgress+dt*.00855);if(rivalProgress>=1){finish("lost");}
 if(t-bossStart<1.6){rect(0,180,W,95,"#090d20dd");label("WARNING: RIVAL RECRUITERS INBOUND",225,224,25,"#ffcc65");label("CAPTURE THE TALENT BEFORE THEY DO",260,253,18);}
 if(reflecting||warning){g.save();g.shadowBlur=20;g.shadowColor=reflecting?"#ff456a":"#ffc85d";g.strokeStyle=reflecting?"#ff456a":"#ffc85d";g.lineWidth=reflecting?6:2;g.beginPath();g.ellipse(bx-15,by,145,172,0,0,Math.PI*2);g.stroke();g.restore();}
 const rivalX=915-45*rivalProgress,rivalY=95+Math.sin(t*2)*15;if(artReady)sprite(1,rivalX,rivalY,76,58);else orb(rivalX,rivalY,18,"#ffcc65",t);label("RIVAL OFFER",804,72,12,"#ffcc65");
 for(let i=0;i<7;i++){const a=i*Math.PI/3.5+t*.25;g.strokeStyle="#375a4e";g.lineWidth=17;g.beginPath();g.moveTo(bx,by);g.lineTo(bx+Math.cos(a)*125,by+Math.sin(a)*118);g.lineTo(bx+Math.cos(a+.3)*170,by+Math.sin(a+.3)*150);g.stroke();g.strokeStyle="#86a77a";g.lineWidth=4;g.stroke();}
 poly([[bx-82,by-58],[bx-52,by-108],[bx+48,by-108],[bx+91,by-44],[bx+78,by+67],[bx+28,by+105],[bx-40,by+105],[bx-87,by+50]],"#364d48");
 for(let i=0;i<8;i++){rect(bx-65+i*17,by-95,12,25,i%2?"#6e8974":"#a3b8a1");}
 poly([[bx-58,by-48],[bx-35,by-69],[bx+40,by-69],[bx+62,by-39],[bx+45,by+44],[bx+22,by+65],[bx-28,by+65],[bx-48,by+34]],"#c2b29c");
 rect(bx-48,by-22,96,23,"#273b42");rect(bx-36,by-16,24,7,lime);rect(bx+12,by-16,24,7,lime);rect(bx-5,by+3,11,20,"#867665");rect(bx-24,by+35,48,8,"#554b46");
 if(faceReady&&face){g.save();g.beginPath();g.ellipse(bx,by-8,85,104,0,0,Math.PI*2);g.clip();g.imageSmoothingEnabled=false;g.drawImage(face,bx-90,by-120,180,218);g.fillStyle="#9cda6b22";g.fillRect(bx-90,by-120,180,218);g.restore();g.strokeStyle="#a7cf83";g.lineWidth=4;g.beginPath();g.ellipse(bx,by-8,91,111,0,0,Math.PI*2);g.stroke();for(let s=-1;s<=1;s+=2)for(let j=0;j<5;j++){const xx=bx+s*(86+j*8),yy=by-65+j*28;rect(xx-8,yy,16,19,"#182b30");rect(xx-6,yy+2,12,4,"#a4bca7");rect(xx-3,yy+9,6,5,lime);}}
 for(let arm=0;arm<6;arm++){const angle=arm*Math.PI/3+t*.12;let px=bx+Math.cos(angle)*94,py=by+Math.sin(angle)*102;for(let n=0;n<8;n++){const a=angle+Math.sin(t*2+arm+n*.55)*.35;const nx=px+Math.cos(a)*15,ny=py+Math.sin(a)*15;g.strokeStyle="#080c12";g.lineWidth=23;g.beginPath();g.moveTo(px,py);g.lineTo(nx,ny);g.stroke();g.strokeStyle=n%2?"#52636a":"#84938c";g.lineWidth=15;g.stroke();g.strokeStyle="#b9c6bb";g.lineWidth=3;g.stroke();if(n%2===0)orb(nx,ny,6,"#a7ef5c",t+n);px=nx;py=ny;}g.save();g.translate(px,py);g.rotate(angle);poly([[0,-12],[24,-19],[34,-10],[12,-4],[12,4],[34,10],[24,19],[0,12]],"#9baea9");g.restore();}
 for(let s=-1;s<=1;s+=2){metal(bx+s*116-14,by-43,28,85);orb(bx+s*116,by,13,"#c7fa42",t);}
 if(artReady){sprite(2,bx,by,390,390);if(faceReady&&face){g.save();g.beginPath();g.ellipse(bx,by-45,53,72,0,0,Math.PI*2);g.clip();g.imageSmoothingEnabled=false;g.drawImage(face,bx-56,by-123,112,146);g.restore();}}
 if(!exposed){orb(bx-85,coreY,24,"#68f4df",t*2);label("SHIELD RELAY "+coreHits+"/6",570,390,13,"#68f4df");}
 const held=k.has(" ")||k.has("x")||k.has("X")||beam.current;
 const firing=held&&Math.abs(y-by)<131.25;
 if(held&&t>=beamNext){beamNext=t+.24;tone(reflecting?155:330,.22,"triangle",.035,0,reflecting?95:460);}
 if(held&&!firing){g.strokeStyle="#c7fa4266";g.lineWidth=3;g.beginPath();g.moveTo(x+40,y);g.lineTo(bx-100,y);g.stroke();}
 if(firing&&!exposed&&!reflecting&&!warning&&t>=reflectNext){reflectNext=t+.5225;coreHits++;burst(bx-85,coreY);}
 if(firing&&reflecting&&t>=reflectNext){reflectNext=t+.72;const dx=x-(bx-145),dy=y-by,len=Math.hypot(dx,dy)||1;reflected.push({x:bx-145,y:by,vx:dx/len*307.8,vy:dy/len*307.8});charge=Math.max(0,charge-.05);}
 const active=firing&&exposed&&!reflecting&&!warning;
 if(firing&&reflecting){g.strokeStyle="#ff6078";g.lineWidth=4;g.beginPath();g.moveTo(x+40,y);g.lineTo(bx-145,by);g.stroke();}
 for(let j=reflected.length-1;j>=0;j--){const p=reflected[j];p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.x< -40||p.y<0||p.y>H){reflected.splice(j,1);continue;}g.save();g.shadowColor="#ff476e";g.shadowBlur=16;g.strokeStyle="#ff6588";g.lineWidth=7;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-p.vx*.065,p.y-p.vy*.065);g.stroke();g.restore();if(guard(p.x,p.y)){reflected.splice(j,1);continue;}if(t>hit&&Math.hypot(p.x-x,p.y-y)<35){shield--;hit=t+1.2;burst(x,y);reflected.splice(j,1);if(shield<=0)finish("lost");}}
 if(active){charge=Math.min(1,charge+dt*(.2772/.95));g.save();g.globalCompositeOperation="lighter";g.shadowColor=lime;g.shadowBlur=22;g.strokeStyle="#a5ed60";g.lineWidth=3+charge*5;for(let n=0;n<4;n++){g.beginPath();g.moveTo(x+36,y);for(let j=1;j<=24;j++){const q=j/24;g.lineTo(x+36+(bx-100-x-36)*q,y+(by-y)*q+Math.sin(q*25-t*13+n*1.6)*Math.sin(q*Math.PI)*25);}g.stroke();}g.restore();poly([[x+36,y-8],[bx-65,by-70],[bx-65,by+70],[x+36,y+8]],"rgba(199,250,66,.20)");for(let i=0;i<8;i++){const a=x+40+((t*230+i*72)%(bx-x-95));rect(a,y+(by-y)*(a-x)/(bx-x)-2,12,4,lime);}}else charge=Math.max(0,charge-dt*.004);
 label("CREATIVE COLOSSUS",640,57,17);label(!exposed?"LASER OR CAPTURE THE BLUE RELAY":reflecting?"REFLECTING — RELEASE BEAM & DODGE":warning?"SHIELD CHARGING — GET READY":"SHIELD OPEN — HOLD CAPTURE",500,420,14,reflecting?"#ff6588":warning?"#ffcc65":lime);rect(530,432,350,8,"#37434b");rect(530,432,350*charge,8,lime);label("RIVAL OFFER PROGRESS",530,454,11,"#ffcc65");rect(680,446,200,7,"#49352d");rect(680,446,200*rivalProgress,7,"#ffb75a");if(charge>=1&&!ended){capture={start:now,sx:x,sy:y,bx,by,beat:0};blur();tone(330,.22,"triangle",.075);tone(495,.3,"triangle",.075,.16);frame=requestAnimationFrame(loop);return;}
 }
 for(let i=0;i<rivals.length;i++){const rr=rivals[i];if(t<7+i*3||t<rr.disabled)continue;const rx=boss?900-i*72:((W+180+i*330-t*98)%1300+1300)%1300-80,ry=boss?82+i*145:85+i*110+Math.sin(t*1.5+i)*25;if(rx<0||rx>W)continue;for(let j=shots.length-1;j>=0;j--){const p=shots[j];if(Math.abs(p.x-rx)<38+p.radius&&Math.abs(p.y-ry)<28+p.radius){shots.splice(j,1);rr.hp-=p.power;burst(rx,ry);if(rr.hp<=0){rr.disabled=t+9;rr.hp=3;bonus+=300;rivalProgress=Math.max(0,rivalProgress-.12);break;}}}if(t<rr.disabled)continue;if(artReady)sprite(1,rx,ry,86,59);else orb(rx,ry,22,"#ffce71",t);g.strokeStyle="#ffce71";g.lineWidth=2;g.strokeRect(rx-34,ry-22,68,44);label(["RIVAL A","RIVAL B","RIVAL C"][i],rx-30,ry-29,12,"#ffce71");if(t>=rr.next&&rx>x+70){rr.next=t+3.4+i*.35;const a=Math.atan2(y-ry,x-rx);cash.push({x:rx-30,y:ry,vx:Math.cos(a)*175.5,vy:Math.sin(a)*175.5});tone(490,.1,"triangle",.025,0,300);}}
 for(let j=cash.length-1;j>=0;j--){const p=cash[j];p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.x< -30||p.x>W+30||p.y<0||p.y>H){cash.splice(j,1);continue;}g.save();g.translate(p.x,p.y);g.rotate(t*4+j);rect(-15,-8,30,16,"#69c46d");rect(-12,-5,24,10,"#164e32");label("$", -4,4,12,"#dcffd2");g.restore();if(guard(p.x,p.y)){cash.splice(j,1);continue;}if(Math.hypot(p.x-x,p.y-y)<31){cash.splice(j,1);damage();rivalProgress=Math.min(.99,rivalProgress+.025);}}
 for(let j=enemyShots.length-1;j>=0;j--){const p=enemyShots[j];p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.x< -35||p.x>W+35||p.y<0||p.y>H){enemyShots.splice(j,1);continue;}bolt(p.x,p.y,p.vx*.075,p.vy*.075,"#ff416a");if(guard(p.x,p.y)){enemyShots.splice(j,1);continue;}if(Math.hypot(p.x-x,p.y-y)<27){enemyShots.splice(j,1);damage();}}
 for(const p of shots){if(p.radius<=10){bolt(p.x,p.y,28,p.vy*.04,"#65edff");continue;}g.save();g.globalCompositeOperation="lighter";g.shadowColor="#53eaff";g.shadowBlur=22;const wave=g.createRadialGradient(p.x,p.y,2,p.x,p.y,p.radius*1.5);wave.addColorStop(0,"#fff");wave.addColorStop(.35,"#8cfaff");wave.addColorStop(.7,"#417bff99");wave.addColorStop(1,"#417bff00");g.fillStyle=wave;g.beginPath();g.ellipse(p.x,p.y,p.radius*1.5,p.radius,0,0,Math.PI*2);g.fill();for(let i=0;i<3;i++){g.strokeStyle=i===0?"#eaffff":"#65edff";g.lineWidth=2;g.beginPath();g.ellipse(p.x-8-i*11,p.y,p.radius*.65,p.radius*(1-i*.16),0,-Math.PI/2,Math.PI/2);g.stroke();}g.restore();}
 // Layered original interceptor sprite
 const flick=8+Math.sin(t*38)*7;poly([[x-24,y-8],[x-48-flick,y],[x-24,y+8]],"#6eac63");poly([[x-23,y-4],[x-40-flick,y],[x-23,y+4]],"#edffb2");
 if(!artReady&&(t>hit||Math.floor(t*12)%2===0)){poly([[x-27,y-12],[x-10,y-12],[x+1,y-24],[x+18,y-24],[x+28,y-9],[x+47,y],[x+28,y+9],[x+18,y+24],[x+1,y+24],[x-10,y+12],[x-27,y+12]],"#748a8d");poly([[x-21,y-9],[x+6,y-14],[x+31,y],[x+6,y+14],[x-21,y+9]],"#e1e9de");poly([[x+2,y-8],[x+19,y-7],[x+27,y],[x+6,y+5]],lime);rect(x-19,y-5,12,10,"#394b55");rect(x+3,y-21,14,4,"#b9c7bc");rect(x+3,y+17,14,4,"#b9c7bc");}
 if(!artReady&&(t>hit||Math.floor(t*12)%2===0)){for(let s=-1;s<=1;s+=2){poly([[x-29,y+s*8],[x-19,y+s*27],[x+8,y+s*23],[x+23,y+s*10]],"#526d76");poly([[x-22,y+s*12],[x-15,y+s*23],[x+4,y+s*19],[x+11,y+s*11]],"#b9cfd0");rect(x-18,y+s*18-2,10,4,lime);}}if(!artReady&&(t>hit||Math.floor(t*12)%2===0)){for(let s=-1;s<=1;s+=2){metal(x-22,y+s*18-4,26,8);rect(x+8,y+s*15-2,10,4,"#e6f0e9");}orb(x+29,y,5,lime,t);for(let j=0;j<9;j++){const f=(t*170+j*7)%64;rect(x-29-f,y+(j%3-1)*4,Math.max(2,7-f/12),2,j%2?"#edffbf":"#70b563");}}if(artReady&&(t>hit||Math.floor(t*12)%2===0)){sprite(0,x+4,y,126,76);}if(t<magnet||t<turbo){g.strokeStyle=t<magnet?"#68f4df":"#ff92dc";g.lineWidth=2;g.beginPath();g.ellipse(x,y,57,35,0,t*2,t*2+4.8);g.stroke();}
 if(pod){g.save();g.globalAlpha=t<podReady ? .38 : 1;orb(x+48,y,14,"#ffce71",t*2);g.strokeStyle="#ffce71";g.lineWidth=2;g.beginPath();g.arc(x+48,y,30,-1.35,1.35);g.stroke();g.restore();}
 if(waveCharge>0){orb(x+43,y,5+waveCharge*18,"#68f4df",t*7);if(waveCharge>=1){g.strokeStyle="#eaffff";g.lineWidth=2;g.beginPath();g.arc(x+43,y,27+Math.sin(t*10)*3,0,Math.PI*2);g.stroke();}}
 for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;rect(p.x,p.y,3,3,lime);if(p.life<=0)particles.splice(i,1);}
 rect(0,0,W,38,"#0b151b");label("EXPERIENCE "+collected.size+"/"+skills.length,20,24,16);label("HULL "+shield,335,24,16);label("WAVE",445,18,11,"#68f4df");rect(495,9,96,10,"#283d49");rect(495,9,96*waveCharge,10,"#68f4df");label(waveCharge>=1?"READY":charging?"CHARGING":"HOLD C",445,33,10,"#68f4df");label(spread?"SPREAD ON":"SPREAD 5",610,14,10,"#68f4df");label(pod?(t<podReady?"POD RECHARGING":"POD READY"):"POD 10",610,29,10,"#ffce71");label("SCORE "+String(collected.size*100+bonus).padStart(4,"0"),760,24,16);
 if(!boss&&achievement>=0&&t<achievementUntil){
 const age=1.4-(achievementUntil-t),alpha=Math.max(0,Math.min(1,age*14,(achievementUntil-t)*7));
 const yy=H-54;g.save();g.globalAlpha=alpha;
 rect(12,yy,420,47,"#061018f2");rect(12,yy,4,47,lime);rect(16,yy,416,2,lime);rect(16,yy+45,416,2,"#48603c");
 orb(35,yy+24,11,lime,t*3);
 label("+100 XP",54,yy+13,10,"#68f4df");
 label(skills[achievement][0],54,yy+28,15,lime);
 label(skills[achievement][1],54,yy+41,12,"#ffffff");g.restore();
 }
 if(t<noticeUntil&&notice){g.save();g.textAlign="center";rect(105,414,750,36,"#07101be8");label(notice,W/2,438,16,"#ffffff");g.textAlign="left";g.restore();}
 if(t<barrier||t<barrierFlash){
 const flash=t<barrierFlash?(barrierFlash-t)/.32:0;
 const rx=69+Math.sin(t*7)*1.8+(flash>0?(1-flash)*24:0),ry=44+(rx-69)*.65;
 g.save();g.globalAlpha=flash>0?flash:1;g.globalCompositeOperation="lighter";
 const shell=g.createRadialGradient(x,y,8,x,y,rx);shell.addColorStop(0,"#55aaff00");shell.addColorStop(.55,"#3399ff08");shell.addColorStop(1,"#55bbff44");g.fillStyle=shell;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();
 g.shadowColor="#349eff";g.shadowBlur=12;g.strokeStyle="#298fff";g.lineWidth=4;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.stroke();
 g.shadowBlur=5;g.strokeStyle="#b9f1ff";g.lineWidth=1.3;g.beginPath();g.ellipse(x,y,rx-3,ry-3,0,0,Math.PI*2);g.stroke();
 for(let j=0;j<6;j++){const angle=t*1.7+j*Math.PI/3;g.strokeStyle=j%2?"#55caff":"#e0faff";g.lineWidth=2.8;g.beginPath();g.ellipse(x,y,rx+5,ry+5,0,angle,angle+.24);g.stroke();const px=x+Math.cos(angle)*(rx-2),py=y+Math.sin(angle)*(ry-2);rect(px-2,py-2,4,4,"#dbfaff");}
 g.shadowBlur=0;g.save();g.beginPath();g.ellipse(x,y,rx-5,ry-5,0,0,Math.PI*2);g.clip();
 g.globalAlpha*=.24;g.strokeStyle="#63cfff";g.lineWidth=1;for(let j=-3;j<=3;j++){const yy=y+j*13+Math.sin(t*3)*5;g.beginPath();g.moveTo(x-rx,yy);g.lineTo(x+rx,yy);g.stroke();}g.restore();
 if(flash>0){g.strokeStyle="#e3faff";g.lineWidth=3;g.beginPath();g.ellipse(x,y,rx+8,ry+8,0,0,Math.PI*2);g.stroke();}
 g.restore();
 }
 const boosts=[["RAPID",rapid,"#ff745e"],["MEGA",mega,"#a3a1ff"],["BARRIER",barrier,"#77bbff"]] as const;boosts.forEach(([name,until,color],i)=>{if(t<until){rect(330+i*105,42,100,18,"#07101b");label(name+" "+Math.ceil(until-t)+"s",334+i*105,55,11,color);}});
 for(let i=40;i<H;i+=4)rect(0,i,W,1,"#00000020");for(let i=0;i<skills.length;i++)rect(20+i*15,33,11,3,collected.has(i)?lime:"#314748");if(t<magnet)label("MAGNET "+Math.ceil(magnet-t)+"s",20,57,12,"#68f4df");if(t<turbo)label("TURBO "+Math.ceil(turbo-t)+"s",175,57,12,"#ff92dc");
 if(!ended)frame=requestAnimationFrame(loop);
 }
 frame=requestAnimationFrame(loop);
 return()=>{cancelAnimationFrame(frame);window.removeEventListener("pointerdown",recoverAudio,true);document.removeEventListener("visibilitychange",recoverAudio);window.removeEventListener("keydown",down);window.removeEventListener("keyup",up);window.removeEventListener("blur",blur);blur();};
 },[stage,run,artwork]);
 function start(){if(!artwork)return;unlockAudio();setRun(n=>n+1);setStage("play");}
 return <div role="dialog" aria-modal="true" aria-label="Hire or Miss Out arcade game" className="fixed inset-0 z-[1000] flex flex-col items-center justify-center overflow-auto bg-[#080d19] p-3 text-white sm:p-6" style={{fontFamily:"monospace"}} onKeyDown={e=>{if(e.key==="Tab"){const nodes=Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>("button:not([disabled])"));const first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}}}>
 <div className="flex w-full max-w-[960px] items-center justify-between pb-3 text-xs tracking-widest text-[#c7fa42]"><span>UNBLANK THE CANVAS / ARCADE 01</span><button ref={close} onClick={onClose} className="border border-[#c7fa42] px-3 py-2">← BACK TO PORTFOLIO</button><button type="button" onClick={toggleSound} aria-pressed={soundOff} className="border border-[#c7fa42] px-3 py-2">{soundOff?"SOUND OFF":stage!=="intro"&&!audioReady?"ENABLE SOUND":"SOUND ON"}</button></div>
 {stage==="play"?<><canvas ref={canvas} width={W} height={H} aria-label="Spaceship skill capture game" className="w-full max-w-[960px] border border-[#4a6454]" style={{imageRendering:"pixelated",touchAction:"none",maxHeight:"65dvh",objectFit:"contain"}} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);const r=e.currentTarget.getBoundingClientRect();pointer.current={x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height};}} onPointerMove={e=>{if(e.buttons||e.pointerType==="touch"&&pointer.current){const r=e.currentTarget.getBoundingClientRect();pointer.current={x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height};}}} onPointerUp={()=>{pointer.current=null;}} onPointerCancel={()=>{pointer.current=null;}}/><div className="mt-3 flex w-full max-w-[960px] flex-wrap items-center justify-between gap-2 text-xs"><span>ARROWS / WASD · Z LASER · C HOLD / RELEASE WAVE · X / SPACE CAPTURE</span><button onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);laser.current=true;}} onPointerUp={()=>{laser.current=false;}} onPointerCancel={()=>{laser.current=false;}} onLostPointerCapture={()=>{laser.current=false;}} className="bg-[#68f4df] px-4 py-3 font-bold text-black">LASER</button><button type="button" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);waveButton.current=true;}} onPointerUp={()=>{waveButton.current=false;}} onPointerCancel={()=>{waveButton.current=false;}} onLostPointerCapture={()=>{waveButton.current=false;}} aria-label="Hold then release wave cannon" className="border border-[#68f4df] bg-[#102e3d] px-4 py-3 font-bold text-[#68f4df]">HOLD WAVE</button><button onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);beam.current=true;}} onPointerUp={()=>{beam.current=false;}} onPointerCancel={()=>{beam.current=false;}} onLostPointerCapture={()=>{beam.current=false;}} className="bg-[#c7fa42] px-4 py-3 font-bold text-black">CAPTURE</button></div></>:stage==="win"?<div className="relative w-full max-w-[1100px] overflow-hidden border border-[#c7fa42]/60 bg-black shadow-[0_0_55px_#c7fa4230]">
 <style>{`@keyframes finaleReveal{from{opacity:0;transform:scale(1.045)}to{opacity:1;transform:scale(1)}}@keyframes finaleEnter{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}@keyframes finaleSweep{from{transform:translateY(-100%)}to{transform:translateY(100%)}}@keyframes finalePulse{0%,100%{opacity:.4}50%{opacity:1}}@keyframes finaleProgress{from{width:0}to{width:100%}}@keyframes finaleGlow{0%,100%{box-shadow:0 0 12px #c7fa4240}50%{box-shadow:0 0 28px #c7fa42aa}}@media(prefers-reduced-motion:reduce){.finale-art,.finale-enter,.finale-sweep,.finale-pulse,.finale-progress,.finale-cta{animation:none!important;transition:none!important}}`}</style>
 <div className="relative aspect-video overflow-hidden bg-[#070c14]">
 {ending<3?<div className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden px-5 text-center text-[#c7fa42]" style={{backgroundImage:"radial-gradient(ellipse at 50% 50%,#233c2c 0%,#080d15 68%),repeating-linear-gradient(0deg,transparent 0 4px,#c7fa4210 4px 5px)"}}>
 <div aria-hidden="true" className="finale-sweep pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-[#c7fa4214] to-transparent" style={{animation:"finaleSweep 2.4s linear infinite"}}/>
 <div className="absolute inset-x-0 top-[8%] flex justify-between px-[6%] text-[clamp(8px,1.2vw,13px)] tracking-widest"><span>HR COMMAND / SECURE CHANNEL</span><span className="finale-pulse" style={{animation:"finalePulse 1s infinite"}}>● SIGNAL LOCKED</span></div>
 <div key={ending} className="finale-enter relative flex w-full flex-col items-center gap-2 sm:gap-4" style={{animation:"finaleEnter .4s ease-out both"}}>
 <div aria-hidden="true" className="flex h-[clamp(36px,10vw,100px)] w-[clamp(36px,10vw,100px)] items-center justify-center border-2 border-[#c7fa42] text-[clamp(18px,5vw,48px)] shadow-[0_0_24px_#c7fa4230]" style={{clipPath:"polygon(14% 0,86% 0,100% 14%,100% 86%,86% 100%,14% 100%,0 86%,0 14%)"}}>{ending===0?"◎":ending===1?"20":"✓"}</div>
 <div className="text-[clamp(8px,1.5vw,14px)] tracking-[.25em] text-[#a2c0a5]">TRANSMISSION / 0{ending+1}</div>
 <h2 className="text-[clamp(19px,4.7vw,54px)] font-black leading-none tracking-tight">{["TALENT CAPTURED","ALL 20 SKILLS VERIFIED","OFFER ACCEPTED"][ending]}</h2>
 <p className="text-[clamp(10px,1.7vw,18px)] text-white">{["Creative Colossus secured. Rival recruiters defeated.","Creative, technical and strategic capabilities confirmed.","Prepare for the official handover."][ending]}</p>
 <div aria-hidden="true" className="flex w-[min(70%,420px)] gap-1">{Array.from({length:20},(_,i)=><span key={i} className="h-1.5 flex-1 bg-[#c7fa42]" style={{opacity:ending===0?.35:1}}/>)}</div>
 <div aria-hidden="true" className="h-1 w-[min(65%,320px)] overflow-hidden bg-[#c7fa4222]"><div className="finale-progress h-full bg-[#c7fa42]" style={{animation:`finaleProgress ${[1550,2100,1850][ending]}ms linear both`}}/></div>
 </div>
 <div role="status" className="sr-only">{["Talent captured","All 20 skills verified","Offer accepted"][ending]}</div>
 <button type="button" onClick={()=>setEnding(3)} className="absolute bottom-[5%] right-[5%] border border-[#c7fa42]/60 px-3 py-2 text-[clamp(9px,1.3vw,14px)]">SKIP CINEMATIC →</button>
 </div>:<img src="/portfolio/Mission%20Complete_%20Employment%20Contract.png" alt="Mission complete. You got me! You are super smart and great at your job! A futuristic hiring officer presents an employment contract to the candidate beside a landed spaceship." className="finale-art absolute inset-0 h-full w-full object-contain" style={{animation:"finaleReveal 1.1s ease-out both"}}/>}
 </div>
 {ending===3&&<div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#c7fa42]/30 bg-[#080c12] px-4 py-3 text-xs"><span className="text-[#c7fa42]">MISSION COMPLETE · 20 / 20 SKILLS</span><div className="flex gap-4"><button onClick={start} className="text-white underline">PLAY AGAIN</button><button onClick={onClose} className="finale-cta bg-[#c7fa42] px-3 py-2 font-bold text-black" style={{animation:"finaleGlow 2s infinite"}}>RETURN TO PORTFOLIO</button></div></div>}
 </div>:stage==="intro"?<section aria-labelledby="mission-title" className="relative w-full max-w-[960px] shrink-0 overflow-hidden border border-[#4a6454] bg-[#080d19] shadow-[0_0_45px_#c7fa421a]">
 <style>{`@keyframes briefingIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}@keyframes briefingPulse{0%,100%{opacity:.55}50%{opacity:1}}.briefing-in{animation:briefingIn .65s ease-out both}.briefing-signal{animation:briefingPulse 2s ease-in-out infinite}@media(prefers-reduced-motion:reduce){.briefing-in,.briefing-signal{animation:none}}`}</style>
 <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-25" style={{backgroundImage:"linear-gradient(90deg,#080d19 10%,transparent 100%),url(https://res.cloudinary.com/gz176tbz/image/upload/v1796066023/ypuapxqeif9f7o0kwwra.webp)",backgroundSize:"cover",backgroundPosition:"center"}}/>
 <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{backgroundImage:"repeating-linear-gradient(0deg,transparent 0 4px,#00000030 4px 5px)"}}/>
 <div className="relative flex flex-wrap items-center justify-between gap-2 border-b border-[#4a6454] bg-[#080d19]/80 px-5 py-3 text-[10px] tracking-[.2em] text-[#c7fa42] sm:px-8"><span>HR COMMAND / MISSION BRIEF 01</span><span className="briefing-signal">● INCOMING TRANSMISSION</span></div>
 <div className="briefing-in relative mx-auto max-w-[780px] px-5 py-7 sm:px-10 sm:py-10">
 <p className="mb-3 text-[10px] tracking-[.3em] text-[#9cb7ac] sm:text-xs">SENIOR CREATIVE / TALENT ACQUISITION</p>
 <h2 id="mission-title" className="mb-5 text-[clamp(2rem,6vw,4.4rem)] font-black leading-[.95] tracking-tight text-[#c7fa42]">HIRE OR MISS OUT</h2>
 <div className="max-w-[660px] space-y-3 text-sm leading-relaxed text-[#eef5ee] sm:text-base">
 <p>You’re the recruiter, piloting a spaceship on a mission to find the perfect hire! Collect all the essential skills, qualities and experience you’re looking for, while dodging or destroying rival recruiters.</p>
 <p><strong className="text-[#68f4df]">Your final challenge?</strong> Secure your ideal candidate (me! 🫣) before the competition does.</p>
 <p className="font-bold text-[#c7fa42]">Good luck, and may the best recruiter win!</p>
 </div>
 <div className="my-6 grid grid-cols-1 gap-px overflow-hidden border border-[#4a6454] bg-[#4a6454] text-xs sm:grid-cols-3">
 {[[ "01 / COLLECT","20 essential skills"],["02 / COMPETE","Outsmart rival recruiters"],["03 / SECURE","Capture your ideal candidate"]].map(([label,detail])=><div key={label} className="bg-[#0c1720] px-4 py-3"><p className="mb-1 font-bold text-[#c7fa42]">{label}</p><p className="text-[#dce9d8]">{detail}</p></div>)}
 </div>
 <div className="flex flex-wrap items-center gap-3">
 <button onClick={artError?()=>setArtAttempt(n=>n+1):start} disabled={!artwork&&!artError} className="bg-[#c7fa42] px-6 py-4 font-bold tracking-widest text-black shadow-[0_0_18px_#c7fa4240] hover:bg-[#e2ff8c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:cursor-wait disabled:opacity-60">{artError?"RETRY ASSETS":!artwork?"LOADING ARCADE…":"START MISSION →"}</button>
 {!artwork&&<p role="status" className="text-xs text-[#c7fa42]">{artError?"Artwork could not load. Retry to start.":"Preparing high-resolution sprites and scenery…"}</p>}
 </div>
 </div>
 <div className="relative border-t border-[#4a6454] bg-[#080d19]/95 px-5 py-4 text-[11px] leading-relaxed text-[#b9ccc5] sm:px-8"><span className="mr-3 font-bold tracking-widest text-[#68f4df]">FLIGHT CONTROLS</span> ARROWS / WASD: MOVE · Z: LASER · HOLD C, RELEASE: WAVE CANNON · X / SPACE: CAPTURE<br/><span className="text-[#9cb7ac]">Unlock spread fire at 5 skills and a guardian pod at 10. Touch controls are available during play.</span></div>
 </section>:<div className="relative flex min-h-[300px] w-full max-w-[960px] flex-col items-center justify-center overflow-hidden border border-[#4a6454] bg-[#101e2b] px-5 py-8 text-center sm:aspect-video" style={{backgroundImage:"radial-gradient(ellipse at 50% 45%,#345449,transparent 65%)"}}>
 <p className="mb-3 text-xs tracking-[.3em] text-[#c7fa42]">TALENT LOST TO A COMPETITOR</p>
 <h2 className="text-[clamp(1.8rem,6vw,5rem)] font-black leading-none tracking-tight text-[#c7fa42]">RAISE YOUR OFFER!</h2>
 <p className="my-5 max-w-md text-sm text-[#dce9d8]">Your offer wasn’t competitive enough. Increase the offer and try again!</p>
 <button onClick={start} className="bg-[#c7fa42] px-6 py-3 font-bold tracking-widest text-black">RAISE OFFER &amp; RETRY</button></div>}

 </div>;
}
