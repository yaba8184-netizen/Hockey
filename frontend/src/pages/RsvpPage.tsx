import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Calendar, MapPin, User, CheckCircle2, XCircle, HelpCircle, Zap } from 'lucide-react';
import api from '../lib/api';
import { formatDate } from '../lib/utils';
import toast from 'react-hot-toast';

type RsvpStatus = 'ACCEPTED' | 'DECLINED' | 'MAYBE';

export default function RsvpPage() {
  const { token } = useParams<{ token: string }>();
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [selected, setSelected] = useState<RsvpStatus | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ['rsvp', token],
    queryFn: () => api.get(`/rsvp/${token}`).then(r => r.data.data),
  });

  const handleSubmit = async () => {
    if (!selected) { toast.error('Please choose a response'); return; }
    setSubmitting(true);
    try {
      await api.post(`/rsvp/${token}`, { status: selected, note, name: name || undefined });
      setSubmitted(true);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to submit RSVP');
    } finally { setSubmitting(false); }
  };

  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (error || !data) return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center">
        <p className="text-2xl font-bold text-white mb-2">Invitation not found</p>
        <p className="text-slate-400">This invitation link may be invalid or expired.</p>
      </div>
    </div>
  );

  const { event, guest } = data;

  if (submitted) return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-8 h-8 text-emerald-400" />
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">RSVP Recorded!</h1>
        <p className="text-slate-400">
          {selected === 'ACCEPTED' ? "You're going! See you there." :
           selected === 'DECLINED' ? "Thanks for letting us know." :
           "Noted as maybe. We hope to see you!"}
        </p>
        <p className="text-slate-500 text-sm mt-4">{event.title}</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen px-4 py-12">
      <div className="max-w-lg mx-auto">
        {/* Branding */}
        <div className="flex items-center gap-2 mb-8">
          <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center">
            <Zap className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-slate-400 text-sm font-medium">EventPlanner</span>
        </div>

        <div className="card p-8">
          <p className="text-slate-400 text-sm font-medium mb-1">You're invited to</p>
          <h1 className="text-3xl font-bold text-white mb-6">{event.title}</h1>

          <div className="space-y-3 mb-6">
            <div className="flex items-center gap-3 text-slate-300 text-sm">
              <Calendar className="w-4 h-4 text-indigo-400 flex-shrink-0" />
              <span>{formatDate(event.startsAt)}</span>
            </div>
            {event.location && (
              <div className="flex items-center gap-3 text-slate-300 text-sm">
                <MapPin className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                <span>{event.location}</span>
              </div>
            )}
          </div>

          {event.description && (
            <p className="text-slate-400 text-sm leading-relaxed border-t border-slate-800 pt-5 mb-6">
              {event.description}
            </p>
          )}

          <div className="border-t border-slate-800 pt-6">
            <p className="text-sm font-medium text-slate-300 mb-1">Your response</p>
            <p className="text-xs text-slate-500 mb-4">Invited as: {guest.email}</p>

            <div className="grid grid-cols-3 gap-3 mb-5">
              {([
                { status: 'ACCEPTED' as RsvpStatus, label: 'Going', icon: CheckCircle2, color: 'text-emerald-400', bg: 'border-emerald-500/30 bg-emerald-500/10' },
                { status: 'DECLINED' as RsvpStatus, label: 'Not going', icon: XCircle, color: 'text-red-400', bg: 'border-red-500/30 bg-red-500/10' },
                { status: 'MAYBE' as RsvpStatus, label: 'Maybe', icon: HelpCircle, color: 'text-amber-400', bg: 'border-amber-500/30 bg-amber-500/10' },
              ]).map(({ status, label, icon: Icon, color, bg }) => (
                <button
                  key={status}
                  onClick={() => setSelected(status)}
                  className={`p-3 rounded-lg border transition-all text-center ${
                    selected === status
                      ? `${bg} ${color} border-opacity-100`
                      : 'border-slate-700 text-slate-400 hover:border-slate-600'
                  }`}
                >
                  <Icon className={`w-5 h-5 mx-auto mb-1 ${selected === status ? color : ''}`} />
                  <span className="text-xs font-medium">{label}</span>
                </button>
              ))}
            </div>

            <div className="space-y-3 mb-5">
              <div>
                <label className="label">Your name (optional)</label>
                <input
                  value={name} onChange={e => setName(e.target.value)}
                  className="input" placeholder={guest.name || 'Your name'}
                />
              </div>
              <div>
                <label className="label">Message (optional)</label>
                <input value={note} onChange={e => setNote(e.target.value)} className="input" placeholder="Add a note..." />
              </div>
            </div>

            <button
              onClick={handleSubmit}
              disabled={!selected || submitting}
              className="btn-primary w-full"
            >
              {submitting ? 'Submitting...' : 'Submit RSVP'}
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-slate-600 mt-6">
          Powered by EventPlanner — {event.organizerName}
        </p>
      </div>
    </div>
  );
}
