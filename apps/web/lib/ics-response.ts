import 'server-only';
import { buildIcs, type EventView, type Result } from '@minglevipe/core';

export function icsResponse(event: Result<EventView>): Response {
  if (!event.ok || !event.data.startsAt) return new Response(null, { status: 404 });
  return new Response(buildIcs({ ...event.data, startsAt: event.data.startsAt }), {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'attachment; filename="minglevipe.ics"',
      'Cache-Control': 'private, no-store',
    },
  });
}
