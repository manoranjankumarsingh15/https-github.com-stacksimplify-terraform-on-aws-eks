import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CopyLinkButtonProps {
  link: string;
  label?: string;
  className?: string;
}

export function CopyLinkButton({ link, label = 'Copy link', className = '' }: CopyLinkButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      // fallback
      const textarea = document.createElement('textarea');
      textarea.value = link;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className={`inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-medium text-ink transition-all hover:border-ink/20 hover:bg-background active:scale-[0.98] ${className}`}
    >
      {copied ? (
        <>
          <Check size={16} className="text-success" />
          <span className="text-success">Copied!</span>
        </>
      ) : (
        <>
          <Copy size={16} />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
