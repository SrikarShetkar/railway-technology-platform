import { useEffect, useState } from 'react';
import { Activity, AlertTriangle, Cpu, Fuel, Play, Sparkles, Wrench } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '../services/api';
import { DemoBanner, ErrorState, LoadingState } from '../components/CommonUI';
import { useToast } from '../hooks/useToast';

export default function AnalyticsDashboardPage() {
  const { addToast } = useToast();
  const [baseline, setBaseline] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('delay');
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);

  // Form states for the 4 simulation modules
  const [delayForm, setDelayForm] = useState({
    trafficDensityPct: 82,
    weatherSeverity: 5,
    signallingMode: 'kavach-ei',
    speedKmh: 160,
    segmentLengthKm: 240,
  });

  const [maintForm, setMaintForm] = useState({
    wheelImpactKn: 255,
    bearingTempC: 76,
    fiberVibrationDb: 48,
    daysSinceUsfd: 60,
  });

  const [congForm, setCongForm] = useState({
    trainsPerHour: 24,
    mixedTrafficRatioPct: 50,
    tractionType: 'goa4-ato',
    signallingMode: 'moving-block',
    routeKm: 300,
  });

  const [recForm, setRecForm] = useState({
    priority: 'capacity',
    corridorType: 'mainline',
  });

  const loadBaseline = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getAnalytics();
      setBaseline(res.data);
      const initial = await api.runPrediction({ mode: 'delay', ...delayForm });
      setResult(initial.data);
    } catch (err) {
      setError(err.message || 'Unable to load analytics service.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBaseline();
  }, []);

  const handlePredict = async (mode, payload) => {
    setRunning(true);
    try {
      const res = await api.runPrediction({ mode, ...payload });
      setResult(res.data);
      addToast(`Simulated ${mode} calculation updated.`, 'success');
    } catch (err) {
      addToast(err.message || 'Prediction request failed.', 'error');
    } finally {
      setRunning(false);
    }
  };

  const handleTabChange = async (tab) => {
    setActiveTab(tab);
    setResult(null);
    const payloadMap = {
      delay: delayForm,
      maintenance: maintForm,
      congestion: congForm,
      recommend: recForm,
    };
    await handlePredict(tab, payloadMap[tab]);
  };

  if (loading) return <LoadingState label="Initializing AI analytics simulation engine..." />;
  if (error) return <ErrorState message={error} onRetry={loadBaseline} />;

  const corridorSeries = baseline?.baselineTelemetry?.corridorSeries || [];
  const energyComparison = baseline?.baselineTelemetry?.energyComparison || [];

  return (
    <div className="space-y-7">
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-800">
          <Cpu className="h-4 w-4" />
          Rule-based modelling
        </div>
        <h1 className="font-display text-3xl font-bold text-slate-900">
          Scenario analytics
        </h1>
        <DemoBanner title="Demonstration & Simulated Predictions">
          {baseline?.simulationDisclaimer ||
            'All charts, telemetry baselines, and predictive outputs on this page use simulated sample parameters and transparent mathematical rules. This platform does not connect to live Indian Railways sensors or operational systems.'}
        </DemoBanner>
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { id: 'delay', label: 'Delay & Capacity', icon: Activity },
          { id: 'maintenance', label: 'Predictive Maintenance', icon: Wrench },
          { id: 'congestion', label: 'Congestion & Energy', icon: Fuel },
          { id: 'recommend', label: 'Tech Recommender', icon: Sparkles },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => handleTabChange(id)} disabled={running}
            className={`flex items-center justify-center gap-2 rounded-md px-4 py-3 text-xs sm:text-sm font-semibold border transition ${
              activeTab === id
                ? 'bg-blue-50 border-blue-500 text-blue-800 shadow-sm'
                : 'bg-slate-100 border-slate-200 text-slate-700 hover:border-blue-200'
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Interactive Calculator + Result Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-5 panel rounded-lg p-6 space-y-5">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Sample Input Parameters (Simulated)
          </h2>

          {activeTab === 'delay' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handlePredict('delay', delayForm);
              }}
              className="space-y-4 text-xs"
            >
              <div>
                <label className="flex justify-between text-slate-700 mb-1">
                  <span>Corridor Traffic Density (%)</span>
                  <span className="text-blue-800 font-semibold">{delayForm.trafficDensityPct}%</span>
                </label>
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={delayForm.trafficDensityPct}
                  onChange={(e) => setDelayForm({ ...delayForm, trafficDensityPct: Number(e.target.value) })}
                  className="w-full accent-cyan-400"
                />
              </div>

              <div>
                <label className="flex justify-between text-slate-700 mb-1">
                  <span>Fog / Monsoon Weather Severity (1–10)</span>
                  <span className="text-blue-800 font-semibold">{delayForm.weatherSeverity} / 10</span>
                </label>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={delayForm.weatherSeverity}
                  onChange={(e) => setDelayForm({ ...delayForm, weatherSeverity: Number(e.target.value) })}
                  className="w-full accent-cyan-400"
                />
              </div>

              <div>
                <label className="block text-slate-700 mb-1">Signalling Architecture</label>
                <select
                  value={delayForm.signallingMode}
                  onChange={(e) => setDelayForm({ ...delayForm, signallingMode: e.target.value })}
                  className="w-full rounded-lg bg-slate-100 border border-slate-200 px-3 py-2 text-sm text-slate-900"
                >
                  <option value="fixed-block">Legacy Fixed-Block</option>
                  <option value="kavach-ei">Kavach 4.0 + Electronic Interlocking</option>
                  <option value="moving-block">Moving-Block (CBTC / ETCS L3 / 5G-R)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 mb-1">Train Speed (km/h)</label>
                  <input
                    type="number"
                    min={30}
                    max={320}
                    value={delayForm.speedKmh}
                    onChange={(e) => setDelayForm({ ...delayForm, speedKmh: Number(e.target.value) })}
                    className="w-full rounded-lg bg-slate-100 border border-slate-200 px-3 py-2 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 mb-1">Segment Length (km)</label>
                  <input
                    type="number"
                    min={10}
                    max={1500}
                    value={delayForm.segmentLengthKm}
                    onChange={(e) => setDelayForm({ ...delayForm, segmentLengthKm: Number(e.target.value) })}
                    className="w-full rounded-lg bg-slate-100 border border-slate-200 px-3 py-2 text-sm text-slate-900"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={running}
                className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-blue-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-900 disabled:opacity-60 transition"
              >
                <Play className="h-4 w-4" />
                {running ? 'Calculating...' : 'Run Delay Simulation'}
              </button>
            </form>
          )}

          {activeTab === 'maintenance' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handlePredict('maintenance', maintForm);
              }}
              className="space-y-4 text-xs"
            >
              <div>
                <label className="flex justify-between text-slate-700 mb-1">
                  <span>WILD Wheel-Impact Force (kN)</span>
                  <span className="text-blue-800 font-semibold">{maintForm.wheelImpactKn} kN</span>
                </label>
                <input
                  type="range"
                  min={50}
                  max={450}
                  value={maintForm.wheelImpactKn}
                  onChange={(e) => setMaintForm({ ...maintForm, wheelImpactKn: Number(e.target.value) })}
                  className="w-full accent-cyan-400"
                />
              </div>

              <div>
                <label className="flex justify-between text-slate-700 mb-1">
                  <span>OMRS Axle Bearing Temperature (°C)</span>
                  <span className="text-blue-800 font-semibold">{maintForm.bearingTempC} °C</span>
                </label>
                <input
                  type="range"
                  min={25}
                  max={130}
                  value={maintForm.bearingTempC}
                  onChange={(e) => setMaintForm({ ...maintForm, bearingTempC: Number(e.target.value) })}
                  className="w-full accent-cyan-400"
                />
              </div>

              <div>
                <label className="flex justify-between text-slate-700 mb-1">
                  <span>DAS Fiber Acoustic Vibration (dB)</span>
                  <span className="text-blue-800 font-semibold">{maintForm.fiberVibrationDb} dB</span>
                </label>
                <input
                  type="range"
                  min={10}
                  max={95}
                  value={maintForm.fiberVibrationDb}
                  onChange={(e) => setMaintForm({ ...maintForm, fiberVibrationDb: Number(e.target.value) })}
                  className="w-full accent-cyan-400"
                />
              </div>

              <div>
                <label className="block text-slate-700 mb-1">Days Since Last USFD Car Scan</label>
                <input
                  type="number"
                  min={1}
                  max={365}
                  value={maintForm.daysSinceUsfd}
                  onChange={(e) => setMaintForm({ ...maintForm, daysSinceUsfd: Number(e.target.value) })}
                  className="w-full rounded-lg bg-slate-100 border border-slate-200 px-3 py-2 text-sm text-slate-900"
                />
              </div>

              <button
                type="submit"
                disabled={running}
                className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-blue-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-900 transition"
              >
                <Play className="h-4 w-4" />
                {running ? 'Evaluating...' : 'Simulate Fault Alerting'}
              </button>
            </form>
          )}

          {activeTab === 'congestion' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handlePredict('congestion', congForm);
              }}
              className="space-y-4 text-xs"
            >
              <div>
                <label className="flex justify-between text-slate-700 mb-1">
                  <span>Scheduled Trains / Hour</span>
                  <span className="text-blue-800 font-semibold">{congForm.trainsPerHour} trains/hr</span>
                </label>
                <input
                  type="range"
                  min={2}
                  max={55}
                  value={congForm.trainsPerHour}
                  onChange={(e) => setCongForm({ ...congForm, trainsPerHour: Number(e.target.value) })}
                  className="w-full accent-cyan-400"
                />
              </div>

              <div>
                <label className="flex justify-between text-slate-700 mb-1">
                  <span>Mixed Traffic Heterogeneity (%)</span>
                  <span className="text-blue-800 font-semibold">{congForm.mixedTrafficRatioPct}%</span>
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={congForm.mixedTrafficRatioPct}
                  onChange={(e) => setCongForm({ ...congForm, mixedTrafficRatioPct: Number(e.target.value) })}
                  className="w-full accent-cyan-400"
                />
              </div>

              <div>
                <label className="block text-slate-700 mb-1">Traction Propulsion Mode</label>
                <select
                  value={congForm.tractionType}
                  onChange={(e) => setCongForm({ ...congForm, tractionType: e.target.value })}
                  className="w-full rounded-lg bg-slate-100 border border-slate-200 px-3 py-2 text-sm text-slate-900"
                >
                  <option value="diesel">Diesel Traction</option>
                  <option value="electric">Electrified Catenary</option>
                  <option value="goa4-ato">GoA4 Optimized ATO (15–30% savings)</option>
                  <option value="hydrogen">PEM Hydrogen + Regen Battery</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 mb-1">Signalling Mode</label>
                  <select
                    value={congForm.signallingMode}
                    onChange={(e) => setCongForm({ ...congForm, signallingMode: e.target.value })}
                    className="w-full rounded-lg bg-slate-100 border border-slate-200 px-3 py-2 text-sm text-slate-900"
                  >
                    <option value="fixed-block">Fixed-Block</option>
                    <option value="kavach-ei">Kavach 4.0 + EI</option>
                    <option value="moving-block">Moving-Block</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-700 mb-1">Route Length (km)</label>
                  <input
                    type="number"
                    min={10}
                    max={1500}
                    value={congForm.routeKm}
                    onChange={(e) => setCongForm({ ...congForm, routeKm: Number(e.target.value) })}
                    className="w-full rounded-lg bg-slate-100 border border-slate-200 px-3 py-2 text-sm text-slate-900"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={running}
                className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-blue-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-900 transition"
              >
                <Play className="h-4 w-4" />
                {running ? 'Analyzing...' : 'Run Congestion & Energy Model'}
              </button>
            </form>
          )}

          {activeTab === 'recommend' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handlePredict('recommend', recForm);
              }}
              className="space-y-4 text-xs"
            >
              <div>
                <label className="block text-slate-700 mb-1">Primary Modernization Priority</label>
                <select
                  value={recForm.priority}
                  onChange={(e) => setRecForm({ ...recForm, priority: e.target.value })}
                  className="w-full rounded-lg bg-slate-100 border border-slate-200 px-3 py-2 text-sm text-slate-900"
                >
                  <option value="capacity">Increase Line Capacity Without New Tracks</option>
                  <option value="safety">SIL-4 Collision Protection &amp; Interlocking</option>
                  <option value="decarbonization">Decarbonize Non-Electrified Lines</option>
                  <option value="fog-resilience">Winter Fog &amp; Monsoon Obstacle Resilience</option>
                  <option value="freight-automation">Freight Coupling &amp; Wagon Inspection</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 mb-1">Corridor Archetype</label>
                <select
                  value={recForm.corridorType}
                  onChange={(e) => setRecForm({ ...recForm, corridorType: e.target.value })}
                  className="w-full rounded-lg bg-slate-100 border border-slate-200 px-3 py-2 text-sm text-slate-900"
                >
                  <option value="mainline">Mixed Mainline Corridor</option>
                  <option value="metro">Urban Metro Corridor</option>
                  <option value="high-speed">High-Speed Rail (HSR / RRTS)</option>
                  <option value="freight">Dedicated Freight Corridor</option>
                  <option value="non-electrified">Non-Electrified Branch Line</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={running}
                className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-blue-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-900 transition"
              >
                <Sparkles className="h-4 w-4" />
                {running ? 'Evaluating...' : 'Generate Technology Stack'}
              </button>
            </form>
          )}
        </div>

        {/* Simulated Output Display */}
        <div className="xl:col-span-7 panel rounded-lg p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-400/35 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                <AlertTriangle className="h-3 w-3" />
                SIMULATED OUTPUT
              </span>
              <h2 className="font-display text-lg font-bold text-slate-900 mt-1.5">
                {result?.module || 'Calculation Output'}
              </h2>
            </div>
          </div>

          {result?.outputs && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.entries(result.outputs)
                  .filter(([, v]) => !Array.isArray(v))
                  .map(([key, val]) => (
                    <div
                      key={key}
                      className="rounded-md bg-slate-100 border border-slate-200 p-3.5"
                    >
                      <p className="text-xs uppercase tracking-wider text-slate-600">
                        {key.replace(/([A-Z])/g, ' $1')}
                      </p>
                      <p className="text-base font-bold text-blue-800 mt-1">{String(val)}</p>
                    </div>
                  ))}
              </div>

              {Object.entries(result.outputs)
                .filter(([, v]) => Array.isArray(v))
                .map(([key, arr]) => (
                  <div key={key} className="rounded-md bg-slate-100 border border-slate-200 p-4">
                    <p className="text-xs font-semibold text-slate-700 mb-2 capitalize">
                      {key.replace(/([A-Z])/g, ' $1')}
                    </p>
                    <ul className="space-y-1.5 text-xs text-slate-700">
                      {arr.map((entry, idx) => (
                        <li key={idx}>• {entry}</li>
                      ))}
                    </ul>
                  </div>
                ))}
            </div>
          )}

          {result?.recommendations && (
            <div className="space-y-3">
              {result.recommendations.map((rec, idx) => (
                <div
                  key={idx}
                  className="rounded-md bg-slate-100 border border-blue-200 p-4 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-blue-800">{rec.technology}</p>
                    <span className="text-xs text-slate-600">{rec.pptSlide}</span>
                  </div>
                  <p className="text-xs text-slate-700">{rec.reason}</p>
                </div>
              ))}
            </div>
          )}

          {result?.methodology && (
            <p className="text-xs text-slate-600 border-t border-slate-200 pt-3">
              <strong className="text-slate-700">Transparent Formula Basis:</strong> {result.methodology}
            </p>
          )}
        </div>
      </div>

      {/* Baseline Demonstration Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="panel rounded-lg p-6 space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Simulated Delay Curve: Fixed-Block vs Moving-Block
            </h3>
            <p className="text-xs text-slate-600">
              Demonstration dataset illustrating peak-hour congestion smoothing
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={corridorSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#dbe2e8" />
                <XAxis dataKey="hour" stroke="#526477" tick={{ fontSize: 11 }} />
                <YAxis stroke="#526477" tick={{ fontSize: 11 }} unit="m" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#dbe2e8',
                    borderRadius: '12px',
                  }}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="fixedBlockDelayMin"
                  name="Fixed-Block Delay (min)"
                  stroke="#f59e0b"
                  fill="#f59e0b"
                  fillOpacity={0.18}
                />
                <Area
                  type="monotone"
                  dataKey="movingBlockDelayMin"
                  name="Moving-Block Delay (min)"
                  stroke="#235d89"
                  fill="#235d89"
                  fillOpacity={0.22}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel rounded-lg p-6 space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Simulated Propulsion Energy &amp; Tailpipe CO₂ Index
            </h3>
            <p className="text-xs text-slate-600">
              Illustrative comparison reflecting GoA4 (15–30% savings) &amp; zero-emission Hydrogen fuel cells
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={energyComparison}>
                <CartesianGrid strokeDasharray="3 3" stroke="#dbe2e8" />
                <XAxis dataKey="mode" stroke="#526477" tick={{ fontSize: 10 }} />
                <YAxis stroke="#526477" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#dbe2e8',
                    borderRadius: '12px',
                  }}
                />
                <Legend />
                <Bar dataKey="relativeEnergyIndex" name="Energy Index" fill="#397ba5" radius={[5, 5, 0, 0]} />
                <Bar dataKey="co2Index" name="Tailpipe CO₂ Index" fill="#10b981" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

