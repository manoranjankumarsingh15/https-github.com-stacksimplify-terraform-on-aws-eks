import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { AuthState, Booking, UserProfile, WeeklySchedule, BlockedDate } from '@/types';
import { api, setToken, clearToken } from '@/lib/api';

// ---- Router ----
export type Route =
  | { name: 'landing' }
  | { name: 'signup' }
  | { name: 'login' }
  | { name: 'onboarding-username' }
  | { name: 'onboarding-availability' }
  | { name: 'onboarding-success' }
  | { name: 'app-home' }
  | { name: 'app-availability' }
  | { name: 'app-bookings' }
  | { name: 'app-profile' }
  | { name: 'public'; username: string }
  | { name: 'not-found' };

function parseHash(): Route {
  const hash = window.location.hash.replace(/^#/, '') || '/';
  const parts = hash.split('/').filter(Boolean);

  if (parts.length === 0) return { name: 'landing' };
  if (parts[0] === 'signup') return { name: 'signup' };
  if (parts[0] === 'login') return { name: 'login' };
  if (parts[0] === 'onboarding') {
    if (parts[1] === 'username') return { name: 'onboarding-username' };
    if (parts[1] === 'availability') return { name: 'onboarding-availability' };
    if (parts[1] === 'success') return { name: 'onboarding-success' };
  }
  if (parts[0] === 'app') {
    if (parts[1] === 'availability') return { name: 'app-availability' };
    if (parts[1] === 'bookings') return { name: 'app-bookings' };
    if (parts[1] === 'profile') return { name: 'app-profile' };
    return { name: 'app-home' };
  }
  return { name: 'public', username: parts[0] };
}

function routeToHash(route: Route): string {
  switch (route.name) {
    case 'landing':               return '/';
    case 'signup':                return '/signup';
    case 'login':                 return '/login';
    case 'onboarding-username':   return '/onboarding/username';
    case 'onboarding-availability': return '/onboarding/availability';
    case 'onboarding-success':    return '/onboarding/success';
    case 'app-home':              return '/app';
    case 'app-availability':      return '/app/availability';
    case 'app-bookings':          return '/app/bookings';
    case 'app-profile':           return '/app/profile';
    case 'public':                return `/${route.username}`;
    case 'not-found':             return '/not-found';
  }
}

// ---- API response shapes ----
interface AuthResponse {
  token: string;
  user: UserProfile;
}

// ---- Store Context ----
interface StoreContextValue {
  route: Route;
  navigate: (route: Route) => void;

  auth: AuthState;
  authLoading: boolean;

  // Auth actions — throw Error with user-facing message on failure
  signUp: (name: string, email: string, password: string) => Promise<void>;
  logIn: (email: string, password: string) => Promise<void>;
  logOut: () => void;

  // Profile actions
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  updateSchedule: (schedule: WeeklySchedule) => Promise<void>;
  addBlockedDate: (date: string, reason?: string) => Promise<void>;
  removeBlockedDate: (date: string) => Promise<void>;

  // Bookings
  bookings: Booking[];
  bookingsLoading: boolean;
  createBooking: (booking: Omit<Booking, 'id' | 'createdAt' | 'status'>) => Promise<Booking>;

  // Public user lookup (used by PublicBookingPage)
  fetchPublicUser: (username: string) => Promise<PublicUserData | null>;
}

export interface PublicUserData extends UserProfile {
  bookedSlotsByDate: Record<string, string[]>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState<Route>(() => parseHash());
  const [auth, setAuth] = useState<AuthState>({ user: null, isAuthenticated: false });
  const [authLoading, setAuthLoading] = useState(true); // true while rehydrating from token
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);

  // ---- Rehydrate session from stored JWT on mount ----
  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      setAuthLoading(false);
      return;
    }
    api.get<UserProfile>('/api/users/me')
      .then((user) => setAuth({ user, isAuthenticated: true }))
      .catch(() => {
        clearToken(); // token expired / invalid
      })
      .finally(() => setAuthLoading(false));
  }, []);

  // ---- Fetch bookings whenever the user logs in ----
  useEffect(() => {
    if (!auth.isAuthenticated) {
      setBookings([]);
      return;
    }
    setBookingsLoading(true);
    api.get<Booking[]>('/api/bookings')
      .then(setBookings)
      .catch(console.error)
      .finally(() => setBookingsLoading(false));
  }, [auth.isAuthenticated]);

  // ---- Hash-based router ----
  useEffect(() => {
    const onHashChange = () => setRoute(parseHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((newRoute: Route) => {
    window.location.hash = routeToHash(newRoute);
    setRoute(newRoute);
    window.scrollTo(0, 0);
  }, []);

  // ---- Auth actions ----
  const signUp = useCallback(async (name: string, email: string, password: string) => {
    const { token, user } = await api.post<AuthResponse>('/api/auth/signup', { name, email, password });
    setToken(token);
    setAuth({ user, isAuthenticated: true });
  }, []);

  const logIn = useCallback(async (email: string, password: string) => {
    const { token, user } = await api.post<AuthResponse>('/api/auth/login', { email, password });
    setToken(token);
    setAuth({ user, isAuthenticated: true });
  }, []);

  const logOut = useCallback(() => {
    clearToken();
    setAuth({ user: null, isAuthenticated: false });
    setBookings([]);
    navigate({ name: 'landing' });
  }, [navigate]);

  // ---- Profile actions ----
  const updateProfile = useCallback(async (updates: Partial<UserProfile>) => {
    const updated = await api.patch<UserProfile>('/api/users/me', updates);
    setAuth((prev) => ({ ...prev, user: updated }));
  }, []);

  const updateSchedule = useCallback(async (schedule: WeeklySchedule) => {
    await api.put('/api/users/me/schedule', { schedule });
    setAuth((prev) => ({
      ...prev,
      user: prev.user ? { ...prev.user, schedule } : null,
    }));
  }, []);

  const addBlockedDate = useCallback(async (date: string, reason?: string) => {
    await api.post('/api/users/me/blocked-dates', { date, reason });
    setAuth((prev) => {
      if (!prev.user) return prev;
      const blocked: BlockedDate = { date, reason };
      const exists = prev.user.blockedDates.some((b) => b.date === date);
      return {
        ...prev,
        user: {
          ...prev.user,
          blockedDates: exists ? prev.user.blockedDates : [...prev.user.blockedDates, blocked],
        },
      };
    });
  }, []);

  const removeBlockedDate = useCallback(async (date: string) => {
    await api.delete(`/api/users/me/blocked-dates/${date}`);
    setAuth((prev) => ({
      ...prev,
      user: prev.user
        ? { ...prev.user, blockedDates: prev.user.blockedDates.filter((b) => b.date !== date) }
        : null,
    }));
  }, []);

  // ---- Bookings ----
  const createBooking = useCallback(async (input: Omit<Booking, 'id' | 'createdAt' | 'status'>) => {
    const booking = await api.post<Booking>('/api/bookings', input);
    setBookings((prev) => [booking, ...prev]);
    return booking;
  }, []);

  // ---- Public user lookup ----
  const fetchPublicUser = useCallback(async (username: string): Promise<PublicUserData | null> => {
    try {
      return await api.get<PublicUserData>(`/api/users/${username}`);
    } catch {
      return null;
    }
  }, []);

  const value = useMemo<StoreContextValue>(
    () => ({
      route,
      navigate,
      auth,
      authLoading,
      signUp,
      logIn,
      logOut,
      updateProfile,
      updateSchedule,
      addBlockedDate,
      removeBlockedDate,
      bookings,
      bookingsLoading,
      createBooking,
      fetchPublicUser,
    }),
    [
      route, navigate, auth, authLoading,
      signUp, logIn, logOut,
      updateProfile, updateSchedule, addBlockedDate, removeBlockedDate,
      bookings, bookingsLoading, createBooking,
      fetchPublicUser,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
