import { getEvent } from '@minglevipe/api';
import { icsResponse } from '@/lib/ics-response';
import { requireProfile } from '@/lib/session';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { client } = await requireProfile();
  return icsResponse(await getEvent(client, (await params).id));
}
