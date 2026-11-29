import {NextRequest,NextResponse} from "next/server";
import {createHash,timingSafeEqual} from "node:crypto";
export async function POST(req:NextRequest){
 const key=process.env.PORTFOLIO_ADMIN_PASSWORD;
 if(!key)return new NextResponse("Disabled",{status:503});
 if(req.headers.get("origin")!==req.nextUrl.origin&&req.headers.get("origin")!=="https://"+req.headers.get("host"))return new NextResponse("Forbidden",{status:403});
 const input=String((await req.formData()).get("password")||"");
 const hash=(s:string)=>createHash("sha256").update("portfolio-review:"+s).digest();
 if(!timingSafeEqual(hash(input),hash(key)))return new NextResponse("Incorrect password",{status:401});
 const res=NextResponse.redirect(new URL("/portfolio/admin",req.url),303);
 res.cookies.set("portfolio_review",hash(key).toString("hex"),{httpOnly:true,secure:true,sameSite:"strict",path:"/portfolio/admin",maxAge:3600});
 return res;
}
