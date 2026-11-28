import {projects,planIntent,getProject} from "./intent-engine.mjs";
export const fields=["overview","process","evidence","tech"];
export const formats=["editorial","visual","evidence"];
export const facts=projects.flatMap(p=>fields.map(field=>({id:p.id+"."+field,project:p.id,title:p.title,field,text:p[field]})));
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
 const ranked=planIntent("all",q).ranked.map(d=>d.id);
 const direct=projects.filter(p=>q.toLowerCase().includes(p.title.toLowerCase())).map(p=>p.id);
 const ids=[...new Set([...direct,...matched.map(t=>t.ids[0]),...matched.flatMap(t=>t.ids),...ranked])].slice(0,3);
 const relevant=matched.length>0||direct.length>0;
 const chapters=ids.map(id=>{const p=getProject(id),lens=matched.find(t=>t.ids.includes(id));return {heading:lens?.heading||p.headline,connection:"",format:p.asset||p.video?"visual":"editorial",facts:[id+".overview",id+".process",id+".evidence"]};});
 return {title:matched.length>1?"A creative practice across disciplines":matched[0]?.title|| (direct.length?"Exploring "+getProject(direct[0]).title:"Selected creative work"),intro:relevant?"A selection of documented projects and outcomes related to your request.":"No clear match was found by local matching. Here is a general introduction to the work.",chapters,gaps:[],source:"local"};
}
export function validateNarrative(input,query){
 if(!input||typeof input!=="object"||!Array.isArray(input.chapters)||!Array.isArray(input.gaps))return null;
 const title=clean(input.title,100),intro=clean(input.intro,300);
 if(!title||!intro||input.chapters.length<1||input.chapters.length>3)return null;
 const used=new Set(),chapters=[];
 for(const c of input.chapters){
   if(!c||typeof c!=="object"||!formats.includes(c.format)||!Array.isArray(c.facts)||c.facts.length<1||c.facts.length>4)return null;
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
