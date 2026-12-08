"use client";
import {useEffect,useRef,useState} from "react";
import {createPortal} from "react-dom";

const IDLE_TIMEOUT=12000;
const RETURN_DURATION=650;

export default function PongDot({paused}:{paused:boolean}){
 const anchor=useRef<HTMLSpanElement>(null),ball=useRef<HTMLButtonElement>(null);
 const [stopped,setStopped]=useState(false);
 const [host,setHost]=useState<HTMLElement|null>(null);
 useEffect(()=>{setHost(anchor.current?.closest<HTMLElement>(".pe-root")||null);},[]);
 useEffect(()=>{
  const origin=anchor.current,node=ball.current,root=origin?.closest<HTMLElement>(".pe-root");
  if(!origin||!node||!root)return;
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame=0,last=0,delay=0,x=0,y=0,vx=125,vy=-110,r=8,live=false;
  let mode:"idle"|"flying"|"returning"="idle";
  let idleStart=0,lastHit=0,returnStart=0,returnX=0,returnY=0;
  let px=-9999,py=-9999,pt=0,lock=0,bonkLock=0;
  const homePosition=(b:DOMRect)=>{
   const a=origin.getBoundingClientRect();
   return {x:a.left-b.left+a.width*.5,y:a.bottom-b.top-a.height*.20};
  };
  const paint=()=>{node.style.transform="translate3d("+(x-r)+"px,"+(y-r)+"px,0)";};
  const home=()=>{node.style.visibility="hidden";origin.style.color="#79a900";live=false;mode="idle";};
  const start=()=>{
   const a=origin.getBoundingClientRect(),b=root.getBoundingClientRect();
   r=Math.max(4,Math.min(12,a.width*.37));
   const p=homePosition(b);x=p.x;y=p.y;
   node.style.width=r*2+"px";node.style.height=r*2+"px";
   origin.style.color="transparent";node.style.visibility="visible";live=true;
   last=0;idleStart=0;mode="idle";lastHit=0;vx=125;vy=-110;
   px=-9999;py=-9999;pt=0;lock=0;bonkLock=0;
   paint();frame=requestAnimationFrame(tick);
  };
  function tick(t:number){
   if(!live||!node||!root)return;
   const dt=last?Math.min((t-last)/1000,.035):0;last=t;
   const b=root.getBoundingClientRect(),w=b.width,h=b.height;
   if(w<2*r||h<2*r){home();return;}
   const margin=r+5;
   if(mode==="flying"&&t-lastHit>=IDLE_TIMEOUT){
    mode="returning";returnStart=t;returnX=x;returnY=y;
   }
   if(mode==="idle"){
    if(!idleStart)idleStart=t;
    const p=homePosition(b);
    const hop=Math.max(7,Math.min(15,r*1.35));
    const phase=((t-idleStart)%1150)/1150;
    x=p.x;y=p.y-hop*Math.sin(Math.PI*phase);
    // A stationary pointer can make contact as the dot hops.
    if(Math.hypot(x-px,y-py)<=r+2)hit(px,py);
   }else if(mode==="returning"){
    const p=homePosition(b);
    const u=Math.max(0,Math.min(1,(t-returnStart)/RETURN_DURATION));
    const eased=u*u*(3-2*u);
    x=returnX+(p.x-returnX)*eased;y=returnY+(p.y-returnY)*eased;
    if(u>=1){mode="idle";idleStart=t;vx=125;vy=-110;}
   }else{
    x+=vx*dt;y+=vy*dt;
    // Only collide with the optional avatar when it is enabled and visible.
    const target=root.querySelector<HTMLButtonElement>('button[aria-label="Bonk Annoying Brendan"]');
    if(target&&!target.disabled){
     const a=target.getBoundingClientRect(),cx=a.left-b.left+a.width/2,cy=a.top-b.top+a.height/2;
     const dx=x-cx,dy=y-cy,d=Math.hypot(dx,dy),limit=Math.min(a.width,a.height)/2+r;
     if(d<limit&&a.width>0&&a.height>0){
      const speed=Math.max(1,Math.hypot(vx,vy));
      const nx=d>.001?dx/d:-vx/speed,ny=d>.001?dy/d:-vy/speed;
      x=cx+nx*(limit+1);y=cy+ny*(limit+1);
      const approach=vx*nx+vy*ny;
      if(approach<0){
       vx-=2*approach*nx;vy-=2*approach*ny;
       if(t>=bonkLock){bonkLock=t+650;target.click();}
      }
     }
    }
    if(x<margin){x=margin;vx=Math.abs(vx);}
    if(x>w-margin){x=w-margin;vx=-Math.abs(vx);}
    if(y<margin){y=margin;vy=Math.abs(vy);}
    if(y>h-margin){y=h-margin;vy=-Math.abs(vy);}
   }
   paint();frame=requestAnimationFrame(tick);
  }
  const hit=(ax:number,ay:number,kx=0,ky=0)=>{
   const now=performance.now();if(!live||now<lock)return;
   const dx=x-ax,dy=y-ay,d=Math.hypot(dx,dy);
   if(d>r+(mode==="flying"?15:3))return;
   const first=mode!=="flying";
   mode="flying";lastHit=now;
   const angle=d>1?Math.atan2(dy,dx):Math.hypot(kx,ky)>10?Math.atan2(ky,kx):-Math.PI/4;
   const speed=Math.max(first?195:170,Math.min(390,Math.hypot(vx,vy)*1.08+Math.hypot(kx,ky)*.16));
   vx=Math.cos(angle)*speed;vy=Math.sin(angle)*speed;
   if(Math.abs(vx)<35)vx=(vx<0?-1:1)*35;
   if(Math.abs(vy)<35)vy=(vy<0?-1:1)*35;
   lock=now+120;
  };
  const move=(e:PointerEvent)=>{
   if(e.pointerType==="touch")return;
   const b=root.getBoundingClientRect(),ax=e.clientX-b.left,ay=e.clientY-b.top,t=performance.now();
   const elapsed=Math.max(.016,(t-pt)/1000);
   if(pt&&elapsed<.15){
    const dx=ax-px,dy=ay-py,len=dx*dx+dy*dy;
    const u=len?Math.max(0,Math.min(1,((x-px)*dx+(y-py)*dy)/len)):0;
    hit(px+u*dx,py+u*dy,dx/elapsed,dy/elapsed);
   }else hit(ax,ay);
   px=ax;py=ay;pt=t;
  };
  const tap=(e:PointerEvent)=>{const b=root.getBoundingClientRect();hit(e.clientX-b.left,e.clientY-b.top);};
  const leave=()=>{px=-9999;py=-9999;pt=0;};
  const sync=()=>{window.clearTimeout(delay);cancelAnimationFrame(frame);home();if(!paused&&!stopped&&!reduced.matches&&!document.hidden)delay=window.setTimeout(start,250);};
  root.addEventListener("pointermove",move,{passive:true});
  root.addEventListener("pointerleave",leave);
  node.addEventListener("pointerdown",tap);
  reduced.addEventListener("change",sync);document.addEventListener("visibilitychange",sync);
  sync();
  return()=>{window.clearTimeout(delay);cancelAnimationFrame(frame);home();root.removeEventListener("pointermove",move);root.removeEventListener("pointerleave",leave);node.removeEventListener("pointerdown",tap);reduced.removeEventListener("change",sync);document.removeEventListener("visibilitychange",sync);};
 },[paused,stopped,host]);
 return <><span ref={anchor} style={{color:"#79a900"}}>.</span>{host&&createPortal(<><button ref={ball} type="button" tabIndex={-1} className="pe-pong-ball" aria-label="Bounce the green full stop"/><button type="button" className="pe-pong-pause" onClick={()=>setStopped(v=>!v)} aria-label={stopped?"Resume bouncing full stop":"Pause bouncing full stop"}>{stopped?"Resume dot":"Pause dot"}</button></>,host)}</>;
}
