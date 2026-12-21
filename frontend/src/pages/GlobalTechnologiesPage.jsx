import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, Globe, Search, Shield } from 'lucide-react';
import { api } from '../services/api';
import { EmptyState, ErrorState, LoadingState, SourceBadge } from '../components/CommonUI';

const CATEGORIES = [
  'All',
  'Communication',
  'Signalling',
  'Automation',
  'Traffic Management',
  'Asset Diagnostics',
  'Clean Propulsion',
];

export default function GlobalTechnologiesPage() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchTech = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (category !== 'All') params.category = category;
      if (search.trim()) params.search = search.trim();
      const res = await api.getTechnologies(params);
      setItems(res.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load railway technologies.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchTech, 180);
    return () => clearTimeout(timer);
  }, [search, category]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-800">
            <Globe className="h-4 w-4" />
            Technology Explorer
          </div>
          <h1 className="font-display text-3xl font-bold text-slate-900 mt-1">
            Technology library
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Engineering profiles from the source presentation,
            including mechanisms, global &amp; Indian rollout status, patents, and publications.
          </p>
        </div>
        <SourceBadge label="Slides 2–5 & 10–12" />
      </div>

      {/* Search & Filters */}
      <div className="panel rounded-lg p-4 space-y-3">
        <div className="relative">
          <Search className="h-4 w-4 text-slate-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search FRMCS, Moving-Block, GoA4, Digital Twins, Fiber Sensing, Hydrogen..."
            className="w-full rounded-md bg-slate-100 border border-slate-200 pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder-slate-500 focus:border-blue-200 focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                category === cat
                  ? 'bg-blue-800 text-white font-semibold'
                  : 'bg-slate-100 text-slate-700 border border-slate-200 hover:border-blue-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingState label="Loading technology library…" />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchTech} />
      ) : items.length === 0 ? (
        <EmptyState />
      ) : (
        <section className="panel overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-200 text-sm font-semibold">{items.length} technology records</div>
          <div className="divide-y divide-slate-200">{items.map(tech => (
            <Link key={tech._id} to={`/technologies/${tech.slug || tech._id}`} className="block p-5 hover:bg-slate-50">
              <div className="grid grid-cols-1 md:grid-cols-[150px_1fr_140px_20px] items-start gap-4">
                <div><span className="inline-block text-xs font-semibold bg-blue-50 text-blue-800 py-1 px-2 rounded">{tech.category}</span><p className="text-xs text-slate-500 mt-2">{tech.sourceSlide}</p></div>
                <div><h2 className="text-base font-semibold text-slate-900">{tech.name}</h2><p className="text-sm text-slate-600 mt-1 leading-relaxed">{tech.overview}</p><p className="text-xs text-slate-600 mt-2">{(tech.patents||[]).length} patent references · {(tech.publications||[]).length} publications</p></div>
                <div><p className="text-xs text-slate-600">Reference metric</p><strong className="text-blue-800 text-sm">{tech.keyMetricValue || '—'}</strong></div>
                <ArrowRight size={17} className="text-blue-800"/>
              </div>
            </Link>
          ))}</div>
        </section>
      )}
    </div>
  );
}

