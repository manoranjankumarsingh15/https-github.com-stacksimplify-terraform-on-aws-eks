import { useState } from 'react';
import { Eye } from 'lucide-react';
import { useStore } from '@/store';
import { DashboardLayout } from '@/pages/DashboardLayout';
import { Avatar } from '@/components/Avatar';
import { Field } from '@/components/Field';
import { AVATAR_COLORS, TIMEZONES } from '@/lib/schedule';

export function AppProfilePage() {
  const { auth, updateProfile, navigate } = useStore();
  const user = auth.user!;

  const [name, setName] = useState(user.name);
  const [username, setUsername] = useState(user.username);
  const [bio, setBio] = useState(user.bio);
  const [email] = useState(user.email);
  const [avatarColor, setAvatarColor] = useState(user.avatarColor);
  const [timezone, setTimezone] = useState(user.timezone);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await updateProfile({
        name,
        username: username.toLowerCase().replace(/[^a-z0-9_]/g, ''),
        bio,
        avatarColor,
        timezone,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-2xl space-y-8">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Profile</h1>
          <p className="mt-2 text-ink-secondary">Your public scheduling page details.</p>
        </div>

        {error && (
          <div className="rounded-xl bg-error-50 px-4 py-3 text-sm text-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-6">
          {/* Avatar */}
          <div className="card-3xl p-6">
            <div className="flex items-center gap-5">
              <Avatar name={name || 'A'} color={avatarColor} size="xl" />
              <div>
                <p className="mb-2 text-sm font-medium text-ink-secondary">Avatar color</p>
                <div className="flex flex-wrap gap-2">
                  {AVATAR_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setAvatarColor(color)}
                      className={`h-8 w-8 rounded-full transition-all ${
                        avatarColor === color ? 'ring-2 ring-ink ring-offset-2' : 'hover:scale-110'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="card-3xl space-y-5 p-6">
            <Field label="Name">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field"
                disabled={loading}
              />
            </Field>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">Username</label>
              <div className="flex items-center rounded-xl border border-border bg-surface px-4 py-3 transition-all focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10">
                <span className="text-ink-secondary">openhour.app/</span>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="ml-1 flex-1 bg-transparent text-ink outline-none"
                  disabled={loading}
                />
              </div>
            </div>

            <Field label="Bio" hint="A short description shown on your public page.">
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
                placeholder="Product designer. Happy to chat about craft and side projects."
                className="input-field resize-none"
                disabled={loading}
              />
            </Field>

            <Field label="Email">
              <input
                type="email"
                value={email}
                disabled
                className="input-field cursor-not-allowed opacity-60"
              />
            </Field>

            <Field label="Timezone">
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="input-field cursor-pointer"
                disabled={loading}
              >
                {TIMEZONES.map((tz) => (
                  <option key={tz} value={tz}>{tz.replace('_', ' ')}</option>
                ))}
              </select>
            </Field>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button type="submit" disabled={loading} className="btn-accent">
              {loading ? 'Saving…' : 'Save changes'}
            </button>
            {saved && <span className="animate-fade-in-fast text-sm text-success">Saved!</span>}
            <button
              type="button"
              onClick={() => navigate({ name: 'public', username: username || 'yourname' })}
              className="btn-ghost ml-auto"
            >
              <Eye size={16} /> View my page
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
