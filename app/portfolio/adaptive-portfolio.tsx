"use client";

import {useEffect,useRef,useState,type FormEvent} from "react";
import {motion,useReducedMotion} from "framer-motion";
import Image from "next/image";
import {projects,intentions,planIntent,getProject,recommendNext,type Focus,type Plan,type Project} from "./intent-engine.mjs";

type View="discover"|"project"|"index"|"about";
type Detail="overview"|"role"|"results"|"technology";
type State={view:View;plan:Plan;id:string;detail:Detail;visited:string[]};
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
 const heading=useRef<HTMLHeadingElement>(null);
 const input=useRef<HTMLInputElement>(null);
 const reduced=useReducedMotion();
 const first=useRef(true);
 const project=getProject(state.id)!;
 const recommended=recommendNext(state.plan,state.id,state.visited,state.detail);
 const next=recommended?getProject(recommended.id):undefined;
 const image=project.asset&&availableImages.includes(project.asset)?project.asset:project.fallback;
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
 function navigate(nextState:State){
   setHistory(h=>[...h,state]);setState(nextState);setCustom(false);setMore(false);
 }
 function back(){if(!history.length){home();return;}setState(history[history.length-1]);setHistory(h=>h.slice(0,-1));setMore(false);setCustom(false);}
 function home(){setWelcome(false);setState(initial);setHistory([]);setQuery("");setCustom(false);setMore(false);}
 function explore(focus:Focus,text=""){
   const plan=planIntent(focus,text),id=plan.ranked[0].id;
   if(focus==="all"&&!text){navigate({...initial,view:"index",plan});return;}
   navigate({view:"project",plan,id,visited:[id],detail:plan.depth==="detail"?"technology":"overview"});
 }
 function open(id:string){navigate({...state,view:"project",id,detail:"overview",visited:Array.from(new Set([...state.visited,id]))});}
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
  <motion.section key={viewKey} initial={reduced?false:{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={transition} className={state.view==="discover"?"flex flex-1 flex-col items-center justify-center pb-12 pt-12 text-center":"flex flex-1 flex-col justify-center py-12 sm:py-16"}>
   {state.view==="discover"&&<div className="w-full max-w-[650px]">
    <h1 ref={heading} tabIndex={-1} className="text-[clamp(2.25rem,6vw,4.5rem)] font-normal leading-[1.1] tracking-[-0.04em] outline-none">What would you like<br className="hidden sm:block"/> to see<span style={{color:accent}}>?</span></h1>
    <div className="mx-auto mt-9 flex max-w-lg flex-wrap justify-center gap-3 sm:mt-11" aria-label="Suggested interests">
     {choices.map(([id,text])=><button type="button" key={id} onClick={()=>explore(id)} className="rounded-full border border-[#d9ceca] bg-transparent px-5 py-2.5 text-sm font-medium text-[#403a38] transition-colors hover:border-[#bd748d] hover:bg-[#f4e4e8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#9e365b]">{text}</button>)}
    </div>
    <div className="mt-8 flex flex-wrap items-center justify-center gap-6"><button type="button" onClick={()=>explore("all")} className={pink}>Explore everything →</button><button type="button" onClick={()=>setCustom(v=>!v)} aria-expanded={custom} className={small}>{custom?"Close":"Something else?"}</button></div>
    {custom&&<motion.form onSubmit={submit} initial={reduced?false:{opacity:0}} animate={{opacity:1}} className="mx-auto mt-5 flex max-w-md items-center gap-3 border-b border-[#bc969f]"><label htmlFor="portfolio-query" className="sr-only">Describe what you would like to see</label><input ref={input} id="portfolio-query" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Tell me what interests you…" maxLength={240} className="min-w-0 flex-1 bg-transparent py-3 text-base text-[#302b29] outline-none placeholder:text-[#827572]"/><button type="submit" disabled={!query.trim()} aria-label="Explore" className={pink+" px-2 py-3 text-xl disabled:opacity-40"}>→</button></motion.form>}
   </div>}
   {state.view==="project"&&<div className="mx-auto w-full max-w-[850px]">
    {state.plan.reason.startsWith("No clear subject match")&&<p className="mb-6 text-sm text-[#655e5c]">I couldn&apos;t find an exact match. Here&apos;s a starting point.</p>}
    <div className={image||project.video?"grid items-center gap-7 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] sm:gap-12":"mx-auto max-w-[660px]"}>
     {(image||project.video)&&<div className="min-w-0">{image?<div className="relative aspect-[16/11] overflow-hidden rounded-sm bg-[#eee7e1]"><Image src={image} alt={image===project.fallback?"Student football-shirt design from the Wychwood School hackathon":project.title+" project screenshot"} fill sizes="(max-width: 640px) 90vw, 420px" className="object-contain"/></div>:<video src={project.video} controls preload="metadata" playsInline className="aspect-video w-full bg-black" aria-label="Creative technology showreel"/>}</div>}
     <div className="min-w-0"><p className="text-xs font-medium tracking-wide text-[#827572]">{project.kind}</p><h1 ref={heading} tabIndex={-1} className="mt-3 text-[clamp(2.35rem,5.8vw,4.5rem)] font-normal leading-[1.08] tracking-[-0.04em] outline-none">{project.title}<span style={{color:accent}}>.</span></h1><p className="mt-5 max-w-xl text-[17px] leading-[1.65] text-[#514846]">{intro(project)}</p>
      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3" role="group" aria-label="Explore project details">{details.map(d=><button type="button" key={d.id} aria-expanded={state.detail===d.id} onClick={()=>{setState(s=>({...s,detail:s.detail===d.id?"overview":d.id}));setMore(false);}} className={state.detail===d.id?pink:small}>{d.label} {state.detail===d.id?"−":"+"}</button>)}{project.href&&<a href={project.href} target={project.href.startsWith("http")?"_blank":undefined} rel="noopener noreferrer" className={pink}>Visit project ↗</a>}</div>
      {state.detail!=="overview"&&<motion.div key={state.detail} initial={reduced?false:{opacity:0,y:4}} animate={{opacity:1,y:0}} transition={transition} className="mt-4 border-l border-[#cb8da3] pl-4"><p className="text-base leading-relaxed text-[#514846]">{detailText}</p></motion.div>}
     </div>
    </div>
    <div className="mx-auto mt-12 max-w-[660px] border-t border-[#e1d6d0] pt-6 sm:mt-16">
     {next&&<div><p className="text-xs text-[#827572]">You might also like</p><button type="button" onClick={()=>open(next.id)} className="mt-2 flex w-full items-center justify-between gap-4 text-left text-xl font-medium tracking-tight transition-colors hover:text-[#9e365b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9e365b]"><span>{next.title}</span><span style={{color:accent}} aria-hidden="true">→</span></button><p className="mt-1 text-xs leading-relaxed text-[#827572]">{recommended?.reason}</p></div>}
     <div className="mt-6 flex flex-wrap gap-6">{state.plan.ranked.some(d=>d.id!==state.id&&d.id!==next?.id)&&<button type="button" onClick={()=>setMore(v=>!v)} aria-expanded={more} className={small}>{more?"Show less":"More suggestions"}</button>}<button type="button" onClick={()=>navigate({...state,view:"index"})} className={small}>All work</button><button type="button" onClick={()=>navigate({...state,view:"about"})} className={small}>About me</button></div>
     {more&&<motion.div initial={reduced?false:{opacity:0}} animate={{opacity:1}} className="mt-4 flex flex-col items-start gap-3">{state.plan.ranked.filter(d=>d.id!==state.id&&d.id!==next?.id&&!state.visited.includes(d.id)).slice(0,3).map(d=><button type="button" key={d.id} onClick={()=>open(d.id)} className={pink}>{getProject(d.id)?.title} →</button>)}{!state.plan.ranked.some(d=>d.id!==state.id&&d.id!==next?.id&&!state.visited.includes(d.id))&&<p className="text-sm text-[#655e5c]">You&apos;ve explored these suggestions. View all work to revisit a project.</p>}</motion.div>}
    </div>
   </div>}
   {state.view==="index"&&<div className="mx-auto w-full max-w-[660px]"><h1 ref={heading} tabIndex={-1} className="text-[clamp(2.4rem,6vw,4.2rem)] font-normal tracking-[-0.04em] outline-none">Selected work<span style={{color:accent}}>.</span></h1><div className="mt-8">{projects.map(p=><button type="button" key={p.id} onClick={()=>open(p.id)} className="group flex w-full items-baseline justify-between gap-4 border-b border-[#e1d6d0] py-4 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9e365b]"><span><span className="block text-xl font-medium tracking-tight group-hover:text-[#9e365b]">{p.title}</span><span className="mt-1 block text-xs text-[#827572]">{p.kind}</span></span><span style={{color:accent}} aria-hidden="true">→</span></button>)}</div><button type="button" onClick={()=>navigate({...state,view:"about"})} className={small+" mt-7"}>About me →</button></div>}
   {state.view==="about"&&<div className="mx-auto max-w-[660px]"><h1 ref={heading} tabIndex={-1} className="text-[clamp(2.4rem,6vw,4.2rem)] font-normal tracking-[-0.04em] outline-none">Brendan Donnelly<span style={{color:accent}}>.</span></h1><p className="mt-6 text-lg leading-relaxed text-[#514846]">Creative practitioner and founder with international experience across brand innovation, film, interactive design and emerging technology.</p><p className="mt-4 text-base leading-relaxed text-[#514846]">MSc, University of Oxford · MA, Graphic Design · BA, Fine Art. Published in MIT Press&apos;s Design Issues and contributed expert commentary to WIRED.</p><a href="mailto:brendan@designxdm.com" className={pink+" mt-6 inline-block"}>Get in touch ↗</a><details className="mt-10 text-sm text-[#655e5c]"><summary className="cursor-pointer">About this interface</summary><p className="mt-3 leading-relaxed">An experiment in warm minimalism, modular composition and invisible intelligence. This prototype uses local intent matching and curated project relationships to recommend work. No live AI model or visitor tracking is used by this feature.</p></details></div>}
  </motion.section>
  </>}
 </div>;
}
