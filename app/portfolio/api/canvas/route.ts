import {NextRequest,NextResponse} from "next/server";
import {concepts,candidatesFor,suggestConcepts,getConcept} from "../../canvas-engine.mjs";
import {getProject} from "../../intent-engine.mjs";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export const maxDuration=15;
const limit=new Map<string,{n:number;until:number}>();
let total=0,until=0;
function allowed(ip:string){const now=Date.now();if(now>until){total=0;until=now+60000;limit.clear();}const c=limit.get(ip)||{n:0,until};if(c.n>=10||total>=60)return false;c.n++;total++;limit.set(ip,c);return true;}
const response=(data:unknown)=>NextResponse.json(data,{headers:{"Cache-Control":"no-store","X-Robots-Tag":"noindex, nofollow"}});
export async function POST(req:NextRequest){
 const origin=req.headers.get("origin");if(origin&&origin!==req.nextUrl.origin&&origin!=="https://"+req.headers.get("host"))return new NextResponse(null,{status:403});
 if(!req.headers.get("content-type")?.includes("application/json"))return new NextResponse(null,{status:415});
 if(Number(req.headers.get("content-length")||0)>2048)return new NextResponse(null,{status:413});
 let body;try{const raw=await req.text();if(raw.length>2048)return new NextResponse(null,{status:413});body=JSON.parse(raw);}catch{return new NextResponse(null,{status:400});}
 if(!body||!Array.isArray(body.ids)||body.ids.length<1||body.ids.length>2||!body.ids.every((id:unknown)=>typeof id==="string"&&getConcept(id))||new Set(body.ids).size!==body.ids.length)return new NextResponse(null,{status:400});
 const ids:string[]=body.ids;
 const pinned=typeof body.pinned==="string"&&getProject(body.pinned)?body.pinned:"";
 const dismissed:string[]=Array.isArray(body.dismissed)?body.dismissed.filter((id:unknown):id is string=>typeof id==="string"&&!!getConcept(id)).slice(0,10):[];
 const candidates=candidatesFor(ids,pinned);
 const suggestions=suggestConcepts(ids,dismissed);
 const fallback=(reason:string)=>response({source:"local",key:candidates[0]?.key||"",suggestions:suggestions.slice(0,2),reason});
 const key=process.env.GEMINI_API_KEY;
 if(!key)return fallback("not-configured");
 if(!candidates.length)return fallback("no-documented-connection");
 if(!allowed((req.headers.get("x-vercel-forwarded-for")||req.headers.get("x-forwarded-for")||"unknown").split(",")[0]))return fallback("rate-limit");
 const model=process.env.GEMINI_MODEL||"gemini-3.5-flash-lite";
 if(!/^gemini-[a-zA-Z0-9.-]+$/.test(model))return fallback("configuration");
 const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),5000);
 try{
 const schema={type:"OBJECT",properties:{key:{type:"STRING",enum:candidates.map(c=>c.key)},suggestions:{type:"ARRAY",items:{type:"STRING",enum:suggestions.length?suggestions:[""]},maxItems:2}},required:["key","suggestions"]};
 const result=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+model+":generateContent",{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":key},signal:controller.signal,cache:"no-store",body:JSON.stringify({systemInstruction:{parts:[{text:"You curate a spatial creative exhibition. A visitor physically combined or focused actual projects. Preserve those exact selected projects. Prefer a direct documented relationship unless a bridge project adds a genuinely useful career narrative. Select the candidate that best explains the connection. If a project is pinned, preserve it. Select up to two further concepts that invite meaningful exploration. Return only allowed IDs. Never create facts or relationships."}]},contents:[{role:"user",parts:[{text:JSON.stringify({concepts:ids.map(getConcept),candidates:candidates.map(c=>({...c,project:getProject(c.lead),otherProject:getProject(c.other)})),suggestions:suggestions.map(getConcept)})}]}],generationConfig:{temperature:0.2,maxOutputTokens:500,responseMimeType:"application/json",responseSchema:schema}})});
 if(!result.ok){console.warn("Canvas Gemini response",result.status);return fallback("model-unavailable");}
 const data=await result.json();const parts=data?.candidates?.[0]?.content?.parts;
 const raw=Array.isArray(parts)?parts.filter((p:{thought?:boolean;text?:string})=>!p.thought&&typeof p.text==="string").map((p:{text:string})=>p.text).join(""):"";
 const selection=JSON.parse(raw);
 if(!candidates.some(c=>c.key===selection.key)||!Array.isArray(selection.suggestions))return fallback("invalid-response");
 const next=Array.from(new Set<string>(selection.suggestions.filter((id:unknown):id is string=>typeof id==="string"&&suggestions.includes(id)))).slice(0,2);
 return response({source:"gemini",key:selection.key,suggestions:Array.from(new Set([...next,...suggestions])).slice(0,2)});
 }catch{console.warn("Canvas Gemini unavailable");return fallback("model-unavailable");}finally{clearTimeout(timeout);}
}
