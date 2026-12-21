import { useEffect, useState } from 'react';
import { BookOpen, FileText, Search, Shield } from 'lucide-react';
import { api } from '../services/api';
import { DemoBanner, EmptyState, ErrorState, LoadingState, SourceBadge } from '../components/CommonUI';

const TYPES = ['All', 'Patent', 'Publication', 'Report'];

export default function ResearchPage() {
  const [items, setItems] = useState([]);
  const [technologies, setTechnologies] = useState([]);
  const [type, setType] = useState('All');
  const [techFilter, setTechFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadResearch = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (type !== 'All') params.type = type;
      if (techFilter !== 'All') params.technology = techFilter;
      if (search.trim()) params.search = search.trim();

      const [resItems, techRes] = await Promise.all([
        api.getResearch(params),
        technologies.length ? Promise.resolve({ data: technologies }) : api.getTechnologies(),
      ]);
      setItems(resItems.data || []);
      if (!technologies.length) setTechnologies(techRes.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load research references.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(loadResearch, 180);
    return () => clearTimeout(t);
  }, [type, techFilter, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-800">
            <BookOpen className="h-4 w-4" />
            Patents, Publications &amp; Technical Reports
          </div>
          <h1 className="font-display text-3xl font-bold text-slate-900 mt-1">
            Research &amp; References
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Complete catalog of patent filings, IEEE/arXiv papers, and institutional reports referenced
            throughout the presentation slides.
          </p>
        </div>
        <SourceBadge label="Slides 3–9 (PPT Citations)" />
      </div>

      <DemoBanner title="Citation Transparency Notice">
        All patent identifiers, publication titles, and report references are preserved directly from the
        uploaded presentation slides without external patent-office verification or fabricated URLs.
      </DemoBanner>

      {/* Filters */}
      <div className="panel rounded-lg p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="md:col-span-2 relative">
            <Search className="h-4 w-4 text-slate-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search patent code (e.g. EP1630059B1, US11387992B2), arXiv ID, or organization..."
              className="w-full rounded-md bg-slate-100 border border-slate-200 pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder-slate-500 focus:border-blue-200 focus:outline-none"
            />
          </div>
          <select
            value={techFilter}
            onChange={(e) => setTechFilter(e.target.value)}
            className="rounded-md bg-slate-100 border border-slate-200 px-3 py-2.5 text-sm text-slate-900 focus:border-blue-200 focus:outline-none"
          >
            <option value="All">All Technologies</option>
            <option value="frmcs-5g-r">FRMCS (5G-R)</option>
            <option value="moving-block-signalling">Moving-Block (CBTC / ETCS L3)</option>
            <option value="goa4-unattended-train-operation">GoA4 UTO</option>
            <option value="ai-traffic-management-systems">AI TMS</option>
            <option value="railway-digital-twins">Railway Digital Twins</option>
            <option value="predictive-iot-fiber-sensing">Predictive IoT &amp; Fiber Sensing</option>
            <option value="hydrogen-battery-traction">Hydrogen &amp; Battery Traction</option>
            <option value="virtual-coupling-train-platooning">Virtual Coupling</option>
            <option value="quantum-6g-leo-links">Quantum 6G &amp; LEO</option>
            <option value="onboard-edge-ai-perception">Edge-AI Perception</option>
            <option value="self-healing-multi-agent-dispatch">Multi-Agent Dispatch</option>
            <option value="digital-automatic-coupling">Digital Auto-Coupling (DAC)</option>
            <option value="maglev-vacuum-tube-rail">Maglev &amp; Vacuum Tube Rail</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          {TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                type === t
                  ? 'bg-blue-800 text-white font-semibold'
                  : 'bg-slate-100 text-slate-700 border border-slate-200 hover:border-blue-200'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingState label="Fetching research & patent records..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadResearch} />
      ) : items.length === 0 ? (
        <EmptyState />
      ) : (
        <section className="panel overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-200 text-sm font-semibold">{items.length} reference records</div>
          <div className="divide-y divide-slate-200">{items.map(item => (
            <article key={item._id} className="p-5 grid grid-cols-1 md:grid-cols-[110px_1fr_150px] gap-4">
              <div><span className="inline-block text-xs font-semibold bg-slate-100 px-2 py-1 rounded text-slate-700">{item.type}</span><p className="text-xs text-slate-500 mt-2">{item.sourceSlide}</p></div>
              <div><h2 className="font-semibold text-slate-900">{item.title}</h2><p className="text-xs font-mono text-blue-800 mt-1 break-words">{item.codeOrRef}</p><p className="text-sm text-slate-600 mt-2">{item.summary}</p></div>
              <div><p className="text-xs text-slate-500">Technology</p><p className="text-sm font-medium text-slate-800">{item.technologyName}</p>{item.organizations&&<p className="text-xs text-slate-600 mt-2">{item.organizations}</p>}</div>
            </article>
          ))}</div>
        </section>
      )}
    </div>
  );
}

