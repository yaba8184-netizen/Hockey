import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft, Calendar, MapPin, Users, Trash2,
  Clock, CheckCircle2, XCircle, HelpCircle, Send, UserMinus
} from 'lucide-react';
import api from '../lib/api';
import { Event, Guest, EventStats } from '../types';
import { formatDate } from '../lib/utils';
import toast from 'react-hot-toast';

const RsvpBadge = ({ status }: { status: string }) => {
  const map: Record<string, string> = {
    ACCEPTED: 'badge-accepted', DECLINED: 'badge-declined',
    MAYBE: 'badge-maybe', PENDING: 'badge-pending',
  };
  const icons: Record<string, React.ReactNode> = {
    ACCEPTED: <CheckCircle2 className="w-3 h-3" />,
    DECLINED: <XCircle className="w-3 h-3" />,
    MAYBE: <HelpCircle className="w-3 h-3" />,
    PENDING: <Clock className="w-3 h-3" />,
  };
  return (
    <span className={map[status] || 'badge-pending'}>
      {icons[status]} {status}
    </span>
  );
};

export default function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [inviteEmails, setInviteEmails] = useState('');
  const [inviting, setInviting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const { data: event } = useQuery({
    queryKey: ['event', id],
    queryFn: () => api.get(`/events/${id}`).then(r => r.data.data.event as Event),
  });

  const { data: guests } = useQuery({
    queryKey: ['guests', id],
    queryFn: () => api.get(`/events/${id}/guests`).then(r => r.data.data.guests as Guest[]),
  });

  const { data: stats } = useQuery({
    queryKey: ['stats', id],
    queryFn: () => api.get(`/events/${id}/stats`).then(r => r.data.data.stats as EventStats),
  });

  const handleInvite = async () => {
    const lines = inviteEmails.split(/[\n,]/).map(s => s.trim()).filter(Boolean);
    if (!lines.length) { toast.error('Enter at least one email'); return; }
    const guestList = lines.map(email => ({ email }));
    setInviting(true);
    try {
      const { data } = await api.post(`/events/${id}/guests`, { guests: guestList });
      toast.success(`Invited ${data.data.invited} guests! (${data.data.skipped} skipped)`);
      setInviteEmails('');
      qc.invalidateQueries({ queryKey: ['guests', id] });
      qc.invalidateQueries({ queryKey: ['stats', id] });
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to invite');
    } finally { setInviting(false); }
  };

  const handleRemoveGuest = async (guestId: string) => {
    try {
      await api.delete(`/events/${id}/guests/${guestId}`);
      qc.invalidateQueries({ queryKey: ['guests', id] });
      qc.invalidateQueries({ queryKey: ['stats', id] });
      toast.success('Guest removed');
    } catch { toast.error('Failed to remove guest'); }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this event? This cannot be undone.')) return;
    setDeleting(true);
    try {
      await api.delete(`/events/${id}`);
      qc.invalidateQueries({ queryKey: ['events'] });
      toast.success('Event deleted');
      navigate('/dashboard');
    } catch { toast.error('Failed to delete'); setDeleting(false); }
  };

  if (!event) return (
    <div className="p-8 flex items-center justify-center min-h-64">
      <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="p-8">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => navigate('/dashboard')} className="text-slate-400 hover:text-white transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-white">{event.title}</h1>
            <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${
              event.status === 'PUBLISHED' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
              event.status === 'CANCELLED' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
              'bg-slate-500/10 text-slate-400 border-slate-500/20'
            }`}>{event.status}</span>
          </div>
        </div>
        <button onClick={handleDelete} disabled={deleting} className="btn-danger flex items-center gap-2">
          <Trash2 className="w-4 h-4" /> Delete
        </button>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Event Info */}
        <div className="col-span-2 space-y-6">
          <div className="card p-6">
            <h2 className="font-semibold text-white mb-4">Event Details</h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3 text-slate-300">
                <Calendar className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                <span>{formatDate(event.startsAt)} → {formatDate(event.endsAt)}</span>
              </div>
              {event.location && (
                <div className="flex items-center gap-3 text-slate-300">
                  <MapPin className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                  <span>{event.location}</span>
                </div>
              )}
              {event.capacity && (
                <div className="flex items-center gap-3 text-slate-300">
                  <Users className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                  <span>Capacity: {event.capacity}</span>
                </div>
              )}
            </div>
            {event.description && (
              <p className="mt-4 text-slate-400 text-sm leading-relaxed border-t border-slate-800 pt-4">
                {event.description}
              </p>
            )}
          </div>

          {/* Invite */}
          <div className="card p-6">
            <h2 className="font-semibold text-white mb-4">Invite Guests</h2>
            <textarea
              value={inviteEmails}
              onChange={e => setInviteEmails(e.target.value)}
              className="input min-h-24 resize-none mb-3"
              placeholder="Enter emails separated by commas or new lines:&#10;alice@example.com&#10;bob@example.com"
            />
            <button onClick={handleInvite} disabled={inviting} className="btn-primary flex items-center gap-2">
              <Send className="w-4 h-4" /> {inviting ? 'Sending...' : 'Send Invitations'}
            </button>
          </div>

          {/* Guest list */}
          <div className="card p-6">
            <h2 className="font-semibold text-white mb-4">Guest List ({guests?.length || 0})</h2>
            {!guests?.length ? (
              <p className="text-slate-500 text-sm">No guests invited yet.</p>
            ) : (
              <div className="space-y-2">
                {guests.map(g => (
                  <div key={g.id} className="flex items-center gap-3 py-2 border-b border-slate-800 last:border-0">
                    <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-medium text-slate-300">
                      {(g.name || g.email)[0].toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-200 truncate">{g.name || g.email}</p>
                      {g.name && <p className="text-xs text-slate-500 truncate">{g.email}</p>}
                    </div>
                    <RsvpBadge status={g.rsvp?.status || 'PENDING'} />
                    <button
                      onClick={() => handleRemoveGuest(g.id)}
                      className="text-slate-600 hover:text-red-400 transition-colors ml-2"
                    >
                      <UserMinus className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Stats sidebar */}
        <div className="space-y-4">
          {stats && (
            <>
              <div className="card p-5">
                <h3 className="text-sm font-medium text-slate-400 mb-4">RSVP Summary</h3>
                <div className="space-y-3">
                  {[
                    { label: 'Accepted', key: 'ACCEPTED', cls: 'bg-emerald-400' },
                    { label: 'Declined', key: 'DECLINED', cls: 'bg-red-400' },
                    { label: 'Maybe', key: 'MAYBE', cls: 'bg-amber-400' },
                    { label: 'Pending', key: 'PENDING', cls: 'bg-slate-500' },
                  ].map(({ label, key, cls }) => {
                    const count = stats[key as keyof EventStats] as number;
                    const pct = stats.totalGuests ? Math.round((count / stats.totalGuests) * 100) : 0;
                    return (
                      <div key={key}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-slate-300">{label}</span>
                          <span className="text-white font-medium">{count}</span>
                        </div>
                        <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <div className={`h-full ${cls} rounded-full transition-all`} style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-4 pt-4 border-t border-slate-800 text-sm text-slate-400">
                  <span className="text-white font-medium">{stats.responded}</span> of{' '}
                  <span className="text-white font-medium">{stats.totalGuests}</span> responded
                </div>
              </div>

              {stats.capacityRemaining !== null && (
                <div className="card p-5">
                  <p className="text-sm text-slate-400">Spots remaining</p>
                  <p className="text-3xl font-bold text-white mt-1">{stats.capacityRemaining}</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
