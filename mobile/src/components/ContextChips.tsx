import { StyleSheet, Text, View } from 'react-native';
import { type Duration, type Provider, type Zone } from '../data/providers';
import type { Vehicle } from '../storage/vehicles';
import { colors, font, radius } from '../theme';
import { PlateChip } from './ui';

type Props = {
  vehicle: Vehicle | null;
  provider: Provider | null;
  zone: Zone | null;
  duration: Duration | null;
};

/** The small chips under the header: what has been picked on the earlier steps. */
export function ContextChips({ vehicle, provider, zone, duration }: Props) {
  return (
    <>
      {vehicle && <PlateChip plate={vehicle.plate} small />}
      {provider && <TextChip>{provider.shortName}</TextChip>}
      {zone && <TextChip>{`Зона ${zone.code}`}</TextChip>}
      {duration && <TextChip>{duration.name}</TextChip>}
    </>
  );
}

function TextChip({ children }: { children: string }) {
  return (
    <View style={styles.chip}>
      <Text style={styles.text}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    backgroundColor: colors.paper,
    borderRadius: radius.plate,
    paddingHorizontal: 10,
    paddingVertical: 6.5,
    justifyContent: 'center',
  },
  text: { fontFamily: font.semibold, fontSize: 13, color: colors.text },
});
