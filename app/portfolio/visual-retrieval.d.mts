export interface VisualRecord {hash:string;caption:string;categories:string[];keywords:string[];confidence:number;jd:number}
export function rankClassified<T extends {id:string;src?:string;label:string;tags?:string}>(tiles:T[],index:Record<string,VisualRecord>,theme:string|null,query:string,recent?:string[]):(T&{score:number})[];

export function contextualizeVisual<T extends {id:string;project:string;src?:string;label:string;tags?:string;fact?:string}>(tile:T,index:Record<string,VisualRecord>,query?:string):T & {meaning?:string;visualCaption?:string;approved?:boolean};
