import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { AlertTriangle, GitBranch, LocateFixed, Maximize2, Network, Pause, Play, RotateCcw, TrainFront } from 'lucide-react';
import { DemoBanner } from '../components/CommonUI';

// Approximate public station coordinates (decimal degrees), not surveyed track geometry.
// Sources: station articles on Wikipedia; NCRTC SKK EOI (2023) for Sarai Kale Khan.
// All congestion values and route links below are fictional simulation inputs.
const STATIONS = [
  { id: 'NDLS', name: 'New Delhi', lat: 28.6428, lng: 77.21908, congestion: 'High' },
  { id: 'GZB', name: 'Ghaziabad Junction', lat: 28.6505, lng: 77.4318, congestion: 'Moderate' },
  { id: 'SKK', name: 'Sarai Kale Khan RRTS', lat: 28.590185, lng: 77.257939, congestion: 'Optimal' },
  { id: 'GZR', name: 'Ghaziabad RRTS', lat: 28.6723652, lng: 77.4113199, congestion: 'Moderate' },
  { id: 'MRTS', name: 'Meerut South RRTS', lat: 28.90388, lng: 77.63203, congestion: 'Optimal' },
  { id: 'ALJN', name: 'Aligarh Junction', lat: 27.88958, lng: 78.07456, congestion: 'Optimal' },
  { id: 'TDL', name: 'Tundla Junction', lat: 27.2077, lng: 78.2336, congestion: 'High' },
  { id: 'KRJ', name: 'Khurja Junction', lat: 28.2078, lng: 77.8181, congestion: 'Optimal' },
  { id: 'ETW', name: 'Etawah Junction', lat: 26.7865, lng: 79.0223, congestion: 'Optimal' },
  { id: 'CNB', name: 'Kanpur Central', lat: 26.4539, lng: 80.3512, congestion: 'Moderate' },
  { id: 'BRC', name: 'Vadodara Junction', lat: 22.3108, lng: 73.1809, congestion: 'Optimal' },
];
const PRIMARY = ['NDLS', 'GZB', 'KRJ', 'ALJN', 'TDL', 'ETW', 'CNB'];
const ALTERNATE = ['NDLS', 'GZB', 'KRJ', 'ETW', 'CNB'];
const RRTS = ['SKK', 'GZR', 'MRTS'];
const FREIGHT = ['GZB', 'KRJ', 'CNB', 'BRC'];
const NORTH = STATIONS.filter(st => st.id !== 'BRC');
const COLORS = { High: '#d97706', Moderate: '#2563eb', Optimal: '#059669', Fault: '#dc2626' };
const INITIAL_TRAINS = [
  {
    id: 'TR-VB1',
    name: 'Vande Bharat Express (Sim)',
    tech: 'Kavach 4.0 + AI C-DAS',
    route: PRIMARY,
    altRoute: ALTERNATE,
    speedKmh: 160,
    progress: 0.15,
    status: 'On Time',
    delayMin: 0,
  },
  {
    id: 'TR-NB2',
    name: 'Namo Bharat RRTS (Sim)',
    tech: 'ETCS Level 2 over LTE',
    route: RRTS,
    altRoute: RRTS,
    speedKmh: 160,
    progress: 0.45,
    status: 'On Time',
    delayMin: 0,
  },
  {
    id: 'TR-DFC3',
    name: 'Freight scenario (Sim)',
    tech: 'OMRS + WILD + Edge-AI',
    route: FREIGHT,
    altRoute: FREIGHT,
    speedKmh: 100,
    progress: 0.62,
    status: 'C-DAS Advisory',
    delayMin: 3,
  },
];

function getStation(id) {
  return STATIONS.find((s) => s.id === id);
}

function points(route) {
  return route.map(id => { const st = getStation(id); return L.latLng(st.lat, st.lng); });
}

