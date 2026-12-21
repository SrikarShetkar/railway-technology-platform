import { useState } from 'react';
import { MessageSquarePlus, Send, X } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../hooks/useToast';

export default function FeedbackModal({ open, onClose }) {
  const { addToast } = useToast();
  const [form, setForm] = useState({
    name: '',
    email: '',
    topic: 'General Platform Feedback',
    rating: 5,
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.submitFeedback(form);
      addToast('Thank you. Your feedback has been submitted.', 'success');
      setForm({ name: '', email: '', topic: 'General Platform Feedback', rating: 5, message: '' });
      onClose();
    } catch (err) {
      addToast(err.message || 'Unable to submit feedback.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70  p-4">
      <div className="panel w-full max-w-lg rounded-lg p-6 border border-blue-200 relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-600 hover:text-slate-900"
          aria-label="Close feedback modal"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2.5 mb-4">
          <div className="h-9 w-9 rounded-md bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-800">
            <MessageSquarePlus className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Submit Platform Feedback</h2>
            <p className="text-xs text-slate-600">Your feedback will be reviewed by the workspace administrator.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Your Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Ananya Rao"
                className="w-full rounded-lg bg-slate-100 border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-200 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Email</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full rounded-lg bg-slate-100 border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-200 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">Topic</label>
              <select
                value={form.topic}
                onChange={(e) => setForm({ ...form, topic: e.target.value })}
                className="w-full rounded-lg bg-slate-100 border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-200 focus:outline-none"
              >
                <option>General Platform Feedback</option>
                <option>FRMCS &amp; Moving-Block Signalling</option>
                <option>Indian Railway Modernization (Kavach 4.0)</option>
                <option>AI Analytics &amp; Digital Twin Demo</option>
                <option>Future Railway Innovations</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Rating</label>
              <select
                value={form.rating}
                onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
                className="w-full rounded-lg bg-slate-100 border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-200 focus:outline-none"
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>
                    {r} / 5
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Message</label>
            <textarea
              rows={3}
              required
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Share suggestions, technology requests, or review notes..."
              className="w-full rounded-lg bg-slate-100 border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-200 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-800 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-900 disabled:opacity-60 transition"
            >
              <Send className="h-4 w-4" />
              {submitting ? 'Submitting...' : 'Submit Feedback'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

