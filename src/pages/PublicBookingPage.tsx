import { useState, useEffect, useMemo } from 'react';
import { ArrowRight, ArrowLeft, Check, Calendar as CalendarIcon, Clock, Globe } from 'lucide-react';
import { useStore, type PublicUserData } from '@/store';
import { Logo } from '@/components/Logo';
import { Avatar } from '@/components/Avatar';
import { Calendar } from '@/components/Calendar';
import { TimeSlotGrid } from '@/components/TimeSlotGrid';
import { Field } from '@/components/Field';
import { Confetti } from '@/components/Confetti';
import {
  formatTime,
  formatNiceDate,
  getSlotsForDate,
  formatDate,
} from '@/lib/schedule';

type Step = 'date' | 'time' | 'details' | 'confirmed';

export function PublicBookingPage({ username }: { username: string }) {
  const { fetchPublicUser, createBooking, navigate } = useStore();

  const [publicUser, setPublicUser] = useState<PublicUserData | null | undefined>(undefined);
  const [step, setStep] = useState<Step>('date');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [confetti, setConfetti] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<{
    date: Date;
    startTime: string;
    endTime: string;
  } | null>(null);

  // Fetch public user data when the page loads or username changes
  useEffect(() => {
    setPublicUser(undefined); // loading
    fetchPublicUser(username).then(setPublicUser);
  }, [username, fetchPublicUser]);

  const blockedDateStrings = useMemo(
    () => publicUser?.blockedDates.map((b) => b.date) ?? [],
    [publicUser]
  );

  const bookedSlotsByDate = publicUser?.bookedSlotsByDate ?? {};

  const slots = useMemo(() => {
    if (!selectedDate || !publicUser) return [];
    return getSlotsForDate(
      selectedDate,
      publicUser.schedule,
      blockedDateStrings,
      bookedSlotsByDate[formatDate(selectedDate)] ?? []
    );
  }, [selectedDate, publicUser, blockedDateStrings, bookedSlotsByDate]);

  // Loading state
  if (publicUser === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-ink-secondary">Loading…</p>
      </div>
    );
  }

  // Not found
  if (publicUser === null) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-center">
        <Logo size="lg" onClick={() => navigate({ name: 'landing' })} />
        <div className="mt-12">
          <h1 className="mb-2 text-3xl font-semibold tracking-tight">Page not found</h1>
          <p className="mb-8 text-ink-secondary">
            The page <span className="font-mono text-ink">openhour.app/{username}</span> doesn't exist.
          </p>
          <button onClick={() => navigate({ name: 'landing' })} className="btn-accent">
            Go home <ArrowRight size={16} />
          </button>
        </div>
      </div>
    );
  }

  const user = publicUser;

  const handleSelectDate = (date: Date) => {
    setSelectedDate(date);
    setSelectedSlot(null);
    setStep('time');
  };

  const handleSelectSlot = (slot: string) => {
    setSelectedSlot(slot);
    setStep('details');
  };

  const handleReserve = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate || !selectedSlot || !guestName || !guestEmail) return;
    setBookingError('');
    const endTime = addHour(selectedSlot);
    try {
      await createBooking({
        userId: user.id,
        date: formatDate(selectedDate),
        startTime: selectedSlot,
        endTime,
        guestName,
        guestEmail,
      });
      setConfirmedBooking({ date: selectedDate, startTime: selectedSlot, endTime });
      setConfetti(true);
      setStep('confirmed');
    } catch (err) {
      setBookingError(err instanceof Error ? err.message : 'Booking failed. Please try again.');
    }
  };

  const reset = () => {
    setStep('date');
    setSelectedDate(null);
    setSelectedSlot(null);
    setGuestName('');
    setGuestEmail('');
    setConfetti(false);
    setConfirmedBooking(null);
    setBookingError('');
  };

  return (
    <div className="min-h-screen bg-background">
      <Confetti active={confetti} />

      {/* Minimal top bar */}
      <header className="border-b border-border/60">
        <div className="container-page flex h-16 items-center justify-between">
          <Logo onClick={() => navigate({ name: 'landing' })} />
          <button onClick={() => navigate({ name: 'signup' })} className="btn-ghost text-sm">
            Create your own <ArrowRight size={14} />
          </button>
        </div>
      </header>

      {/* Content */}
      <div className="container-page py-12 sm:py-16">
        <div className="mx-auto max-w-md">
          {/* Profile header */}
          <div className="mb-8 text-center">
            <Avatar name={user.name} color={user.avatarColor} size="xl" className="mx-auto mb-4" />
            <h1 className="text-3xl font-semibold tracking-tight">{user.name}</h1>
            {user.bio && (
              <p className="mt-2 text-ink-secondary leading-relaxed">{user.bio}</p>
            )}
            <p className="mt-4 font-serif text-2xl italic text-ink/80">Let's find a time.</p>
            <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-ink-secondary">
              <Globe size={13} />
              {user.timezone.replace('_', ' ')}
            </div>
          </div>

          {/* Main card */}
          <div className="card-3xl overflow-hidden p-6 sm:p-8">
            {/* Step: Date selection */}
            {step === 'date' && (
              <div className="animate-fade-in">
                <div className="mb-4 flex items-center gap-2 text-sm font-medium text-ink-secondary">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-xs text-white">1</span>
                  Choose a date
                </div>
                <Calendar
                  schedule={user.schedule}
                  blockedDates={blockedDateStrings}
                  bookedSlotsByDate={bookedSlotsByDate}
                  selectedDate={selectedDate}
                  onSelectDate={handleSelectDate}
                />
              </div>
            )}

            {/* Step: Time selection */}
            {step === 'time' && selectedDate && (
              <div className="animate-slide-in-right">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-medium text-ink-secondary">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-xs text-white">2</span>
                    Choose a time
                  </div>
                  <button
                    onClick={() => setStep('date')}
                    className="flex items-center gap-1 text-sm text-ink-secondary hover:text-ink"
                  >
                    <ArrowLeft size={14} /> Back
                  </button>
                </div>
                <div className="mb-5 flex items-center gap-2 text-sm text-ink">
                  <CalendarIcon size={16} className="text-primary" />
                  {formatNiceDate(selectedDate)}
                </div>
                <TimeSlotGrid slots={slots} selectedSlot={selectedSlot} onSelectSlot={handleSelectSlot} />
              </div>
            )}

            {/* Step: Details */}
            {step === 'details' && selectedDate && selectedSlot && (
              <div className="animate-slide-in-right">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-medium text-ink-secondary">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-xs text-white">3</span>
                    Your details
                  </div>
                  <button
                    onClick={() => setStep('time')}
                    className="flex items-center gap-1 text-sm text-ink-secondary hover:text-ink"
                  >
                    <ArrowLeft size={14} /> Back
                  </button>
                </div>

                <div className="mb-5 rounded-2xl bg-background p-4">
                  <div className="flex items-center gap-2 text-sm text-ink">
                    <CalendarIcon size={16} className="text-primary" />
                    {formatNiceDate(selectedDate)}
                  </div>
                  <div className="mt-1.5 flex items-center gap-2 text-sm text-ink">
                    <Clock size={16} className="text-primary" />
                    {formatTime(selectedSlot)} – {formatTime(addHour(selectedSlot))}
                  </div>
                </div>

                {bookingError && (
                  <div className="mb-4 rounded-xl bg-error-50 px-4 py-3 text-sm text-error">
                    {bookingError}
                  </div>
                )}

                <form onSubmit={handleReserve} className="space-y-4">
                  <Field label="Your name">
                    <input
                      type="text"
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="Jane Doe"
                      className="input-field"
                      autoFocus
                    />
                  </Field>
                  <Field label="Your email">
                    <input
                      type="email"
                      required
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                      placeholder="jane@example.com"
                      className="input-field"
                    />
                  </Field>
                  <button type="submit" className="btn-accent w-full">
                    Reserve <ArrowRight size={16} />
                  </button>
                </form>
              </div>
            )}

            {/* Step: Confirmed */}
            {step === 'confirmed' && confirmedBooking && (
              <div className="animate-scale-in py-6 text-center">
                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-success-50">
                  <Check size={32} className="text-success" strokeWidth={2.5} />
                </div>
                <h2 className="mb-3 text-2xl font-semibold tracking-tight">You're booked!</h2>
                <p className="mb-1 text-sm text-ink">{formatNiceDate(confirmedBooking.date)}</p>
                <p className="mb-1 text-sm text-ink">
                  {formatTime(confirmedBooking.startTime)} – {formatTime(confirmedBooking.endTime)}
                </p>
                <p className="mb-2 text-sm text-ink-secondary">With {user.name}</p>
                <p className="mb-8 text-sm text-ink-secondary">
                  A confirmation has been sent to your email.
                </p>
                <button onClick={reset} className="btn-outline w-full">
                  Done
                </button>
              </div>
            )}
          </div>

          {/* Footer note */}
          <p className="mt-6 text-center text-xs text-ink-secondary/70">
            Booked with Open Hour · Create your own page
          </p>
        </div>
      </div>
    </div>
  );
}

function addHour(time: string): string {
  const [h, m] = time.split(':').map(Number);
  const total = h * 60 + m + 60;
  return `${Math.floor(total / 60).toString().padStart(2, '0')}:${(total % 60).toString().padStart(2, '0')}`;
}
