import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import api from '../lib/api';
import toast from 'react-hot-toast';

export default function NewEventPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', location: '',
    startsAt: '', endsAt: '', capacity: '',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    status: 'DRAFT' as 'DRAFT' | 'PUBLISHED',
  });

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.startsAt || !form.endsAt) { toast.error('Please set start and end dates'); return; }
    if (new Date(form.endsAt) <= new Date(form.startsAt)) { toast.error('End must be after start'); return; }
    setLoading(true);
    try {
      const { data } = await api.post('/events', {
        ...form,
        capacity: form.capacity ? parseInt(form.capacity) : undefined,
      });
      await queryClient.invalidateQueries({ queryKey: ['events'] });
      toast.success('Event created!');
      navigate(`/events/${data.data.event.id}`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create event');
    } finally { setLoading(false); }
  };

  return (
    <div className="p-8 max-w-2xl">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => navigate(-1)} className="text-slate-400 hover:text-white transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-white">Create Event</h1>
          <p className="text-slate-400 text-sm">Fill in the details for your new event</p>
        </div>
      </div>

      <div className="card p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="label">Event Title *</label>
            <input required value={form.title} onChange={e => set('title', e.target.value)}
              className="input" placeholder="Annual Team Meetup" />
          </div>

          <div>
            <label className="label">Description</label>
            <textarea value={form.description} onChange={e => set('description', e.target.value)}
              className="input min-h-24 resize-none" placeholder="Tell your guests what to expect..." />
          </div>

          <div>
            <label className="label">Location</label>
            <input value={form.location} onChange={e => set('location', e.target.value)}
              className="input" placeholder="Addis Ababa, Ethiopia or Online" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Start Date & Time *</label>
              <input type="datetime-local" required value={form.startsAt}
                onChange={e => set('startsAt', e.target.value)} className="input" />
            </div>
            <div>
              <label className="label">End Date & Time *</label>
              <input type="datetime-local" required value={form.endsAt}
                onChange={e => set('endsAt', e.target.value)} className="input" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Capacity (optional)</label>
              <input type="number" min="1" value={form.capacity}
                onChange={e => set('capacity', e.target.value)}
                className="input" placeholder="Unlimited" />
            </div>
            <div>
              <label className="label">Status</label>
              <select value={form.status} onChange={e => set('status', e.target.value as any)} className="input">
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label">Timezone</label>
            <input value={form.timezone} onChange={e => set('timezone', e.target.value)} className="input" />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => navigate(-1)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1">
              {loading ? 'Creating...' : 'Create Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
