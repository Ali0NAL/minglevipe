import { t } from '@minglevipe/i18n';
import { useEffect, useState } from 'react';
import { connectPush, pushState, type PushState } from '@/lib/push';
import { Button } from './controls';
import { Group } from './poster';
import { Body } from './text';

/** İzin, ne işe yaradığı yazılı bir düğmeyle istenir; açıksa ya da desteklenmiyorsa görünmez. */
export function PushSetting() {
  const [state, setState] = useState<PushState | null>(null);
  useEffect(() => {
    void pushState().then(setState);
  }, []);
  if (state === 'denied') return <Body>{t('notifications.denied')}</Body>;
  if (state !== 'ask') return null;
  return (
    <Group gap={8}>
      <Body>{t('notifications.enableIntro')}</Body>
      <Button
        icon="bell"
        label={t('notifications.enable')}
        onPress={() => void connectPush(true).then(setState)}
      />
    </Group>
  );
}
