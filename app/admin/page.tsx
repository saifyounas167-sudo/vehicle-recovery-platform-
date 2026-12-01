import AccountNavigation from "../components/account-navigation";
import DriverReviewList from "./drivers/driver-review-list";
import {requireRole} from "@/lib/auth";

export const dynamic="force-dynamic";

const modules=[
 ["Live recovery jobs","Monitor submitted, offered, assigned and in-progress jobs.","Monitor"],
 ["Pricing rules","Manage configurable pricing inputs without hard-coded business rules.","Configure"],
 ["Subscriptions","Review driver membership status. Billing and checkout remain disabled.","Read only"],
 ["Reports & disputes","Keep operational issues and marketplace activity visible.","Review"],
 ["Platform activity","Maintain a clear operational view for the marketplace.","Audit"]
];

export default async function AdminPage(){
 await requireRole("admin");
 return <main className="dashboard-shell">
  <header className="dashboard-header"><div className="container dashboard-nav"><div><p className="dashboard-kicker">Platform operations</p><h1>Admin dashboard</h1></div><div className="dashboard-account-actions"><AccountNavigation/><span className="badge dark">Protected area foundation</span></div></div></header>
  <section className="container dashboard-content">
   <div className="dashboard-grid">
    <div className="metric-card"><span className="metric-label">Driver approvals</span><strong className="metric-value">Review queue</strong><span className="badge">Admin controlled</span></div>
    <div className="metric-card"><span className="metric-label">Jobs</span><strong className="metric-value">Marketplace</strong><span className="badge dark">Operational view</span></div>
    <div className="metric-card"><span className="metric-label">Membership</span><strong className="metric-value">£39.99 / month</strong><span className="badge dark">Planned · billing off</span></div>
   </div>
   <DriverReviewList/>
   <div className="dashboard-card"><p className="dashboard-kicker">Operations</p><h2>Manage the marketplace from one design system.</h2><div className="module-grid">{modules.map(([title,description,action])=><article className="module-card" key={title}><div><strong>{title}</strong><p>{description}</p></div><span className="badge">{action}</span></article>)}</div></div>
  </section>
 </main>;
}
