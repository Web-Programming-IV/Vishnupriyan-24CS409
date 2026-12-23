import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { request, getToken } from "./api";

const blankLogin = { email: "", password: "" };
function App() {
  const [user, setUser] = useState(null);
  const [login, setLogin] = useState(blankLogin);
  const [registering, setRegistering] = useState(false);
  const [name, setName] = useState("");
  const [tasks, setTasks] = useState([]);
  const [reports, setReports] = useState([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [taskForm, setTaskForm] = useState({ title: "", description: "", location: "", priority: "Medium" });
  const [reportForm, setReportForm] = useState({ task: "", findings: "", recommendations: "" });

  async function loadData() {
    try {
      const [t, r] = await Promise.all([request("/tasks"), request("/reports")]);
      setTasks(t); setReports(r);
    } catch (e) { setError(e.message); }
  }
  useEffect(() => {
    if (!getToken()) return;
    request("/auth/me").then(({ user: current }) => setUser(current)).catch(() => localStorage.removeItem("inspetto_token"));
  }, []);
  useEffect(() => { if (user) loadData(); }, [user]);
  useEffect(() => {
    if (!user) return;
    const socket = io("http://localhost:5000");
    ["task:created", "task:updated", "report:submitted", "report:reviewed"].forEach(event => socket.on(event, () => {
      setNotice("Inspection information updated in real time."); loadData();
    }));
    return () => socket.disconnect();
  }, [user]);

  async function authenticate(e) {
    e.preventDefault(); setError(""); setNotice("");
    try {
      const path = registering ? "/auth/register" : "/auth/login";
      const payload = registering ? { name, ...login } : login;
      const result = await request(path, { method: "POST", body: JSON.stringify(payload) });
      localStorage.setItem("inspetto_token", result.token); setUser(result.user);
    } catch (e) { setError(e.message); }
  }
  function logout() { localStorage.removeItem("inspetto_token"); setUser(null); setTasks([]); setReports([]); }
  async function createTask(e) {
    e.preventDefault(); setError("");
    try { await request("/tasks", { method: "POST", body: JSON.stringify(taskForm) }); setTaskForm({ title:"", description:"", location:"", priority:"Medium" }); setNotice("Inspection task created."); loadData(); }
    catch (e) { setError(e.message); }
  }
  async function updateStatus(id, status) {
    try { await request(`/tasks/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }); loadData(); }
    catch (e) { setError(e.message); }
  }
  async function submitReport(e) {
    e.preventDefault(); setError("");
    try { await request("/reports", { method: "POST", body: JSON.stringify(reportForm) }); setReportForm({ task:"", findings:"", recommendations:"" }); setNotice("Inspection report submitted for HOD review."); loadData(); }
    catch (e) { setError(e.message); }
  }
  async function review(id, status) {
    try { await request(`/reports/${id}/review`, { method: "PATCH", body: JSON.stringify({ status }) }); setNotice(`Report ${status.toLowerCase()}.`); loadData(); }
    catch (e) { setError(e.message); }
  }

  if (!user) return <main className="auth-wrap"><section className="auth-card">
    <div className="brand-mark">I</div><p className="eyebrow">FIELD VISIT INSPECTION MANAGEMENT</p><h1>Welcome to Inspetto</h1>
    <p className="muted">A centralized workspace for inspection tasks and reports.</p>
    <form onSubmit={authenticate} className="form">
      {registering && <label>Full name<input required minLength="2" value={name} onChange={e=>setName(e.target.value)} placeholder="Your name"/></label>}
      <label>Email<input type="email" required value={login.email} onChange={e=>setLogin({...login,email:e.target.value})} placeholder="name@example.com"/></label>
      <label>Password<input type="password" required minLength="8" value={login.password} onChange={e=>setLogin({...login,password:e.target.value})} placeholder="At least 8 characters"/></label>
      {error && <p className="error">{error}</p>}
      <button className="primary">{registering ? "Create officer account" : "Sign in"}</button>
    </form>
    <button className="link-button" onClick={()=>{setRegistering(!registering);setError("");}}>{registering ? "Already registered? Sign in" : "New field officer? Create account"}</button>
  </section></main>;

  const isHod = user.role === "hod";
  const isOfficer = user.role === "officer";
  const isCollector = user.role === "collector";
  return <div className="app-shell">
    <aside className="sidebar"><div className="brand"><span className="brand-mark small">I</span><b>inspetto</b></div>
      <div className="side-label">WORKSPACE</div><div className="nav-item active">▦ &nbsp; Overview</div><div className="nav-item">◷ &nbsp; Inspections</div><div className="nav-item">▤ &nbsp; Reports</div>
      <div className="side-bottom"><div className="avatar">{user.name?.[0]?.toUpperCase()}</div><div><b>{user.name}</b><small>{user.role}</small></div><button title="Sign out" onClick={logout}>↗</button></div>
    </aside>
    <main className="main"><header className="topbar"><div><span className="eyebrow">INSPECTION WORKSPACE</span><h1>Overview</h1></div><div className="user-chip"><span className="online-dot"></span>{user.name} <span className="role-tag">{user.role}</span></div></header>
      {error && <div className="alert error">{error}</div>}{notice && <div className="alert success">{notice}</div>}
      <section className="welcome"><div><p className="eyebrow">GOOD DAY</p><h2>Hello, {user.name.split(" ")[0]} 👋</h2><p>Here is the current status of your field inspection activities.</p></div><div className="welcome-icon">⌖</div></section>
      <section className="stats">
        <article className="stat"><span>Total inspections</span><strong>{tasks.length}</strong><small>Tasks visible to your role</small></article>
        <article className="stat"><span>In progress</span><strong>{tasks.filter(t=>t.status==="In Progress").length}</strong><small>Active field visits</small></article>
        <article className="stat"><span>Pending review</span><strong>{reports.filter(r=>r.status==="Pending Approval").length}</strong><small>Reports awaiting HOD</small></article>
        <article className="stat"><span>Approved reports</span><strong>{reports.filter(r=>r.status==="Approved").length}</strong><small>Verified submissions</small></article>
      </section>
      {isHod && <section className="panel"><div className="panel-head"><div><p className="eyebrow">TASK MANAGEMENT</p><h3>Create inspection task</h3></div></div>
        <form className="task-form" onSubmit={createTask}><input required placeholder="Task title" value={taskForm.title} onChange={e=>setTaskForm({...taskForm,title:e.target.value})}/><input required placeholder="Inspection location" value={taskForm.location} onChange={e=>setTaskForm({...taskForm,location:e.target.value})}/><select value={taskForm.priority} onChange={e=>setTaskForm({...taskForm,priority:e.target.value})}><option>Low</option><option>Medium</option><option>High</option></select><input placeholder="Description" value={taskForm.description} onChange={e=>setTaskForm({...taskForm,description:e.target.value})}/><button className="primary">Create task</button></form>
        <p className="hint">Assign an officer by setting the assignedTo user ID through the API or MongoDB for this lab starter.</p>
      </section>}
      <section className="content-grid"><div className="panel"><div className="panel-head"><div><p className="eyebrow">FIELD OPERATIONS</p><h3>Inspection tasks</h3></div><span className="count">{tasks.length} records</span></div>
        {tasks.length===0 ? <div className="empty">No inspection tasks yet.<small>Tasks assigned to you will appear here.</small></div> : <div className="task-list">{tasks.map(t=><article className="task" key={t._id}><div className="task-symbol">⌖</div><div className="task-info"><b>{t.title}</b><span>{t.location} · {t.priority} priority</span><small>{t.description}</small></div><div className="task-actions"><span className={`status ${t.status.toLowerCase().replaceAll(" ","-")}`}>{t.status}</span>{isOfficer && ["Assigned","Accepted","In Progress"].includes(t.status) && <select value={t.status} onChange={e=>updateStatus(t._id,e.target.value)}><option>Assigned</option><option>Accepted</option><option>In Progress</option><option>Completed</option></select>}</div></article>)}</div>}
      </div>
      <div className="panel"><div className="panel-head"><div><p className="eyebrow">REPORTING</p><h3>Inspection reports</h3></div></div>
        {isOfficer && <form className="report-form" onSubmit={submitReport}><label>Task<select required value={reportForm.task} onChange={e=>setReportForm({...reportForm,task:e.target.value})}><option value="">Select assigned task</option>{tasks.map(t=><option value={t._id} key={t._id}>{t.title}</option>)}</select></label><label>Findings<textarea required minLength="10" value={reportForm.findings} onChange={e=>setReportForm({...reportForm,findings:e.target.value})} placeholder="Describe inspection observations (minimum 10 characters)"/></label><label>Recommendations<textarea value={reportForm.recommendations} onChange={e=>setReportForm({...reportForm,recommendations:e.target.value})} placeholder="Recommended action (optional)"/></label><button className="primary" disabled={!reportForm.task}>Submit report</button></form>}
        {reports.length===0 ? <div className="empty">No reports submitted.<small>Submitted inspection reports will be listed here.</small></div> : <div className="report-list">{reports.map(r=><article className="report" key={r._id}><div><b>{r.task?.title || "Inspection report"}</b><p>{r.findings}</p><small>{r.officer?.name || "Field Officer"}</small></div><div className="review-actions"><span className={`status ${r.status.toLowerCase().replaceAll(" ","-")}`}>{r.status}</span>{isHod && r.status==="Pending Approval" && <><button onClick={()=>review(r._id,"Approved")}>Approve</button><button className="reject" onClick={()=>review(r._id,"Rejected")}>Reject</button></>}</div></article>)}</div>}
      </div></section>
      {isCollector && <p className="hint">Collector view: summary metrics and all inspection reports are available for monitoring.</p>}
      <footer>INSPETTO · FIELD VISIT INSPECTION MANAGEMENT SYSTEM <span>Built with MERN Stack</span></footer>
    </main>
  </div>;
}
export default App;
