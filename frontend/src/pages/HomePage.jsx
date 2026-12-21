import { useEffect,useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight,ArrowRight, BookOpen, Layers, Network, ChartNoAxesCombined, TrainFront, RotateCw, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import { LoadingState } from '../components/CommonUI';
const modules=[
 {to:'/technologies',title:'Technology library',icon:Layers,desc:'Browse engineering profiles and implementation evidence.'},
 {to:'/india-progress',title:'India modernization',icon:TrainFront,desc:'Review national deployment milestones and corridor benchmarks.'},
 {to:'/analytics',title:'Scenario analytics',icon:ChartNoAxesCombined,desc:'Evaluate delay, maintenance, capacity and energy scenarios.'},
 {to:'/digital-twin',title:'Network simulation',icon:Network,desc:'Explore a schematic network and test a disruption scenario.'},
 {to:'/future',title:'Innovation outlook',icon:ArrowUpRight,desc:'Assess emerging technology readiness and challenges.'},
 {to:'/research',title:'Research & patents',icon:BookOpen,desc:'Examine indexed presentation references.'}
];
export default function HomePage(){
 const [overview,setOverview]=useState(null),[future,setFuture]=useState([]),[error,setError]=useState(''),[loading,setLoading]=useState(true);
 async function load(){setLoading(true);setError('');const [a,b]=await Promise.allSettled([api.getOverview(),api.getFutureInnovations()]);if(a.status==='fulfilled')setOverview(a.value.data);else setError(a.reason.message);if(b.status==='fulfilled')setFuture(b.value.data||[]);setLoading(false);}
 useEffect(()=>{load()},[]);
 const stats=overview?.presentation?.keyStatistics||[],counts=overview?.counts||{};
 const benchmarks=stats.filter(s=>['china-hsr','kavach-rolling','track-fencing','kavach-commissioned','goa4-metros'].includes(s.id)).sort((a,b)=>b.numericValue-a.numericValue);
 return <div className="space-y-5">
 <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-sm text-slate-600">Railway technology intelligence</p><h1 className="text-3xl font-semibold text-slate-900 mt-1">Overview</h1><p className="text-slate-600 mt-2">Research, infrastructure modernization and scenario analysis.</p></div><Link to="/digital-twin" className="rail-button">Open network simulation <ArrowRight size={16}/></Link></div>
 <div className="flex items-center gap-2 text-xs text-slate-600"><span className="inline-block w-2 h-2 rounded-full bg-amber-500"/> Reference dataset: {overview?.presentation?.dateContext||'2026 presentation'} · No live rail telemetry</div>
 {error&&<div role="alert" className="rail-disclosure flex flex-wrap items-center gap-3"><AlertCircle size={18}/><span className="flex-1">{error}</span><button onClick={load} className="rail-button rail-button-secondary"><RotateCw size={15}/> Retry</button></div>}
 <section className="panel grid grid-cols-2 lg:grid-cols-4 divide-x divide-slate-200">
 {[[counts.technologies,'Technology profiles','/technologies'],[counts.indiaProgress,'India initiatives','/india-progress'],[counts.futureInnovations,'Innovation records','/future'],[counts.researchItems,'Research references','/research']].map(([v,l,to])=><Link key={to} to={to} className="p-4 sm:p-5 hover:bg-slate-50"><div className="text-xs text-slate-600 font-medium">{l}</div><div className="flex justify-between items-center mt-2"><strong className="text-3xl tabular-nums text-slate-900">{v??'—'}</strong><ArrowUpRight size={17} className="text-blue-800"/></div></Link>)}
 </section>
 <section className="grid grid-cols-1 xl:grid-cols-[1.35fr_1fr] gap-4">
 <div className="panel"><div className="border-b border-slate-200 px-5 py-4"><h2 className="rail-section-title">Infrastructure benchmarks</h2><p className="text-xs text-slate-600 mt-1">Reported route-kilometres · different initiatives, not additive</p></div><div className="p-5 space-y-4">{loading&&!stats.length?<LoadingState label="Loading reference figures…"/>:benchmarks.length?benchmarks.map(s=><div key={s.id}><div className="flex items-baseline justify-between gap-3 mb-1"><span className="text-sm text-slate-700">{s.label}</span><strong className="text-sm text-slate-900 tabular-nums text-right">{s.value}</strong></div><div className="h-2 rounded-sm bg-slate-100 overflow-hidden"><div className="h-full bg-[#315f80]" style={{width:`${s.numericValue/benchmarks[0].numericValue*100}%`}}/></div><p className="text-xs text-slate-500 mt-1">{s.source}</p></div>):<p className="text-slate-600">Reference figures unavailable.</p>}</div><div className="border-t border-slate-200 px-5 py-3"><Link to="/india-progress" className="rail-mini-link">View India deployment data <ArrowRight size={14}/></Link></div></div>
 <div className="panel"><div className="border-b border-slate-200 px-5 py-4"><h2 className="rail-section-title">Workspaces</h2></div><div className="divide-y divide-slate-200">{modules.map(({to,title,desc,icon:Icon})=><Link to={to} key={to} className="flex items-center gap-3 px-5 py-3.5 hover:bg-slate-50"><Icon size={19} className="text-blue-800 shrink-0"/><div className="flex-1"><h3 className="font-semibold text-slate-900">{title}</h3><p className="text-xs text-slate-600 mt-1">{desc}</p></div><ArrowRight size={15} className="text-slate-500"/></Link>)}</div></div>
 </section>
 <section className="panel"><div className="flex justify-between items-center px-5 py-4 border-b border-slate-200"><h2 className="rail-section-title">Innovation outlook</h2><Link className="rail-mini-link" to="/future">View roadmap <ArrowRight size={14}/></Link></div>{future.length?<div className="divide-y divide-slate-200">{future.slice(0,4).map((item,i)=><Link key={item._id||i} to="/future" className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-2 px-5 py-3 hover:bg-slate-50"><strong className="text-slate-900">{item.shortName}</strong><span className="text-slate-600 text-sm">{item.horizonStage}</span><span className="text-sm text-blue-800">{item.targetMetric}</span></Link>)}</div>:<p className="p-5 text-slate-600">No roadmap records available.</p>}</section>
 </div>
}
