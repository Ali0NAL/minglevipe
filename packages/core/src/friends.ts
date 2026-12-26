import { z } from 'zod';

/** Veritabanındaki list_friends işlevinin çıktısı. */
export const friendSchema = z.object({
  id: z.string(),
  username: z.string(),
  displayName: z.string(),
  state: z.enum(['friend', 'incoming', 'outgoing']),
});
export type Friend = z.infer<typeof friendSchema>;
