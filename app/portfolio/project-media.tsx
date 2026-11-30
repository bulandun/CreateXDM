"use client";
import {useEffect,useState} from "react";
import Image from "next/image";
import {motion,useReducedMotion} from "framer-motion";
import type {Project} from "./intent-engine.mjs";

type Visual={src:string;alt:string;caption:string};
const elder=(path:string)=>"https://res.cloudinary.com/gz176tbz/image/upload/f_auto,q_auto,w_1000/"+path;
const gallery:Record<string,Visual[]>={
 designxdm:[{"src":"/portfolio/Screenshot%202026-11-29%20at%2017.16.35.png","alt":"DesignXDM GPT — visual ideation assistant","caption":"DesignXDM GPT — visual ideation assistant"},{"src":"/portfolio/Screenshot%202026-11-29%20at%2017.31.37.png","alt":"ChatGPT integration — EV design exploration","caption":"ChatGPT integration — EV design exploration"},{"src":"/portfolio/adobe.design.product.png","alt":"Adobe Express — Football Shirt Designer","caption":"Adobe Express — Football Shirt Designer"},{"src":"/portfolio/adobe.design.product2.png","alt":"Aura Labs — AI social graphics","caption":"Aura Labs — AI social graphics"}],
 unblank:[
  {src:"/hackathon/01.png",alt:"Growth and Friendship student football shirt design",caption:"Growth & Friendship / Student design"},
  {src:"/hackathon/m01.png",alt:"Student research mood board for the Growth and Friendship football shirt",caption:"Research and visual ideation / Student mood board"},
  {src:"/hackathon/06.png",alt:"Ivy and Bravery student football shirt design",caption:"Ivy & Bravery / Student design"},
  {src:"/hackathon/10.png",alt:"Nature Patterns and Heritage student football shirt design",caption:"Nature Patterns & Heritage / Student design"}
 ],
 eldernight:[
  {src:elder("v1793311633/eldernight/starless-fleet.png"),alt:"Eldernight Starless Fleet artwork",caption:"Starless Fleet / Eldernight"},
  {src:elder("v1794175698/eldernight/eldernight/crimson-cathedral.png"),alt:"Eldernight Crimson Cathedral artwork",caption:"Crimson Cathedral / Eldernight"},
  {src:elder("v1793311788/eldernight/starless-memory.png"),alt:"Eldernight Starless Memory artwork",caption:"Starless Memory / Eldernight"}
 ]
};
export function hasVisual(p:Project,available:string[]){return !!(p.video||(p.asset&&available.includes(p.asset))||p.fallback||gallery[p.id]?.length);}
export default function ProjectMedia({project,available,detail,onExplore}:{project:Project;available:string[];detail:string;onExplore:()=>void}){
 const reduced=useReducedMotion();
 const [position,setPosition]=useState(0);
 const [expanded,setExpanded]=useState(false);
 useEffect(()=>{if(!expanded)return;const close=(e:KeyboardEvent)=>{if(e.key==="Escape")setExpanded(false);};window.addEventListener("keydown",close);return()=>window.removeEventListener("keydown",close);},[expanded]);
 const [failed,setFailed]=useState<string[]>([]);
 const uploaded=project.asset&&available.includes(project.asset)?[{src:project.asset,alt:project.title+" website screenshot",caption:project.title+" / Website"}]:[];
 const extras=gallery[project.id]||[];
 const preferred=detail==="role"||detail==="technology"?[...extras.slice(1),...uploaded,...extras.slice(0,1)]:detail==="results"&&project.id==="unblank"?[extras[2],extras[3],...uploaded,...extras.slice(0,2)].filter(Boolean):[...uploaded,...extras];
 const visuals=preferred.filter((v,i,all)=>all.findIndex(x=>x.src===v.src)===i&&!failed.includes(v.src));
 const item=visuals[position%Math.max(visuals.length,1)];
 if(project.video)return <motion.div initial={reduced?false:{opacity:0}} animate={{opacity:1}}><video src={project.video} controls preload="metadata" playsInline className="aspect-video w-full rounded-sm bg-black" aria-label="Creative technology showreel"/><p className="mt-2 text-xs text-[#746a66]">Creative technology / Showreel</p></motion.div>;
 if(!item)return null;
 return <figure className="m-0 min-w-0">
  <motion.button type="button" onClick={()=>{setExpanded(v=>!v);if(!expanded)onExplore();}} aria-expanded={expanded} aria-label={(expanded?"Reduce":"Explore")+" image: "+item.alt} layout={!reduced} key={item.src} initial={reduced?false:{opacity:0,scale:0.985}} animate={{opacity:1,scale:1}} transition={{duration:reduced?0:0.35}} className="group relative block aspect-[16/11] w-full cursor-pointer overflow-hidden rounded-sm bg-[#eee7e1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9e365b]">
   <Image src={item.src} alt={item.alt} fill unoptimized={item.src.startsWith("https://")} sizes="(max-width: 640px) 90vw, 480px" className="object-contain transition-transform duration-500 motion-reduce:transition-none motion-safe:group-hover:scale-[1.025]" onError={()=>{setFailed(f=>[...f,item.src]);setPosition(0);}}/>
   <span className="absolute bottom-3 right-3 rounded-full bg-[#faf5ef]/95 px-2.5 py-1 text-xs text-[#9e365b]" aria-hidden="true">{expanded?"−":"+"}</span>
  </motion.button>
  <figcaption className="mt-3 flex items-start justify-between gap-3 text-xs leading-relaxed text-[#746a66]"><span>{item.caption}</span>{visuals.length>1&&<button type="button" onClick={()=>{setPosition(n=>n+1);onExplore();}} aria-label="Show next project image" className="shrink-0 font-medium text-[#9e365b] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#9e365b]">{position%visuals.length+1}/{visuals.length} →</button>}</figcaption>
 {expanded&&<motion.div initial={reduced?false:{opacity:0,y:5}} animate={{opacity:1,y:0}} className="mt-4 border-l border-[#cb8da3] pl-4"><p className="text-sm font-medium text-[#514846]">{item.alt}</p><p className="mt-2 text-sm leading-relaxed text-[#655e5c]">{detail==="role"?project.process:detail==="technology"?project.tech:detail==="results"?project.evidence:project.overview}</p><button type="button" onClick={()=>setExpanded(false)} className="mt-3 text-xs text-[#9e365b] underline underline-offset-4">Close image context</button></motion.div>}
 </figure>;
}
