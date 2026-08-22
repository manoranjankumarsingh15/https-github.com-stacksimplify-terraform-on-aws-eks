export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export interface DayAvailability {
  enabled: boolean;
  start: string; // "09:00"
  end: string; // "17:00"
}

export type WeeklySchedule = Record<DayKey, DayAvailability>;

export interface BlockedDate {
  date: string; // "2026-08-25"
  reason?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  username: string;
  bio: string;
  avatarColor: string;
  timezone: string;
  schedule: WeeklySchedule;
  blockedDates: BlockedDate[];
  createdAt: string;
}

export interface Booking {
  id: string;
  userId: string;
  date: string; // "2026-08-25"
  startTime: string; // "14:00"
  endTime: string; // "15:00"
  guestName: string;
  guestEmail: string;
  status: 'confirmed' | 'cancelled';
  createdAt: string;
}

export interface AuthState {
  user: UserProfile | null;
  isAuthenticated: boolean;
}
