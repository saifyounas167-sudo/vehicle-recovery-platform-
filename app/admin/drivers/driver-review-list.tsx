"use client";
import {useCallback,useEffect,useState} from "react";
type Driver={id:string;company_name:string|null;truck_type:string|null;coverage_postcode:string|null;coverage_radius_miles:number|null;services:string[];approval_status:string;account?:{full_name:string|null;email:string|null;phone:string|null}|null;documents:{id:string;type:string}[]};
export default function DriverReviewList(){
 const [drivers,setDrivers]=useState<Driver[]>([]),[loading,setLoading]=useState(true),[notice,setNotice]=useState(""),[confirmed,setConfirmed]=useState<Record<string,boolean>>({}),[busy,setBusy]=useState("");
 const reload=useCallback(async()=>{setLoading(true);try{const response=await fetch("/api/admin/drivers",{cache:"no-store"}),data=await response.json();if(!response.ok)throw Error(data.error||"Review unavailable");setDrivers(data.drivers||[]);setNotice("");}catch(error){setNotice(error instanceof Error?error.message:"Review unavailable");}finally{setLoading(false)}},[]);
 useEffect(()=>{void reload()},[reload]);
 async function view(id:string){setNotice("");try{const response=await fetch("/api/admin/drivers/document-access?documentId="+encodeURIComponent(id),{cache:"no-store"}),data=await response.json();if(!response.ok)throw Error(data.error||"Document unavailable");const opened=window.open(data.url,"_blank","noopener,noreferrer");if(!opened)setNotice("Allow pop-ups to view this private document.");}catch(error){setNotice(error instanceof Error?error.message:"Unable to open document");}}
 async function decide(id:string,status:"approved"|"rejected"|"suspended"){if(busy)return;if(status==="approved"&&!confirmed[id])return;setBusy(id);setNotice("");try{const response=await fetch("/api/admin/drivers",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({driverId:id,status,reviewConfirmed:confirmed[id]===true})}),data=await response.json();if(!response.ok)throw Error(data.error||"Review failed");await reload();setNotice("Driver approval status updated.");}catch(error){setNotice(error instanceof Error?error.message:"Update failed");}finally{setBusy("");}}
 return <section className="dashboard-card"><div className="dashboard-card-heading"><div><p className="dashboard-kicker">Verification queue</p><h2>Driver verification applications</h2></div><button type="button" className="button secondary" onClick={()=>void reload()} disabled={loading}>Refresh</button></div>
  {loading&&<p role="status">Loading driver applications…</p>}{!loading&&drivers.length===0&&<p>No applications have been submitted yet.</p>}
  {drivers.map(driver=><article key={driver.id} className="dashboard-card nested-card">
   <h3>{driver.company_name||driver.account?.full_name||"Independent recovery applicant"}</h3>
   <p>{driver.account?.full_name||"Name unavailable"} · {driver.account?.email||"Email unavailable"} · {driver.account?.phone||"Phone unavailable"}</p>
   <p>Status: <strong>{driver.approval_status}</strong> · {driver.truck_type||"Truck details pending"}</p>
   <p>Coverage: {driver.coverage_postcode||"Not provided"} {driver.coverage_radius_miles!=null?"· "+driver.coverage_radius_miles+" miles":""}</p>
   <p>Services: {driver.services?.join(", ")||"Not provided"}</p>
   <p>Private verification documents:</p>
   {!driver.documents?.length?<p>No verification documents uploaded.</p>:<div className="row-actions">{driver.documents.map(document=><button key={document.id} type="button" className="button secondary" onClick={()=>void view(document.id)}>Review {document.type.replace("_"," ")}</button>)}</div>}
   {["pending","rejected"].includes(driver.approval_status)&&<label className="uk-admin-confirm"><input type="checkbox" checked={confirmed[driver.id]===true} onChange={event=>setConfirmed(current=>({...current,[driver.id]:event.target.checked}))}/>I have personally reviewed the required identification and insurance documents.</label>}
   <div className="row-actions">
    <button type="button" className="button primary" disabled={busy===driver.id||!confirmed[driver.id]||!["pending","rejected"].includes(driver.approval_status)} onClick={()=>void decide(driver.id,"approved")}>Approve driver</button>
    <button type="button" className="button secondary" disabled={busy===driver.id||!["pending","approved"].includes(driver.approval_status)} onClick={()=>void decide(driver.id,"rejected")}>Reject</button>
    <button type="button" className="button secondary" disabled={busy===driver.id||driver.approval_status!=="approved"} onClick={()=>void decide(driver.id,"suspended")}>Suspend</button>
   </div>
  </article>)}
  {notice&&<p role="status">{notice}</p>}
 </section>;
}
