import type { Metadata } from 'next';
import { Legal } from '@/components/legal';
import { terms } from '@/content/legal';

export const metadata: Metadata = { title: terms.title };

export default function Page() {
  return <Legal page={terms} />;
}
