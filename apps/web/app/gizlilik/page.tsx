import type { Metadata } from 'next';
import { Legal } from '@/components/legal';
import { privacy } from '@/content/legal';

export const metadata: Metadata = { title: privacy.title };

export default function Page() {
  return <Legal page={privacy} />;
}
