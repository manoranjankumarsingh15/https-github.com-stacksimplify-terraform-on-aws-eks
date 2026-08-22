import { useMemo, useState } from 'react';
import { Clock, Mail, CalendarDays } from 'lucide-react';
import { useStore } from '@/store';
import { DashboardLayout } from '@/pages/DashboardLayout';
import { Avatar } from '@/components/Avatar';
import { formatNiceDate, formatTime, parseDate, formatShortDate } from '@/lib/schedule';

export function AppBookingsPage() {
  const { bookings, bookingsLoading } = useStore();
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');

  const now = new Date();
  now.setHours(0, 0, 0, 0);

  const upcoming = useMemo(() => {
    return bookings
      .filter((b) => b.status === 'confirmed' && parseDate(b.date) >= now)
      .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime));
  }, [bookings, now]);

  const past = useMemo(() => {
    return bookings
      .filter((b) => parseDate(b.date) < now)
      .sort((a, b) => b.date.localeCompare(a.date) || b.startTime.localeCompare(a.startTime));
  }, [bookings, now]);

  const list = tab === 'upcoming' ? upcoming : past;

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-3xl space-y-8">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Bookings</h1>
          <p className="mt-2 text-ink-secondary">Your scheduled meetings.</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 rounded-xl bg-border/40 p-1">
          {(['upcoming', 'past'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium capitalize transition-all ${
                tab === t ? 'bg-surface text-ink shadow-soft' : 'text-ink-secondary hover:text-ink'
              }`}
            >
              {t} {t === 'upcoming' ? `(${upcoming.length})` : `(${past.length})`}
            </button>
          ))}
        </div>

        {/* List */}
        {bookingsLoading ? (
          <div className="card p-12 text-center">
            <p className="text-sm text-ink-secondary">Loading bookings…</p>
          </div>
        ) : list.length === 0 ? (
          <div className="card p-12 text-center">
            <CalendarDays size={32} className="mx-auto mb-3 text-ink-secondary/40" />
            <p className="text-sm text-ink-secondary">
              {tab === 'upcoming' ? 'No upcoming bookings.' : 'No past bookings yet.'}
            </p>
          </div>
        ) : tab === 'upcoming' ? (
          <div className="space-y-3">
            {list.map((booking) => {
              const date = parseDate(booking.date);
              return (
                <div key={booking.id} className="card overflow-hidden transition-all hover:shadow-card">
                  <div className="flex">
                    <div className="flex w-20 shrink-0 flex-col items-center justify-center bg-primary-50 py-6">
                      <span className="text-xs font-medium text-primary">{formatShortDate(date).split(' ')[0]}</span>
                      <span className="text-2xl font-semibold text-primary">{date.getDate()}</span>
                    </div>
                    <div className="flex-1 p-5">
                      <div className="mb-1 flex items-center gap-2 text-sm text-ink-secondary">
                        <Clock size={14} />
                        {formatTime(booking.startTime)} – {formatTime(booking.endTime)}
                      </div>
                      <p className="font-semibold">{booking.guestName}</p>
                      <div className="mt-1 flex items-center gap-2 text-sm text-ink-secondary">
                        <Mail size={14} />
                        {booking.guestEmail}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-2">
            {list.map((booking) => {
              const date = parseDate(booking.date);
              return (
                <div key={booking.id} className="card flex items-center gap-4 p-4 opacity-70">
                  <Avatar name={booking.guestName} color="#6F6F6A" size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium">{booking.guestName}</p>
                    <p className="text-sm text-ink-secondary">
                      {formatNiceDate(date)} · {formatTime(booking.startTime)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
