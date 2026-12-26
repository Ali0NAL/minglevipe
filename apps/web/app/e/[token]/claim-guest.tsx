'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { claimGuestReply } from './actions';

/** Misafir cevabını sayfa açılınca bir kez hesaba taşır. */
export function ClaimGuest({ token }: { token: string }) {
  const router = useRouter();
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void claimGuestReply(token).then(() => router.refresh());
  }, [router, token]);
  return null;
}
