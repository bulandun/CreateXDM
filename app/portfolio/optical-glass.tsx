"use client";

import {useEffect,useRef} from "react";

// The visible scene and the optical surface share the same pixel buffer.
// No screenshot of the page, no remote textures, no SVG backdrop-filter dependency.
type Scene={pixels:ImageData};
const scenes=new WeakMap<HTMLCanvasElement,Scene>();
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
const eventName="pe-optical-field-change";
const reduceTransparency=()=>window.matchMedia("(prefers-reduced-transparency: reduce)").matches||window.matchMedia("(prefers-contrast: more)").matches;

export function OpticalField({curated}:{curated:boolean}){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const canvas=ref.current,root=canvas?.parentElement;
  if(!canvas||!root)return;
  const ctx=canvas.getContext("2d",{willReadFrequently:true});if(!ctx)return;
  let frame=0;
  function draw(){
   if(!canvas||!root||!ctx)return;
   if(reduceTransparency()){scenes.delete(canvas);root.dispatchEvent(new Event(eventName));return;}
   const box=root.getBoundingClientRect(),w=box.width,h=box.height;
   if(w<1||h<1)return;
   const scale=Math.min(1,1300/w,1000/h);
   canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));
   ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
   ctx.fillStyle="#fcfdfb";ctx.fillRect(0,0,w,h);
   const prompt=root.querySelector(".pe-prompt")?.getBoundingClientRect();
   const cx=prompt?prompt.left-box.left+prompt.width*.5:w*.5;
   const cy=prompt?prompt.top-box.top+prompt.height*.5:h*.43;
   // Ambient color lives in the content layer, not in the glass itself.
   const r=Math.max(180,Math.min(w*.36,h*.57));
   const halo=(x:number,y:number,radius:number,color:string)=>{
    const g=ctx.createRadialGradient(x,y,0,x,y,radius);g.addColorStop(0,color);g.addColorStop(1,"rgba(255,255,255,0)");ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
   };
   if(!curated){
    halo(cx-r*.64,cy+r*.15,r*1.3,"rgba(168,211,187,.46)");
    halo(cx+r*.78,cy-r*.04,r*1.3,"rgba(201,244,117,.43)");
    // A pair of soft curved light boundaries makes actual edge displacement visible.
    const g=ctx.createLinearGradient(cx-r,cy,cx+r,cy);
    g.addColorStop(0,"rgba(112,174,152,0)");
    g.addColorStop(.23,"rgba(112,174,152,.38)");
    g.addColorStop(.55,"rgba(255,255,255,.85)");
    g.addColorStop(.8,"rgba(167,211,70,.39)");
    g.addColorStop(1,"rgba(167,211,70,0)");
    ctx.strokeStyle=g;ctx.lineWidth=2.4;ctx.beginPath();
    ctx.moveTo(cx-r*1.65,cy+r*.35);ctx.bezierCurveTo(cx-r*.55,cy-r*.75,cx+r*.13,cy+r*.71,cx+r*1.65,cy-r*.27);ctx.stroke();
    ctx.strokeStyle="rgba(255,255,255,.64)";ctx.lineWidth=5;ctx.beginPath();
    ctx.moveTo(cx-r*1.4,cy+r*.48);ctx.bezierCurveTo(cx-r*.43,cy-r*.52,cx+r*.28,cy+r*.62,cx+r*1.4,cy-r*.12);ctx.stroke();
   }else{
    halo(w*.78,cy,Math.max(180,w*.43),"rgba(195,230,156,.26)");
    halo(w*.17,cy,Math.max(160,w*.32),"rgba(175,211,199,.22)");
   }
   scenes.set(canvas,{pixels:ctx.getImageData(0,0,canvas.width,canvas.height)});
   root.dispatchEvent(new Event(eventName));
  }
  const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(draw);};
  const observer=new ResizeObserver(schedule);observer.observe(root);
  const prompt=root.querySelector(".pe-prompt");if(prompt)observer.observe(prompt);
  const contrast=window.matchMedia("(prefers-contrast: more)"),transparency=window.matchMedia("(prefers-reduced-transparency: reduce)");
  contrast.addEventListener("change",schedule);transparency.addEventListener("change",schedule);
  window.addEventListener("resize",schedule);schedule();
  return()=>{cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener("resize",schedule);contrast.removeEventListener("change",schedule);transparency.removeEventListener("change",schedule);scenes.delete(canvas);};
 },[curated]);
 return <canvas ref={ref} className="pe-optical-field" aria-hidden="true"/>;
}

