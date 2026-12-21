import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowRight, BookOpen, ChartNoAxesCombined, Cpu, GitCompareArrows, Globe2, Leaf, Network, Radio, ShieldCheck, Signal, TrainFront } from 'lucide-react';
import { api } from '../services/api';
import { ErrorState, LoadingState } from '../components/CommonUI';

const domains = [
  { name: 'Communications', title: 'FRMCS and 5G-R', description: 'Rail-specific wireless communication technologies and the transition beyond GSM-R.', icon: Radio, link: '/technologies/frmcs-5g-r' },
  { name: 'Signalling', title: 'Moving-block systems', description: 'Train separation, movement authority, and modern digital signalling methods.', icon: Signal, link: '/technologies/moving-block-signalling' },
  { name: 'Automation', title: 'Autonomous operations', description: 'Grades of automation, train control systems, and unattended operations.', icon: TrainFront, link: '/technologies/goa4-unattended-train-operation' },
  { name: 'Traffic management', title: 'Intelligent scheduling', description: 'Decision-support models for delays, routing, and network capacity.', icon: Network, link: '/technologies/ai-traffic-management-systems' },
  { name: 'Asset health', title: 'Predictive maintenance', description: 'Track, rolling-stock and wayside monitoring using sensor-based approaches.', icon: Activity, link: '/technologies/predictive-iot-fiber-sensing' },
  { name: 'Sustainability', title: 'Alternative traction', description: 'Hydrogen, batteries and cleaner propulsion systems in rail transport.', icon: Leaf, link: '/technologies/hydrogen-battery-traction' },
];

export default function HomePage(){
  const [overview,setOverview]=useState(null);
  const [future,setFuture]=useState([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  async function load(){
    setLoading(true);setError('');
    try{
      const [a,b]=await Promise.all([api.getOverview(),api.getFutureInnovations()]);
      setOverview(a.data);setFuture(b.data || []);
    }catch(e){setError(e.message || 'Could not retrieve research data.');}
    finally{setLoading(false);}
  }
  useEffect(()=>{load();},[]);
  if(loading)return <LoadingState label="Loading research workspace…" />;
  if(error)return <ErrorState message={error} onRetry={load} />;
  const stats=overview?.presentation?.keyStatistics || [];
  return <div className="space-y-7">
    <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
      <div><div className="rail-page-kicker">RESEARCH WORKSPACE / OVERVIEW</div><h1 className="rail-page-heading">Railway technology overview</h1><p className="rail-page-summary">Explore modern railway systems, technology adoption, and scenario-based analysis in one workspace.</p></div>
      <span className="text-xs text-slate-500 border border-slate-200 rounded-md bg-white px-3 py-2 self-start">Reference dataset · 2026 presentation</span>
    </div>
    <section className="rail-hero-panel">
      <div className="rail-hero-copy">
        <div className="rail-page-kicker">NEXT-GENERATION RAIL SYSTEMS</div>
        <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-800 mt-4 max-w-xl">Understanding the future of railway infrastructure</h2>
        <p className="text-sm text-slate-500 mt-3 leading-7 max-w-xl">A structured knowledge base covering signalling, communications, train automation, infrastructure modernization and simulation-driven insights.</p>
        <div className="flex flex-wrap gap-2 mt-6"><Link className="rail-button" to="/technologies">Browse technology library <ArrowRight size={15}/></Link><Link className="rail-button rail-button-secondary" to="/digital-twin">Open simulation <Network size={15}/></Link></div>
      </div><div className="rail-hero-art" aria-hidden="true"><div className="rail-hero-train"><TrainFront size={78} strokeWidth={1.15}/></div></div>
    </section>
    <section className="space-y-4">
      <div><h2 className="rail-section-title">Reference highlights</h2><p className="rail-section-subtitle">Figures retained from the source presentation. These are not live operational KPIs.</p></div>
      <div className="rail-stat-grid">{stats.slice(0,4).map((s,i)=><div className="rail-stat" key={s.id || i}><div className="rail-stat-label">{s.label}</div><div className="rail-stat-value">{s.value}</div><div className="rail-stat-source">{s.source || 'Source presentation'}</div></div>)}
      {stats.length===0 && <div className="rail-disclosure">No statistics were returned by the reference API.</div>}</div>
    </section>
    <section className="space-y-4">
      <div className="flex justify-between items-end gap-3"><div><h2 className="rail-section-title">Technology domains</h2><p className="rail-section-subtitle">Six core areas shaping future railway networks.</p></div><Link to="/technologies" className="rail-mini-link">View all <ArrowRight size={14}/></Link></div>
      <div className="rail-feature-grid">{domains.map(d=><Link key={d.name} to={d.link} className="rail-feature-card"><div className="flex justify-between items-start"><span className="rail-feature-icon"><d.icon size={19}/></span><ArrowRight size={15} className="text-slate-400"/></div><div><div className="rail-feature-subtitle">{d.name}</div><h3 className="rail-feature-name mt-1">{d.title}</h3></div><p className="rail-feature-description">{d.description}</p><span className="rail-feature-link">Read technology profile <ArrowRight size={13}/></span></Link>)}</div>
    </section>
    <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="rail-mini-module"><ChartNoAxesCombined size={21} className="text-blue-700"/><h3 className="rail-section-title mt-3">Explore analytics</h3><p>Review the project's model-driven comparisons and railway metrics. Outputs are estimates, not deployed predictions.</p><Link className="rail-mini-link" to="/analytics">Open analytics <ArrowRight size={14}/></Link></div>
      <div className="rail-mini-module"><Globe2 size={21} className="text-blue-700"/><h3 className="rail-section-title mt-3">India modernization</h3><p>Study signalling upgrades, rolling-stock initiatives, corridor investments, and progress milestones.</p><Link className="rail-mini-link" to="/india-progress">Explore initiatives <ArrowRight size={14}/></Link></div>
      <div className="rail-mini-module"><BookOpen size={21} className="text-blue-700"/><h3 className="rail-section-title mt-3">Research outlook</h3><p>Review emerging approaches and future opportunities drawn from the source material{future.length ? `, including ${future.length} indexed items` : ''}.</p><Link className="rail-mini-link" to="/research">Browse research <ArrowRight size={14}/></Link></div>
    </section>
    <div className="rail-disclosure flex gap-3 items-start"><ShieldCheck size={17} className="shrink-0 mt-0.5"/><span><strong>Data interpretation.</strong> This platform presents reference research, seeded content, and simulated scenarios. Values must not be treated as live train status, verified current deployment figures, or safety-critical decisions.</span></div>
  </div>;
}