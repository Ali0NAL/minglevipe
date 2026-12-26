import { icsResponse } from '@/lib/ics-response';
import { loadInvite } from '@/lib/invite';

export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const invite = await loadInvite((await params).token);
  return icsResponse(invite.ok ? { ok: true, data: invite.data.event } : invite);
}
