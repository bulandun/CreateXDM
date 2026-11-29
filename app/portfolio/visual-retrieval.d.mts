export interface VisualRecord {hash:string;caption:string;categories:string[];keywords:string[];confidence:number;jd:number}
export function rankClassified<T extends {id:string;src?:string;label:string;tags?:string}>(tiles:T[],index:Record<string,VisualRecord>,theme:string|null,query:string,recent?:string[]):(T&{score:number})[];
