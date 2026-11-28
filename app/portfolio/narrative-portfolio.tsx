"use client";
import {useEffect,useRef,useState,type FormEvent} from "react";
import {motion,AnimatePresence,useReducedMotion} from "framer-motion";
import {getFact,localNarrative,validateNarrative,type Narrative,type Chapter} from "./narrative-engine.mjs";
import {getProject} from "./intent-engine.mjs";
import ProjectMedia,{hasVisual} from "./project-media";
import Image from "next/image";
import {projects} from "./intent-engine.mjs";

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
 const [focused,setFocused]=useState<number|null>(null),[showGaps,setShowGaps]=useState(false),[about,setAbout]=useState(false),[browseId,setBrowseId]=useState<string|null>(null),[editing,setEditing]=useState(false);
 const [draft,setDraft]=useState(""),[story,setStory]=useState<Story|null>(null),[history,setHistory]=useState<Story[]>([]);
 const [busy,setBusy]=useState(false),[attempt,setAttempt]=useState(""),[notice,setNotice]=useState("");
 const reduced=useReducedMotion(),controller=useRef<AbortController|null>(null),seq=useRef(0),input=useRef<HTMLTextAreaElement>(null),heading=useRef<HTMLHeadingElement>(null);
 useEffect(()=>{const t=setTimeout(()=>setWelcome(false),window.matchMedia("(prefers-reduced-motion: reduce)").matches?0:1000);return()=>clearTimeout(t);},[]);
 useEffect(()=>()=>{seq.current++;controller.current?.abort();},[]);
 useEffect(()=>{if(!story||busy)return;heading.current?.focus({preventScroll:true});},[story,busy]);
 function cancel(){seq.current++;controller.current?.abort();setBusy(false);}
 function reset(){cancel();setStory(null);setHistory([]);setDraft("");setAttempt("");setNotice("");setFocused(null);setShowGaps(false);setBrowse(false);setAbout(false);setBrowseId(null);setEditing(false);}
 function undo(){cancel();setFocused(null);setShowGaps(false);setBrowse(false);setAbout(false);setBrowseId(null);setEditing(false);setNotice("");if(history.length){setStory(history[history.length-1]);setHistory(h=>h.slice(0,-1));setDraft("");}else reset();}
 async function compose(value:string,refine=false){
  const query=value.trim();if(!query)return;
  cancel();const ticket=seq.current;const abort=new AbortController();controller.current=abort;
  const context=refine&&story?(story.context?story.context+"\n"+story.query:story.query).slice(-9000):"";
  const combined=context?context+"\nRefinement: "+query:query;
  setAttempt(query);setBusy(true);setNotice("");setBrowse(false);setAbout(false);setShowGaps(false);setFocused(null);setBrowseId(null);
  let narrative=localNarrative(combined);
  const timer=setTimeout(()=>abort.abort(),9500);
  try{
   const res=await fetch("/portfolio/api/narrative",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({query,context}),signal:abort.signal});
   if(res.ok){const data=await res.json();if(data.source==="gemini"){const valid=validateNarrative(data,combined);if(valid)narrative=valid;}}
  }catch{/* Local curation remains available */}finally{clearTimeout(timer);}
  if(ticket!==seq.current)return;
  if(story)setHistory(h=>[...h,story]);
  setStory({query,context,narrative});setDraft("");setBusy(false);setAttempt("");setEditing(false);
  if(narrative.source==="local")setNotice("Live curation is unavailable; this selection uses local matching. It is not a full assessment of a job description.");

 }
 function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();void compose(draft,!!story&&!editing);}
 function edit(){if(!story)return;setEditing(true);setDraft(story.query);input.current?.focus();}
 const activeChapter=story&&focused!==null?story.narrative.chapters[focused]:undefined;
 const browsed=browseId?getProject(browseId):undefined;
 function closePanel(){setBrowse(false);setAbout(false);setBrowseId(null);setShowGaps(false);setFocused(null);}
 return <div className="mx-auto flex h-[100dvh] min-h-0 max-w-[1200px] flex-col overflow-hidden px-5 sm:px-10" style={{fontFamily:'"Sofia Pro","Avenir Next","Helvetica Neue",Arial,sans-serif'}}>
 <AnimatePresence mode="wait" initial={false}>
 {welcome?<motion.div key="welcome" exit={{opacity:0}} className="flex min-h-0 flex-1 items-center justify-center"><motion.button initial={reduced?false:{opacity:0,y:5}} animate={{opacity:1,y:0}} onClick={()=>setWelcome(false)} className="text-center text-[clamp(2rem,5.6vw,4.3rem)] font-normal tracking-[-.04em]">Welcome to my portfolio<span style={{color:accent}}>.</span></motion.button></motion.div>:
 <motion.div key="experience" initial={reduced?false:{opacity:0}} animate={{opacity:1}} className="flex min-h-0 flex-1 flex-col">
  <header className="flex shrink-0 items-center justify-between gap-3 py-3 sm:py-5">
   <span className="text-xs tracking-tight text-[#655851]">Brendan Donnelly</span>
   <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-1">
    {story&&history.length>0&&<button onClick={undo} className={quiet}>↶ Undo</button>}
    {(story||busy||browse||about)&&<button onClick={reset} className={quiet}>Start again</button>}
    <button onClick={()=>{cancel();closePanel();setBrowse(true);}} className={quiet}>All work</button>
    <button onClick={()=>{cancel();closePanel();setAbout(true);}} className={quiet}>About</button>
   </div>
  </header>
  <div className="relative flex min-h-0 flex-1 flex-col">
   <AnimatePresence mode="wait" initial={false}>
   {browse||about||activeChapter||showGaps?
    <motion.section key={browse?"browse"+(browseId||""):about?"about":showGaps?"gaps":"chapter"+focused} initial={reduced?false:{opacity:0,y:6}} animate={{opacity:1,y:0}} exit={{opacity:0}} className="flex min-h-0 flex-1 flex-col">
     <div className="flex shrink-0 items-center justify-between py-2"><button onClick={browsed?()=>setBrowseId(null):closePanel} className={pink}>← {browsed?"All work":story?"Return to composition":"Return to welcome"}</button></div>
     <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain py-3 sm:py-5" tabIndex={0} aria-label="Expanded portfolio details">
     {browse&&(!browsed?<div className="mx-auto max-w-[760px]"><h1 className="text-[clamp(1.8rem,4.5vw,3.2rem)] tracking-[-.04em]">Selected work<span style={{color:accent}}>.</span></h1><div className="mt-5 grid gap-x-8 sm:grid-cols-2">{projects.map(p=><button key={p.id} onClick={()=>setBrowseId(p.id)} className="border-b border-[#e2d7cf] py-3 text-left hover:text-[#9e365b]"><span className="block text-base">{p.title} ↗</span><span className="text-xs text-[#716660]">{p.kind}</span></button>)}</div></div>:<div className="mx-auto max-w-[820px]"><h1 className="text-3xl tracking-tight">{browsed.title}<span style={{color:accent}}>.</span></h1><div className={hasVisual(browsed,availableImages)?"mt-5 grid gap-6 sm:grid-cols-2":"mt-5 max-w-xl"}>{hasVisual(browsed,availableImages)&&<ProjectMedia project={browsed} available={availableImages} detail="overview" onExplore={()=>{}}/>}<div className="space-y-3 text-sm leading-relaxed text-[#514846]">{[browsed.overview,browsed.process,browsed.evidence,browsed.tech].map(t=><p key={t}>{t}</p>)}{browsed.href&&<a href={browsed.href} target="_blank" rel="noopener noreferrer" className={pink}>Visit project ↗</a>}</div></div></div>)}
     {about&&<div className="mx-auto max-w-[660px]"><h1 className="text-[clamp(2rem,5vw,4rem)] tracking-[-.04em]">Brendan Donnelly<span style={{color:accent}}>.</span></h1><p className="mt-5 text-base leading-relaxed text-[#514846]">Creative practitioner and founder with international experience across brand innovation, film, interactive design and emerging technology.</p><p className="mt-3 text-sm leading-relaxed text-[#514846]">MSc, University of Oxford · MA, Graphic Design · BA, Fine Art. Published in MIT Press’s Design Issues and contributed expert commentary to WIRED.</p><a href="mailto:brendan@designxdm.com" className={pink+" mt-5 inline-block"}>Get in touch ↗</a></div>}
     {activeChapter&&<ChapterView chapter={activeChapter} index={focused!} available={availableImages}/>}
     {showGaps&&story&&<div className="mx-auto max-w-[700px]"><h1 className="text-3xl tracking-tight">Further evidence needed<span style={{color:accent}}>.</span></h1><p className="mt-3 text-sm leading-relaxed text-[#716660]">These requirements may need further evidence or clarification; they are not a judgment of ability.</p><ul className="mt-5 space-y-3 text-sm text-[#514846]">{story.narrative.gaps.map(g=><li key={g} className="border-l border-[#d5b3c0] pl-3">{g}</li>)}</ul></div>}
     </div>
    </motion.section>:
   !story?
    <motion.section key="arrival" initial={reduced?false:{opacity:0,y:6}} animate={{opacity:1,y:0}} exit={{opacity:0}} className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto py-4 text-center">
      <h1 className="text-[clamp(2rem,6vw,4.6rem)] font-normal leading-[1.08] tracking-[-.045em]">What are you<br className="hidden sm:block"/> looking for<span style={{color:accent}}>?</span></h1><p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#716660] sm:text-base">Tell me what interests you, or paste a role description. I’ll shape the portfolio around it.</p>
      {!busy&&<div className="mt-6 flex max-w-[660px] flex-wrap justify-center gap-x-5 gap-y-2">{examples.map(t=><button key={t} onClick={()=>void compose(t)} className={pink}>{t} ↗</button>)}</div>}
    </motion.section>:
    <motion.section key={story.query+":"+story.narrative.title} initial={reduced?false:{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}} transition={{duration:reduced?0:.3}} className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain py-2 sm:py-4" aria-label="Your curated composition">
      <div className="shrink-0">
       <div className="flex items-center gap-3"><p className="min-w-0 truncate text-[10px] text-[#9e365b]" title={story.query}>Curated for: {story.query}</p><button onClick={edit} className={quiet+" shrink-0"}>Edit</button></div>
       <h1 ref={heading} tabIndex={-1} className="mt-2 max-w-[970px] text-[clamp(1.65rem,4.3vw,3.6rem)] font-normal leading-[1.06] tracking-[-.045em] outline-none">{story.narrative.title.replace(/[.!?]$/,"")}<span style={{color:accent}}>.</span></h1>
       <p className="mt-2 max-w-[900px] text-sm leading-relaxed text-[#655851]">{story.narrative.intro}</p>
      </div>
      <div className={"my-auto grid shrink-0 gap-3 py-4 sm:gap-5 "+(story.narrative.chapters.length===1?"grid-cols-1 max-w-[800px]":story.narrative.chapters.length===2?"grid-cols-1 sm:grid-cols-2":"grid-cols-1 sm:grid-cols-3")}>
       {story.narrative.chapters.map((chapter,i)=><CompactChapter key={chapter.facts.join(":")} chapter={chapter} index={i} available={availableImages} onFocus={()=>setFocused(i)}/>)}
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[#e2d7cf] pt-2 text-[10px] text-[#716660]">
        <span>{story.narrative.source==="gemini"?"Gemini-curated · existing portfolio evidence":"Local selection · live curation unavailable"}</span>
        {story.narrative.gaps.length>0&&<button className={pink} onClick={()=>setShowGaps(true)}>Further evidence needed ({story.narrative.gaps.length}) ↗</button>}
      </div>
    </motion.section>}
   </AnimatePresence>
  </div>
  <div className="relative z-10 shrink-0 border-t border-[#e2d7cf] bg-[#f8f4ed] pb-2 pt-3 sm:pb-4">
   <div className="mx-auto max-w-[800px]">
    {busy&&<div role="status" className="mb-2 flex items-center gap-3 text-xs text-[#9e365b]"><span className="flex w-8 shrink-0 gap-1" aria-hidden="true">{[0,1,2].map(i=><motion.span key={i} className="h-1.5 w-1.5 rounded-full bg-[#b66c89]" animate={reduced?{opacity:1}:{opacity:[.3,1,.3],y:[0,-4,0]}} transition={{duration:.8,repeat:reduced?0:Infinity,delay:i*.12}}/>)}</span><span className="flex-1">Curating relevant projects and evidence…</span><button type="button" onClick={()=>{cancel();setAttempt("");}} className={quiet}>Cancel</button></div>}
    <form onSubmit={submit} className="relative">
     <label htmlFor="narrative-intent" className="sr-only">{story?"Shape this narrative further":"Your intention"}</label>
     <div className="flex items-end gap-3 border-b border-[#c29da9] pb-1">
      <textarea ref={input} id="narrative-intent" rows={draft.length>350?4:2} value={draft} onChange={e=>setDraft(e.target.value)} maxLength={9000} placeholder={story?"Shape this further… e.g. more commercial experience":"I’m looking for someone who combines creative leadership with AI…"} className="max-h-[20dvh] min-h-[40px] min-w-0 flex-1 resize-none bg-transparent py-2 text-sm leading-relaxed text-[#302b29] outline-none placeholder:text-[#887b75] sm:text-base" onKeyDown={e=>{if((e.metaKey||e.ctrlKey)&&e.key==="Enter"){e.preventDefault();void compose(draft,!!story&&!editing);}}}/>
      <motion.button whileTap={reduced?undefined:{scale:.94}} type="submit" disabled={!draft.trim()} aria-label={story?"Recompose narrative":"Compose my portfolio"} className="mb-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#9e365b] text-xl text-white disabled:opacity-35 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9e365b]">→</motion.button>
     </div>
     <p className="mt-1.5 text-[10px] leading-tight text-[#716660]">Requests are sent to Gemini. Please omit confidential or personal details.{story&&story.narrative.source==="local"?" Local matching is not a full assessment of a job description.":""}</p>
    </form>
   </div>
  </div>
 </motion.div>}
 </AnimatePresence>
 </div>;
}