// Rounded-rectangle signed distance and inward/outward normal. Refraction is
// strongest near the curved edge, leaving text at the center readable.
export function OpticalLens({curated}:{curated:boolean}){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const canvas=ref.current,parent=canvas?.parentElement,root=parent?.closest(".pe-root");
  if(!canvas||!parent||!root)return;
  const ctx=canvas.getContext("2d");if(!ctx)return;
  let frame=0,pointerX=-10000,pointerY=-10000,pressed=false;
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
  const render=()=>{
   if(reduceTransparency()){parent.removeAttribute("data-optical-ready");return;}
   const field=root.querySelector<HTMLCanvasElement>(".pe-optical-field"),scene=field&&scenes.get(field);
   if(!field||!scene)return;
   const b=canvas.getBoundingClientRect(),f=field.getBoundingClientRect();
   const w=b.width,h=b.height;if(w<2||h<2||f.width<1||f.height<1)return;
   const scale=Math.min(1.2,1000/w,180/h);
   const pw=Math.max(1,Math.round(w*scale)),ph=Math.max(1,Math.round(h*scale));
   if(canvas.width!==pw)canvas.width=pw;if(canvas.height!==ph)canvas.height=ph;
   const output=ctx.createImageData(pw,ph),dest=output.data;
   const src=scene.pixels.data,sw=scene.pixels.width,sh=scene.pixels.height;
   const radius=Math.min(h*.5,curated?25:34,w*.5),edge=Math.min(h*.45,22);
   const sx=sw/f.width,sy=sh/f.height,offX=b.left-f.left,offY=b.top-f.top;
   for(let y=0;y<ph;y++)for(let x=0;x<pw;x++){
    const px=(x+.5)*w/pw,py=(y+.5)*h/ph,dx=px-w/2,dy=py-h/2;
    const qx=Math.abs(dx)-(w/2-radius),qy=Math.abs(dy)-(h/2-radius);
    const ax=Math.max(qx,0),ay=Math.max(qy,0),len=Math.hypot(ax,ay);
    const d=len+Math.min(Math.max(qx,qy),0)-radius;
    if(d>.6)continue;
    const depth=Math.max(0,-d);
    let nx=0,ny=0;
    if(len>.0001){nx=ax/len*Math.sign(dx);ny=ay/len*Math.sign(dy);}
    else if(qx>qy)nx=Math.sign(dx);else ny=Math.sign(dy);
    const rim=clamp(1-depth/edge,0,1);
    const bend=(pressed?32:25)*rim*rim*(.65+.35*Math.sin(rim*Math.PI*.5));
    const u=clamp((offX+px-nx*bend-dx*.025)*sx,0,sw-1),v=clamp((offY+py-ny*bend-dy*.055)*sy,0,sh-1);
    const ix=Math.floor(u),iy=Math.floor(v),fx=u-ix,fy=v-iy;
    const a=(iy*sw+ix)*4,bx=(iy*sw+Math.min(ix+1,sw-1))*4,c=(Math.min(iy+1,sh-1)*sw+ix)*4,e=(Math.min(iy+1,sh-1)*sw+Math.min(ix+1,sw-1))*4;
    const light=Math.exp(-Math.hypot(px-pointerX,py-pointerY)/Math.max(22,h*1.15));
    const spec=Math.pow(rim,5)*Math.max(0,-ny*.8-nx*.35)*.65+light*rim*.35;
    const dark=Math.pow(rim,7)*Math.max(0,ny*.7+nx*.25)*.13;
    const tint=.15+spec;
    const k=(y*pw+x)*4;
    for(let ch=0;ch<3;ch++){
     const sample=(src[a+ch]*(1-fx)+src[bx+ch]*fx)*(1-fy)+(src[c+ch]*(1-fx)+src[e+ch]*fx)*fy;
     dest[k+ch]=clamp((sample*(1-tint)+255*tint)*(1-dark),0,255);
    }
    dest[k+3]=Math.round(255*clamp((.6-d)*1.5,0,1));
   }
   ctx.putImageData(output,0,0);parent.setAttribute("data-optical-ready","true");
  };
  const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(render);};
  const move=(e:PointerEvent)=>{if(reduced.matches)return;const r=canvas.getBoundingClientRect();pointerX=e.clientX-r.left;pointerY=e.clientY-r.top;schedule();};
  const leave=()=>{pointerX=-10000;pointerY=-10000;pressed=false;schedule();};
  const down=(e:PointerEvent)=>{if(reduced.matches)return;pressed=true;move(e);};
  const up=()=>{pressed=false;schedule();};
  const ro=new ResizeObserver(schedule);ro.observe(parent);
  root.addEventListener(eventName,schedule);parent.addEventListener("pointermove",move);parent.addEventListener("pointerleave",leave);parent.addEventListener("pointerdown",down);window.addEventListener("pointerup",up);window.addEventListener("pointercancel",up);window.addEventListener("scroll",schedule,true);
  schedule();
  return()=>{cancelAnimationFrame(frame);ro.disconnect();root.removeEventListener(eventName,schedule);parent.removeEventListener("pointermove",move);parent.removeEventListener("pointerleave",leave);parent.removeEventListener("pointerdown",down);window.removeEventListener("pointerup",up);window.removeEventListener("pointercancel",up);window.removeEventListener("scroll",schedule,true);parent.removeAttribute("data-optical-ready");};
 },[curated]);
 return <canvas ref={ref} className="pe-optical-lens" aria-hidden="true"/>;
}
