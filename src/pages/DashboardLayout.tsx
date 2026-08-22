import { type ReactNode } from 'react';
import { Home, CalendarDays, BookOpen, User, LogOut } from 'lucide-react';
import { useStore, type Route } from '@/store';
import { Logo } from '@/components/Logo';
import { Avatar } from '@/components/Avatar';

const NAV_ITEMS: { label: string; icon: typeof Home; route: Route; match: string }[] = [
  { label: 'Home', icon: Home, route: { name: 'app-home' }, match: 'app-home' },
  { label: 'Availability', icon: CalendarDays, route: { name: 'app-availability' }, match: 'app-availability' },
  { label: 'Bookings', icon: BookOpen, route: { name: 'app-bookings' }, match: 'app-bookings' },
  { label: 'Profile', icon: User, route: { name: 'app-profile' }, match: 'app-profile' },
];

export function DashboardLayout({ children }: { children: ReactNode }) {
  const { route, navigate, auth, logOut } = useStore();
  const user = auth.user;

  if (!user) {
    navigate({ name: 'login' });
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-lg">
        <div className="container-page flex h-16 items-center justify-between">
          <Logo onClick={() => navigate({ name: 'app-home' })} />
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate({ name: 'app-profile' })}
              className="flex items-center gap-2 rounded-full py-1 pl-1 pr-3 transition-all hover:bg-border/50"
            >
              <Avatar name={user.name} color={user.avatarColor} size="sm" />
              <span className="hidden text-sm font-medium sm:block">{user.name.split(' ')[0]}</span>
            </button>
            <button
              onClick={() => {
                logOut();
                navigate({ name: 'landing' });
              }}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-secondary transition-all hover:bg-border/50 hover:text-ink"
              aria-label="Log out"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* Nav tabs */}
      <nav className="border-b border-border/60">
        <div className="container-page">
          <div className="flex gap-1 overflow-x-auto no-scrollbar">
            {NAV_ITEMS.map((item) => {
              const isActive = route.name === item.match;
              return (
                <button
                  key={item.match}
                  onClick={() => navigate(item.route)}
                  className={`flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
                    isActive
                      ? 'border-primary text-ink'
                      : 'border-transparent text-ink-secondary hover:text-ink'
                  }`}
                >
                  <item.icon size={16} />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="container-page py-8 sm:py-12">
        {children}
      </main>
    </div>
  );
}
