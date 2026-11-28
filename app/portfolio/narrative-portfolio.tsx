"use client";
import {useEffect,useRef,useState,type FormEvent} from "react";
import {motion,AnimatePresence,useReducedMotion} from "framer-motion";
import {getFact,localNarrative,validateNarrative,type Narrative,type Chapter} from "./narrative-engine.mjs";
import {getProject} from "./intent-engine.mjs";
import ProjectMedia,{hasVisual} from "./project-media";
import AdaptivePortfolio from "./adaptive-portfolio";

const accent="#9e365b";
const quiet="text-xs text-[#716660] hover:text-[#9e365b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9e365b]";
const pink="text-sm font-medium text-[#9e365b] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9e365b]";
const examples=["Creative leadership and AI","How you turn ideas into products","Experimental creative technology"];
type Story={query:string;context:string;narrative:Narrative};
function ChapterView({chapter,index,available}:{chapter:Chapter;index:number;available:string[]}){
 const reduced=useReducedMotion();
 const records=chapter.facts.map(getFact).filter((f):f is NonNullable<typeof f>=>!!f);
 const ids=Array.from(new Set(records.map(f=>f.project)));
 const visual=ids.map(getProject).find(p=>p&&hasVisual(p,available));
 const evidence=records.find(f=>f.field==="evidence");
 const media=chapter.format==="visual"&&visual;
 return <motion.section initial={reduced?false:{opacity:0,y:14}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.12}} transition={{duration:reduced?0:.5}} className="border-t border-[#e2d7cf] py-9 sm:py-14">
  <div className="mb-5 flex items-baseline gap-3"><span className="text-xs text-[#9e365b] tabular-nums">{String(index+1).padStart(2,"0")}</span><h2 className="text-[clamp(1.6rem,3.4vw,2.65rem)] font-normal leading-tight tracking-[-.035em]">{chapter.heading}<span style={{color:accent}}>.</span></h2></div>
  {chapter.connection&&<p className="mb-6 max-w-[640px] text-[17px] leading-relaxed text-[#655851]">{chapter.connection}</p>}
  <div className={media?"grid items-start gap-7 sm:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] sm:gap-10":"max-w-[730px]"}>
   {media&&visual&&<ProjectMedia project={visual} available={available} detail="overview" onExplore={()=>{}}/>}
   <div className="min-w-0 space-y-6">
    {chapter.format==="evidence"&&evidence&&<div className="border-l-2 border-[#c78da3] py-1 pl-5"><p className="text-[clamp(1.4rem,3.4vw,2.45rem)] leading-tight tracking-[-.035em] text-[#9e365b]">{evidence.text}</p><p className="mt-2 text-xs text-[#716660]">{evidence.title} · Documented outcome</p></div>}
    {ids.map(id=>{const p=getProject(id)!;const entries=records.filter(f=>f.project===id&&!(chapter.format==="evidence"&&f.id===evidence?.id));return <div key={id}><p className="text-xs font-medium text-[#9e365b]">{p.title} · {p.kind}</p>{entries.map(f=><p key={f.id} className="mt-2 text-[15px] leading-[1.7] text-[#514846]">{f.text}</p>)}<details className="mt-3 text-sm text-[#716660]"><summary className="cursor-pointer select-none">Project context</summary><div className="mt-3 space-y-2 border-l border-[#d5b3c0] pl-3">{[p.overview,p.process,p.evidence,p.tech].filter(t=>!entries.some(f=>f.text===t)).map(t=><p key={t} className="leading-relaxed">{t}</p>)}{p.href&&<a href={p.href} target="_blank" rel="noopener noreferrer" className={pink}>Visit project ↗</a>}</div></details></div>;})}
   </div>
  </div>
 </motion.section>;
}
export default function NarrativePortfolio({availableImages}:{availableImages:string[]}){
 const [welcome,setWelcome]=useState(true),[browse,setBrowse]=useState(false);
 const [draft,setDraft]=useState(""),[story,setStory]=useState<Story|null>(null),[history,setHistory]=useState<Story[]>([]);
 const [busy,setBusy]=useState(false),[attempt,setAttempt]=useState(""),[notice,setNotice]=useState("");
 const reduced=useReducedMotion(),controller=useRef<AbortController|null>(null),seq=useRef(0),input=useRef<HTMLTextAreaElement>(null),heading=useRef<HTMLHeadingElement>(null);
 useEffect(()=>{const t=setTimeout(()=>setWelcome(false),window.matchMedia("(prefers-reduced-motion: reduce)").matches?0:1000);return()=>clearTimeout(t);},[]);
 useEffect(()=>()=>{seq.current++;controller.current?.abort();},[]);
 useEffect(()=>{if(!story||busy)return;heading.current?.focus({preventScroll:true});},[story,busy]);
 function cancel(){seq.current++;controller.current?.abort();setBusy(false);}
 function reset(){cancel();setStory(null);setHistory([]);setDraft("");setAttempt("");setNotice("");}
 function undo(){cancel();if(history.length){setStory(history[history.length-1]);setHistory(h=>h.slice(0,-1));setDraft("");}else reset();}
 async function compose(value:string,refine=false){
  const query=value.trim();if(!query)return;
  cancel();const ticket=seq.current;const abort=new AbortController();controller.current=abort;
  const context=refine&&story?(story.context?story.context+"\n"+story.query:story.query).slice(-9000):"";
  const combined=context?context+"\nRefinement: "+query:query;
  setAttempt(query);setBusy(true);setNotice("");
  let narrative=localNarrative(combined);
  const timer=setTimeout(()=>abort.abort(),9500);
  try{
   const res=await fetch("/portfolio/api/narrative",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({query,context}),signal:abort.signal});
   if(res.ok){const data=await res.json();if(data.source==="gemini"){const valid=validateNarrative(data,combined);if(valid)narrative=valid;}}
  }catch{/* Local curation remains available */}finally{clearTimeout(timer);}
  if(ticket!==seq.current)return;
  if(story)setHistory(h=>[...h,story]);
  setStory({query,context,narrative});setDraft("");setBusy(false);setAttempt("");
  if(narrative.source==="local")setNotice("Live curation is unavailable; this selection uses local matching. It is not a full assessment of a job description.");
  window.scrollTo({top:0,behavior:reduced?"auto":"smooth"});
 }
 function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();void compose(draft,!!story);}
 function edit(){if(!story)return;setDraft(story.query);input.current?.focus();}
 if(browse)return <div><div className="mx-auto max-w-[1050px] px-6 pt-5"><button onClick={()=>setBrowse(false)} className={pink}>← Return to your narrative</button></div><AdaptivePortfolio availableImages={availableImages}/></div>;
 return <div className="mx-auto flex min-h-[100svh] max-w-[1010px] flex-col px-6 sm:px-12" style={{fontFamily:'"Sofia Pro","Avenir Next","Helvetica Neue",Arial,sans-serif'}}>
 <AnimatePresence mode="wait" initial={false}>
 {welcome?<motion.div key="welcome" exit={{opacity:0}} className="flex flex-1 items-center justify-center"><motion.button initial={reduced?false:{opacity:0,y:5}} animate={{opacity:1,y:0}} onClick={()=>setWelcome(false)} className="text-center text-[clamp(2rem,5.6vw,4.3rem)] font-normal tracking-[-.04em]">Welcome to my portfolio<span style={{color:accent}}>.</span></motion.button></motion.div>:
 <motion.div key="experience" initial={reduced?false:{opacity:0}} animate={{opacity:1}} className="flex flex-1 flex-col">
 <header className="flex items-center justify-between gap-4 py-5 sm:py-8"><span className="text-xs tracking-tight text-[#655851]">Brendan Donnelly</span><div className="flex items-center gap-4">{story&&<button onClick={undo} className={quiet}>↶ Undo</button>}{(story||busy)&&<button onClick={reset} className={quiet}>Start again</button>}<button onClick={()=>{cancel();setBrowse(true);}} className={quiet}>Browse all work ↗</button></div></header>
 <motion.div layout={!reduced} className={story?"mx-auto w-full max-w-[850px]":"flex flex-1 flex-col items-center justify-center pb-14 pt-8"}>
  {!story&&<div className="w-full max-w-[660px]"><h1 className="text-center text-[clamp(2.3rem,6vw,4.6rem)] font-normal leading-[1.08] tracking-[-.045em]">What are you<br className="hidden sm:block"/> looking for<span style={{color:accent}}>?</span></h1><p className="mx-auto mt-5 max-w-md text-center text-base leading-relaxed text-[#716660]">Tell me what interests you, or paste a role description. I’ll shape the portfolio around it.</p></div>}
  {story&&<AnimatePresence mode="wait" initial={false}><motion.article key={story.query+":"+story.narrative.title} initial={reduced?false:{opacity:0,y:9}} animate={{opacity:1,y:0}} exit={{opacity:0}} transition={{duration:reduced?0:.35}} className="w-full pt-5 sm:pt-10">
   <p className="text-[10px] uppercase tracking-[.16em] text-[#9e365b]">Your curated exhibition</p>
   <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1"><p className="max-w-[700px] truncate text-xs text-[#716660]" title={story.query}>{story.query}</p><button onClick={edit} className={quiet}>Edit request</button></div>
   <h1 ref={heading} tabIndex={-1} className="mt-5 max-w-[800px] text-[clamp(2.5rem,6.3vw,5.1rem)] font-normal leading-[1.04] tracking-[-.05em] outline-none">{story.narrative.title.replace(/[.!?]$/,"")}<span style={{color:accent}}>.</span></h1>
   <p className="mb-9 mt-6 max-w-[660px] text-lg leading-relaxed text-[#655851] sm:mb-12">{story.narrative.intro}</p>
   {story.narrative.chapters.map((chapter,i)=><ChapterView key={chapter.facts.join(":")} chapter={chapter} index={i} available={availableImages}/>)}
   {story.narrative.gaps.length>0&&<section className="border-t border-[#e2d7cf] py-8"><h2 className="text-xl font-normal tracking-tight">Not demonstrated by this portfolio</h2><p className="mt-2 text-sm leading-relaxed text-[#716660]">These requirements may need further evidence or clarification; they are not a judgment of ability.</p><ul className="mt-4 space-y-2 text-sm text-[#514846]">{story.narrative.gaps.map(g=><li key={g} className="border-l border-[#d5b3c0] pl-3">{g}</li>)}</ul></section>}
   <p className="border-t border-[#e2d7cf] pt-4 text-xs leading-relaxed text-[#716660]">{story.narrative.source==="gemini"?"Gemini-curated editorial interpretation. Project descriptions and outcomes are drawn from existing portfolio records.":"Locally curated selection from existing portfolio records."}{notice&&" "+notice}</p>
  </motion.article></AnimatePresence>}
  <div className={"w-full max-w-[660px] "+(story?"mt-10 pb-10":"mt-8")}>
   <form onSubmit={submit} className="relative">
    <label htmlFor="narrative-intent" className="block text-xs font-medium text-[#9e365b]">{story?"Shape this narrative further":"Your intention"}</label>
    <div className="mt-2 flex items-end gap-3 border-b border-[#c29da9] pb-2">
     <textarea ref={input} id="narrative-intent" rows={draft.length>350?7:story?2:3} value={draft} onChange={e=>setDraft(e.target.value)} maxLength={9000} placeholder={story?"More commercial experience, less technology…":"I’m looking for someone who combines creative leadership with AI…"} className="min-w-0 flex-1 resize-y bg-transparent py-3 text-[17px] leading-relaxed text-[#302b29] outline-none placeholder:text-[#887b75]" onKeyDown={e=>{if((e.metaKey||e.ctrlKey)&&e.key==="Enter"){e.preventDefault();void compose(draft,!!story);}}}/>
     <motion.button whileTap={reduced?undefined:{scale:.94}} type="submit" disabled={!draft.trim()} aria-label={story?"Recompose narrative":"Compose my portfolio"} className="mb-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#9e365b] text-xl text-white disabled:opacity-35 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9e365b]">→</motion.button>
    </div>
    <p className="mt-3 text-[10px] leading-relaxed text-[#716660]">Your request is sent to Gemini to curate this exhibition. Please omit confidential or personal details.</p>
   </form>
   {!story&&!busy&&<div className="mt-6 text-center"><p className="text-xs text-[#716660]">Try something like</p><div className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-3">{examples.map(t=><button key={t} onClick={()=>void compose(t)} className={pink}>{t} ↗</button>)}</div></div>}
   <AnimatePresence>{busy&&<motion.div role="status" initial={reduced?false:{opacity:0,y:5}} animate={{opacity:1,y:0}} exit={{opacity:0}} className="mt-5 flex items-center gap-3 text-sm text-[#9e365b]"><span className="flex w-8 shrink-0 gap-1" aria-hidden="true">{[0,1,2].map(i=><motion.span key={i} className="h-1.5 w-1.5 rounded-full bg-[#b66c89]" animate={reduced?{opacity:1}:{opacity:[.3,1,.3],y:[0,-4,0]}} transition={{duration:.8,repeat:reduced?0:Infinity,delay:i*.12}}/>)}</span><span className="flex-1">Curating relevant projects and evidence…</span><button type="button" onClick={()=>{cancel();setAttempt("");}} className={quiet}>Cancel</button></motion.div>}</AnimatePresence>
  </div>
 </motion.div>
 <footer className="mt-auto flex flex-wrap justify-between gap-3 py-5 text-[10px] text-[#827572]"><span>Emergent UI · A portfolio shaped by intention</span><a href="mailto:brendan@designxdm.com" className={quiet}>Contact ↗</a></footer>
 </motion.div>}
 </AnimatePresence>
 </div>;
}
