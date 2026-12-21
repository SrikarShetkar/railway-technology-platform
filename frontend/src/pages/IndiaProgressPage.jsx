import { useEffect, useState } from 'react';
import { CheckCircle2, Gauge, ShieldCheck, TrainFront } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '../services/api';
import { EmptyState, ErrorState, LoadingState, SourceBadge } from '../components/CommonUI';

const INDIA_CATEGORIES = [
  'All',
  'ATP & Signalling',
  'High-Speed & RRTS',
  'Driverless Metro',
  'Digital Backbone & Maintenance',
  'Clean Propulsion',
  'Strategic Opportunity',
];

export default function IndiaProgressPage() {
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchIndia = async () => {
    setLoading(true);
    setError('');
    try {
      const params = category !== 'All' ? { category } : {};
      const res = await api.getIndiaProgress(params);
      setItems(res.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load Indian Railway progress.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIndia();
  }, [category]);

  const routeKmChart = [
    { name: 'Total Network (Opp.)', km: 68000, fill: '#275c87' },
    { name: 'Kavach 4.0 Rollout', km: 21794, fill: '#235d89' },
    { name: 'Track Fencing', km: 16398, fill: '#457b9d' },
    { name: 'Kavach Commissioned', km: 2633, fill: '#10b981' },
  ];

  const speedBenchmarks = [
    { corridor: 'Mumbai–Ahmedabad HSR (DS-ATC)', speed: 320 },
    { corridor: 'Namo Bharat RRTS (ETCS L2/LTE)', speed: 160 },
    { corridor: 'Kavach 4.0 Corridors (SIL-4)', speed: 160 },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-800">
            <TrainFront className="h-4 w-4" />
            National Modernization Dashboard
          </div>
          <h1 className="font-display text-3xl font-bold text-slate-900 mt-1">
            India modernization
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            How far Indian Railways has progressed across Kavach 4.0, Namo Bharat RRTS, Mumbai–Ahmedabad HSR,
            GoA4 Metros, Electronic Interlocking, Predictive Diagnostics, and the 1,200 HP Hydrogen Pilot.
          </p>
        </div>
        <SourceBadge label="Source: Slides 3–5 & 10–12 (PPT 2026)" />
      </div>

      {/* Top KPI Summary Row from PPT */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="panel rounded-lg p-5">
          <p className="text-xs text-slate-600">Kavach 4.0 Active Trackside</p>
          <p className="font-display text-2xl font-bold text-blue-800 mt-1">21,794+ route km</p>
          <p className="text-xs text-emerald-800 mt-1">2,633+ km commissioned · 6,150+ locos</p>
        </div>
        <div className="panel rounded-lg p-5">
          <p className="text-xs text-slate-600">Electronic Interlocking (EI)</p>
          <p className="font-display text-2xl font-bold text-slate-900 mt-1">3,500+ stations</p>
          <p className="text-xs text-slate-600 mt-1">Direct digital interface with Kavach 4.0</p>
        </div>
        <div className="panel rounded-lg p-5">
          <p className="text-xs text-slate-600">High-Speed Track Fencing</p>
          <p className="font-display text-2xl font-bold text-blue-800 mt-1">16,398+ km</p>
          <p className="text-xs text-slate-600 mt-1">Cited in Slide 11 Digital Backbone</p>
        </div>
        <div className="panel rounded-lg p-5">
          <p className="text-xs text-slate-600">Broad-Gauge Electrification</p>
          <p className="font-display text-2xl font-bold text-emerald-800 mt-1">~97%+ / ~99%</p>
          <p className="text-xs text-slate-600 mt-1">Slide 5 (~97%+ BG) &amp; Slide 12 (~99%)</p>
        </div>
      </div>

      {/* Interactive Charts + Progress Indicators */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="panel rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Route-Kilometre Deployment Figures</h2>
              <p className="text-xs text-slate-600">PPT-sourced Indian Railway corridor benchmarks</p>
            </div>
            <SourceBadge label="Slides 10–12" />
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={routeKmChart} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#dbe2e8" />
                <XAxis type="number" stroke="#526477" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" width={140} stroke="#526477" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#dbe2e8',
                    borderRadius: '12px',
                  }}
                />
                <Bar dataKey="km" name="Route km" radius={[0, 6, 6, 0]}>
                  {routeKmChart.map((entry, idx) => (
                    <Cell key={idx} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel rounded-lg p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Design Speed &amp; Modernization Indicators</h2>
              <p className="text-xs text-slate-600">Key quantitative ratios &amp; operational speeds from PPT</p>
            </div>
            <Gauge className="h-5 w-5 text-blue-800" />
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-700 font-medium">Broad-Gauge Electrification (Slide 5)</span>
                <span className="text-emerald-800 font-semibold">~97%+</span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-200 overflow-hidden">
                <div className="h-full bg-emerald-600 rounded-full" style={{ width: '97%' }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-700 font-medium">
                  Kavach 4.0 Commissioned vs Active Rollout (2,633 / 21,794 km)
                </span>
                <span className="text-blue-800 font-semibold">12.1%</span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-200 overflow-hidden">
                <div className="h-full bg-blue-700 rounded-full" style={{ width: '12.1%' }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-700 font-medium">
                  5G-R + Kavach 4.0 Moving-Block Capacity Gain Potential (Slide 12)
                </span>
                <span className="text-blue-800 font-semibold">+30%+</span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-200 overflow-hidden">
                <div className="h-full bg-blue-700 rounded-full" style={{ width: '30%' }} />
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200 space-y-2">
            <p className="text-xs font-semibold text-slate-700">Corridor Design Speeds (Slide 10)</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {speedBenchmarks.map((b) => (
                <div key={b.corridor} className="rounded-md bg-slate-100 border border-slate-200 p-3">
                  <p className="text-lg font-display font-bold text-blue-800">{b.speed} km/h</p>
                  <p className="text-xs text-slate-600 mt-0.5 leading-snug">{b.corridor}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {INDIA_CATEGORIES.map((cat) => (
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

      {/* Detailed Initiative Cards */}
      {loading ? (
        <LoadingState label="Loading Indian Railway progress records..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchIndia} />
      ) : items.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {items.map((item) => (
            <article key={item._id} className="panel rounded-lg p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                  {item.category}
                </span>
                <span className="text-xs text-slate-600">{item.sourceSlide}</span>
              </div>

              <div>
                <h3 className="font-display text-xl font-bold text-slate-900">{item.title}</h3>
                <p className="text-xs font-medium text-blue-800 mt-1 flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Status: {item.status}
                </p>
                <p className="text-sm text-slate-700 mt-2 leading-relaxed">{item.summary}</p>
              </div>

              {item.corridors?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {item.corridors.map((c, idx) => (
                    <span
                      key={idx}
                      className="rounded-md bg-slate-100 border border-slate-200 px-2.5 py-1 text-xs text-slate-700"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              )}

              <ul className="space-y-1.5 text-xs text-slate-700">
                {(item.keyHighlights || []).map((hl, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-blue-800 shrink-0 mt-0.5" />
                    <span>{hl}</span>
                  </li>
                ))}
              </ul>

              <p className="text-xs text-slate-500 border-t border-slate-200 pt-2">
                {item.dateContext} — {item.milestoneCompletionNote}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

