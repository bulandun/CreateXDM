import {projects,connections,getProject} from "./intent-engine.mjs";
// The manipulable objects are actual projects, not abstract categories.
export const concepts=projects.map(p=>({id:p.id,label:p.title,sub:p.kind,projects:[p.id]}));
export function getConcept(id){return concepts.find(c=>c.id===id);}
const careerEdges=[
 ["colab","unblank","Teaching through creative challenges","Co:lab introduced children to coding and robotics; Unblank the Canvas uses design challenges and digital creative tools. Both turn learning into hands-on experimentation."],
 ["micro04","colab","From ideas to mobility products","Co:lab explores new mobility concepts while 04 Micro Mobility documents a brand collaboration around bicycles and scooters. Together they show complementary approaches to mobility innovation."],
 ["lynk","geely","Brand stories across markets","Lynk & Co international launch communications and Geely documentary work demonstrate distinct approaches to communicating an automotive brand across cultures."],
 ["micro04","reports","Two perspectives on sustainability","04 Micro Mobility explores alternative transport through brand collaboration; sustainability reports communicate corporate environmental performance. These are complementary perspectives, not evidence of measured emissions savings."],
 ["research","flightfee","Interfaces as experiences","The adaptive portfolio research and Flight Fee Dodger both explore interaction as a designed experience, in different contexts."],

 ["lynk","designxdm","From international brands to creative technology","Global visual identity, creative direction and collaborative innovation provide a useful lens on the creative technology practice behind DesignXDM."],
 ["colab","designxdm","Turning ideas into innovation","Both projects connect creative ideation with structured routes towards practical outcomes."],
 ["eldernight","designxdm","AI as a creative material","One explores visual discovery and the other interactive world-building: both examine how AI-assisted tools can support original creative decisions."],
 ["unblank","eldernight","Learning through making","The hackathon and interactive game experiments both use making and experimentation to explore creative possibilities."]
];
const edges=[...connections,...careerEdges];
function edge(a,b){return edges.find(e=>(e[0]===a&&e[1]===b)||(e[1]===a&&e[0]===b));}
function narrative(e,a,b,bridge=""){return {key:a+":"+b+(bridge?":"+bridge:""),lead:a,other:b,label:e[2],reason:e[3],bridge};}
export function candidatesFor(ids,pinned=""){
 const a=getProject(ids[0]),b=getProject(ids[1]);if(!a)return [];
 if(!b)return !pinned||pinned===a.id?[{key:a.id,lead:a.id,other:"",label:a.headline,reason:a.overview,bridge:""}]:[];
 if(pinned&&pinned!==a.id&&pinned!==b.id)return [];
 const left=pinned===b.id?b.id:a.id,right=left===a.id?b.id:a.id;
 const direct=edge(left,right);
 const out=direct?[narrative(direct,left,right)]:[];
 for(const p of projects){if(p.id===left||p.id===right)continue;const x=edge(left,p.id),y=edge(p.id,right);if(x&&y)out.push({key:left+":"+right+":"+p.id,lead:left,other:right,bridge:p.id,label:"Connected through "+p.title,reason:x[3]+" "+y[3]});}
 return out;
}
export function suggestConcepts(ids,dismissed=[]){
 const available=concepts.filter(c=>!ids.includes(c.id)&&!dismissed.includes(c.id));
 return available.map(c=>({id:c.id,score:ids.length?ids.reduce((s,id)=>s+(edge(id,c.id)?100:0)+candidatesFor([id,c.id]).length,0):["designxdm","unblank","eldernight"].includes(c.id)?100:0})).filter(c=>c.score>0).sort((a,b)=>b.score-a.score).map(c=>c.id);
}

// Session-local interpretive model: deliberate exploration, not visitor profiling.
const lenses=[
 {id:"mobility",label:"Designing new forms of mobility",projects:["lynk","micro04","colab"],words:/\b(mobility|transport|automotive|bicycle|scooter|sustainable)\b/i},
 {id:"learning",label:"Learning through experimentation",projects:["colab","unblank","designxdm"],words:/\b(education|learning|coding|robotics|children|school|workshop|students)\b/i},
 {id:"brand",label:"Building brands through collaboration",projects:["lynk","micro04","geely","colab"],words:/\b(brand|branding|campaign|collaboration|photography|art direction)\b/i},
 {id:"interactive",label:"Designing interactive experiences",projects:["eldernight","flightfee","research","designxdm"],words:/\b(game|games|gaming|interactive|interface|ux|ui|pixel)\b/i},
 {id:"innovation",label:"Turning creative ideas into real outcomes",projects:["colab","micro04","designxdm","unblank"],words:/\b(innovation|innovative|product|venture|entrepreneurship)\b/i},
 {id:"culture",label:"Connecting culture through storytelling",projects:["field","geely","research"],words:/\b(culture|cultural|documentary|film|storytelling|music)\b/i}
];
export function interpretExploration(query,events){
 const recent=events.slice(-6).filter(x=>getProject(x.project));
 if(recent.length<2)return null;
 const distinct=[...new Set(recent.map(x=>x.project))];
 const ranked=lenses.map(l=>{const matching=distinct.filter(id=>l.projects.includes(id));const signals=recent.filter(x=>l.projects.includes(x.project)&&l.words.test(x.label||"")).length;return {lens:l,matching,score:matching.length*4+Math.min(3,signals)+(l.words.test(query)?2:0)};}).filter(x=>x.matching.length>=2).sort((a,b)=>b.score-a.score);
 if(!ranked.length)return null;
 const top=ranked[0],anchor=recent[recent.length-1].project;
 if(!top.lens.projects.includes(anchor))return null;
 const next=top.lens.projects.filter(id=>!distinct.includes(id)&&candidatesFor([anchor,id]).length).sort((a,b)=>Number(!!candidatesFor([anchor,a])[0]?.bridge)-Number(!!candidatesFor([anchor,b])[0]?.bridge))[0];
 if(!next)return null;
 const connection=candidatesFor([anchor,next])[0];
 return {id:top.lens.id,label:top.lens.label,anchor,next,reason:connection.reason,connection:connection.label};
}

// Editorial composition is based on the actual evidence being presented.
export function compositionProfile(query,ids=[],focused=false){
 const q=query.toLowerCase();
 if(ids[0]==="designxdm"&&focused)return {style:"lab",limit:7};
 if(ids[0]==="bloodhound"&&focused)return {style:"cinematic",limit:6};
 if(/\b(guidelines?|visual identity|voice and tone|brand standards|typography)\b/.test(q))return {style:"editorial",limit:6};
 const themes=[
 ["cinematic",["lynk","micro04","geely","bloodhound"],/\b(automotive|design|brand|mobility|photography|film|campaign)\b/],
 ["pixel",["eldernight","flightfee"],/\b(gaming|games?|pixel|eldernight|flight fee)\b/],
 ["workshop",["unblank","colab"],/\b(education|school|coding|robotics|workshops?|students|learning)\b/],
 ["research",["research","reports","field","designxdm"],/\b(research|academic|science|publication|culture|ai|evidence)\b/]
 ];
 const ranks=themes.map(([id,projects,pattern])=>({id,score:ids.filter(p=>projects.includes(p)).length*3+(pattern.test(q)?2:0)+(projects.includes(ids[0])?4:0)})).sort((a,b)=>b.score-a.score);
 const style=ranks[0].score?ranks[0].id:"neutral";
 return {style,limit:focused?6:style==="cinematic"?7:6};
}
