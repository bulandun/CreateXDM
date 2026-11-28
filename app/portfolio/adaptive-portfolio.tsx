"use client";

import { useState, type FormEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";

const cases = [
 {id:"designxdm",name:"DesignXDM",kind:"Product / AI",color:"#ff86b8",mark:"◇",summary:"Meaningful visual discovery, not just faster image generation.",evidence:"50,000+ uses of an early design GPT; twice GPT of the Week.",process:"Agentic visual research, reference curation, interface design, provenance and creative judgement.",href:"https://www.designxdm.com"},
 {id:"unblank",name:"Unblank the Canvas",kind:"Experiential / Design",color:"#a8ff43",mark:"▦",summary:"A creative hackathon that turns research into original design.",evidence:"35 students in 11 teams at Wychwood School.",process:"Designed briefs, facilitated the four-stage creative process and developed an Adobe Express football-shirt design add-on.",href:"/#student-work"},
 {id:"eldernight",name:"Eldernight",kind:"Interactive / Art direction",color:"#ffe24e",mark:"✦",summary:"Retro fantasy worlds and playable interactive experiments.",evidence:"Interactive game prototypes and original visual direction.",process:"Pixel-art world-building, AI-assisted development and rapid game prototyping.",href:"https://eldernight.com"},
 {id:"lynk",name:"Lynk & Co",kind:"Brand / Creative leadership",color:"#89c8fa",mark:"◎",summary:"International automotive brand development and launch campaigns.",evidence:"Creative work for the Lynk & Co 01 and 02 launches.",process:"Visual identity, campaign direction, agency collaboration, film, photography and localisation.",href:"#case-lynk"},
 {id:"colab",name:"Co:lab",kind:"Open innovation",color:"#b5d5fa",mark:"⊕",summary:"Connecting designers, engineers and universities around real challenges.",evidence:"1,000+ competition entries; three concepts adopted in company products.",process:"Designed collaborative briefs, events, judging and development pathways with technology partners.",href:"#case-colab"},
 {id:"geely",name:"Geely documentaries",kind:"Film / Storytelling",color:"#ffad73",mark:"▸",summary:"Human stories behind mobility and technology.",evidence:"Six international documentaries for Geely's 30th anniversary.",process:"Creative direction and international documentary production across China, Europe and the UK.",href:"#case-geely"},
 {id:"reports",name:"Geely Holding",kind:"B2B / Technical storytelling",color:"#dfc5ff",mark:"≋",summary:"Making complex corporate and sustainability information meaningful.",evidence:"Led the first two global sustainability reports.",process:"Coordinated technical and business information across Volvo, Polestar, Lotus and other business units.",href:"#case-reports"},
 {id:"showreel",name:"Creative technology showreel",kind:"Multimedia / AI workflows",color:"#f5a7e4",mark:"◈",summary:"From generative visual development to finished moving image.",evidence:"An existing showreel and documented creative production workflow.",process:"Vertex AI, visual iteration, video editing and sound design.",href:"#showreel"},
 {id:"research",name:"Future interfaces",kind:"Agentic UX / Research",color:"#b9efda",mark:"⌘",summary:"Exploring interaction beyond the traditional chat interface.",evidence:"This portfolio is a working, rule-based interaction prototype.",process:"Intent-driven composition, visible rationale, user-controlled depth and reversible changes.",href:"#case-research"}
] as const;

const modes = {
 all:{label:"Discover everything",order:["designxdm","unblank","eldernight","lynk","colab","geely","reports","showreel","research"],why:"A cross-section of product, brand, storytelling and interactive design."},
 leadership:{label:"Creative leadership",order:["lynk","colab","geely","reports","designxdm","unblank","showreel","eldernight","research"],why:"International brand development, agency collaboration and delivery at scale lead this view."},
 ai:{label:"AI & technology",order:["designxdm","research","showreel","eldernight","unblank","reports","colab","lynk","geely"],why:"Hands-on AI workflows, interface experiments and creative technology are prioritised."},
 storytelling:{label:"Visual storytelling",order:["geely","showreel","reports","lynk","designxdm","eldernight","colab","unblank","research"],why:"Film, multimedia and technical storytelling come first."},
 interactive:{label:"Interactive experiences",order:["eldernight","unblank","research","designxdm","colab","showreel","lynk","geely","reports"],why:"Interactive prototypes, experiences and participatory creative work lead this view."},
 business:{label:"Business & technology",order:["reports","lynk","colab","designxdm","geely","showreel","research","unblank","eldernight"],why:"Complex business communication, cross-functional delivery and innovation evidence are prioritised."}
} as const;
type Mode = keyof typeof modes;
type Depth = "overview" | "process" | "impact";
const modeKeys = Object.keys(modes) as Mode[];
const depths: {id:Depth; label:string}[] = [{id:"overview",label:"Overview"},{id:"process",label:"Creative process"},{id:"impact",label:"Evidence & impact"}];

export default function AdaptivePortfolio(){
 const [mode,setMode]=useState<Mode>("all");
 const [depth,setDepth]=useState<Depth>("overview");
 const [query,setQuery]=useState("");
 const [notice,setNotice]=useState("");
 const [showAll,setShowAll]=useState(false);
 const reduced=useReducedMotion();
 const selected=modes[mode];
 const ordered=selected.order.map(id=>cases.find(c=>c.id===id)!);
 const visible=showAll?ordered:ordered.slice(0,4);
 function choose(next:Mode){setMode(next);setShowAll(false);setNotice("");}
 function reset(){choose("all");setDepth("overview");setQuery("");}
 function interpret(e:FormEvent<HTMLFormElement>){
   e.preventDefault();
   const q=query.toLowerCase().trim();
   if(!q){setNotice("Choose a focus below, or describe what you want to find.");return;}
   const matches: [Mode,RegExp][]=[
     ["leadership",/lead|agency|agencies|team|brand|campaign|director|automotive/],
     ["ai",/\bai\b|agent|gemini|vertex|generative|workflow|prototype|machine learning/],
     ["storytelling",/film|video|story|documentary|visual narrative|multimedia|content/],
     ["interactive",/game|play|interactive|experien|workshop|hackathon|\bux\b|\bui\b/],
     ["business",/business|b2b|technical|enterprise|sustainab|stakeholder|report|cloud/]
   ];
   const hits=matches.filter(([,re])=>re.test(q));
   if(!hits.length){setNotice("No clear match. Choose a focus below to guide the workspace.");return;}
   choose(hits[0][0]);
   if(/impact|result|metric|evidence|achieve/.test(q))setDepth("impact");
   else if(/process|how|workflow|method/.test(q))setDepth("process");
   setNotice(hits.length>1?"Several interests matched; the first matching focus is shown. You can change it below.":"Workspace rearranged to match your request.");
 }
 return <section id="adaptive" className="py-10 md:py-16" aria-labelledby="adaptive-title">
   <div className="grid gap-5 md:grid-cols-[1.4fr_0.6fr] md:items-end">
     <div><p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#59614f]">An experiment in agentic UX / 001</p><h1 id="adaptive-title" className="mt-4 text-[clamp(2.7rem,6vw,6.1rem)] font-black leading-[0.95] tracking-[-0.06em]">What do you<br/>want to <em className="font-serif font-normal">discover?</em></h1></div>
     <p className="max-w-md text-base leading-relaxed text-[#555b4e]">What if interfaces were designed around intention, rather than navigation? Choose what matters to you and watch the portfolio reorganise itself. <a href="#projects" className="mt-3 block w-fit border-b border-[#555b4e] text-sm font-bold">Browse the conventional portfolio ↓</a></p>
   </div>
   <div className="mt-8 overflow-hidden rounded-2xl border border-[#323a35] bg-[#101713] text-[#f6f5ef] shadow-[0_20px_60px_-30px_rgba(16,23,19,0.5)]">
     <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 px-5 py-4 md:px-7"><div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.13em] text-[#b7f86b]"><span className="h-2 w-2 rounded-full bg-[#a8ff43]"/>Adaptive workspace <span className="text-[#8a9b8f]">/ Prototype</span></div><button type="button" onClick={reset} className="rounded border border-white/25 px-3 py-1.5 text-xs font-bold hover:border-[#a8ff43] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#a8ff43]">Reset ↺</button></div>
     <div className="grid md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.7fr)]">
       <div className="border-b border-white/15 p-5 md:border-b-0 md:border-r md:p-7">
         <form onSubmit={interpret}><label htmlFor="portfolio-intent" className="text-xs font-semibold text-[#bdcabe]">Your intention</label><div className="mt-2 flex gap-2"><input id="portfolio-intent" value={query} onChange={e=>setQuery(e.target.value)} placeholder="e.g. Show me AI workflows" className="min-w-0 flex-1 rounded-md border border-white/25 bg-[#202b23] px-3 py-3 text-sm text-white placeholder:text-[#a1afa2] focus:outline focus:outline-2 focus:outline-[#a8ff43]"/><button type="submit" aria-label="Apply intention" className="rounded-md bg-[#a8ff43] px-3 font-black text-[#101713] hover:bg-white">→</button></div></form>
         <p className="mt-6 text-[10px] font-bold uppercase tracking-widest text-[#a6b5a7]">Or choose a focus</p>
         <div className="mt-3 grid gap-2 sm:grid-cols-2 md:grid-cols-1">{modeKeys.map(key=><button key={key} type="button" aria-pressed={mode===key} onClick={()=>choose(key)} className={`flex items-center justify-between rounded-md border px-3 py-2.5 text-left text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#a8ff43] ${mode===key?"border-[#a8ff43] bg-[#a8ff43]/10 text-[#c7fa95]":"border-white/15 text-[#e3e9e1] hover:border-white/50"}`}><span>{modes[key].label}</span><span aria-hidden="true">{mode===key?"●":"↗"}</span></button>)}</div>
         <p className="mt-6 text-[10px] font-bold uppercase tracking-widest text-[#a6b5a7]">Level of detail</p>
         <div className="mt-3 flex flex-wrap gap-2">{depths.map(d=><button key={d.id} type="button" aria-pressed={depth===d.id} onClick={()=>setDepth(d.id)} className={`rounded-full border px-3 py-1.5 text-xs font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#a8ff43] ${depth===d.id?"border-[#a8ff43] bg-[#a8ff43] text-[#101713]":"border-white/25 text-[#d2dcd2] hover:border-white"}`}>{d.label}</button>)}</div>
         <p className="mt-5 text-xs leading-relaxed text-[#a1afa2]">This prototype uses local rules to interpret intent; no live AI model or personal data collection.</p>
       </div>
       <div className="min-w-0 p-5 md:p-7">
         <div aria-live="polite" className="mb-5"><p className="font-mono text-[10px] uppercase tracking-widest text-[#b7f86b]">Workspace / {selected.label}</p><h2 className="mt-2 text-2xl font-bold tracking-tight md:text-3xl">{mode==="all"?"Explore my work":selected.label}</h2><p className="mt-2 text-sm leading-relaxed text-[#c5d2c5]">{selected.why}</p>{notice&&<p className="mt-2 text-xs text-[#d4f6af]">{notice}</p>}</div>
         <motion.div layout={!reduced} className="grid gap-3 sm:grid-cols-2">{visible.map((item,i)=><motion.article layout={!reduced} key={item.id} initial={reduced?false:{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={reduced?{duration:0}:{layout:{duration:.38},opacity:{duration:.22},y:{duration:.22}}} className="flex min-w-0 flex-col rounded-xl border border-white/15 bg-[#202b23] p-4 md:p-5" style={i===0?{borderColor:item.color}:undefined}><div className="flex items-start justify-between gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-lg text-2xl font-bold" style={{backgroundColor:item.color,color:"#101713"}} aria-hidden="true">{item.mark}</div><span className="font-mono text-[10px] text-[#a1afa2]">0{i+1}</span></div><p className="mt-4 text-[10px] font-bold uppercase tracking-wider" style={{color:item.color}}>{item.kind}</p><h3 className="mt-1 text-lg font-bold leading-snug">{item.name}</h3><p className="mt-2 flex-1 text-sm leading-relaxed text-[#d5dfd5]">{depth==="overview"?item.summary:depth==="process"?item.process:item.evidence}</p><a href={item.href} target={item.href.startsWith("http")?"_blank":undefined} rel={item.href.startsWith("http")?"noopener noreferrer":undefined} className="mt-4 w-fit text-xs font-bold underline decoration-white/30 underline-offset-4 hover:decoration-current focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#a8ff43]" style={{color:item.color}}>Explore evidence ↗</a></motion.article>)}</motion.div>
         <button type="button" onClick={()=>setShowAll(v=>!v)} className="mt-5 text-sm font-semibold text-[#c7fa95] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#a8ff43]">{showAll?"Show first four":"Show all nine projects"} {showAll?"↑":"↓"}</button>
       </div>
     </div>
   </div>
 </section>;
}
