"use client";
import {useEffect,useRef,useState} from "react";

const skills=[
["CREATIVE DIRECTION","Geely brand film"],["BRAND STRATEGY","Lynk & Co founding brand team"],["GENERATIVE AI","100,000+ GPT conversations"],["STORYTELLING","Six documentaries across China"],["ART DIRECTION","01 / 02 / 03 photography"],["FILMMAKING","Bloodhound land speed project"],["INTERACTIVE DESIGN","Urban X app"],["INNOVATION","DesignXDM founder"],["EXPERIENTIAL DESIGN","International auto shows"],["PRODUCT DESIGN","200+ MVP users"],["GLOBAL COLLABORATION","China / UK / Europe"],["CREATIVE TECHNOLOGY","Two Adobe Express add-ons"],["SUSTAINABILITY","Two global sustainability reports"],["RESEARCH","Published in MIT Press Design Issues"],["EDUCATION","MSc, University of Oxford"],["UNIVERSITY TEACHING","Zhejiang University of Technology"]
];
const W=960,H=480, lime="#c7fa42";
export default function ResumeGame({onClose}:{onClose:()=>void}){
 const canvas=useRef<HTMLCanvasElement>(null),keys=useRef(new Set<string>()),pointer=useRef<{x:number;y:number}|null>(null),beam=useRef(false);
 const [stage,setStage]=useState<"intro"|"play"|"win"|"lost">("intro"),[run,setRun]=useState(0);
 const close=useRef<HTMLButtonElement>(null);
 useEffect(()=>{close.current?.focus();const f=(e:KeyboardEvent)=>{if(e.key==="Escape"){e.preventDefault();onClose();}};window.addEventListener("keydown",f);return()=>window.removeEventListener("keydown",f);},[onClose]);
 useEffect(()=>{
 if(stage!=="play")return;
 const c=canvas.current,ctx=c?.getContext("2d");if(!c||!ctx)return;
 const g=ctx;let frame=0,last=0,t=0,x=125,y=240,charge=0,hit=0,shield=3,notice="",noticeUntil=0,spawn=0,ended=false;
 const portrait=new window.Image();const face=document.createElement("canvas");face.width=88;face.height=106;let faceReady=false;portrait.onload=()=>{const p=face.getContext("2d");if(!p)return;const w=portrait.naturalWidth,h=portrait.naturalHeight;p.drawImage(portrait,w*.24,h*.015,w*.59,h*.82,0,0,88,106);const data=p.getImageData(0,0,88,106);for(let i=0;i<data.data.length;i+=4)for(let k=0;k<3;k++)data.data[i+k]=Math.round(data.data[i+k]/20)*20;p.putImageData(data,0,0);faceReady=true;};portrait.src="/portfolio/IMG_4915.JPG";
 let nextPower=5,powerCount=0,magnet=0,turbo=0,bonus=0;const powers:{i:number;x:number;y:number}[]=[];const powerLabels=["AI MAGNET","BRAND SHIELD","CREATIVE TURBO"];const powerColors=["#68f4df","#ffce71","#ff92dc"];
 const collected=new Set<number>(),items:{i:number;x:number;y:number}[]=[],particles:{x:number;y:number;vx:number;vy:number;life:number}[]=[];
 const stars=Array.from({length:120},(_,i)=>({x:(i*137.51)%W,y:(i*83.17)%H,s:1+i%3}));
 const down=(e:KeyboardEvent)=>{if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," ","w","a","s","d"].includes(e.key)){e.preventDefault();keys.current.add(e.key);}};
 const up=(e:KeyboardEvent)=>keys.current.delete(e.key);
 const blur=()=>{keys.current.clear();pointer.current=null;beam.current=false;};
 window.addEventListener("keydown",down);window.addEventListener("keyup",up);window.addEventListener("blur",blur);
 function rect(x:number,y:number,w:number,h:number,color:string){g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),w,h);}
 function poly(p:number[][],color:string){g.fillStyle=color;g.beginPath();p.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.fill();}
 function label(s:string,x:number,y:number,size=14,color=lime){g.font="bold "+size+"px monospace";g.fillStyle=color;g.fillText(s,x,y);}
 function metal(x:number,y:number,w:number,h:number){rect(x,y,w,h,"#060b13");rect(x+2,y+2,w-4,h-4,"#35434b");rect(x+3,y+3,w-6,3,"#819296");rect(x+3,y+h-5,w-6,2,"#101820");for(let j=7;j<w-5;j+=9){rect(x+j,y+7,4,Math.max(2,h-14),"#17252e");rect(x+j,y+7,1,Math.max(2,h-14),"#607079");}}
 function orb(x:number,y:number,r:number,color:string,t:number){g.save();g.translate(x,y);g.rotate(t);g.strokeStyle=color;g.lineWidth=2;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke();for(let i=0;i<4;i++){g.rotate(Math.PI/2);rect(-3,-r-5,6,9,"#b5c0c2");rect(-2,-r-4,4,3,color);}g.restore();const a=g.createRadialGradient(x-3,y-3,1,x,y,r);a.addColorStop(0,"#ffffff");a.addColorStop(.25,color);a.addColorStop(1,"#111c26");g.fillStyle=a;g.beginPath();g.arc(x,y,r*.73,0,Math.PI*2);g.fill();}
 function burst(a:number,b:number){for(let i=0;i<25;i++){const ang=i*2.4;particles.push({x:a,y:b,vx:Math.cos(ang)*100,vy:Math.sin(ang)*100,life:.7});}}
 function finish(s:"win"|"lost"){ended=true;setStage(s);}
 function loop(now:number){
 const dt=Math.min((now-(last||now))/1000,.04);last=now;t+=dt;const k=keys.current;
 x+=((k.has("ArrowRight")||k.has("d")?1:0)-(k.has("ArrowLeft")||k.has("a")?1:0))*(t<turbo?420:280)*dt;
 y+=((k.has("ArrowDown")||k.has("s")?1:0)-(k.has("ArrowUp")||k.has("w")?1:0))*(t<turbo?420:280)*dt;
 if(pointer.current){x+=(pointer.current.x-x)*Math.min(1,dt*9);y+=(pointer.current.y-y)*Math.min(1,dt*9);}
 if(t>=nextPower&&collected.size<skills.length){nextPower=t+8;powers.push({i:powerCount++%3,x:W+40,y:120+(powerCount*113)%250});}
 const boss=collected.size===skills.length;x=Math.max(32,Math.min(boss?490:760,x));y=Math.max(65,Math.min(414,y));
 if(!boss&&t>=spawn){spawn=t+1.65;const i=skills.findIndex((_,i)=>!collected.has(i)&&!items.some(a=>a.i===i));if(i>=0)items.push({i,x:W+120,y:95+((i*109+Math.floor(t)*31)%290)});}
 const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,"#040610");sky.addColorStop(.55,"#172941");sky.addColorStop(1,"#07131b");g.fillStyle=sky;g.fillRect(0,0,W,H);const glow=g.createRadialGradient(710,210,20,710,210,200);glow.addColorStop(0,"#40576b");glow.addColorStop(.65,"#233c53");glow.addColorStop(.85,"#395f70");glow.addColorStop(1,"#15283900");g.fillStyle=glow;g.fillRect(500,0,420,420);
 for(let i=0;i<12;i++){const a=((i*121-t*33)%1450+1450)%1450-120;poly([[a,0],[a+95,0],[a+112,45],[a+75,73],[a+32,49]],"#243c45");for(let j=0;j<5;j++){rect(a+15+j*13,8,7,27,"#415b66");rect(a+15+j*13,38,7,3,j%2?"#668a8b":"#a3d342");}}
 for(const s of stars){const a=((s.x-t*(12+s.s*24))%W+W)%W;rect(a,s.y,s.s,s.s,s.s===3?"#b7d1bb":"#34465a");}
 for(let i=0;i<9;i++){const a=((i*151-t*20)%1200+1200)%1200-120;poly([[a,480],[a+35,330],[a+70,350],[a+100,265],[a+135,480]],"#101e2b");rect(a+48,370,12,55,"#203a40");}
 for(let i=0;i<13;i++){const a=((i*97-t*55)%1100+1100)%1100-80;rect(a,452,64,28,"#263b40");rect(a+8,455,40,3,"#536953");rect(a,0,64,20,"#24353d");}
 for(let i=0;i<8;i++){const a=((i*168-t*76)%1344+1344)%1344-168;const top=62+(i%3)*9;for(let j=0;j<2;j++){const yy=j===0?38:H-58;metal(a,yy,154,20);for(let k=0;k<3;k++){const xx=a+18+k*48;poly([[xx,yy+20],[xx+15,yy+20],[xx+37,yy+42],[xx+28,yy+42]],"#38434a");rect(xx+6,yy+4,18,3,"#9caa9b");}}metal(a+44,H-92,54,32);orb(a+71,H-76,10,"#b4ed59",t*.5+i);g.strokeStyle="#6f4b43";g.lineWidth=5;g.beginPath();g.moveTo(a+8,top);g.bezierCurveTo(a+35,top+22,a+110,top-11,a+154,top+16);g.stroke();}
 for(let j=items.length-1;j>=0;j--){const a=items[j];a.x-=180*dt;if(t<magnet&&Math.abs(a.x-x)<280){a.y+=(y-a.y)*Math.min(1,dt*5);}const dx=a.x-x,dy=a.y-y;
 if(Math.abs(dx)<96&&Math.abs(dy)<30){collected.add(a.i);notice=skills[a.i][1];noticeUntil=t+2.2;burst(a.x,a.y);items.splice(j,1);continue;}
 if(a.x< -240){items.splice(j,1);continue;}
 const width=skills[a.i][0].length*8+38;rect(a.x-14,a.y-16,width,32,"#122d2d");rect(a.x-14,a.y-16,width,2,lime);rect(a.x-14,a.y+14,width,2,"#668b34");orb(a.x,a.y,11,lime,t*2+a.i);label(skills[a.i][0],a.x+16,a.y+5,13,"#e8ffbc");}
 for(let j=powers.length-1;j>=0;j--){const p=powers[j];p.x-=145*dt;if(p.x< -150){powers.splice(j,1);continue;}if(!boss&&Math.hypot(p.x-x,p.y-y)<48){if(p.i===0)magnet=t+12;if(p.i===1)shield=Math.min(5,shield+1);if(p.i===2)turbo=t+12;bonus+=250;notice=powerLabels[p.i]+" ACTIVATED";noticeUntil=t+2.5;burst(p.x,p.y);powers.splice(j,1);continue;}if(!boss){const color=powerColors[p.i];g.shadowColor=color;g.shadowBlur=18;poly([[p.x-17,p.y],[p.x-9,p.y-17],[p.x+9,p.y-17],[p.x+17,p.y],[p.x+9,p.y+17],[p.x-9,p.y+17]],color);g.shadowBlur=0;rect(p.x-8,p.y-8,16,16,"#102333");orb(p.x,p.y,19,color,t*3);label(["M","+","»"][p.i],p.x-5,p.y+5,14,"#07131b");label(powerLabels[p.i],p.x+24,p.y+5,12,color);}}
 if(!boss){for(let i=0;i<4;i++){const a=((950+i*280-t*135)%1200+1200)%1200-80,b=80+(i*103+Math.sin(t+i)*35)%310;g.save();g.translate(a,b);g.rotate(t*.9+i);for(let n=0;n<6;n++){g.rotate(Math.PI/3);poly([[-6,-10],[-3,-25],[5,-19],[8,-8]],"#88939b");rect(-2,-20,3,7,"#e2b2a2");}g.restore();orb(a,b,13,"#ef6584",t+i);if(t>hit&&Math.hypot(x-a,y-b)<27){shield--;hit=t+1.5;burst(x,y);if(shield<=0)finish("lost");}}}
 if(boss){
 const bx=770,by=240+Math.sin(t*1.5)*38;
 for(let i=0;i<7;i++){const a=i*Math.PI/3.5+t*.25;g.strokeStyle="#375a4e";g.lineWidth=17;g.beginPath();g.moveTo(bx,by);g.lineTo(bx+Math.cos(a)*125,by+Math.sin(a)*118);g.lineTo(bx+Math.cos(a+.3)*170,by+Math.sin(a+.3)*150);g.stroke();g.strokeStyle="#86a77a";g.lineWidth=4;g.stroke();}
 poly([[bx-82,by-58],[bx-52,by-108],[bx+48,by-108],[bx+91,by-44],[bx+78,by+67],[bx+28,by+105],[bx-40,by+105],[bx-87,by+50]],"#364d48");
 for(let i=0;i<8;i++){rect(bx-65+i*17,by-95,12,25,i%2?"#6e8974":"#a3b8a1");}
 poly([[bx-58,by-48],[bx-35,by-69],[bx+40,by-69],[bx+62,by-39],[bx+45,by+44],[bx+22,by+65],[bx-28,by+65],[bx-48,by+34]],"#c2b29c");
 rect(bx-48,by-22,96,23,"#273b42");rect(bx-36,by-16,24,7,lime);rect(bx+12,by-16,24,7,lime);rect(bx-5,by+3,11,20,"#867665");rect(bx-24,by+35,48,8,"#554b46");
 if(faceReady){g.save();g.beginPath();g.ellipse(bx,by-8,85,104,0,0,Math.PI*2);g.clip();g.imageSmoothingEnabled=false;g.drawImage(face,bx-90,by-120,180,218);g.fillStyle="#9cda6b22";g.fillRect(bx-90,by-120,180,218);g.restore();g.strokeStyle="#a7cf83";g.lineWidth=4;g.beginPath();g.ellipse(bx,by-8,91,111,0,0,Math.PI*2);g.stroke();for(let s=-1;s<=1;s+=2)for(let j=0;j<5;j++){const xx=bx+s*(86+j*8),yy=by-65+j*28;rect(xx-8,yy,16,19,"#182b30");rect(xx-6,yy+2,12,4,"#a4bca7");rect(xx-3,yy+9,6,5,lime);}}
 for(let arm=0;arm<6;arm++){const angle=arm*Math.PI/3+t*.12;let px=bx+Math.cos(angle)*94,py=by+Math.sin(angle)*102;for(let n=0;n<8;n++){const a=angle+Math.sin(t*2+arm+n*.55)*.35;const nx=px+Math.cos(a)*15,ny=py+Math.sin(a)*15;g.strokeStyle="#080c12";g.lineWidth=23;g.beginPath();g.moveTo(px,py);g.lineTo(nx,ny);g.stroke();g.strokeStyle=n%2?"#52636a":"#84938c";g.lineWidth=15;g.stroke();g.strokeStyle="#b9c6bb";g.lineWidth=3;g.stroke();if(n%2===0)orb(nx,ny,6,"#a7ef5c",t+n);px=nx;py=ny;}g.save();g.translate(px,py);g.rotate(angle);poly([[0,-12],[24,-19],[34,-10],[12,-4],[12,4],[34,10],[24,19],[0,12]],"#9baea9");g.restore();}
 for(let s=-1;s<=1;s+=2){metal(bx+s*116-14,by-43,28,85);orb(bx+s*116,by,13,"#c7fa42",t);}
 const active=(k.has(" ")||beam.current)&&Math.abs(y-by)<90;
 if(active){charge=Math.min(1,charge+dt*.32);g.save();g.globalCompositeOperation="lighter";g.shadowColor=lime;g.shadowBlur=22;g.strokeStyle="#a5ed60";g.lineWidth=3+charge*5;for(let n=0;n<4;n++){g.beginPath();g.moveTo(x+36,y);for(let j=1;j<=24;j++){const q=j/24;g.lineTo(x+36+(bx-100-x-36)*q,y+(by-y)*q+Math.sin(q*25-t*13+n*1.6)*Math.sin(q*Math.PI)*25);}g.stroke();}g.restore();poly([[x+36,y-8],[bx-65,by-70],[bx-65,by+70],[x+36,y+8]],"rgba(199,250,66,.20)");for(let i=0;i<8;i++){const a=x+40+((t*230+i*72)%(bx-x-95));rect(a,y+(by-y)*(a-x)/(bx-x)-2,12,4,lime);}}else charge=Math.max(0,charge-dt*.08);
 label("CREATIVE COLOSSUS",640,57,17);label("ALIGN + HOLD SPACE / CAPTURE",530,420,15);rect(530,432,350,8,"#37434b");rect(530,432,350*charge,8,lime);if(charge>=1)finish("win");
 }
 // Layered original interceptor sprite
 const flick=8+Math.sin(t*38)*7;poly([[x-24,y-8],[x-48-flick,y],[x-24,y+8]],"#6eac63");poly([[x-23,y-4],[x-40-flick,y],[x-23,y+4]],"#edffb2");
 if(t>hit||Math.floor(t*12)%2===0){poly([[x-27,y-12],[x-10,y-12],[x+1,y-24],[x+18,y-24],[x+28,y-9],[x+47,y],[x+28,y+9],[x+18,y+24],[x+1,y+24],[x-10,y+12],[x-27,y+12]],"#748a8d");poly([[x-21,y-9],[x+6,y-14],[x+31,y],[x+6,y+14],[x-21,y+9]],"#e1e9de");poly([[x+2,y-8],[x+19,y-7],[x+27,y],[x+6,y+5]],lime);rect(x-19,y-5,12,10,"#394b55");rect(x+3,y-21,14,4,"#b9c7bc");rect(x+3,y+17,14,4,"#b9c7bc");}
 if(t>hit||Math.floor(t*12)%2===0){for(let s=-1;s<=1;s+=2){poly([[x-29,y+s*8],[x-19,y+s*27],[x+8,y+s*23],[x+23,y+s*10]],"#526d76");poly([[x-22,y+s*12],[x-15,y+s*23],[x+4,y+s*19],[x+11,y+s*11]],"#b9cfd0");rect(x-18,y+s*18-2,10,4,lime);}}if(t>hit||Math.floor(t*12)%2===0){for(let s=-1;s<=1;s+=2){metal(x-22,y+s*18-4,26,8);rect(x+8,y+s*15-2,10,4,"#e6f0e9");}orb(x+29,y,5,lime,t);for(let j=0;j<9;j++){const f=(t*170+j*7)%64;rect(x-29-f,y+(j%3-1)*4,Math.max(2,7-f/12),2,j%2?"#edffbf":"#70b563");}}if(t<magnet||t<turbo){g.strokeStyle=t<magnet?"#68f4df":"#ff92dc";g.lineWidth=2;g.beginPath();g.ellipse(x,y,57,35,0,t*2,t*2+4.8);g.stroke();}
 for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;rect(p.x,p.y,3,3,lime);if(p.life<=0)particles.splice(i,1);}
 rect(0,0,W,38,"#0b151b");label("SKILLS "+collected.size+"/"+skills.length,20,24,16);label("INTERVIEWS "+shield,365,24,16);label("SCORE "+String(collected.size*100+bonus).padStart(4,"0"),760,24,16);
 if(t<noticeUntil)label("ACQUIRED / "+notice,24,445,16,"#ffffff");
 for(let i=40;i<H;i+=4)rect(0,i,W,1,"#00000020");for(let i=0;i<skills.length;i++)rect(20+i*15,33,11,3,collected.has(i)?lime:"#314748");if(t<magnet)label("MAGNET "+Math.ceil(magnet-t)+"s",20,57,12,"#68f4df");if(t<turbo)label("TURBO "+Math.ceil(turbo-t)+"s",175,57,12,"#ff92dc");
 if(!ended)frame=requestAnimationFrame(loop);
 }
 frame=requestAnimationFrame(loop);
 return()=>{portrait.onload=null;cancelAnimationFrame(frame);window.removeEventListener("keydown",down);window.removeEventListener("keyup",up);window.removeEventListener("blur",blur);blur();};
 },[stage,run]);
 function start(){setRun(n=>n+1);setStage("play");}
 return <div role="dialog" aria-modal="true" aria-label="Hire or Miss Out arcade game" className="fixed inset-0 z-[1000] flex flex-col items-center justify-center overflow-auto bg-[#080d19] p-3 text-white sm:p-6" style={{fontFamily:"monospace"}} onKeyDown={e=>{if(e.key==="Tab"){const nodes=Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>("button:not([disabled])"));const first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}}}>
 <div className="flex w-full max-w-[960px] items-center justify-between pb-3 text-xs tracking-widest text-[#c7fa42]"><span>UNBLANK THE CANVAS / ARCADE 01</span><button ref={close} onClick={onClose} className="border border-[#c7fa42] px-3 py-2">EXIT ×</button></div>
 {stage==="play"?<><canvas ref={canvas} width={W} height={H} aria-label="Spaceship skill capture game" className="w-full max-w-[960px] border border-[#4a6454]" style={{imageRendering:"pixelated",touchAction:"none",maxHeight:"65dvh",objectFit:"contain"}} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);const r=e.currentTarget.getBoundingClientRect();pointer.current={x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height};}} onPointerMove={e=>{if(e.buttons||e.pointerType==="touch"&&pointer.current){const r=e.currentTarget.getBoundingClientRect();pointer.current={x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height};}}} onPointerUp={()=>{pointer.current=null;}} onPointerCancel={()=>{pointer.current=null;}}/><div className="mt-3 flex w-full max-w-[960px] items-center justify-between gap-3 text-xs"><span>ARROWS / WASD / DRAG · COLLECT ALL 16 · SPACE TO CAPTURE</span><button onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);beam.current=true;}} onPointerUp={()=>{beam.current=false;}} onPointerCancel={()=>{beam.current=false;}} onLostPointerCapture={()=>{beam.current=false;}} className="bg-[#c7fa42] px-4 py-3 font-bold text-black">CAPTURE</button></div></>:<div className="relative flex aspect-video w-full max-w-[960px] flex-col items-center justify-center overflow-hidden border border-[#4a6454] bg-[#101e2b] px-5 py-8 text-center" style={{backgroundImage:"radial-gradient(ellipse at 50% 45%,#345449,transparent 65%),repeating-linear-gradient(90deg,#101d29 0 3px,transparent 3px 75px,#283d3c 75px 80px,transparent 80px 120px),repeating-linear-gradient(0deg,transparent 0 3px,#080d1944 3px 4px)"}}>
 <p className="mb-3 text-xs tracking-[.3em] text-[#c7fa42]">{stage==="intro"?"TALENT ACQUISITION / 01":stage==="win"?"MISSION COMPLETE / 16 OF 16":"TALENT LOST TO A COMPETITOR"}</p>
 <h2 className="text-[clamp(1.8rem,6vw,5rem)] font-black leading-none tracking-tight text-[#c7fa42]">{stage==="intro"?"HIRE OR MISS OUT":stage==="win"?"YOU GOT ME!":"REOPEN THE POSITION?"}</h2>
 <p className="my-5 max-w-md text-sm text-[#dce9d8]">{stage==="intro"?"Collect 16 skills, grab power-ups and capture the Creative Colossus. Arrow keys or drag to fly.":stage==="win"?"You are super smart and great at your job! Now make me an offer!":"Try again — the talent is still out there."}</p>
 <button onClick={stage==="win"?onClose:start} className="bg-[#c7fa42] px-6 py-3 font-bold tracking-widest text-black">{stage==="intro"?"PRESS START":stage==="win"?"MAKE ME AN OFFER":"TRY AGAIN"}</button>{stage==="win"&&<button onClick={start} className="mt-3 text-xs underline">PLAY AGAIN</button>}</div>}
 </div>;
}
