import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Screen, Spacer } from '../components/Screen';
import { Chip, Help, Label, PrimaryButton, SmsPreview } from '../components/ui';
import { startSmsText, type Duration, type Provider } from '../data/providers';
import { spacing } from '../theme';

type Props = {
  provider: Provider;
  plate: string;
  zoneCode: string;
  context: ReactNode;
  selected: Duration | null;
  onSelect: (duration: Duration) => void;
  onBack: () => void;
  onSend: () => void;
};

export function SelectDurationScreen({ provider, plate, zoneCode, context, selected, onSelect, onBack, onSend }: Props) {
  return (
    <Screen
      title="Колку време?"
      onBack={onBack}
      context={context}
      footer={
        <>
          {selected && (
            <SmsPreview number={provider.number} text={startSmsText(zoneCode, plate, selected)} />
          )}
          <PrimaryButton label="Отвори SMS" icon="arrow-right" onPress={onSend} disabled={!selected} />
        </>
      }>
      <View style={styles.block}>
        <Label>Претплата</Label>
        <View style={styles.chips}>
          {provider.durations.map((d) => (
            <Chip key={d.code} label={d.name} selected={selected?.code === d.code} onPress={() => onSelect(d)} />
          ))}
        </View>
        <Help>Платеното време почнува од моментот кога ќе ја испратиш пораката. Потсетник доаѓа 10 минути пред крајот.</Help>
      </View>
      <Spacer />
    </Screen>
  );
}

const styles = StyleSheet.create({
  block: { gap: spacing.sm, marginTop: -spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: spacing.xs },
});
