import 'server-only';
import { getEvent, type Client } from '@minglevipe/api';
import type { EventView } from '@minglevipe/core';
import { notFound } from 'next/navigation';

export async function loadEvent(client: Client, id: string): Promise<EventView> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const event = await getEvent(client, id);
  if (event.ok) return event.data;
  if (event.error === 'error.eventNotFound') notFound();
  throw new Error('Etkinlik okunamadı');
}
