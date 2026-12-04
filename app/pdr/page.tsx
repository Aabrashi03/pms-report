"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { PdrForm } from "@/components/pdr-form";
import { MidYearReviewForm } from "@/components/mid-year-review-form";
import Link from "next/link";
import { getActiveCycleDashboard, type DashboardRow, type StaffRecord } from "@/lib/data/client";
import { getCompanyAccess, type CompanyAccess } from "@/lib/data/team";
import { effectivePdrRole } from "@/lib/role-navigation";
import { createClient } from "@/lib/supabase/client";
import styles from "./review-choice.module.css";

const previewStaff: StaffRecord = { id:"preview", employee_id:"", full_name:"Employee name", email:null, position:"Position", department:"Division / Department", category:"Category", manager_email:"reviewing.manager@selangorproperties.com.my", hod_name:"Head of Department", head_of_division:"Head of Division", is_manager:false, is_confirmation_staff:true };

export default function PdrPage() {
  const [requested,setRequested]=useState<string|null>(null);
  const [reviewType,setReviewType]=useState<"mid-year"|"year-end"|null>(null);
  const [rows,setRows]=useState<DashboardRow[]>([]); const [cycle,setCycle]=useState("2026 Year-End Performance and Development Review"); const [access,setAccess]=useState<CompanyAccess|null>(null); const [userEmail,setUserEmail]=useState(""); const [loading,setLoading]=useState(true); const [error,setError]=useState("");
  useEffect(()=>{const params=new URLSearchParams(window.location.search);setRequested(params.get("submission"));const requestedReview=params.get("review");setReviewType(requestedReview==="mid-year"||requestedReview==="year-end"?requestedReview:null);Promise.all([getActiveCycleDashboard(),getCompanyAccess(),createClient().auth.getUser()]).then(([result,companyAccess,authResult])=>{setRows(result.rows);setAccess(companyAccess);setUserEmail(authResult.data.user?.email?.toLowerCase()||"");if(result.cycle?.name&&result.rows.length)setCycle(result.cycle.name);}).catch(e=>setError(e instanceof Error?e.message:"Could not load the PDR form.")).finally(()=>setLoading(false));},[]);
  const selected=requested?rows.find(row=>row.id===requested):rows.find(row=>row.staff.email?.toLowerCase()===userEmail)||(access?.role==="employee"?rows[0]:undefined);
  const formAccessRole=effectivePdrRole(access?.role,userEmail,selected?.staff.email);
  const isOwnForm=!!userEmail&&selected?.staff.email?.trim().toLowerCase()===userEmail;
  const selectionHref=(type:"mid-year"|"year-end")=>`/pdr?review=${type}${selected?`&submission=${selected.id}`:""}`;
  return <AppShell title="Performance and Development Review" subtitle={reviewType==="mid-year"?"SPSB mid-year development discussion":reviewType==="year-end"?"SPSB year-end appraisal form":"Select the review you want to complete"}>
    {loading?<div className="state-card" role="status">Loading PDR form…</div>:<>
      {error&&<p className="pdr-message">{error} A complete form preview is shown below.</p>}
      {!rows.length&&<p className="pdr-message">Form preview. HR must create and activate the 2026 cycle to assign a saveable copy to each employee.</p>}
      {rows.length>0&&!selected&&<p className="pdr-message">Your email is not matched to an employee record. Open an employee from the dashboard, or update the employee email in Employees.</p>}
      {!reviewType?<section className={styles.chooser}><p className={styles.intro}>Choose the review to complete. Mid-Year is a discussion-focused check-in with no performance rating. Year-End continues to use the existing appraisal form and workflow.</p><div className={styles.grid}><article className={`${styles.card} ${styles.midYear}`}><span>Discussion only</span><h2>Mid-Year Review</h2><p>For the employee and superior to discuss progress, challenges, expectations, KPIs and development needs for the second half of the year.</p><ul><li>No performance rating</li><li>Employee and superior acknowledgement</li><li>Separate from the Year-End appraisal</li></ul><Link href={selectionHref("mid-year")}>Start Mid-Year Review</Link></article><article className={`${styles.card} ${styles.yearEnd}`}><span>Existing workflow</span><h2>Year-End Review</h2><p>Continue the current SPSB Year-End Performance and Development Review without any changes to its form, scoring or approval route.</p><ul><li>Existing Year-End sections and ratings</li><li>Existing manager and approval workflow</li><li>Existing report and export functions</li></ul><Link href={selectionHref("year-end")}>Open Year-End Review</Link></article></div></section>:<><div className={styles.switch}><span>Selected: <strong>{reviewType==="mid-year"?"Mid-Year Review":"Year-End Review"}</strong></span><Link href={selected?`/pdr?submission=${selected.id}`:"/pdr"}>Choose a different review</Link></div>{reviewType==="mid-year"?<MidYearReviewForm row={selected} cycleName={cycle} previewStaff={previewStaff} accessRole={formAccessRole} isOwnForm={isOwnForm}/>:<PdrForm row={selected} cycleName={cycle} previewStaff={previewStaff} accessRole={formAccessRole} isOwnForm={isOwnForm}/>}</>}
    </>}
  </AppShell>;
}
