import type { MessageKey } from '@minglevipe/i18n';
import type { z } from 'zod';

export type Result<T> = { ok: true; data: T } | { ok: false; error: MessageKey };

/** Şemayı uygular; hata varsa ilk hatanın metin anahtarını döndürür. */
export function validate<S extends z.ZodType>(schema: S, value: unknown): Result<z.output<S>> {
  const parsed = schema.safeParse(value);
  if (parsed.success) return { ok: true, data: parsed.data };
  return { ok: false, error: (parsed.error.issues[0]?.message ?? 'error.generic') as MessageKey };
}
