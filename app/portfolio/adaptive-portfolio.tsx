"use client";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

const cases = [
 {id:"designxdm",name:"DesignXDM",kind:"Generative AI / Conceptual design",color:"#ff86b8",mark:"◇",summary:"Meaningful visual discovery, not just faster image generation.",evidence:"50,000+ uses of an early design GPT; twice GPT of the Week.",process:"Hands-on generative AI workflows, reference curation, conceptual design, rapid prototyping, provenance and creative judgement. Designed to help creative teams move from brief to meaningful visual direction.",href:"https://www.designxdm.com"},
 {id:"unblank",name:"Unblank the Canvas",kind:"Experiential / Design",color:"#a8ff43",mark:"▦",summary:"A creative hackathon that turns research into original design.",evidence:"35 students in 11 teams at Wychwood School.",process:"Designed briefs, facilitated the four-stage creative process and developed an Adobe Express football-shirt design add-on.",href:"/#student-work"},
 {id:"eldernight",name:"Eldernight",kind:"Interactive / Art direction",color:"#ffe24e",mark:"✦",summary:"Retro fantasy worlds and playable interactive experiments.",evidence:"Interactive game prototypes and original visual direction.",process:"Pixel-art world-building, AI-assisted development and rapid game prototyping.",href:"https://eldernight.com"},
 {id:"lynk",name:"Lynk & Co",kind:"Brand / Art direction / Campaigns",color:"#89c8fa",mark:"◎",summary:"International automotive brand development and launch campaigns.",evidence:"Creative work for the Lynk & Co 01 and 02 launches.",process:"Visual identity, global campaign direction, creative feedback, agency collaboration (WPP, Dentsu and Serviceplan), film, photography, digital and social content.",href:"#case-lynk"},
 {id:"colab",name:"Co:lab",kind:"Open innovation",color:"#b5d5fa",mark:"⊕",summary:"Connecting designers, engineers and universities around real challenges.",evidence:"1,000+ competition entries; three concepts adopted in company products.",process:"Designed collaborative briefs, events, judging and development pathways with technology partners.",href:"#case-colab"},
 {id:"geely",name:"Geely documentaries",kind:"Film / Storytelling",color:"#ffad73",mark:"▸",summary:"Human stories behind mobility and technology.",evidence:"Six international documentaries for Geely's 30th anniversary.",process:"Creative direction and international documentary production across China, Europe and the UK.",href:"#case-geely"},
 {id:"reports",name:"Geely Holding",kind:"B2B technology / Written storytelling",color:"#dfc5ff",mark:"≋",summary:"Making complex corporate and sustainability information meaningful.",evidence:"Led the first two global sustainability reports.",process:"Translated complex technical and business information into clear narratives, visual communication and reports across Volvo, Polestar, Lotus and other business units.",href:"#case-reports"},
 {id:"showreel",name:"Creative technology showreel",kind:"Multimedia / AI productivity",color:"#f5a7e4",mark:"◈",summary:"From generative visual development to finished moving image.",evidence:"An existing showreel and documented creative production workflow.",process:"Vertex AI, generative visual iteration, creative direction, video editing and sound design; combining hands-on making with production craft.",href:"#showreel"},
 {id:"research",name:"Future interfaces",kind:"Agentic UX / Research",color:"#b9efda",mark:"⌘",summary:"Exploring interaction beyond the traditional chat interface.",evidence:"This portfolio is a working, rule-based interaction prototype.",process:"Intent-driven composition, visible rationale, user-controlled depth and reversible changes.",href:"#case-research"}
] as const;

