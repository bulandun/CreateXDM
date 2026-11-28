"use client";

import {useRef,useState,type FormEvent} from "react";
import {motion,AnimatePresence,useReducedMotion} from "framer-motion";
import Image from "next/image";
import {projects,intentions,planIntent,getProject,related,type Focus,type Project} from "./intent-engine.mjs";

const label="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#686862]";
const action="text-sm font-medium underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a63820]";
const initial=planIntent();
export default function AdaptivePortfolio({availableImages}:{availableImages:string[]}){
 const [plan,setPlan]=useState(initial);
 const [input,setInput]=useState("");
 const [active,setActive]=useState(initial.ranked[0].id);
 const [detail,setDetail]=useState(false);
 const [index,setIndex]=useState(false);
 const [connections,setConnections]=useState(false);
 const [why,setWhy]=useState(false);
 const [about,setAbout]=useState(false);
 const stage=useRef<HTMLElement>(null);
 const heading=useRef<HTMLHeadingElement>(null);
 const reduced=useReducedMotion();
 const p=getProject(active)!;
 const ordered=plan.ranked.map(d=>getProject(d.id)!).filter(Boolean);
 const others=ordered.filter(x=>x.id!==active);
 const decision=plan.ranked.find(d=>d.id===active);
 const focusLabel=intentions.find(i=>i.id===plan.focus)!.label;
 const transition={duration:reduced?0:0.22};
 const image=p.asset&&availableImages.includes(p.asset)?p.asset:p.fallback;
 function apply(focus:Focus,query=""){
   const next=planIntent(focus,query);
   setPlan(next);setActive(next.ranked[0].id);setDetail(next.depth==="detail");setIndex(false);setConnections(false);setWhy(false);
 }
 function choose(focus:Focus){setInput("");apply(focus);}
 function select(id:string){
   setActive(id);setIndex(false);setDetail(false);setConnections(false);setWhy(false);
   requestAnimationFrame(()=>{heading.current?.focus({preventScroll:true});if(stage.current&&stage.current.getBoundingClientRect().top<0)stage.current.scrollIntoView({block:"start",behavior:reduced?"auto":"smooth"});});
 }
 function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();apply("all",input);}
 function intro(project:Project){
   if(plan.focus==="education")return project.id==="unblank"?project.overview:project.evidence;
   if(plan.focus==="technology"||plan.focus==="ai")return project.tech;
   if(plan.focus==="design")return project.process;
   return project.overview;
 }
 return <div className="mx-auto max-w-[1120px] px-6 sm:px-10 lg:px-12">
   <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#d0cfc8] py-5">
     <span className="text-sm font-bold tracking-tight">BRENDAN DONNELLY<span className="text-[#a63820]">.</span></span>
     <div className="flex items-center gap-5"><button type="button" className={action} onClick={()=>setAbout(v=>!v)} aria-expanded={about}>{about?"Close about":"About"}</button><button type="button" className={action} onClick={()=>{setIndex(v=>!v);setConnections(false);}} aria-expanded={index}>{index?"Close index":"All work"} <span aria-hidden="true">↗</span></button></div>
   </header>
   {about&&<section className="border-b border-[#d0cfc8] py-6" aria-label="About Brendan Donnelly"><p className="max-w-3xl text-base leading-relaxed">Creative practitioner and founder working across art direction, brand innovation, film, interactive design and emerging technology. MSc, University of Oxford · MA, Graphic Design · BA, Fine Art. Published in MIT Press&apos;s Design Issues; expert commentary in WIRED.</p><a href="mailto:brendan@designxdm.com" className="mt-3 inline-block text-sm font-semibold underline underline-offset-4">Get in touch ↗</a></section>}
   <section className="pb-8 pt-10 sm:pt-14">
     <h1 className="max-w-3xl text-[clamp(2.7rem,6.2vw,5.5rem)] font-black leading-[0.96] tracking-[-0.065em]">Creativity has no<br className="hidden sm:block"/> fixed <span className="text-[#a63820]">interface.</span></h1>
     <p className="mt-4 max-w-xl text-base leading-relaxed text-[#55554f]">An exploration of design, intelligence and emerging creative technologies.</p>
     <form onSubmit={submit} className="mt-8 flex max-w-3xl items-center gap-3 border-b border-[#888780] pb-2">
       <label htmlFor="portfolio-intent" className="sr-only">What would you like to explore?</label>
       <input id="portfolio-intent" value={input} onChange={e=>setInput(e.target.value)} placeholder="What would you like to explore?" maxLength={240} className="min-w-0 flex-1 bg-transparent py-2 text-lg tracking-tight outline-none placeholder:text-[#62625c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a63820] sm:text-xl"/>
       <button type="submit" className="px-2 py-1 text-xl font-semibold text-[#a63820] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#a63820]" aria-label="Explore your intention">→</button>
     </form>
     <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3" role="group" aria-label="Choose an intention">{intentions.map(i=><button type="button" key={i.id} aria-pressed={plan.focus===i.id} onClick={()=>choose(i.id)} className={`border-b pb-1 text-xs font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#a63820] ${plan.focus===i.id?"border-[#a63820] text-[#a63820]":"border-transparent text-[#55554f] hover:border-[#a63820]"}`}>{i.label}</button>)}</div>
   </section>
   <section ref={stage} id="exhibition" aria-label="Selected work" className="scroll-mt-4 border-t border-[#d0cfc8] pb-8 pt-5">
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
     <p className={label} aria-live="polite">{index?"Complete index":focusLabel} <span className="ml-2 text-[#a63820]">/</span> <span className="ml-2">{index?projects.length+" projects":"Selected work"}</span></p>
     <div className="flex items-center gap-4"><button type="button" className={action} onClick={()=>setWhy(v=>!v)} aria-expanded={why}>{why?"Hide reason":"Why this?"}</button>{plan.focus!=="all"||plan.query?<button type="button" className={action} onClick={()=>choose("all")}>Reset</button>:null}</div>
    </div>
    {why&&<p className="mb-5 max-w-2xl border-l border-[#a63820] pl-3 text-sm leading-relaxed text-[#55554f]">{plan.reason} {decision?.reason} This prototype uses deterministic intent matching, not a live AI model.</p>}
    {index?<div>{projects.map((item,i)=><button type="button" key={item.id} onClick={()=>select(item.id)} className="group grid w-full grid-cols-[32px_minmax(0,1fr)_auto] items-baseline gap-3 border-b border-[#d0cfc8] py-4 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#a63820]"><span className={label}>{String(i+1).padStart(2,"0")}</span><span><span className="block text-xl font-bold tracking-tight group-hover:text-[#a63820]">{item.title}</span><span className="mt-1 block text-xs text-[#55554f]">{item.kind}</span></span><span className="text-[#a63820]" aria-hidden="true">↗</span></button>)}</div>:
    <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,0.4fr)] md:gap-12">
     <div className="min-w-0">
      <AnimatePresence mode="wait" initial={false}>
       <motion.article key={p.id} initial={reduced?false:{opacity:0,y:5}} animate={{opacity:1,y:0}} exit={reduced?{opacity:1}:{opacity:0,y:-5}} transition={transition}>
        {image&&<div className="relative mb-5 aspect-[16/9] overflow-hidden bg-[#e5e4df]"><Image src={image} alt={image===p.fallback?"Student football-shirt design from the Wychwood School hackathon":p.title+" project screenshot"} fill sizes="(max-width: 768px) 100vw, 700px" className="object-contain"/></div>}
        {p.video&&<video src={p.video} controls preload="metadata" playsInline className="mb-5 aspect-video w-full bg-black" aria-label="Creative technology showreel"/>}
        <p className={label}>{p.kind}</p>
        <h2 ref={heading} tabIndex={-1} className="mt-2 text-[clamp(2.25rem,4.6vw,4rem)] font-black leading-[0.98] tracking-[-0.055em] outline-none">{p.title}</h2>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-[#55554f]">{intro(p)}</p>
        <p className="mt-4 max-w-xl text-sm font-semibold leading-relaxed">{p.evidence}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <button type="button" onClick={()=>setDetail(v=>!v)} aria-expanded={detail} className="border-b border-[#a63820] pb-1 text-sm font-semibold text-[#a63820] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a63820]">{detail?"Less detail −":"Project details +"}</button>
          {p.href&&<a href={p.href} target={p.href.startsWith("http")?"_blank":undefined} rel="noopener noreferrer" className={action}>Visit project ↗</a>}
          <button type="button" onClick={()=>setConnections(v=>!v)} aria-expanded={connections} className={action}>{connections?"Hide connections":"Related ideas"}</button>
        </div>
        {detail&&<motion.div initial={reduced?false:{opacity:0}} animate={{opacity:1}} transition={transition} className="mt-6 space-y-5 border-t border-[#d0cfc8] pt-5"><div><p className={label}>Objective</p><p className="mt-2 text-sm leading-relaxed">{p.overview}</p></div><div><p className={label}>Creative process</p><p className="mt-2 text-sm leading-relaxed">{p.process}</p></div><div><p className={label}>Technology and design decisions</p><p className="mt-2 text-sm leading-relaxed">{p.tech}</p></div></motion.div>}
        {connections&&<motion.div initial={reduced?false:{opacity:0}} animate={{opacity:1}} transition={transition} className="mt-6 border-t border-[#d0cfc8] pt-5"><p className={label}>Connections from {p.title}</p>{related(p.id).map(edge=><button type="button" onClick={()=>select(edge.id)} key={edge.id} className="group mt-3 block w-full border-l border-[#a63820] pl-4 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#a63820]"><span className="block text-[11px] font-semibold text-[#a63820]">{edge.label}</span><span className="mt-1 block font-semibold group-hover:underline">{getProject(edge.id)?.title} ↗</span><span className="mt-1 block text-xs leading-relaxed text-[#55554f]">{edge.reason}</span></button>)}</motion.div>}
       </motion.article>
      </AnimatePresence>
     </div>
     <aside aria-label="Other projects" className="border-t border-[#d0cfc8] pt-5 md:border-l md:border-t-0 md:pl-6 md:pt-0">
       <p className={label}>Explore next</p>
       <motion.div layout={!reduced} className="mt-2">{others.slice(0,4).map(item=><motion.div layout={!reduced} transition={transition} key={item.id}><button type="button" onClick={()=>select(item.id)} className="group flex w-full items-start justify-between gap-2 border-b border-[#d0cfc8] py-4 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#a63820]"><span><span className="block text-base font-bold leading-tight tracking-tight group-hover:text-[#a63820]">{item.title}</span><span className="mt-1 block text-[11px] leading-relaxed text-[#55554f]">{item.kind}</span></span><span className="text-[#a63820]" aria-hidden="true">↗</span></button></motion.div>)}</motion.div>
       <button type="button" onClick={()=>setIndex(true)} className="mt-5 text-xs font-semibold underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#a63820]">View all {projects.length} projects →</button>
     </aside>
    </div>}
   </section>
   <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#d0cfc8] py-5 text-xs text-[#686862]"><span>© 2026 Brendan Donnelly</span><span>Intent-led interface experiment · deterministic prototype</span></footer>
 </div>;
}
