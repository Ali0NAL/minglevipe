import { guestGetInvite } from '@minglevipe/api/guest';
import { redirect } from 'next/navigation';
import { adminClient, writeGuestCookie } from '@/lib/guest';

/** Misafirin özel linki: cevabını bu tarayıcıda düzenlenebilir yapar. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ token: string; edit: string }> },
) {
  const { token, edit } = await params;
  const invite = await guestGetInvite(adminClient(), token, edit);
  if (invite.ok && invite.data.guestName) await writeGuestCookie(invite.data.id, edit);
  redirect(`/e/${encodeURIComponent(token)}`);
}
