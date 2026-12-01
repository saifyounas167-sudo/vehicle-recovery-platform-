import {customerMilestoneProductionEnabled} from "@/src/lib/customer-production-gate";
import {isDriverRegistrationEnabled} from "@/src/lib/driver-registration-gate";
import {isIsolatedMarketplaceStaging} from "@/src/lib/marketplace-staging";
import {type NextRequest,NextResponse} from "next/server";
import {updateSession} from "@/lib/supabase/proxy";
import {isClientReviewDemo} from "@/src/lib/client-review";
export async function proxy(request:NextRequest){
 if(isClientReviewDemo()&&!isIsolatedMarketplaceStaging()){
  const path=request.nextUrl.pathname,method=request.method;
  if(!path.startsWith("/api/")&&method!=="GET"&&method!=="HEAD")return NextResponse.json({error:"Client demo read-only.",clientDemo:true},{status:503});
  if(path.startsWith("/api/")){
   const allowedGet=method==="GET"&&["/api/build-info","/api/client-review-status","/api/auth/google-status","/api/driver/registration-status","/api/recovery/postcode","/api/recovery/location-suggest"].includes(path);
   const allowedEstimate=method==="POST"&&["/api/recovery/open-estimate","/api/recovery/estimate"].includes(path);
   if(method==="POST"&&path==="/api/recovery/jobs"&&customerMilestoneProductionEnabled())return updateSession(request);
   const onboardingGet=method==="GET"&&["/api/driver/registration-status","/api/driver/documents","/api/admin/drivers","/api/admin/drivers/document-access"].includes(path);
   const onboardingWrite=method==="POST"&&["/api/driver/apply","/api/driver/documents","/api/admin/drivers"].includes(path);
   if((onboardingGet||onboardingWrite)&&await isDriverRegistrationEnabled())return updateSession(request);
   if(!allowedGet&&!allowedEstimate)return NextResponse.json({error:"Client demo only. Live marketplace operations are paused.",clientDemo:true},{status:503,headers:{"Cache-Control":"no-store"}});
   return NextResponse.next({request});
  }
  return updateSession(request);
 }
 return updateSession(request);
}
export const config={matcher:["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"]};
