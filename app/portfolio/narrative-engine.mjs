import {projects,planIntent,getProject} from "./intent-engine.mjs";
export const fields=["overview","process","evidence","tech"];
export const formats=["editorial","visual","evidence"];
const additional=[
["designxdm","gpt","100,000+ GPT conversations","Developed a visual ideation GPT that reached more than 100,000 conversations and was recognised as GPT of the Week twice, according to the portfolio owner’s reported metrics."],
["designxdm","football","Football Shirt Designer · Adobe Express","Designed and developed an Adobe Express add-on for exploring football-shirt concepts, customising patterns and creating mock-ups."],
["designxdm","aura","Aura Labs · Adobe Express","Designed and developed an Adobe Express add-on for AI-assisted social graphics, visual styles and formats across social platforms."],
["designxdm","workflow","Thinking before the making","DesignXDM positions AI as a visual ideation partner between the prompt and final output, drawing together human-created references, trusted archives, institutions and generative models. The product supports rather than replaces human creative decision-making."],
["designxdm","integrations","Two Adobe Express add-ons · One ChatGPT plugin","Designed, developed and published two Adobe Express add-ons and a ChatGPT plugin."],
["lynk","brandidentity","Visual identity · Fitch collaboration","Worked with Fitch on the Lynk & Co visual identity, responsible for creative direction, localisation and implementation in China. March 2017 Quickstart Guidelines document the logotype, colour, typography, framing system and art direction."],
["lynk","agencyworkflow","Creative suppliers · Fitch & Dentsu","Collaborated with Fitch, Dentsu, designers and production suppliers on developing brand materials and translating brand standards into creative deliverables."],
["lynk","voice","Voice and tone guidelines","Worked with Fitch on the Lynk & Co voice and tone guidelines, responsible for localisation and implementation in China in collaboration with the PR team. The guidelines define a consistent brand voice, context-sensitive tone, writing principles and UK/US English usage."],
["lynk","artdirection","Art direction · 24-hour city","Original brand guideline working materials developed in collaboration with agency Fitch. Responsible for creative direction, localisation and implementation in China. The art-direction guidelines explore urban narratives, human perspectives, authentic moments and changing light, colour and energy throughout the day."],
["lynk","shootguides","Vehicle shooting guidelines · MFX","Worked with designers on preferred shooting angles and camera/lens guidance. The CX11 February 2017 MFX document includes Geely Design feedback on framing and vehicle form."],
["lynk","studio","Studio photography principles","July 2017 studio photography guidance uses lighting, set design, human perspective and product details to support the brand's visual language. Reference imagery is illustrative, not a claim of authorship."],
["lynk","packaging","Packaging · bilingual brand materials","October 2017 packaging guidelines define restrained visual design, typography, accent colours and bilingual labelling."],
["lynk","shop","Online shop · product photography","Working product photography selection deck for the online shop documents lifestyle imagery and shot selection."],
["lynk","ams","Amsterdam store · experiential brand materials","Amsterdam store deck documents day and event layouts and store imagery; presented as collaborative brand-development material, not individual architectural authorship."],
["lynk","autoshow","Shanghai Auto Show · Uniplan","2017 Shanghai Auto Show screen pixel map documents technical screen formats and content-production requirements, illustrating coordination between creative and exhibition suppliers."],
["lynk","webconcept","Early digital brand exploration","CX11 website reference deck includes early INTER / Geely Design web concepts. Presented as exploratory material, not a claim that the concepts were launched."],
["lynk","photography","01 · 02 · 03 — production photography","Led the photography programme for Lynk & Co models 01, 02 and 03, including the first production photoshoot of the actual car in Shanghai. The resulting imagery was used across automotive exhibitions, catalogues, websites and other brand communications."],
["geely","brandfilm","Geely brand video — Creative Director","Served as Creative Director for the Geely brand video, according to the portfolio owner's supplied project credit."],
["lynk","supplierfilms","Shanghai launch films · Green Tea Visions","Green Tea Visions worked on behalf of Fitch London on two of four brand films for the 2017 Shanghai Auto Show China launch, producing widescreen adaptations, translated on-screen content and display animation. Supplier credits belong to the production team."],
["lynk","suppliermerch","Shanghai launch · Whattodo × Fitch","Whattodo and Fitch developed launch merchandise, including individually decorated scale cars, uniforms and branded show materials. This is supplier case-study evidence, not a claim of personal authorship."],
["lynk","dezeen","Dezeen · brand context","Supplied reference to a Dezeen interview about Lynk & Co's subscription service and Alain Visser; article contents not independently verified."],
["bloodhound","partnership","Geely × Bloodhound SSC","Top Gear reported on 26 September 2016 that Geely became lead sponsor of the British land-speed-record project. The portfolio owner's role in brand storytelling is based on supplied career records, not the press article."],
["lynk","sportcollab","Sports brand collaboration","Lynk & Co brand collaboration in speed skating, illustrated by original sports-event imagery."],
["micro04","collaboration","04 Micro Mobility","An innovative sustainable mobility brand collaboration featuring branded bicycles and an electric scooter."],
["colab","codingrobotics","Coding and robotics for children","As part of Co:lab at Lynk & Co, we developed an educational project introducing children to coding and robotics through hands-on learning. Children explored programming concepts and practical robotics activities, connecting technology, creativity and problem-solving."],
["flightfee","press","Featured on Popbitch","The creator reports that Flight Fee Dodger was featured on Popbitch. The original feature link has not yet been verified."],
["designxdm","oui","Oxford University Innovation","DesignXDM is supported by Oxford University Innovation through its incubator programme, supporting the development of a creative technology venture."],
["designxdm","nvidia","NVIDIA Inception","DesignXDM received NVIDIA Inception programme support for its creative AI venture."],
["designxdm","google","Google for Startups","DesignXDM received Google for Startups programme support for its creative technology development."],
 [
  "designxdm",
  "adoption",
  "200 MVP users",
  "The DesignXDM MVP grew to 200 users."
 ],
 [
  "designxdm",
  "research",
  "100+ interviews",
  "Translated more than 100 interviews with visual artists and professionals from Spotify, Adobe, IBM, MIT MAD and Oxford into product features."
 ],
 [
  "designxdm",
  "support",
  "Google for Startups · NVIDIA Inception",
  "Secured programme support from Google for Startups and NVIDIA Inception."
 ],
 [
  "designxdm",
  "governance",
  "Responsible AI",
  "Built review workflows for copyright, attribution and provenance, with human review of flagged issues."
 ],
 [
  "designxdm",
  "curator",
  "Agentic reference curator",
  "Developed an agentic curator for scientific and cultural references."
 ],
 [
  "unblank",
  "workshops",
  "1,000+ workshop participants",
  "Designed and delivered ten AI workshops with Oxford EnSpire and Oxford Edge, reaching more than 1,000 participants."
 ],
 [
  "unblank",
  "hackathons",
  "Three school hackathons",
  "Designed and delivered three school hackathons."
 ],
 [
  "unblank",
  "addon",
  "Adobe Express add-on",
  "Developed Football Shirt Designer for Adobe Express."
 ],
 [
  "lynk",
  "team",
  "Founding brand team",
  "Helped establish the global visual identity and launch campaigns for the Lynk & Co 01 and 02."
 ],
 [
  "lynk",
  "production",
  "International campaigns",
  "Directed and commissioned photography, product films, brand video, digital and social content and launch materials."
 ],
 [
  "lynk",
  "agency",
  "WPP · Dentsu · Serviceplan",
  "Collaborated with international creative partners including WPP, Dentsu and Serviceplan."
 ],
 [
  "lynk",
  "localisation",
  "Global to local",
  "Adapted global branding, advertising copy and visual content for Chinese audiences while maintaining brand consistency."
 ],
 [
  "colab",
  "universities",
  "20 universities",
  "Led three global innovation programmes with 20 universities."
 ],
 [
  "colab",
  "entries",
  "1,000+ entries · 100+ teams",
  "The global innovation programmes attracted more than 1,000 entries and 100 teams."
 ],
 [
  "colab",
  "adoption",
  "10 concepts · 3 adopted",
  "Ten concepts advanced to development and three were adopted in company products."
 ],
 [
  "colab",
  "partners",
  "HARMAN · Ninebot",
  "Founded Co:lab, connecting designers, engineers, users and technology partners including HARMAN and Ninebot."
 ],
 [
  "colab",
  "delivery",
  "From brief to product",
  "Coordinated student briefs, submission deadlines, participant rights, judging and development of selected ideas."
 ],
 [
  "geely",
  "stories",
  "Three markets, human stories",
  "The anniversary films included a British car designer in Shanghai, a London taxi driver and an engineer in Chengdu."
 ],
 [
  "geely",
  "identity",
  "Film · Digital · Television · Print",
  "Coordinated teams and creative suppliers on global visual identity, logo use and multi-channel creative assets."
 ],
 [
  "reports",
  "brands",
  "Volvo · Polestar · Lotus",
  "Coordinated the first two global sustainability reports across Volvo, Polestar and Lotus."
 ],
 [
  "reports",
  "data",
  "Technical evidence into narratives",
  "Balanced data quality and brand consistency across emissions, waste, battery and supply-chain content."
 ],
 [
  "reports",
  "engagement",
  "UN Global Compact",
  "Supported UN Global Compact engagement and employee learning."
 ],
 [
  "field",
  "recordings",
  "Hundreds of traditional songs",
  "Led collaborative fieldwork across China, recording hundreds of traditional songs with local musicians."
 ],
 [
  "field",
  "release",
  "Te-Uhinak",
  "Co-created Te-Uhinak with Beñat Fuentes, released by Gaztelupeko Hotsak records."
 ],
 [
  "field",
  "coverage",
  "BBC · EITB",
  "Received BBC and EITB coverage and partnered with More Hangzhou on a magazine cover and music sampler."
 ],
 [
  "field",
  "credits",
  "Documentary recording credits",
  "Recording credits on award-winning documentaries The Kunqu Singer and The Fisherman’s Song."
 ],
 [
  "research",
  "publication",
  "MIT Press · Design Issues",
  "Authored The Emergence of Chinese-Influenced Design as an International Automotive Design Language, published in Design Issues in 2020."
 ],
 [
  "research",
  "commentary",
  "WIRED · December 2024",
  "Quoted as an expert in WIRED on Audi’s rebrand in China and changes in the auto industry."
 ]
];
export const facts=[...projects.flatMap(p=>fields.map(field=>({id:p.id+"."+field,project:p.id,title:p.title,field,text:p[field]}))),...additional.map(([project,key,label,text])=>({id:project+"."+key,project,title:getProject(project).title,field:"evidence",label,text,source:"Portfolio CV"}))];
export function projectFacts(id){return facts.filter(f=>f.project===id);}
export const getFact=id=>facts.find(f=>f.id===id);
const clean=(v,max)=>typeof v==="string"?v.replace(/[\u0000-\u001f\u007f]/g," ").trim().slice(0,max):"";
const terms=[
 {test:/\b(brand|leadership|creative director|campaign|commercial|agency|agencies|marketing)\b/i,title:"From global brands to creative innovation",ids:["lynk","colab","geely"],heading:"Creative leadership at scale"},
 {test:/\b(ai|gemini|generative|agentic|machine learning|artificial intelligence|creative technology)\b/i,title:"Creativity through intelligent tools",ids:["designxdm","showreel","research"],heading:"Building with emerging technology"},
 {test:/\b(education|students?|learning|school|universit(?:y|ies)|teaching|workshops?)\b/i,title:"Learning through creative practice",ids:["unblank","colab","designxdm"],heading:"Turning ideas into learning experiences"},
 {test:/\b(culture|heritage|cultural|music|sound|documentar(?:y|ies)|film|storytelling)\b/i,title:"Stories, culture and creative practice",ids:["field","geely","showreel"],heading:"Finding meaning through storytelling"},
 {test:/\b(b2b|enterprise|cloud|technical|business|sustainability)\b/i,title:"Making complex ideas meaningful",ids:["reports","showreel","colab"],heading:"Communicating complex subjects"},
 {test:/\b(games?|gaming|experimental|interactive|interfaces?|ux|ui|prototype|pixel)\b/i,title:"Exploring what comes next",ids:["eldernight","flightfee","research","designxdm"],heading:"Experimentation as a creative method"}
];
// Interpret the latest instruction first. Earlier requests are context, not permanent filters.
const stopwords=new Set("a an the and or of to in for with on at by from is are be as it its this that i me my your you how what show tell about some more less only please want looking need someone experience work project projects portfolio further can could would have has".split(" "));
const tokenise=s=>Array.from(new Set((String(s).toLowerCase().match(/[a-z0-9]+/g)||[]).filter(w=>w.length>2&&!stopwords.has(w)).map(w=>w.replace(/(?:ing|ed|s)$/,""))));
const aliases=[
 [/\b(impact|results?|outcomes?|metrics?|traction|success|adoption|evidence|achievements?)\b/i,"outcomes measurable adoption participants entries uses launched development"],
 [/\b(leadership|management|manage|agency|agencies|commercial|brand)\b/i,"led directed commissioned international campaign creative partners brand"],
 [/\b(innovation|innovative|co.creation|product development)\b/i,"innovation concept product development prototype adoption research"],
 [/\b(education|teaching|learning|school|students?|universit(?:y|ies))\b/i,"students workshops universities teaching school learning"],
 [/\b(ai|artificial intelligence|generative|agentic|gemini)\b/i,"ai generative agentic multimodal responsible provenance"],
 [/\b(research|academic|publication|scholarship)\b/i,"research interviews publication Oxford MIT Press evidence"],
 [/\b(film|documentary|video|storytelling|production)\b/i,"film documentary video production photography narrative"],
 [/\b(international|global|cross.cultural|china)\b/i,"global international China localisation cultural"],
 [/\b(technical|engineering|technology|cloud|b2b|enterprise)\b/i,"technical technology workflow engineering corporate data"]
];
function scoreFact(f,query){
 const expanded=query+" "+aliases.filter(a=>a[0].test(query)).map(a=>a[1]).join(" ");
 const words=tokenise(expanded),original=tokenise(query);
 const hay=tokenise(f.title+" "+(f.label||"")+" "+f.text);
 const direct=original.reduce((n,w)=>n+(hay.includes(w)?3:0),0);
 const semantic=words.reduce((n,w)=>n+(hay.includes(w)?1:0),0);
 return direct+semantic+(direct+semantic>0&&f.label?1.3:0);
}
function recent(query){return clean(String(query).split(/\nRefinement: /).slice(-1)[0],9000);}
// Explicit editorial preference for broad professional design requests; more specific intent wins.
function professionalDesign(q){return /\b(design|creative direction|art direction|visual identity|branding|automotive)\b/i.test(q)&&! /\b(school|education|student|workshop|hackathon|game|gaming|ai|agentic|ux|ui|interface|research|sustainab|innovation|co:lab|designxdm|eldernight|flight fee)\b/i.test(q);}
export function rankEvidence(query,context="",visited=[]){
 const q=recent(query),prior=clean(context,9000);
 const direct=projects.filter(p=>q.toLowerCase().includes(p.title.toLowerCase())).map(p=>p.id);
 const matched=terms.filter(t=>t.test.test(q));
 const innovation=/\b(innovation|innovative|co-creation|product development)\b/i.test(q)?["colab","designxdm","lynk","unblank"]:[];
 const focusWords=tokenise(q);
 const narrow=/\b(only|just|specifically|focus on|exclude|without)\b/i.test(q);
 const explicit=/\b(?:not|exclude|without|less)\s+(?:the\s+)?([a-z][a-z &-]{1,35})/i.exec(q);
 const excluded=explicit?projects.filter(p=>explicit[1].toLowerCase().includes(p.title.toLowerCase())||explicit[1].toLowerCase().trim()===p.id).map(p=>p.id):[];
 const records=facts.filter(f=>!excluded.includes(f.project)).map(f=>({id:f.id,project:f.project,score:scoreFact(f,q)+Math.min(3,scoreFact(f,prior)*.12)+(direct.includes(f.project)?16:0)+(innovation.includes(f.project)?2:0)+(matched.some(t=>t.ids.includes(f.project))?1:0)})).sort((a,b)=>b.score-a.score);
 const byProject=projects.filter(p=>!excluded.includes(p.id)).map(p=>({id:p.id,score:records.filter(r=>r.project===p.id).slice(0,3).reduce((sum,r)=>sum+r.score,0)+(direct.includes(p.id)?60:0)+(innovation.includes(p.id)?5:0)})).sort((a,b)=>b.score-a.score);
 const relevant=byProject.filter(p=>p.score>=3);
 const ids=narrow&&direct.length?direct.filter(id=>!excluded.includes(id)):professionalDesign(q)?["lynk","micro04","colab","designxdm","research"].filter(id=>!excluded.includes(id)):relevant.slice(0,narrow?3:5).map(p=>p.id);
 return {ids,records,excluded,relevant:ids.length>0,narrow,focusWords};
}
export function localNarrative(query,context="",visited=[]){
 const q=recent(query),prior=context||String(query).split(/\nRefinement: /).slice(0,-1).join("\n");
 const rank=rankEvidence(q,prior,visited),matched=terms.filter(t=>t.test.test(q));
 const ids=rank.ids.length?rank.ids:planIntent("all",q).ranked.map(d=>d.id).filter(id=>!rank.excluded.includes(id)).slice(0,3);
 const chapters=ids.map(id=>{
  const p=getProject(id);
  const relevant=rank.records.filter(r=>r.project===id&&r.score>0).map(r=>r.id);
  const explicit=projectFacts(id).filter(f=>f.label).map(f=>f.id);
  const ecosystem=/\b(innovation|innovative|startup|entrepreneurship|incubator|venture|support)\b/i.test(q)&&id==="designxdm"?["designxdm.oui","designxdm.support"]:[];
  const refs=Array.from(new Set([...ecosystem,...relevant,...explicit,id+".evidence",id+".overview",id+".process"])).slice(0,6);
  return {heading:p.headline,connection:"",format:refs.some(ref=>getFact(ref)?.label)?"evidence":p.asset||p.video?"visual":"editorial",facts:refs};
 });
 const lead=chapters.flatMap(c=>c.facts).find(id=>getFact(id)?.label)||chapters[0]?.facts[0]||"";
 return {title:matched.length===1?matched[0].title:rank.relevant?"Selected evidence for your interest":"An introduction to my creative work",intro:rank.relevant?"Relevant documented work, prioritised around your latest request.":"No clear evidence match was found. These are general portfolio examples, not proof of the requested experience.",chapters,gaps:[],source:"local",leadFact:lead,followups:[],match:rank.relevant?"related":"unclear"};
}
export function validateNarrative(input,query){
 if(!input||typeof input!=="object"||!Array.isArray(input.chapters)||!Array.isArray(input.gaps))return null;
 const title=clean(input.title,100),intro=clean(input.intro,300);
 if(!title||!intro||input.chapters.length<1||input.chapters.length>5)return null;
 const used=new Set(),chapters=[];
 for(const c of input.chapters){
   if(!c||typeof c!=="object"||!formats.includes(c.format)||!Array.isArray(c.facts)||c.facts.length<1||c.facts.length>6)return null;
   const heading=clean(c.heading,100),connection=clean(c.connection,240);
   if(!heading||c.facts.some(id=>typeof id!=="string"||!getFact(id)||used.has(id)))return null;
   const refs=[...new Set(c.facts)];if(refs.length!==c.facts.length)return null;
   if(new Set(refs.map(id=>getFact(id).project)).size>2)return null;
   refs.forEach(id=>used.add(id));chapters.push({heading,connection,format:c.format,facts:refs});
 }
 const norm=s=>s.toLowerCase().replace(/\s+/g," ").trim();
 const gaps=[...new Set(input.gaps.filter(v=>typeof v==="string"&&v.trim().length>=4&&v.length<=180&&norm(query).includes(norm(v))).map(v=>clean(v,180)))].slice(0,4);
 const leadFact=typeof input.leadFact==="string"&&used.has(input.leadFact)?input.leadFact:chapters.flatMap(c=>c.facts).find(id=>getFact(id)?.label)||chapters[0].facts[0];
 const followups=Array.isArray(input.followups)?input.followups.filter(f=>f&&typeof f==="object"&&typeof f.question==="string"&&f.question.length<=150&&f.question.trim().length>8&&typeof f.fact==="string"&&getFact(f.fact)).map(f=>({question:clean(f.question,150),fact:f.fact})).filter((f,i,a)=>a.findIndex(x=>x.question===f.question)===i).slice(0,2):[];
 const match=["direct","related","unclear"].includes(input.match)?input.match:"related";
 return {title,intro,chapters,gaps,source:"gemini",leadFact,followups,match};
}
