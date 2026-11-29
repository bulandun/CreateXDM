export interface Concept{id:string;label:string;sub:string;projects:string[]}
export interface Candidate{key:string;lead:string;other:string;label:string;reason:string;bridge:string}
export const concepts:Concept[];
export function getConcept(id:string):Concept|undefined;
export function candidatesFor(ids:string[],pinned?:string):Candidate[];
export function suggestConcepts(ids:string[],dismissed?:string[]):string[];

export function interpretExploration(query:string,events:{project:string;label:string}[]):{id:string;label:string;anchor:string;next:string;reason:string;connection:string}|null;

export function compositionProfile(query:string,ids?:string[],focused?:boolean):{style:string;limit:number};
