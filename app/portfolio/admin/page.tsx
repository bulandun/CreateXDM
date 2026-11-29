import {headers} from "next/headers";
import {createHash,timingSafeEqual} from "node:crypto";
import {redirect} from "next/navigation";
import Review from "./review";
import index from "../visual-index.json";
import approved from "../visual-attributions.mjs";
import {projects} from "../intent-engine.mjs";
export const dynamic="force-dynamic";
export const metadata={title:"Private portfolio attribution",robots:{index:false,follow:false}};
export default function Page(){
 const key=process.env.PORTFOLIO_ADMIN_PASSWORD;
 if(!key)return <main className="min-h-screen bg-white text-[#171b16] p-10" style={{colorScheme:"light"}}>Private review is disabled. Configure PORTFOLIO_ADMIN_PASSWORD in Vercel.</main>;
 const token=headers().get("cookie")?.match(/(?:^|;\s*)portfolio_review=([a-f0-9]{64})(?:;|$)/)?.[1];
 const expected=createHash("sha256").update("portfolio-review:"+key).digest("hex");
 if(!token||!timingSafeEqual(Buffer.from(token),Buffer.from(expected)))return <main className="min-h-screen bg-white text-[#171b16] mx-auto max-w-sm p-10" style={{colorScheme:"light"}}><h1 className="text-xl font-semibold">Private portfolio review</h1><form action="/portfolio/admin/auth" method="post" className="mt-6 space-y-4"><input name="password" type="password" required autoComplete="current-password" placeholder="Password" className="w-full border bg-white text-[#171b16] p-3"/><button className="bg-black text-white px-4 py-2">Sign in</button></form></main>;
 return <Review index={index} initial={approved} projects={projects.filter(p=>p.id!=="visualarchive").map(p=>({id:p.id,title:p.title}))}/>;
}
