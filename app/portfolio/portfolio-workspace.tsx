"use client";
import {useCallback,useEffect,useRef,useState,type FormEvent} from "react";
import Image from "next/image";
import {motion,AnimatePresence,useReducedMotion} from "framer-motion";
import {projects,getProject,related,planIntent,type Project} from "./intent-engine.mjs";
import {getFact,projectFacts,localNarrative,validateNarrative,type Narrative} from "./narrative-engine.mjs";
import ProjectMedia,{hasVisual} from "./project-media";
import {candidatesFor,suggestConcepts,interpretExploration,compositionProfile} from "./canvas-engine.mjs";
import "./portfolio-editorial.css";
import {workLinks} from "./portfolio-links";
type Tile={id:string;project:string;src?:string;video?:string;watch?:string;label:string;kind:"image"|"video"|"text"|"evidence";fact?:string;tags?:string};
const accent="#79a900";
const evidenceTitles:Record<string,string>={designxdm:"50,000+ GPT uses",unblank:"35 students · 11 teams",eldernight:"Playable game prototypes",flightfee:"Featured on Popbitch",lynk:"01 · 02 · 03 production photography",colab:"Three concepts adopted",geely:"Six documentaries",reports:"Two global reports",field:"Music & film credits",showreel:"Production showreel",research:"Adaptive interface prototype"};
const soft="text-xs text-[#666d63] hover:text-[#416000] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#416000]";
const action="text-sm font-medium text-[#416000] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#416000]";
// Suggested questions are grounded in the existing portfolio, not personal profiles.
const inquiry:Record<string,string>={
 designxdm:"How do you use AI to support original creative thinking?",
 unblank:"How have you used creative technology in education?",
 eldernight:"What have you built through experimental creative coding?",
 flightfee:"Explore Flight Fee Dodger and its media recognition.",
 lynk:"What is your experience leading international creative work?",
 colab:"How have you turned creative ideas into real products?",
 geely:"How have you told complex stories through film?",
 reports:"How have you made technical and business information engaging?",
 field:"How does cultural research influence your creative work?",
 showreel:"Show me your generative AI production workflow.",
 research:"How are you exploring the future of AI interfaces?"
};
const elder="https://res.cloudinary.com/gz176tbz/image/upload/f_auto,q_auto,w_700/";
const gallery:Record<string,Tile[]>={
 geely:[{"id":"geely-designer-film","project":"geely","src":"https://i.ytimg.com/vi/Ikh1IfEoKtQ/hqdefault.jpg","watch":"https://www.youtube.com/watch?v=Ikh1IfEoKtQ&t=22s","label":"Geely — car designer documentary","kind":"image","fact":"geely.stories","tags":"documentary film automotive car designer design storytelling video Geely"},{"id":"geely-brand-film","project":"geely","src":"https://i.ytimg.com/vi/dQx1P8-R4_8/hqdefault.jpg","watch":"https://www.youtube.com/watch?v=dQx1P8-R4_8","label":"Geely brand video — Creative Director","kind":"image","fact":"geely.brandfilm","tags":"creative director creative direction brand video film production advertising campaign automotive Geely"}],
 bloodhound:[{"id":"bloodhound-press","project":"bloodhound","src":"https://www.topgear.com/sites/default/files/images/news-article/carousel/2016/09/c79fd6af5f5ad3dc4f8fc343cbb1253f/geely-bloodhound_2_pic-credit-stefan-marjoram.jpg","watch":"https://www.topgear.com/car-news/bloodhound-sscs-lead-sponsor-chinese-carmaker-geely","label":"Bloodhound sponsorship · Top Gear / Stefan Marjoram","kind":"image","fact":"bloodhound.partnership","tags":"innovation collaboration engineering sponsorship"}],
 field:[{"id":"field-film-1","project":"field","src":"https://i.ytimg.com/vi/urf5x-b9Ris/hqdefault.jpg","watch":"https://www.youtube.com/watch?v=urf5x-b9Ris","label":"Cultural film archive · Video 1","kind":"image","tags":"documentary film EITB BBC cultural storytelling music field recordings video broadcast"},{"id":"field-film-2","project":"field","src":"https://i.ytimg.com/vi/gZ_EcukLIj4/hqdefault.jpg","watch":"https://www.youtube.com/watch?v=gZ_EcukLIj4","label":"Cultural film archive · Video 2","kind":"image","tags":"documentary film EITB BBC cultural storytelling music field recordings video broadcast"},{"id":"field-film-3","project":"field","src":"https://i.ytimg.com/vi/09p0RasgZzg/hqdefault.jpg","watch":"https://www.youtube.com/watch?v=09p0RasgZzg","label":"Cultural film archive · Video 3","kind":"image","tags":"documentary film EITB BBC cultural storytelling music field recordings video broadcast"}],
 micro04:[{"id":"micro04-1","project":"micro04","src":"/portfolio/04.1.png","label":"Electric scooter — launch imagery","kind":"image","fact":"micro04.collaboration","tags":"brand collaboration sustainable mobility micromobility bicycle scooter product design innovation"},{"id":"micro04-2","project":"micro04","src":"/portfolio/04.2.png","label":"04 folding bicycle","kind":"image","fact":"micro04.collaboration","tags":"brand collaboration sustainable mobility micromobility bicycle scooter product design innovation"},{"id":"micro04-3","project":"micro04","src":"/portfolio/04.3.png","label":"Bicycle — sustainable mobility","kind":"image","fact":"micro04.collaboration","tags":"brand collaboration sustainable mobility micromobility bicycle scooter product design innovation"},{"id":"micro04-4","project":"micro04","src":"/portfolio/04.4.png","label":"04 bicycle branding detail","kind":"image","fact":"micro04.collaboration","tags":"brand collaboration sustainable mobility micromobility bicycle scooter product design innovation"},{"id":"micro04-5","project":"micro04","src":"/portfolio/04.5.png","label":"Bicycle and Lynk & Co 01 — lifestyle imagery","kind":"image","fact":"micro04.collaboration","tags":"brand collaboration sustainable mobility micromobility bicycle scooter product design innovation"}],
 lynk:[{"id":"lynk-whattodo","project":"lynk","src":"https://www.whattodo.com.au/wp-content/uploads/2017/09/Lynk-and-co-1500x630.jpg","watch":"https://www.whattodo.com.au/portfolio-item/lynk-co/","label":"Whattodo × Fitch — launch merchandise","kind":"image","fact":"lynk.suppliermerch","tags":"supplier agency collaboration merchandise Shanghai launch experiential design"},{"id":"featured-2d71a006","project":"lynk","src":"/portfolio/2d71a0064e2ae0119fa2509fc4c8dd.JPG","label":"Speed skating — brand collaboration","kind":"image","fact":"lynk.sportcollab","tags":"sport brand collaboration partnership campaign experiential"},{"id":"featured-9aa29e6f","project":"lynk","src":"/portfolio/9aa29e6f76827fc896fa908b973ce8.JPG","label":"Lynk & Co 02 — automotive imagery","kind":"image","fact":"lynk.photography","tags":"brand product photography automotive campaign launch"},{"id":"featured-6b45ac37","project":"lynk","src":"/portfolio/6b45ac374061eb8048972d93457883.JPG","label":"Blue performance car","kind":"image","tags":"automotive motorsport performance design photography"},{"id":"featured-035238b3","project":"lynk","src":"/portfolio/035238b3e5e470fcf4dd91db6ee9be.JPG","label":"Digital cockpit","kind":"image","tags":"interface UX UI technology automotive interior design"},{"id":"featured-842JPG","project":"lynk","src":"/portfolio/84%202.JPG","label":"Lynk & Co 01 — cinematic photography","kind":"image","fact":"lynk.photography","tags":"creative direction photography brand launch campaign"},{"id":"featured-4622bb22","project":"lynk","src":"/portfolio/4622bb22808c528d38af98b7397cf0.JPG","label":"Cyan Racing — rear view","kind":"image","tags":"motorsport automotive performance photography"},{"id":"featured-7161f42f","project":"lynk","src":"/portfolio/7161f42fd988d766f4ee81573388f3.JPG","label":"Infotainment interface","kind":"image","tags":"UX UI digital interface automotive technology"},{"id":"featured-b5615941","project":"lynk","src":"/portfolio/b5615941318b52d9ab90a09af681b2.JPG","label":"The reveal — outdoor campaign","kind":"image","tags":"brand advertising campaign creative direction launch"},{"id":"archive-cfa5044a","project":"lynk","src":"/portfolio/cfa5044ad6b3b0955ffb8e9f029153.JPG","label":"Lynk & Co 01 brand environment","kind":"image","tags":"brand retail experiential design launch"},{"id":"archive-de2c743a","project":"lynk","src":"/portfolio/de2c743ae0da591e94adabae1f7e6c.JPG","label":"Lynk & Co blue exhibition interior","kind":"image","tags":"retail experiential space interior"},{"id":"archive-c384d4f4","project":"lynk","src":"/portfolio/c384d4f4c333261ecda416d3bd67b8.JPG","label":"Brand lifestyle interior","kind":"image","tags":"retail experiential space interior"}],
 colab:[{"id":"featured-91ab6e1c","project":"colab","src":"/portfolio/91ab6e1cc21bbe74f24d77d9a96e04.JPG","label":"Linking Digital Pet — student concept","kind":"image","tags":"innovation education university digital product concept"},{"id":"featured-42265png","project":"colab","src":"/portfolio/4226_5.png","label":"Collaborative workshop","kind":"image","tags":"education leadership team workshop students"},{"id":"featured-c5cc0fa9","project":"colab","src":"/portfolio/c5cc0fa92ead8b2cc9cee5f6ea29d6.JPG","label":"Co:lab — hands-on robotics","kind":"image","fact":"colab.codingrobotics","tags":"education STEM robotics coding programming children kids technology innovation workshop"},{"id":"featured-c8a8e4a8","project":"colab","src":"/portfolio/c8a8e4a84bbf68ac9199d43c42d035.JPG","label":"Co:lab — coding for children","kind":"image","fact":"colab.codingrobotics","tags":"education STEM coding programming children kids students workshop technology"},{"id":"featured-IMG4808JPG","project":"colab","src":"/portfolio/IMG_4808.JPG","label":"Magnetic Aircraft — team T-CHEN concept","kind":"image","tags":"innovation mobility concept design university education"},{"id":"archive-da315131","project":"colab","src":"/portfolio/da315131768b03de13cc1e907d384b.JPG","label":"Co:lab team event","kind":"image","tags":"leadership team collaboration innovation"},{"id":"archive-e83b3cea","project":"colab","src":"/portfolio/e83b3cea343289318bdc97c3da3a0a.JPG","label":"Original Co:lab digital platform","kind":"image","tags":"digital platform interface product innovation"},{"id":"archive-e0b3783a","project":"colab","src":"/portfolio/e0b3783a00431de9a897cbca63742d.JPG","label":"Online mobility concept presentation","kind":"image","tags":"digital collaboration mobility research"},{"id":"archive-d675476f","project":"colab","src":"/portfolio/d675476ff388597a41e5f5d2984b01.JPG","label":"Co:lab participatory activation","kind":"image","tags":"event engagement creativity"},{"id":"archive-c5052e33","project":"colab","src":"/portfolio/c5052e33c6e640e06f2b2779e6af33.JPG","label":"Intelligent night vision concept — DAY China","kind":"image","tags":"product innovation concept interface accessibility"}],
 designxdm:[],
 unblank:[{id:"u1",project:"unblank",src:"/hackathon/01.png",label:"Student football-shirt design",kind:"image"},{id:"u2",project:"unblank",src:"/hackathon/m01.png",label:"Student visual research",kind:"image"},{id:"u3",project:"unblank",src:"/hackathon/06.png",label:"Student design",kind:"image"},{id:"u4",project:"unblank",src:"/hackathon/event-01.webp",label:"Hackathon workshop",kind:"image"}],
 eldernight:[{id:"e1",project:"eldernight",src:elder+"v1793311633/eldernight/starless-fleet.png",label:"Starless Fleet",kind:"image"},{id:"e2",project:"eldernight",src:elder+"v1794175698/eldernight/eldernight/crimson-cathedral.png",label:"Crimson Cathedral",kind:"image"},{id:"e3",project:"eldernight",src:elder+"v1793311788/eldernight/starless-memory.png",label:"Starless Memory",kind:"image"}],
 showreel:[{id:"v1",project:"showreel",video:"/videos/showreel.mp4",label:"Creative technology showreel",kind:"video"}]
};
function tilesFor(p:Project,available:string[]):Tile[]{
 const asset=p.asset&&available.includes(p.asset)?[{id:p.id+"-screen",project:p.id,src:p.asset,label:p.title+" screenshot",kind:"image" as const}]:[];
 const extra=projectFacts(p.id).filter(f=>f.label).map(f=>({id:f.id,project:p.id,label:f.label!,kind:"evidence" as const,fact:f.id}));
 const visuals=[...asset,...(gallery[p.id]||[])];
 return [...visuals,{id:p.id+"-text",project:p.id,label:p.headline,kind:"text"},{id:p.id+"-evidence",project:p.id,label:evidenceTitles[p.id]||p.headline,kind:"evidence",fact:p.id+".evidence"},...extra];
}
function TileContent({tile,p}:{tile:Tile;p:Project}){
 const [failed,setFailed]=useState(false);
 const reduced=useReducedMotion();
 if(tile.src&&!failed)return <Image src={tile.src} alt={tile.label} fill unoptimized={tile.src.startsWith("https://")} sizes="(max-width:700px) 90vw, 550px" draggable={false} className={"pe-image pointer-events-none "+(p.id==="unblank"||tile.id==="archive-c5052e33"||tile.id==="archive-e83b3cea"||tile.id.startsWith("featured-91ab6e1c")||tile.id.startsWith("featured-IMG4808")||tile.id.startsWith("featured-b5615941")?"object-contain":"object-cover")} onError={()=>setFailed(true)}/>;
 if(tile.video)return <video src={tile.video+"#t=1"} muted playsInline preload="metadata" className="pointer-events-none h-full w-full object-cover"/>;
 const label=failed?(tile.watch?tile.label:p.headline):tile.label;
 const metric=tile.kind==="evidence"?label.match(/^(\d[\d,.]*\+?)(?:\s+)(.+)$/):null;
 return <div className={"pe-fragment "+(tile.kind==="evidence"?"pe-proof":"pe-note")}>
  <span className="pe-kicker">{p.title}</span>
  {metric?<><motion.span className="pe-metric" initial={reduced?false:{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{duration:reduced?0:.45,delay:reduced?0:.12}}>{metric[1]}</motion.span><span className="pe-metric-label">{metric[2]}</span></>:<span className="pe-fragment-title">{label}</span>}
  <span className="pe-fragment-arrow" aria-hidden="true">↗</span>
 </div>;
}
const defaultIds=["designxdm","unblank","eldernight","flightfee","micro04","showreel","lynk","colab","field","geely","reports","research"];
export default function PortfolioWorkspace({availableImages}:{availableImages:string[]}){
 const [draft,setDraft]=useState(""),[brief,setBrief]=useState(""),[narrative,setNarrative]=useState<Narrative|null>(null);
 const [selected,setSelected]=useState<string|null>(null),[tab,setTab]=useState<"selection"|"board">("board"),[panel,setPanel]=useState(false);
 const [busy,setBusy]=useState(false),[zoom,setZoom]=useState(100),[expanded,setExpanded]=useState(false);
 const [saved,setSaved]=useState<string[]>([]),[dossier,setDossier]=useState(false),[about,setAbout]=useState(false);
 const [pairSuggestions,setPairSuggestions]=useState<string[]>([]);
 const [explorationAnchor,setExplorationAnchor]=useState<string|null>(null);
 const [discoveryEvents,setDiscoveryEvents]=useState<{project:string;label:string}[]>([]);
 const [dismissedInsight,setDismissedInsight]=useState("");
 const [focus,setFocus]=useState<string|null>(null),[pair,setPair]=useState<string[]>([]),[pairKey,setPairKey]=useState(""),[compareMode,setCompareMode]=useState(false),[pairBusy,setPairBusy]=useState(false),[pairSource,setPairSource]=useState<"local"|"gemini">("local");
 const [revealed,setRevealed]=useState<string[]>([]),[trail,setTrail]=useState<string[]>([]);
 const [lines,setLines]=useState<{id:string;x1:number;y1:number;x2:number;y2:number}[]>([]);
 const [fit,setFit]=useState({width:0,height:0});
 const [moreEvidence,setMoreEvidence]=useState(false);
 const board=useRef<HTMLDivElement>(null);
 const [canvasNode,setCanvasNode]=useState<HTMLDivElement|null>(null);
 const attachCanvas=useCallback((node:HTMLDivElement|null)=>{setCanvasNode(node);},[]);
 const tileRefs=useRef<Record<string,HTMLButtonElement|null>>({});
 const pairRequest=useRef<AbortController|null>(null),pairSeq=useRef(0);
 const reduced=useReducedMotion(),seq=useRef(0),request=useRef<AbortController|null>(null),input=useRef<HTMLTextAreaElement>(null);
 const [prior,setPrior]=useState<{brief:string;narrative:Narrative|null}[]>([]);
 

 useEffect(()=>()=>{seq.current++;request.current?.abort();pairSeq.current++;pairRequest.current?.abort();},[]);
 useEffect(()=>{if(!expanded)return;const close=(e:KeyboardEvent)=>{if(e.key==="Escape")setExpanded(false);};window.addEventListener("keydown",close);return()=>window.removeEventListener("keydown",close);},[expanded]);
 const narrativeIds=narrative?Array.from(new Set(narrative.chapters.flatMap(c=>c.facts.map(id=>getFact(id)?.project).filter((id):id is string=>!!id)))):[];
 const gamingIntent=/\b(games?|gaming|eldernight|flight fee dodger|flightfeedodger|popbitch|pixel art)\b/i.test(brief.split("\nRefinement: ").slice(-1)[0]||"");
 const baseRanked=brief&&narrativeIds.length?narrativeIds:brief?planIntent("all",brief).ranked.map(d=>d.id):defaultIds;
 const latestIntent=brief.split("\nRefinement: ").slice(-1)[0]||"";
 const emerging=interpretExploration(latestIntent,discoveryEvents);
 const insight=emerging&&dismissedInsight!==emerging.id+":"+emerging.next?emerging:null;
 const designIntent=/\b(design|creative direction|art direction|visual identity|branding|automotive)\b/i.test(latestIntent)&&! /\b(school|education|student|workshop|hackathon|game|gaming|ai|agentic|ux|ui|interface|research|sustainab|innovation|co:lab|designxdm|eldernight|flight fee|exclude|without|only|just|not)\b/i.test(latestIntent);
 const mobilityIntent=/\b(?:micro\s*mobility|sustainable mobility|brand collaboration|bicycles?|scooters?|04)\b/i.test(latestIntent)&&! /\b(?:exclude|without|not)\b/i.test(latestIntent);
 const documentaryIntent=/\b(documentar(?:y|ies)|eitb|bbc|field recordings|te-uhinak)\b/i.test(latestIntent)&&! /\b(exclude|without|not|only geely)\b/i.test(latestIntent);
 const brandMaterialsIntent=/\b(visual identity|vi|brand guidelines|brand materials|brand standards|shooting guidelines|packaging|voice and tone|art direction|studio photography|fitch|dentsu|suppliers?|agenc(?:y|ies))\b/i.test(latestIntent)&&!/\b(exclude|without|not)\b/i.test(latestIntent);
 const supplierIntent=/\b(suppliers?|agenc(?:y|ies)|auto shows?|shanghai|fitch|green tea visions|whattodo|merchandise)\b/i.test(latestIntent);
 const bloodIntent=/\b(bloodhound|land speed|engineering|innovation|collaboration|sponsorship)\b/i.test(latestIntent)&&! /\b(exclude|without|not|only)\b/i.test(latestIntent);
 const geelyFilmIntent=/\b(geely|car designer|brand video|creative director|creative direction|automotive documentary|automotive film|film production)\b/i.test(latestIntent)&&! /\b(exclude|without|not)\b/i.test(latestIntent);
 const photoIntent=/\b(photography|photoshoots?|photo shoots?|photo production|car photography|catalogues?|catalogs?|automotive exhibitions?|production shoot)\b/i.test(latestIntent)&&! /\b(exclude|without|not|geely|documentary|field recordings)\b/i.test(latestIntent);
 const ranked=brandMaterialsIntent?Array.from(new Set(["lynk",...baseRanked])):photoIntent?Array.from(new Set(["lynk",...baseRanked])):geelyFilmIntent?Array.from(new Set(["geely",...baseRanked])):supplierIntent?Array.from(new Set(["lynk","bloodhound","colab",...baseRanked])):bloodIntent?Array.from(new Set(["bloodhound",...baseRanked,"lynk","colab"])):documentaryIntent?Array.from(new Set(["field","geely",...baseRanked])):mobilityIntent?Array.from(new Set(["micro04","lynk","colab",...baseRanked])):gamingIntent?Array.from(new Set(["eldernight","flightfee",...baseRanked])):designIntent?["lynk","micro04","colab","designxdm","research"]:baseRanked;
 const priority=pair.length===2?[...pair,...suggestConcepts(pair)]:focus?[focus,...suggestConcepts([focus])]:ranked;
 const pairCandidates=pair.length===2?candidatesFor(pair):[];
 const pairConnection=pairCandidates.find(c=>c.key===pairKey)||pairCandidates[0];
 const primaryIds=pair.length===2?Array.from(new Set([...pair,...(pairConnection?.bridge?[pairConnection.bridge]:[])])):priority.slice(0,5);
 const ids=pair.length===2?primaryIds:Array.from(new Set([...primaryIds,...saved,...revealed])).slice(0,10);
 const referenced=new Set(narrative?.chapters.flatMap(c=>c.facts)||[]);
 const leadFact=narrative?.leadFact;
 const groups=ids.map(id=>{
  const group=tilesFor(getProject(id)!,availableImages);
  const words=(brief.split("\nRefinement: ").slice(-1)[0].toLowerCase().match(/[a-z]{3,}/g)||[]);
  const visual=group.filter(t=>t.kind==="image"||t.kind==="video").sort((a,b)=>words.reduce((n,w)=>n+Number((b.tags||"").includes(w))-Number((a.tags||"").includes(w)),0))[0];
  const proof=group.filter(t=>t.kind==="evidence").sort((a,b)=>(Number(b.fact===leadFact)*10+Number(referenced.has(b.fact||"")))-(Number(a.fact===leadFact)*10+Number(referenced.has(a.fact||""))));
  const selected=proof.filter(t=>referenced.has(t.fact||""));
  const evidence=selected.length?selected:proof;
  return [...(visual?[visual]:[]),...evidence,...proof.filter(t=>!evidence.includes(t)),...group.filter(t=>t.kind==="text"),...group.filter(t=>(t.kind==="image"||t.kind==="video")&&t.id!==visual?.id)];
 });
 const boardTiles:Tile[]=[];
 for(let i=0;i<3;i++)for(const group of groups)if(group[i])boardTiles.push(group[i]);
 const media=boardTiles.filter(t=>t.kind==="image"||t.kind==="video");
 const proofs=boardTiles.filter(t=>t.kind==="evidence"||t.kind==="text");
 const compact:Tile[]=[];const used=new Set<string>();
 function add(t:Tile|undefined){if(t&&!used.has(t.id)){compact.push(t);used.add(t.id);}}
 add(proofs.find(t=>t.fact===leadFact));add(media[0]);add(proofs.find(t=>t.project!==media[0]?.project&&!used.has(t.id)));add(media[1]);
 for(const id of ids)add(proofs.find(t=>t.project===id&&!used.has(t.id)));
 for(const t of [...media,...proofs])add(t);
 const visualSelection=Array.from(new Map([...media,...groups.flatMap(g=>g.filter(t=>t.kind==="image"||t.kind==="video"))].map(t=>[t.id,t])).values());
 const minimal:Tile[]=[];const seen=new Set<string>();
 const append=(t:Tile|undefined)=>{if(t&&!seen.has(t.id)){minimal.push(t);seen.add(t.id);}};
 const currentQuery=brief.split("\nRefinement: ").slice(-1)[0]||"";
 const ecosystemIntent=/\b(innovation|innovative|startup|entrepreneurship|incubator|venture|support|oui)\b/i.test(currentQuery);
 const ecosystemProof=ecosystemIntent&&ids.includes("designxdm")?tilesFor(getProject("designxdm")!,availableImages).find(t=>t.fact==="designxdm.oui"):undefined;
 const lead=proofs.find(t=>t.fact===leadFact)||proofs[0];
 if(brandMaterialsIntent&&!focus&&pair.length===0){const q=latestIntent.toLowerCase();const priority=["lynk.brandidentity","lynk.agencyworkflow","lynk.voice","lynk.artdirection","lynk.shootguides","lynk.studio","lynk.packaging","lynk.shop","lynk.ams","lynk.autoshow","lynk.webconcept"];const terms:Record<string,string>={"lynk.brandidentity":"visual identity vi fitch brand guidelines","lynk.agencyworkflow":"supplier suppliers agency agencies dentsu fitch collaboration","lynk.voice":"voice tone copy writing","lynk.artdirection":"art direction photography","lynk.shootguides":"shooting guidelines camera designers","lynk.studio":"studio photography lighting","lynk.packaging":"packaging bilingual","lynk.shop":"shop ecommerce product photography","lynk.ams":"amsterdam store experiential","lynk.autoshow":"auto show exhibition uniplan","lynk.webconcept":"website digital"};priority.sort((a,b)=>q.split(/\W+/).filter(w=>w.length>1&&terms[b].split(" ").includes(w)).length-q.split(/\W+/).filter(w=>w.length>1&&terms[a].split(" ").includes(w)).length);for(const fact of priority.slice(0,4)){append(visualSelection.find(t=>t.fact===fact)||groups.flat().find(t=>t.fact===fact));}append(visualSelection.find(t=>t.id==="lynk-whattodo"));}else if(photoIntent&&!focus&&pair.length===0){for(const id of ["featured-842JPG","featured-9aa29e6f"])append(visualSelection.find(t=>t.id===id));append(groups.flat().find(t=>t.fact==="lynk.photography"));for(const t of visualSelection.filter(t=>t.project==="lynk"&&(t.tags||"").includes("photography")))append(t);}else if(geelyFilmIntent&&!focus&&pair.length===0){const brandFirst=/\b(brand|creative director|creative direction)\b/i.test(latestIntent);append(visualSelection.find(t=>t.id===(brandFirst?"geely-brand-film":"geely-designer-film")));append(visualSelection.find(t=>t.id===(brandFirst?"geely-designer-film":"geely-brand-film")));}else if(supplierIntent&&!focus&&pair.length===0){append(visualSelection.find(t=>t.id==="lynk-whattodo"));for(const fact of ["lynk.supplierfilms","lynk.suppliermerch","lynk.dezeen"])append(groups.flat().find(t=>t.fact===fact));}else if(bloodIntent&&!focus&&pair.length===0){append(visualSelection.find(t=>t.project==="bloodhound"));append(groups.flat().find(t=>t.fact==="bloodhound.partnership"));append(ecosystemProof);}else if(documentaryIntent&&!focus&&pair.length===0){append(visualSelection.find(t=>t.id==="geely-designer-film"));for(const t of visualSelection.filter(t=>t.project==="field"))append(t);append(proofs.find(t=>t.fact==="field.coverage"));}else if(mobilityIntent&&!focus&&pair.length===0){for(const t of visualSelection.filter(t=>t.project==="micro04"))append(t);append(proofs.find(t=>t.project==="micro04"));append(visualSelection.find(t=>t.fact==="lynk.sportcollab"));}else if(designIntent&&!focus&&pair.length===0){
 const automotive=visualSelection.filter(t=>t.project==="lynk");
 const preferred=["featured-842JPG","featured-9aa29e6f","featured-6b45ac37","featured-b5615941","featured-035238b3"];
 for(const id of preferred)append(automotive.find(t=>t.id===id));
 for(const t of automotive)if(minimal.length<4)append(t);
 append(groups.flat().find(t=>t.fact==="lynk.photography")||proofs.find(t=>t.project==="lynk"));
 append(visualSelection.find(t=>t.project==="colab"));
 }else{append(visualSelection[0]);append(lead);append(ecosystemProof);}
 // First cover distinct projects. Repeated achievements remain available in the detail panel.
 const represented=new Set(minimal.map(t=>t.project));
 for(const id of ids){if(represented.has(id))continue;const candidate=visualSelection.find(t=>t.project===id)||proofs.find(t=>t.project===id);append(candidate);if(candidate)represented.add(id);}
 if(designIntent&&!focus&&pair.length===0){for(const t of visualSelection.filter(t=>t.project==="lynk"))append(t);}
 for(const t of visualSelection)append(t);for(const t of compact)append(t);
 const expandedTiles=Array.from(new Map([...minimal,...compact,...groups.flatMap(g=>g)].map(t=>[t.id,t])).values());
 // A focused board prioritises depth within the selected project, not more unrelated projects.
 const gamingFocus=focus==="eldernight"||focus==="flightfee";
 const focusedTiles=focus?(gamingFocus?[focus,focus==="eldernight"?"flightfee":"eldernight"]: [focus]).flatMap(id=>tilesFor(getProject(id)!,availableImages)):[];
 const focusedMedia=focusedTiles.filter(t=>t.kind==="image"||t.kind==="video");
 const focusedProof=focusedTiles.filter(t=>t.kind==="evidence");
 const focusedSelection:Tile[]=[];
 if(focus){
  const selectedMedia=focusedMedia.find(t=>t.id===selected);
  const orderedMedia=[...(selectedMedia?[selectedMedia]:[]),...focusedMedia.filter(t=>t.id!==selectedMedia?.id)];
  const selectedProof=focusedProof.find(t=>t.id===selected);
  const proof=selectedProof||focusedProof.find(t=>t.fact===leadFact)||focusedProof[0];
  focusedSelection.push(...orderedMedia.slice(0,gamingFocus?2:3));
  if(gamingFocus){const press=focusedProof.find(t=>t.fact==="flightfee.press");if(press&&press.id!==proof?.id)focusedSelection.push(press);const playable=focusedTiles.find(t=>t.project==="flightfee"&&t.kind==="text");if(playable)focusedSelection.push(playable);}
  if(proof)focusedSelection.push(proof);
  focusedSelection.push(...orderedMedia.slice(gamingFocus?2:3),...focusedProof.filter(t=>t.id!==proof?.id),...focusedTiles.filter(t=>t.kind==="text"));
 }
 const profile=compositionProfile(latestIntent,pair.length===2?pair:focus?[focus]:primaryIds,!!focus||pair.length===2);
 const limit=fit.width>=850?profile.limit:fit.width>=480?5:4;
 const uniqueFocused=Array.from(new Map(focusedSelection.map(t=>[t.id,t])).values());
 const connectedTiles:Tile[]=[];
 if(pair.length===2){
  const pool=groups.flat();const seenPair=new Set<string>();
  const put=(t:Tile|undefined)=>{if(t&&!seenPair.has(t.id)){connectedTiles.push(t);seenPair.add(t.id);}};
  put(pool.find(t=>t.id===selected&&pair.includes(t.project)));
  const terms=(pairConnection?.label+" "+pairConnection?.reason+" "+latestIntent).toLowerCase().match(/[a-z]{4,}/g)||[];
  const score=(t:Tile)=>terms.reduce((sum,w)=>sum+Number((t.label+" "+(t.tags||"")+" "+(t.fact?getFact(t.fact)?.text||"":"")).toLowerCase().includes(w)),0);
  const rankedFor=(id:string)=>pool.filter(t=>t.project===id).sort((a,b)=>score(b)-score(a));
  const visual=(id:string)=>rankedFor(id).filter(t=>t.kind==="image"||t.kind==="video");
  const proofFor=(id:string)=>rankedFor(id).filter(t=>t.kind==="evidence");
  for(const id of pair)put(visual(id)[0]||proofFor(id)[0]||rankedFor(id)[0]);
  for(const id of pair)put(proofFor(id)[0]);
  if(pairConnection?.bridge)put(visual(pairConnection.bridge)[0]||proofFor(pairConnection.bridge)[0]);
  for(let j=0;j<4;j++)for(const id of pair)put(visual(id)[j]);
  for(const id of primaryIds)for(const t of rankedFor(id))put(t);
 }
 const anchorTile=explorationAnchor?projects.flatMap(p=>tilesFor(p,availableImages)).find(t=>t.id===explorationAnchor):undefined;
 const contextualTiles:Tile[]=[];
 if(anchorTile&&!focus&&!pair.length){
  const anchorProject=anchorTile.project;
  const seenContext=new Set<string>();
  const put=(t:Tile|undefined)=>{if(t&&!seenContext.has(t.id)){contextualTiles.push(t);seenContext.add(t.id);}};
  put(anchorTile);
  const own=tilesFor(getProject(anchorProject)!,availableImages);
  const words=(anchorTile.label+" "+(anchorTile.tags||"")+" "+latestIntent).toLowerCase().match(/[a-z]{4,}/g)||[];
  const score=(t:Tile)=>words.reduce((n,w)=>n+Number((t.label+" "+(t.tags||"")+" "+(t.fact?getFact(t.fact)?.text||"":"")).toLowerCase().includes(w)),0);
  const ordered=(id:string)=>tilesFor(getProject(id)!,availableImages).sort((a,b)=>score(b)-score(a));
  const visual=(id:string)=>ordered(id).find(t=>t.kind==="image"||t.kind==="video");
  const evidence=(id:string)=>ordered(id).find(t=>t.kind==="evidence");
  const relatedIds=suggestConcepts([anchorProject]).sort((a,b)=>(Number(a!==insight?.next)-Number(b!==insight?.next))||(Number(trail.includes(a))-Number(trail.includes(b)))).slice(0,2);
  put(own.filter(t=>t.kind==="image"&&t.id!==anchorTile.id).sort((a,b)=>score(b)-score(a))[0]);
  for(const id of relatedIds)put(visual(id)||evidence(id));
  put(evidence(anchorProject));
  for(const id of relatedIds)put(evidence(id));
  for(const t of minimal.filter(t=>t.project===anchorProject||relatedIds.includes(t.project)))put(t);
  for(const t of own)put(t);
 }
 const poolForComposition=pair.length===2?connectedTiles:focus?uniqueFocused:contextualTiles.length?contextualTiles:moreEvidence?expandedTiles:minimal;
 // Avoid filling every cell simply because another fragment exists. Keep deliberate anchors and distinct evidence.
 const concise:Tile[]=[];
 const counts=new Map<string,number>();
 for(const t of poolForComposition){
  if(concise.length>=limit)break;
  const count=counts.get(t.project)||0;
  const isVisual=t.kind==="image"||t.kind==="video";
  const max=focus?limit:profile.style==="cinematic"&&t.project===primaryIds[0]?4:3;
  if(count>=max&&t.id!==selected)continue;
  if(!isVisual&&concise.filter(x=>x.kind==="evidence"||x.kind==="text").length>=2&&t.id!==selected&&!pair.includes(t.project))continue;
  concise.push(t);counts.set(t.project,count+1);
 }
 const all=moreEvidence?poolForComposition.slice(0,24):concise;
 const heroProof=all.find(t=>t.kind==="evidence"&&t.fact===leadFact)?.id||all.find(t=>t.kind==="evidence"&&/^\d/.test(t.label))?.id;
 const candidates=pairCandidates;
 const connection=pairConnection;
 const pairProjects=pair.map(getProject).filter((p):p is Project=>!!p);
 const tile=all.find(t=>t.id===selected)||projects.flatMap(p=>tilesFor(p,availableImages)).find(t=>t.id===selected)||null;
 const project=tile?getProject(tile.project):undefined;
 const sources=project?workLinks(project.id,tile?.fact):[];
 const chosenChapter=project&&narrative?.chapters.find(c=>c.facts.some(id=>getFact(id)?.project===project.id));
 const links=project?suggestConcepts([project.id]).map(id=>{const c=candidatesFor([project.id,id])[0];return c?{id,label:c.label,reason:c.reason}:null;}).filter((r):r is {id:string;label:string;reason:string}=>!!r).sort((a,b)=>Number(trail.includes(a.id))-Number(trail.includes(b.id))).slice(0,3):[];
 
 const nextQuestions=Array.from(new Set([...(project?[]:(narrative?.followups||[]).map(f=>f.question)),...(project?links.map(r=>r.id):suggestConcepts(narrativeIds.slice(0,2))).filter(id=>!trail.includes(id)).map(id=>inquiry[id]).filter(Boolean)])).slice(0,2);
 const selectionProject=project?.id||"";
 const signature=all.map(t=>t.id).join("|");
 useEffect(()=>{if(!canvasNode)return;const update=()=>setFit({width:canvasNode.clientWidth,height:canvasNode.clientHeight});update();const observer=new ResizeObserver(update);observer.observe(canvasNode);return()=>observer.disconnect();},[canvasNode]);
 useEffect(()=>{
   const el=board.current;if(!el||(!panel&&!explorationAnchor&&!pair.length)||!selectionProject||tab!=="selection"||about||dossier){setLines([]);return;}
   const update=()=>{
    const bounds=el.getBoundingClientRect();
    const aTile=all.find(t=>t.id===selected)||all.find(t=>t.project===selectionProject);
    const a=aTile?tileRefs.current[aTile.id]:null;if(!a){setLines([]);return;}
    const ar=a.getBoundingClientRect();
    const targets=pair.length===2?[...pair.filter(id=>id!==selectionProject),...(connection?.bridge?[connection.bridge]:[])]:suggestConcepts([selectionProject]).filter(id=>all.some(t=>t.project===id)).slice(0,2);
    setLines(targets.flatMap(id=>{const t=all.find(t=>t.project===id);const node=t?tileRefs.current[t.id]:null;if(!node)return [];const b=node.getBoundingClientRect();return [{id,x1:ar.left+ar.width/2-bounds.left,y1:ar.top+ar.height/2-bounds.top,x2:b.left+b.width/2-bounds.left,y2:b.top+b.height/2-bounds.top}];}));
   };
   let frame=0;const until=performance.now()+850;const tick=()=>{update();if(performance.now()<until)frame=requestAnimationFrame(tick);};frame=requestAnimationFrame(tick);
   const observer=new ResizeObserver(update);observer.observe(el);return()=>{cancelAnimationFrame(frame);observer.disconnect();};
 },[signature,selected,selectionProject,tab,about,dossier,pair.join(":"),pairKey,zoom,fit.width,fit.height,panel,explorationAnchor]);
 function stopPair(){pairSeq.current++;pairRequest.current?.abort();setPairBusy(false);}
 function clearPair(){stopPair();setPair([]);setPairKey("");setPairSuggestions([]);setCompareMode(false);setPairSource("local");}
 async function connect(a:string,b:string){
   if(a===b||!getProject(a)||!getProject(b))return;
   setExplorationAnchor(null);stopPair();const ticket=pairSeq.current;const controller=new AbortController();pairRequest.current=controller;
   const chosen=[a,b],options=candidatesFor(chosen);setPair(chosen);setPairKey(options[0]?.key||"");setPairSource("local");setPairSuggestions(suggestConcepts(chosen).filter(id=>!chosen.includes(id)).slice(0,2));setCompareMode(false);setFocus(null);setPanel(true);setTab("selection");setAbout(false);setDossier(false);
   setTrail(t=>Array.from(new Set([...t,a,b])).slice(-5));recordDiscovery(a,getProject(a)!.title);recordDiscovery(b,getProject(b)!.title);
   if(!options.length)return;
   setPairBusy(true);const timer=setTimeout(()=>controller.abort(),6500);
   try{const res=await fetch("/portfolio/api/canvas",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({ids:chosen}),signal:controller.signal});if(res.ok){const data=await res.json();if(ticket!==pairSeq.current)return;if(options.some(c=>c.key===data.key)){setPairKey(data.key);setPairSource(data.source==="gemini"?"gemini":"local");if(Array.isArray(data.suggestions))setPairSuggestions(data.suggestions.filter((id:unknown):id is string=>typeof id==="string"&&!!getProject(id)&&!chosen.includes(id)).slice(0,2));}}}catch{}finally{clearTimeout(timer);if(ticket===pairSeq.current)setPairBusy(false);}
 }
 function enterFocus(id:string){setExplorationAnchor(null);clearPair();setFocus(id);setMoreEvidence(false);setZoom(100);setTrail(t=>Array.from(new Set([...t,id])).slice(-5));setTab("selection");setPanel(false);setExpanded(false);}
 function recordDiscovery(project:string,label:string){setDiscoveryEvents(events=>[...events.filter(e=>e.project!==project||e.label!==label),{project,label}].slice(-6));}
 function selectTile(t:Tile,combine=false){recordDiscovery(t.project,t.label);if((compareMode||combine)&&selectionProject&&selectionProject!==t.project){void connect(selectionProject,t.project);return;}if(pair.includes(t.project)){choose(t.id);return;}clearPair();choose(t.id);setTrail(x=>Array.from(new Set([...x,t.project])).slice(-5));}
 function showRelated(id:string){setRevealed(v=>v.includes(id)?v:[...v,id]);}

 function stop(){seq.current++;request.current?.abort();setBusy(false);}
 function reset(){setDiscoveryEvents([]);setDismissedInsight("");setExplorationAnchor(null);setMoreEvidence(false);stop();clearPair();setSaved([]);setFocus(null);setRevealed([]);setTrail([]);setZoom(100);setBrief("");setDraft("");setNarrative(null);setSelected(null);setTab("board");setPanel(false);setExpanded(false);setPrior([]);setAbout(false);setDossier(false);}
 function choose(id:string){setSelected(id);setTab("selection");setPanel(true);setAbout(false);setDossier(false);setExpanded(false);}
 function focusProject(id:string){const p=getProject(id);if(!p)return;const first=tilesFor(p,availableImages)[0];if(!ids.includes(id))showRelated(id);clearPair();choose(first.id);setTrail(t=>Array.from(new Set([...t,id])).slice(-5));}
 function undo(){setDiscoveryEvents([]);setDismissedInsight("");setExplorationAnchor(null);stop();clearPair();setFocus(null);const last=prior[prior.length-1];if(!last)return;setPrior(s=>s.slice(0,-1));setBrief(last.brief);setNarrative(last.narrative);setDraft("");setSelected(null);setTab("board");setPanel(false);}
 async function compose(value:string,refine=false){
  const q=value.trim();if(!q)return;setDiscoveryEvents([]);setDismissedInsight("");setExplorationAnchor(null);setMoreEvidence(false);const context=refine?brief.slice(-6000):"";const combined=context?context+"\nRefinement: "+q:q;stop();clearPair();setFocus(null);setRevealed([]);const ticket=seq.current;const controller=new AbortController();request.current=controller;
  setPrior(h=>[...h,{brief,narrative}]);setBrief(combined.slice(-9000));setDraft("");setNarrative(localNarrative(q,context,trail));setSelected(null);setPanel(false);setTab("board");setBusy(true);setAbout(false);setDossier(false);
  const timeout=setTimeout(()=>controller.abort(),9500);
  try{const r=await fetch("/portfolio/api/narrative",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({query:q,context,visited:trail,selected:tile?.fact||""}),signal:controller.signal});if(r.ok){const data=await r.json();if(ticket!==seq.current)return;if(data.source==="gemini"){const valid=validateNarrative(data,combined);if(valid)setNarrative(valid);}}}catch{}finally{clearTimeout(timeout);if(ticket===seq.current)setBusy(false);}
 }
 function submit(e:FormEvent){e.preventDefault();void compose(draft,!!brief);}
 function toggleSave(id:string){setSaved(s=>s.includes(id)?s.filter(x=>x!==id):[...s,id]);}
 const columns=fit.width<480?2:fit.width<850?3:4;
 const canvasScale=zoom/100;
 const spanFor=(t:Tile,i:number)=>{
  if(columns<=2)return 1;
  const visual=t.kind==="image"||t.kind==="video";
  if(i===0&&visual)return profile.style==="cinematic"&&columns===4&&!panel&&pair.length!==2?3:2;
  if(profile.style==="research"&&!visual&&t.label.length>25)return 2;
  if(profile.style==="workshop"&&visual&&i===3&&columns===4)return 2;
  return moreEvidence&&t.label.length>36?2:1;
 };
 let rows=1,occupied=0;
 all.forEach((t,i)=>{const span=spanFor(t,i);if(occupied+span>columns){rows++;occupied=0;}occupied+=span;});
 const tileHeight=fit.height>100&&zoom===100&&!moreEvidence?Math.max(135,Math.min(profile.style==="cinematic"?360:290,Math.floor((fit.height-24-(rows-1)*16)/rows))):180;
 return <div className={"pe-root "+(brief?"pe-curated pe-"+profile.style+" ":"")+"flex h-[100dvh] min-h-0 flex-col overflow-hidden bg-[#ffffff] text-[#171b16]"} style={{fontFamily:'"Sofia Pro","Avenir Next","Helvetica Neue",Arial,sans-serif'}}>
 <div className="flex min-h-0 flex-1 flex-col">
 <motion.header layout={!reduced} transition={{layout:{type:"spring",stiffness:210,damping:30}}} className={brief?"shrink-0 px-5 pt-4 pb-2 sm:px-8 lg:px-12":"flex flex-1 flex-col items-center justify-center px-6 py-8"}>
  <div className={brief?"flex w-full items-center justify-between gap-3":"w-full max-w-[680px]"}>
   <motion.h1 layout={!reduced} className={brief?"text-[11px] uppercase font-medium tracking-[.19em]":"pe-display text-center text-[clamp(2rem,5.6vw,4.2rem)] font-normal leading-tight tracking-[-.04em]"}>{brief?"Brendan Donnelly / Adaptive portfolio":"Welcome to my portfolio"}<span style={{color:accent}}>.</span></motion.h1>
   {brief&&<div className="flex items-center gap-4">{prior.length>1&&<button onClick={undo} className={soft}>↶ Undo</button>}<button onClick={()=>{setAbout(v=>!v);setPanel(true);setDossier(false);}} className={soft}>About</button><button className={soft} onClick={reset}>Reset</button></div>}
  </div>
  <motion.form layout={!reduced} onSubmit={submit} className={brief?"mt-4 mx-auto w-full max-w-[1450px]":"mt-8 w-full max-w-[590px]"}>
   <label htmlFor="portfolio-intention" className={brief?"sr-only":"mb-2 block text-center text-sm text-[#666d63]"}>What are you looking for?</label>
   <div className={"pe-prompt flex items-center gap-3 "+(busy?"pe-processing":"")}>
    <textarea ref={input} id="portfolio-intention" value={draft} onChange={e=>setDraft(e.target.value)} rows={draft.length>300?3:1} maxLength={9000} placeholder={brief?"Explore further…":"What are you looking for?"} className="pe-prompt-input max-h-[18dvh] min-w-0 flex-1 resize-none bg-transparent leading-relaxed text-[#171b16] outline-none" onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();void compose(draft,!!brief);}}}/>
    <motion.button whileHover={reduced?undefined:{scale:1.035}} whileTap={reduced?undefined:{scale:.92}} type="submit" disabled={!draft.trim()} aria-label="Explore your intention" className="pe-submit flex shrink-0 items-center justify-center rounded-full text-xl text-[#171b16] disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#416000]">→</motion.button>
   </div>
   <p className="mt-2 text-[10px] leading-tight text-[#697064]">Your submitted request may be sent to Gemini. Please omit confidential details.</p>
  </motion.form>
 </motion.header>
 {brief&&<motion.div initial={reduced?false:{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{duration:reduced?0:.35}} className="relative flex min-h-0 flex-1 gap-4 px-5 pb-4 pt-3 sm:px-8 lg:gap-7 lg:px-12">
 <section className="flex min-w-0 flex-1 flex-col overflow-hidden">
  <div className="shrink-0 pb-3 pt-1">
   <div className="flex items-center justify-between gap-3"><motion.p key={pair.length===2?pairKey||pair.join(":"):brief} initial={reduced?false:{opacity:0,y:4}} animate={{opacity:1,y:0}} className="pe-exploration truncate text-[10px] uppercase tracking-[.18em]" title={brief}>{pair.length===2?(connection?.label||"Comparing selected work"):("Exploring: "+brief.split("\nRefinement: ").slice(-1)[0])}</motion.p><AnimatePresence>{(busy||pairBusy)&&<motion.span role="status" initial={reduced?false:{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="pe-live-status shrink-0">{pairBusy?"Connecting evidence":"Curating work"}</motion.span>}</AnimatePresence></div>
   
  </div>
  <AnimatePresence>{insight&&!compareMode&&!pair.length&&!focus&&<motion.div key={insight.id+":"+insight.next} initial={reduced?false:{opacity:0,y:-5}} animate={{opacity:1,y:0}} exit={{opacity:0}} className="pe-discovery"><div className="min-w-0"><p className="pe-discovery-label">A direction emerging</p><p className="pe-discovery-title">{insight.label}</p></div><button className="pe-discovery-action" title={insight.reason} onClick={()=>void connect(insight.anchor,insight.next)}>Explore {getProject(insight.next)?.title} ↗</button><button className={soft+" shrink-0"} aria-label="Dismiss suggested direction" onClick={()=>setDismissedInsight(insight.id+":"+insight.next)}>×</button></motion.div>}</AnimatePresence>
  <div ref={attachCanvas} className="relative min-h-0 flex-1 overflow-auto overscroll-contain rounded-sm" aria-label="Adaptive visual portfolio canvas">
   <motion.div ref={board} layout={!reduced} transition={{layout:{type:"spring",stiffness:210,damping:30}}} className="pe-grid relative mx-auto grid min-h-full content-start items-stretch gap-3 pb-3 pt-1 sm:gap-3.5" style={{gridTemplateColumns:"repeat("+columns+", minmax(0,1fr))",width:canvasScale*100+"%",minWidth:columns*78+"px"}}>
    <svg className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-visible" aria-hidden="true">{lines.map(l=><motion.path key={l.id} d={"M "+l.x1+" "+l.y1+" C "+l.x1+" "+((l.y1+l.y2)/2)+", "+l.x2+" "+((l.y1+l.y2)/2)+", "+l.x2+" "+l.y2} fill="none" stroke="#79a900" strokeWidth="1.2" initial={reduced?false:{pathLength:0,opacity:0}} animate={{pathLength:1,opacity:.48}} transition={{duration:reduced?0:.5}}/>)}</svg>
    <AnimatePresence mode="popLayout" initial={true}>{all.map((t,i)=>{const p=getProject(t.project)!;const active=selected===t.id||pair.includes(t.project);const connected=links.some(r=>r.id===t.project);const featured=spanFor(t,i)>1;const isMedia=t.kind==="image"||t.kind==="video";return <motion.button ref={el=>{tileRefs.current[t.id]=el;}} layout={!reduced} key={t.id} initial={reduced?false:{opacity:0,scale:.97,y:20}} animate={{y:0,opacity:pair.length===2&&!pair.includes(t.project)&&t.project!==connection?.bridge?0.78:1,scale:1}} exit={reduced?{opacity:0}:{opacity:0,scale:.96,y:-8}} whileTap={reduced?undefined:{scale:.985}} transition={{layout:{type:"spring",stiffness:220,damping:29},opacity:{duration:reduced?0:.3,delay:reduced?0:Math.min(i*.065,.32)},y:{duration:reduced?0:.45,delay:reduced?0:Math.min(i*.065,.32)},scale:{duration:reduced?0:.3}}} onClick={e=>selectTile(t,e.shiftKey)} onDoubleClick={()=>enterFocus(t.project)} aria-label={p.title+": "+t.label} aria-pressed={active} className={"pe-tile "+(i===0?"pe-lead ":"")+(t.id===explorationAnchor?"pe-anchor ":"")+"group relative min-w-0 text-left outline-none focus-visible:ring-2 focus-visible:ring-[#416000] "+(active?"pe-active ":"")+(t.id===heroProof?"pe-hero-proof ":"")+(isMedia?"pe-media":"")} style={{gridColumn:featured?"span 2":"span 1"}}><div className={"relative rounded-md "+(isMedia?"overflow-hidden bg-[#f2f4ef]":"")} style={{minHeight:tileHeight,height:isMedia?tileHeight:"100%"}}><TileContent key={t.id} tile={t} p={p}/>{isMedia&&!reduced&&<motion.span aria-hidden="true" className="pe-image-reveal" initial={profile.style==="pixel"?{scaleY:1}:{scaleX:1}} animate={profile.style==="pixel"?{scaleY:0}:{scaleX:0}} transition={{duration:profile.style==="pixel"?.24:.65,delay:Math.min(i*.065,.32),ease:profile.style==="pixel"?"linear":[.22,1,.36,1]}}/>}{connected&&!active&&tab==="selection"&&pair.length!==2&&<span className="absolute right-2 top-2 rounded-full bg-[#ffffff]/90 px-1.5 text-[11px] text-[#79a900]" aria-label="Connected project">✦</span>}{pair.includes(t.project)&&<span className="absolute left-1.5 top-1.5 rounded-full bg-[#416000] px-2 py-1 text-[9px] text-white">{pair.indexOf(t.project)+1}</span>}{(t.video||t.watch?.includes("youtube.com"))&&<span className="absolute inset-0 flex items-center justify-center text-2xl text-white">▶</span>}{isMedia&&<span className="absolute bottom-0 left-0 right-0 bg-[#171b16]/60 px-3 py-2 text-[10px] text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">{p.title} · {t.label}</span>}</div></motion.button>;})}</AnimatePresence>
   </motion.div>

  </div>
  <div className="flex shrink-0 items-center justify-between gap-2 px-2 pb-2 text-xs text-[#666d63]">{compareMode?<span className="text-[#416000]">Select a second project to connect it. <button onClick={()=>{setCompareMode(false);setExplorationAnchor(null);}} className={soft}>Cancel</button></span>:pair.length===2?<span className="text-[#416000]">Exploring a connection. <button onClick={()=>{clearPair();setTab("board");}} className={soft}>Clear</button></span>:focus?<span>Focused on {getProject(focus)?.title}. <button onClick={()=>{setFocus(null);setMoreEvidence(false);}} className={soft}>Show wider work</button></span>:<span/>}{trail.length>0&&<button onClick={()=>{setPanel(true);setDossier(true);setAbout(false);}} className={soft}>Exploration trail · {trail.length}</button>}</div>
  <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[#e1e6dc] pt-2 text-[10px] text-[#666d63]"><button onClick={()=>setMoreEvidence(v=>!v)} className={soft}>{moreEvidence?"Less on canvas":"More evidence"} {moreEvidence?"−":"+"}</button><button className={soft} onClick={()=>{setDossier(v=>!v);setPanel(true);setAbout(false);}}>Dossier · {saved.length}</button><button className={soft} onClick={()=>setPanel(v=>!v)}>{panel?"Hide":"Show"} intelligence</button><div className="flex items-center gap-2"><button aria-label="Zoom out" onClick={()=>setZoom(v=>Math.max(70,v-10))} className={soft}>−</button><span>{zoom}%</span><button aria-label="Zoom in" onClick={()=>setZoom(v=>Math.min(160,v+10))} className={soft}>+</button></div></div>
 </section>
 <AnimatePresence>{panel&&<motion.aside initial={reduced?false:{opacity:0,x:28}} animate={{opacity:1,x:0}} exit={reduced?{opacity:0}:{opacity:0,x:20}} transition={reduced?{duration:0}:{type:"spring",stiffness:240,damping:30}} className="pe-intelligence absolute inset-y-2 right-2 z-20 flex w-[min(90vw,340px)] flex-col overflow-hidden border-l border-[#dfe5da] bg-[#ffffff] sm:static sm:z-auto sm:w-[300px] sm:shrink-0 lg:w-[clamp(335px,29vw,480px)]">
  <div className="flex shrink-0 items-center gap-3 border-b border-[#e1e6dc] px-4 pt-0"><button onClick={()=>{setTab("selection");setAbout(false);setDossier(false);}} className={"pe-tab flex-1 px-2 py-3 "+(tab==="selection"&&!about&&!dossier?"pe-tab-active":"")}>Selected work</button><button onClick={()=>{clearPair();setTab("board");setSelected(null);setAbout(false);setDossier(false);}} className={"pe-tab flex-1 px-2 py-3 "+(tab==="board"&&!about&&!dossier?"pe-tab-active":"")}>Whole board ✦</button><button onClick={()=>setPanel(false)} aria-label="Close intelligence panel" className={soft+" px-1"}>×</button></div>
  <motion.div key={about?"about":dossier?"dossier":pair.length===2?pair.join(":"):tab==="selection"?selected||"selection":"board"} initial={reduced?false:{opacity:0,y:9}} animate={{opacity:1,y:0}} transition={{duration:reduced?0:.3}} className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 lg:p-7" tabIndex={0} aria-label="Portfolio intelligence">
   {about?<><h2 className="text-2xl tracking-tight">Brendan Donnelly.</h2><p className="mt-4 text-sm leading-relaxed">Creative practitioner and founder with international experience across brand innovation, film, interactive design and emerging technology.</p><p className="mt-3 text-sm leading-relaxed text-[#666d63]">MSc, University of Oxford · MA, Graphic Design · BA, Fine Art. Published in MIT Press’s Design Issues; expert commentary in WIRED.</p><a href="mailto:brendan@designxdm.com" className={action+" mt-5 inline-block"}>Contact ↗</a></>:
   dossier?<><h2 className="text-xl tracking-tight">Your dossier.</h2><p className="mt-2 text-xs text-[#666d63]">Saved projects stay on your board.</p><div className="mt-4 space-y-3">{saved.length?saved.map(id=><div key={id} className="flex items-center justify-between border-b border-[#e1e6dc] pb-2"><button className={action} onClick={()=>focusProject(id)}>{getProject(id)?.title}</button><button onClick={()=>toggleSave(id)} className={soft}>Remove</button></div>):<p className="text-sm text-[#666d63]">Select a fragment and save the project to collect your own exhibition.</p>}</div>{trail.length>0&&<div className="mt-6 border-t border-[#e1e6dc] pt-4"><h3 className="text-xs font-medium">Your exploration trail</h3>{trail.map(id=><button key={id} onClick={()=>focusProject(id)} className={action+" mt-3 block"}>{getProject(id)?.title} ↗</button>)}</div>}</>:
   pair.length===2&&pairProjects.length===2?<><p className="text-[10px] uppercase tracking-[.12em] text-[#416000]">Connection intelligence</p><div className="mt-3 flex items-center justify-between gap-2">{pairProjects.map((p,i)=><div key={p.id} className="flex-1 text-sm font-medium">{i+1}. {p.title}</div>)}</div>
    <motion.div initial={reduced?false:{opacity:0,y:5}} animate={{opacity:1,y:0}} key={connection?.key||pair.join(":")} className="mt-5 border-l-2 border-[#94c923] pl-3"><h2 className="text-xl leading-tight tracking-tight">{connection?.label||"Two distinct creative directions"}.</h2><p className="mt-3 text-sm leading-relaxed text-[#30372d]">{connection?.reason||"No documented link is currently available for these two projects. Explore their individual evidence instead."}</p></motion.div>
    {connection?.bridge&&<button onClick={()=>focusProject(connection.bridge)} className={action+" mt-3"}>Connecting project: {getProject(connection.bridge)?.title} ↗</button>}
    {pairProjects.map(p=><div key={p.id} className="mt-4 border-t border-[#e1e6dc] pt-3"><h3 className="text-xs font-medium">{p.title} · Evidence</h3><p className="mt-2 text-sm leading-relaxed text-[#416000]">{p.evidence}</p></div>)}
    {pairSuggestions.length>0&&<div className="mt-4 border-t border-[#e1e6dc] pt-3"><h3 className="text-xs font-medium">Follow a related connection</h3><div className="mt-2 flex flex-wrap gap-2">{pairSuggestions.map(id=><button key={id} onClick={()=>void connect(pair[0],id)} className={action+" border border-[#dce1d8] px-2 py-1"}>{getProject(id)?.title} ↗</button>)}</div></div>}<button onClick={()=>void compose("Explore the connection between "+pairProjects.map(p=>p.title).join(" and ")+" in the context of creative practice",true)} className="mt-5 w-full bg-[#e9ffbd] px-3 py-2 text-left text-xs font-medium text-[#416000]">✦ Compose a narrative from this connection</button><p className="mt-3 text-[10px] text-[#666d63]">{pairBusy?"Interpreting documented relationships…":pairSource==="gemini"?"Gemini selected this documented connection.":"Connection from the portfolio knowledge model."}</p><button onClick={()=>clearPair()} className={soft+" mt-4"}>Clear connection ×</button></>:
   tab==="selection"&&project&&tile?<><div className="flex items-start justify-between gap-3"><div><p className="pe-kicker">{project.title}</p><h2 className="pe-display mt-3 text-[clamp(1.9rem,3.1vw,3.2rem)] font-normal leading-[1.07] tracking-tight">{tile.fact?tile.label:project.title}<span style={{color:accent}}>.</span></h2><p className="mt-2 text-xs text-[#666d63]">{project.kind}</p></div><button className={soft} onClick={()=>toggleSave(project.id)}>{saved.includes(project.id)?"Saved ✓":"+ Save"}</button></div>
    {sources.length>0&&<div className="mt-3 flex flex-wrap gap-x-4 gap-y-2" aria-label="Relevant websites and publications">{sources.map(l=><a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="text-sm font-medium underline decoration-[#a4cf51] underline-offset-4 hover:text-[#416000]" title={l.kind==="context"?"Organisation or programme context": "Original work or publication"}>{l.label} ↗</a>)}</div>}
    {(tile.src||tile.video)&&<div className="relative mt-5 aspect-video overflow-hidden rounded-md bg-[#f2f4ef]"><TileContent key={"detail"+tile.id} tile={tile} p={project}/><a href={tile.watch||tile.src||tile.video} target="_blank" rel="noopener noreferrer" aria-label={tile.video||tile.watch?"Open source in new tab":"Open original image in new tab"} className="absolute inset-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#79a900]"><span className="absolute right-2 bottom-2 bg-white px-2 py-1 text-xs text-[#171b16]">↗</span></a></div>}<p className="pe-description mt-4">{tile.fact?getFact(tile.fact)?.text||tile.label:tile.label}</p>
    <button onClick={()=>{setFocus(null);setMoreEvidence(false);setExplorationAnchor(tile.id);setCompareMode(v=>!v);}} aria-pressed={compareMode} className="pe-primary mt-5 w-full px-4 py-3 text-left text-sm">{compareMode?"✦ Choose a related fragment":"✦ Discover connections ↔"}</button>{links.length>0&&<div className="mt-3 flex flex-wrap gap-2" aria-label="Suggested concept connections">{links.map(r=><button key={r.id} onClick={()=>void connect(project.id,r.id)} title={r.reason} className="border border-[#dce1d8] px-3 py-2 text-xs text-[#416000] hover:border-[#94c923] hover:bg-[#f2ffd7]">{r.label} ↗</button>)}</div>}<div className="mt-3 flex flex-wrap gap-3"><button onClick={()=>{setFocus(null);setExplorationAnchor(tile.id);setMoreEvidence(false);setPanel(false);}} className={action}>Explore its wider context</button><button onClick={()=>setExpanded(v=>!v)} aria-expanded={expanded} className={soft}>{expanded?"Less detail −":"More detail +"}</button></div>
    {expanded&&<div className="mt-4 border-t border-[#e1e6dc] pt-3">{hasVisual(project,availableImages)&&<ProjectMedia project={project} available={availableImages} detail="overview" onExplore={()=>{}}/>}<h3 className="mt-3 text-xs font-medium">Technology and approach</h3><p className="mt-2 text-sm leading-relaxed text-[#30372d]">{project.tech}</p></div>}
    <div className="mt-4 border-t border-[#e1e6dc] pt-3"><h3 className="text-xs font-medium">Meaning</h3><p className="mt-2 text-sm leading-relaxed text-[#30372d]">{chosenChapter?.connection||project.overview}</p></div>
    <div className="mt-4 border-t border-[#e1e6dc] pt-3"><h3 className="text-xs font-medium">My role</h3><p className="mt-2 text-sm leading-relaxed text-[#30372d]">{project.process}</p></div>
    <div className="mt-4 border-t border-[#e1e6dc] pt-3"><h3 className="text-xs font-medium">Evidence</h3><p className="mt-2 text-sm leading-relaxed text-[#416000]">{project.evidence}</p><div className="mt-3 space-y-3">{projectFacts(project.id).filter(f=>f.label&&f.id!==tile.fact).map(f=><div key={f.id}><p className="text-xs font-medium text-[#416000]">{f.label}</p><p className="mt-1 text-xs leading-relaxed text-[#30372d]">{f.text}</p>{workLinks(project.id,f.id).filter(l=>["research.publication","research.commentary","field.release"].includes(f.id)).map(l=><a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className={soft+" mt-1 block"}>{l.label} ↗</a>)}</div>)}</div></div>
    <div className="mt-4 border-t border-[#e1e6dc] pt-3"><h3 className="text-xs font-medium">Connections</h3><div className="mt-2 space-y-3">{links.map(r=><div key={r.id}><button onClick={()=>void connect(project.id,r.id)} className={action}>{getProject(r.id)?.title} ↗</button><p className="mt-1 text-xs leading-relaxed text-[#666d63]">{r.reason}</p>{!ids.includes(r.id)&&<button className={soft+" mt-1"} onClick={()=>showRelated(r.id)}>Reveal on canvas +</button>}</div>)}</div></div>
    {nextQuestions.length>0&&<div className="mt-4 border-t border-[#e1e6dc] pt-3"><p className="text-[10px] uppercase tracking-wider text-[#416000]">Explore a little further</p>{nextQuestions.map(q=><button key={q} onClick={()=>void compose(q,true)} className={action+" mt-2 block text-left leading-relaxed"}>{q} ↗</button>)}</div>}
    <div className="mt-5 border-t border-[#e1e6dc] pt-4"><h3 className="text-xs font-medium">Original work & sources</h3>{(tile.src||tile.video)&&<a href={tile.watch||tile.src||tile.video} target="_blank" rel="noopener noreferrer" className={action+" mt-3 block"}>{tile.video||tile.watch?.includes("youtube.com")?"Watch original video":tile.watch?"Open original source":"Open full-size image"} ↗</a>}{sources.map(l=><a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className={action+" mt-3 block"}>{l.label} ↗{l.kind==="context"&&<span className="ml-1 text-[10px] font-normal text-[#666d63]">Project context</span>}</a>)}{!sources.length&&!(tile.src||tile.video)&&<p className="mt-2 text-xs text-[#666d63]">Original public source not yet available.</p>}{tile.fact&&<p className="mt-3 text-[10px] leading-relaxed text-[#666d63]">Portfolio claims are based on supplied career records; project links do not necessarily independently verify every metric or responsibility.</p>}</div>
   </>:<><p className="text-[10px] uppercase tracking-[.12em] text-[#416000]">Whole board intelligence</p><h2 className="pe-display mt-3 text-[clamp(1.8rem,3vw,2.8rem)] leading-tight tracking-tight">{(narrative?.title||"A connected creative practice").replace(/[.!?]$/,"")}.</h2><p className="mt-3 text-sm leading-relaxed text-[#30372d]">{narrative?.intro||"Explore the visual fragments. Select any image or achievement to discover its meaning, creative process and connections to the rest of my work."}</p>{narrative?.match==="unclear"&&<p className="mt-3 border-l-2 border-[#94c923] pl-3 text-xs leading-relaxed text-[#666d63]">The available portfolio does not establish a direct match. The work shown is illustrative, not proof of the requested qualification.</p>}
    {nextQuestions.length>0&&<div className="mt-4 border-t border-[#e1e6dc] pt-3"><p className="text-[10px] uppercase tracking-wider text-[#416000]">A possible next direction</p>{nextQuestions.map(q=><button key={q} onClick={()=>void compose(q,true)} className={action+" mt-2 block text-left leading-relaxed"}>{q} ↗</button>)}</div>}
    {brief&&<div className="mt-4 rounded-sm border border-[#dce8cd] bg-[#f4f8ed] p-3"><p className="text-[9px] uppercase tracking-widest text-[#416000]">Exploring this intention</p><p className="mt-1 line-clamp-5 text-xs leading-relaxed">{brief}</p></div>}
    {narrative?.chapters.map((c,i)=><div key={i} className="mt-4 border-t border-[#e1e6dc] pt-3"><h3 className="text-sm font-medium">{c.heading}</h3>{c.connection&&<p className="mt-2 text-xs leading-relaxed text-[#666d63]">{c.connection}</p>}{c.facts.map(id=>{const f=getFact(id);return f?<button key={id} onClick={()=>focusProject(f.project)} className="mt-2 block text-left text-xs leading-relaxed text-[#30372d] hover:text-[#416000]">{f.text} <span style={{color:accent}}>↗</span></button>:null;})}</div>)}
    {!narrative&&<div className="mt-4 border-t border-[#e1e6dc] pt-3"><h3 className="text-xs font-medium">Explore themes</h3><div className="mt-2 flex flex-wrap gap-2">{["Creative AI","Brand and innovation","Education","Experimental interfaces","Cultural storytelling"].map(t=><button key={t} onClick={()=>void compose(t)} className="rounded-full border border-[#d4e5b8] px-2 py-1 text-xs text-[#416000]">{t}</button>)}</div></div>}
    {narrative?.gaps.length? <div className="mt-4 border-t border-[#e1e6dc] pt-3"><h3 className="text-xs font-medium">Further evidence needed</h3>{narrative.gaps.map(g=><p key={g} className="mt-2 text-xs leading-relaxed text-[#666d63]">{g}</p>)}</div>:null}
    <p className="mt-5 text-[10px] leading-relaxed text-[#697064]">{busy?"Curating…":narrative?.source==="gemini"?"Gemini-curated, using existing portfolio evidence.":narrative?"Local selection; live curation unavailable.":"Enter an intention to personalise the board."} Requests are sent to Gemini; omit confidential details.</p>
   </>}
  </motion.div>
 </motion.aside>}</AnimatePresence>
 </motion.div>}
 </div>
 </div>;
}
