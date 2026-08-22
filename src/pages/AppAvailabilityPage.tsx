import { useState } from 'react';
import { CalendarX, X, Plus } from 'lucide-react';
import { useStore } from '@/store';
import { DashboardLayout } from '@/pages/DashboardLayout';
import { Field } from '@/components/Field';
import { Calendar } from '@/components/Calendar';
import { DAYS, TIMEZONES, formatShortDate, parseDate, formatDate } from '@/lib/schedule';
import type { DayKey, WeeklySchedule } from '@/types';

export function AppAvailabilityPage() {
  const { auth, updateSchedule, updateProfile, addBlockedDate, removeBlockedDate } = useStore();
  const user = auth.user!;
  const [schedule, setSchedule] = useState<WeeklySchedule>(user.schedule);
  const [timezone, setTimezone] = useState(user.timezone);
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [blockDate, setBlockDate] = useState<Date | null>(null);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const toggleDay = (key: DayKey) => {
    setSchedule((prev) => ({
      ...prev,
      [key]: { ...prev[key], enabled: !prev[key].enabled },
    }));
    setSaved(false);
  };

  const updateTime = (key: DayKey, field: 'start' | 'end', value: string) => {
    setSchedule((prev) => ({
      ...prev,
      [key]: { ...prev[key], [field]: value },
    }));
    setSaved(false);
  };

  const handleSave = async () => {
    setError('');
    setLoading(true);
    try {
      await updateSchedule(schedule);
      await updateProfile({ timezone });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save availability.');
    } finally {
      setLoading(false);
    }
  };

  const handleBlockDate = async () => {
    if (!blockDate) return;
    setError('');
    try {
      await addBlockedDate(formatDate(blockDate));
      setShowBlockModal(false);
      setBlockDate(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to block date.');
    }
  };

  const handleRemoveBlocked = async (dateStr: string) => {
    setError('');
    try {
      await removeBlockedDate(dateStr);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove blocked date.');
    }
  };

  const orderedDays = [
    ...DAYS.filter((d) => ['mon', 'tue', 'wed', 'thu', 'fri'].includes(d.key)),
    ...DAYS.filter((d) => ['sat', 'sun'].includes(d.key)),
  ];

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-3xl space-y-8">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">When can people meet you?</h1>
          <p className="mt-2 text-ink-secondary">Set your weekly hours and block specific dates.</p>
        </div>

        {error && (
          <div className="rounded-xl bg-error-50 px-4 py-3 text-sm text-error">
            {error}
          </div>
        )}

        {/* Weekly schedule */}
        <div className="space-y-2">
          {orderedDays.map((day) => {
            const config = schedule[day.key];
            return (
              <div
                key={day.key}
                className={`flex flex-wrap items-center gap-4 rounded-2xl border p-4 transition-all ${
                  config.enabled ? 'border-border bg-surface' : 'border-border/50 bg-background'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleDay(day.key)}
                  className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                    config.enabled ? 'bg-primary' : 'bg-border'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                      config.enabled ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
                <span className={`w-24 shrink-0 text-sm font-medium ${config.enabled ? 'text-ink' : 'text-ink-secondary'}`}>
                  {day.label}
                </span>
                {config.enabled ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="time"
                      value={config.start}
                      onChange={(e) => updateTime(day.key, 'start', e.target.value)}
                      className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm outline-none focus:border-primary"
                    />
                    <span className="text-ink-secondary">–</span>
                    <input
                      type="time"
                      value={config.end}
                      onChange={(e) => updateTime(day.key, 'end', e.target.value)}
                      className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm outline-none focus:border-primary"
                    />
                  </div>
                ) : (
                  <span className="text-sm text-ink-secondary/60">Unavailable</span>
                )}
              </div>
            );
          })}
        </div>

        {/* Timezone */}
        <div className="card p-5">
          <Field label="Timezone">
            <select
              value={timezone}
              onChange={(e) => {
                setTimezone(e.target.value);
                setSaved(false);
              }}
              className="input-field cursor-pointer"
            >
              {TIMEZONES.map((tz) => (
                <option key={tz} value={tz}>{tz.replace('_', ' ')}</option>
              ))}
            </select>
          </Field>
        </div>

        {/* Blocked dates */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold tracking-tight">Blocked dates</h2>
            <button
              onClick={() => setShowBlockModal(true)}
              className="btn-outline"
            >
              <Plus size={16} /> Block a date
            </button>
          </div>

          {user.blockedDates.length === 0 ? (
            <div className="card p-8 text-center">
              <CalendarX size={28} className="mx-auto mb-2 text-ink-secondary/40" />
              <p className="text-sm text-ink-secondary">No blocked dates. You're fully available.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {user.blockedDates.map((blocked) => {
                const date = parseDate(blocked.date);
                return (
                  <div key={blocked.date} className="card flex items-center justify-between p-4">
                    <div className="flex items-center gap-3">
                      <CalendarX size={18} className="text-ink-secondary" />
                      <span className="font-medium">{formatShortDate(date)}</span>
                      {blocked.reason && <span className="text-sm text-ink-secondary">· {blocked.reason}</span>}
                    </div>
                    <button
                      onClick={() => handleRemoveBlocked(blocked.date)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-secondary transition-all hover:bg-error-50 hover:text-error"
                    >
                      <X size={16} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Save bar */}
        <div className="flex items-center gap-3">
          <button onClick={handleSave} disabled={loading} className="btn-accent">
            {loading ? 'Saving…' : 'Save changes'}
          </button>
          {saved && (
            <span className="animate-fade-in-fast text-sm text-success">Saved!</span>
          )}
        </div>
      </div>

      {/* Block date modal */}
      {showBlockModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/20 p-6 backdrop-blur-sm"
          onClick={() => setShowBlockModal(false)}
        >
          <div
            className="w-full max-w-sm animate-scale-in rounded-3xl bg-surface p-6 shadow-float"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="mb-4 text-lg font-semibold tracking-tight">Block a date</h3>
            <Calendar
              schedule={schedule}
              blockedDates={[]}
              bookedSlotsByDate={{}}
              selectedDate={blockDate}
              onSelectDate={setBlockDate}
            />
            <div className="mt-5 flex gap-2">
              <button onClick={() => setShowBlockModal(false)} className="btn-ghost flex-1">
                Cancel
              </button>
              <button onClick={handleBlockDate} disabled={!blockDate} className="btn-accent flex-1">
                Block date
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
