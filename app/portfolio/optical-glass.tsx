"use client";
import {useEffect,useRef} from "react";

// Sample the actual artwork, not a simulated background. Remote images that
// cannot be read by Canvas retain the CSS glass fallback.
export function ArtworkLens({active}:{active:boolean}){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const canvas=ref.current,caption=canvas?.parentElement,tile=caption?.parentElement;
  if(!canvas||!caption||!tile||!active)return;
  const stage=tile.querySelector(".pe-artwork-stage");
  const ctx=canvas.getContext("2d");
  const source=document.createElement("canvas");
  const sc=source.getContext("2d",{willReadFrequently:true});
  if(!stage||!ctx||!sc)return;
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
  const contrast=window.matchMedia("(prefers-contrast: more)");
  const transparency=window.matchMedia("(prefers-reduced-transparency: reduce)");
  let frame=0,pointerX=-1000,pointerY=-1000;
  const clamp=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,v));
  const render=()=>{
   if(contrast.matches||transparency.matches){caption.removeAttribute("data-lens-ready");return;}
   const img=stage.querySelector("img");
   if(!img||!img.complete||!img.naturalWidth){caption.removeAttribute("data-lens-ready");return;}
   const rect=img.getBoundingClientRect(),lens=canvas.getBoundingClientRect();
   if(rect.width<1||rect.height<1||lens.width<1||lens.height<1)return;
   const scale=Math.min(1,850/rect.width,650/rect.height);
   source.width=Math.max(1,Math.round(rect.width*scale));
   source.height=Math.max(1,Math.round(rect.height*scale));
   const style=getComputedStyle(img),fit=style.objectFit;
   const ratio=fit==="cover"?Math.max(rect.width/img.naturalWidth,rect.height/img.naturalHeight):Math.min(rect.width/img.naturalWidth,rect.height/img.naturalHeight);
   const dw=fit==="fill"?rect.width:img.naturalWidth*ratio,dh=fit==="fill"?rect.height:img.naturalHeight*ratio;
   const position=style.objectPosition.split(/\s+/);
   const pos=(value:string|undefined,space:number)=>value?.endsWith("%")?space*parseFloat(value)/100:value?.endsWith("px")?parseFloat(value):space*.5;
   let scene:ImageData;
   try{
    sc.fillStyle="#f5f6f5";sc.fillRect(0,0,source.width,source.height);
    sc.drawImage(img,pos(position[0],rect.width-dw)*scale,pos(position[1],rect.height-dh)*scale,dw*scale,dh*scale);
    scene=sc.getImageData(0,0,source.width,source.height);
   }catch{caption.removeAttribute("data-lens-ready");return;}
   const w=Math.max(1,Math.round(lens.width)),h=Math.max(1,Math.round(lens.height));
   canvas.width=w;canvas.height=h;
   const out=ctx.createImageData(w,h),src=scene.data,sw=scene.width,sh=scene.height;
   const radius=Math.min(h/2,w/2),edge=Math.min(h*.27,10);
   const sx=sw/rect.width,sy=sh/rect.height;
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const dx=x+.5-w/2,dy=y+.5-h/2;
    const qx=Math.abs(dx)-(w/2-radius),qy=Math.abs(dy)-(h/2-radius);
    const ax=Math.max(qx,0),ay=Math.max(qy,0),len=Math.hypot(ax,ay);
    const d=len+Math.min(Math.max(qx,qy),0)-radius;
    if(d>.5)continue;
    let nx=0,ny=0;
    if(len>.0001){nx=ax/len*Math.sign(dx);ny=ay/len*Math.sign(dy);}
    else if(qx>qy)nx=Math.sign(dx);else ny=Math.sign(dy);
    const rim=clamp(1-Math.max(0,-d)/edge,0,1);
    const bend=18*rim*rim;
    const u=clamp((lens.left-rect.left+(x+.5)*lens.width/w-nx*bend)*sx,0,sw-1);
    const v=clamp((lens.top-rect.top+(y+.5)*lens.height/h-ny*bend)*sy,0,sh-1);
    const ix=Math.floor(u),iy=Math.floor(v),fx=u-ix,fy=v-iy;
    const a=(iy*sw+ix)*4,b=(iy*sw+Math.min(ix+1,sw-1))*4,c=(Math.min(iy+1,sh-1)*sw+ix)*4,e=(Math.min(iy+1,sh-1)*sw+Math.min(ix+1,sw-1))*4;
    const light=Math.exp(-Math.hypot(x-pointerX,y-pointerY)/35);
    const glint=Math.pow(rim,10)*(.18+.4*Math.max(0,-ny*.7-nx*.3)+.3*light);
    // Clear edges transmit more of the artwork; a light central veil keeps
    // the caption readable. No dark bevel or painted metallic rim.
    const tint=clamp(.80*(1-rim*rim)+glint,0,.95);
    const k=(y*w+x)*4;
    for(let ch=0;ch<3;ch++){
     const sample=(src[a+ch]*(1-fx)+src[b+ch]*fx)*(1-fy)+(src[c+ch]*(1-fx)+src[e+ch]*fx)*fy;
     out.data[k+ch]=sample*(1-tint)+255*tint;
    }
    out.data[k+3]=Math.round(255*clamp((.5-d)*1.5,0,1));
   }
   ctx.putImageData(out,0,0);caption.setAttribute("data-lens-ready","true");
  };
  const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(render);};
  const move=(e:PointerEvent)=>{if(reduced.matches)return;const r=canvas.getBoundingClientRect();pointerX=e.clientX-r.left;pointerY=e.clientY-r.top;schedule();};
  const leave=()=>{pointerX=-1000;pointerY=-1000;schedule();};
  const observer=new ResizeObserver(schedule);observer.observe(stage);observer.observe(caption);
  stage.addEventListener("load",schedule,true);
  tile.addEventListener("pointermove",move);tile.addEventListener("pointerleave",leave);
  contrast.addEventListener("change",schedule);transparency.addEventListener("change",schedule);
  schedule();
  return()=>{cancelAnimationFrame(frame);observer.disconnect();stage.removeEventListener("load",schedule,true);tile.removeEventListener("pointermove",move);tile.removeEventListener("pointerleave",leave);contrast.removeEventListener("change",schedule);transparency.removeEventListener("change",schedule);caption.removeAttribute("data-lens-ready");};
 },[active]);
 return <canvas ref={ref} className="pe-artwork-lens" aria-hidden="true"/>;
}
