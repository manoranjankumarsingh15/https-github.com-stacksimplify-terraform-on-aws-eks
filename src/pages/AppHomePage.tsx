import { useMemo } from 'react';
import { CalendarDays, Clock, Mail, ArrowRight, TrendingUp } from 'lucide-react';
import { useStore } from '@/store';
import { DashboardLayout } from '@/pages/DashboardLayout';
import { Avatar } from '@/components/Avatar';
import { CopyLinkButton } from '@/components/CopyLinkButton';
import { getGreeting, formatNiceDate, formatTime, parseDate, formatShortDate } from '@/lib/schedule';

export function AppHomePage() {
  const { auth, bookings, navigate } = useStore();
  const user = auth.user!;

  const greeting = getGreeting();
  const link = `openhour.app/${user.username}`;

  const upcoming = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return bookings
      .filter((b) => b.status === 'confirmed' && parseDate(b.date) >= now)
      .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime));
  }, [bookings]);

  const totalBookings = bookings.filter((b) => b.status === 'confirmed').length;

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-3xl space-y-8">
        {/* Greeting */}
        <div className="animate-fade-in">
          <h1 className="text-3xl font-semibold tracking-tight">
            {greeting}, {user.name.split(' ')[0]}
          </h1>
        </div>

        {/* Scheduling link card */}
        <div className="card-3xl animate-slide-up p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <Avatar name={user.name} color={user.avatarColor} size="lg" />
            <div className="flex-1">
              <h2 className="text-lg font-semibold tracking-tight">Your scheduling page</h2>
              <p className="mb-4 text-sm text-ink-secondary">{user.bio || 'Share this link with anyone who wants to book time with you.'}</p>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <code className="rounded-xl bg-background px-4 py-2.5 font-mono text-sm text-primary">
                  {link}
                </code>
                <CopyLinkButton link={`https://${link}`} />
                <button
                  onClick={() => navigate({ name: 'public', username: user.username })}
                  className="btn-ghost"
                >
                  View <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 gap-4">
          <div className="card p-5">
            <div className="mb-2 flex items-center gap-2 text-ink-secondary">
              <CalendarDays size={18} />
              <span className="text-sm">Upcoming</span>
            </div>
            <p className="text-2xl font-semibold tracking-tight">{upcoming.length}</p>
          </div>
          <div className="card p-5">
            <div className="mb-2 flex items-center gap-2 text-ink-secondary">
              <TrendingUp size={18} />
              <span className="text-sm">Total booked</span>
            </div>
            <p className="text-2xl font-semibold tracking-tight">{totalBookings}</p>
          </div>
        </div>

        {/* Upcoming bookings */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold tracking-tight">Upcoming</h2>
            <button
              onClick={() => navigate({ name: 'app-bookings' })}
              className="text-sm text-ink-secondary hover:text-ink"
            >
              View all
            </button>
          </div>

          {upcoming.length === 0 ? (
            <div className="card p-10 text-center">
              <CalendarDays size={32} className="mx-auto mb-3 text-ink-secondary/40" />
              <p className="text-sm text-ink-secondary">No upcoming bookings yet.</p>
              <p className="mt-1 text-sm text-ink-secondary/70">Share your link to get booked.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {upcoming.slice(0, 5).map((booking) => {
                const date = parseDate(booking.date);
                return (
                  <div key={booking.id} className="card flex items-center gap-4 p-5 transition-all hover:shadow-card">
                    <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-primary-50">
                      <span className="text-xs font-medium text-primary">{formatShortDate(date).split(' ')[0]}</span>
                      <span className="text-lg font-semibold text-primary">{date.getDate()}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium">{booking.guestName}</p>
                      <div className="mt-0.5 flex items-center gap-3 text-sm text-ink-secondary">
                        <span className="flex items-center gap-1">
                          <Clock size={14} />
                          {formatTime(booking.startTime)}
                        </span>
                        <span className="flex items-center gap-1 truncate">
                          <Mail size={14} />
                          {booking.guestEmail}
                        </span>
                      </div>
                    </div>
                    <span className="hidden shrink-0 rounded-full bg-success-50 px-3 py-1 text-xs font-medium text-success sm:block">
                      Confirmed
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick availability link */}
        <div className="card flex items-center justify-between p-5">
          <div>
            <p className="font-medium">Quick settings</p>
            <p className="text-sm text-ink-secondary">Adjust your hours or block dates.</p>
          </div>
          <button
            onClick={() => navigate({ name: 'app-availability' })}
            className="btn-outline"
          >
            <CalendarDays size={16} /> Availability
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}
