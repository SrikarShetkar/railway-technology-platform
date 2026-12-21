import { useState } from 'react';
import { GitCompare } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { SourceBadge } from '../components/CommonUI';

const COMPARISONS = [
  {
    id: 'signalling',
    title: 'Fixed-Block vs Moving-Block Signalling',
    slide: 'Slide 2 & Slide 3',
    legacyName: 'Fixed-Block Signalling',
    modernName: 'Moving-Block (CBTC / ETCS L3)',
    rows: [
      { dimension: 'Separation Basis', legacy: 'Fixed physical track-circuit blocks', modern: 'Wireless dynamic braking envelopes (Movement Authority)' },
      { dimension: 'Control Architecture', legacy: 'Wayside signal aspects per block', modern: 'Radio Block Centre (RBC) computing real-time MA' },
      { dimension: 'Minimum Headway', legacy: 'Longer fixed block clearance', modern: '60–90 seconds' },
      { dimension: 'Line Capacity Impact', legacy: 'Baseline', modern: '+25–35% capacity gain (30%+ with 5G-R + Kavach)' },
    ],
    chartData: [
      { metric: 'Relative Line Capacity Index', Legacy: 100, NextGen: 132 },
      { metric: 'Relative Headway Efficiency', Legacy: 65, NextGen: 100 },
    ],
  },
  {
    id: 'comms',
    title: 'GSM-R vs FRMCS (5G-R)',
    slide: 'Slide 2 & Slide 3',
    legacyName: '2G GSM-R',
    modernName: 'FRMCS (5G-R Standalone)',
    rows: [
      { dimension: 'Core Network', legacy: 'Legacy 2G circuit/packet switched', modern: 'IP-native 5G Standalone (SA) core' },
      { dimension: 'Traffic Isolation', legacy: 'Narrowband voice & ETCS data only', modern: 'Network slicing isolates <20 ms URLLC safety from CCTV/Wi-Fi' },
      { dimension: 'High-Speed Doppler', legacy: 'Limited at ultra-high speeds', modern: 'Compensates for Doppler shifts above 500 km/h' },
      { dimension: 'Indian Bridge Path', legacy: 'UHF / legacy radio', modern: 'IP-MPLS + LTE-R on Kavach 4.0; 700 MHz & C-DOT/IITM 5G-R testbeds' },
    ],
    chartData: [
      { metric: 'Max Supported Speed (km/h)', Legacy: 350, NextGen: 500 },
      { metric: 'Latency Target (ms, lower better)', Legacy: 100, NextGen: 20 },
    ],
  },
  {
    id: 'automation',
    title: 'Conventional Train Operation vs GoA4',
    slide: 'Slide 2, Slide 4 & Slide 11',
    legacyName: 'Conventional Driver-Operated',
    modernName: 'GoA4 Unattended Train Operation (UTO)',
    rows: [
      { dimension: 'Onboard Crew', legacy: 'Driver cabin required', modern: 'Zero onboard staff; driver cabins removed (Delhi Magenta/Pink)' },
      { dimension: 'Control Sensors', legacy: 'Manual visual + basic ATP', modern: 'Closed-loop ATP/ATO + trackside mmWave radar, LiDAR & vision' },
      { dimension: 'Stopping Precision', legacy: 'Variable manual braking', modern: '±10 cm precision stopping' },
      { dimension: 'Traction Energy', legacy: 'Baseline driver variability', modern: '15–30% traction energy savings' },
    ],
    chartData: [
      { metric: 'Traction Energy Index', Legacy: 100, NextGen: 77 },
      { metric: 'Automation Autonomy (%)', Legacy: 25, NextGen: 100 },
    ],
  },
  {
    id: 'maintenance',
    title: 'Traditional Maintenance vs Predictive Maintenance',
    slide: 'Slide 2, Slide 5, Slide 11 & Slide 12',
    legacyName: 'Traditional Scheduled / Reactive',
    modernName: 'Predictive IoT & Fiber Sensing',
    rows: [
      { dimension: 'Rail-Break Detection', legacy: 'Manual walking patrols & periodic checks', modern: 'Distributed Acoustic Sensing (DAS / Gajraj) over trackside fiber' },
      { dimension: 'Wheel & Bearing Health', legacy: 'Post-fault or fixed-mileage depot tear-downs', modern: 'Wayside WILD wheel-impact & OMRS acoustic/thermal scanners' },
      { dimension: 'Inspection Systems', legacy: 'Manual visual logs', modern: 'USFD cars, AI machine-vision wagon portals (DFCCIL) & drones' },
      { dimension: 'Operational Goal', legacy: 'React after failure', modern: 'Eliminate unscheduled breakdowns across 68,000+ route km' },
    ],
    chartData: [
      { metric: 'Diagnostic Coverage Index', Legacy: 40, NextGen: 95 },
      { metric: 'Unscheduled Breakdown Risk', Legacy: 85, NextGen: 20 },
    ],
  },
  {
    id: 'propulsion',
    title: 'Diesel Traction vs Hydrogen & Battery Traction',
    slide: 'Slide 2, Slide 5 & Slide 12',
    legacyName: 'Diesel Traction',
    modernName: 'PEM Hydrogen Fuel Cell + Battery',
    rows: [
      { dimension: 'Powertrain', legacy: 'Internal combustion diesel engine', modern: 'Onboard PEM hydrogen fuel cells + lithium battery buffers' },
      { dimension: 'Braking Energy', legacy: 'Lost as heat / dynamic resistors', modern: 'Regenerative braking captured in lithium batteries' },
      { dimension: 'Tailpipe Emissions', legacy: 'High CO₂ & particulate emissions', modern: 'Zero tailpipe emissions' },
      { dimension: 'Operational Range & Pilot', legacy: 'Refueled diesel tanks', modern: '600–1,000 km range; India 1,200 HP Jin–Sonipat pilot (2026)' },
    ],
    chartData: [
      { metric: 'Range Upper Bound (km)', Legacy: 800, NextGen: 1000 },
      { metric: 'Direct Emissions Index', Legacy: 100, NextGen: 0 },
    ],
  },
];

