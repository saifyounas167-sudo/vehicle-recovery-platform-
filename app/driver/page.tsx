import AccountNavigation from "../components/account-navigation";
import OpenRoutePreview from "../components/open-route-preview";
import DriverAvailability from "./driver-availability";
import DriverJobTabs from "./driver-job-tabs";
import Link from "next/link";
import {createClient} from "@/lib/supabase/server";
import {requireRole} from "@/lib/auth";
import {isIsolatedMarketplaceStaging} from "@/src/lib/marketplace-staging";
import "./driver-dashboard.css";

export const dynamic="force-dynamic";

export default async function DriverPage(){
 const {user}=await requireRole("driver");
 const db=await createClient();
 const [{data:driver,error:driverError},{data:membership,error:membershipError}]=await Promise.all([
  db.from("driver_profiles").select("approval_status,company_name,availability").eq("id",user.id).maybeSingle(),
  db.from("driver_memberships").select("status,valid_until").eq("driver_id",user.id).maybeSingle()
 ]);
 const approved=driver?.approval_status==="approved";
 const member=membership?.status==="active"&&!!membership.valid_until&&new Date(membership.valid_until)>new Date();
 const eligible=approved&&member&&!driverError&&!membershipError;
 const [{data:offers,error:offersError},{data:jobs,error:jobsError},{data:assigned,error:assignedError}]=await Promise.all([
  approved?db.from("driver_job_offers").select("id,job_id,offer_amount_gbp,eta_minutes,status,created_at").eq("driver_id",user.id).order("created_at",{ascending:false}).limit(50):Promise.resolve({data:[],error:null}),
  eligible?db.from("recovery_jobs").select("id,recovery_type,pickup_postcode,destination_postcode,vehicle_type,is_urgent,status,created_at,preferred_collection_time").in("status",["submitted","matching","offered"]).is("assigned_driver_id",null).order("created_at",{ascending:false}).limit(50):Promise.resolve({data:[],error:null}),
  approved?db.from("recovery_jobs").select("id,recovery_type,pickup_postcode,destination_postcode,vehicle_type,is_urgent,status,created_at,preferred_collection_time").eq("assigned_driver_id",user.id).in("status",["assigned","in_progress","completed"]).order("updated_at",{ascending:false}).limit(50):Promise.resolve({data:[],error:null})
 ]);
 return <main className="ss10-shell">
  <header className="ss10-header"><div className="ss10-top">
   <Link href="/" className="ss10-brand">UK <b>Recovery</b></Link>
   <div className="ss10-header-actions"><span className="ss10-status">{driver?.availability||"offline"}</span><Link href="/notifications" className="ss10-bell">🔔</Link>
    <details className="ss10-menu"><summary>☰</summary><div><Link href="/driver">Dashboard</Link><Link href="/driver/membership">Membership</Link><Link href="/driver/register">Manage Profile</Link><AccountNavigation/></div></details>
   </div>
  </div></header>
  <section className="ss10-content">
   <h1>Driver Dashboard</h1><p>{driver?.company_name||"Your recovery jobs and offers"}</p>
   {(driverError||membershipError||offersError||jobsError||assignedError)&&<p role="alert">Some driver data could not be loaded. Restricted actions remain disabled.</p>}
   {!approved&&<p role="status">Admin approval is required before accessing recovery jobs. <Link href="/driver/register">Complete your application</Link>.</p>}
   {approved&&!member&&<p role="status">An active £39.99/month membership is planned and required before new jobs are available. Stripe checkout remains disabled. <Link href="/driver/membership">View membership</Link>.</p>}
   <DriverAvailability initial={driver?.availability||"offline"} approved={approved} writesEnabled={isIsolatedMarketplaceStaging()&&eligible}/>
   <DriverJobTabs jobs={jobs??[]} offers={offers??[]} assigned={assigned??[]} eligible={eligible} errors={{jobs:!!jobsError||!!driverError||!!membershipError,offers:!!offersError,assigned:!!assignedError}}/>
   <OpenRoutePreview/>
   <p className="ss10-footnote">Customers choose their preferred driver. Customer pays the selected driver directly. Marketplace checkout and payments are disabled.</p>
  </section>
 </main>;
}
