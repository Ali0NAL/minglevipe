/** Pembe duvar, mavi ilan kâğıdı. Ekranlar ham renk değil bu rolleri kullanır. */
export const light = {
  /** Zemin: duvar */
  background: '#F6CDD6',
  /** Yazı yazılan beyaz kâğıt: alanlar, sohbet, alt menü */
  surface: '#FFFFFF',
  text: '#17194D',
  textMuted: '#5C3A55',
  /** Ayırıcı çizgi */
  border: '#A9607A',
  /** İlan kâğıdı ve birincil eylem */
  primary: '#4553D8',
  onPrimary: '#FFFFFF',
  secondary: '#E79CB0',
  onSecondary: '#17194D',
  /** Zemindeki bağlantı metni */
  link: '#2F3BB4',
  danger: '#9E1220',
};

export type Theme = typeof light;

export const dark: Theme = {
  background: '#26131F',
  surface: '#3A2131',
  text: '#FBE9EE',
  textMuted: '#DDB4C2',
  border: '#A97A8E',
  primary: '#5865E8',
  onPrimary: '#FFFFFF',
  secondary: '#643A53',
  onSecondary: '#FBE9EE',
  link: '#B4BCFF',
  danger: '#FFB1AB',
};

export const space = { xs: 4, sm: 8, md: 16, lg: 22, xl: 40 } as const;

/** Başlık boyları dar yazı tipine göredir; gövde yazısıyla karşılaştırılmaz. */
export const fontSize = { small: 14, body: 17, row: 26, section: 38, screen: 64 } as const;

/** Temayı web için CSS değişkenlerine çevirir: textMuted -> --text-muted */
export function toCssVariables(theme: Theme): string {
  return Object.entries(theme)
    .map(([name, value]) => `--${name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}:${value}`)
    .join(';');
}
