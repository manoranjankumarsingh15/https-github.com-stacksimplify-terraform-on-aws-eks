import type { DayKey, WeeklySchedule } from '@/types';

export const DAYS: { key: DayKey; label: string; short: string }[] = [
  { key: 'sun', label: 'Sunday', short: 'Sun' },
  { key: 'mon', label: 'Monday', short: 'Mon' },
  { key: 'tue', label: 'Tuesday', short: 'Tue' },
  { key: 'wed', label: 'Wednesday', short: 'Wed' },
  { key: 'thu', label: 'Thursday', short: 'Thu' },
  { key: 'fri', label: 'Friday', short: 'Fri' },
  { key: 'sat', label: 'Saturday', short: 'Sat' },
];

export const DEFAULT_SCHEDULE: WeeklySchedule = {
  mon: { enabled: true, start: '09:00', end: '17:00' },
  tue: { enabled: true, start: '09:00', end: '17:00' },
  wed: { enabled: true, start: '09:00', end: '17:00' },
  thu: { enabled: true, start: '09:00', end: '17:00' },
  fri: { enabled: true, start: '09:00', end: '15:00' },
  sat: { enabled: false, start: '10:00', end: '18:00' },
  sun: { enabled: false, start: '10:00', end: '18:00' },
};

export const AVATAR_COLORS = [
  '#E5484D', '#F59E0B', '#10B981', '#3B82F6',
  '#8B5CF6', '#EC4899', '#14B8A6', '#F97316',
];

export const TIMEZONES = [
  'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles',
  'Europe/London', 'Europe/Paris', 'Europe/Berlin', 'Asia/Kolkata',
  'Asia/Tokyo', 'Asia/Singapore', 'Australia/Sydney', 'Pacific/Auckland',
];

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const MONTH_NAMES_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

// Convert "14:00" to "2:00 PM"
export function formatTime(time: string): string {
  const [h, m] = time.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${m.toString().padStart(2, '0')} ${period}`;
}

// Convert "14:00" to short form "2:00 PM"
export function formatTimeShort(time: string): string {
  const [h, m] = time.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${m.toString().padStart(2, '0')} ${period}`;
}

// Generate 1-hour slots between start and end
export function generateSlots(start: string, end: string): string[] {
  const [startH, startM] = start.split(':').map(Number);
  const [endH, endM] = end.split(':').map(Number);
  const startMinutes = startH * 60 + startM;
  const endMinutes = endH * 60 + endM;
  const slots: string[] = [];
  for (let t = startMinutes; t + 60 <= endMinutes; t += 60) {
    const h = Math.floor(t / 60);
    const m = t % 60;
    slots.push(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`);
  }
  return slots;
}

// Get day key from date
export function getDayKey(date: Date): DayKey {
  const keys: DayKey[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  return keys[date.getDay()];
}

// Format date as "2026-08-25"
export function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = (date.getMonth() + 1).toString().padStart(2, '0');
  const d = date.getDate().toString().padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Parse "2026-08-25" to Date
export function parseDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

// Format date nicely: "Tuesday, August 25"
export function formatNiceDate(date: Date): string {
  const dayName = DAYS[date.getDay()].label;
  const monthName = MONTH_NAMES[date.getMonth()];
  return `${dayName}, ${monthName} ${date.getDate()}`;
}

// Format date short: "Aug 25"
export function formatShortDate(date: Date): string {
  return `${MONTH_NAMES_SHORT[date.getMonth()]} ${date.getDate()}`;
}

// Get all days in a month grid (including padding from prev/next month)
export function getMonthGrid(year: number, month: number): Date[][] {
  const firstDay = new Date(year, month, 1);
  const startDay = firstDay.getDay(); // 0 = Sunday
  const startDate = new Date(year, month, 1 - startDay);
  const weeks: Date[][] = [];
  for (let w = 0; w < 6; w++) {
    const week: Date[] = [];
    for (let d = 0; d < 7; d++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + w * 7 + d);
      week.push(date);
    }
    weeks.push(week);
  }
  return weeks;
}

// Check if two dates are the same day
export function isSameDay(d1: Date, d2: Date): boolean {
  return d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate();
}

// Check if date is in the past
export function isPastDate(date: Date): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date < today;
}

// Check if date is today
export function isToday(date: Date): boolean {
  return isSameDay(date, new Date());
}

// Get greeting based on hour
export function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

// Get a user's available slots for a specific date
export function getSlotsForDate(
  date: Date,
  schedule: WeeklySchedule,
  blockedDates: string[],
  bookedSlots: string[]
): string[] {
  const dateStr = formatDate(date);
  if (blockedDates.includes(dateStr)) return [];
  if (isPastDate(date)) return [];

  const dayKey = getDayKey(date);
  const dayConfig = schedule[dayKey];
  if (!dayConfig.enabled) return [];

  const allSlots = generateSlots(dayConfig.start, dayConfig.end);
  return allSlots.filter((slot) => !bookedSlots.includes(slot));
}

// Check if a date has any available slots
export function hasAvailableSlots(
  date: Date,
  schedule: WeeklySchedule,
  blockedDates: string[],
  bookedSlots: string[]
): boolean {
  return getSlotsForDate(date, schedule, blockedDates, bookedSlots).length > 0;
}
