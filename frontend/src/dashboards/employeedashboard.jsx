import { useEffect, useMemo, useState } from "react";
import { FilePlus2, Clock3, CheckCircle2, XCircle, Inbox, Search, RefreshCw } from "lucide-react";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from "recharts";
import api from "../api/axios";

const pretty = s => String(s || "pending").replaceAll("_", " ");
const dateText = d => d ? new Date(d).toLocaleDateString() : "—";
const COLORS = ["#e6a23c", "#16a36a", "#dc5353"];
function Stat({ icon: Icon, label, value, note }) { return <div className="stat-card"><div className="stat-top"><span>{label}</span><div className="stat-icon"><Icon size={19}/></div></div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></div>; }
function StatusTimeline({ status }) { const steps = ["pending", "approved"]; const rejected = status === "rejected"; return <div className="status-timeline"><div className={`timeline-step done`}><span>1</span><small>Submitted</small></div><div className={`timeline-line ${status !== "pending" ? "done" : ""}`}/><div className={`timeline-step ${status !== "pending" ? "done" : "current"} ${rejected ? "rejected-step" : ""}`}><span>{rejected ? "×" : status === "approved" ? "✓" : "2"}</span><small>{rejected ? "Rejected" : status === "approved" ? "Approved" : "In review"}</small></div></div>; }
export default function EmployeeDashboard() {
 const [requests,setRequests]=useState([]); const [title,setTitle]=useState(""); const [type,setType]=useState("leave"); const [description,setDescription]=useState(""); const [message,setMessage]=useState(""); const [error,setError]=useState(""); const [loading,setLoading]=useState(false); const [filter,setFilter]=useState("all"); const [search,setSearch]=useState("");
 const loadRequests=async()=>{try{const r=await api.get("/workflows/my-requests");setRequests(Array.isArray(r.data)?r.data:[]);setError("");}catch(e){setError(e.response?.data?.detail||"Unable to load requests.");}};
 useEffect(()=>{loadRequests();},[]);
 const submit=async e=>{e.preventDefault();setLoading(true);setMessage("");setError("");try{await api.post("/workflows/",{title,request_type:type,description});setTitle("");setDescription("");setMessage("Your request has been submitted successfully.");await loadRequests();}catch(e){setError(e.response?.data?.detail||"Request submission failed.");}finally{setLoading(false);}};
 const pending=requests.filter(r=>r.status==="pending").length, approved=requests.filter(r=>r.status==="approved").length, rejected=requests.filter(r=>r.status==="rejected").length;
 const chartData=[{name:"Pending",value:pending},{name:"Approved",value:approved},{name:"Rejected",value:rejected}].filter(x=>x.value>0);
 const filtered=useMemo(()=>requests.filter(r=>(filter==="all"||r.status===filter)&&(`${r.title} ${r.request_type} ${r.id}`).toLowerCase().includes(search.toLowerCase())),[requests,filter,search]);
 return <div className="dashboard-page">
  <div className="page-heading-row"><div><h1 className="page-title">My workspace</h1><p className="page-subtitle">Create requests, monitor decisions and track progress.</p></div><button className="btn btn-muted" onClick={loadRequests}><RefreshCw size={15}/> Refresh data</button></div>
  <div className="stats-grid"><Stat icon={Inbox} label="Total requests" value={requests.length} note="All requests submitted"/><Stat icon={Clock3} label="Pending" value={pending} note="Awaiting a decision"/><Stat icon={CheckCircle2} label="Approved" value={approved} note="Successfully approved"/><Stat icon={XCircle} label="Rejected" value={rejected} note="Not approved"/></div>
  <div className="content-grid">
   <section className="panel"><div className="panel-header"><h2>Submit a new request</h2><FilePlus2 size={18} color="#315efb"/></div><div className="panel-body"><form onSubmit={submit} className="form-grid">
    <div className="form-field full"><label>Request title</label><input value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Annual leave request" minLength={3} required/></div>
    <div className="form-field full"><label>Request category</label><select value={type} onChange={e=>setType(e.target.value)}><option value="leave">Leave</option><option value="reimbursement">Reimbursement</option><option value="equipment">Equipment</option></select></div>
    <div className="form-field full"><label>Description</label><textarea value={description} onChange={e=>setDescription(e.target.value)} placeholder="Provide details needed to review your request..." minLength={5} required/></div>
    {error&&<div className="form-field full"><div className="notice error">{error}</div></div>}{message&&<div className="form-field full"><div className="notice success">{message}</div></div>}
    <div className="form-field full"><button className="btn btn-primary" disabled={loading}><FilePlus2 size={16}/>{loading?"Submitting...":"Submit request"}</button></div>
   </form></div></section>
   <section className="panel"><div className="panel-header"><h2>Request overview</h2><span className="page-subtitle">Live from your requests</span></div><div className="panel-body chart-panel">{chartData.length?<ResponsiveContainer width="100%" height={220}><PieChart><Pie data={chartData} dataKey="value" nameKey="name" cx="50%" cy="48%" innerRadius={55} outerRadius={82} paddingAngle={4}>{chartData.map((entry,i)=><Cell key={entry.name} fill={COLORS[["Pending","Approved","Rejected"].indexOf(entry.name)]}/>)}</Pie><Tooltip/><Legend verticalAlign="bottom" height={30}/></PieChart></ResponsiveContainer>:<div className="empty-state">Submit your first request to see your statistics.</div>}</div></section>
  </div>
  <section className="panel"><div className="panel-header request-table-toolbar"><h2>Request tracking</h2><div className="table-tools"><div className="table-search"><Search size={15}/><input placeholder="Search requests..." value={search} onChange={e=>setSearch(e.target.value)}/></div><select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All statuses</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option></select></div></div>
   {filtered.length===0?<div className="empty-state">No matching requests found.</div>:<div className="request-tracking-list">{filtered.map(r=><article className="tracking-card" key={r.id}><div className="tracking-main"><div><h3>{r.title}</h3><p>Request #{r.id} · {pretty(r.request_type)} · Submitted {dateText(r.created_at)}</p></div><span className={`status ${r.status}`}>{pretty(r.status)}</span></div><StatusTimeline status={r.status}/><div className="tracking-description">{r.description||"No description provided."}</div></article>)}</div>}
  </section>
 </div>;
}
