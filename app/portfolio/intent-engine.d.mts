export type Focus="ai"|"design"|"technology"|"education"|"experiment"|"all";
export type Depth="overview"|"project"|"detail";
export interface Project {id:string; title:string;kind:string;headline:string;overview:string;process:string;evidence:string;tech:string;href?:string;asset?:string;fallback?:string;video?:string;tags:string[];terms:string[]}
export interface Intent {id:Focus;label:string;reason:string;terms:string[];order:string[]}
export interface Decision {id:string;score:number;reason:string;role:"lead"|"support"|"index"}
export interface Plan {focus:Focus;query:string;reason:string;ranked:Decision[];depth:Depth}
export const projects:Project[];
export const intentions:Intent[];
export const connections:string[][];
export function getProject(id:string):Project|undefined;
export function planIntent(focus?:Focus,query?:string):Plan;
export function related(id:string):{id:string;label:string;reason:string}[];
export function contextText(p:Project,focus:Focus,depth:Depth):string;

export function recommendNext(plan:Plan,current:string,visited?:string[],interest?:string):{id:string;score:number;reason:string}|null;
