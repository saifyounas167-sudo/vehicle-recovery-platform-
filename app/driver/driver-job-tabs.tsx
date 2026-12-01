"use client";
import {useState} from "react";
import Link from "next/link";
type Job={id:string;recovery_type:string;pickup_postcode:string;destination_postcode:string|null;vehicle_type:string|null;is_urgent:boolean;status:string;created_at:string;preferred_collection_time:string|null};
type Offer={id:string;job_id:string;offer_amount_gbp:number;eta_minutes:number|null;status:string;created_at:string};
const fmt=(value:string)=>{const date=new Date(value);return Number.isNaN(date.getTime())?"Time unavailable":date.toLocaleString("en-GB",{dateStyle:"medium",timeStyle:"short",timeZone:"Europe/London"});};
export default function DriverJobTabs({jobs,offers,assigned,eligible,errors}:{jobs:Job[];offers:Offer[];assigned:Job[];eligible:boolean;errors:{jobs:boolean;offers:boolean;assigned:boolean}}){
 const [tab,setTab]=useState("New Jobs");
 const tabs=["New Jobs","My Offers","Active Jobs","Completed Jobs"];
 const active=assigned.filter(job=>["assigned","in_progress"].includes(job.status));
 const completed=assigned.filter(job=>job.status==="completed");
 const rows=tab==="New Jobs"?jobs:tab==="Active Jobs"?active:tab==="Completed Jobs"?completed:[];
 const failed=tab==="New Jobs"?errors.jobs:tab==="My Offers"?errors.offers:errors.assigned;
 return <section className="ss10-board" aria-label="Driver jobs">
  <div role="tablist" aria-label="Driver dashboard tabs" className="ss10-tabs">
   {tabs.map(label=><button key={label} type="button" role="tab" aria-selected={tab===label} tabIndex={tab===label?0:-1} className={tab===label?"active":""} onClick={()=>setTab(label)}>{label}</button>)}
  </div>
  <div role="tabpanel" className="ss10-panel" aria-label={tab}>
   {failed?<p role="alert">Unable to load records. Refresh and try again.</p>:tab==="My Offers"?(offers.length?offers.map(offer=><article className="ss10-job" key={offer.id}>
    <div className="ss10-job-top"><strong>My offer · £{Number(offer.offer_amount_gbp).toFixed(2)}</strong><span>{offer.status}</span></div>
    <p>ETA {offer.eta_minutes??"Unavailable"} minutes</p><small>{fmt(offer.created_at)}</small><Link href={"/driver/jobs/"+offer.job_id}>View Job</Link>
   </article>):<p>No offers submitted yet.</p>):rows.length?rows.map(job=><article className="ss10-job" key={job.id}>
    <div className="ss10-job-top"><strong>{job.recovery_type}</strong><span>{fmt(job.created_at)}</span></div>
    <p>{job.pickup_postcode}{job.destination_postcode?" → "+job.destination_postcode:""}</p>
    <p>{job.vehicle_type||"Vehicle not specified"} · {job.status} · {job.is_urgent?"Urgent":"Standard"}</p>
    <Link href={"/driver/jobs/"+job.id}>{tab==="New Jobs"?"View & Send Offer":"View Job"}</Link>
   </article>):<p>{tab==="New Jobs"&&!eligible?"Admin approval and active membership are required.":tab==="New Jobs"?"No eligible jobs available.":tab==="Active Jobs"?"No active assigned jobs.":"No completed jobs yet."}</p>}
  </div>
 </section>;
}
