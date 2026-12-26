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

/** 0555 000 00 00 gibi yerel yazımı da kabul eder; +905550000000 biçimine çevirir. */
export const phoneSchema = z
  .string()
  .transform((value) => value.replace(/[\s().-]/g, '').replace(/^00/, '+'))
  .transform((value) => value.replace(/^(?:0|90)?(5\d{9})$/, '+90$1'))
  .pipe(z.string().regex(/^\+[1-9]\d{7,14}$/, key('error.phone')));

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
