import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Body } from './text';
import { useTheme } from './theme';

/** Kişi satırı: ad, altında ayrıntı, sağda eylemler */
export function PersonRow(props: {
  name: string;
  detail: string;
  first?: boolean;
  children?: ReactNode;
}) {
  const theme = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        minHeight: 62,
        paddingVertical: 6,
        borderTopWidth: props.first ? 0 : 1,
        borderTopColor: theme.border,
      }}
    >
      <View style={{ flex: 1 }}>
        <Body bold>{props.name}</Body>
        <Body small muted>
          {props.detail}
        </Body>
      </View>
      {props.children}
    </View>
  );
}
