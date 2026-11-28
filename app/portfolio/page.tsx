import type {Metadata} from "next";
import {existsSync} from "node:fs";
import {join} from "node:path";
import AdaptivePortfolio from "./adaptive-portfolio";
import {projects} from "./intent-engine.mjs";
export const metadata:Metadata={title:"Brendan Donnelly | Creativity has no fixed interface",description:"An exploration of design, intelligence and emerging creative technologies.",robots:{index:false,follow:false,googleBot:{index:false,follow:false}}};
export default function PortfolioPage(){
 const availableImages=projects.flatMap(p=>p.asset&&existsSync(join(process.cwd(),"public",p.asset.slice(1)))?[p.asset]:[]);
 return <main id="top" className="min-h-screen bg-[#f5f4ef] text-[#191a17] selection:bg-[#a63820] selection:text-white" style={{colorScheme:"light"}}><AdaptivePortfolio availableImages={availableImages}/></main>;
}
