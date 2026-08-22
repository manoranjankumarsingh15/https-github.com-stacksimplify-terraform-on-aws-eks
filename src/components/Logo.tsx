import { Clock } from 'lucide-react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
}

export function Logo({ size = 'md', onClick }: LogoProps) {
  const sizes = {
    sm: { icon: 22, text: 'text-base' },
    md: { icon: 26, text: 'text-lg' },
    lg: { icon: 32, text: 'text-2xl' },
  };
  const s = sizes[size];

  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2 transition-opacity hover:opacity-80"
    >
      <span
        className="flex items-center justify-center rounded-xl bg-ink text-white"
        style={{ width: s.icon, height: s.icon }}
      >
        <Clock size={s.icon * 0.55} strokeWidth={2.2} />
      </span>
      <span className={`font-semibold tracking-tight ${s.text}`}>Open Hour</span>
    </button>
  );
}
