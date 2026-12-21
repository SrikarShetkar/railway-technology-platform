import { Suspense } from 'react';
import { LoadingState } from '../components/CommonUI';
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Activity, ArrowUpRight, BookOpen, ChartNoAxesCombined, ChevronRight, GitCompareArrows, Globe2, Home, Layers3, LogIn, LogOut, Menu, MessageSquare, Network, ShieldCheck, TrainFront, X } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { api } from '../services/api';
import FeedbackModal from '../components/FeedbackModal';

const groups = [
  { label: 'WORKSPACE', links: [
    { to: '/', label: 'Overview', icon: Home, end: true },
    { to: '/analytics', label: 'Analytics', icon: ChartNoAxesCombined },
    { to: '/digital-twin', label: 'Network simulation', icon: Network },
  ]},
  { label: 'INTELLIGENCE', links: [
    { to: '/technologies', label: 'Technology library', icon: Layers3 },
    { to: '/india-progress', label: 'India progress', icon: TrainFront },
    { to: '/future', label: 'Innovation outlook', icon: ArrowUpRight },
    { to: '/compare', label: 'Comparisons', icon: GitCompareArrows },
    { to: '/research', label: 'Research and patents', icon: BookOpen },
  ]},
  { label: 'MANAGEMENT', links: [{ to: '/admin', label: 'Administration', icon: ShieldCheck }] },
];
const titles = { '/': 'Overview', '/analytics': 'Analytics', '/digital-twin': 'Network simulation', '/technologies': 'Technology library', '/india-progress': 'India progress', '/future': 'Innovation outlook', '/compare': 'Technology comparison', '/research': 'Research and patents', '/admin': 'Administration', '/login': 'Account access' };
export default function DashboardLayout() {
  const [open, setOpen] = useState(false);
  const [feedback, setFeedback] = useState(false);
  const [readOnlyDemo, setReadOnlyDemo] = useState(false);
  useEffect(() => { let active = true; api.getHealth().then(result => { if (active) setReadOnlyDemo(result.mode === "demo-read-only"); }).catch(() => {}); return () => { active = false; }; }, []);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const pageTitle = titles[location.pathname] || (location.pathname.startsWith('/technologies/') ? 'Technology details' : 'Workspace');
  return (
    <div className="rail-app-shell">
      {open && <button className="rail-sidebar-scrim" aria-label="Close menu" onClick={() => setOpen(false)} />}
      <aside className={`rail-sidebar ${open ? 'is-open' : ''}`}>
        <Link to="/" className="rail-brand" onClick={() => setOpen(false)}>
          <span className="rail-brand-mark"><TrainFront size={21} strokeWidth={2.2} /></span>
          <span><strong>RailScope</strong><small>Technology intelligence</small></span>
        </Link>
        <div className="rail-workspace-identity"><span className="rail-workspace-icon"><Globe2 size={17} /></span><span><strong>Railway systems</strong><small>Research workspace</small></span><ChevronRight size={15} /></div>
        <nav className="rail-side-nav" aria-label="Main navigation">
          {groups.map(group => <div className="rail-nav-group" key={group.label}>
            <div className="rail-nav-heading">{group.label}</div>
            {group.links.map(({to,label,icon:Icon,end}) => <NavLink key={to} to={to} end={end} onClick={()=>setOpen(false)} className={({isActive})=>`rail-nav-link ${isActive ? 'is-active' : ''}`}><Icon size={18} strokeWidth={1.8} /><span>{label}</span></NavLink>)}
          </div>)}
        </nav>
        <div className="rail-side-bottom"><div className="rail-context-note"><Activity size={15}/><span>Research and simulation platform<br/><small>Not connected to live rail operations</small></span></div>
          {!readOnlyDemo && <button className="rail-nav-link rail-feedback-trigger" onClick={()=>setFeedback(true)}><MessageSquare size={17}/> Send feedback</button>}
          {user ? <div className="rail-account"><span className="rail-avatar">{user.name?.charAt(0)?.toUpperCase() || 'U'}</span><span className="rail-account-details"><strong>{user.name}</strong><small>{user.role}</small></span><button title="Sign out" aria-label="Sign out" onClick={()=>{logout();navigate('/');}}><LogOut size={17}/></button></div> :
          <Link to="/login" className="rail-nav-link" onClick={()=>setOpen(false)}><LogIn size={17}/> Sign in</Link>}
        </div>
      </aside>
      <div className="rail-app-main">
        <header className="rail-topbar"><div className="rail-topbar-left"><button className="rail-mobile-menu" onClick={()=>setOpen(true)} aria-label="Open menu"><Menu size={21}/></button><span className="rail-breadcrumb-root">Workspace</span><ChevronRight size={14} className="rail-breadcrumb-chevron"/><span className="rail-page-label">{pageTitle}</span></div><div className="rail-topbar-right"><span className="rail-source-pill"><span/> Research / demo environment</span><Link to="/research" className="rail-topbar-help">Sources <ArrowUpRight size={14}/></Link></div></header>
        <main className="rail-main-content">{readOnlyDemo && <div className="mb-4 rounded border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"><strong>Hosted read-only demo:</strong> reference data and scenario analytics are available. Accounts, feedback and editing require a connected database.</div>}<Suspense fallback={<LoadingState label="Loading workspace…" />}><Outlet context={{readOnlyDemo}} /></Suspense></main>
        <footer className="rail-footer"><span>RailScope · Railway technology intelligence</span><span>Reference information and simulated analyses. Verify before operational use.</span></footer>
      </div>
      <FeedbackModal open={feedback} onClose={()=>setFeedback(false)} />
    </div>
  );
}
