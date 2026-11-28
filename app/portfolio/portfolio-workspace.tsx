"use client";
import {useCallback,useEffect,useRef,useState,type FormEvent} from "react";
import Image from "next/image";
import {motion,AnimatePresence,useReducedMotion} from "framer-motion";
import {projects,getProject,related,planIntent,type Project} from "./intent-engine.mjs";
import {getFact,localNarrative,validateNarrative,type Narrative} from "./narrative-engine.mjs";
import ProjectMedia,{hasVisual} from "./project-media";
import {candidatesFor,suggestConcepts} from "./canvas-engine.mjs";
type Tile={id:string;project:string;src?:string;video?:string;label:string;kind:"image"|"video"|"text"|"evidence"};
type Controls={meaning:number;depth:number;structure:number;discipline:number};
const initialControls:Controls={meaning:3,depth:2,structure:2,discipline:4};
const accent="#9e365b";
const soft="text-xs text-[#716660] hover:text-[#9e365b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9e365b]";
const action="text-sm font-medium text-[#9e365b] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9e365b]";
const examples=["How do you combine creativity and AI?","Show me your international brand experience","What have you built yourself?"];
// Suggested questions are grounded in the existing portfolio, not personal profiles.
const inquiry:Record<string,string>={
 designxdm:"How do you use AI to support original creative thinking?",
 unblank:"How have you used creative technology in education?",
 eldernight:"What have you built through experimental creative coding?",
 lynk:"What is your experience leading international creative work?",
 colab:"How have you turned creative ideas into real products?",
 geely:"How have you told complex stories through film?",
 reports:"How have you made technical and business information engaging?",
 field:"How does cultural research influence your creative work?",
 showreel:"Show me your generative AI production workflow.",
 research:"How are you exploring the future of AI interfaces?"
};
function suggestedQuestions(value:string){
 const q=value.trim();
 if(!q)return examples;
 const plan=planIntent("all",q);
 if(plan.reason.startsWith("No clear subject match"))return examples;
 return plan.ranked.slice(0,3).map(d=>inquiry[d.id]).filter(Boolean);
}
const elder="https://res.cloudinary.com/gz176tbz/image/upload/f_auto,q_auto,w_700/";
const gallery:Record<string,Tile[]>={
 designxdm:[{id:"dx1",project:"designxdm",src:"https://www.designxdm.com/images/aboutPage/grid.png",label:"Visual research",kind:"image"},{id:"dx2",project:"designxdm",src:"https://www.designxdm.com/images/aboutPage/abstract.png",label:"Visual reference",kind:"image"}],
 unblank:[{id:"u1",project:"unblank",src:"/hackathon/01.png",label:"Student football-shirt design",kind:"image"},{id:"u2",project:"unblank",src:"/hackathon/m01.png",label:"Student visual research",kind:"image"},{id:"u3",project:"unblank",src:"/hackathon/06.png",label:"Student design",kind:"image"},{id:"u4",project:"unblank",src:"/hackathon/event-01.webp",label:"Hackathon workshop",kind:"image"}],
 eldernight:[{id:"e1",project:"eldernight",src:elder+"v1793311633/eldernight/starless-fleet.png",label:"Starless Fleet",kind:"image"},{id:"e2",project:"eldernight",src:elder+"v1794175698/eldernight/eldernight/crimson-cathedral.png",label:"Crimson Cathedral",kind:"image"},{id:"e3",project:"eldernight",src:elder+"v1793311788/eldernight/starless-memory.png",label:"Starless Memory",kind:"image"}],
 showreel:[{id:"v1",project:"showreel",video:"/videos/showreel.mp4",label:"Creative technology showreel",kind:"video"}]
};
function tilesFor(p:Project,available:string[]):Tile[]{
 const asset=p.asset&&available.includes(p.asset)?[{id:p.id+"-screen",project:p.id,src:p.asset,label:p.title+" screenshot",kind:"image" as const}]:[];
 return [...asset,...(gallery[p.id]||[]),{id:p.id+"-text",project:p.id,label:p.headline,kind:"text"},{id:p.id+"-evidence",project:p.id,label:p.evidence,kind:"evidence"}];
}
function TileContent({tile,p}:{tile:Tile;p:Project}){
 const [failed,setFailed]=useState(false);
 if(tile.src&&!failed)return <Image src={tile.src} alt={tile.label} fill unoptimized={tile.src.startsWith("https://")} sizes="(max-width:700px) 45vw, 330px" draggable={false} className="pointer-events-none object-cover" onError={()=>setFailed(true)}/>;
 if(tile.video)return <video src={tile.video+"#t=1"} muted playsInline preload="metadata" className="pointer-events-none h-full w-full object-cover"/>;
 return <div className={"flex h-full flex-col justify-between p-3 sm:p-4 "+(tile.kind==="evidence"?"bg-[#efdce2]":"bg-[#e9e0d6]")}><span className="text-[9px] uppercase tracking-[.12em] text-[#806d66]">{p.title}</span><span className={"line-clamp-4 leading-tight tracking-[-.03em] "+(tile.kind==="evidence"?"text-[clamp(.85rem,1.6vw,1.35rem)] text-[#9e365b]":"text-[clamp(.95rem,1.8vw,1.55rem)] text-[#51413c]")}>{failed?p.headline:tile.label}</span></div>;
}
const defaultIds=["designxdm","unblank","eldernight","showreel","lynk","colab","field","geely","reports","research"];
export default function PortfolioWorkspace({availableImages}:{availableImages:string[]}){
 const [welcome,setWelcome]=useState(true),[draft,setDraft]=useState(""),[brief,setBrief]=useState(""),[narrative,setNarrative]=useState<Narrative|null>(null);
 const [selected,setSelected]=useState<string|null>(null),[tab,setTab]=useState<"selection"|"board">("board"),[panel,setPanel]=useState(true);
 const [controls,setControls]=useState<Controls>(initialControls),[busy,setBusy]=useState(false),[zoom,setZoom]=useState(100),[expanded,setExpanded]=useState(false),[editing,setEditing]=useState(false);
 const [saved,setSaved]=useState<string[]>([]),[dossier,setDossier]=useState(false),[about,setAbout]=useState(false);
 const [focus,setFocus]=useState<string|null>(null),[pair,setPair]=useState<string[]>([]),[pairKey,setPairKey]=useState(""),[compareMode,setCompareMode]=useState(false),[pairBusy,setPairBusy]=useState(false),[pairSource,setPairSource]=useState<"local"|"gemini">("local");
 const [revealed,setRevealed]=useState<string[]>([]),[trail,setTrail]=useState<string[]>([]);
 const [lines,setLines]=useState<{id:string;x1:number;y1:number;x2:number;y2:number}[]>([]);
 const [fit,setFit]=useState({width:0,height:0});
 const canvas=useRef<HTMLDivElement>(null),board=useRef<HTMLDivElement>(null);
 const [canvasNode,setCanvasNode]=useState<HTMLDivElement|null>(null);
 const attachCanvas=useCallback((node:HTMLDivElement|null)=>{canvas.current=node;setCanvasNode(node);},[]);
 const tileRefs=useRef<Record<string,HTMLButtonElement|null>>({});
 const pairRequest=useRef<AbortController|null>(null),pairSeq=useRef(0);
 const reduced=useReducedMotion(),seq=useRef(0),request=useRef<AbortController|null>(null),input=useRef<HTMLTextAreaElement>(null);
 const [prior,setPrior]=useState<{brief:string;narrative:Narrative|null}[]>([]);
 const [promptIndex,setPromptIndex]=useState(0);
 useEffect(()=>{const t=setTimeout(()=>setWelcome(false),window.matchMedia("(prefers-reduced-motion: reduce)").matches?0:1450);return()=>clearTimeout(t);},[]);
 useEffect(()=>()=>{seq.current++;request.current?.abort();pairSeq.current++;pairRequest.current?.abort();},[]);
 useEffect(()=>{if(editing)input.current?.focus();},[editing]);
 useEffect(()=>{if(window.innerWidth<640)setPanel(false);},[]);
 useEffect(()=>{if(!expanded)return;const close=(e:KeyboardEvent)=>{if(e.key==="Escape")setExpanded(false);};window.addEventListener("keydown",close);return()=>window.removeEventListener("keydown",close);},[expanded]);
 const narrativeIds=narrative?Array.from(new Set(narrative.chapters.flatMap(c=>c.facts.map(id=>getFact(id)?.project).filter((id):id is string=>!!id)))):[];
 const ranked=brief?Array.from(new Set([...narrativeIds,...planIntent("all",brief).ranked.map(d=>d.id)])):defaultIds;
 const count=controls.discipline>=4?3:controls.discipline>=2?5:8;
 const priority=pair.length===2?[...pair,...suggestConcepts(pair)]:focus?[focus,...suggestConcepts([focus])]:ranked;
 const primaryIds=priority.slice(0,count);
 const ids=Array.from(new Set([...primaryIds,...saved,...revealed])).slice(0,10);
 const groups=ids.map(id=>tilesFor(getProject(id)!,availableImages));
 const boardTiles:Tile[]=[];
 const per=controls.depth>=4?4:controls.depth>=2?2:1;
 for(let i=0;i<per;i++){for(const group of groups){const source=controls.meaning>=4?[...group].sort((a,b)=>Number(b.kind==="evidence")-Number(a.kind==="evidence")):group;if(source[i])boardTiles.push(source[i]);}}
 const all=boardTiles.slice(0,16);
 const candidates=pair.length===2?candidatesFor(pair):[];
 const connection=candidates.find(c=>c.key===pairKey)||candidates[0];
 const pairProjects=pair.map(getProject).filter((p):p is Project=>!!p);
 const tile=all.find(t=>t.id===selected)||projects.flatMap(p=>tilesFor(p,availableImages)).find(t=>t.id===selected)||null;
 const project=tile?getProject(tile.project):undefined;
 const chosenChapter=project&&narrative?.chapters.find(c=>c.facts.some(id=>getFact(id)?.project===project.id));
 const links=project?related(project.id).filter(r=>getProject(r.id)).slice(0,3):[];
 const questions=suggestedQuestions(draft);
 const nextQuestions=Array.from(new Set((project?[...links.map(r=>r.id),project.id]:[...narrativeIds,...suggestConcepts(narrativeIds.slice(0,2))]).map(id=>inquiry[id]).filter(Boolean))).slice(0,2);
 const selectionProject=project?.id||"";
 const signature=all.map(t=>t.id).join("|");
 useEffect(()=>{if(!canvasNode)return;const update=()=>setFit({width:canvasNode.clientWidth,height:canvasNode.clientHeight});update();const observer=new ResizeObserver(update);observer.observe(canvasNode);return()=>observer.disconnect();},[canvasNode]);
 useEffect(()=>{
   const el=board.current;if(!el||!selectionProject||tab!=="selection"||about||dossier){setLines([]);return;}
   const update=()=>{
    const bounds=el.getBoundingClientRect();
    const aTile=all.find(t=>t.id===selected)||all.find(t=>t.project===selectionProject);
    const a=aTile?tileRefs.current[aTile.id]:null;if(!a){setLines([]);return;}
    const ar=a.getBoundingClientRect();
    const targets=pair.length===2?pair.filter(id=>id!==selectionProject):related(selectionProject).map(r=>r.id);
    setLines(targets.flatMap(id=>{const t=all.find(t=>t.project===id);const node=t?tileRefs.current[t.id]:null;if(!node)return [];const b=node.getBoundingClientRect();return [{id,x1:ar.left+ar.width/2-bounds.left,y1:ar.top+ar.height/2-bounds.top,x2:b.left+b.width/2-bounds.left,y2:b.top+b.height/2-bounds.top}];}));
   };
   let frame=0;const until=performance.now()+500;const tick=()=>{update();if(performance.now()<until)frame=requestAnimationFrame(tick);};frame=requestAnimationFrame(tick);
   const observer=new ResizeObserver(update);observer.observe(el);return()=>{cancelAnimationFrame(frame);observer.disconnect();};
 },[signature,selected,selectionProject,tab,about,dossier,pair.join(":"),zoom,controls.structure,fit.width,fit.height,panel]);
 function stopPair(){pairSeq.current++;pairRequest.current?.abort();setPairBusy(false);}
 function clearPair(){stopPair();setPair([]);setPairKey("");setCompareMode(false);setPairSource("local");}
 async function connect(a:string,b:string){
   if(a===b||!getProject(a)||!getProject(b))return;
   stopPair();const ticket=pairSeq.current;const controller=new AbortController();pairRequest.current=controller;
   const chosen=[a,b],options=candidatesFor(chosen);setPair(chosen);setPairKey(options[0]?.key||"");setPairSource("local");setCompareMode(false);setFocus(null);setPanel(true);setTab("selection");setAbout(false);setDossier(false);
   setTrail(t=>Array.from(new Set([...t,a,b])).slice(-5));
   if(!options.length)return;
   setPairBusy(true);const timer=setTimeout(()=>controller.abort(),6500);
   try{const res=await fetch("/portfolio/api/canvas",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({ids:chosen}),signal:controller.signal});if(res.ok){const data=await res.json();if(ticket!==pairSeq.current)return;if(options.some(c=>c.key===data.key)){setPairKey(data.key);setPairSource(data.source==="gemini"?"gemini":"local");}}}catch{}finally{clearTimeout(timer);if(ticket===pairSeq.current)setPairBusy(false);}
 }
 function enterFocus(id:string){clearPair();setFocus(id);setTrail(t=>Array.from(new Set([...t,id])).slice(-5));setTab("selection");setPanel(true);}
 function selectTile(t:Tile,combine=false){if((compareMode||combine)&&selectionProject&&selectionProject!==t.project){void connect(selectionProject,t.project);return;}clearPair();choose(t.id);setTrail(x=>Array.from(new Set([...x,t.project])).slice(-5));}
 function showRelated(id:string){setRevealed(v=>v.includes(id)?v:[...v,id]);}

 function stop(){seq.current++;request.current?.abort();setBusy(false);}
 function reset(){stop();clearPair();setSaved([]);setPromptIndex(0);setWelcome(false);setFocus(null);setRevealed([]);setTrail([]);setZoom(100);setBrief("");setDraft("");setNarrative(null);setSelected(null);setTab("board");setPanel(true);setExpanded(false);setEditing(false);setControls(initialControls);setPrior([]);setAbout(false);setDossier(false);}
 function choose(id:string){setSelected(id);setTab("selection");setPanel(true);setAbout(false);setDossier(false);setExpanded(false);}
 function focusProject(id:string){const p=getProject(id);if(!p)return;const first=tilesFor(p,availableImages)[0];if(!ids.includes(id))showRelated(id);clearPair();choose(first.id);setTrail(t=>Array.from(new Set([...t,id])).slice(-5));}
 function undo(){stop();clearPair();setFocus(null);const last=prior[prior.length-1];if(!last)return;setPrior(s=>s.slice(0,-1));setBrief(last.brief);setNarrative(last.narrative);setDraft(last.brief);setSelected(null);setTab("board");}
 async function compose(value:string,refine=false){
  const q=value.trim();if(!q)return;const context=refine?brief:"";const combined=context?context+"\nRefinement: "+q:q;stop();clearPair();setFocus(null);setRevealed([]);const ticket=seq.current;const controller=new AbortController();request.current=controller;
  setPrior(h=>[...h,{brief,narrative}]);setBrief(combined.slice(0,9000));setDraft(q);setNarrative(localNarrative(combined));setSelected(null);setPanel(window.innerWidth>=640);setTab("board");setEditing(false);setBusy(true);setAbout(false);setDossier(false);
  const timeout=setTimeout(()=>controller.abort(),9500);
  try{const r=await fetch("/portfolio/api/narrative",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({query:q,context}),signal:controller.signal});if(r.ok){const data=await r.json();if(ticket!==seq.current)return;if(data.source==="gemini"){const valid=validateNarrative(data,combined);if(valid)setNarrative(valid);}}}catch{}finally{clearTimeout(timeout);if(ticket===seq.current)setBusy(false);}
 }
 function submit(e:FormEvent){e.preventDefault();void compose(draft);}
 function toggleSave(id:string){setSaved(s=>s.includes(id)?s.filter(x=>x!==id):[...s,id]);}
 const columns=fit.width<450?2:controls.structure>=4?3:controls.structure>=2?4:5;
 const canvasScale=zoom/100;
 const rows=Math.max(1,Math.ceil((all.length+(controls.structure<4&&columns>2?1:0))/columns));
 const tileHeight=fit.height>100&&zoom===100?Math.max(76,Math.floor((fit.height-28-(rows-1)*12)/rows)):undefined;
 return <div className="flex h-[100dvh] min-h-0 flex-col overflow-hidden bg-[#f8f4ed] text-[#302b29]" style={{fontFamily:'"Sofia Pro","Avenir Next","Helvetica Neue",Arial,sans-serif'}}>
 <AnimatePresence mode="wait" initial={false}>{welcome?
 <motion.div key="welcome" exit={{opacity:0}} className="flex flex-1 items-center justify-center"><motion.button onClick={()=>setWelcome(false)} initial={reduced?false:{opacity:0,y:6}} animate={{opacity:1,y:0}} className="px-5 text-center text-[clamp(2.2rem,5.5vw,4.2rem)] tracking-[-.04em]">Welcome to my portfolio<span style={{color:accent}}>.</span></motion.button></motion.div>:
 !brief?
 <motion.div key="intention" initial={reduced?false:{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}} transition={{duration:reduced?0:.4}} className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto px-6 py-8 sm:px-12">
  <motion.div layout={!reduced} className="w-full max-w-[680px]">
   <motion.h1 initial={reduced?false:{opacity:0,y:6}} animate={{opacity:1,y:0}} className="text-center text-[clamp(2.35rem,6vw,4.65rem)] font-normal leading-[1.08] tracking-[-.045em]">What are you looking for<span style={{color:accent}}>?</span></motion.h1>
   <motion.form onSubmit={submit} initial={reduced?false:{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{delay:reduced?0:.18}} className="mx-auto mt-9 max-w-[590px]">
    <div className="flex items-end gap-3 border-b border-[#cba3b0] pb-2">
     <textarea value={draft} onChange={e=>{setDraft(e.target.value);setPromptIndex(0);}} rows={draft.length>300?5:2} maxLength={9000} placeholder="Tell me what interests you, or paste a job description…" aria-label="What would you like to see?" className="min-w-0 flex-1 resize-none bg-transparent py-2 text-[17px] leading-relaxed text-[#302b29] outline-none placeholder:text-[#92837b]" onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();void compose(draft);}}}/>
     <motion.button whileTap={reduced?undefined:{scale:.94}} type="submit" disabled={!draft.trim()} aria-label="Explore your intention" className="mb-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#9e365b] text-xl text-white disabled:opacity-30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9e365b]">→</motion.button>
    </div>
    <p className="mt-3 text-[10px] text-[#827572]">Your submitted request may be sent to Gemini. Please omit confidential details.</p>
   </motion.form>
   <motion.div initial={reduced?false:{opacity:0}} animate={{opacity:1}} transition={{delay:reduced?0:.45,duration:.4}} className="mx-auto mt-9 max-w-[590px]">
    <p className="text-xs text-[#827572]">{draft.trim()?"A direction you might explore":"Not sure where to start?"}</p>
    <AnimatePresence mode="wait"><motion.button key={questions[promptIndex%questions.length]} initial={reduced?false:{opacity:0,y:5}} animate={{opacity:1,y:0}} exit={{opacity:0}} type="button" onClick={()=>void compose(questions[promptIndex%questions.length])} className="mt-2 block max-w-full text-left text-[clamp(1.1rem,2.8vw,1.55rem)] leading-snug tracking-tight text-[#9e365b] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9e365b]">{questions[promptIndex%questions.length]} <span aria-hidden="true">↗</span></motion.button></AnimatePresence>
    <button type="button" className={soft+" mt-3"} onClick={()=>setPromptIndex(i=>i+1)}>Another suggestion ↻</button>
    <button type="button" className={soft+" ml-5 mt-3"} onClick={()=>void compose("An overview of your creative practice across design, technology and culture")}>Surprise me</button>
   </motion.div>
  </motion.div>
 </motion.div>:
 <motion.div key="workspace" initial={reduced?false:{opacity:0}} animate={{opacity:1}} className="flex min-h-0 flex-1 flex-col">
 <header className="flex h-12 shrink-0 items-center justify-between border-b border-[#e0d4ca] px-4 sm:px-6"><span className="text-sm font-medium tracking-tight">Brendan Donnelly<span style={{color:accent}}>.</span></span><div className="flex items-center gap-4"><span className="hidden text-[10px] uppercase tracking-widest text-[#9e365b] sm:inline">Adaptive portfolio</span><button className={soft} onClick={()=>{setAbout(v=>!v);setPanel(true);setDossier(false);}}>About</button><button className={soft} onClick={reset}>Reset</button></div></header>
 <div className="relative flex min-h-0 flex-1 gap-2 p-2 sm:gap-3 sm:p-3">
 <section className="flex min-w-0 flex-1 flex-col overflow-hidden">
  <div className="shrink-0 px-2 pb-2 pt-1 sm:px-3">
   <div className="flex items-center justify-between gap-2"><span className="text-[10px] uppercase tracking-[.13em] text-[#827572]">Portfolio / exploration</span>{prior.length>0&&<button onClick={undo} className={soft}>↶ Undo</button>}</div>
   <h1 className="mt-1 text-base font-medium tracking-tight sm:text-lg">{narrative?.title||"Explore my creative practice"}<span style={{color:accent}}>.</span></h1>
   {editing||!brief?<form onSubmit={submit} className="mt-2 flex max-w-[680px] items-end gap-2 rounded-sm border border-[#dfcfc9] bg-[#faf7f2] px-3 py-1"><span className="mb-2 text-[#9e365b]">✦</span><textarea ref={input} value={draft} onChange={e=>setDraft(e.target.value)} rows={draft.length>300?3:1} maxLength={9000} placeholder="What are you looking for? Describe an interest or paste a job description." aria-label="Portfolio intention" className="min-w-0 flex-1 resize-none bg-transparent py-2 text-xs leading-relaxed outline-none sm:text-sm" onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();void compose(draft);}}}/><button disabled={!draft.trim()} className={action+" mb-2 disabled:opacity-40"} aria-label="Curate portfolio" type="submit">→</button></form>:<button onClick={()=>{setDraft(brief);setEditing(true);}} className="mt-2 flex max-w-[680px] items-center gap-2 rounded-sm border border-[#dfcfc9] bg-[#faf7f2] px-3 py-2 text-left text-xs text-[#655851]"><span style={{color:accent}}>✦</span><span className="min-w-0 flex-1 truncate">{brief}</span><span style={{color:accent}}>↗</span></button>}
   {!brief&&<div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">{examples.map(t=><button key={t} onClick={()=>void compose(t)} className={soft}>{t}</button>)}</div>}
  </div>
  <div ref={attachCanvas} className="relative min-h-0 flex-1 overflow-auto overscroll-contain rounded-sm" aria-label="Adaptive visual portfolio canvas">
   <motion.div ref={board} layout={!reduced} className="relative mx-auto grid min-h-full content-center items-start gap-2 px-2 py-3 sm:gap-3 sm:px-4" style={{gridTemplateColumns:"repeat("+columns+", minmax(0,1fr))",width:canvasScale*100+"%",minWidth:columns*78+"px"}}>
    <svg className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-visible" aria-hidden="true">{lines.map(l=><motion.path key={l.id} d={"M "+l.x1+" "+l.y1+" C "+l.x1+" "+((l.y1+l.y2)/2)+", "+l.x2+" "+((l.y1+l.y2)/2)+", "+l.x2+" "+l.y2} fill="none" stroke="#9e365b" strokeWidth="1.5" strokeDasharray="5 5" initial={reduced?false:{pathLength:0,opacity:0}} animate={{pathLength:1,opacity:.8}} transition={{duration:reduced?0:.5}}/>)}</svg>
    <AnimatePresence initial={false}>{all.map((t,i)=>{const p=getProject(t.project)!;const active=selected===t.id||pair.includes(t.project);const connected=links.some(r=>r.id===t.project);const featured=i===0&&controls.structure<4&&columns>2;return <motion.button ref={el=>{tileRefs.current[t.id]=el;}} layout={!reduced} key={t.id} initial={reduced?false:{opacity:0,scale:.91,y:12}} animate={{y:0,opacity:pair.length===2&&!pair.includes(t.project)?0.38:selectionProject&&tab==="selection"&&!active&&!connected&&t.project!==selectionProject?0.54:1,scale:1}} exit={{opacity:0,scale:.96}} transition={{duration:reduced?0:.36,delay:reduced?0:Math.min(i*.045,.3)}} onClick={e=>selectTile(t,e.shiftKey)} onDoubleClick={()=>enterFocus(t.project)} aria-label={p.title+": "+t.label} aria-pressed={active} className={"group relative min-w-0 overflow-hidden text-left outline-none focus-visible:ring-2 focus-visible:ring-[#9e365b] "+(active?"ring-2 ring-[#9e365b] ring-offset-2 ring-offset-[#f8f4ed]":"")} style={{gridColumn:featured?"span 2":"span 1"}}><div className="relative overflow-hidden bg-[#e9e0d6]" style={{aspectRatio:tileHeight?undefined:featured?"2.15":controls.structure>=4?"1.5":i%3===0?"1.7":"1.38",height:tileHeight||undefined}}><TileContent key={t.id} tile={t} p={p}/>{connected&&!active&&tab==="selection"&&pair.length!==2&&<span className="absolute left-1.5 top-1.5 rounded-full bg-[#faf7f2]/95 px-2 py-1 text-[9px] text-[#9e365b]">✦ Connected</span>}{pair.includes(t.project)&&<span className="absolute left-1.5 top-1.5 rounded-full bg-[#9e365b] px-2 py-1 text-[9px] text-white">{pair.indexOf(t.project)+1}</span>}{t.video&&<span className="absolute inset-0 flex items-center justify-center text-2xl text-white">▶</span>}<span className="absolute bottom-0 left-0 right-0 bg-[#302b29]/70 px-2 py-1.5 text-[10px] text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">{p.title} · {t.label}</span></div></motion.button>;})}</AnimatePresence>
   </motion.div>
   {(busy||pairBusy)&&<div role="status" className="pointer-events-none sticky bottom-2 mx-auto flex w-fit items-center gap-2 rounded-full border border-[#e4c5d0] bg-[#faf5ef] px-3 py-2 text-xs text-[#9e365b]">{[0,1,2].map(i=><motion.span key={i} className="h-1.5 w-1.5 rounded-full bg-[#b66c89]" animate={reduced?{opacity:1}:{opacity:[.3,1,.3],y:[0,-3,0]}} transition={{duration:.7,repeat:reduced?0:Infinity,delay:i*.1}}/>)}<span>{pairBusy?"Finding a documented connection…":"Recomposing your exhibition…"}</span></div>}
  </div>
  <div className="flex shrink-0 items-center justify-between gap-2 px-2 pb-2 text-xs text-[#716660]">{compareMode?<span className="text-[#9e365b]">Select a second project to connect it. <button onClick={()=>setCompareMode(false)} className={soft}>Cancel</button></span>:pair.length===2?<span className="text-[#9e365b]">Exploring a connection. <button onClick={()=>{clearPair();setTab("board");}} className={soft}>Clear</button></span>:focus?<span>Focused on {getProject(focus)?.title}. <button onClick={()=>setFocus(null)} className={soft}>Show wider work</button></span>:<span>Double-click to focus · Shift-click to connect</span>}{trail.length>0&&<button onClick={()=>{setPanel(true);setDossier(true);setAbout(false);}} className={soft}>Exploration trail · {trail.length}</button>}</div>
  <div className="shrink-0 rounded-md border border-[#e1d5ce] bg-[#faf7f2] px-3 py-2">
   <div className="flex items-center justify-between"><span className="text-[11px] font-medium">Exploration controls</span><span className="hidden text-[10px] text-[#827572] sm:inline">Adjust the composition, not the content</span></div>
   <div className="mt-1 grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-4">{(["meaning","depth","structure","discipline"] as const).map(key=><label key={key} className="min-w-0 text-[10px] capitalize text-[#716660]" title={{meaning:"Prioritise evidence and outcomes",depth:"Number of fragments per project",structure:"Regularity and size of the layout",discipline:"Limit the number of projects"}[key]}>{key}<div className="flex items-center gap-1"><input type="range" min={0} max={5} step={1} value={controls[key]} onChange={e=>setControls(s=>({...s,[key]:Number(e.target.value)}))} className="h-4 w-full min-w-0 accent-[#9e365b]"/><span className="w-3 text-[#9e365b]">{controls[key]}</span></div></label>)}</div>
  </div>
  <div className="flex shrink-0 items-center justify-between gap-2 px-1 pt-2 text-[10px] text-[#716660]"><button className={soft} onClick={()=>{setDossier(v=>!v);setPanel(true);setAbout(false);}}>Dossier · {saved.length}</button><button className={soft} onClick={()=>setPanel(v=>!v)}>{panel?"Hide":"Show"} intelligence</button><div className="flex items-center gap-2"><button aria-label="Zoom out" onClick={()=>setZoom(v=>Math.max(70,v-10))} className={soft}>−</button><span>{zoom}%</span><button aria-label="Zoom in" onClick={()=>setZoom(v=>Math.min(160,v+10))} className={soft}>+</button></div></div>
 </section>
 <AnimatePresence>{panel&&<motion.aside initial={reduced?false:{opacity:0,x:10}} animate={{opacity:1,x:0}} exit={{opacity:0}} transition={{duration:reduced?0:.22}} className="absolute inset-y-2 right-2 z-20 flex w-[min(90vw,340px)] flex-col overflow-hidden rounded-lg border border-[#e0d4ca] bg-[#faf7f2] shadow-[0_3px_18px_rgba(62,44,37,.07)] sm:static sm:z-auto sm:w-[300px] sm:shrink-0 lg:w-[350px]">
  <div className="flex shrink-0 items-center gap-1 border-b border-[#e0d4ca] p-3"><button onClick={()=>{setTab("selection");setAbout(false);setDossier(false);}} className={"flex-1 rounded-sm px-2 py-2 text-xs "+(tab==="selection"&&!about&&!dossier?"bg-[#efdee3] text-[#9e365b]":"text-[#716660]")}>Selected work</button><button onClick={()=>{clearPair();setTab("board");setSelected(null);setAbout(false);setDossier(false);}} className={"flex-1 rounded-sm px-2 py-2 text-xs "+(tab==="board"&&!about&&!dossier?"bg-[#efdee3] text-[#9e365b]":"text-[#716660]")}>Whole board ✦</button><button onClick={()=>setPanel(false)} aria-label="Close intelligence panel" className={soft+" px-1"}>×</button></div>
  <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4" tabIndex={0} aria-label="Portfolio intelligence">
   {about?<><h2 className="text-2xl tracking-tight">Brendan Donnelly.</h2><p className="mt-4 text-sm leading-relaxed">Creative practitioner and founder with international experience across brand innovation, film, interactive design and emerging technology.</p><p className="mt-3 text-sm leading-relaxed text-[#716660]">MSc, University of Oxford · MA, Graphic Design · BA, Fine Art. Published in MIT Press’s Design Issues; expert commentary in WIRED.</p><a href="mailto:brendan@designxdm.com" className={action+" mt-5 inline-block"}>Contact ↗</a></>:
   dossier?<><h2 className="text-xl tracking-tight">Your dossier.</h2><p className="mt-2 text-xs text-[#716660]">Saved projects stay on your board.</p><div className="mt-4 space-y-3">{saved.length?saved.map(id=><div key={id} className="flex items-center justify-between border-b border-[#e0d4ca] pb-2"><button className={action} onClick={()=>focusProject(id)}>{getProject(id)?.title}</button><button onClick={()=>toggleSave(id)} className={soft}>Remove</button></div>):<p className="text-sm text-[#716660]">Select a fragment and save the project to collect your own exhibition.</p>}</div>{trail.length>0&&<div className="mt-6 border-t border-[#e0d4ca] pt-4"><h3 className="text-xs font-medium">Your exploration trail</h3>{trail.map(id=><button key={id} onClick={()=>focusProject(id)} className={action+" mt-3 block"}>{getProject(id)?.title} ↗</button>)}</div>}</>:
   pair.length===2&&pairProjects.length===2?<><p className="text-[10px] uppercase tracking-[.12em] text-[#9e365b]">Connection intelligence</p><div className="mt-3 flex items-center justify-between gap-2">{pairProjects.map((p,i)=><div key={p.id} className="flex-1 text-sm font-medium">{i+1}. {p.title}</div>)}</div>
    <motion.div initial={reduced?false:{opacity:0,y:5}} animate={{opacity:1,y:0}} key={connection?.key||pair.join(":")} className="mt-5 border-l-2 border-[#b66c89] pl-3"><h2 className="text-xl leading-tight tracking-tight">{connection?.label||"Two distinct creative directions"}.</h2><p className="mt-3 text-sm leading-relaxed text-[#514846]">{connection?.reason||"No documented link is currently available for these two projects. Explore their individual evidence instead."}</p></motion.div>
    {connection?.bridge&&<button onClick={()=>focusProject(connection.bridge)} className={action+" mt-3"}>Connecting project: {getProject(connection.bridge)?.title} ↗</button>}
    {pairProjects.map(p=><div key={p.id} className="mt-4 border-t border-[#e0d4ca] pt-3"><h3 className="text-xs font-medium">{p.title} · Evidence</h3><p className="mt-2 text-sm leading-relaxed text-[#9e365b]">{p.evidence}</p></div>)}
    <button onClick={()=>void compose("Explore the connection between "+pairProjects.map(p=>p.title).join(" and ")+" in the context of creative practice",true)} className="mt-5 w-full bg-[#efdee3] px-3 py-2 text-left text-xs font-medium text-[#9e365b]">✦ Compose a narrative from this connection</button><p className="mt-3 text-[10px] text-[#716660]">{pairBusy?"Interpreting documented relationships…":pairSource==="gemini"?"Gemini selected this documented connection.":"Connection from the portfolio knowledge model."}</p><button onClick={()=>clearPair()} className={soft+" mt-4"}>Clear connection ×</button></>:
   tab==="selection"&&project&&tile?<><div className="flex items-start justify-between gap-3"><div><p className="text-[10px] uppercase tracking-wider text-[#9e365b]">Selected work</p><h2 className="mt-1 text-xl font-medium tracking-tight">{project.title}</h2><p className="mt-1 text-xs text-[#716660]">{project.kind}</p></div><button className={soft} onClick={()=>toggleSave(project.id)}>{saved.includes(project.id)?"Saved ✓":"+ Save"}</button></div>
    <div className="relative mt-4 aspect-video overflow-hidden bg-[#e9e0d6]"><TileContent key={"detail"+tile.id} tile={tile} p={project}/></div><p className="mt-2 text-xs text-[#716660]">{tile.label}</p>
    <button onClick={()=>enterFocus(project.id)} className="mt-3 w-full rounded-sm bg-[#efdee3] px-3 py-2 text-left text-xs font-medium text-[#9e365b]">✦ Recompose around this work</button><div className="mt-2 flex flex-wrap gap-3"><button onClick={()=>setCompareMode(v=>!v)} className={action}>{compareMode?"Choose a second project…":"Connect to another work ↔"}</button><button onClick={()=>setExpanded(true)} className={soft}>Project details ↗</button></div>
    <div className="mt-4 border-t border-[#e0d4ca] pt-3"><h3 className="text-xs font-medium">Meaning</h3><p className="mt-2 text-sm leading-relaxed text-[#514846]">{chosenChapter?.connection||project.overview}</p></div>
    <div className="mt-4 border-t border-[#e0d4ca] pt-3"><h3 className="text-xs font-medium">My role</h3><p className="mt-2 text-sm leading-relaxed text-[#514846]">{project.process}</p></div>
    <div className="mt-4 border-t border-[#e0d4ca] pt-3"><h3 className="text-xs font-medium">Evidence</h3><p className="mt-2 text-sm leading-relaxed text-[#9e365b]">{project.evidence}</p></div>
    <div className="mt-4 border-t border-[#e0d4ca] pt-3"><h3 className="text-xs font-medium">Connections</h3><div className="mt-2 space-y-3">{links.map(r=><div key={r.id}><button onClick={()=>void connect(project.id,r.id)} className={action}>{getProject(r.id)?.title} ↗</button><p className="mt-1 text-xs leading-relaxed text-[#716660]">{r.reason}</p>{!ids.includes(r.id)&&<button className={soft+" mt-1"} onClick={()=>showRelated(r.id)}>Reveal on canvas +</button>}</div>)}</div></div>
    {nextQuestions.length>0&&<div className="mt-4 border-t border-[#e0d4ca] pt-3"><p className="text-[10px] uppercase tracking-wider text-[#9e365b]">Explore a little further</p>{nextQuestions.map(q=><button key={q} onClick={()=>void compose(q,true)} className={action+" mt-2 block text-left leading-relaxed"}>{q} ↗</button>)}</div>}
    {project.href&&<a href={project.href} target="_blank" rel="noopener noreferrer" className={action+" mt-4 inline-block"}>Visit project ↗</a>}
   </>:<><p className="text-[10px] uppercase tracking-[.12em] text-[#9e365b]">Whole board intelligence</p><h2 className="mt-2 text-xl leading-tight tracking-tight">{narrative?.title||"A connected creative practice"}.</h2><p className="mt-3 text-sm leading-relaxed text-[#514846]">{narrative?.intro||"Explore the visual fragments. Select any image or achievement to discover its meaning, creative process and connections to the rest of my work."}</p>
    {nextQuestions.length>0&&<div className="mt-4 border-t border-[#e0d4ca] pt-3"><p className="text-[10px] uppercase tracking-wider text-[#9e365b]">A possible next direction</p>{nextQuestions.map(q=><button key={q} onClick={()=>void compose(q,true)} className={action+" mt-2 block text-left leading-relaxed"}>{q} ↗</button>)}</div>}
    {brief&&<div className="mt-4 rounded-sm border border-[#e4d2d9] bg-[#f3e9eb] p-3"><p className="text-[9px] uppercase tracking-widest text-[#9e365b]">Exploring this intention</p><p className="mt-1 line-clamp-5 text-xs leading-relaxed">{brief}</p></div>}
    {narrative?.chapters.map((c,i)=><div key={i} className="mt-4 border-t border-[#e0d4ca] pt-3"><h3 className="text-sm font-medium">{c.heading}</h3>{c.connection&&<p className="mt-2 text-xs leading-relaxed text-[#716660]">{c.connection}</p>}{c.facts.map(id=>{const f=getFact(id);return f?<button key={id} onClick={()=>focusProject(f.project)} className="mt-2 block text-left text-xs leading-relaxed text-[#514846] hover:text-[#9e365b]">{f.text} <span style={{color:accent}}>↗</span></button>:null;})}</div>)}
    {!narrative&&<div className="mt-4 border-t border-[#e0d4ca] pt-3"><h3 className="text-xs font-medium">Explore themes</h3><div className="mt-2 flex flex-wrap gap-2">{["Creative AI","Brand and innovation","Education","Experimental interfaces","Cultural storytelling"].map(t=><button key={t} onClick={()=>void compose(t)} className="rounded-full border border-[#dec4cc] px-2 py-1 text-xs text-[#9e365b]">{t}</button>)}</div></div>}
    {narrative?.gaps.length? <div className="mt-4 border-t border-[#e0d4ca] pt-3"><h3 className="text-xs font-medium">Further evidence needed</h3>{narrative.gaps.map(g=><p key={g} className="mt-2 text-xs leading-relaxed text-[#716660]">{g}</p>)}</div>:null}
    <p className="mt-5 text-[10px] leading-relaxed text-[#827572]">{busy?"Curating…":narrative?.source==="gemini"?"Gemini-curated, using existing portfolio evidence.":narrative?"Local selection; live curation unavailable.":"Enter an intention to personalise the board."} Requests are sent to Gemini; omit confidential details.</p>
   </>}
  </div>
 </motion.aside>}</AnimatePresence>
 </div>
 <AnimatePresence>{expanded&&project&&<motion.div key="detail" role="dialog" aria-modal="true" aria-label={project.title} initial={reduced?false:{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="absolute inset-0 z-40 flex items-center justify-center bg-[#302b29]/25 p-4" onClick={()=>setExpanded(false)}><div className="flex max-h-[90dvh] w-full max-w-[800px] flex-col overflow-hidden rounded-lg border border-[#e0d4ca] bg-[#f8f4ed] p-5" onClick={e=>e.stopPropagation()}><div className="flex shrink-0 items-center justify-between gap-3"><h2 className="text-2xl tracking-tight">{project.title}.</h2><button className={action} onClick={()=>setExpanded(false)}>Close ×</button></div><div className="mt-4 min-h-0 overflow-auto"><div className={hasVisual(project,availableImages)?"grid gap-5 sm:grid-cols-2":"max-w-xl"}>{hasVisual(project,availableImages)&&<ProjectMedia project={project} available={availableImages} detail="overview" onExplore={()=>{}}/>}<div className="space-y-3 text-sm leading-relaxed">{[project.overview,project.process,project.evidence,project.tech].map(t=><p key={t}>{t}</p>)}{project.href&&<a className={action} href={project.href} target="_blank" rel="noopener noreferrer">Visit project ↗</a>}</div></div></div></div></motion.div>}</AnimatePresence>
 </motion.div>}</AnimatePresence>
 </div>;
}