export default function ComparisonPage() {
  const [selectedId, setSelectedId] = useState('signalling');
  const active = COMPARISONS.find((c) => c.id === selectedId) || COMPARISONS[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-800">
            <GitCompare className="h-4 w-4" />
            Architectural Benchmarks
          </div>
          <h1 className="font-display text-3xl font-bold text-slate-900 mt-1">
            Technology Comparison Matrix
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Side-by-side comparison of legacy railway paradigms against next-generation systems cited in the PPT.
          </p>
        </div>
        <SourceBadge label={`PPT Reference: ${active.slide}`} />
      </div>

      {/* Selector Tabs */}
      <div className="flex flex-wrap gap-2">
        {COMPARISONS.map((comp) => (
          <button
            key={comp.id}
            type="button"
            onClick={() => setSelectedId(comp.id)}
            className={`rounded-md px-4 py-2 text-xs font-semibold border transition ${
              selectedId === comp.id
                ? 'bg-blue-800 text-white border-blue-200'
                : 'bg-slate-100 text-slate-700 border-slate-200 hover:border-blue-200'
            }`}
          >
            {comp.title}
          </button>
        ))}
      </div>

      {/* Comparison Table */}
      <div className="panel rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-slate-900">{active.title}</h2>
          <span className="text-xs text-blue-800">{active.slide}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-100 text-xs uppercase tracking-wider text-slate-600">
                <th className="py-3.5 px-6 border-b border-slate-200">Evaluation Dimension</th>
                <th className="py-3.5 px-6 border-b border-slate-200 text-amber-800">{active.legacyName}</th>
                <th className="py-3.5 px-6 border-b border-slate-200 text-blue-800">{active.modernName}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {active.rows.map((row) => (
                <tr key={row.dimension} className="hover:bg-slate-100">
                  <td className="py-4 px-6 font-semibold text-slate-900">{row.dimension}</td>
                  <td className="py-4 px-6 text-slate-700">{row.legacy}</td>
                  <td className="py-4 px-6 text-blue-800 font-medium">{row.modern}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Chart */}
      <div className="panel rounded-lg p-6 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">Quantitative &amp; Benchmark Profile</h3>
          <span className="text-xs text-slate-600">Visual index comparison</span>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={active.chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#dbe2e8" />
              <XAxis dataKey="metric" stroke="#526477" tick={{ fontSize: 11 }} />
              <YAxis stroke="#526477" tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderColor: '#dbe2e8',
                  borderRadius: '12px',
                }}
              />
              <Legend />
              <Bar dataKey="Legacy" name={active.legacyName} fill="#f59e0b" radius={[6, 6, 0, 0]} />
              <Bar dataKey="NextGen" name={active.modernName} fill="#235d89" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

