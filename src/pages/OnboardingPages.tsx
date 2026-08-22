import { useState } from 'react';
import { ArrowRight, Check, Sparkles, Eye } from 'lucide-react';
import { useStore } from '@/store';
import { Logo } from '@/components/Logo';
import { Field } from '@/components/Field';
import { CopyLinkButton } from '@/components/CopyLinkButton';
import { DAYS, TIMEZONES, DEFAULT_SCHEDULE } from '@/lib/schedule';
import type { DayKey, WeeklySchedule } from '@/types';

const TAKEN_USERNAMES = ['admin', 'api', 'app', 'login', 'signup', 'rahul', 'openhour', 'help', 'support', 'settings'];

export function OnboardingUsernamePage() {
  const { auth, navigate, updateProfile } = useStore();
  const [username, setUsername] = useState(auth.user?.username || '');
  const [touched, setTouched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const cleaned = username.toLowerCase().replace(/[^a-z0-9_]/g, '');
  const isAvailable = cleaned.length >= 2 && !TAKEN_USERNAMES.includes(cleaned);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!isAvailable) return;
    setError('');
    setLoading(true);
    try {
      await updateProfile({ username: cleaned });
      navigate({ name: 'onboarding-availability' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update username.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <div className="container-page flex h-16 items-center">
        <Logo onClick={() => navigate({ name: 'landing' })} />
      </div>

      <div className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-lg animate-slide-up">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-semibold tracking-tight">Choose your link</h1>
            <p className="mt-2 text-ink-secondary">This is the link you'll share with people.</p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl bg-error-50 px-4 py-3 text-sm text-error">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <div className="flex items-center rounded-2xl border border-border bg-surface px-4 py-3 transition-all focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10">
                <span className="text-ink-secondary">openhour.app/</span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    setTouched(false);
                  }}
                  placeholder="yourname"
                  className="ml-1 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-secondary/50"
                  autoFocus
                  maxLength={20}
                  disabled={loading}
                />
                {cleaned.length >= 2 && (
                  <span className="ml-2">
                    {isAvailable ? (
                      <Check size={18} className="text-success" />
                    ) : (
                      <span className="text-xs text-error">Taken</span>
                    )}
                  </span>
                )}
              </div>
              {touched && !isAvailable && cleaned.length < 2 && (
                <p className="mt-2 text-sm text-error">Username must be at least 2 characters.</p>
              )}
              {touched && !isAvailable && cleaned.length >= 2 && (
                <p className="mt-2 text-sm text-error">Sorry, that username is taken.</p>
              )}
            </div>

            {isAvailable && (
              <div className="animate-fade-in-fast rounded-2xl bg-background p-4 text-center">
                <p className="text-sm text-ink-secondary">Your page will be</p>
                <p className="mt-1 font-mono text-lg text-primary">openhour.app/{cleaned}</p>
              </div>
            )}

            <button type="submit" disabled={!isAvailable || loading} className="btn-accent w-full">
              {loading ? 'Saving…' : <>Continue <ArrowRight size={16} /></>}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export function OnboardingAvailabilityPage() {
  const { auth, navigate, updateSchedule, updateProfile } = useStore();
  const [schedule, setSchedule] = useState<WeeklySchedule>(
    auth.user?.schedule || DEFAULT_SCHEDULE
  );
  const [timezone, setTimezone] = useState(auth.user?.timezone || 'America/New_York');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const toggleDay = (key: DayKey) => {
    setSchedule((prev) => ({
      ...prev,
      [key]: { ...prev[key], enabled: !prev[key].enabled },
    }));
  };

  const updateTime = (key: DayKey, field: 'start' | 'end', value: string) => {
    setSchedule((prev) => ({
      ...prev,
      [key]: { ...prev[key], [field]: value },
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await updateSchedule(schedule);
      await updateProfile({ timezone });
      navigate({ name: 'onboarding-success' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save availability.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <div className="container-page flex h-16 items-center">
        <Logo onClick={() => navigate({ name: 'landing' })} />
      </div>

      <div className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-2xl animate-slide-up">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-semibold tracking-tight">When can people meet you?</h1>
            <p className="mt-2 text-ink-secondary">Set your weekly hours. You can change these anytime.</p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl bg-error-50 px-4 py-3 text-sm text-error">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              {DAYS.filter((d) => d.key !== 'sun' && d.key !== 'sat').concat(DAYS.filter((d) => d.key === 'sat' || d.key === 'sun')).map((day) => {
                const config = schedule[day.key];
                return (
                  <div
                    key={day.key}
                    className={`flex items-center gap-4 rounded-2xl border p-4 transition-all ${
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

            <div className="rounded-2xl border border-border bg-surface p-4">
              <Field label="Timezone">
                <select
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="input-field cursor-pointer"
                >
                  {TIMEZONES.map((tz) => (
                    <option key={tz} value={tz}>{tz.replace('_', ' ')}</option>
                  ))}
                </select>
              </Field>
            </div>

            <button type="submit" disabled={loading} className="btn-accent w-full">
              {loading ? 'Saving…' : <>Create my page <ArrowRight size={16} /></>}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export function OnboardingSuccessPage() {
  const { auth, navigate } = useStore();
  const username = auth.user?.username || 'yourname';
  const link = `openhour.app/${username}`;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <div className="container-page flex h-16 items-center">
        <Logo onClick={() => navigate({ name: 'landing' })} />
      </div>

      <div className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-md animate-scale-in text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary-50">
            <Sparkles size={32} className="text-primary" />
          </div>
          <h1 className="mb-2 text-3xl font-semibold tracking-tight">Your page is ready.</h1>
          <p className="mb-8 text-ink-secondary">Share it with anyone, anywhere.</p>

          <div className="card-3xl mb-6 p-6">
            <p className="mb-3 text-sm text-ink-secondary">Your scheduling link</p>
            <p className="mb-5 break-all font-mono text-lg text-primary">{link}</p>
            <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
              <CopyLinkButton link={`https://${link}`} label="Copy link" />
              <button
                onClick={() => navigate({ name: 'public', username })}
                className="btn-outline"
              >
                <Eye size={16} /> View my page
              </button>
            </div>
          </div>

          <button
            onClick={() => navigate({ name: 'app-home' })}
            className="btn-accent w-full"
          >
            Go to dashboard <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