function CompactChapter({chapter,index,available,onFocus}:{chapter:Chapter;index:number;available:string[];onFocus:()=>void}){
 const reduced=useReducedMotion();
 const records=chapter.facts.map(getFact).filter((f):f is NonNullable<typeof f>=>!!f);
 const ids=Array.from(new Set(records.map(f=>f.project)));
 const evidence=records.find(f=>f.field==="evidence");
 const primary=chapter.format==="evidence"&&evidence?evidence:records.find(f=>f.field==="overview")||records[0];
 const visual=ids.map(getProject).find(p=>p&&(p.asset&&available.includes(p.asset)||p.id==="unblank"||p.id==="eldernight"||p.video));
 const src=visual?.asset&&available.includes(visual.asset)?visual.asset:visual?.id==="unblank"?"/hackathon/01.png":visual?.id==="eldernight"?"https://res.cloudinary.com/gz176tbz/image/upload/f_auto,q_auto,w_640/v1793311633/eldernight/starless-fleet.png":"";
 const [failed,setFailed]=useState(false);
 return <motion.button type="button" onClick={onFocus} aria-label={"Explore "+chapter.heading} initial={reduced?false:{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{duration:reduced?0:.3,delay:reduced?0:index*.08}} whileHover={reduced?undefined:{y:-3}} className="group relative flex min-w-0 flex-col items-start border-t border-[#d9c3bd] py-3 text-left outline-none hover:border-[#9e365b] focus-visible:ring-2 focus-visible:ring-[#9e365b]">
  <div className="flex w-full items-center justify-between gap-2 text-[10px] text-[#9e365b]"><span>{String(index+1).padStart(2,"0")}</span><span aria-hidden="true" className="transition-transform group-hover:translate-x-1">↗</span></div>
  {chapter.format==="visual"&&visual&&src&&!failed&&<div className="relative mt-2 h-[clamp(65px,15dvh,145px)] w-full overflow-hidden bg-[#eee5db]"><Image src={src} alt={visual.title+" project visual"} fill unoptimized={src.startsWith("https://")} sizes="(max-width:640px) 90vw, 320px" className="object-contain" onError={()=>setFailed(true)}/></div>}
  {chapter.format==="visual"&&visual?.video&&!src&&<div className="relative mt-2 h-[clamp(65px,15dvh,145px)] w-full overflow-hidden bg-black"><video src={visual.video+"#t=1"} muted playsInline preload="metadata" className="pointer-events-none h-full w-full object-contain"/></div>}
  <h2 className="mt-2 text-[clamp(1.15rem,2.35vw,1.85rem)] leading-tight tracking-[-.035em]">{chapter.heading.replace(/[.!?]$/,"")}<span style={{color:accent}}>.</span></h2>
  {primary&&<p className={"mt-2 leading-relaxed "+(chapter.format==="evidence"?"text-base font-medium text-[#9e365b] sm:text-lg":"text-xs text-[#514846] sm:text-sm")}>{primary.text}</p>}
  <p className="mt-2 text-[10px] leading-relaxed text-[#716660]">{ids.map(id=>getProject(id)?.title).join(" · ")}</p>
  <span className="mt-2 text-xs text-[#9e365b] group-hover:underline">Explore evidence ↗</span>
 </motion.button>;
}
