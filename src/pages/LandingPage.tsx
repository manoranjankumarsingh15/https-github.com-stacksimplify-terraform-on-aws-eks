import { ArrowRight, Link2, CalendarDays, Clock, Mail, Share2, Instagram, Linkedin, Twitter, MessageCircle, Globe } from 'lucide-react';
import { useStore } from '@/store';
import { Logo } from '@/components/Logo';
import { InteractiveDemo } from '@/components/InteractiveDemo';
import { Avatar } from '@/components/Avatar';

export function LandingPage() {
  const { navigate } = useStore();

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-lg">
        <div className="container-page flex h-16 items-center justify-between">
          <Logo onClick={() => navigate({ name: 'landing' })} />
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate({ name: 'login' })}
              className="btn-ghost"
            >
              Log in
            </button>
            <button
              onClick={() => navigate({ name: 'signup' })}
              className="btn-primary"
            >
              Get started <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="container-page py-20 sm:py-28">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            {/* Left: copy */}
            <div className="animate-slide-up">
              <h1 className="text-balance text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
                Your time.
                <br />
                <span className="font-serif italic text-ink/90">One simple link.</span>
              </h1>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-ink-secondary">
                Create your personal scheduling page, share it anywhere, and let people find a time that works.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <button
                  onClick={() => navigate({ name: 'signup' })}
                  className="btn-accent px-6 py-3.5 text-base"
                >
                  Create your page <ArrowRight size={18} />
                </button>
                <a
                  href="#how-it-works"
                  className="btn-outline px-6 py-3.5 text-base"
                >
                  See how it works
                </a>
              </div>
              <p className="mt-4 text-sm text-ink-secondary">
                Free to use · No credit card required
              </p>
            </div>

            {/* Right: interactive demo */}
            <div className="animate-scale-in lg:pl-8">
              <InteractiveDemo />
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="border-t border-border/60 py-20 sm:py-28">
        <div className="container-page">
          <h2 className="mb-16 text-center text-4xl font-semibold tracking-tight sm:text-5xl">
            How it works
          </h2>
          <div className="grid gap-12 sm:grid-cols-3 sm:gap-8">
            {[
              { num: '01', title: 'Create your page', desc: 'Choose your username and tell us when you\'re available.' },
              { num: '02', title: 'Share your link', desc: 'Send your link to anyone, anywhere on the internet.' },
              { num: '03', title: 'Get booked', desc: 'They choose a time. You both get a confirmation.' },
            ].map((step) => (
              <div key={step.num} className="text-center sm:text-left">
                <div className="mb-4 font-serif text-6xl italic text-primary/80">{step.num}</div>
                <h3 className="mb-2 text-xl font-semibold tracking-tight">{step.title}</h3>
                <p className="text-ink-secondary leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Try it yourself */}
      <section className="border-t border-border/60 bg-surface py-20 sm:py-28">
        <div className="container-page">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="text-4xl font-semibold tracking-tight sm:text-5xl">
              Try it yourself.
            </h2>
            <p className="mt-4 text-lg text-ink-secondary">
              Pick a date, choose a time, and book a meeting. No account needed.
            </p>
          </div>
          <div className="mx-auto max-w-md">
            <InteractiveDemo />
          </div>
        </div>
      </section>

      {/* Features masonry */}
      <section className="border-t border-border/60 py-20 sm:py-28">
        <div className="container-page">
          <h2 className="mb-16 text-center text-4xl font-semibold tracking-tight sm:text-5xl">
            Everything you need.
            <br />
            <span className="text-ink-secondary">Nothing you don't.</span>
          </h2>

          <div className="grid auto-rows-[200px] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {/* Your link - tall */}
            <div className="card flex flex-col justify-between p-6 sm:row-span-2">
              <Link2 size={28} className="text-primary" />
              <div>
                <h3 className="mb-1 text-xl font-semibold tracking-tight">Your link</h3>
                <p className="text-sm text-ink-secondary">One permanent URL. Yours forever.</p>
                <div className="mt-4 rounded-xl bg-background px-4 py-3 font-mono text-sm text-primary">
                  openhour.app/rahul
                </div>
              </div>
            </div>

            {/* Calendar */}
            <div className="card flex flex-col justify-between p-6">
              <CalendarDays size={24} className="text-primary" />
              <div>
                <h3 className="mb-1 text-lg font-semibold tracking-tight">Simple calendar</h3>
                <p className="text-sm text-ink-secondary">Visitors see only your available days.</p>
              </div>
            </div>

            {/* One-hour slots */}
            <div className="card flex flex-col justify-between p-6">
              <Clock size={24} className="text-primary" />
              <div>
                <h3 className="mb-1 text-lg font-semibold tracking-tight">One-hour slots</h3>
                <p className="text-sm text-ink-secondary">Simple by default. No event types.</p>
              </div>
            </div>

            {/* No back and forth - wide */}
            <div className="card flex flex-col justify-between p-6 sm:col-span-2">
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  <Avatar name="Rahul Sharma" color="#E5484D" size="sm" />
                  <Avatar name="Guest" color="#3B82F6" size="sm" />
                </div>
              </div>
              <div>
                <h3 className="mb-1 text-lg font-semibold tracking-tight">No back-and-forth</h3>
                <p className="text-sm text-ink-secondary">They pick a time. It's booked. That's it.</p>
              </div>
            </div>

            {/* Confirmations */}
            <div className="card flex flex-col justify-between p-6">
              <Mail size={24} className="text-primary" />
              <div>
                <h3 className="mb-1 text-lg font-semibold tracking-tight">Confirmations</h3>
                <p className="text-sm text-ink-secondary">Both of you get an email. Automatically.</p>
              </div>
            </div>

            {/* Set your hours */}
            <div className="card flex flex-col justify-between p-6">
              <Clock size={24} className="text-primary" />
              <div>
                <h3 className="mb-1 text-lg font-semibold tracking-tight">Set your hours</h3>
                <p className="text-sm text-ink-secondary">Weekly schedule. Block dates anytime.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Made for sharing */}
      <section className="border-t border-border/60 bg-surface py-20 sm:py-28">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-4xl font-semibold tracking-tight sm:text-5xl">
              Put your time on the internet.
            </h2>
            <p className="mt-4 text-lg text-ink-secondary">
              One link works everywhere.
            </p>
          </div>

          <div className="mx-auto mt-14 flex max-w-3xl flex-wrap items-center justify-center gap-4 sm:gap-6">
            {[
              { icon: Instagram, label: 'Instagram bio' },
              { icon: Linkedin, label: 'LinkedIn' },
              { icon: Mail, label: 'Email signature' },
              { icon: MessageCircle, label: 'WhatsApp' },
              { icon: Twitter, label: 'Twitter / X' },
              { icon: Globe, label: 'Your website' },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-center gap-2.5 rounded-2xl border border-border bg-background px-5 py-3 transition-all hover:border-ink/15 hover:shadow-soft"
              >
                <Icon size={20} className="text-ink-secondary" />
                <span className="text-sm font-medium">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="border-t border-border/60 py-24 sm:py-36">
        <div className="container-page text-center">
          <h2 className="text-balance text-5xl font-semibold leading-tight tracking-tight sm:text-6xl lg:text-7xl">
            Ready to make
            <br />
            scheduling <span className="font-serif italic">simpler?</span>
          </h2>
          <p className="mt-6 text-lg text-ink-secondary">
            Create your page in under a minute.
          </p>
          <button
            onClick={() => navigate({ name: 'signup' })}
            className="btn-accent mx-auto mt-8 px-8 py-4 text-base"
          >
            Create my page <ArrowRight size={18} />
          </button>
          <p className="mt-4 text-sm text-ink-secondary">
            Free to use · No credit card required
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/60 py-12">
        <div className="container-page">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <Logo size="sm" />
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-ink-secondary">
              <button onClick={() => navigate({ name: 'signup' })} className="hover:text-ink">Create your page</button>
              <button onClick={() => navigate({ name: 'login' })} className="hover:text-ink">Login</button>
              <span className="hover:cursor-default">About</span>
              <span className="hover:cursor-default">Contact</span>
              <span className="hover:cursor-default">Privacy</span>
              <span className="hover:cursor-default">Terms</span>
            </div>
          </div>
          <div className="mt-8 text-center text-xs text-ink-secondary">
            © 2026 Open Hour
          </div>
        </div>
      </footer>
    </div>
  );
}
