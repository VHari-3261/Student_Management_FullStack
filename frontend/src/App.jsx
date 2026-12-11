import React, { useEffect, useMemo, useState } from 'react'
import {
  LayoutDashboard, Users, BookOpen, CalendarCheck, ChartNoAxesCombined,
  Settings, Search, Bell, Plus, Download, MoreHorizontal, Pencil, Trash2,
  ArrowUpRight, ArrowDownRight, GraduationCap, UserRoundCheck, CircleDollarSign,
  Clock3, X, Menu, ChevronDown, Filter, RefreshCw, CheckCircle2, AlertCircle
} from 'lucide-react'
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'
const initialStudents = [
  { id: 101, name: 'Aarav Sharma', email: 'aarav@example.com', course: 'Computer Science', yearLevel: '3rd Year', status: 'ACTIVE', enrollmentDate: '2024-06-15' },
  { id: 102, name: 'Diya Reddy', email: 'diya@example.com', course: 'Data Science', yearLevel: '2nd Year', status: 'ACTIVE', enrollmentDate: '2025-06-15' },
  { id: 103, name: 'Rohan Kumar', email: 'rohan@example.com', course: 'Electronics', yearLevel: '4th Year', status: 'GRADUATED', enrollmentDate: '2022-06-15' },
  { id: 104, name: 'Meera Patel', email: 'meera@example.com', course: 'Computer Science', yearLevel: '1st Year', status: 'INACTIVE', enrollmentDate: '2026-06-15' },
  { id: 105, name: 'Arjun Nair', email: 'arjun@example.com', course: 'Mechanical', yearLevel: '3rd Year', status: 'ACTIVE', enrollmentDate: '2024-06-15' }
]
const nav = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Students', icon: Users },
  { label: 'Courses', icon: BookOpen },
  { label: 'Attendance', icon: CalendarCheck },
  { label: 'Reports', icon: ChartNoAxesCombined }
]
const chartData = [
  { month: 'Jan', students: 340 }, { month: 'Feb', students: 390 }, { month: 'Mar', students: 420 },
  { month: 'Apr', students: 460 }, { month: 'May', students: 510 }, { month: 'Jun', students: 560 },
  { month: 'Jul', students: 610 }, { month: 'Aug', students: 650 }, { month: 'Sep', students: 710 },
  { month: 'Oct', students: 760 }, { month: 'Nov', students: 820 }, { month: 'Dec', students: 890 }
]
const courses = [
  { name: 'Computer Science', code: 'CS-101', students: 248, progress: 82, color: '#6759e8' },
  { name: 'Data Science', code: 'DS-204', students: 186, progress: 68, color: '#20b8a6' },
  { name: 'Electronics', code: 'EC-110', students: 142, progress: 57, color: '#f0a44b' },
  { name: 'Mechanical', code: 'ME-301', students: 96, progress: 43, color: '#e47b9a' }
]
const money = n => new Intl.NumberFormat('en-IN').format(n)
const initials = name => (name || '?').split(' ').map(x => x[0]).slice(0, 2).join('').toUpperCase()

