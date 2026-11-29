// Evidence-level thematic curation. A project may belong to several themes, but individual fragments must qualify.
export const themes=[
 {id:"physical",label:"Physical products & merchandise",pattern:/\b(physical products?|merch(?:andise)?|product photography|automotive products?|cars?|bicycles?|scooters?)\b/i,projects:["lynk","micro04"],anchors:["featured-842JPG","micro04-2","lynk-whattodo","featured-9aa29e6f","micro04-1","lynk-merch-2","lynk-shop-04","featured-6b45ac37","micro04-3","featured-035238b3","featured-4622bb22","featured-7161f42f","micro04-4","micro04-5"],match:/\b(physical product|merchandise|automotive imagery|bicycle|scooter|product photography)\b/i},
 {id:"guidelines",label:"Brand & creative guidelines",pattern:/\b(guidelines?|brand standards|style guides?|brand manuals?)\b/i,projects:["lynk"],anchors:["lynk-guidelines-03","lynk-voice-02","lynk-studio-03","lynk-packaging-07","lynk.brandidentity","lynk.voice","lynk.shootguides","lynk.packaging"],match:/\b(guidelines?|brand standards|style guide)\b/i},
 {id:"technology",label:"Technology & digital products",pattern:/\b(tech|technology|technologies|software|engineering|technical|creative technology)\b/i,projects:["urbanx","designxdm","eldernight","flightfee","research","colab","bloodhound","micro04"],anchors:["urbanx-05","e1","designxdm.curator","research.evidence","colab.codingrobotics","bloodhound-press","flightfee.press","micro04-1"],match:/\b(technology|software|digital|app|interface|agentic|ai|robotics|coding|engineering|game|gaming|prototype|electric scooter)\b/i},
 {id:"digital",label:"Digital products & interfaces",pattern:/\b(urban\s*x|digital products?|app design|apps?|ux|ui|interfaces?|user experience)\b/i,projects:["urbanx","designxdm","colab","research"],anchors:["urbanx-03","urbanx-05","urbanx-07","archive-e83b3cea","research.evidence","designxdm.curator"],match:/\b(digital|app|interface|ux|ui|product|agentic)\b/i},
 {id:"events",label:"Events & experiences",pattern:/\b(events?|exhibitions?|auto shows?|autoshow|experiential|activations?|meetups?|conferences?|launch events?)\b/i,projects:["lynk","colab","unblank"],anchors:["archive-de2c743a","archive-da315131","u4","lynk.autoshow","archive-d675476f","lynk.ams","lynk.supplierfilms","lynk.suppliermerch"],match:/\b(events?|exhibitions?|auto shows?|autoshow|experiential|activations?|workshops?|hackathons?|launch merchandise)\b/i},
 {id:"education",label:"Education & creative learning",pattern:/\b(education|teaching|learning|students?|schools?|universit(?:y|ies)|workshops?|hackathons?|coding|robotics|stem)\b/i,projects:["unblank","colab","designxdm"],anchors:["u4","featured-c5cc0fa9","featured-c8a8e4a8","u1","unblank.workshops","colab.universities","unblank.hackathons","colab.codingrobotics","featured-42265png"],match:/\b(education|teaching|learning|students?|schools?|universit(?:y|ies)|workshops?|hackathons?|coding|robotics|stem)\b/i},
 {id:"agency",label:"Agencies & creative production",pattern:/\b(agenc(?:y|ies)|suppliers?|fitch|dentsu|serviceplan|wpp|uniplan|brand guidelines|locali[sz]ation|implementation|visual identity|art direction|packaging|studio photography|shooting guidelines|voice and tone|tone of voice|pr|public relations|copywriting)\b/i,projects:["lynk","geely"],anchors:["lynk-guidelines-03","lynk-voice-02","lynk.agencyworkflow","lynk-packaging-07","lynk-studio-03","lynk-whattodo","geely.identity","lynk.supplierfilms","lynk.shootguides","lynk.voice","lynk.brandidentity"],match:/\b(agency|agencies|suppliers?|fitch|dentsu|serviceplan|wpp|uniplan|guidelines|locali[sz]ation|implementation|production|creative partners|art direction)\b/i},
 {id:"brand",label:"Brand development & campaigns",pattern:/\b(brand|branding|campaigns?|marketing|brand management|commercial creativity)\b/i,projects:["lynk","geely","micro04","bloodhound"],anchors:["featured-b5615941","featured-842JPG","geely-brand-film","lynk-guidelines-03","lynk-packaging-07","micro04-5","lynk.team","lynk.localisation","lynk-voice-02","bloodhound-press"],match:/\b(brand|branding|campaigns?|marketing|locali[sz]ation|photography|launch|visual identity|sponsorship)\b/i},
 {id:"innovation",label:"Innovation & collaboration",pattern:/\b(innovation|innovative|collaboration|partnerships?|entrepreneurship|startups?|incubat(?:or|ion))\b/i,projects:["colab","designxdm","micro04","bloodhound","urbanx"],anchors:["archive-e83b3cea","micro04-1","designxdm.oui","bloodhound-press","colab.adoption","urbanx-05","featured-91ab6e1c","designxdm.nvidia","colab.partners"],match:/\b(innovation|innovative|collaboration|partnerships?|incubator|programme support|concepts?|adoption|mobility)\b/i},
 {id:"film",label:"Film & storytelling",pattern:/\b(documentar(?:y|ies)|filmmaking|films?|videos?|storytelling|eitb|bbc)\b/i,projects:["geely","field","showreel","lynk"],anchors:["geely-designer-film","geely-brand-film","field-film-1","field-film-2","field-film-3","lynk.supplierfilms","field.credits"],match:/\b(documentar(?:y|ies)|films?|videos?|storytelling|eitb|bbc|recording)\b/i}
];
export function themeFor(query){const q=query.trim();if(!q||/\b(exclude|without|not)\b/i.test(q))return null;if(/\burban\s*x\b/i.test(q))return {...themes.find(t=>t.id==="digital"),projects:["urbanx"]};if(/^(tech|technology|technologies|software|technical|creative technology)$/i.test(q))return themes.find(t=>t.id==="technology");if(/^(innovation|innovative|open innovation|innovation projects|product innovation|technology innovation)$/i.test(q))return themes.find(t=>t.id==="innovation");if(/^(products?|physical products?|product design|merch(?:andise)?|product photography)$/i.test(q))return themes.find(t=>t.id==="physical");if(/^(guidelines?|brand guidelines|brand standards|style guides?|brand manuals?)$/i.test(q))return themes.find(t=>t.id==="guidelines");const matches=themes.filter(t=>t.pattern.test(q));return matches.length===1?matches[0]:null;}
export function curateTheme(theme,tiles,describe,query=""){
 const seen=new Set(),out=[];const add=t=>{if(t&&!seen.has(t.id)){seen.add(t.id);out.push(t)}};
 const words=(query.toLowerCase().match(/[a-z]{3,}/g)||[]);
 const eligible=tiles.filter(t=>{
  if(!theme.projects.includes(t.project))return false;
  if(theme.id==="physical")return theme.anchors.includes(t.id)||/^lynk-(merch|shop)-/.test(t.id);
  if(theme.id==="guidelines")return /^lynk-(guidelines|voice|studio|packaging)-/.test(t.id)||theme.anchors.includes(t.id);
  if(theme.id==="technology"){
   if(/guidelines?|voice and tone|packaging|student (?:shirt|design|visual research)|photography|merchandise/i.test(describe(t)))return false;
   return theme.anchors.includes(t.id)||t.id.startsWith("urbanx-")||t.project==="eldernight"||theme.match.test(describe(t));
  }
  if(theme.id==="innovation"){
   if(/guidelines?|voice and tone|packaging|art direction|studio photography/i.test(describe(t)))return false;
   return theme.anchors.includes(t.id)||t.id.startsWith("urbanx-")||theme.match.test(describe(t));
  }
  return theme.anchors.includes(t.id)||theme.match.test(describe(t));
 });
 const score=t=>words.reduce((sum,w)=>sum+Number(describe(t).toLowerCase().includes(w)),0);
 const anchors=theme.anchors.map(id=>eligible.find(t=>t.id===id)).filter(Boolean);
 // Keep explicit requests such as voice and tone ahead of general agency anchors.
 if(/\b(voice|tone|copywriting|public relations|pr)\b/i.test(query))for(const t of eligible.filter(t=>t.id.startsWith("lynk-voice-")).slice(0,3))add(t);
 if(/\bpackaging\b/i.test(query))for(const t of eligible.filter(t=>t.id.startsWith("lynk-packaging-")).slice(0,4))add(t);
 if(/\b(studio photography|shooting guidelines|lighting)\b/i.test(query))for(const t of eligible.filter(t=>t.id.startsWith("lynk-studio-")).slice(1,5))add(t);
 if(theme.id==="physical"&&/merch|shop/i.test(query))for(const t of eligible.filter(t=>/^lynk-(merch|shop)-/.test(t.id)))add(t);
 for(const t of anchors)add(t);
 for(const t of eligible.sort((a,b)=>score(b)-score(a)))add(t);
 return out;
}
