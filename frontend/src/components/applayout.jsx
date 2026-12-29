import { Bell, Search } from "lucide-react";
import Sidebar from "./sidebar";
import "./applayout.css";

export default function AppLayout({ children, user, role, onLogout }) {
  const displayName = user?.full_name || user?.email || "User";
  return <div className="app-layout">
    <Sidebar role={role} onLogout={onLogout}/>
    <div className="app-main">
      <header className="topbar">
        <div className="topbar-search"><Search size={17}/><span>Enterprise workspace</span></div>
        <div className="topbar-actions">
          <div className="topbar-icon-wrap"><Bell size={18}/></div>
          <div className="topbar-user"><div className="topbar-avatar">{displayName.charAt(0).toUpperCase()}</div><div><strong>{displayName}</strong><span>{role}</span></div></div>
        </div>
      </header>
      <main className="workspace-content">{children}</main>
      <footer className="workspace-footer">FlowSphere · Enterprise Workflow Platform</footer>
    </div>
  </div>;
}
