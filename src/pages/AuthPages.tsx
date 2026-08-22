import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useStore } from '@/store';
import { Logo } from '@/components/Logo';
import { Field } from '@/components/Field';

export function SignupPage() {
  const { navigate, signUp } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signUp(name, email, password);
      navigate({ name: 'onboarding-username' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign up failed. Please try again.');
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
        <div className="w-full max-w-md animate-slide-up">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-semibold tracking-tight">Create your page</h1>
            <p className="mt-2 text-ink-secondary">Start with your name and email.</p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl bg-error-50 px-4 py-3 text-sm text-error">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Field label="Name">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="input-field"
                autoFocus
                disabled={loading}
              />
            </Field>
            <Field label="Email">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-field"
                disabled={loading}
              />
            </Field>
            <Field label="Password">
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 6 characters"
                className="input-field"
                disabled={loading}
              />
            </Field>
            <button type="submit" disabled={loading} className="btn-accent w-full">
              {loading ? 'Creating account…' : <>Create my page <ArrowRight size={16} /></>}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-secondary">
            Already have an account?{' '}
            <button onClick={() => navigate({ name: 'login' })} className="font-medium text-primary hover:underline">
              Log in
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export function LoginPage() {
  const { navigate, logIn } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await logIn(email, password);
      navigate({ name: 'app-home' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed. Please try again.');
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
        <div className="w-full max-w-md animate-slide-up">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-semibold tracking-tight">Welcome back</h1>
            <p className="mt-2 text-ink-secondary">Log in to manage your page.</p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl bg-error-50 px-4 py-3 text-sm text-error">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Field label="Email">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-field"
                autoFocus
                disabled={loading}
              />
            </Field>
            <Field label="Password">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input-field"
                disabled={loading}
              />
            </Field>
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Logging in…' : <>Log in <ArrowRight size={16} /></>}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-secondary">
            Don't have an account?{' '}
            <button onClick={() => navigate({ name: 'signup' })} className="font-medium text-primary hover:underline">
              Get started
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
