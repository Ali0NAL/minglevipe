import { icons, type IconName } from '@minglevipe/tokens';

export function Icon({ name, size = 24 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={icons[name]} fillRule="evenodd" />
    </svg>
  );
}
