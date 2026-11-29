export function rankClassified(tiles,index,theme,query,recent=[]){
 const words=(query.toLowerCase().match(/[a-z]{3,}/g)||[]).filter(w=>!["show","some","work","your","the","and","with","for","about","design"].includes(w));
 const seen=new Set(recent);
 return tiles.flatMap(t=>{
 let name;try{name=decodeURIComponent(t.src?.split("/").pop()||"");}catch{return []}
 const v=index[name];if(!v||v.confidence<.8)return [];
 const text=(v.caption+" "+v.keywords.join(" ")).toLowerCase();
 const matches=words.filter(w=>text.includes(w)).length;
 if(theme?!v.categories.includes(theme):!matches)return [];
 const relevance=theme?Math.min(1,.8+matches*.04):Math.min(1,matches/Math.max(1,words.length));
 return [{...t,label:v.caption,tags:v.keywords.join(" "),score:.6*relevance+.2*v.jd+.1*v.confidence+.1*Number(!seen.has(t.id))}];
 }).sort((a,b)=>b.score-a.score);
}
