'use client';
import { useEffect, useState } from 'react';

export function CopyrightYear() {
  const [year, setYear] = useState<number | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const update = () => {
      clearTimeout(timer);
      const now = new Date();
      setYear(now.getFullYear());
      // Also handles a page left open over New Year without requiring a rebuild.
      const nextYear = new Date(now.getFullYear() + 1, 0, 1).getTime();
      timer = setTimeout(
        update,
        Math.min(nextYear - now.getTime() + 100, 86400000),
      );
    };
    update();
    window.addEventListener('pageshow', update);
    window.addEventListener('focus', update);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pageshow', update);
      window.removeEventListener('focus', update);
    };
  }, []);
  // Static HTML may have been built in the previous calendar year.
  return (
    <span key={year ?? 'build'} suppressHydrationWarning>
      {year ?? new Date().getFullYear()}
    </span>
  );
}
