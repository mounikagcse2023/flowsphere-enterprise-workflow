import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Workflow, ShieldCheck, ArrowRight, UserPlus, LogIn } from "lucide-react";
import api from "../api/axios";

export default function Login() {
  const [mode, setMode] = useState("login");
  const [selectedRole, setSelectedRole] = useState("Employee");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [departmentId, setDepartmentId] = useState("1");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const destinationFor = (roleId) => roleId === 1 ? "/admin" : roleId === 2 ? "/manager" : "/employee";

  const handleLogin = async (e) => {
    e.preventDefault(); setError(""); setNotice(""); setLoading(true);
    try {
      const formData = new URLSearchParams();
      formData.append("username", email); formData.append("password", password);
      const response = await api.post("/auth/login", formData, { headers: { "Content-Type": "application/x-www-form-urlencoded" } });
      localStorage.setItem("access_token", response.data.access_token);
      const profile = await api.get("/auth/me");
      const user = profile.data;
      const actualRole = user.role_id === 1 ? "Admin" : user.role_id === 2 ? "Manager" : "Employee";
      if (selectedRole !== actualRole) {
        localStorage.removeItem("access_token");
        throw new Error(`This account has the ${actualRole} role. Choose ${actualRole} login.`);
      }
      localStorage.setItem("user", JSON.stringify(user));
      navigate(destinationFor(user.role_id), { replace: true });
    } catch (err) {
      localStorage.removeItem("access_token"); localStorage.removeItem("user");
      setError(err.response?.data?.detail || err.message || "Unable to sign in. Check your credentials.");
    } finally { setLoading(false); }
  };

  const handleRegister = async (e) => {
    e.preventDefault(); setError(""); setNotice(""); setLoading(true);
    try {
      await api.post("/auth/register", {
        full_name: fullName.trim(), email: email.trim(), password,
        department_id: Number(departmentId)
      });
      setMode("login"); setSelectedRole("Employee"); setPassword("");
      setNotice("Employee account created. You can now sign in.");
    } catch (err) {
      setError(err.response?.data?.detail || "Registration failed. Check the department ID and account details.");
    } finally { setLoading(false); }
  };

  return <div className="login-screen">
    <section className="login-visual">
      <div className="login-brand"><div className="login-brand-mark"><Workflow size={23}/></div>FlowSphere</div>
      <div className="login-hero"><h1>Workflows that move your business forward.</h1><p>A centralized workspace for requests, approvals and operational visibility — built for secure, accountable teams.</p></div>
      <div className="login-foot"><ShieldCheck size={14} style={{verticalAlign:"middle",marginRight:7}}/>Secure role-based workspace</div>
    </section>
    <section className="login-form-side"><form className="login-form" onSubmit={mode === "login" ? handleLogin : handleRegister}>
      <div className="auth-tabs">
        <button type="button" className={mode === "login" ? "auth-tab active" : "auth-tab"} onClick={() => {setMode("login");setError("");setNotice("");}}><LogIn size={16}/> Sign in</button>
        <button type="button" className={mode === "register" ? "auth-tab active" : "auth-tab"} onClick={() => {setMode("register");setError("");setNotice("");}}><UserPlus size={16}/> Register</button>
      </div>
      <h2>{mode === "login" ? "Welcome back" : "Create employee account"}</h2>
      <p>{mode === "login" ? "Choose your workspace role and sign in." : "Register as an employee to get started."}</p>
      {mode === "login" ? <div className="login-field"><label>Sign in as</label><div className="role-choice"><button type="button" className={selectedRole === "Employee" ? "role-choice-btn selected" : "role-choice-btn"} onClick={() => setSelectedRole("Employee")}>Employee</button><button type="button" className={selectedRole === "Manager" ? "role-choice-btn selected" : "role-choice-btn"} onClick={() => setSelectedRole("Manager")}>Manager</button><button type="button" className={selectedRole === "Admin" ? "role-choice-btn selected" : "role-choice-btn"} onClick={() => setSelectedRole("Admin")}>Admin</button></div></div> : <>
        <div className="login-field"><label htmlFor="fullName">Full name</label><input id="fullName" value={fullName} onChange={e=>setFullName(e.target.value)} placeholder="Your full name" required minLength={2}/></div>
        <div className="login-field"><label htmlFor="departmentId">Department ID</label><input id="departmentId" type="number" min="1" value={departmentId} onChange={e=>setDepartmentId(e.target.value)} required/><small>Enter the department ID configured by your organization.</small></div>
      </>}
      <div className="login-field"><label htmlFor="email">Work email</label><input id="email" type="email" placeholder="you@company.com" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="username" required/></div>
      <div className="login-field"><label htmlFor="password">Password</label><input id="password" type="password" placeholder={mode === "register" ? "At least 12 characters" : "Enter your password"} value={password} onChange={e=>setPassword(e.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={mode === "register" ? 12 : 1} required/></div>
      {error&&<div className="notice error">{error}</div>}{notice&&<div className="notice success">{notice}</div>}
      <button className="btn btn-primary" type="submit" disabled={loading}>{loading ? (mode === "login" ? "Signing in..." : "Creating account...") : <>{mode === "login" ? "Sign in" : "Create account"} <ArrowRight size={16}/></>}</button>
      <div className="login-hint">{mode === "login" ? "Manager access is assigned by an administrator." : "New self-registered accounts receive the Employee role."}</div>
    </form></section>
  </div>;
}
