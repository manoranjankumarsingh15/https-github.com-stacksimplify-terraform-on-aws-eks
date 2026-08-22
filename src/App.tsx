import { StoreProvider, useStore } from '@/store';
import { LandingPage } from '@/pages/LandingPage';
import { SignupPage, LoginPage } from '@/pages/AuthPages';
import {
  OnboardingUsernamePage,
  OnboardingAvailabilityPage,
  OnboardingSuccessPage,
} from '@/pages/OnboardingPages';
import { AppHomePage } from '@/pages/AppHomePage';
import { AppAvailabilityPage } from '@/pages/AppAvailabilityPage';
import { AppBookingsPage } from '@/pages/AppBookingsPage';
import { AppProfilePage } from '@/pages/AppProfilePage';
import { PublicBookingPage } from '@/pages/PublicBookingPage';

function Router() {
  const { route, authLoading } = useStore();

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-ink-secondary">Loading...</p>
        </div>
      </div>
    );
  }

  switch (route.name) {
    case 'landing':
      return <LandingPage />;
    case 'signup':
      return <SignupPage />;
    case 'login':
      return <LoginPage />;
    case 'onboarding-username':
      return <OnboardingUsernamePage />;
    case 'onboarding-availability':
      return <OnboardingAvailabilityPage />;
    case 'onboarding-success':
      return <OnboardingSuccessPage />;
    case 'app-home':
      return <AppHomePage />;
    case 'app-availability':
      return <AppAvailabilityPage />;
    case 'app-bookings':
      return <AppBookingsPage />;
    case 'app-profile':
      return <AppProfilePage />;
    case 'public':
      return <PublicBookingPage username={route.username} />;
    case 'not-found':
    default:
      return <LandingPage />;
  }
}

function App() {
  return (
    <StoreProvider>
      <Router />
    </StoreProvider>
  );
}

export default App;
