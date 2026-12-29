import { useEffect,useMemo,useState } from "react";
import { Activity,ShieldCheck,Users,RefreshCw,FileText,Search } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import api from "../api/axios";
function Stat({icon:Icon,label,value,note}){return <div className="stat-card"><div className="stat-top"><span>{label}</span><div className="stat-icon"><Icon size={19}/></div></div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></div>;}
export default function AdminDashboard(){
 const [logs,setLogs]=useState([]);const [error,setError]=useState("");const [loading,setLoading]=useState(true);const [search,setSearch]=useState("");
 const load=async()=>{setLoading(true);try{const r=await api.get("/audit-logs/");setLogs(Array.isArray(r.data)?r.data:[]);setError("");}catch(e){setError(e.response?.data?.detail||"Unable to load audit logs. Ensure you are signed in as an administrator.");}finally{setLoading(false);}};
 useEffect(()=>{load();},[]);
 const actionData=useMemo(()=>{const counts={};logs.forEach(log=>{const key=log.action||"Other";counts[key]=(counts[key]||0)+1;});return Object.entries(counts).map(([action,count])=>({action,count})).slice(0,8);},[logs]);
 const filtered=logs.filter(log=>`${log.action} ${log.entity_type} ${log.details} ${log.user_id}`.toLowerCase().includes(search.toLowerCase()));
 const actors=new Set(logs.map(x=>x.user_id).filter(x=>x!==null&&x!==undefined));
 return <div className="dashboard-page">
  <div className="page-heading-row"><div><h1 className="page-title">Administration</h1><p className="page-subtitle">Monitor platform activity and review the audit trail.</p></div><button className="btn btn-muted" onClick={load}><RefreshCw size={15}/> Refresh logs</button></div>
  <div className="stats-grid"><Stat icon={Activity} label="Audit events loaded" value={logs.length} note="Latest records returned by API"/><Stat icon={ShieldCheck} label="Audit monitoring" value="Active" note="System activity visibility"/><Stat icon={Users} label="Unique actors" value={actors.size} note="Users in returned audit records"/><Stat icon={FileText} label="Log window" value="Latest 100" note="Based on backend endpoint"/></div>
  {error&&<div className="notice error">{error}</div>}
  <div className="content-grid"><section className="panel"><div className="panel-header"><h2>Activity by action</h2></div><div className="panel-body chart-panel">{actionData.length?<ResponsiveContainer width="100%" height={240}><BarChart data={actionData} margin={{left:0,right:12}}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="action" tick={{fontSize:10}}/><YAxis allowDecimals={false}/><Tooltip/><Bar dataKey="count" name="Events" fill="#315efb" radius={[6,6,0,0]}/></BarChart></ResponsiveContainer>:<div className="empty-state">No audit events available for analytics.</div>}</div></section>
   <section className="panel"><div className="panel-header"><h2>Security posture</h2></div><div className="panel-body security-summary"><div><ShieldCheck size={20}/><span>Role-based access control</span><strong>Enabled</strong></div><div><Activity size={20}/><span>Audit event visibility</span><strong>Enabled</strong></div><p>These indicators reflect the configured application features, not a live security scan.</p></div></section></div>
  <section className="panel"><div className="panel-header request-table-toolbar"><h2>Recent audit activity</h2><div className="table-tools"><div className="table-search"><Search size={15}/><input placeholder="Search audit records..." value={search} onChange={e=>setSearch(e.target.value)}/></div><span className="page-subtitle">{loading?"Loading...":`${filtered.length} events`}</span></div></div>
   {loading?<div className="empty-state">Loading audit records...</div>:filtered.length===0?<div className="empty-state">No matching audit events.</div>:<div className="table-wrap"><table className="data-table"><thead><tr><th>Action</th><th>Entity</th><th>User</th><th>Details</th><th>Date</th></tr></thead><tbody>{filtered.map(log=><tr key={log.id}><td><strong>{log.action}</strong></td><td>{log.entity_type}{log.entity_id?` #${log.entity_id}`:""}</td><td>{log.user_id??"System"}</td><td>{log.details||"—"}</td><td>{log.created_at?new Date(log.created_at).toLocaleString():"—"}</td></tr>)}</tbody></table></div>}
  </section>
 </div>;
}
