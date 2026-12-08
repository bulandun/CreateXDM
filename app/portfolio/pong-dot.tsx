"use client";
import {useEffect,useRef,useState} from "react";
import {createPortal} from "react-dom";

export default function PongDot({paused}:{paused:boolean}){
 const anchor=useRef<HTMLSpanElement>(null),ball=useRef<HTMLButtonElement>(null);
 const [stopped,setStopped]=useState(false);
 const [host,setHost]=useState<HTMLElement|null>(null);
 useEffect(()=>{setHost(anchor.current?.closest<HTMLElement>(".pe-root")||null);},[]);
 useEffect(()=>{
  const origin=anchor.current,node=ball.current,root=origin?.closest<HTMLElement>(".pe-root");
  if(!origin||!node||!root)return;
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame=0,last=0,delay=0,x=0,y=0,vx=125,vy=-110,r=8,live=false,px=-9999,py=-9999,pt=0,lock=0;
  const home=()=>{node.style.visibility="hidden";origin.style.color="#79a900";live=false;};
  const start=()=>{
   const a=origin.getBoundingClientRect(),b=root.getBoundingClientRect();
   r=Math.max(4,Math.min(12,a.width*.37));
   x=a.left-b.left+a.width*.5;y=a.bottom-b.top-a.height*.20;
   node.style.width=r*2+"px";node.style.height=r*2+"px";
   origin.style.color="transparent";node.style.visibility="visible";live=true;
   last=0;frame=requestAnimationFrame(tick);
  };
  function tick(t:number){
   if(!live||!node||!root)return;
   const dt=last?Math.min((t-last)/1000,.035):0;last=t;
   const b=root.getBoundingClientRect(),w=b.width,h=b.height;
   if(w<2*r||h<2*r){home();return;}
   x+=vx*dt;y+=vy*dt;
   const margin=r+5;
   if(x<margin){x=margin;vx=Math.abs(vx);}
   if(x>w-margin){x=w-margin;vx=-Math.abs(vx);}
   if(y<margin){y=margin;vy=Math.abs(vy);}
   if(y>h-margin){y=h-margin;vy=-Math.abs(vy);}
   node.style.transform="translate3d("+(x-r)+"px,"+(y-r)+"px,0)";
   frame=requestAnimationFrame(tick);
  }
  const hit=(ax:number,ay:number,kx=0,ky=0)=>{
   const now=performance.now();if(!live||now<lock)return;
   const dx=x-ax,dy=y-ay,d=Math.hypot(dx,dy);
   if(d>r+25)return;
   const angle=d>1?Math.atan2(dy,dx):Math.atan2(vy,vx)+Math.PI;
   const speed=Math.max(170,Math.min(390,Math.hypot(vx,vy)*1.08+Math.hypot(kx,ky)*.16));
   vx=Math.cos(angle)*speed;vy=Math.sin(angle)*speed;
   if(Math.abs(vx)<35)vx=(vx<0?-1:1)*35;
   if(Math.abs(vy)<35)vy=(vy<0?-1:1)*35;
   lock=now+120;
  };
  const move=(e:PointerEvent)=>{
   if(e.pointerType==="touch"||!root)return;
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
  const sync=()=>{window.clearTimeout(delay);cancelAnimationFrame(frame);home();if(!paused&&!stopped&&!reduced.matches&&!document.hidden)delay=window.setTimeout(start,850);};
  root.addEventListener("pointermove",move,{passive:true});
  node.addEventListener("pointerdown",tap);
  reduced.addEventListener("change",sync);document.addEventListener("visibilitychange",sync);
  sync();
  return()=>{window.clearTimeout(delay);cancelAnimationFrame(frame);home();root.removeEventListener("pointermove",move);node.removeEventListener("pointerdown",tap);reduced.removeEventListener("change",sync);document.removeEventListener("visibilitychange",sync);};
 },[paused,stopped,host]);
 return <><span ref={anchor} style={{color:"#79a900"}}>.</span>{host&&createPortal(<><button ref={ball} type="button" tabIndex={-1} className="pe-pong-ball" aria-label="Bounce the green full stop" onClick={()=>{}}/><button type="button" className="pe-pong-pause" onClick={()=>setStopped(v=>!v)} aria-label={stopped?"Resume bouncing full stop":"Pause bouncing full stop"}>{stopped?"Resume dot":"Pause dot"}</button></>,host)}</>;
}