const modes = {
 all:{label:"Discover everything",order:["designxdm","unblank","eldernight","lynk","colab","geely","reports","showreel","research"],why:"A cross-section of product, brand, storytelling and interactive design."},
 leadership:{label:"Creative leadership",order:["lynk","colab","geely","reports","designxdm","unblank","showreel","eldernight","research"],why:"International brand development, agency collaboration and delivery at scale lead this view."},
 ai:{label:"AI & technology",order:["designxdm","research","showreel","eldernight","unblank","reports","colab","lynk","geely"],why:"Generative AI, productivity workflows, hands-on prototyping and emerging creative technology."},
 storytelling:{label:"Visual storytelling",order:["geely","showreel","reports","lynk","designxdm","eldernight","colab","unblank","research"],why:"Film, multimedia and technical storytelling come first."},
 interactive:{label:"Interactive experiences",order:["eldernight","unblank","research","designxdm","colab","showreel","lynk","geely","reports"],why:"Interactive prototypes, experiences and participatory creative work lead this view."},
 business:{label:"Business & technology",order:["reports","lynk","colab","designxdm","geely","showreel","research","unblank","eldernight"],why:"Technical storytelling for business audiences, cross-functional collaboration and real-world innovation outcomes."}
} as const;
type Mode = keyof typeof modes;
type Depth = "overview" | "process" | "impact";
const modeKeys = Object.keys(modes) as Mode[];
const depths: {id:Depth; label:string}[] = [{id:"overview",label:"Overview"},{id:"process",label:"Creative process"},{id:"impact",label:"Evidence & impact"}];


