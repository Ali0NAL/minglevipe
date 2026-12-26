const webUrl = process.env.EXPO_PUBLIC_WEB_URL ?? 'http://localhost:3000';

export const inviteUrl = (token: string) => `${webUrl}/e/${token}`;

/** Yapıştırılan metindeki davet anahtarını bulur. */
export function tokenFromText(text: string): string | null {
  return /\/e\/([\w-]{32})(?![\w-])/.exec(text)?.[1] ?? null;
}
