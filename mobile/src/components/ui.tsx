import { Feather } from '@expo/vector-icons';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { colors, font, radius, spacing, type } from '../theme';

export type IconName = ComponentProps<typeof Feather>['name'];

/** Small uppercase caption above a group of things. */
export function Label({ children, dark }: { children: ReactNode; dark?: boolean }) {
  return <Text style={[type.label, { color: dark ? colors.inkMuted : colors.muted }]}>{children}</Text>;
}

/** Help text under a control. */
export function Help({ children, dark, style }: { children: ReactNode; dark?: boolean; style?: StyleProp<TextStyle> }) {
  return (
    <Text style={[type.help, { color: dark ? colors.inkMuted : colors.muted }, style]}>{children}</Text>
  );
}

/** A registration plate: black frame, wide letters. */
export function PlateChip({ plate, small }: { plate: string; small?: boolean }) {
  return (
    <View style={[styles.plate, small && styles.plateSmall]}>
      <Text style={[styles.plateText, small && styles.plateTextSmall]}>{plate}</Text>
    </View>
  );
}

/** A tappable pill; the selected one takes the colour it is given. */
export function Chip({
  label,
  selected,
  color = colors.accent,
  onPress,
}: {
  label: string;
  selected?: boolean;
  color?: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.chip,
        selected && { backgroundColor: color, borderColor: color },
        pressed && styles.pressed,
      ]}>
      <Text style={[styles.chipText, selected && { color: colors.textOnDark }]}>{label}</Text>
    </Pressable>
  );
}

/** Coloured dot used next to zone names. The white zone gets an outline. */
export function Dot({ color, outlined }: { color: string; outlined?: boolean }) {
  return (
    <View
      style={[
        styles.dot,
        { backgroundColor: outlined ? colors.background : color },
        outlined && { borderWidth: 1.5, borderColor: colors.faint },
      ]}
    />
  );
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
  icon,
  tone = 'accent',
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  icon?: IconName;
  /** 'white' is the primary action on the dark session screen. */
  tone?: 'accent' | 'white';
}) {
  const white = tone === 'white';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.primary,
        white && styles.primaryWhite,
        disabled && styles.disabled,
        pressed && styles.pressed,
      ]}>
      {icon && <Feather name={icon} size={18} color={white ? colors.ink : colors.textOnDark} />}
      <Text style={[styles.primaryText, white && { color: colors.ink, fontSize: 18, fontFamily: font.bold }]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function TextButton({
  label,
  onPress,
  dark,
  tone = 'muted',
}: {
  label: string;
  onPress: () => void;
  dark?: boolean;
  tone?: 'muted' | 'accent';
}) {
  const color = dark ? colors.inkMuted : tone === 'accent' ? colors.accent : colors.muted;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={styles.textButton} hitSlop={8}>
      <Text style={[styles.textButtonText, { color }]}>{label}</Text>
    </Pressable>
  );
}

export function IconButton({
  name,
  label,
  onPress,
  dark,
}: {
  name: IconName;
  /** Accessibility label; the button shows only the icon. */
  label: string;
  onPress: () => void;
  dark?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
      <Feather name={name} size={22} color={dark ? colors.textOnDark : colors.text} />
    </Pressable>
  );
}

/** A flat panel: paper on light screens, raised ink on the dark one. */
export function Card({
  children,
  dark,
  outlined,
  style,
}: {
  children: ReactNode;
  dark?: boolean;
  outlined?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      style={[
        styles.card,
        dark && { backgroundColor: colors.inkRaised },
        outlined && styles.cardOutlined,
        style,
      ]}>
      {children}
    </View>
  );
}

/** One row in a list: an icon or element on the left, title and subtitle, something on the right. */
export function ListRow({
  left,
  icon,
  title,
  subtitle,
  right,
  onPress,
  dark,
  outlined,
  muted,
}: {
  left?: ReactNode;
  icon?: IconName;
  title: string;
  subtitle?: string;
  right?: ReactNode;
  onPress?: () => void;
  dark?: boolean;
  outlined?: boolean;
  /** Greys the title, for a row that explains something unavailable. */
  muted?: boolean;
}) {
  const titleColor = dark ? colors.textOnDark : muted ? colors.muted : colors.text;
  const body = (
    <>
      {left}
      {icon && (
        <Feather name={icon} size={20} color={dark ? colors.inkAccent : muted ? colors.muted : colors.accent} />
      )}
      <View style={styles.rowText}>
        <Text style={[styles.rowTitle, { color: titleColor }]}>{title}</Text>
        {subtitle && (
          <Text style={[styles.rowSubtitle, { color: dark ? colors.inkMuted : colors.muted }]}>{subtitle}</Text>
        )}
      </View>
      {right ?? (onPress ? <Feather name="chevron-right" size={18} color={dark ? colors.inkMuted : colors.muted} /> : null)}
    </>
  );
  if (!onPress) {
    return (
      <Card dark={dark} outlined={outlined} style={styles.row}>
        {body}
      </Card>
    );
  }
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => pressed && styles.pressed}>
      <Card dark={dark} outlined={outlined} style={styles.row}>
        {body}
      </Card>
    </Pressable>
  );
}

/** Shows exactly what will be sent before the compose sheet opens. */
export function SmsPreview({ number, text }: { number: string; text: string }) {
  return (
    <Card style={styles.row}>
      <Feather name="message-circle" size={20} color={colors.muted} />
      <View style={styles.rowText}>
        <Text style={[styles.smsLabel, { color: colors.muted }]}>Порака до {number}</Text>
        <Text style={styles.smsText}>{text}</Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  plate: {
    alignSelf: 'flex-start',
    backgroundColor: colors.background,
    borderWidth: 1.5,
    borderColor: colors.text,
    borderRadius: radius.plate,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  plateSmall: { paddingHorizontal: 9, paddingVertical: 5 },
  plateText: { fontFamily: font.bold, fontSize: 17, letterSpacing: 1.4, color: colors.text },
  plateTextSmall: { fontSize: 13, letterSpacing: 0.8 },
  chip: {
    minWidth: 44,
    height: 38,
    paddingHorizontal: 11,
    borderRadius: radius.chip,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: { fontFamily: font.semibold, fontSize: 14, color: colors.text },
  dot: { width: 10, height: 10, borderRadius: 5 },
  primary: {
    height: 56,
    borderRadius: radius.button,
    backgroundColor: colors.accent,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  primaryWhite: { height: 60, backgroundColor: colors.background },
  primaryText: { fontFamily: font.semibold, fontSize: 17, color: colors.textOnDark },
  textButton: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  textButtonText: { fontFamily: font.medium, fontSize: 14 },
  iconButton: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  card: {
    backgroundColor: colors.paper,
    borderRadius: radius.field,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  cardOutlined: { backgroundColor: colors.background, borderWidth: 1.5, borderColor: colors.line },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44 },
  rowText: { flex: 1, minWidth: 0 },
  rowTitle: { fontFamily: font.medium, fontSize: 15 },
  rowSubtitle: { fontFamily: font.regular, fontSize: 12, marginTop: 2 },
  smsLabel: { fontFamily: font.semibold, fontSize: 11, letterSpacing: 0.9, textTransform: 'uppercase' },
  smsText: { fontFamily: font.semibold, fontSize: 16, color: colors.text, marginTop: 2 },
  disabled: { opacity: 0.4 },
  pressed: { opacity: 0.7 },
});

export { spacing };
