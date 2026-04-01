import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Plus, Calendar, Users, TrendingUp, Clock } from 'lucide-react';
import api from '../lib/api';
import { Event } from '../types';
import { formatDate } from '../lib/utils';
import { useAuth } from '../hooks/useAuth';

const statusColors = {
  DRAFT: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
  PUBLISHED: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  CANCELLED: 'bg-red-500/10 text-red-400 border-red-500/20',
};

export default function DashboardPage() {
  const { user } = useAuth();
  const { data, isLoading } = useQuery({
    queryKey: ['events'],
    queryFn: () => api.get('/events').then(r => r.data.data.events as Event[]),
  });

  const events = data || [];
  const upcoming = events.filter(e => new Date(e.startsAt) > new Date() && e.status === 'PUBLISHED');
  const totalGuests = events.reduce((sum, e) => sum + (e._count?.guests || 0), 0);

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'},{' '}
            <span className="text-indigo-400">{user?.name?.split(' ')[0]}</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">Here's what's happening with your events</p>
        </div>
        <Link to="/events/new" className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> New Event
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Events', value: events.length, icon: Calendar, color: 'text-indigo-400' },
          { label: 'Upcoming', value: upcoming.length, icon: Clock, color: 'text-emerald-400' },
          { label: 'Total Guests', value: totalGuests, icon: Users, color: 'text-amber-400' },
          { label: 'Published', value: events.filter(e => e.status === 'PUBLISHED').length, icon: TrendingUp, color: 'text-violet-400' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-slate-400 text-sm">{label}</p>
              <Icon className={`w-4 h-4 ${color}`} />
            </div>
            <p className="text-3xl font-bold text-white">{value}</p>
          </div>
        ))}
      </div>

      {/* Events list */}
      <div>
        <h2 className="text-lg font-semibold text-white mb-4">All Events</h2>
        {isLoading ? (
          <div className="space-y-3">
            {[1,2,3].map(i => <div key={i} className="card p-5 animate-pulse h-20 bg-slate-800" />)}
          </div>
        ) : events.length === 0 ? (
          <div className="card p-12 text-center">
            <Calendar className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400 font-medium">No events yet</p>
            <p className="text-slate-500 text-sm mb-4">Create your first event to get started</p>
            <Link to="/events/new" className="btn-primary inline-flex items-center gap-2">
              <Plus className="w-4 h-4" /> Create Event
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {events.map(event => (
              <Link
                key={event.id}
                to={`/events/${event.id}`}
                className="card p-5 flex items-center gap-4 hover:border-indigo-500/30 transition-all group"
              >
                <div className="flex-shrink-0 w-12 h-12 bg-indigo-600/20 rounded-lg flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-indigo-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3">
                    <h3 className="font-semibold text-white group-hover:text-indigo-300 transition-colors truncate">
                      {event.title}
                    </h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full border font-medium flex-shrink-0 ${statusColors[event.status]}`}>
                      {event.status}
                    </span>
                  </div>
                  <p className="text-slate-400 text-sm mt-0.5">{formatDate(event.startsAt)}</p>
                </div>
                <div className="flex items-center gap-2 text-slate-400 text-sm">
                  <Users className="w-4 h-4" />
                  <span>{event._count?.guests || 0}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
