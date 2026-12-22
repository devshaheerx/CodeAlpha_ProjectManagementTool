import { useEffect, useState } from 'react';

export default function Spinner({ full = false, className = '' }) {
  const [slow, setSlow] = useState(false);

  // On a full-page load, explain the wait if it takes a while (the free server may be waking up)
  useEffect(() => {
    if (!full) return undefined;
    const timer = setTimeout(() => setSlow(true), 4000);
    return () => clearTimeout(timer);
  }, [full]);

  const ring = (
    <div
      className={`h-6 w-6 animate-spin rounded-full border-2 border-zinc-300 border-t-indigo-600 dark:border-zinc-700 dark:border-t-indigo-400 ${className}`}
      role="status"
      aria-label="Loading"
    />
  );
  if (!full) return ring;
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
      {ring}
      {slow && (
        <p className="max-w-xs text-sm text-zinc-500 dark:text-zinc-400" aria-live="polite">
          Waking up the server. This can take up to a minute after the site has been idle.
        </p>
      )}
    </div>
  );
}
