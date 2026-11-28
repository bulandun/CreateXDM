"use client";

import {useEffect,useRef,useState,type FormEvent} from "react";
import {motion,AnimatePresence,useReducedMotion} from "framer-motion";
import ProjectMedia,{hasVisual} from "./project-media";
import {projects,intentions,planIntent,getProject,recommendNext,related,type Focus,type Plan,type Project} from "./intent-engine.mjs";

type View="discover"|"project"|"index"|"about";
type Detail="overview"|"role"|"results"|"technology";
type State={view:View;plan:Plan;id:string;detail:Detail;visited:string[];visualInterest?:boolean;layout?:"balanced"|"image-first"|"text-first";suggested?:string;suggestedReason?:string;source?:"gemini"|"local";scene?:"exhibit"|"connection"|"evidence"};
const initial:State={view:"discover",plan:planIntent(),id:"designxdm",detail:"overview",visited:[]};
const accent="#9e365b";
const small="text-sm font-medium text-[#655e5c] transition-colors hover:text-[#9e365b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9e365b]";
const pink="text-sm font-medium text-[#9e365b] transition-colors hover:text-[#742340] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9e365b]";
const choices:[Focus,string][]=[["ai","Creative AI"],["design","Design & innovation"],["technology","Creative technology"],["education","Education & impact"],["experiment","Experimental projects"]];
const details:{id:Detail;label:string}[]=[{id:"role",label:"My role"},{id:"results",label:"Impact"},{id:"technology",label:"Technology"}];

