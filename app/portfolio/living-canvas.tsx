"use client";
import {useEffect,useRef,useState,type KeyboardEvent} from "react";
import {motion,AnimatePresence,useReducedMotion,type PanInfo} from "framer-motion";
import Image from "next/image";
import {getConcept,candidatesFor,suggestConcepts} from "./canvas-engine.mjs";
import {getProject,type Project} from "./intent-engine.mjs";
import ProjectMedia,{hasVisual} from "./project-media";
import AdaptivePortfolio from "./adaptive-portfolio";

type Snapshot={ids:string[];dismissed:string[];pinned:string;key:string;suggestions:string[];depth:number;source:"local"|"gemini"};
const initial:Snapshot={ids:[],dismissed:[],pinned:"",key:"",suggestions:["designxdm","unblank","eldernight"],depth:0,source:"local"};
const quiet="text-xs font-medium text-[#716660] hover:text-[#9e365b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9e365b]";
const pink="text-sm font-medium text-[#9e365b] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9e365b]";
const ink="#9e365b";
const covers:Record<string,{src:string;alt:string}>={designxdm:{src:"https://www.designxdm.com/images/aboutPage/grid.png",alt:"DesignXDM visual reference collection"},unblank:{src:"/hackathon/01.png",alt:"Student-designed football shirt from the Wychwood School hackathon"},eldernight:{src:"https://res.cloudinary.com/gz176tbz/image/upload/f_auto,q_auto,w_640/v1793311633/eldernight/starless-fleet.png",alt:"Eldernight Starless Fleet artwork"}};
function Fragment({p,available}:{p:Project;available:string[]}){
 const [failed,setFailed]=useState(false);
 const cover=p.asset&&available.includes(p.asset)?{src:p.asset,alt:p.title+" website screenshot"}:covers[p.id];
 return <div className="relative aspect-[4/3] overflow-hidden bg-[#eee5db]">
  {cover&&!failed?<Image src={cover.src} alt={cover.alt} fill unoptimized={cover.src.startsWith("https://")} sizes="(max-width: 640px) 33vw, 260px" className="pointer-events-none object-cover transition-transform duration-500 motion-reduce:transition-none motion-safe:group-hover:scale-[1.04]" onError={()=>setFailed(true)} draggable={false}/>:p.video?<video src={p.video+"#t=1"} muted preload="metadata" playsInline className="pointer-events-none h-full w-full object-cover"/>:<div className="flex h-full flex-col justify-between p-3 sm:p-5"><span className="text-[9px] uppercase tracking-[.12em] text-[#806c64]">Project fragment</span><span className="text-[clamp(.8rem,2.4vw,1.35rem)] font-normal leading-tight tracking-tight text-[#493c37]">{p.headline}</span><span className="text-[10px] text-[#9e365b]">↗</span></div>}
 </div>;
}
export default function LivingCanvas({availableImages}:{availableImages:string[]}){
 const [welcome,setWelcome]=useState(true),[fallback,setFallback]=useState(false);
 const [state,setState]=useState<Snapshot>(initial),[history,setHistory]=useState<Snapshot[]>([]);
 const [dragging,setDragging]=useState(""),[target,setTarget]=useState(""),[busy,setBusy]=useState(false),[announce,setAnnounce]=useState("");
 const [tutorial,setTutorial]=useState(true),[help,setHelp]=useState(false),[cycle,setCycle]=useState(0);
 const reduced=useReducedMotion();
 const aside=useRef<HTMLDivElement>(null),exhibit=useRef<HTMLElement>(null);
 const nodes=useRef<Record<string,HTMLElement|null>>({});
 const request=useRef<AbortController|null>(null),seq=useRef(0),lastDrag=useRef(0),lastZoom=useRef(0);
 const candidates=candidatesFor(state.ids,state.pinned);
 const result=candidates.find(c=>c.key===state.key)||candidates[0];
 const lead=getProject(result?.lead||state.ids[0]||state.pinned);
 const other=getProject(result?.other||state.ids[1]||"");
 const bridge=getProject(result?.bridge||"");
 const visible=Array.from(new Set([...state.ids,...state.suggestions,...suggestConcepts(state.ids,state.dismissed)])).filter(id=>!state.dismissed.includes(id)).slice(0,3);
 const transition={duration:reduced?0:.38};
 useEffect(()=>{const t=setTimeout(()=>setWelcome(false),window.matchMedia("(prefers-reduced-motion: reduce)").matches?0:1050);return()=>clearTimeout(t);},[]);
 useEffect(()=>()=>request.current?.abort(),[]);
 useEffect(()=>{
  const el=exhibit.current;if(!el)return;
  const wheel=(e:WheelEvent)=>{if(!e.altKey)return;e.preventDefault();if(Date.now()-lastZoom.current<240)return;lastZoom.current=Date.now();setState(s=>({...s,depth:Math.max(0,Math.min(2,s.depth+(e.deltaY>0?1:-1)))}));};
  el.addEventListener("wheel",wheel,{passive:false});return()=>el.removeEventListener("wheel",wheel);
 },[lead?.id,other?.id,fallback,welcome]);
 function stop(){seq.current++;request.current?.abort();setBusy(false);}
 function commit(next:Snapshot){setHistory(h=>[...h,state]);setState(next);}
 function reset(){stop();setState(initial);setHistory([]);setCycle(0);setTutorial(true);setAnnounce("Canvas reset");}
 function undo(){stop();if(!history.length)return;setState(history[history.length-1]);setHistory(h=>h.slice(0,-1));setAnnounce("Previous composition restored");}
 function compose(input:string[]){
  setTutorial(false);stop();
  const ids=Array.from(new Set(state.pinned?[state.pinned,...input.filter(id=>id!==state.pinned)]:input)).slice(0,2);
  const choices=candidatesFor(ids,state.pinned);const suggestions=suggestConcepts(ids,state.dismissed).slice(0,2);
  commit({...state,ids,key:choices[0]?.key||"",suggestions,depth:0,source:"local"});
  setAnnounce(ids.length===2?"Connecting "+ids.map(id=>getConcept(id)?.label).join(" and "):"Exploring "+getConcept(ids[0])?.label);
  if(!choices.length)return;
  const controller=new AbortController();request.current=controller;const ticket=seq.current;setBusy(true);
  const timeout=setTimeout(()=>controller.abort(),6000);
  fetch("/portfolio/api/canvas",{method:"POST",headers:{"Content-Type":"application/json"},signal:controller.signal,body:JSON.stringify({ids,pinned:state.pinned,dismissed:state.dismissed})}).then(r=>r.ok?r.json():null).then(r=>{
   if(seq.current!==ticket||!r)return;
   const choice=choices.find(c=>c.key===r.key);if(!choice)return;
   const next=Array.isArray(r.suggestions)?r.suggestions.filter((id:string)=>getConcept(id)&&!ids.includes(id)&&!state.dismissed.includes(id)).slice(0,2):suggestions;
   setState(s=>({...s,key:choice.key,suggestions:next,source:r.source==="gemini"?"gemini":"local"}));
   setAnnounce((r.source==="gemini"?"Gemini selected: ":"Curated selection: ")+choice.label);
  }).catch(()=>{}).finally(()=>{clearTimeout(timeout);if(seq.current===ticket)setBusy(false);});
 }
 function focus(id:string){if(Date.now()-lastDrag.current<220)return;if(state.ids.includes(id)){if(state.ids.length===2&&!state.pinned)compose([id]);else zoom(state.depth===2?0:state.depth+1);return;}compose(state.ids.length?[state.ids[0],id]:[id]);}
 function dismiss(id:string){if(state.pinned===id){setAnnounce("Unpin this project before setting it aside");return;}stop();setTutorial(false);const dismissed=Array.from(new Set([...state.dismissed,id]));const ids=state.ids.filter(x=>x!==id);const next=candidatesFor(ids,state.pinned);commit({...state,ids,dismissed,key:next[0]?.key||"",suggestions:suggestConcepts(ids,dismissed),source:"local"});setAnnounce(getConcept(id)?.label+" set aside");}
 function rotate(){stop();setTutorial(false);const pool=suggestConcepts(state.ids,state.dismissed);const offset=(cycle+1)%Math.max(pool.length,1);setCycle(offset);commit({...state,suggestions:[...pool.slice(offset),...pool.slice(0,offset)]});}
 function hit(el:HTMLElement|null,x:number,y:number){if(!el)return false;const r=el.getBoundingClientRect();return x>=r.left-12&&x<=r.right+12&&y>=r.top-12&&y<=r.bottom+12;}
 function hoverTarget(id:string,info:PanInfo){const x=info.point.x-window.scrollX,y=info.point.y-window.scrollY;return hit(aside.current,x,y)?"aside":Object.keys(nodes.current).find(k=>k!==id&&hit(nodes.current[k],x,y))||"";}
 function endDrag(id:string,info:PanInfo){const dest=hoverTarget(id,info);setDragging("");setTarget("");if(Math.hypot(info.offset.x,info.offset.y)<8)return;lastDrag.current=Date.now();if(dest==="aside"){dismiss(id);return;}if(dest)compose([dest,id]);else compose([id]);}
 function togglePin(){if(!lead)return;stop();commit({...state,pinned:state.pinned?"":lead.id});setAnnounce(state.pinned?"Project unpinned":"Project pinned");}
 function zoom(value:number){setState(s=>({...s,depth:Math.max(0,Math.min(2,value))}));}
 function keyZoom(e:KeyboardEvent<HTMLElement>){if(e.target!==e.currentTarget)return;if(e.key==="+"||e.key==="="){e.preventDefault();zoom(state.depth+1);}if(e.key==="-"){e.preventDefault();zoom(state.depth-1);}}
 if(fallback)return <div><div className="mx-auto max-w-[1050px] px-6 pt-5"><button onClick={()=>setFallback(false)} className={pink}>← Return to exhibition</button></div><AdaptivePortfolio availableImages={availableImages}/></div>;
 return <div className="mx-auto flex min-h-[100svh] max-w-[1120px] flex-col px-5 sm:px-12" style={{fontFamily:'"Sofia Pro","Avenir Next","Helvetica Neue",Arial,sans-serif'}}>
 <AnimatePresence mode="wait" initial={false}>
 {welcome?<motion.div key="welcome" exit={{opacity:0}} transition={transition} className="flex flex-1 items-center justify-center"><motion.button initial={reduced?false:{opacity:0,y:6}} animate={{opacity:1,y:0}} onClick={()=>setWelcome(false)} className="text-center text-[clamp(2rem,5.5vw,4rem)] font-normal tracking-[-.04em]">Welcome to my portfolio<span style={{color:ink}}>.</span></motion.button></motion.div>:
 <motion.div key="canvas" initial={reduced?false:{opacity:0}} animate={{opacity:1}} className="flex flex-1 flex-col">
  <header className="flex items-center justify-between gap-3 py-5"><div className="flex gap-4">{history.length>0&&<button onClick={undo} className={quiet}>↶ Undo</button>}{history.length>0&&<button onClick={reset} className={quiet}>Start again</button>}</div><button onClick={()=>{stop();setFallback(true);}} className={quiet}>All work & about ↗</button></header>
  <div className={"relative flex flex-col items-center "+(state.ids.length?"pt-2 sm:pt-4":"flex-1 justify-center pb-8")}>
   <motion.h1 layout={!reduced} className={"text-center font-normal tracking-[-.04em] "+(state.ids.length?"text-xl sm:text-2xl":"text-[clamp(2.5rem,6vw,4.7rem)]")}>{state.ids.length?"Make a connection":"Explore my creative world"}<span style={{color:ink}}>.</span></motion.h1>
   <p className="mt-2 text-center text-sm text-[#716660]">{state.ids.length?"Bring another project into the story.":"Explore a piece of work, or bring two together."}</p>
   <div className={"relative mx-auto w-full max-w-[760px] "+(state.ids.length?"mt-5":"mt-9")}>
    <div className="grid grid-cols-3 items-start gap-3 sm:gap-6">
     {visible.map((id,i)=>{const p=getProject(id)!;const active=state.ids.includes(id);return <motion.button key={id} type="button" ref={el=>{nodes.current[id]=el;}} layout={!reduced} drag dragMomentum={false} dragSnapToOrigin onDragStart={()=>{setTutorial(false);setDragging(id);}} onDrag={(_,info)=>setTarget(hoverTarget(id,info))} onDragEnd={(_,info)=>endDrag(id,info)} onClick={()=>{setTutorial(false);focus(id);}} aria-pressed={active} aria-label={"Explore "+p.title+(active?", selected":"")} whileHover={reduced?undefined:{y:-4}} whileDrag={{scale:1.06,zIndex:30}} initial={reduced?false:{opacity:0,y:10}} animate={{opacity:dragging&&dragging!==id&&target!==id?0.6:1,y:0}} transition={transition} className={"group relative min-w-0 touch-none select-none border bg-[#faf6f0] text-left outline-none focus-visible:ring-2 focus-visible:ring-[#9e365b] "+(active||target===id?"border-[#b66c89]":"border-transparent")}>
      <Fragment key={id} p={p} available={availableImages}/><span className="block px-1 py-2 text-[clamp(.7rem,2vw,1.05rem)] leading-tight tracking-tight sm:px-2">{p.title}{state.pinned===id&&<span className="ml-1 text-[#9e365b]">•</span>}</span><span className="hidden px-2 pb-2 text-[10px] leading-tight text-[#716660] sm:block">{p.kind}</span>
     </motion.button>;})}
    </div>
    {tutorial&&!state.ids.length&&<motion.div initial={reduced?false:{opacity:0}} animate={{opacity:1}} className="pointer-events-none mt-3 flex flex-col items-center">
      <svg viewBox="0 0 300 52" className="h-11 w-full max-w-[380px]" aria-hidden="true"><path d="M40 5 Q80 46 150 32 Q220 46 260 5" fill="none" stroke="#c99aaa" strokeDasharray="3 5"/><motion.circle cx="40" cy="5" r="5" fill="#9e365b" animate={reduced?{cx:150,cy:32}:{cx:[40,90,150],cy:[5,40,32],opacity:[0,1,1]}} transition={{duration:1.7,repeat:reduced?0:1,repeatDelay:.65}}/><motion.circle cx="260" cy="5" r="5" fill="#9e365b" animate={reduced?{cx:150,cy:32}:{cx:[260,210,150],cy:[5,40,32],opacity:[0,1,1]}} transition={{duration:1.7,repeat:reduced?0:1,repeatDelay:.65}}/></svg>
      <p className="text-xs text-[#9e365b]">Drag one image onto another to discover what connects them.</p>
    </motion.div>}
    {state.ids.length>0&&<div aria-hidden="true" className="relative mx-auto mt-3 flex h-7 max-w-[420px] justify-center">
     {state.ids.length===2&&<svg viewBox="0 0 300 28" className="h-7 w-full"><motion.path d="M25 0 Q150 50 275 0" fill="none" stroke="#b66c89" strokeWidth="1.2" initial={reduced?false:{pathLength:0}} animate={{pathLength:1}} transition={{duration:reduced?0:.6}}/>{busy&&<motion.circle cx="150" cy="25" r="3" fill="#9e365b" animate={reduced?{opacity:1}:{opacity:[.3,1,.3]}} transition={{duration:.9,repeat:reduced?0:Infinity}}/>}</svg>}
    </div>}
    <div className="mt-2 flex items-center justify-center gap-5"><button onClick={rotate} className={quiet}>Different work ↻</button><button onClick={()=>setHelp(v=>!v)} aria-expanded={help} className={quiet}>How to explore</button></div>
    {help&&<p className="mx-auto mt-3 max-w-sm text-center text-xs leading-relaxed text-[#716660]">Tap one project to explore it. Tap a second or drag two images together to reveal a connection. Drag to Set aside to remove an image. Use the detail slider or Alt + scroll over the exhibit for deeper information.</p>}
    <div ref={aside} className={"mx-auto mt-2 flex min-h-[32px] w-[150px] items-center justify-center rounded-full border text-xs "+(dragging?"border-dashed border-[#d1b9b1] text-[#716660]":"border-transparent text-transparent")+(target==="aside"?" bg-[#f0dce3]":"")} aria-hidden="true">Set aside</div>
   </div>
  </div>
  <div role="status" aria-live="polite" className="sr-only">{announce}</div>
  {state.ids.length>0&&<motion.section ref={exhibit} tabIndex={0} onKeyDown={keyZoom} layout={!reduced} className="mx-auto w-full max-w-[850px] pb-10 outline-none focus-visible:ring-2 focus-visible:ring-[#9e365b]">
   <AnimatePresence mode="wait" initial={false}>
    <motion.div key={(result?.key||state.ids.join(":"))+":"+state.depth} initial={reduced?false:{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={reduced?{opacity:1}:{opacity:0,y:-4}} transition={transition}>
     {other&&<div className="mb-7 text-center"><p className="text-[10px] uppercase tracking-[.16em] text-[#9e365b]">A connection across my work</p><h2 className="mt-2 text-[clamp(1.65rem,4vw,3rem)] leading-tight tracking-[-.04em]">{result?.label||"Two different creative directions"}<span style={{color:ink}}>.</span></h2><p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#716660]">{result?.reason||"There is no documented connection between these projects in the current portfolio. Explore each on its own, or choose a different pairing."}</p>{bridge&&<button onClick={()=>compose([bridge.id])} className={pink+" mt-3"}>Explore the connecting project: {bridge.title} ↗</button>}</div>}
     {lead&&<div className={"grid gap-7 "+(other?"sm:grid-cols-2":"mx-auto max-w-[680px]")}>
      {[lead,...(other?[other]:[])].map(p=><motion.article layout={!reduced} key={p.id} className="min-w-0">
       {!other&&hasVisual(p,availableImages)&&<ProjectMedia key={p.id+":"+state.depth} project={p} available={availableImages} detail={state.depth===0?"overview":state.depth===1?"role":"results"} onExplore={()=>zoom(Math.min(2,state.depth+1))}/>}
       <p className="mt-3 text-[10px] uppercase tracking-wider text-[#9e365b]">{p.kind}</p>
       <h3 className="mt-2 text-[clamp(1.5rem,4vw,2.6rem)] leading-tight tracking-[-.04em]">{p.title}<span style={{color:ink}}>.</span></h3>
       <p className="mt-3 text-base leading-relaxed text-[#514846]">{state.depth===0?p.overview:state.depth===1?p.process:p.evidence}</p>
       {state.depth===2&&<p className="mt-3 text-sm leading-relaxed text-[#716660]">{p.tech}</p>}
       {p.href&&<a href={p.href} target={p.href.startsWith("http")?"_blank":undefined} rel="noopener noreferrer" className={pink+" mt-4 inline-block"}>Visit project ↗</a>}
      </motion.article>)}
     </div>}
    </motion.div>
   </AnimatePresence>
   {lead&&<div className="mx-auto mt-7 flex max-w-[680px] flex-wrap items-center justify-between gap-4 border-t border-[#e1d6d0] pt-4">
     <label className="flex min-w-[175px] flex-1 items-center gap-3 text-xs text-[#716660]"><span>Detail</span><input type="range" min={0} max={2} step={1} value={state.depth} onChange={e=>zoom(Number(e.target.value))} aria-valuetext={["Overview","Creative process","Evidence"][state.depth]} className="w-full max-w-[140px] accent-[#9e365b]"/><span className="min-w-[65px]">{["Overview","Process","Evidence"][state.depth]}</span></label><button onClick={togglePin} aria-pressed={!!state.pinned} className={pink}>{state.pinned?"Unpin":"Pin project"}</button><span role="status" className="text-[10px] text-[#827572]">{busy?"Finding connections…":state.source==="gemini"?"Gemini-curated":"Curated locally"}</span>
   </div>}
   <div className="mt-4 flex flex-wrap justify-center gap-4">{state.ids.filter(id=>id!==state.pinned).map(id=><button key={id} onClick={()=>dismiss(id)} className={quiet}>Set aside {getProject(id)?.title} ×</button>)}</div>
  </motion.section>}
  <footer className="flex justify-between gap-3 py-4 text-[10px] text-[#827572]"><span>Brendan Donnelly · Emergent UI</span><span>Creative practice, in connection.</span></footer>
 </motion.div>}
 </AnimatePresence>
 </div>;
}
