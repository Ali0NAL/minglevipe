'use server';

import { stopEmails } from '@minglevipe/api/guest';
import type { Result } from '@minglevipe/core';
import { adminClient } from '@/lib/guest';
import { z } from 'zod';

export async function stopEmailsAction(mailId: string): Promise<Result<null>> {
  if (!z.uuid().safeParse(mailId).success) return { ok: false, error: 'error.generic' };
  return stopEmails(adminClient(), mailId);
}