export default function AdaptivePortfolio({availableImages}:{availableImages:string[]}){
 const [welcome,setWelcome]=useState(true);
 const [state,setState]=useState<State>(initial);
 const [history,setHistory]=useState<State[]>([]);
 const [custom,setCustom]=useState(false);
 const [query,setQuery]=useState("");
 const [more,setMore]=useState(false);
 const [steer,setSteer]=useState(false);
 const [direction,setDirection]=useState("");
 const [activity,setActivity]=useState<{label:string;phase:"arranging"|"ready"}|null>(null);
 const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const request=useRef<AbortController|null>(null);
 const sequence=useRef(0);
 const settle=useRef<ReturnType<typeof setTimeout>|null>(null);
 const heading=useRef<HTMLHeadingElement>(null);
 const input=useRef<HTMLInputElement>(null);
 const reduced=useReducedMotion();
 const first=useRef(true);
 const project=getProject(state.id)!;
 const recommended=state.suggested&&state.suggested!==state.id&&!state.visited.includes(state.suggested)&&getProject(state.suggested)?{id:state.suggested,reason:state.suggestedReason||"Related to your interest."}:recommendNext(state.plan,state.id,state.visited,state.visualInterest&&state.detail==="overview"?"visual":state.detail);
 const next=recommended?getProject(recommended.id):undefined;
 const visual=hasVisual(project,availableImages);
 const edge=next?related(project.id).find(e=>e.id===next.id):undefined;
 const comparison=state.scene==="connection"&&next&&edge;
 const evidenceScene=state.scene==="evidence";
 const transition={duration:reduced?0:0.32};
 useEffect(()=>{
   const timer=window.setTimeout(()=>setWelcome(false),window.matchMedia("(prefers-reduced-motion: reduce)").matches?0:950);
   return ()=>window.clearTimeout(timer);
 },[]);
 useEffect(()=>{
   if(welcome)return;
   if(first.current){first.current=false;return;}
   heading.current?.focus({preventScroll:true});
   window.scrollTo({top:0,behavior:"auto"});
 },[welcome,state.view,state.id]);
 useEffect(()=>{if(custom)input.current?.focus();},[custom]);
 useEffect(()=>()=>{request.current?.abort();if(timer.current)clearTimeout(timer.current);if(settle.current)clearTimeout(settle.current);},[]);
 function cancelActivity(){sequence.current++;request.current?.abort();if(timer.current)clearTimeout(timer.current);if(settle.current)clearTimeout(settle.current);setActivity(null);}
 // Display the operation and result, not a simulated private thought process.
 function respond(label:string, outcome:string, apply:()=>void){
   cancelActivity();
   if(reduced){apply();setActivity({label:outcome,phase:"ready"});settle.current=setTimeout(()=>setActivity(null),1400);return;}
   setActivity({label,phase:"arranging"});
   timer.current=setTimeout(()=>{apply();setActivity({label:outcome,phase:"ready"});settle.current=setTimeout(()=>setActivity(null),1550);},280);
 }
 async function orchestrate(event:"explore"|"project"|"detail"|"visual"|"refine",desired:State,label:string,recordHistory:boolean){
   cancelActivity();const seq=sequence.current;const controller=new AbortController();request.current=controller;
   setActivity({label,phase:"arranging"});
   let updated:State={...desired,source:"local",suggested:undefined,suggestedReason:undefined};
   if(recordHistory)navigate(updated);else{setState(updated);setMore(false);}
   let source="local";
   const deadline=setTimeout(()=>controller.abort(),6500);
   try{
     const res=await fetch("/portfolio/api/intent",{method:"POST",headers:{"Content-Type":"application/json"},signal:controller.signal,body:JSON.stringify({event,focus:desired.plan.focus,query:desired.plan.query,current:desired.id,visited:desired.visited,detail:desired.detail})});
     if(res.ok){
       const result=await res.json();
       if((result.source==="gemini"||result.source==="local")&&getProject(result.lead)&&["overview","role","results","technology"].includes(result.detail)&&["balanced","image-first","text-first"].includes(result.layout)&&Array.isArray(result.plan?.ranked)&&result.plan.ranked.length===projects.length&&result.plan.ranked.every((d:{id:string})=>getProject(d.id))){
         const id=event==="explore"||event==="refine"?result.lead:desired.id;
         updated={...desired,id,plan:result.plan,detail:event==="explore"||event==="refine"?result.detail:desired.detail,scene:["exhibit","connection","evidence"].includes(result.scene)?result.scene:desired.scene,layout:result.layout,source:result.source,suggested:typeof result.next==="string"?result.next:undefined,suggestedReason:typeof result.reason==="string"?result.reason:undefined,visited:Array.from(new Set([...(event==="explore"?[]:desired.visited.filter(x=>event!=="refine"||x!==desired.id)),id]))};source=result.source;
       }
     }
   }catch{/* local plan remains usable */}finally{clearTimeout(deadline);}
   if(seq!==sequence.current)return;
   setState(updated);
   setActivity({label:source==="gemini"?"Gemini · "+(event==="explore"?"Selected "+getProject(updated.id)?.title:"Composition updated"):"Local selection · "+(event==="explore"?getProject(updated.id)?.title:"Updated"),phase:"ready"});
   settle.current=setTimeout(()=>setActivity(null),1700);
 }
 function visualExplore(){void orchestrate("visual",{...state,visualInterest:true,layout:"image-first"},"Finding visual connections…",false);}
 function changeDetail(id:Detail){
   const next=state.detail===id?"overview":id;
   const name=details.find(d=>d.id===id)?.label||"Overview";
   if(next==="overview"){respond("Simplifying the composition","Overview restored",()=>setState(s=>({...s,detail:next,scene:"exhibit"})));return;}void orchestrate("detail",{...state,detail:next,scene:next==="results"?"evidence":"exhibit"},"Finding relevant "+name.toLowerCase()+"…",false);
 }
 function navigate(nextState:State){
   setHistory(h=>[...h,state]);setState(nextState);setCustom(false);setMore(false);setSteer(false);setDirection("");
 }
 function back(){cancelActivity();if(!history.length){home();return;}setState(history[history.length-1]);setHistory(h=>h.slice(0,-1));setMore(false);setCustom(false);setSteer(false);setDirection("");}
 function home(){cancelActivity();setWelcome(false);setState(initial);setHistory([]);setQuery("");setCustom(false);setMore(false);setSteer(false);setDirection("");}
 function explore(focus:Focus,text=""){
   const plan=planIntent(focus,text),id=plan.ranked[0].id;
   if(focus==="all"&&!text){respond("Assembling the complete collection","All work",()=>navigate({...initial,view:"index",plan}));return;}
   const focusName=intentions.find(i=>i.id===plan.focus)?.label;
   void orchestrate("explore",{view:"project",plan,id,visited:[id],detail:plan.depth==="detail"?"technology":"overview"},text?"Interpreting your request…":"Selecting work for "+focusName?.toLowerCase()+"…",true);
 }
 function open(id:string){const target=getProject(id);if(!target)return;void orchestrate("project",{...state,view:"project",id,detail:"overview",scene:"exhibit",visualInterest:false,visited:Array.from(new Set([...state.visited,id]))},"Connecting to "+target.title+"…",true);}
 function refine(e:FormEvent<HTMLFormElement>){e.preventDefault();const q=direction.trim();if(!q)return;const plan=planIntent(state.plan.focus,q);void orchestrate("refine",{...state,plan,detail:"overview",scene:"exhibit"},"Reinterpreting your direction…",true);}
 function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();if(query.trim())explore("all",query.trim());}
 function intro(p:Project){
   if(state.plan.focus==="ai"||state.plan.focus==="technology")return p.overview+" "+p.tech;
   if(state.plan.focus==="education")return p.overview+" "+p.evidence;
   return p.overview;
 }
 const detailText=state.detail==="role"?project.process:state.detail==="results"?project.evidence:project.tech;
 const viewKey=welcome?"welcome":state.view==="project"?state.id:state.view;
 return <div className="mx-auto flex min-h-[100svh] w-full max-w-[1050px] flex-col px-6 sm:px-12" style={{fontFamily:'"Sofia Pro","Avenir Next","Helvetica Neue",Arial,sans-serif'}}>
  {welcome?<motion.section initial={reduced?false:{opacity:0,y:7}} animate={{opacity:1,y:0}} transition={{duration:reduced?0:0.45}} className="flex flex-1 items-center justify-center text-center">
   <button type="button" onClick={()=>setWelcome(false)} className="px-2 py-6 text-[clamp(2rem,5.4vw,4rem)] font-normal leading-[1.15] tracking-[-0.035em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9e365b]">Welcome to my portfolio<span style={{color:accent}}>.</span></button>
  </motion.section>:
  <>
  {state.view!=="discover"&&<header className="flex items-center justify-between gap-5 pt-6 sm:pt-9"><button type="button" onClick={back} className={small}>← Back</button><button type="button" onClick={home} className={small}>Start again</button></header>}
  <motion.section key={viewKey} layout={!reduced} initial={reduced?false:{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={transition} className={state.view==="discover"?"flex flex-1 flex-col items-center justify-center pb-12 pt-12 text-center":"flex flex-1 flex-col justify-center py-12 sm:py-16"}>
   {state.view==="discover"&&<div className="w-full max-w-[650px]">
    <h1 ref={heading} tabIndex={-1} className="text-[clamp(2.25rem,6vw,4.5rem)] font-normal leading-[1.1] tracking-[-0.04em] outline-none">What would you like<br className="hidden sm:block"/> to see<span style={{color:accent}}>?</span></h1>
    <div className="mx-auto mt-9 flex max-w-lg flex-wrap justify-center gap-3 sm:mt-11" aria-label="Suggested interests">
     {choices.map(([id,text],i)=><motion.button type="button" key={id} initial={reduced?false:{opacity:0,y:5}} animate={{opacity:1,y:0}} transition={{duration:reduced?0:.25,delay:reduced?0:i*.055}} whileHover={reduced?undefined:{y:-2}} whileTap={reduced?undefined:{scale:.96}} onClick={()=>explore(id)} className="rounded-full border border-[#d9ceca] bg-transparent px-5 py-2.5 text-sm font-medium text-[#403a38] transition-colors hover:border-[#bd748d] hover:bg-[#f4e4e8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#9e365b]">{text}</motion.button>)}
    </div>
    <div className="mt-8 flex flex-wrap items-center justify-center gap-6"><button type="button" onClick={()=>explore("all")} className={pink}>Explore everything →</button><button type="button" onClick={()=>setCustom(v=>!v)} aria-expanded={custom} className={small}>{custom?"Close":"Something else?"}</button></div>
    {custom&&<motion.form onSubmit={submit} initial={reduced?false:{opacity:0}} animate={{opacity:1}} className="mx-auto mt-5 flex max-w-md items-center gap-3 border-b border-[#bc969f]"><label htmlFor="portfolio-query" className="sr-only">Describe what you would like to see</label><input ref={input} id="portfolio-query" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Tell me what interests you…" maxLength={240} className="min-w-0 flex-1 bg-transparent py-3 text-base text-[#302b29] outline-none placeholder:text-[#827572]"/><button type="submit" disabled={!query.trim()} aria-label="Explore" className={pink+" px-2 py-3 text-xl disabled:opacity-40"}>→</button></motion.form>}
   </div>}
   {state.view==="project"&&<div className="mx-auto w-full max-w-[950px]">
    {state.plan.reason.startsWith("No clear subject match")&&<p className="mb-6 text-sm text-[#655e5c]">I couldn&apos;t find an exact match. Here&apos;s a starting point.</p>}
    {comparison&&next&&edge&&<motion.div layout={!reduced} initial={reduced?false:{opacity:0,y:9}} animate={{opacity:1,y:0}} className="mx-auto mb-10 max-w-[850px]">
      <p className="text-xs font-medium tracking-wide text-[#9e365b]">An unexpected connection</p>
      <h2 className="mt-3 text-[clamp(1.8rem,4.5vw,3.2rem)] font-normal leading-tight tracking-tight">{edge.label}<span style={{color:accent}}>.</span></h2>
      <p className="mt-3 max-w-xl text-base leading-relaxed text-[#514846]">{edge.reason}</p>
      <div className="mt-6 grid items-start gap-5 sm:grid-cols-[minmax(0,1fr)_32px_minmax(0,1fr)]">
       {[project,next].map((p,i)=><div key={p.id} className={i===1?"sm:col-start-3 sm:row-start-1":"sm:col-start-1 sm:row-start-1"}>{hasVisual(p,availableImages)&&<ProjectMedia key={"compare:"+p.id} project={p} available={availableImages} detail="overview" onExplore={()=>{}}/>}<button type="button" onClick={()=>i===0?setState(s=>({...s,scene:"exhibit"})):open(p.id)} className="mt-3 w-full text-left text-lg font-medium text-[#9e365b] hover:underline">{p.title} ↗</button></div>)}
       <motion.span aria-hidden="true" className="hidden self-center text-center text-xl text-[#9e365b] sm:col-start-2 sm:row-start-1 sm:block" initial={reduced?false:{scale:0}} animate={{scale:1}}>↔</motion.span>
      </div>
      <button type="button" onClick={()=>{cancelActivity();setState(s=>({...s,scene:"exhibit"}));}} className={small+" mt-6"}>Return to project ←</button>
    </motion.div>}
    {!comparison&&<motion.div layout={!reduced} transition={transition} className={visual?state.layout==="image-first"?"mx-auto max-w-[740px] space-y-7":state.layout==="text-first"?"grid items-center gap-7 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] sm:gap-12":"grid items-center gap-7 sm:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] sm:gap-12":"mx-auto max-w-[660px]"}>
     {visual&&<div className={state.layout==="text-first"?"sm:order-2 min-w-0":"min-w-0"}><ProjectMedia key={project.id+":"+state.detail} project={project} available={availableImages} detail={state.detail} onExplore={visualExplore}/></div>}
     <div className={state.layout==="text-first"?"sm:order-1 min-w-0":"min-w-0"}><p className="text-xs font-medium tracking-wide text-[#827572]">{project.kind}</p><h1 ref={heading} tabIndex={-1} className="mt-3 text-[clamp(2.35rem,5.8vw,4.5rem)] font-normal leading-[1.08] tracking-[-0.04em] outline-none">{project.title}<span style={{color:accent}}>.</span></h1><p className="mt-5 max-w-xl text-[17px] leading-[1.65] text-[#514846]">{intro(project)}</p>{evidenceScene&&<motion.p layout={!reduced} initial={reduced?false:{opacity:0,y:6}} animate={{opacity:1,y:0}} className="mt-6 border-l-2 border-[#cb8da3] pl-4 text-[clamp(1.25rem,2.7vw,2rem)] font-medium leading-snug tracking-tight text-[#9e365b]">{project.evidence}</motion.p>}
      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3" role="group" aria-label="Explore project details">{details.map(d=><button type="button" key={d.id} aria-expanded={state.detail===d.id} onClick={()=>changeDetail(d.id)} className={state.detail===d.id?pink:small}>{d.label} {state.detail===d.id?"−":"+"}</button>)}{project.href&&<a href={project.href} target={project.href.startsWith("http")?"_blank":undefined} rel="noopener noreferrer" className={pink}>Visit project ↗</a>}</div>
      {state.detail!=="overview"&&!(evidenceScene&&state.detail==="results")&&<motion.div key={state.detail} initial={reduced?false:{opacity:0,y:4}} animate={{opacity:1,y:0}} transition={transition} className="mt-4 border-l border-[#cb8da3] pl-4"><p className="text-base leading-relaxed text-[#514846]">{detailText}</p></motion.div>}
     </div>
    </motion.div>}
    <div className="mx-auto mt-12 max-w-[660px] border-t border-[#e1d6d0] pt-6 sm:mt-16">
     {next&&!comparison&&<motion.div key={next.id} initial={reduced?false:{opacity:0,y:4}} animate={{opacity:1,y:0}} transition={transition}><p className="text-xs text-[#827572]">{state.visualInterest?"A visual connection":"You might also like"}</p><button type="button" onClick={()=>open(next.id)} className="mt-2 flex w-full items-center justify-between gap-4 text-left text-xl font-medium tracking-tight transition-colors hover:text-[#9e365b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9e365b]"><span>{next.title}</span><span style={{color:accent}} aria-hidden="true">→</span></button><p className="mt-1 text-xs leading-relaxed text-[#827572]">{recommended?.reason}</p>{edge&&<button type="button" onClick={()=>{cancelActivity();setState(s=>({...s,scene:"connection"}));}} className={pink+" mt-3"}>Show me the connection ↔</button>}</motion.div>}
     <div className="mt-6 flex flex-wrap gap-6"><button type="button" onClick={()=>setSteer(v=>!v)} aria-expanded={steer} className={pink}>{steer?"Close":"Change direction"}</button>{state.plan.ranked.some(d=>d.id!==state.id&&d.id!==next?.id)&&<button type="button" onClick={()=>setMore(v=>!v)} aria-expanded={more} className={small}>{more?"Show less":"More suggestions"}</button>}<button type="button" onClick={()=>{cancelActivity();navigate({...state,view:"index"});}} className={small}>All work</button><button type="button" onClick={()=>{cancelActivity();navigate({...state,view:"about"});}} className={small}>About me</button></div>
     {steer&&<motion.form onSubmit={refine} initial={reduced?false:{opacity:0,y:4}} animate={{opacity:1,y:0}} className="mt-5 flex items-center gap-3 border-b border-[#bc969f]"><label htmlFor="steer-query" className="sr-only">Tell the portfolio what to show next</label><input autoFocus id="steer-query" value={direction} onChange={e=>setDirection(e.target.value)} placeholder="Show me something more…" maxLength={240} className="min-w-0 flex-1 bg-transparent py-3 text-base outline-none placeholder:text-[#827572]"/><button type="submit" disabled={!direction.trim()} className={pink+" py-2 disabled:opacity-40"} aria-label="Change direction">→</button></motion.form>}
     {more&&<motion.div initial={reduced?false:{opacity:0}} animate={{opacity:1}} className="mt-4 flex flex-col items-start gap-3">{state.plan.ranked.filter(d=>d.id!==state.id&&d.id!==next?.id&&!state.visited.includes(d.id)).slice(0,3).map(d=><button type="button" key={d.id} onClick={()=>open(d.id)} className={pink}>{getProject(d.id)?.title} →</button>)}{!state.plan.ranked.some(d=>d.id!==state.id&&d.id!==next?.id&&!state.visited.includes(d.id))&&<p className="text-sm text-[#655e5c]">You&apos;ve explored these suggestions. View all work to revisit a project.</p>}</motion.div>}
    </div>
   </div>}
   {state.view==="index"&&<div className="mx-auto w-full max-w-[660px]"><h1 ref={heading} tabIndex={-1} className="text-[clamp(2.4rem,6vw,4.2rem)] font-normal tracking-[-0.04em] outline-none">Selected work<span style={{color:accent}}>.</span></h1><div className="mt-8">{projects.map(p=><button type="button" key={p.id} onClick={()=>open(p.id)} className="group flex w-full items-baseline justify-between gap-4 border-b border-[#e1d6d0] py-4 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9e365b]"><span><span className="block text-xl font-medium tracking-tight group-hover:text-[#9e365b]">{p.title}</span><span className="mt-1 block text-xs text-[#827572]">{p.kind}</span></span><span style={{color:accent}} aria-hidden="true">→</span></button>)}</div><button type="button" onClick={()=>{cancelActivity();navigate({...state,view:"about"});}} className={small+" mt-7"}>About me →</button></div>}
   {state.view==="about"&&<div className="mx-auto max-w-[660px]"><h1 ref={heading} tabIndex={-1} className="text-[clamp(2.4rem,6vw,4.2rem)] font-normal tracking-[-0.04em] outline-none">Brendan Donnelly<span style={{color:accent}}>.</span></h1><p className="mt-6 text-lg leading-relaxed text-[#514846]">Creative practitioner and founder with international experience across brand innovation, film, interactive design and emerging technology.</p><p className="mt-4 text-base leading-relaxed text-[#514846]">MSc, University of Oxford · MA, Graphic Design · BA, Fine Art. Published in MIT Press&apos;s Design Issues and contributed expert commentary to WIRED.</p><a href="mailto:brendan@designxdm.com" className={pink+" mt-6 inline-block"}>Get in touch ↗</a><details className="mt-10 text-sm text-[#655e5c]"><summary className="cursor-pointer">About this interface</summary><p className="mt-3 leading-relaxed">An experiment in warm minimalism, modular composition and invisible intelligence. Gemini can select and arrange documented portfolio content within approved layouts. If unavailable, local intent matching takes over. Your selected interests and custom request are sent to Gemini when used; avoid entering personal information. No generated achievements or visitor profiles.</p></details></div>}
  </motion.section>
  </>}
  <div role="status" aria-live="polite" aria-atomic="true" className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center px-4 sm:bottom-7">
   <AnimatePresence>{activity&&<motion.div key={activity.label} initial={reduced?false:{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={reduced?{opacity:0}:{opacity:0,y:5}} transition={{duration:reduced?0:.18}} className="flex max-w-full items-center gap-3 rounded-full border border-[#e7cbd4] bg-[#faf5ef] px-4 py-2.5 text-xs text-[#75455a] shadow-[0_4px_20px_rgba(100,54,70,0.06)]">
    <span className="relative flex h-4 w-4 shrink-0 items-center justify-center" aria-hidden="true">{activity.phase==="arranging"?[0,1,2].map(i=><motion.span key={i} className="absolute h-1.5 w-1.5 rounded-full bg-[#bd7090]" animate={reduced?{opacity:1}:{x:[0,(i-1)*6,0],y:[0,i===1?-4:3,0],opacity:[.55,1,.55]}} transition={reduced?{duration:0}:{duration:.75,repeat:Infinity,delay:i*.08}}/>):<span className="h-2 w-2 rounded-full bg-[#9e365b]"/>}</span>
    <span className="min-w-0">{activity.label}</span>
   </motion.div>}</AnimatePresence>
  </div>
 </div>;
}
