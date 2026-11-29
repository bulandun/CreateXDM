// Explicit, curated destinations only. Model output cannot create external links.
export type WorkLink={label:string;url:string;kind:"work"|"context"};
const projectLinks:Record<string,WorkLink[]> = {
 micro04:[{label:"Lynk & Co — English website",url:"https://www.lynkco.com/en",kind:"context"},{label:"Co:lab innovation platform",url:"https://colab.lynkco.com.cn/",kind:"context"}],
 designxdm:[{label:"designxdm.com",url:"https://www.designxdm.com",kind:"work"},{label:"Oxford University Innovation",url:"https://innovation.ox.ac.uk/",kind:"context"}],
 unblank:[{label:"View student work",url:"https://www.unblankthecanvas.com/#student-work",kind:"work"}],
 eldernight:[{label:"eldernight.com",url:"https://eldernight.com",kind:"work"},{label:"Play Flight Fee Dodger",url:"https://www.flightfeedodger.com",kind:"work"}],
 flightfee:[{label:"Play Flight Fee Dodger",url:"https://www.flightfeedodger.com",kind:"work"},{label:"Explore Eldernight",url:"https://eldernight.com",kind:"work"},{label:"Popbitch — publication",url:"https://popbitch.com/",kind:"context"}],
 colab:[{label:"Co:lab — original innovation platform",url:"https://colab.lynkco.com.cn/",kind:"work"},{label:"Lynk & Co — English website",url:"https://www.lynkco.com/en",kind:"context"}],
 lynk:[{label:"Lynk & Co — English website",url:"https://www.lynkco.com/en",kind:"context"},{label:"Co:lab — innovation platform",url:"https://colab.lynkco.com.cn/",kind:"work"}],
 reports:[{label:"2021 sustainability report — UN Global Compact",url:"https://unglobalcompact.org/participation/report/cop/active/471449",kind:"work"},{label:"2022 sustainability report — Geely",url:"https://www.geely.com/en/news/2023/geely-holding-group-sustainability-report-2022",kind:"work"}],
 geely:[{label:"My original video archive — YouTube",url:"https://www.youtube.com/@BreDonanelly",kind:"work"}],
 field:[{label:"My original video archive — YouTube",url:"https://www.youtube.com/@BreDonanelly",kind:"work"},{label:"Te-Uhinak — record label",url:"https://hotsak.eus/eu/denda/te-uhinak/",kind:"work"},{label:"Listen to Te-Uhinak",url:"https://music.apple.com/ca/album/te-uhinak/821546036",kind:"work"},{label:"Field recording coverage and videos",url:"https://aboutbasquecountry.eus/2013/11/30/musica-vasco-irlandesa-desde-la-provincia-china-de-zhejiang-con-videos/",kind:"work"}],
 showreel:[{label:"My original video archive — YouTube",url:"https://www.youtube.com/@BreDonanelly",kind:"work"},{label:"Production showreel",url:"/visuals-video-audio",kind:"work"},{label:"Watch original video",url:"/videos/showreel.mp4",kind:"work"}],
 research:[{label:"Design Issues — published article",url:"https://doi.org/10.1162/desi_a_00576",kind:"work"},{label:"WIRED — expert commentary",url:"https://www.wired.com/story/audi-china-rebrand-four-rings-logo/",kind:"work"}]
};
const factLinks:Record<string,WorkLink[]> = {
 "designxdm.oui":[{label:"Oxford University Innovation",url:"https://innovation.ox.ac.uk/",kind:"context"},{label:"OUI incubator programme",url:"https://innovation.ox.ac.uk/create-company/incubator-support",kind:"context"},{label:"designxdm.com",url:"https://www.designxdm.com",kind:"work"}],
 "research.publication":[{label:"Read the published article",url:"https://doi.org/10.1162/desi_a_00576",kind:"work"},{label:"MIT Press journal issue",url:"https://www.jstor.org/stable/e48502920",kind:"work"}],
 "research.commentary":[{label:"Read the WIRED article",url:"https://www.wired.com/story/audi-china-rebrand-four-rings-logo/",kind:"work"}],
 "field.coverage":[{label:"My original video archive — YouTube",url:"https://www.youtube.com/@BreDonanelly",kind:"work"}],
 "field.credits":[{label:"My original video archive — YouTube",url:"https://www.youtube.com/@BreDonanelly",kind:"work"}],
 "geely.stories":[{label:"My original video archive — YouTube",url:"https://www.youtube.com/@BreDonanelly",kind:"work"}],
 "field.release":[{label:"Original record label release",url:"https://hotsak.eus/eu/denda/te-uhinak/",kind:"work"},{label:"Listen on Apple Music",url:"https://music.apple.com/ca/album/te-uhinak/821546036",kind:"work"}]
};
export function workLinks(project:string,fact?:string):WorkLink[]{return fact&&factLinks[fact]?factLinks[fact]:projectLinks[project]||[];}
