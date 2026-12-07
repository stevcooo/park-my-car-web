import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, font, spacing, type } from '../theme';
import { IconButton, TextButton } from './ui';

type Props = {
  /** The big light headline. Omit it on screens that lead with something else. */
  title?: string;
  /** Small uppercase wordmark shown top-left when there is no back button. */
  eyebrow?: string;
  /** Colour of a small dot before the eyebrow, e.g. green while parked. */
  eyebrowDot?: string;
  /** Ink background and light text (the active-session screen). */
  dark?: boolean;
  onBack?: () => void;
  /** A text link or an icon in the top-right corner. */
  headerAction?: { label: string; onPress: () => void; icon?: 'settings' };
  /** Chips under the header showing what has been picked so far. */
  context?: ReactNode;
  children: ReactNode;
  /** Buttons pinned under the scrolling body. */
  footer?: ReactNode;
};

/** The shell every screen shares: header row, optional context chips, headline, body, footer. */
export function Screen({
  title,
  eyebrow,
  eyebrowDot,
  dark,
  onBack,
  headerAction,
  context,
  children,
  footer,
}: Props) {
  return (
    <View style={[styles.root, dark && styles.rootDark]}>
      <ScrollView
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          {onBack ? (
            <View style={styles.backSlot}>
              <IconButton name="chevron-left" label="Назад" onPress={onBack} dark={dark} />
            </View>
          ) : eyebrow ? (
            <View style={styles.eyebrowRow}>
              {eyebrowDot && <View style={[styles.eyebrowDot, { backgroundColor: eyebrowDot }]} />}
              <Text style={[styles.eyebrow, { color: dark ? colors.inkAccent : colors.accent }]}>{eyebrow}</Text>
            </View>
          ) : (
            <View />
          )}
          {headerAction &&
            (headerAction.icon ? (
              <View style={styles.actionSlot}>
                <IconButton
                  name={headerAction.icon}
                  label={headerAction.label}
                  onPress={headerAction.onPress}
                  dark={dark}
                />
              </View>
            ) : (
              <TextButton label={headerAction.label} onPress={headerAction.onPress} dark={dark} tone="accent" />
            ))}
        </View>
        {context && <View style={styles.context}>{context}</View>}
        {title && (
          <Text style={[type.heading, styles.title, { color: dark ? colors.textOnDark : colors.text }]}>{title}</Text>
        )}
        {children}
      </ScrollView>
      {footer && <View style={styles.footer}>{footer}</View>}
    </View>
  );
}

/** Pushes what follows it to the bottom of the scrolling body. */
export function Spacer() {
  return <View style={styles.spacer} />;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  rootDark: { backgroundColor: colors.ink },
  body: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
  },
  header: {
    height: 44,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backSlot: { marginLeft: -12 },
  actionSlot: { marginRight: -10 },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  eyebrowDot: { width: 8, height: 8, borderRadius: 4 },
  eyebrow: { fontFamily: font.bold, fontSize: 13, letterSpacing: 1.8, textTransform: 'uppercase' },
  context: { marginTop: spacing.sm, flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  title: { marginTop: 20, marginBottom: spacing.lg },
  spacer: { flex: 1, minHeight: spacing.lg },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    gap: 10,
  },
});
