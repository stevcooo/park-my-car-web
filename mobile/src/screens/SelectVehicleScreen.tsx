import { Feather } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen, Spacer } from '../components/Screen';
import { Dot, Help, Label, ListRow, PlateChip, TextButton } from '../components/ui';
import { providerById } from '../data/providers';
import { type LastSession, latestOf, loadLastSessions } from '../storage/lastSessions';
import { getVehicles, type Vehicle } from '../storage/vehicles';
import { colors, font, spacing } from '../theme';

type Props = {
  onSelect: (vehicle: Vehicle) => void;
  /** Start the same provider, zone and duration as last time, for this vehicle. */
  onRepeat: (vehicle: Vehicle, last: LastSession) => void;
  onAdd: () => void;
  onSettings: () => void;
};

function whenLabel(at: number): string {
  const d = new Date(at);
  const time = d.toLocaleTimeString('mk-MK', { hour: '2-digit', minute: '2-digit' });
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return `денес, ${time}`;
  if (d.toDateString() === yesterday.toDateString()) return `вчера, ${time}`;
  return `${d.toLocaleDateString('mk-MK', { day: 'numeric', month: 'short' })}, ${time}`;
}

/** The first screen: repeat the last parking in one tap, or pick a vehicle. */
export function SelectVehicleScreen({ onSelect, onRepeat, onAdd, onSettings }: Props) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [last, setLast] = useState<Record<string, LastSession>>({});

  useEffect(() => {
    Promise.all([getVehicles(), loadLastSessions()]).then(([v, l]) => {
      setVehicles(v);
      setLast(l);
    });
  }, []);

  const latest = latestOf(last);
  const latestVehicle = latest && vehicles.find((v) => v.id === latest.vehicleId);

  return (
    <Screen
      eyebrow="Park my car"
      headerAction={{ label: 'Поставки', onPress: onSettings, icon: 'settings' }}
      title={'Каде паркираш\nденес?'}>
      {latest && latestVehicle && (
        <Pressable
          onPress={() => onRepeat(latestVehicle, latest)}
          accessibilityRole="button"
          style={({ pressed }) => [styles.hero, pressed && styles.pressed]}>
          <View style={styles.heroTop}>
            <Text style={styles.heroLabel}>Последен пат</Text>
            <Text style={styles.heroWhen}>{whenLabel(latest.at)}</Text>
          </View>
          <Text style={styles.heroTitle}>
            Зона {latest.zoneCode} · {latestVehicle.name}
          </Text>
          <Text style={styles.heroSub}>
            {providerById(latest.providerId).shortName}
            {latest.durationCode ? ` · ${latest.durationCode} ч` : ''} · {latestVehicle.plate}
          </Text>
          <View style={styles.heroButton}>
            <Text style={styles.heroButtonText}>Паркирај исто</Text>
            <Feather name="arrow-right" size={16} color={colors.text} />
          </View>
        </Pressable>
      )}

      <View style={styles.sectionRow}>
        <Label>Возила</Label>
        <TextButton label="+ Додади" onPress={onAdd} tone="accent" />
      </View>
      <View style={styles.list}>
        {vehicles.map((v) => {
          const l = last[v.id];
          return (
            <ListRow
              key={v.id}
              left={<PlateChip plate={v.plate} />}
              title={v.name}
              subtitle={
                l ? `Последно зона ${l.zoneCode} · ${providerById(l.providerId).shortName}` : 'Уште не е паркирано'
              }
              onPress={() => onSelect(v)}
            />
          );
        })}
        {vehicles.length === 0 && <Help>Нема возила. Додади едно за да почнеш.</Help>}
      </View>

      <Spacer />
      <View style={styles.note}>
        <Dot color={colors.faint} />
        <Help style={styles.noteText}>
          Нема активен паркинг. Избери возило за да почнеш; SMS-от се пишува сам, ти само го праќаш.
        </Help>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.accent,
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 18,
    marginBottom: spacing.xl,
  },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heroLabel: {
    fontFamily: font.semibold,
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.85)',
  },
  heroWhen: { fontFamily: font.medium, fontSize: 12, color: 'rgba(255,255,255,0.85)' },
  heroTitle: { marginTop: 14, fontFamily: font.semibold, fontSize: 26, color: colors.textOnDark },
  heroSub: { marginTop: 4, fontFamily: font.regular, fontSize: 15, color: 'rgba(255,255,255,0.9)' },
  heroButton: {
    marginTop: 18,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.background,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  heroButtonText: { fontFamily: font.semibold, fontSize: 14, color: colors.text },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  list: { gap: 10 },
  note: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingTop: spacing.lg },
  noteText: { flex: 1, fontSize: 13, lineHeight: 19 },
  pressed: { opacity: 0.85 },
});
