'use client';
import {useEffect, useTransition} from 'react';
import {useRouter} from 'next/navigation';

export default function LiveContent() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === 'visible' && !pending) startTransition(() => router.refresh());
    };
    const timer = setInterval(refresh, 30000);
    document.addEventListener('visibilitychange', refresh);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', refresh); };
  }, [router, pending]);
  return null;
}