const images: Record<string,string> = {designxdm:"/portfolio/designxdm.webp",unblank:"/portfolio/unblank-the-canvas.webp",eldernight:"/portfolio/eldernight.webp"};
const keywords: Record<Mode,string[]> = {
 all:["all","everything","portfolio","experience","work","browse","overview"],
 leadership:["creative direction","art direction","brand","campaign","agency","agencies","leadership","lead","feedback","vendor","team","global","collaborat","stakeholder","adaptab","ambigu"],
 ai:["generative ai","ai productivity","ai workflow","ai","gemini","vertex","cloud","technology","prototype","prototyp","agent","innovation","workflow","productivity","automation","making"],
 storytelling:["visual storytelling","storytelling","narrative","film","video","documentary","documentaries","photography","writing","content","editorial","multimedia","bumper","blog","sound","editing"],
 interactive:["experiential","interactive","conceptual","experience design","event","game","workshop","hackathon","interface","ux","ui","play"],
 business:["b2b","business","enterprise","technical","decision-making","decision making","sustainab","report","commercial","impact","outcome","customer","cross-functional","stakeholder"]
};
const direct: Record<string,string[]> = {designxdm:["designxdm"],unblank:["unblank","football shirt","adobe express"],eldernight:["eldernight","pixel art"],lynk:["lynk"],colab:["co:lab","colab","university innovation"],geely:["geely documentaries","geely film"],reports:["geely holding","sustainability report"],showreel:["showreel","vertex"],research:["future interfaces","agentic ux"]};
function matchesTerm(q:string,t:string) {return t.length<=3 ? q.split(/[^a-z0-9]+/).includes(t) : q.includes(t);}
export default function AdaptivePortfolio({children,availableImages=[]}:{children:ReactNode;availableImages?:string[]}){
 const [opened,setOpened]=useState(false);
 const [active,setActive]=useState(false);
 const [mode,setMode]=useState<Mode>("all");
 const [depth,setDepth]=useState<Depth>("overview");
 const [query,setQuery]=useState("");
 const [notice,setNotice]=useState("");
 const [showAll,setShowAll]=useState(false);
 const [priority,setPriority]=useState<string[]>([]);
 const entry=useRef<HTMLInputElement>(null);
 const heading=useRef<HTMLHeadingElement>(null);
 const reduced=useReducedMotion();
 const selected=modes[mode];
 const order=Array.from(new Set([...priority,...selected.order]));
 const ordered=order.map(id=>cases.find(c=>c.id===id)!).filter(Boolean);
 const visible=showAll?ordered:ordered.slice(0,4);
 useEffect(()=>{
   if(window.location.hash && window.location.hash!=="#top"){setOpened(true);setShowAll(true);return;}
   if(window.matchMedia("(pointer: fine)").matches) entry.current?.focus({preventScroll:true});
 },[]);
 useEffect(()=>{
   if(opened){heading.current?.focus({preventScroll:true}); if(window.location.hash && window.location.hash!=="#top"){document.getElementById(window.location.hash.slice(1))?.scrollIntoView();}else{window.scrollTo({top:0,behavior:"instant"});}}
 },[opened]);
 function activate(){setActive(true);entry.current?.focus();}
 function choose(next:Mode){setMode(next);setPriority([]);setShowAll(next==="all");setNotice("");}
 function reset(){choose("all");setDepth("overview");setQuery("");setActive(false);setOpened(false);window.history.replaceState(null,"",window.location.pathname+window.location.search);window.scrollTo(0,0);requestAnimationFrame(()=>entry.current?.focus());}
 function browse(){choose("all");setDepth("overview");setQuery("");setOpened(true);}
 function interpret(e:FormEvent<HTMLFormElement>){
   e.preventDefault();
   const q=query.toLowerCase().trim();
   if(!q){browse();return;}
   const scored=modeKeys.filter(k=>k!=="all").map(k=>({k,score:keywords[k].reduce((n,t)=>n+(matchesTerm(q,t)?(t.includes(" ")?3:1):0),0)})).sort((a,b)=>b.score-a.score);
   const matched=Object.entries(direct).filter(([,terms])=>terms.some(t=>matchesTerm(q,t))).map(([id])=>id);
   const next=scored[0]?.score?scored[0].k:"all";
   choose(next);
   setPriority(matched);
   if(/impact|result|metric|evidence|achiev|outcome/.test(q))setDepth("impact");
   else if(/process|how|workflow|method/.test(q))setDepth("process");
   else setDepth("overview");
   setNotice(next==="all"&&!matched.length?"No exact match — here is the full portfolio. Refine your question or select a focus.":matched.length?"Named projects are shown first.":"Relevant work is prioritised for your question.");
   setOpened(true);
 }
 if(!opened)return <section aria-label="Discover the portfolio" className="flex min-h-[100svh] flex-col justify-center pb-[8vh] pt-[5vh]">
   <div className="w-full max-w-[1100px]">
   <h1 className="text-[clamp(3rem,10.3vw,9.4rem)] font-black leading-[0.91] tracking-[-0.07em]">
     <button type="button" onClick={activate} className="block text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#191a17]">What do you<br/>want to <em className="font-serif font-normal tracking-[-0.065em]">discover?</em></button>
   </h1>
   <form onSubmit={interpret} className="mt-7 max-w-3xl md:mt-10">
     <input ref={entry} aria-label="What do you want to discover? Type a question and press Enter, or press Enter to browse all work." value={query} onChange={e=>{setQuery(e.target.value);setActive(true);}} onPointerDown={()=>setActive(true)} autoComplete="off" enterKeyHint="search" className="block w-full bg-transparent text-[clamp(1.35rem,3.5vw,2.65rem)] tracking-tight text-[#191a17] caret-[#191a17] outline-none focus:ring-0" />
     {(active||query)&&<div className="mt-5 flex flex-wrap items-center gap-6 text-sm"><button type="submit" className="border-b border-[#191a17] pb-1 font-bold">Discover →</button><button type="button" onClick={browse} className="border-b border-[#a7aaa0] pb-1 text-[#555b4e]">Browse all work</button></div>}
   </form>
   </div>
 </section>;
 return <><section id="adaptive" className="py-10 md:py-16" aria-labelledby="adaptive-title">
   <motion.div initial={reduced?false:{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{duration:reduced?0:.35}}>
   <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#d5d6cc] pb-5"><span className="text-sm font-bold tracking-tight">Brendan Donnelly · Selected work</span><div className="flex flex-wrap gap-5 text-xs font-bold"><a href="#projects">All projects ↓</a><a href="#showreel">Showreel ↓</a><button type="button" onClick={reset}>Start again ↺</button></div></div>
   <form onSubmit={interpret} className="mt-8 flex items-center gap-4 border-b border-[#a7aaa0] pb-3"><input aria-label="Refine your intention" value={query} onChange={e=>setQuery(e.target.value)} placeholder="What else do you want to discover?" className="min-w-0 flex-1 bg-transparent text-xl outline-none placeholder:text-[#74786d] md:text-2xl"/><button type="submit" aria-label="Discover" className="text-2xl font-bold">→</button></form>
   <div aria-live="polite" className="mt-9 mb-6"><p className="text-xs font-bold uppercase tracking-widest text-[#555b4e]">Creative direction / Technology / Storytelling</p><h1 ref={heading} tabIndex={-1} id="adaptive-title" className="mt-3 text-4xl font-black leading-tight tracking-[-0.05em] outline-none md:text-6xl">{mode==="all"?"Explore my work":selected.label}</h1><p className="mt-3 max-w-2xl text-[#555b4e]">{selected.why}</p>{notice&&<p className="mt-2 text-sm text-[#555b4e]">{notice}</p>}</div>
   <div className="flex flex-wrap gap-x-4 gap-y-2 border-b border-[#d5d6cc] pb-4" aria-label="Portfolio focus">{modeKeys.map(key=><button type="button" key={key} aria-pressed={mode===key} onClick={()=>choose(key)} className={`border-b-2 pb-1 text-sm font-semibold ${mode===key?"border-[#191a17]":"border-transparent text-[#555b4e] hover:border-[#a7aaa0]"}`}>{modes[key].label}</button>)}</div>
   <div className="mt-5 flex flex-wrap items-center gap-3"><span className="text-xs font-bold uppercase tracking-wider text-[#555b4e]">View</span>{depths.map(d=><button type="button" key={d.id} aria-pressed={depth===d.id} onClick={()=>setDepth(d.id)} className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${depth===d.id?"border-[#191a17] bg-[#191a17] text-[#f5f4ef]":"border-[#d5d6cc] text-[#555b4e]"}`}>{d.label}</button>)}</div>
   <motion.div layout={!reduced} className="mt-7 grid gap-x-7 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">{visible.map((item,i)=><motion.article layout={!reduced} key={item.id} initial={reduced?false:{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{duration:reduced?0:.25}} className="flex min-w-0 flex-col border-t border-[#d5d6cc] pt-4">
      {images[item.id]&&availableImages.includes(images[item.id])&&<a href={item.href} className="relative mb-4 block aspect-[16/10] overflow-hidden bg-[#191a17]"><img src={images[item.id]} alt={item.name+" project screenshot"} loading="lazy" className="h-full w-full object-contain"/></a>}
      <div className="flex items-center justify-between gap-3"><p className="text-[10px] font-bold uppercase tracking-wider text-[#555b4e]">{item.kind}</p><span className="text-xs text-[#555b4e]">{String(i+1).padStart(2,"0")}</span></div>
      <h2 className="mt-2 text-2xl font-black tracking-tight">{item.name}</h2><p className="mt-3 flex-1 text-sm leading-relaxed text-[#4c5147]">{depth==="overview"?item.summary:depth==="process"?item.process:item.evidence}</p>
      {depth!=="impact"&&<p className="mt-3 text-xs font-semibold leading-relaxed">{item.evidence}</p>}
      <a href={item.href} target={item.href.startsWith("http")?"_blank":undefined} rel={item.href.startsWith("http")?"noopener noreferrer":undefined} className="mt-4 w-fit border-b border-[#191a17] text-sm font-bold">Explore work ↗</a>
   </motion.article>)}</motion.div>
   {ordered.length>4&&<button type="button" onClick={()=>setShowAll(v=>!v)} className="mt-8 border-b border-[#191a17] text-sm font-bold">{showAll?"Show first four":"Show all nine projects"} {showAll?"↑":"↓"}</button>}
   <p className="mt-8 text-xs leading-relaxed text-[#555b4e]">An experiment in intent-led interaction. This prototype uses local keyword matching to arrange documented work; it does not generate new claims or use a live AI model.</p>
   </motion.div>
 </section>{children}</>;
}
