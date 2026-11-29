export interface Theme {id:string;label:string;pattern:RegExp;projects:string[];anchors:string[];match:RegExp}
export const themes:Theme[];
export function themeFor(query:string):Theme|null;
export function curateTheme<T extends {id:string;project:string}>(theme:Theme,tiles:T[],describe:(t:T)=>string,query?:string):T[];
