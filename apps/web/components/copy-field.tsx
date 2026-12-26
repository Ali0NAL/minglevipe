'use client';

import { t } from '@minglevipe/i18n';
import { useState } from 'react';
import { Icon } from './icon';

export function CopyField({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState<string | null>(null);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(value);
    } catch {
      // Pano kapalıysa link kutuda seçilip elle kopyalanır.
    }
  }
  return (
    <div>
      <input readOnly value={value} aria-label={label} onFocus={(e) => e.target.select()} />
      <button type="button" className="button" style={{ marginTop: 3 }} onClick={copy}>
        {copied === value && <Icon name="check" size={20} />}
        <span role="status">{t(copied === value ? 'link.copied' : 'link.copy')}</span>
      </button>
    </div>
  );
}