export default function App() {
  const [page, setPage] = useState('Overview')
  const [students, setStudents] = useState([])
  const [apiMode, setApiMode] = useState('loading')
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [toast, setToast] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', course: 'Computer Science', yearLevel: '1st Year', status: 'ACTIVE', enrollmentDate: new Date().toISOString().slice(0, 10) })

  async function loadStudents() {
    try {
      const response = await fetch(`${API}/students`)
      if (!response.ok) throw new Error('API unavailable')
      setStudents(await response.json())
      setApiMode('connected')
    } catch {
      setStudents(initialStudents)
      setApiMode('demo')
    }
  }
  useEffect(() => { loadStudents() }, [])
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(''), 3000)
    return () => clearTimeout(timer)
  }, [toast])

  const active = students.filter(s => s.status === 'ACTIVE').length
  const filtered = useMemo(() => students.filter(s => {
    const text = `${s.name} ${s.email} ${s.course}`.toLowerCase()
    return text.includes(query.toLowerCase()) && (statusFilter === 'ALL' || s.status === statusFilter)
  }), [students, query, statusFilter])

  function openAdd() {
    setEditing(null)
    setForm({ name: '', email: '', course: 'Computer Science', yearLevel: '1st Year', status: 'ACTIVE', enrollmentDate: new Date().toISOString().slice(0, 10) })
    setModal(true)
  }
  function openEdit(student) {
    setEditing(student)
    setForm({ name: student.name, email: student.email, course: student.course, yearLevel: student.yearLevel, status: student.status, enrollmentDate: student.enrollmentDate || '' })
    setModal(true)
  }
  async function saveStudent(e) {
    e.preventDefault()
    try {
      if (apiMode === 'connected') {
        const response = await fetch(`${API}/students${editing ? `/${editing.id}` : ''}`, {
          method: editing ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form)
        })
        if (!response.ok) {
          const error = await response.json().catch(() => ({}))
          throw new Error(error.message || 'Could not save student')
        }
        await loadStudents()
      } else {
        if (students.some(s => s.email.toLowerCase() === form.email.toLowerCase() && s.id !== editing?.id))
          throw new Error('That email is already in the list')
        if (editing) setStudents(prev => prev.map(s => s.id === editing.id ? { ...form, id: editing.id } : s))
        else setStudents(prev => [{ ...form, id: Date.now() }, ...prev])
      }
      setModal(false)
      setToast(editing ? 'Student updated successfully' : 'Student added successfully')
    } catch (err) { setToast(err.message) }
  }
  async function deleteStudent(student) {
    if (!window.confirm(`Delete ${student.name}? This cannot be undone.`)) return
    try {
      if (apiMode === 'connected') {
        const response = await fetch(`${API}/students/${student.id}`, { method: 'DELETE' })
        if (!response.ok) throw new Error('Could not delete student')
        await loadStudents()
      } else setStudents(prev => prev.filter(s => s.id !== student.id))
      setToast('Student deleted')
    } catch (err) { setToast(err.message) }
  }
  function exportCsv() {
    const rows = [['ID', 'Name', 'Email', 'Course', 'Year', 'Status'], ...filtered.map(s => [s.id, s.name, s.email, s.course, s.yearLevel, s.status])]
    const csv = rows.map(row => row.map(value => `"${String(value ?? '').replaceAll('"', '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    const a = document.createElement('a'); a.href = url; a.download = 'students.csv'; a.click(); URL.revokeObjectURL(url)
    setToast('CSV report downloaded')
  }

  const title = page === 'Overview' ? 'Dashboard overview' : page
  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
      <div className="brand"><div className="brand-mark"><GraduationCap size={22}/></div><div><b>CampusFlow</b><small>STUDENT PORTAL</small></div><button className="mobile-close icon-btn" onClick={() => setMobileOpen(false)}><X/></button></div>
      <div className="workspace"><div className="workspace-avatar">MT</div><div><b>Mother Theresa Institute</b><small>Administrator workspace</small></div><ChevronDown size={15}/></div>
      <div className="nav-label">WORKSPACE</div>
      <nav>{nav.map(item => <button key={item.label} className={`nav-item ${page === item.label ? 'active' : ''}`} onClick={() => { setPage(item.label); setMobileOpen(false) }}><item.icon size={18}/><span>{item.label}</span>{item.label === 'Students' && <span className="nav-count">{students.length}</span>}</button>)}</nav>
      <div className="nav-label management-label">MANAGEMENT</div>
      <button className={`nav-item ${page === 'Settings' ? 'active' : ''}`} onClick={() => { setPage('Settings'); setMobileOpen(false) }}><Settings size={18}/><span>Settings</span></button>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon">✦</div><b>Need a hand?</b><p>Visit the help center for tips and guides.</p><button onClick={() => setToast('Help center: add your support link here')}>Open help center <ArrowUpRight size={13}/></button></div><div className="profile"><div className="profile-avatar">HK</div><div><b>Hari K.</b><small>Administrator</small></div><MoreHorizontal size={18}/></div></div>
    </aside>

    <main className="main-area">
      <header className="topbar"><div className="top-left"><button className="mobile-menu icon-btn" onClick={() => setMobileOpen(true)}><Menu/></button><div className="breadcrumb">Workspace <span>/</span> <b>{page}</b></div></div><div className="top-actions"><div className={`api-pill ${apiMode}`}><span/> {apiMode === 'connected' ? 'API connected' : apiMode === 'loading' ? 'Connecting…' : 'Demo mode'}</div><button className="icon-btn notification" onClick={() => setToast('You are all caught up!')}><Bell size={19}/><i/></button><div className="top-avatar">HK</div></div></header>
      <div className="content">
        <div className="page-heading"><div><div className="eyebrow">MONDAY, ACADEMIC YEAR 2026–27</div><h1>{title}</h1><p>{page === 'Overview' ? 'Here’s what’s happening across your institution today.' : `Manage your institution’s ${page.toLowerCase()} in one place.`}</p></div><div className="heading-actions"><button className="btn btn-light" onClick={loadStudents}><RefreshCw size={16}/> Refresh</button><button className="btn btn-primary" onClick={openAdd}><Plus size={17}/> Add student</button></div></div>

        {page === 'Overview' && <>
          <div className="stats-grid">
            <Stat icon={Users} label="Total students" value={money(students.length + 759)} change="+12.8%" note="vs last semester" tone="purple"/>
            <Stat icon={UserRoundCheck} label="Active students" value={money(active + 684)} change="+8.2%" note="vs last semester" tone="mint"/>
            <Stat icon={BookOpen} label="Courses offered" value="24" change="+2 new" note="this academic year" tone="orange"/>
            <Stat icon={CircleDollarSign} label="Fee collection" value="₹18.4L" change="82.4%" note="of annual target" tone="pink"/>
          </div>
          <div className="overview-grid">
            <section className="panel enrollment-panel"><div className="panel-head"><div><h3>Student enrollment</h3><p>Enrollment growth throughout the year</p></div><select className="select-small"><option>Last 12 months</option><option>This year</option></select></div><div className="chart-legend"><span><i className="legend-dot purple-dot"/> Students enrolled</span><b>+18.6% <ArrowUpRight size={14}/></b></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}><defs><linearGradient id="fillStudents" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7668ee" stopOpacity={0.22}/><stop offset="95%" stopColor="#7668ee" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#edf0f6" vertical={false}/><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#9299aa', fontSize: 11 }}/><YAxis axisLine={false} tickLine={false} tick={{ fill: '#9299aa', fontSize: 11 }}/><Tooltip contentStyle={{ border: '1px solid #edf0f6', borderRadius: 12, boxShadow: '0 8px 24px #24304a12' }}/><Area type="monotone" dataKey="students" stroke="#7668ee" strokeWidth={2.7} fill="url(#fillStudents)"/></AreaChart></ResponsiveContainer></div></section>
            <section className="panel course-panel"><div className="panel-head"><div><h3>Course distribution</h3><p>Students by department</p></div><button className="dots-btn"><MoreHorizontal size={19}/></button></div><div className="donut-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={courses} dataKey="students" nameKey="name" innerRadius={61} outerRadius={83} paddingAngle={4} stroke="none">{courses.map((c,i)=><Cell key={i} fill={c.color}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer><div className="donut-center"><b>672</b><small>Students</small></div></div><div className="course-legend">{courses.map(c=><div key={c.code}><span><i style={{background:c.color}}/>{c.name}</span><b>{c.students}</b></div>)}</div></section>
          </div>
          <section className="panel recent-panel"><div className="panel-head"><div><h3>Recently enrolled students</h3><p>Keep track of the latest student registrations</p></div><button className="text-btn" onClick={() => setPage('Students')}>View all students <ArrowUpRight size={14}/></button></div><StudentTable students={students.slice(0, 5)} onEdit={openEdit} onDelete={deleteStudent}/></section>
          <div className="bottom-grid"><section className="panel"><div className="panel-head"><div><h3>Course progress</h3><p>Academic progress by department</p></div><button className="dots-btn"><MoreHorizontal size={19}/></button></div><div className="progress-list">{courses.map(c=><div className="progress-item" key={c.code}><div className="progress-title"><span>{c.name}</span><b>{c.progress}%</b></div><div className="progress-track"><i style={{width:`${c.progress}%`,background:c.color}}/></div></div>)}</div></section><section className="panel activity-panel"><div className="panel-head"><div><h3>Recent activity</h3><p>Latest updates from your campus</p></div></div><Activity icon={UserRoundCheck} title="New student registration" detail="Diya Reddy joined Data Science" time="12 min ago" color="purple"/><Activity icon={CalendarCheck} title="Attendance updated" detail="Computer Science · 3rd Year" time="1 hour ago" color="mint"/><Activity icon={CircleDollarSign} title="Fee payment received" detail="Semester fee · ₹24,000" time="3 hours ago" color="orange"/></section></div>
        </>}

        {page === 'Students' && <section className="panel student-page"><div className="table-toolbar"><div className="search-box"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search by name, email or course..."/></div><div className="toolbar-right"><div className="filter-wrap"><Filter size={15}/><select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}><option value="ALL">All statuses</option><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option><option value="GRADUATED">Graduated</option></select></div><button className="btn btn-light" onClick={exportCsv}><Download size={15}/> Export CSV</button><button className="btn btn-primary" onClick={openAdd}><Plus size={16}/> Add student</button></div></div><div className="table-meta"><span>Showing <b>{filtered.length}</b> of <b>{students.length}</b> students</span><span>Updated just now</span></div><StudentTable students={filtered} onEdit={openEdit} onDelete={deleteStudent}/></section>}

        {page === 'Courses' && <div className="feature-grid">{courses.map((c,i)=><section className="panel feature-card" key={c.code}><div className="feature-icon" style={{background:`${c.color}18`,color:c.color}}><BookOpen/></div><span className="course-code">{c.code}</span><h3>{c.name}</h3><p>{c.students} enrolled students</p><div className="progress-track"><i style={{width:`${c.progress}%`,background:c.color}}/></div><div className="feature-foot"><span>Course completion</span><b>{c.progress}%</b></div><button className="btn btn-light full-btn" onClick={()=>setToast(`${c.name}: course details are a demo section`)}>View course details <ArrowUpRight size={14}/></button></section>)}</div>}

        {page === 'Attendance' && <section className="panel placeholder-panel"><div className="placeholder-icon"><CalendarCheck/></div><h2>Attendance overview</h2><p>Attendance tracking is ready for the next module. This starter version includes the dashboard layout; daily attendance records and check-in workflows are not connected yet.</p><div className="attendance-summary"><div><b>92.4%</b><span>Average attendance (sample)</span></div><div><b>18</b><span>Classes scheduled (sample)</span></div><div><b>6</b><span>Pending reviews (sample)</span></div></div><button className="btn btn-primary" onClick={()=>setToast('Attendance module is a planned extension')}>Explore attendance module</button></section>}

        {page === 'Reports' && <div className="reports-grid"><section className="panel report-card"><div className="feature-icon"><ChartNoAxesCombined/></div><h3>Enrollment report</h3><p>View student enrollment trends and department-wise distribution.</p><button className="btn btn-light full-btn" onClick={exportCsv}><Download size={15}/> Download student CSV</button></section><section className="panel report-card"><div className="feature-icon mint-bg"><CalendarCheck/></div><h3>Academic summary</h3><p>Review sample academic metrics for the current dashboard period.</p><button className="btn btn-light full-btn" onClick={()=>setToast('Academic summary report is a demo placeholder')}>Generate summary <ArrowUpRight size={14}/></button></section></div>}

        {page === 'Settings' && <section className="panel settings-panel"><h3>Workspace settings</h3><p>Manage your dashboard preferences.</p><div className="setting-row"><div><b>Institution name</b><small>Displayed in your workspace sidebar</small></div><input defaultValue="Mother Theresa Institute"/></div><div className="setting-row"><div><b>Academic year</b><small>Current reporting year</small></div><select defaultValue="2026–27"><option>2026–27</option><option>2025–26</option><option>2024–25</option></select></div><div className="setting-row"><div><b>Dashboard notifications</b><small>Show in-app notification reminders</small></div><input type="checkbox" defaultChecked className="toggle"/></div><button className="btn btn-primary" onClick={()=>setToast('Settings saved for this demo session')}>Save preferences</button></section>}
        <footer className="footer"><span>© 2026 CampusFlow · Student Management System</span><span>Made for learning · React + Spring Boot</span></footer>
      </div>
    </main>

    {mobileOpen && <div className="mobile-scrim" onClick={()=>setMobileOpen(false)}/>}
    {modal && <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setModal(false)}}><form className="student-modal" onSubmit={saveStudent}><div className="modal-head"><div><h2>{editing ? 'Edit student' : 'Add new student'}</h2><p>Enter the student details below.</p></div><button type="button" className="icon-btn" onClick={()=>setModal(false)}><X/></button></div><label>Full name<input required maxLength="80" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="e.g. Kavya Reddy"/></label><label>Email address<input required type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="student@example.com"/></label><div className="form-row"><label>Course<select value={form.course} onChange={e=>setForm({...form,course:e.target.value})}>{['Computer Science','Data Science','Electronics','Mechanical','Civil Engineering'].map(x=><option key={x}>{x}</option>)}</select></label><label>Year<select value={form.yearLevel} onChange={e=>setForm({...form,yearLevel:e.target.value})}>{['1st Year','2nd Year','3rd Year','4th Year'].map(x=><option key={x}>{x}</option>)}</select></label></div><div className="form-row"><label>Status<select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option><option value="GRADUATED">Graduated</option></select></label><label>Enrollment date<input type="date" value={form.enrollmentDate} onChange={e=>setForm({...form,enrollmentDate:e.target.value})}/></label></div><div className="modal-actions"><button type="button" className="btn btn-light" onClick={()=>setModal(false)}>Cancel</button><button className="btn btn-primary" type="submit">{editing ? 'Save changes' : 'Add student'}</button></div></form></div>}
    {toast && <div className="toast"><CheckCircle2 size={17}/>{toast}<button onClick={()=>setToast('')}><X size={15}/></button></div>}
  </div>
}

function Stat({icon:Icon,label,value,change,note,tone}) {
  return <section className="stat-card"><div className="stat-top"><div className={`stat-icon ${tone}`}><Icon size={19}/></div><span className="stat-change"><ArrowUpRight size={13}/>{change}</span></div><div className="stat-value">{value}</div><div className="stat-label">{label}</div><div className="stat-note">{note}</div></section>
}
function StudentTable({students,onEdit,onDelete}) {
  return <div className="table-scroll"><table className="student-table"><thead><tr><th>STUDENT</th><th>COURSE</th><th>YEAR</th><th>STATUS</th><th>ENROLLED</th><th></th></tr></thead><tbody>{students.length ? students.map(s=><tr key={s.id}><td><div className="student-cell"><div className="student-avatar">{initials(s.name)}</div><div><b>{s.name}</b><small>{s.email}</small></div></div></td><td>{s.course}</td><td>{s.yearLevel}</td><td><span className={`status ${s.status.toLowerCase()}`}>{s.status.toLowerCase()}</span></td><td>{s.enrollmentDate || '—'}</td><td><div className="row-actions"><button title="Edit student" onClick={()=>onEdit(s)}><Pencil size={15}/></button><button title="Delete student" onClick={()=>onDelete(s)}><Trash2 size={15}/></button></div></td></tr>) : <tr><td colSpan="6" className="empty-state">No students match your search.</td></tr>}</tbody></table></div>
}
function Activity({icon:Icon,title,detail,time,color}) {
  return <div className="activity-item"><div className={`activity-icon ${color}`}><Icon size={16}/></div><div className="activity-copy"><b>{title}</b><span>{detail}</span><small>{time}</small></div></div>
}
