"use client";
import {useEffect,useRef,useState,type KeyboardEvent} from "react";
import {motion,AnimatePresence,useReducedMotion,type PanInfo} from "framer-motion";
import {concepts,getConcept,candidatesFor,suggestConcepts,type Candidate} from "./canvas-engine.mjs";
import {getProject} from "./intent-engine.mjs";
import ProjectMedia,{hasVisual} from "./project-media";
import AdaptivePortfolio from "./adaptive-portfolio";

type Snapshot={ids:string[];dismissed:string[];pinned:string;key:string;suggestions:string[];depth:number;source:"local"|"gemini"};
const initial:Snapshot={ids:[],dismissed:[],pinned:"",key:"",suggestions:["ai","education","experiment"],depth:0,source:"local"};
const quiet="text-xs font-medium text-[#716660] hover:text-[#9e365b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9e365b]";
const pink="text-sm font-medium text-[#9e365b] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9e365b]";
const ink="#9e365b";
export default function LivingCanvas({availableImages}:{availableImages:string[]}){
 const [welcome,setWelcome]=useState(true);
 const [fallback,setFallback]=useState(false);
 const [state,setState]=useState<Snapshot>(initial);
 const [history,setHistory]=useState<Snapshot[]>([]);
 const [dragging,setDragging]=useState("");
 const [target,setTarget]=useState("");
 const [busy,setBusy]=useState(false);
 const [help,setHelp]=useState(false);
 const [announce,setAnnounce]=useState("");
 const [cycle,setCycle]=useState(0);
 const reduced=useReducedMotion();
 const zone=useRef<HTMLDivElement>(null), aside=useRef<HTMLDivElement>(null), stage=useRef<HTMLDivElement>(null), exhibit=useRef<HTMLElement>(null);
 const nodes=useRef<Record<string,HTMLElement|null>>({});
 const request=useRef<AbortController|null>(null),seq=useRef(0),lastDrag=useRef(0),lastZoom=useRef(0);
 const candidates=candidatesFor(state.ids,state.pinned);
 const result=candidates.find(c=>c.key===state.key)||candidates[0];
 const lead=getProject(result?.lead||state.pinned);
 const other=result?.other?getProject(result.other):undefined;
 const options=Array.from(new Set([...state.suggestions,...suggestConcepts(state.ids,state.dismissed)])).filter(id=>!state.ids.includes(id)&&!state.dismissed.includes(id)).slice(0,state.ids.length?Math.max(1,3-state.ids.length):3);
 const selected=state.ids.map(id=>getConcept(id)!);
 const transition={duration:reduced?0:.38};
 useEffect(()=>{const t=setTimeout(()=>setWelcome(false),window.matchMedia("(prefers-reduced-motion: reduce)").matches?0:1000);return()=>clearTimeout(t);},[]);
 useEffect(()=>()=>request.current?.abort(),[]);
 useEffect(()=>{
 const el=exhibit.current;if(!el)return;
 const wheel=(e:WheelEvent)=>{if(!e.altKey)return;e.preventDefault();if(Date.now()-lastZoom.current<260)return;lastZoom.current=Date.now();setState(s=>({...s,depth:Math.max(0,Math.min(2,s.depth+(e.deltaY>0?1:-1)))}));};
 el.addEventListener("wheel",wheel,{passive:false});return()=>el.removeEventListener("wheel",wheel);
 },[lead?.id,other?.id,fallback,welcome]);
 function stop(){seq.current++;request.current?.abort();setBusy(false);}
 function commit(next:Snapshot){setHistory(h=>[...h,state]);setState(next);}
 function reset(){stop();setState(initial);setHistory([]);setCycle(0);setAnnounce("Canvas reset");}
 function undo(){stop();if(!history.length)return;setState(history[history.length-1]);setHistory(h=>h.slice(0,-1));setAnnounce("Previous composition restored");}
 function compose(ids:string[]){
   stop();const pinned=state.pinned;
   const choices=candidatesFor(ids,pinned);const suggestions=suggestConcepts(ids,state.dismissed).slice(0,2);
   const local:Snapshot={...state,ids,key:choices[0]?.key||"",suggestions,depth:0,source:"local"};commit(local);
   setAnnounce(ids.length===2?"Connecting "+ids.map(id=>getConcept(id)?.label).join(" and "):"Focusing "+getConcept(ids[0])?.label);
   if(!choices.length)return;
   const controller=new AbortController();request.current=controller;const ticket=seq.current;setBusy(true);
   const timeout=setTimeout(()=>controller.abort(),6000);
   fetch("/portfolio/api/canvas",{method:"POST",headers:{"Content-Type":"application/json"},signal:controller.signal,body:JSON.stringify({ids,pinned,dismissed:state.dismissed})}).then(r=>r.ok?r.json():null).then(r=>{
    if(seq.current!==ticket||!r)return;
    const choice=choices.find(c=>c.key===r.key);if(!choice)return;
    const nextSuggestions=Array.isArray(r.suggestions)?r.suggestions.filter((id:string)=>getConcept(id)&&!ids.includes(id)&&!state.dismissed.includes(id)).slice(0,2):suggestions;
    setState(s=>({...s,key:choice.key,suggestions:nextSuggestions,source:r.source==="gemini"?"gemini":"local"}));
    setAnnounce((r.source==="gemini"?"Gemini selected: ":"Curated selection: ")+choice.label);
   }).catch(()=>{}).finally(()=>{clearTimeout(timeout);if(seq.current===ticket)setBusy(false);});
 }
 function focus(id:string){if(Date.now()-lastDrag.current<200)return;if(state.ids.includes(id)){if(state.ids.length===2)compose([id]);return;}compose(state.ids.length?[state.ids[0],id]:[id]);}
 function dismiss(id:string){stop();const dismissed=Array.from(new Set([...state.dismissed,id]));const ids=state.ids.filter(x=>x!==id);const next=candidatesFor(ids,state.pinned);commit({...state,ids,dismissed,key:next[0]?.key||"",suggestions:suggestConcepts(ids,dismissed),source:"local"});setAnnounce(getConcept(id)?.label+" set aside");}
 function rotate(){stop();const pool=suggestConcepts(state.ids,state.dismissed);const offset=(cycle+1)%Math.max(pool.length,1);setCycle(offset);commit({...state,suggestions:[...pool.slice(offset),...pool.slice(0,offset)]});}
 function hit(el:HTMLElement|null,x:number,y:number){if(!el)return false;const r=el.getBoundingClientRect();return x>=r.left-12&&x<=r.right+12&&y>=r.top-12&&y<=r.bottom+12;}
 function hoverTarget(id:string,info:PanInfo){
   const x=info.point.x-window.scrollX,y=info.point.y-window.scrollY;
   const near=Object.keys(nodes.current).find(k=>k!==id&&hit(nodes.current[k],x,y));return hit(aside.current,x,y)?"aside":near|| (hit(zone.current,x,y)?"focus":"");
 }
 function endDrag(id:string,info:PanInfo){const dest=hoverTarget(id,info);setDragging("");setTarget("");if(Math.hypot(info.offset.x,info.offset.y)<8)return;lastDrag.current=Date.now();if(dest==="aside"){dismiss(id);return;}if(dest&&dest!=="focus"){compose([dest,id]);return;}if(dest==="focus"){const first=state.ids[0];compose(first&&first!==id?[first,id]:[id]);}}
 function togglePin(){if(!lead)return;stop();commit({...state,pinned:state.pinned?"":lead.id});setAnnounce(state.pinned?"Exhibit unpinned":"Exhibit pinned");}
 function zoom(value:number){setState(s=>({...s,depth:Math.max(0,Math.min(2,value))}));}
 function keyZoom(e:KeyboardEvent<HTMLElement>){if(e.target!==e.currentTarget)return;if(e.key==="+"||e.key==="="){e.preventDefault();zoom(state.depth+1);}if(e.key==="-"){e.preventDefault();zoom(state.depth-1);}}
 if(fallback)return <div><div className="mx-auto max-w-[1050px] px-6 pt-5"><button type="button" onClick={()=>setFallback(false)} className={pink}>← Return to living canvas</button></div><AdaptivePortfolio availableImages={availableImages}/></div>;
 return <div className="mx-auto flex min-h-[100svh] max-w-[1120px] flex-col px-5 sm:px-12" style={{fontFamily:'"Sofia Pro","Avenir Next","Helvetica Neue",Arial,sans-serif'}}>
 <AnimatePresence mode="wait" initial={false}>
 {welcome?<motion.div key="welcome" exit={{opacity:0}} transition={transition} className="flex flex-1 items-center justify-center"><button type="button" onClick={()=>setWelcome(false)} className="text-center text-[clamp(2rem,5.5vw,4rem)] font-normal tracking-[-.04em]">Welcome to my portfolio<span style={{color:ink}}>.</span></button></motion.div>:
 <motion.div key="canvas" initial={reduced?false:{opacity:0}} animate={{opacity:1}} className="flex flex-1 flex-col">
  <header className="flex items-center justify-between gap-3 py-5"><div className="flex gap-4">{history.length>0&&<button onClick={undo} className={quiet}>↶ Undo</button>}{state.ids.length>0&&<button onClick={reset} className={quiet}>Start again</button>}</div><button onClick={()=>{stop();setFallback(true);}} className={quiet}>Browse conventionally ↗</button></header>
  <div className={"relative flex flex-col items-center "+(state.ids.length?"pt-3 sm:pt-5":"flex-1 justify-center pb-10")}>
   <motion.h1 layout={!reduced} className={"text-center font-normal tracking-[-.04em] "+(state.ids.length?"text-2xl sm:text-3xl":"text-[clamp(2.5rem,6vw,4.8rem)]")}>{state.ids.length?"Follow your curiosity":"What are you curious about"}<span style={{color:ink}}>{state.ids.length?".":"?"}</span></motion.h1>
   <p className="mt-3 text-center text-sm text-[#716660]">{state.ids.length?"Bring another idea into focus, or explore the exhibit.":"Drag an idea into focus. Bring two together to discover a connection."}</p>
   <div ref={stage} className={"relative mt-7 w-full max-w-[760px] "+(state.ids.length?"":"mb-4")}>
    <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6">
     {Array.from(new Set([...state.ids,...options])).map((id,i)=>{const c=getConcept(id)!;const active=state.ids.includes(id);return <motion.button type="button" key={id} ref={el=>{nodes.current[id]=el;}} layout={!reduced} drag dragMomentum={false} dragSnapToOrigin onDragStart={()=>setDragging(id)} onDrag={(_,info)=>setTarget(hoverTarget(id,info))} onDragEnd={(_,info)=>endDrag(id,info)} onClick={()=>focus(id)} aria-pressed={active} aria-label={c.label+(active?", in focus":", bring into focus")} whileHover={reduced?undefined:{y:-4}} whileDrag={{scale:1.07,zIndex:30}} initial={reduced?false:{opacity:0,y:8}} animate={{opacity:dragging&&dragging!==id&&!active&&target!==id?0.65:1,y:0}} transition={transition} className={"relative min-w-[105px] touch-none select-none rounded-full border px-5 py-4 text-center outline-none focus-visible:ring-2 focus-visible:ring-[#9e365b] sm:min-w-[145px] "+(active||target===id?"border-[#b66c89] bg-[#f0dce3]":"border-[#ded1c9] bg-[#faf6f0] hover:border-[#b66c89]")}>
      <span className="block text-[clamp(1.1rem,3vw,1.6rem)] leading-tight tracking-tight">{c.label}</span><span className="mt-1 block text-[10px] text-[#716660]">{c.sub}</span>
     </motion.button>;})}
    </div>
    <motion.div ref={zone} layout={!reduced} animate={{borderColor:target==="focus"?"#9e365b":state.ids.length?"#d7a9bb":"#d8c9c3",backgroundColor:target==="focus"?"#f0dce3":"#f8f4ed"}} className={"relative mx-auto mt-7 flex max-w-[430px] flex-col items-center justify-center rounded-[50%] border border-dashed px-7 py-6 text-center "+(state.ids.length?"min-h-[82px]":"min-h-[150px] sm:min-h-[180px]")}>
     {busy&&<motion.div aria-hidden="true" className="pointer-events-none absolute inset-[-5px] rounded-[50%] border border-[#bd7090]" animate={reduced?{opacity:.5}:{opacity:[.2,.8,.2],scale:[1,1.035,1]}} transition={{duration:1.15,repeat:reduced?0:Infinity}}/>}
     <AnimatePresence mode="wait"><motion.div key={state.ids.join(":")||"empty"} initial={reduced?false:{opacity:0,y:4}} animate={{opacity:1,y:0}} exit={{opacity:0}} className="relative">
      <span className="text-xs text-[#9e365b]">{state.ids.length===2?"A relationship takes shape":state.ids.length?"In focus":"Drop here"}</span>
      <div className="mt-1 text-xl tracking-tight">{selected.length?selected.map(c=>c.label).join("  +  "):"Focus"}</div>
      {busy&&<span className="mt-1 block text-[11px] text-[#9e365b]">Interpreting your composition…</span>}
     </motion.div></AnimatePresence>
    </motion.div>
    <div className="mt-3 flex items-center justify-center gap-5">
     <button type="button" onClick={rotate} className={quiet}>Different ideas ↻</button>
     <button type="button" onClick={()=>setHelp(v=>!v)} aria-expanded={help} className={quiet}>How to explore</button>
    </div>
    {help&&<p className="mx-auto mt-3 max-w-sm text-center text-xs leading-relaxed text-[#716660]">Drag a concept to Focus, or drag it onto another. Tap or press Enter on concepts for the same result. Drag to Set aside to remove one. Use the detail slider or Alt + scroll over an exhibit to change depth. Pin an exhibit to preserve it; undo reverses your choices.</p>}
    <div ref={aside} className={"mx-auto mt-2 flex min-h-[38px] w-[155px] items-center justify-center rounded-full border text-xs transition-colors "+(dragging?"border-dashed border-[#d1b9b1] text-[#716660]":"border-transparent text-transparent")+(target==="aside"?" bg-[#f0dce3]":"")} aria-hidden="true">Set aside</div>
   </div>
  </div>
  <div className="sr-only" role="status" aria-live="polite">{announce}</div>
  {state.ids.length>0&&<motion.section ref={exhibit} tabIndex={0} onKeyDown={keyZoom} layout={!reduced} className="mx-auto w-full max-w-[900px] pb-14 outline-none focus-visible:ring-2 focus-visible:ring-[#9e365b]">
   <AnimatePresence mode="wait" initial={false}>
    <motion.div key={(result?.key||"empty")+":"+state.depth} initial={reduced?false:{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={reduced?{opacity:1}:{opacity:0,y:-4}} transition={transition}>
     {!result&&state.ids.length===2&&<p className="mb-5 text-center text-sm text-[#716660]">No documented connection for this combination{state.pinned?" with the pinned exhibit":""}. Try another idea.</p>}
     {result&&other&&<div className="mb-7 text-center"><svg viewBox="0 0 280 35" className="mx-auto h-9 w-[240px]" aria-hidden="true"><motion.path d="M5 5 Q140 55 275 5" fill="none" stroke="#b66c89" strokeWidth="1.2" initial={reduced?false:{pathLength:0}} animate={{pathLength:1}} transition={{duration:reduced?0:.7}}/></svg><h2 className="text-[clamp(1.7rem,4vw,3rem)] tracking-[-.035em]">{result.label}<span style={{color:ink}}>.</span></h2><p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-[#716660]">{result.reason}</p></div>}
     {lead&&<div className={"grid gap-7 "+(other?"sm:grid-cols-2":"mx-auto max-w-[690px] "+(hasVisual(lead,availableImages)&&state.depth===0?"sm:grid-cols-2 sm:items-center":""))}>
      {[lead,...(other?[other]:[])].map(p=><motion.article layout={!reduced} key={p.id} className={"min-w-0 "+(other?"":"")}>
       {hasVisual(p,availableImages)&&<ProjectMedia key={p.id+":"+state.depth} project={p} available={availableImages} detail={state.depth===0?"overview":state.depth===1?"role":"results"} onExplore={()=>zoom(Math.min(2,state.depth+1))}/>}
       <h3 className="mt-4 text-[clamp(1.6rem,4vw,2.7rem)] leading-tight tracking-[-.04em]">{p.title}<span style={{color:ink}}>.</span></h3>
       <p className="mt-3 text-base leading-relaxed text-[#514846]">{state.depth===0?p.overview:state.depth===1?p.process:p.evidence}</p>
       {state.depth===2&&<p className="mt-3 text-sm leading-relaxed text-[#716660]">{p.tech}</p>}
       {p.href&&<a href={p.href} target={p.href.startsWith("http")?"_blank":undefined} rel="noopener noreferrer" className={pink+" mt-4 inline-block"}>Visit project ↗</a>}
      </motion.article>)}
     </div>}
    </motion.div>
   </AnimatePresence>
   {lead&&<div className="mx-auto mt-8 flex max-w-[690px] flex-wrap items-center justify-between gap-5 border-t border-[#e1d6d0] pt-5">
     <label className="flex min-w-[175px] flex-1 items-center gap-3 text-xs text-[#716660]"><span>Detail</span><input type="range" min={0} max={2} step={1} value={state.depth} onChange={e=>zoom(Number(e.target.value))} aria-valuetext={["Overview","Creative process","Evidence"][state.depth]} className="w-full max-w-[160px] accent-[#9e365b]"/><span className="min-w-[65px]">{["Overview","Process","Evidence"][state.depth]}</span></label>
     <button onClick={togglePin} aria-pressed={!!state.pinned} className={pink}>{state.pinned?"Unpin exhibit":"Pin exhibit"}</button>
     <span className="text-[10px] text-[#827572]" aria-live="polite">{busy?"Curating…":state.source==="gemini"?"Gemini-curated":"Curated locally"}</span>
   </div>}
   {selected.length>0&&<div className="mt-5 flex flex-wrap justify-center gap-4">{selected.map(c=><button key={c.id} onClick={()=>dismiss(c.id)} className={quiet}>Set aside {c.label} ×</button>)}{state.pinned&&<button onClick={()=>{stop();commit({...state,pinned:""});}} className={quiet}>Release pin</button>}</div>}
  </motion.section>}
  <footer className="flex flex-wrap justify-between gap-3 py-4 text-[10px] text-[#827572]"><span>Brendan Donnelly · Emergent UI</span><span>Only intentional gestures are sent to the curator.</span></footer>
 </motion.div>}
 </AnimatePresence>
 </div>;
}
