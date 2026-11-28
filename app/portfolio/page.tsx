import type {Metadata} from "next";
import {existsSync} from "node:fs";
import {join} from "node:path";
import NarrativePortfolio from "./narrative-portfolio";
import {projects} from "./intent-engine.mjs";
export const metadata:Metadata={title:"Brendan Donnelly | Creative Portfolio",description:"An exploration of design, intelligence and emerging creative technologies.",robots:{index:false,follow:false,googleBot:{index:false,follow:false}}};
export default function PortfolioPage(){
 const availableImages=projects.flatMap(p=>p.asset&&existsSync(join(process.cwd(),"public",p.asset.slice(1)))?[p.asset]:[]);
 return <main id="top" className="min-h-[100svh] bg-[#f8f4ed] text-[#302b29] selection:bg-[#f1d6df] selection:text-[#302b29]" style={{colorScheme:"light"}}><NarrativePortfolio availableImages={availableImages}/></main>;
}
