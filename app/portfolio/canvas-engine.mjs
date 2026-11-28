import {projects,connections,getProject} from "./intent-engine.mjs";
export const concepts=[
 {id:"ai",label:"Intelligence",sub:"Creative AI",projects:["designxdm","research","showreel","eldernight"]},
 {id:"education",label:"Learning",sub:"Education & impact",projects:["unblank","colab","designxdm"]},
 {id:"experiment",label:"Play",sub:"Experimental worlds",projects:["eldernight","research","showreel"]},
 {id:"design",label:"Design",sub:"Creative direction",projects:["lynk","colab","unblank","designxdm","geely"]},
 {id:"culture",label:"Culture",sub:"Stories & heritage",projects:["field","geely","designxdm"]},
 {id:"technology",label:"Technology",sub:"Creative workflows",projects:["showreel","designxdm","research","reports","eldernight"]},
 {id:"impact",label:"Impact",sub:"Evidence & outcomes",projects:["colab","unblank","designxdm","reports","lynk"]}
];
export function getConcept(id){return concepts.find(c=>c.id===id);}
export function candidatesFor(ids,pinned=""){
 const a=getConcept(ids[0]),b=getConcept(ids[1]);if(!a)return [];
 if(!b)return [...a.projects].sort((x,y)=>Number(y===pinned)-Number(x===pinned)).filter(id=>!pinned||id===pinned).map(id=>({key:id,lead:id,other:"",label:getProject(id).headline,reason:getProject(id).overview}));
 const result=[];
 for(const [left,right,label,reason] of connections){
   let lead="",other="";
   if(a.projects.includes(left)&&b.projects.includes(right)){lead=left;other=right;}
   else if(a.projects.includes(right)&&b.projects.includes(left)){lead=right;other=left;}
   if(!lead||pinned&&lead!==pinned&&other!==pinned)continue;
   if(other===pinned)[lead,other]=[other,lead];
   const score=100-a.projects.indexOf(lead)*4-b.projects.indexOf(other)*3;
   result.push({key:lead+":"+other,lead,other,label,reason,score});
 }
 return result.sort((a,b)=>b.score-a.score);
}
export function suggestConcepts(ids,dismissed=[]){
 const available=concepts.filter(c=>!ids.includes(c.id)&&!dismissed.includes(c.id));
 const scored=available.map(c=>({c,score:ids.length?candidatesFor([ids[0],c.id]).length:0}));
 return scored.sort((a,b)=>b.score-a.score).map(x=>x.c.id);
}
