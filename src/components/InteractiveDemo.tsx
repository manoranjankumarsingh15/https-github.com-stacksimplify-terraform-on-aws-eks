import { useMemo, useState } from 'react';
import { ArrowRight, ArrowLeft, Check, Calendar as CalendarIcon, Clock } from 'lucide-react';
import { Calendar } from '@/components/Calendar';
import { TimeSlotGrid } from '@/components/TimeSlotGrid';
import { Field } from '@/components/Field';
import { Confetti } from '@/components/Confetti';
import { Avatar } from '@/components/Avatar';
import {
  DEFAULT_SCHEDULE,
  formatTime,
  formatNiceDate,
  getSlotsForDate,
  formatDate,
} from '@/lib/schedule';
import { useStore } from '@/store';

type Step = 'date' | 'time' | 'details' | 'confirmed';

export function InteractiveDemo() {
  const { navigate, createBooking } = useStore();
  const [step, setStep] = useState<Step>('date');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [confetti, setConfetti] = useState(false);

  const bookedSlotsByDate = useMemo(() => {
    return { [formatDate(new Date(Date.now() + 2 * 86400000))]: ['14:00'] };
  }, []);

  const slots = useMemo(() => {
    if (!selectedDate) return [];
    return getSlotsForDate(selectedDate, DEFAULT_SCHEDULE, [], bookedSlotsByDate[formatDate(selectedDate)] || []);
  }, [selectedDate, bookedSlotsByDate]);

  const handleSelectDate = (date: Date) => {
    setSelectedDate(date);
    setSelectedSlot(null);
    setStep('time');
  };

  const handleSelectSlot = (slot: string) => {
    setSelectedSlot(slot);
    setStep('details');
  };

  const handleReserve = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate || !selectedSlot || !guestName || !guestEmail) return;
    createBooking({
      userId: 'demo-user',
      date: formatDate(selectedDate),
      startTime: selectedSlot,
      endTime: addHour(selectedSlot),
      guestName,
      guestEmail,
    });
    setConfetti(true);
    setStep('confirmed');
  };

  const reset = () => {
    setStep('date');
    setSelectedDate(null);
    setSelectedSlot(null);
    setGuestName('');
    setGuestEmail('');
    setConfetti(false);
  };

  return (
    <div className="relative">
      <Confetti active={confetti} />
      <div className="card-3xl overflow-hidden p-6 sm:p-8">
        {/* Profile header */}
        <div className="mb-6 flex items-center gap-4">
          <Avatar name="Rahul Sharma" color="#E5484D" size="lg" />
          <div>
            <h3 className="text-xl font-semibold tracking-tight">Rahul Sharma</h3>
            <p className="text-sm text-ink-secondary">Product Designer</p>
          </div>
        </div>

        <p className="mb-6 font-serif text-2xl italic text-ink/80">Let's find a time.</p>

        {/* Step: Date selection */}
        {step === 'date' && (
          <div className="animate-fade-in">
            <div className="mb-4 flex items-center gap-2 text-sm font-medium text-ink-secondary">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-xs text-white">1</span>
              Choose a date
            </div>
            <Calendar
              schedule={DEFAULT_SCHEDULE}
              blockedDates={[]}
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
                <ArrowLeft size={14} />
                Back
              </button>
            </div>
            <div className="mb-4 flex items-center gap-2 text-sm text-ink">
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
                <ArrowLeft size={14} />
                Back
              </button>
            </div>
            <div className="mb-5 rounded-2xl bg-background p-4">
              <div className="flex items-center gap-2 text-sm text-ink">
                <CalendarIcon size={16} className="text-primary" />
                {formatNiceDate(selectedDate)}
              </div>
              <div className="mt-1 flex items-center gap-2 text-sm text-ink">
                <Clock size={16} className="text-primary" />
                {formatTime(selectedSlot)} – {formatTime(addHour(selectedSlot))}
              </div>
            </div>
            <form onSubmit={handleReserve} className="space-y-4">
              <Field label="Your name">
                <input
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Jane Doe"
                  className="input-field"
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
        {step === 'confirmed' && selectedDate && selectedSlot && (
          <div className="animate-scale-in py-6 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success-50">
              <Check size={32} className="text-success" strokeWidth={2.5} />
            </div>
            <h3 className="mb-2 text-2xl font-semibold tracking-tight">You're booked!</h3>
            <p className="mb-1 text-sm text-ink">{formatNiceDate(selectedDate)}</p>
            <p className="mb-1 text-sm text-ink">{formatTime(selectedSlot)} – {formatTime(addHour(selectedSlot))}</p>
            <p className="mb-6 text-sm text-ink-secondary">With Rahul</p>
            <p className="mb-6 text-sm text-ink-secondary">A confirmation has been sent to your email.</p>
            <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
              <button onClick={reset} className="btn-outline">
                Book another
              </button>
              <button onClick={() => navigate({ name: 'signup' })} className="btn-accent">
                Create your page <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function addHour(time: string): string {
  const [h, m] = time.split(':').map(Number);
  const total = h * 60 + m + 60;
  const newH = Math.floor(total / 60);
  const newM = total % 60;
  return `${newH.toString().padStart(2, '0')}:${newM.toString().padStart(2, '0')}`;
}
