import { NavLink } from "react-router-dom";
import { LayoutDashboard, ClipboardList, CheckCircle2, ShieldCheck, Workflow, LogOut } from "lucide-react";
import "./sidebar.css";

const menus = {
  Employee: [{ label:"Dashboard", path:"/employee", icon:LayoutDashboard }, { label:"My Requests", path:"/employee", icon:ClipboardList }],
  Manager: [{ label:"Dashboard", path:"/manager", icon:LayoutDashboard }, { label:"Approvals", path:"/manager", icon:CheckCircle2 }],
  Admin: [{ label:"Dashboard", path:"/admin", icon:LayoutDashboard }, { label:"Audit Logs", path:"/admin", icon:ShieldCheck }]
};

export default function Sidebar({ role="Employee", onLogout }) {
  const items = menus[role] || menus.Employee;
  return <aside className="sidebar">
    <div className="sidebar-brand"><div className="brand-icon"><Workflow size={22}/></div><div><h2>FlowSphere</h2><span>Enterprise Platform</span></div></div>
    <div className="sidebar-label">WORKSPACE</div>
    <nav className="sidebar-nav">{items.map((item,i)=>{const Icon=item.icon;return <NavLink key={i} to={item.path} end className={({isActive})=>`sidebar-link ${isActive?"active":""}`}><Icon size={18}/><span>{item.label}</span></NavLink>;})}</nav>
    <div className="sidebar-bottom">
      <div className="sidebar-role"><div className="sidebar-avatar">{role.charAt(0)}</div><div><strong>{role}</strong><span>Workspace access</span></div></div>
      <button className="sidebar-logout" onClick={onLogout}><LogOut size={17}/> Sign out</button>
    </div>
  </aside>;
}
