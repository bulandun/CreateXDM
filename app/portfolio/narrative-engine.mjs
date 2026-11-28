import {projects,planIntent,getProject} from "./intent-engine.mjs";
export const fields=["overview","process","evidence","tech"];
export const formats=["editorial","visual","evidence"];
const additional=[
 [
  "designxdm",
  "adoption",
  "150 artists",
  "The DesignXDM MVP launched with 150 artists signed up and using the platform."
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
 {test:/\b(games?|gaming|experimental|interactive|interfaces?|ux|ui|prototype|pixel)\b/i,title:"Exploring what comes next",ids:["eldernight","research","designxdm"],heading:"Experimentation as a creative method"}
];
export function localNarrative(query){
 const q=clean(query,9000),matched=terms.filter(t=>t.test.test(q));
 const plan=planIntent("all",q);const ranked=plan.ranked.map(d=>d.id);
 const direct=projects.filter(p=>q.toLowerCase().includes(p.title.toLowerCase())).map(p=>p.id);
 const innovation=/\b(innovation|innovative|co-creation|product development)\b/i.test(q)?["colab","designxdm","lynk","unblank"]:[];
 const ids=[...new Set([...direct,...innovation,...matched.map(t=>t.ids[0]),...matched.flatMap(t=>t.ids),...ranked])].slice(0,5);
 const relevant=matched.length>0||direct.length>0||innovation.length>0||!plan.reason.startsWith("No clear subject match");
 const chapters=ids.map(id=>{const p=getProject(id),lens=matched.find(t=>t.ids.includes(id));return {heading:lens?.heading||p.headline,connection:"",format:p.asset||p.video?"visual":"editorial",facts:[id+".overview",id+".process",...projectFacts(id).filter(f=>f.label).slice(0,3).map(f=>f.id),...(projectFacts(id).some(f=>f.label)?[]:[id+".evidence"])]};});
 return {title:matched.length>1?"A creative practice across disciplines":matched[0]?.title|| (direct.length?"Exploring "+getProject(direct[0]).title:"Selected creative work"),intro:relevant?"A selection of documented projects and outcomes related to your request.":"No clear match was found by local matching. Here is a general introduction to the work.",chapters,gaps:[],source:"local"};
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
 return {title,intro,chapters,gaps,source:"gemini"};
}
