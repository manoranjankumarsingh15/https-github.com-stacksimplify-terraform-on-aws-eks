import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  MONTH_NAMES,
  DAYS,
  getMonthGrid,
  isSameDay,
  isPastDate,
  isToday,
  formatDate,
  hasAvailableSlots,
} from '@/lib/schedule';
import type { WeeklySchedule } from '@/types';

interface CalendarProps {
  schedule: WeeklySchedule;
  blockedDates: string[];
  bookedSlotsByDate: Record<string, string[]>;
  selectedDate: Date | null;
  onSelectDate: (date: Date) => void;
  minDate?: Date;
}

export function Calendar({
  schedule,
  blockedDates,
  bookedSlotsByDate,
  selectedDate,
  onSelectDate,
  minDate,
}: CalendarProps) {
  const today = new Date();
  const [viewDate, setViewDate] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1)
  );

  const weeks = useMemo(
    () => getMonthGrid(viewDate.getFullYear(), viewDate.getMonth()),
    [viewDate]
  );

  const canGoBack = useMemo(() => {
    const firstOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    return viewDate > firstOfMonth;
  }, [viewDate, today]);

  const goPrev = () => {
    if (!canGoBack) return;
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  };

  const goNext = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
  };

  return (
    <div className="w-full">
      {/* Month navigation */}
      <div className="mb-5 flex items-center justify-between">
        <h3 className="text-lg font-semibold tracking-tight">
          {MONTH_NAMES[viewDate.getMonth()]} {viewDate.getFullYear()}
        </h3>
        <div className="flex items-center gap-1">
          <button
            onClick={goPrev}
            disabled={!canGoBack}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-secondary transition-all hover:bg-border/50 hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent"
            aria-label="Previous month"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={goNext}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-secondary transition-all hover:bg-border/50 hover:text-ink"
            aria-label="Next month"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* Day headers */}
      <div className="mb-2 grid grid-cols-7 gap-1">
        {DAYS.map((day) => (
          <div key={day.key} className="py-2 text-center text-xs font-medium text-ink-secondary">
            {day.short}
          </div>
        ))}
      </div>

      {/* Date grid */}
      <div className="grid grid-cols-7 gap-1">
        {weeks.flat().map((date, i) => {
          const isCurrentMonth = date.getMonth() === viewDate.getMonth();
          const isPast = isPastDate(date);
          const isBelowMin = minDate && date < minDate;
          const dateStr = formatDate(date);
          const isBlocked = blockedDates.includes(dateStr);
          const bookedSlots = bookedSlotsByDate[dateStr] || [];
          const available = hasAvailableSlots(date, schedule, blockedDates, bookedSlots);
          const isSelected = selectedDate && isSameDay(date, selectedDate);
          const isTodayDate = isToday(date);

          const disabled = !isCurrentMonth || isPast || isBelowMin || isBlocked || !available;

          return (
            <button
              key={i}
              onClick={() => !disabled && onSelectDate(date)}
              disabled={disabled}
              className={`
                relative flex aspect-square items-center justify-center rounded-xl text-sm transition-all duration-200
                ${!isCurrentMonth ? 'text-ink-secondary/30' : ''}
                ${disabled && isCurrentMonth ? 'text-ink-secondary/40 cursor-not-allowed' : ''}
                ${!disabled && !isSelected ? 'text-ink hover:bg-border/50' : ''}
                ${isSelected ? 'bg-primary text-white font-semibold shadow-sm scale-[1.02]' : ''}
                ${isTodayDate && !isSelected ? 'ring-1 ring-ink/15 font-semibold' : ''}
              `}
            >
              {date.getDate()}
              {available && !isSelected && isCurrentMonth && (
                <span className="absolute bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-primary" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
