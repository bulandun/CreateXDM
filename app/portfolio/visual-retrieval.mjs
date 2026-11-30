import approved from "./visual-attributions.mjs";
// Project context is separate from image recognition; only explicit visual identifiers qualify.
export function contextualizeVisual(t,index,query=""){
 let name;try{name=decodeURIComponent(t.src?.split("/").pop()||"");}catch{return t}
 const v=index[name];if(!v)return t;
 const reviewed=approved[v.hash];
 if(reviewed){const micro=/^04\.[1-5]\.png$/i.test(name)&&reviewed.project==="lynk";return {...t,project:micro?"micro04":reviewed.project,label:micro?t.label:reviewed.title,meaning:reviewed.contribution,approved:true,visualCaption:v.caption,tags:[t.tags||"",...v.keywords,...reviewed.roles,reviewed.title,reviewed.contribution].join(" ")};}
 if(v.confidence<.8)return t;
 const visible=(v.caption+" "+v.keywords.join(" "));
 const cats=v.categories;
 const coLab=/\bco\s*:?\s*lab\s+space\b/i.test(visible);
 const context=coLab?{project:"colab",fact:"colab.partners",label:"Co:lab — participatory brand experience",meaning:"This image illustrates hands-on creative participation in a Co:lab-branded setting. It connects with the documented Co:lab programme, which brought designers, engineers, users and technology partners together. The photograph does not establish who organised this particular activation."}:null;
 const skills=[["events","experiential design and audience engagement"],["brand","brand communication and visual identity"],["physical","product presentation"],["digital","digital product and interface design"],["technology","technology communication"],["guidelines","creative standards and design systems"],["education","creative learning and participation"],["innovation","concept development and experimentation"],["film","visual storytelling"],["agency","creative production"]].filter(([c])=>cats.includes(c)).map(([,label])=>label);
 const relevant=skills.filter(skill=>query.toLowerCase().split(/\W+/).some(w=>w.length>3&&skill.includes(w)));
 const chosen=(relevant.length?relevant:skills).slice(0,3);
 return {...t,...(context||{label:chosen.length?chosen[0][0].toUpperCase()+chosen[0].slice(1):"Visual research evidence",meaning:"This archive image illustrates "+(chosen.length?chosen.join(", "):"visual research and creative practice")+". The specific project and individual contribution have not yet been confirmed."}),visualCaption:v.caption,tags:v.keywords.join(" ")};
}
export function rankClassified(tiles,index,theme,query,recent=[]){
 const words=(query.toLowerCase().match(/[a-z]{3,}/g)||[]).filter(w=>!["show","some","work","your","the","and","with","for","about","design"].includes(w));
 const seen=new Set(recent);
 return tiles.flatMap(t=>{
 let name;try{name=decodeURIComponent(t.src?.split("/").pop()||"");}catch{return []}
 const v=index[name];if(!v||v.confidence<.8)return [];
 const reviewed=approved[v.hash];
 const text=(v.caption+" "+v.keywords.join(" ")+" "+(reviewed?[reviewed.title,reviewed.contribution,...reviewed.roles].join(" "):"")).toLowerCase();
 const matches=words.filter(w=>text.includes(w)).length;
 if(theme?!v.categories.includes(theme):!matches)return [];
 const relevance=theme?Math.min(1,.8+matches*.04):Math.min(1,matches/Math.max(1,words.length));
 return [{...contextualizeVisual(t,index,query),score:.6*relevance+.2*v.jd+.1*v.confidence+.1*Number(!seen.has(t.id))}];
 }).sort((a,b)=>b.score-a.score);
}