function interpolatePath(route, progress) {
  const pts = points(route);
  const lengths = pts.slice(1).map((pt, i) => pts[i].distanceTo(pt));
  let remaining = Math.max(0, Math.min(1, progress)) * lengths.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lengths.length; i++) {
    if (remaining <= lengths[i] || i === lengths.length - 1) {
      const t = lengths[i] ? Math.min(1, remaining / lengths[i]) : 0;
      return L.latLng(pts[i].lat + (pts[i+1].lat - pts[i].lat) * t, pts[i].lng + (pts[i+1].lng - pts[i].lng) * t);
    }
    remaining -= lengths[i];
  }
  return pts[0];
}
const trainIcon = (tr, selected) => {
  const color = tr.status === 'Delayed' ? '#dc2626' : tr.status.includes('Rerouted') ? '#059669' : '#1e40af';
  return L.divIcon({
    className: '', iconSize: [32, 32], iconAnchor: [16, 16],
    html: `<span style="display:grid;place-items:center;width:32px;height:32px;background:${color};border:2px solid white;border-radius:7px;box-shadow:0 1px 5px #0f172a66;outline:${selected ? '2px solid #0f172a' : 'none'};color:white;font-size:17px;font-weight:700" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="16" rx="4"/><path d="M5 11h14M9 19l-2 3m8-3 2 3M12 3v8"/><circle cx="9" cy="15" r="1"/><circle cx="15" cy="15" r="1"/></svg></span>`,
  });
};

function GeographicNetwork({ trains, rerouted, faultNode, selectedTrainId, onSelectTrain }) {
  const container = useRef(null);
  const mapRef = useRef(null);
  const routeLayer = useRef(null);
  const stationsRef = useRef(new Map());
  const trainMarkers = useRef(new Map());
  const selectRef = useRef(onSelectTrain);
  selectRef.current = onSelectTrain;
  const [tileError, setTileError] = useState(false);
  const [tileReady, setTileReady] = useState(false);

  useEffect(() => {
    const map = L.map(container.current, { scrollWheelZoom: false, zoomControl: true, maxZoom: 18 });
    mapRef.current = map;
    map.attributionControl.setPrefix('Leaflet');
    const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
    }).addTo(map);
    tiles.on('tileerror', () => setTileError(true));
    tiles.on('tileload', () => setTileReady(true));
    tiles.on('loading', () => { setTileError(false); setTileReady(false); });
    routeLayer.current = L.layerGroup().addTo(map);
    const stationPane = map.createPane('stationPins');
    stationPane.style.zIndex = '450';
    for (const st of STATIONS) {
      const marker = L.circleMarker([st.lat, st.lng], { pane: 'stationPins', radius: 6, color: COLORS[st.congestion], fillColor: '#fff', fillOpacity: 1, weight: 3 })
        .bindTooltip(st.name, { direction: 'top', offset: [0, -7] })
        .bindPopup(`<strong>${st.name}</strong><br>Simulated station condition: ${st.congestion}`)
        .addTo(map);
      stationsRef.current.set(st.id, marker);
    }
    map.fitBounds(NORTH.map(st => [st.lat, st.lng]), { padding: [30, 30], maxZoom: 8, animate: false });
    L.control.scale({ imperial: false, position: 'bottomleft' }).addTo(map);
    const observer = new ResizeObserver(() => map.invalidateSize({ pan: false }));
    observer.observe(container.current);
    return () => {
      observer.disconnect();
      map.remove();
      mapRef.current = null;
      routeLayer.current = null;
      stationsRef.current.clear();
      trainMarkers.current.clear();
    };
  }, []);

  useEffect(() => {
    const layer = routeLayer.current;
    if (!layer) return;
    layer.clearLayers();
    function route(ids, color, label, dashArray, weight = 4) {
      L.polyline(points(ids), { color, weight, opacity: 0.9, dashArray })
        .bindTooltip(label, { sticky: true }).addTo(layer);
    }
    route(FREIGHT, '#64748b', 'Illustrative freight scenario', '3 8', 3);
    route(RRTS, '#0891b2', 'Approximate RRTS links', '8 6');
    route(PRIMARY, '#1e40af', 'Approximate main corridor', '8 6');
    route(['KRJ', 'ETW'], rerouted ? '#059669' : '#64748b', 'Hypothetical detour — not a verified rail path', '3 8', rerouted ? 5 : 3);
    if (faultNode === 'TDL') route(['ALJN', 'TDL', 'ETW'], '#dc2626', 'Simulated disruption', '5 7', 5);
    for (const st of STATIONS) {
      const marker = stationsRef.current.get(st.id);
      const status = st.id === faultNode ? 'Fault' : st.congestion;
      marker?.setStyle({ color: COLORS[status] });
      marker?.setPopupContent(`<strong>${st.name}</strong><br>Simulated station condition: ${status}`);
    }
  }, [rerouted, faultNode]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    for (const tr of trains) {
      const pos = interpolatePath(rerouted ? tr.altRoute : tr.route, tr.progress);
      const selected = tr.id === selectedTrainId;
      const key = `${selected}:${tr.status}`;
      const existing = trainMarkers.current.get(tr.id);
      if (existing) {
        existing.marker.setLatLng(pos);
        if (existing.key !== key) {
          existing.marker.setIcon(trainIcon(tr, selected));
          existing.marker.setTooltipContent(`${tr.name} · ${tr.status}`);
          existing.key = key;
        }
      } else {
        const marker = L.marker(pos, { icon: trainIcon(tr, selected), title: tr.name, alt: tr.name, keyboard: true, zIndexOffset: 200 })
          .bindTooltip(`${tr.name} · ${tr.status}`, { direction: 'top', offset: [0, -17] })
          .addTo(map);
        marker.on('click', () => selectRef.current(tr.id));
        trainMarkers.current.set(tr.id, { marker, key });
      }
    }
  }, [trains, rerouted, selectedTrainId]);

  const fit = (stations) => mapRef.current?.fitBounds(stations.map(st => [st.lat, st.lng]), { padding: [30, 30], maxZoom: 9, animate: false });
  const focusTrain = () => {
    const marker = trainMarkers.current.get(selectedTrainId)?.marker;
    if (marker) mapRef.current?.setView(marker.getLatLng(), 9, { animate: false });
  };
  return (
    <section className="panel rounded-lg overflow-hidden min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Geographic network</h2>
          <p className="text-xs text-slate-600 mt-1">Real station locations · approximate simulation links</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => fit(NORTH)} className="rail-button rail-button-secondary text-xs">Northern corridor</button>
          <button type="button" onClick={() => fit(STATIONS)} className="rail-button rail-button-secondary text-xs"><Maximize2 size={14} /> All stations</button>
          <button type="button" onClick={focusTrain} className="rail-button rail-button-secondary text-xs"><LocateFixed size={14} /> Locate train</button>
        </div>
      </div>
      <div className="relative isolate">
        <div ref={container} className="w-full h-[420px] sm:h-[480px] xl:h-[540px] bg-slate-100" aria-label="Interactive geographic railway simulation map" />
        {tileError && <div role="status" className="absolute z-[1000] top-3 left-14 right-3 rounded border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">Some map tiles are unavailable. Check your internet connection; simulated station and train overlays are still visible.</div>}
        {!tileError && !tileReady && <div role="status" className="absolute z-[1000] top-3 left-14 rounded bg-white px-3 py-2 text-xs text-slate-700 shadow">Loading geographic map…</div>}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-t border-slate-200 text-xs text-slate-600">
        <span>Dashed lines represent scenario links, not surveyed tracks. Train positions are accelerated and synthetic.</span>
        <a href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noreferrer" className="text-blue-800 underline">Report a map issue</a>
      </div>
    </section>
  );
}

