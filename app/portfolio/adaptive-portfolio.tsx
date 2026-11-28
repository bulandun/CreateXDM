"use client";
import {useEffect,useRef,useState,type FormEvent} from "react";
import {motion,useReducedMotion} from "framer-motion";
import Image from "next/image";
import {projects,intentions,planIntent,getProject,related,contextText,type Focus,type Depth,type Project,type Decision} from "./intent-engine.mjs";

const initial=planIntent();
const controls="text-sm font-semibold underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b84122]";
const fine="text-[11px] font-bold uppercase tracking-[0.15em] text-[#676762]";
function projectOrThrow(id:string){return getProject(id)!;}

export default function AdaptivePortfolio({availableImages}:{availableImages:string[]}){
 const [plan,setPlan]=useState(initial);
 const [input,setInput]=useState("");
 const [depth,setDepth]=useState<Depth>("overview");
 const [active,setActive]=useState(initial.ranked[0].id);
 const [browse,setBrowse]=useState(false);
 const [explain,setExplain]=useState(false);
 const [map,setMap]=useState(false);
 const panel=useRef<HTMLElement>(null);
 const heading=useRef<HTMLHeadingElement>(null);
 const reduce=useReducedMotion();
 const transition={duration:reduce?0:0.38};
 const selection=projectOrThrow(active);
 const lead=projectOrThrow(plan.ranked[0].id);
 const focusLabel=intentions.find(i=>i.id===plan.focus)!.label;
 function apply(focus:Focus,query=""){
   const next=planIntent(focus,query);
   setPlan(next);setActive(next.ranked[0].id);setDepth("overview");setBrowse(false);
   if(next.depth==="detail"&&query){setDepth("detail");}
 }
 function choose(focus:Focus){setInput("");apply(focus);}
 function submit(e:FormEvent){e.preventDefault();apply("all",input);}
 function zoom(id:string,next:Depth="project"){setActive(id);setDepth(next);setBrowse(false);}
 function reset(){choose("all");setMap(false);setExplain(false);}
 useEffect(()=>{if(depth!=="overview")heading.current?.focus({preventScroll:true});},[depth,active]);
 const media=(p:Project,large=false)=>{
   const image=p.asset&&availableImages.includes(p.asset)?p.asset:p.fallback;
   if(image)return <div className={`relative overflow-hidden bg-[#e4e3dd] ${large?"aspect-[16/10]":"aspect-[16/10]"}`}><Image src={image} alt={p.title==="Unblank the Canvas"&&image===p.fallback?"Student football-shirt design from the Wychwood School hackathon":p.title+" project screenshot"} fill sizes={large?"(max-width: 768px) 100vw, 66vw":"(max-width: 768px) 100vw, 33vw"} className="object-contain" /></div>;
   if(p.video&&depth!=="overview")return <video src={p.video} controls preload="metadata" playsInline className="aspect-video w-full bg-black" aria-label="Creative technology showreel"/>;
   if(p.video)return <div className="flex aspect-[16/10] items-center justify-center bg-[#dfded8] text-5xl" aria-hidden="true">▶</div>;
   return <div className="flex min-h-[155px] flex-col justify-between border-y border-[#d0cfc7] bg-[#e9e8e2] p-5 md:p-7"><span className={fine}>{p.kind}</span><span className="text-[clamp(2rem,4vw,4.2rem)] font-black leading-[0.94] tracking-[-0.055em]">{p.headline}</span><span className="mt-5 text-xs font-semibold text-[#676762]">Exhibition text / {p.title}</span></div>;
 };
 function card(d:Decision){
   const p=projectOrThrow(d.id),large=d.role==="lead";
   return <motion.article key={p.id} layout={!reduce} transition={transition} className={`min-w-0 ${large?"md:col-span-2":"md:col-span-1"}`}>
      <button type="button" onClick={()=>zoom(p.id)} className="group block w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b84122]">
       {media(p,large)}
       <div className="mt-4 flex items-start justify-between gap-4"><div><p className={fine}>{p.kind}</p><h3 className={`mt-2 font-black tracking-[-0.045em] group-hover:text-[#a63820] ${large?"text-4xl md:text-6xl":"text-2xl md:text-3xl"}`}>{p.title}</h3></div><span className="text-2xl text-[#a63820]" aria-hidden="true">↗</span></div>
       <p className={`mt-3 max-w-2xl leading-relaxed text-[#565650] ${large?"text-lg":"text-sm"}`}>{contextText(p,plan.focus,"overview")}</p>
       {explain&&<p className="mt-3 text-xs text-[#8e3a26]">{d.reason}</p>}
      </button>
   </motion.article>;
 }
 return <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
   <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#c9c8c0] py-5 text-sm"><span className="font-bold tracking-tight">BRENDAN DONNELLY <span className="ml-2 text-[#a63820]">/</span> <span className="ml-2 font-normal">Selected work</span></span><button type="button" onClick={()=>{setBrowse(v=>!v);setDepth("overview");}} className={controls}>{browse?"Return to exhibition":"Browse as list"} ↗</button></header>
   <motion.section initial={reduce?false:{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={transition} className="border-b border-[#c9c8c0] pb-9 pt-10 md:pb-14 md:pt-16">
    <p className={fine}>An experiment in agentic interfaces / 01</p>
    <h1 className="mt-5 max-w-[1200px] text-[clamp(3rem,9vw,9rem)] font-black leading-[0.86] tracking-[-0.078em]">Creativity has<br className="hidden sm:block"/> no fixed <span className="text-[#a63820]">interface.</span></h1>
    <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#565650] md:text-xl">An exploration of design, intelligence and emerging creative technologies.</p>
    <div className="mt-9 md:mt-12"><h2 className="text-xl font-bold tracking-tight">What would you like to explore?</h2>
     <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3" role="group" aria-label="Choose your intention">{intentions.map(i=><button type="button" key={i.id} aria-pressed={!browse&&plan.focus===i.id} onClick={()=>choose(i.id)} className={`border-b-2 pb-1 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b84122] ${!browse&&plan.focus===i.id?"border-[#a63820] text-[#a63820]":"border-transparent text-[#343430] hover:border-[#a63820]"}`}>{i.label}</button>)}</div>
     <form onSubmit={submit} className="mt-6 flex max-w-3xl gap-3 border-b border-[#888780] pb-2"><label htmlFor="exhibition-intent" className="sr-only">Describe your intention</label><input id="exhibition-intent" value={input} onChange={e=>setInput(e.target.value)} placeholder="Or describe what interests you…" maxLength={240} className="min-w-0 flex-1 bg-transparent py-2 text-base outline-none placeholder:text-[#696963] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a63820] md:text-xl"/><button type="submit" className="shrink-0 px-2 text-lg font-semibold text-[#a63820] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a63820]" aria-label="Apply your intention">Explore →</button></form>
    </div>
   </motion.section>
   <section ref={panel} id="exhibition" className="py-8 md:py-12" aria-label="Adaptive exhibition">
    <div className="flex flex-wrap items-end justify-between gap-5 border-b border-[#c9c8c0] pb-5">
     <div aria-live="polite"><p className={fine}>{browse?"Conventional view":"Adaptive composition"} / {browse?"All projects":focusLabel}</p><h2 className="mt-2 text-3xl font-black tracking-[-0.05em] md:text-5xl">{browse?"Complete index":depth==="overview"?"An exhibition of ideas":selection.title}</h2><p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#565650]">{browse?"Every project in a predictable list.":plan.reason}</p></div>
     <div className="flex flex-wrap gap-x-4 gap-y-3 text-sm"><button type="button" onClick={()=>setExplain(v=>!v)} aria-pressed={explain} className={controls}>{explain?"Hide rationale":"Why this view?"}</button><button type="button" onClick={()=>{setMap(v=>!v);setBrowse(false);}} aria-pressed={map} className={controls}>{map?"Hide connections":"Connections"}</button><button type="button" onClick={reset} className={controls}>Reset ↺</button></div>
    </div>
    {explain&&<div className="mt-4 border-l-2 border-[#a63820] pl-4 text-sm leading-relaxed text-[#565650]"><p>Local rules score the documented portfolio knowledge against your intention. The highest-ranked project becomes the lead exhibit, the next two support it, and the remaining work stays accessible. No AI-generated claims or model calls.</p>{plan.query&&<p className="mt-1">Your request: “{plan.query}”</p>}</div>}
    {!browse&&<div className="mt-5 flex flex-wrap items-center gap-4" role="group" aria-label="Semantic zoom"><span className={fine}>Semantic zoom</span>{(["overview","project","detail"] as Depth[]).map(d=><button type="button" key={d} onClick={()=>setDepth(d)} aria-pressed={depth===d} className={`border-b pb-1 capitalize text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a63820] ${depth===d?"border-[#a63820] text-[#a63820]":"border-transparent text-[#565650] hover:underline"}`}>{d}</button>)}</div>}
    {browse?<div className="mt-5">{projects.map((p,i)=><article className="grid gap-4 border-b border-[#c9c8c0] py-5 sm:grid-cols-[48px_minmax(0,1fr)_minmax(0,1.4fr)]" key={p.id}><span className={fine}>{String(i+1).padStart(2,"0")}</span><div><p className={fine}>{p.kind}</p><h3 className="mt-1 text-xl font-bold">{p.title}</h3><button type="button" onClick={()=>zoom(p.id)} className={controls}>View project ↗</button></div><div><p className="text-sm text-[#565650]">{p.overview}</p><p className="mt-2 text-sm font-semibold">{p.evidence}</p></div></article>)}</div>:depth==="overview"?
    <motion.div layout={!reduce} transition={transition} className="mt-8">
      <div className="grid items-start gap-x-10 gap-y-10 md:grid-cols-3">{plan.ranked.slice(0,1).map(card)}<div className="grid gap-10">{plan.ranked.slice(1,3).map(card)}</div></div>
      <div className="mt-12 border-t border-[#c9c8c0] pt-5"><p className={fine}>Further works / Complete practice</p><div className="mt-3 grid gap-x-8 md:grid-cols-2">{plan.ranked.slice(3).map(d=>{const p=projectOrThrow(d.id);return <motion.div layout={!reduce} key={p.id} transition={transition}><button type="button" onClick={()=>zoom(p.id)} className="group flex w-full items-center justify-between gap-4 border-b border-[#c9c8c0] py-4 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a63820]"><span><span className="block text-lg font-bold group-hover:text-[#a63820]">{p.title}</span><span className="block text-xs text-[#676762]">{p.kind}{explain?" · "+d.reason:""}</span></span><span className="text-[#a63820]" aria-hidden="true">↗</span></button></motion.div>;})}</div></div>
    </motion.div>:
    <motion.article key={selection.id} layout={!reduce} transition={transition} initial={reduce?false:{opacity:0,y:6}} animate={{opacity:1,y:0}} className="mt-8 grid gap-8 md:grid-cols-[1.3fr_1fr] md:gap-12">
      <div>{media(selection,true)}{selection.href&&<a href={selection.href} target={selection.href.startsWith("http")?"_blank":undefined} rel="noopener noreferrer" className="mt-4 inline-block text-sm font-bold underline underline-offset-4">Visit project / source ↗</a>}</div>
      <div><p className={fine}>{selection.kind}</p><h3 ref={heading} tabIndex={-1} className="mt-3 text-4xl font-black leading-[0.95] tracking-[-0.055em] outline-none md:text-6xl">{selection.headline}</h3><p className="mt-5 text-lg leading-relaxed text-[#565650]">{selection.overview}</p><div className="mt-6 border-t border-[#c9c8c0] pt-4"><p className={fine}>Creative approach</p><p className="mt-2 leading-relaxed">{selection.process}</p></div><div className="mt-6 border-t border-[#c9c8c0] pt-4"><p className={fine}>Evidence and outcomes</p><p className="mt-2 font-semibold">{selection.evidence}</p></div>
      {depth==="detail"&&<div className="mt-6 border-t border-[#c9c8c0] pt-4"><p className={fine}>Technology / Design decisions</p><p className="mt-2 leading-relaxed">{selection.tech}</p><p className="mt-3 text-xs text-[#676762]">Grounded in the existing portfolio record. No additional results inferred.</p></div>}
      <div className="mt-7 flex flex-wrap gap-5"><button type="button" onClick={()=>setDepth(depth==="project"?"detail":"project")} className={controls}>{depth==="project"?"Zoom into detail +":"Back to project −"}</button><button type="button" onClick={()=>setDepth("overview")} className={controls}>Return to overview ↖</button></div>
      </div></motion.article>}
    {!browse&&(map||depth!=="overview")&&<motion.section layout={!reduce} transition={transition} className="mt-12 border-t border-[#c9c8c0] pt-6" aria-label="Project connections"><div className="flex flex-wrap items-center justify-between gap-4"><div><p className={fine}>Knowledge relationships</p><h3 className="mt-2 text-2xl font-black tracking-tight">Ideas in conversation.</h3></div><label className="text-xs font-bold text-[#565650]">Explore connections from <select value={active} onChange={e=>setActive(e.target.value)} className="ml-2 max-w-[180px] border border-[#c9c8c0] bg-transparent p-2 text-sm text-[#191a17] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#a63820]">{projects.map(p=><option key={p.id} value={p.id}>{p.title}</option>)}</select></label></div>
      <div className="mt-6 grid items-center gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-0"><div className="border border-[#a63820] p-5"><p className={fine}>Selected exhibit</p><h4 className="mt-2 text-2xl font-black tracking-tight">{selection.title}</h4><p className="mt-2 text-sm text-[#565650]">{selection.overview}</p></div><div className="grid gap-3">{related(active).map(edge=><div key={edge.id} className="grid items-center gap-2 md:grid-cols-[minmax(120px,1fr)_minmax(0,1.5fr)] md:gap-0"><div className="relative border-l border-[#a63820] py-2 pl-3 md:border-l-0 md:border-t md:pl-3"><span className="text-[11px] font-bold text-[#a63820]">{edge.label}</span></div><button type="button" onClick={()=>zoom(edge.id)} className="border border-[#c9c8c0] p-4 text-left transition-colors hover:border-[#a63820] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#a63820]"><span className="font-bold">{projectOrThrow(edge.id).title} ↗</span><span className="mt-1 block text-xs leading-relaxed text-[#565650]">{edge.reason}</span></button></div>)}</div></div>
    </motion.section>}
   </section>
   <section className="grid gap-6 border-t border-[#c9c8c0] py-10 md:grid-cols-[1fr_1.4fr]"><div><p className={fine}>About</p><h2 className="mt-3 text-4xl font-black leading-none tracking-[-0.055em] md:text-5xl">Curiosity.<br/>Craft.<br/>Technology.</h2></div><div><p className="text-lg leading-relaxed text-[#565650]">Senior creative practitioner and founder with over 15 years of international experience across art direction, brand innovation, film, photography, experiential design and emerging technology. I combine hands-on design, writing and prototyping with creative leadership, agency collaboration and technical storytelling.</p><p className="mt-4 text-sm leading-relaxed text-[#565650]">MSc, University of Oxford · MA, Graphic Design · BA, Fine Art. Published in MIT Press&apos;s Design Issues; expert commentary in WIRED. Adobe Creative Educator Leader.</p><a href="mailto:brendan@designxdm.com" className="mt-5 inline-block font-bold underline underline-offset-4">Get in touch ↗</a></div></section>
   <footer className="flex flex-wrap justify-between gap-4 border-t border-[#c9c8c0] py-6 text-xs text-[#676762]"><span>© 2026 Brendan Donnelly / Experimental interface</span><span>Deterministic intent engine · No live AI model</span><a href="#top" className="underline">Back to top ↑</a></footer>
 </div>;
}
