import type { NotificationTarget } from '@minglevipe/core';
import type { Href } from 'expo-router';

/** Bildirimin ilgili olduğu ekran */
export function notificationRoute({ type, eventId }: NotificationTarget): Href | null {
  if (type === 'friend_request' || type === 'friend_accepted') return '/arkadaslar';
  if (!eventId) return null;
  if (type === 'message') return { pathname: '/sohbet/[id]', params: { id: eventId } };
  return { pathname: '/etkinlik/[id]', params: { id: eventId } };
}
