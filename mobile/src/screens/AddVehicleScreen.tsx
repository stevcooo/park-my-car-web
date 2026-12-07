import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { Screen, Spacer } from '../components/Screen';
import { Help, Label, PrimaryButton, TextButton } from '../components/ui';
import { addVehicle, normalizePlate } from '../storage/vehicles';
import { colors, font, radius, spacing } from '../theme';

type Props = {
  onAdded: () => void;
  onCancel: () => void;
};

export function AddVehicleScreen({ onAdded, onCancel }: Props) {
  const [name, setName] = useState('');
  const [plate, setPlate] = useState('');
  const canSave = name.trim().length > 0 && normalizePlate(plate).length > 0;

  const save = async () => {
    if (!canSave) return;
    await addVehicle({ name, plate });
    onAdded();
  };

  return (
    <Screen
      title="Додади возило"
      onBack={onCancel}
      footer={
        <>
          <PrimaryButton label="Додади" onPress={save} disabled={!canSave} />
          <TextButton label="Откажи" onPress={onCancel} />
        </>
      }>
      <View style={styles.field}>
        <Label>Име</Label>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="На пр. Голф"
          placeholderTextColor={colors.faint}
          style={styles.input}
          autoFocus
        />
      </View>
      <View style={styles.field}>
        <Label>Регистрација</Label>
        <TextInput
          value={plate}
          onChangeText={setPlate}
          placeholder="SK1234AB"
          placeholderTextColor={colors.faint}
          style={[styles.input, styles.plateInput]}
          autoCapitalize="characters"
          autoCorrect={false}
          onSubmitEditing={save}
          returnKeyType="done"
        />
        <Help>Без цртички и празни места, исто како што се праќа во пораката.</Help>
      </View>
      <Spacer />
    </Screen>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.sm, marginBottom: spacing.lg },
  input: {
    height: 56,
    borderRadius: radius.field,
    backgroundColor: colors.paper,
    paddingHorizontal: spacing.md,
    fontFamily: font.medium,
    fontSize: 16,
    color: colors.text,
  },
  plateInput: { fontFamily: font.bold, letterSpacing: 1.4 },
});
