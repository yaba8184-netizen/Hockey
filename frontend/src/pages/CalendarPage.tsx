import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Calendar as BigCalendar, dateFnsLocalizer, View } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { enUS } from 'date-fns/locale/en-US';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { Event } from '../types';

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 1 }),
  getDay,
  locales: { 'en-US': enUS },
});

export default function CalendarPage() {
  const navigate = useNavigate();
  const [view, setView] = useState<View>('month');
  const [date, setDate] = useState(new Date());

  const { data } = useQuery({
    queryKey: ['events'],
    queryFn: () => api.get('/events').then(r => r.data.data.events as Event[]),
  });

  const calEvents = (data || []).map(e => ({
    id: e.id,
    title: e.title,
    start: new Date(e.startsAt),
    end: new Date(e.endsAt),
    resource: e,
  }));

  return (
    <div className="p-8 h-screen flex flex-col">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Calendar</h1>
        <p className="text-slate-400 text-sm mt-1">View all your events at a glance</p>
      </div>

      <div className="card p-6 flex-1">
        <BigCalendar
          localizer={localizer}
          events={calEvents}
          view={view}
          date={date}
          onView={setView}
          onNavigate={setDate}
          onSelectEvent={e => navigate(`/events/${e.id}`)}
          style={{ height: '100%' }}
          popup
        />
      </div>
    </div>
  );
}
