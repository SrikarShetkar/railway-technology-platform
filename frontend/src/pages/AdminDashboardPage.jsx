import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Edit3,
  Lock,
  MessageSquare,
  Plus,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { ErrorState, LoadingState } from '../components/CommonUI';

const TABS = [
  { id: 'technologies', label: 'Global Technologies' },
  { id: 'india', label: 'India Progress' },
  { id: 'future', label: 'Future Innovations' },
  { id: 'research', label: 'Research & Patents' },
  { id: 'feedback', label: 'User Feedback' },
];

export default function AdminDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const { addToast } = useToast();

  const [activeTab, setActiveTab] = useState('technologies');
  const [data, setData] = useState({
    technologies: [],
    india: [],
    future: [],
    research: [],
    feedback: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingItem, setEditingItem] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Unified form fields depending on activeTab
  const [formState, setFormState] = useState({});

  const loadAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [techRes, indRes, futRes, resRes, fbRes] = await Promise.all([
        api.getTechnologies(),
        api.getIndiaProgress(),
        api.getFutureInnovations(),
        api.getResearch(),
        api.getFeedback(),
      ]);
      setData({
        technologies: techRes.data || [],
        india: indRes.data || [],
        future: futRes.data || [],
        research: resRes.data || [],
        feedback: fbRes.data || [],
      });
    } catch (err) {
      setError(err.message || 'Unable to load admin records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      loadAll();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [user, authLoading]);

  if (authLoading) return <LoadingState label="Checking administrator session..." />;

  if (!user) {
    return (
      <div className="panel rounded-lg p-10 text-center max-w-lg mx-auto space-y-4">
        <Lock className="h-10 w-10 text-blue-800 mx-auto" />
        <h1 className="font-display text-2xl font-bold text-slate-900">Admin Authentication Required</h1>
        <p className="text-sm text-slate-700">
          Sign in with an administrator account to create, edit, or delete railway technology records
          and review user feedback.
        </p>
        <Link
          to="/login"
          className="inline-flex items-center gap-2 rounded-md bg-blue-800 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Go to Sign In
        </Link>
      </div>
    );
  }

  if (user.role !== 'admin') {
    return (
      <div className="panel rounded-lg p-10 text-center max-w-lg mx-auto space-y-4 border border-amber-400/30">
        <ShieldCheck className="h-10 w-10 text-amber-800 mx-auto" />
        <h1 className="font-display text-2xl font-bold text-slate-900">Role-Based Access Restricted</h1>
        <p className="text-sm text-slate-700">
          You are signed in as <strong className="text-slate-900">{user.email}</strong> with role{' '}
          <strong className="text-amber-800">{user.role}</strong>. Administrator privileges are required.
        </p>
      </div>
    );
  }

  const openCreateModal = () => {
    setEditingItem(null);
    if (activeTab === 'technologies') {
      setFormState({
        name: '',
        shortName: '',
        category: 'Communication',
        overview: '',
        howItWorks: '',
        globalStatus: '',
        indianStatus: '',
        futurePotential: '',
        keyMetricValue: '',
        sourceSlide: 'Admin Entry',
      });
    } else if (activeTab === 'india') {
      setFormState({
        title: '',
        category: 'ATP & Signalling',
        status: '',
        summary: '',
        sourceSlide: 'Slide 10',
      });
    } else if (activeTab === 'future') {
      setFormState({
        name: '',
        shortName: '',
        horizonStage: 'Field Pilots',
        description: '',
        workingMechanism: '',
        implementationStatus: '',
        futureScope: '',
        targetMetric: '',
        sourceSlide: 'Slide 6',
      });
    } else if (activeTab === 'research') {
      setFormState({
        title: '',
        type: 'Patent',
        codeOrRef: '',
        technologySlug: 'frmcs-5g-r',
        technologyName: 'FRMCS (5G-R)',
        category: 'Global Core Technology',
        organizations: '',
        summary: '',
        sourceSlide: 'Slide 3',
      });
    }
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setFormState({ ...item });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const apiMap = {
        technologies: { create: api.createTechnology, update: api.updateTechnology },
        india: { create: api.createIndiaProgress, update: api.updateIndiaProgress },
        future: { create: api.createFutureInnovation, update: api.updateFutureInnovation },
        research: { create: api.createResearch, update: api.updateResearch },
      };
      const handlers = apiMap[activeTab];
      if (editingItem) {
        await handlers.update(editingItem._id, formState);
        addToast('Record updated in MongoDB.', 'success');
      } else {
        await handlers.create(formState);
        addToast('New record created in MongoDB.', 'success');
      }
      setModalOpen(false);
      loadAll();
    } catch (err) {
      addToast(err.message || 'Save failed.', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      if (activeTab === 'technologies') await api.deleteTechnology(id);
      if (activeTab === 'india') await api.deleteIndiaProgress(id);
      if (activeTab === 'future') await api.deleteFutureInnovation(id);
      if (activeTab === 'research') await api.deleteResearch(id);
      if (activeTab === 'feedback') await api.deleteFeedback(id);
      addToast('Record deleted.', 'success');
      loadAll();
    } catch (err) {
      addToast(err.message || 'Delete failed.', 'error');
    }
  };

  const toggleFeedbackStatus = async (fb) => {
    try {
      const nextStatus = fb.status === 'reviewed' ? 'new' : 'reviewed';
      await api.updateFeedbackStatus(fb._id, nextStatus);
      addToast(`Feedback marked as ${nextStatus}.`, 'success');
      loadAll();
    } catch (err) {
      addToast(err.message || 'Unable to update status.', 'error');
    }
  };

  const currentList = data[activeTab] || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-800">
            <ShieldCheck className="h-4 w-4" />
            Protected Admin Portal
          </div>
          <h1 className="font-display text-3xl font-bold text-slate-900 mt-1">
            Platform Content &amp; Feedback Manager
          </h1>
        </div>
        {activeTab !== 'feedback' && (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-md bg-blue-800 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-900 transition"
          >
            <Plus className="h-4 w-4" />
            Add New Record
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`rounded-md px-4 py-2 text-xs font-semibold border transition ${
              activeTab === t.id
                ? 'bg-blue-800 text-white border-blue-200'
                : 'bg-slate-100 text-slate-700 border-slate-200 hover:border-blue-200'
            }`}
          >
            {t.label} ({(data[t.id] || []).length})
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingState label="Loading records…" />
      ) : error ? (
        <ErrorState message={error} onRetry={loadAll} />
      ) : activeTab === 'feedback' ? (
        <div className="space-y-3">
          {currentList.length === 0 ? (
            <div className="panel rounded-lg p-8 text-center text-sm text-slate-600">
              No feedback submissions yet.
            </div>
          ) : (
            currentList.map((fb) => (
              <div key={fb._id} className="panel rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-blue-800" />
                    <span className="font-semibold text-slate-900 text-sm">{fb.name}</span>
                    <span className="text-xs text-slate-600">({fb.email})</span>
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                        fb.status === 'reviewed'
                          ? 'bg-emerald-500/20 text-emerald-800'
                          : 'bg-amber-500/20 text-amber-800'
                      }`}
                    >
                      {fb.status}
                    </span>
                  </div>
                  <p className="text-xs text-blue-800">
                    {fb.topic} · Rating: {fb.rating}/5
                  </p>
                  <p className="text-sm text-slate-700">{fb.message}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleFeedbackStatus(fb)}
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-800 hover:bg-emerald-500/20"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {fb.status === 'reviewed' ? 'Reopen' : 'Mark Reviewed'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(fb._id)}
                    className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-2 text-rose-800 hover:bg-rose-500/20"
                    title="Delete feedback"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="panel rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-slate-100 text-xs uppercase tracking-wider text-slate-600">
                  <th className="py-3 px-5 border-b border-slate-200">Title / Name</th>
                  <th className="py-3 px-5 border-b border-slate-200">Category / Stage</th>
                  <th className="py-3 px-5 border-b border-slate-200">Source</th>
                  <th className="py-3 px-5 border-b border-slate-200 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {currentList.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-100">
                    <td className="py-3.5 px-5 font-medium text-slate-900">
                      {item.name || item.title}
                    </td>
                    <td className="py-3.5 px-5 text-xs text-blue-800">
                      {item.category || item.horizonStage || item.type}
                    </td>
                    <td className="py-3.5 px-5 text-xs text-slate-600">{item.sourceSlide}</td>
                    <td className="py-3.5 px-5 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs text-blue-800 hover:bg-blue-50"
                      >
                        <Edit3 className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item._id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs text-rose-800 hover:bg-rose-500/20"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75  p-4 overflow-y-auto">
          <div className="panel w-full max-w-xl rounded-lg p-6 border border-blue-200 relative my-8">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 text-slate-600 hover:text-slate-900"
            >
              <X className="h-5 w-5" />
            </button>
            <h2 className="font-display text-xl font-bold text-slate-900 mb-4">
              {editingItem ? 'Edit Record' : 'Create New Record'}
            </h2>

            <form onSubmit={handleSave} className="space-y-3 text-xs">
              {activeTab === 'technologies' && (
                <>
                  <Input label="Technology Name" value={formState.name} onChange={(v) => setFormState({ ...formState, name: v })} required />
                  <div className="grid grid-cols-2 gap-3">
                    <Input label="Short Name" value={formState.shortName} onChange={(v) => setFormState({ ...formState, shortName: v })} required />
                    <Input label="Category" value={formState.category} onChange={(v) => setFormState({ ...formState, category: v })} required />
                  </div>
                  <TextArea label="Overview" value={formState.overview} onChange={(v) => setFormState({ ...formState, overview: v })} required />
                  <TextArea label="How It Works" value={formState.howItWorks} onChange={(v) => setFormState({ ...formState, howItWorks: v })} required />
                  <Input label="Global Status" value={formState.globalStatus} onChange={(v) => setFormState({ ...formState, globalStatus: v })} required />
                  <Input label="Indian Status" value={formState.indianStatus} onChange={(v) => setFormState({ ...formState, indianStatus: v })} required />
                  <Input label="Future Potential" value={formState.futurePotential} onChange={(v) => setFormState({ ...formState, futurePotential: v })} required />
                </>
              )}

              {activeTab === 'india' && (
                <>
                  <Input label="Initiative Title" value={formState.title} onChange={(v) => setFormState({ ...formState, title: v })} required />
                  <div className="grid grid-cols-2 gap-3">
                    <Select
                      label="Category"
                      value={formState.category}
                      onChange={(v) => setFormState({ ...formState, category: v })}
                      options={[
                        'ATP & Signalling',
                        'High-Speed & RRTS',
                        'Driverless Metro',
                        'Digital Backbone & Maintenance',
                        'Clean Propulsion',
                        'Strategic Opportunity',
                      ]}
                    />
                    <Input label="Status" value={formState.status} onChange={(v) => setFormState({ ...formState, status: v })} required />
                  </div>
                  <TextArea label="Summary" value={formState.summary} onChange={(v) => setFormState({ ...formState, summary: v })} required />
                  <Input label="Source Slide" value={formState.sourceSlide} onChange={(v) => setFormState({ ...formState, sourceSlide: v })} required />
                </>
              )}

              {activeTab === 'future' && (
                <>
                  <Input label="Innovation Name" value={formState.name} onChange={(v) => setFormState({ ...formState, name: v })} required />
                  <div className="grid grid-cols-2 gap-3">
                    <Input label="Short Name" value={formState.shortName} onChange={(v) => setFormState({ ...formState, shortName: v })} required />
                    <Input label="Horizon Stage" value={formState.horizonStage} onChange={(v) => setFormState({ ...formState, horizonStage: v })} required />
                  </div>
                  <TextArea label="Description" value={formState.description} onChange={(v) => setFormState({ ...formState, description: v })} required />
                  <TextArea label="Working Mechanism" value={formState.workingMechanism} onChange={(v) => setFormState({ ...formState, workingMechanism: v })} required />
                  <Input label="Implementation Status" value={formState.implementationStatus} onChange={(v) => setFormState({ ...formState, implementationStatus: v })} required />
                  <Input label="Future Scope" value={formState.futureScope} onChange={(v) => setFormState({ ...formState, futureScope: v })} required />
                  <Input label="Source Slide" value={formState.sourceSlide} onChange={(v) => setFormState({ ...formState, sourceSlide: v })} required />
                </>
              )}

              {activeTab === 'research' && (
                <>
                  <Input label="Title" value={formState.title} onChange={(v) => setFormState({ ...formState, title: v })} required />
                  <div className="grid grid-cols-2 gap-3">
                    <Select
                      label="Type"
                      value={formState.type}
                      onChange={(v) => setFormState({ ...formState, type: v })}
                      options={['Patent', 'Publication', 'Report']}
                    />
                    <Input label="Patent / Reference Code" value={formState.codeOrRef} onChange={(v) => setFormState({ ...formState, codeOrRef: v })} required />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Input label="Technology Name" value={formState.technologyName} onChange={(v) => setFormState({ ...formState, technologyName: v })} required />
                    <Select
                      label="Category"
                      value={formState.category}
                      onChange={(v) => setFormState({ ...formState, category: v })}
                      options={['Global Core Technology', 'Future Innovation', 'Indian Railways']}
                    />
                  </div>
                  <Input label="Organizations" value={formState.organizations} onChange={(v) => setFormState({ ...formState, organizations: v })} />
                  <TextArea label="Summary" value={formState.summary} onChange={(v) => setFormState({ ...formState, summary: v })} required />
                  <Input label="Source Slide" value={formState.sourceSlide} onChange={(v) => setFormState({ ...formState, sourceSlide: v })} required />
                </>
              )}

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-800 px-4 py-2 font-semibold text-white"
                >
                  Save to MongoDB
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function Input({ label, value, onChange, required = false }) {
  return (
    <div>
      <label className="block text-slate-700 mb-1">{label}</label>
      <input
        type="text"
        required={required}
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg bg-slate-100 border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-200 focus:outline-none"
      />
    </div>
  );
}

function TextArea({ label, value, onChange, required = false }) {
  return (
    <div>
      <label className="block text-slate-700 mb-1">{label}</label>
      <textarea
        rows={2}
        required={required}
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg bg-slate-100 border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-200 focus:outline-none"
      />
    </div>
  );
}

function Select({ label, value, onChange, options }) {
  return (
    <div>
      <label className="block text-slate-700 mb-1">{label}</label>
      <select
        value={value || options[0]}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg bg-slate-100 border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-200 focus:outline-none"
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
}

