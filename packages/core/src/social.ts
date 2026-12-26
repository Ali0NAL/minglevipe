import { t, type MessageKey } from '@minglevipe/i18n';
import { z } from 'zod';
import { formatEventTime } from './time';

export const messageSchema = z.object({
  id: z.string(),
  userId: z.string(),
  name: z.string(),
  body: z.string(),
  createdAt: z.string(),
  mine: z.boolean(),
});
export type Message = z.infer<typeof messageSchema>;
export const MAX_MESSAGE = 1000;

export const REPORT_REASONS = ['spam', 'harassment', 'inappropriate', 'danger', 'other'] as const;
export const reportReasonSchema = z.enum(REPORT_REASONS);
export type ReportReason = (typeof REPORT_REASONS)[number];
export type ReportTarget = 'event' | 'message' | 'user';

export const personSchema = z.object({
  id: z.string(),
  username: z.string(),
  displayName: z.string(),
});
export type Person = z.infer<typeof personSchema>;

export const notificationTypeSchema = z.enum([
  'event_updated',
  'event_cancelled',
  'promoted',
  'date_set',
  'poll_tie',
  'reminder',
  'rsvp',
  'message',
  'friend_request',
  'friend_accepted',
]);

/** Bildirimin yazıldığı andaki etkinlik bilgisi; etkinlik silinse de metin kurulabilir. */
export const notificationDataSchema = z.object({
  title: z.string().optional(),
  startsAt: z.string().nullish(),
  timeZone: z.string().optional(),
  area: z.string().optional(),
  name: z.string().nullish(),
  status: z.enum(['going', 'maybe', 'declined', 'waitlisted']).optional(),
});

export const notificationSchema = z.object({
  id: z.string(),
  type: notificationTypeSchema,
  eventId: z.string().nullable(),
  data: notificationDataSchema,
  createdAt: z.string(),
  read: z.boolean(),
});
export type Notification = z.infer<typeof notificationSchema>;

/** Anlık bildirimle giden veri; dokununca açılacak ekranı belirler. */
export const notificationTargetSchema = notificationSchema.pick({ type: true, eventId: true });
export type NotificationTarget = z.infer<typeof notificationTargetSchema>;

/** Uygulama içi liste, anlık bildirim ve e-posta aynı metni kullanır. */
export function notificationText({ type, data }: Pick<Notification, 'type' | 'data'>): {
  title: string;
  body: string;
} {
  const values = {
    title: data.title ?? '',
    area: data.area ?? '',
    name: data.name ?? '',
    status: data.status ? t(`status.${data.status}`) : '',
    date: data.startsAt && data.timeZone ? formatEventTime(data.startsAt, data.timeZone) : '',
  };
  return {
    title: t(`notify.${type}.title` satisfies MessageKey, values),
    body: t(`notify.${type}.body` satisfies MessageKey, values),
  };
}
