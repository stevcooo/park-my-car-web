import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Screen, Spacer } from '../components/Screen';
import { Chip, Dot, Label, PrimaryButton, SmsPreview } from '../components/ui';
import {
  isZoneGroup,
  startSmsText,
  zoneLabel,
  type Provider,
  type Zone,
  type ZoneGroup,
} from '../data/providers';
import { colors, spacing, zoneColor } from '../theme';

type Props = {
  provider: Provider;
  plate: string;
  context: ReactNode;
  selected: Zone | null;
  onSelect: (zone: Zone) => void;
  onBack: () => void;
  /** Start/stop providers: the zone is the last choice, so this opens the SMS. */
  onSend?: () => void;
  /** Prepaid providers: go on to pick the duration. */
  onNext?: () => void;
};

/** All zones at once, grouped and coloured like the street signs where the provider groups them. */
export function SelectZoneScreen({ provider, plate, context, selected, onSelect, onBack, onSend, onNext }: Props) {
  const groups = provider.zones.filter(isZoneGroup) as ZoneGroup[];
  const flat = provider.zones.filter((z) => !isZoneGroup(z)) as Zone[];

  return (
    <Screen
      title="Зона"
      onBack={onBack}
      context={context}
      footer={
        onSend ? (
          <>
            {selected && <SmsPreview number={provider.number} text={startSmsText(selected.code, plate)} />}
            <PrimaryButton label="Отвори SMS" icon="arrow-right" onPress={onSend} disabled={!selected} />
          </>
        ) : (
          <PrimaryButton label="Продолжи" icon="arrow-right" onPress={onNext ?? (() => {})} disabled={!selected} />
        )
      }>
      <View style={styles.groups}>
        {flat.length > 0 && (
          <ZoneRow label="Зони" zones={flat} selected={selected} onSelect={onSelect} color={colors.accent} />
        )}
        {groups.map((g) => (
          <ZoneRow
            key={g.name}
            label={g.note ? `${g.name} · ${g.note}` : g.name}
            color={zoneColor(g.name)}
            outlined={g.name === 'D'}
            zones={g.children}
            selected={selected}
            onSelect={onSelect}
          />
        ))}
      </View>
      <Spacer />
    </Screen>
  );
}

function ZoneRow({
  label,
  color,
  outlined,
  zones,
  selected,
  onSelect,
}: {
  label: string;
  color: string;
  outlined?: boolean;
  zones: Zone[];
  selected: Zone | null;
  onSelect: (zone: Zone) => void;
}) {
  return (
    <View>
      <View style={styles.groupLabel}>
        <Dot color={color} outlined={outlined} />
        <Label>{label}</Label>
      </View>
      <View style={styles.chips}>
        {zones.map((z) => (
          <Chip
            key={z.code}
            label={zoneLabel(z)}
            color={color}
            selected={selected?.code === z.code}
            onPress={() => onSelect(z)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  groups: { gap: 12, marginTop: -spacing.sm },
  groupLabel: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
