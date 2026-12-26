import type { MessageKey } from '@minglevipe/i18n';
import { z } from 'zod';

export * from './event';
export * from './friends';
export * from './ics';
export * from './plans';
export * from './result';
export * from './social';
export * from './time';

const key = (k: MessageKey) => k;

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email(key('error.email')));

export const codeSchema = z
  .string()
  .trim()
  .regex(/^[0-9]{6}$/, key('error.codeFormat'));

// Buradaki sınırlar profiles tablosundaki kısıtlarla aynı olmalı.
export const profileSchema = z.object({
  displayName: z.string().trim().min(1, key('error.displayName')).max(50, key('error.displayName')),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_.]{3,20}$/, key('error.username')),
  isAdult: z.literal(true, key('error.adult')),
});

export type ProfileInput = z.infer<typeof profileSchema>;