export default function DigitalTwinPage() {
  const [trains, setTrains] = useState(INITIAL_TRAINS);
  const [playing, setPlaying] = useState(true);
  const [rerouted, setRerouted] = useState(false);
  const [faultNode, setFaultNode] = useState(null);
  const [selectedTrainId, setSelectedTrainId] = useState('TR-VB1');

  useEffect(() => {
    if (!playing) return;
    const interval = setInterval(() => {
      setTrains((prev) =>
        prev.map((tr) => {
          const speedStep = (tr.speedKmh / 160) * 0.008 * (tr.status === 'Delayed' ? 0.55 : 1);
          const nextProg = tr.progress + speedStep;
          return {
            ...tr,
            progress: nextProg >= 1 ? 0 : nextProg,
          };
        })
      );
    }, 60);
    return () => clearInterval(interval);
  }, [playing]);

  const injectDelay = () => {
    setRerouted(false);
    setFaultNode('TDL');
    setTrains((prev) =>
      prev.map((tr) =>
        tr.id === 'TR-VB1'
          ? { ...tr, status: 'Delayed', delayMin: 14 }
          : tr
      )
    );
  };

  const toggleRouteSwitch = () => {
    const nextRerouted = !rerouted;
    setRerouted(nextRerouted);
    setTrains((prev) =>
      prev.map((tr) =>
        tr.id === 'TR-VB1'
          ? {
              ...tr,
              status: nextRerouted ? 'Rerouted (Scenario)' : faultNode ? 'Delayed' : 'On Time',
              delayMin: nextRerouted ? 2 : faultNode ? 14 : 0,
            }
          : tr
      )
    );
  };

  const resetSim = () => {
    setFaultNode(null);
    setRerouted(false);
    setTrains(INITIAL_TRAINS);
    setPlaying(true);
    setSelectedTrainId(INITIAL_TRAINS[0].id);
  };

  const selectedTrain = trains.find((t) => t.id === selectedTrainId) || trains[0];

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-800">
          <Network className="h-4 w-4" />
          Interactive Network Simulation
        </div>
        <h1 className="font-display text-3xl font-bold text-slate-900">
          Network simulation
        </h1>
        <DemoBanner title="Simulated Network Twin">
          Public geographic basemap and approximate station locations. Train movement, congestion, delay and detours are simulated; no live GPS or verified track routing.
        </DemoBanner>
      </div>

      {/* Control Bar */}
      <div className="panel rounded-lg p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-md bg-blue-50 border border-blue-200 px-4 py-2 text-xs font-semibold text-blue-800 hover:bg-blue-50 transition"
          >
            {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {playing ? 'Pause Twin' : 'Resume Twin'}
          </button>

          <button
            type="button"
            onClick={injectDelay}
            className="inline-flex items-center gap-1.5 rounded-md bg-amber-500/15 border border-amber-400/35 px-4 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-500/25 transition"
          >
            <AlertTriangle className="h-4 w-4" />
            Inject bottleneck
          </button>

          <button
            type="button"
            onClick={toggleRouteSwitch}
            className={`inline-flex items-center gap-1.5 rounded-md border px-4 py-2 text-xs font-semibold transition ${
              rerouted
                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-800'
                : 'bg-blue-50 border-blue-400/35 text-blue-800 hover:bg-blue-50'
            }`}
          >
            <GitBranch className="h-4 w-4" />
            {rerouted ? 'Restore primary route' : 'Activate bypass'}
          </button>

          <button
            type="button"
            onClick={resetSim}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 transition"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" /> Optimal
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-blue-500" /> Moderate
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> High congestion
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-red-600" /> Fault
          </span>
        </div>
      </div>

      {/* Geographic network + selected train telemetry */}
      <div className="grid grid-cols-1 gap-4">
        <GeographicNetwork trains={trains} rerouted={rerouted} faultNode={faultNode} selectedTrainId={selectedTrainId} onSelectTrain={setSelectedTrainId} />

        {/* Train Selector & Live Twin State Panel */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="panel rounded-lg p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Simulated trains
            </h2>
            <div className="space-y-2">
              {trains.map((tr) => (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => setSelectedTrainId(tr.id)}
                  className={`w-full text-left rounded-md p-3 border transition ${
                    tr.id === selectedTrainId
                      ? 'bg-blue-50 border-blue-200'
                      : 'bg-slate-100 border-slate-200 hover:border-blue-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <TrainFront className="h-3.5 w-3.5 text-blue-800" />
                      {tr.name}
                    </span>
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                        tr.status === 'Delayed'
                          ? 'bg-red-600/20 text-rose-800'
                          : tr.status.includes('Rerouted')
                            ? 'bg-emerald-500/20 text-emerald-800'
                            : 'bg-blue-50 text-blue-800'
                      }`}
                    >
                      {tr.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{tr.tech}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="panel rounded-lg p-5 space-y-3 text-xs">
            <h3 className="text-sm font-bold text-slate-900">Selected train telemetry</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-md bg-slate-100 border border-slate-200 p-3">
                <p className="text-slate-600">Design Speed</p>
                <p className="text-base font-bold text-blue-800">{selectedTrain.speedKmh} km/h</p>
              </div>
              <div className="rounded-md bg-slate-100 border border-slate-200 p-3">
                <p className="text-slate-600">Simulated Delay</p>
                <p className="text-base font-bold text-slate-900">+{selectedTrain.delayMin} min</p>
              </div>
            </div>
            <div className="rounded-md bg-slate-100 border border-slate-200 p-3">
              <p className="text-slate-600 mb-1">Scenario path</p>
              <p className="font-mono text-blue-800">
                {(rerouted ? selectedTrain.altRoute : selectedTrain.route).join(' → ')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

