import { useCallback, useEffect, useState } from 'react';
import { Alert, Linking, Platform, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { Screen, Spacer } from '../components/Screen';
import { Help, Label, ListRow, PlateChip, PrimaryButton, TextButton } from '../components/ui';
import { providerById } from '../data/providers';
import { type BondedDevice, isCarBluetoothSupported, listPairedDevices } from '../services/carBluetooth';
import { GEOFENCE_RADIUS_METERS } from '../services/geofence';
import { forgetVehicle } from '../storage/lastSessions';
import type { Settings } from '../storage/settings';
import { getVehicles, removeVehicle, type Vehicle } from '../storage/vehicles';
import { colors, font, spacing } from '../theme';

type Props = {
  settings: Settings;
  onPickCar: (device: BondedDevice | null) => void;
  /** Resolves once permission has been handled and the setting saved. */
  onToggleGeofence: (enabled: boolean) => Promise<void>;
  onBack: () => void;
};

const gradski = providerById('gradski');

function explainShortcut(): void {
  Alert.alert(
    'Shortcuts автоматизација',
    `Во Shortcuts: Automation → Bluetooth → избери го автомобилот → Is Connected → Send Message „${gradski.stopCommand}“ до ${gradski.number}. Исклучи „Ask Before Running“.`,
    [
      { text: 'Затвори', style: 'cancel' },
      { text: 'Отвори Shortcuts', onPress: () => Linking.openURL('shortcuts://') },
    ],
  );
}

/** Leaving-detection options and the vehicle list. */
export function SettingsScreen({ settings, onPickCar, onToggleGeofence, onBack }: Props) {
  const [devices, setDevices] = useState<BondedDevice[] | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getVehicles().then(setVehicles);
  }, []);

  const loadDevices = useCallback(async () => {
    setBusy(true);
    try {
      setDevices(await listPairedDevices());
    } finally {
      setBusy(false);
    }
  }, []);

  const toggleGeofence = useCallback(
    async (enabled: boolean) => {
      setBusy(true);
      try {
        await onToggleGeofence(enabled);
      } finally {
        setBusy(false);
      }
    },
    [onToggleGeofence],
  );

  const confirmRemove = (v: Vehicle) => {
    Alert.alert(`Избриши ${v.name}?`, v.plate, [
      { text: 'Откажи', style: 'cancel' },
      {
        text: 'Избриши',
        style: 'destructive',
        onPress: async () => {
          setVehicles(await removeVehicle(v.id));
          await forgetVehicle(v.id);
        },
      },
    ]);
  };

  return (
    <Screen title="Поставки" onBack={onBack}>
      <View style={styles.section}>
        <Label>Потсетник кога заминуваш</Label>
        <Help>
          Важи само за Градски паркинг. Наместо само на секој час, апликацијата јавува во моментот кога
          најверојатно си заминал.
        </Help>
        <ListRow
          icon="map-pin"
          title="Потсети ме кога ќе се оддалечам"
          subtitle={`Локација „Секогаш“ · круг од ${GEOFENCE_RADIUS_METERS} m`}
          right={
            <Switch
              value={settings.geofenceEnabled}
              onValueChange={toggleGeofence}
              disabled={busy}
              trackColor={{ true: colors.accent }}
            />
          }
        />
        <Help style={styles.inset}>
          Може да се активира и ако само се оддалечиш пешки, па провери дали навистина заминуваш.
        </Help>
      </View>

      <View style={styles.section}>
        <Label>Bluetooth на автомобилот</Label>
        {isCarBluetoothSupported() ? (
          <>
            <Help>
              Кога телефонот ќе се поврзе со избраниот уред додека има активен паркинг, веднаш добиваш
              потсетник со копче „Стопирај паркинг“.
            </Help>
            <ListRow
              icon="bluetooth"
              title={settings.carDevice ? settings.carDevice.name : 'Не е избран автомобил'}
              subtitle={settings.carDevice ? settings.carDevice.address : 'Избери од спарените уреди'}
              right={
                settings.carDevice ? (
                  <TextButton label="Отстрани" onPress={() => onPickCar(null)} tone="accent" />
                ) : undefined
              }
            />
            {devices === null ? (
              <PrimaryButton label="Избери од спарените уреди" onPress={loadDevices} disabled={busy} />
            ) : devices.length === 0 ? (
              <Help>Нема спарени уреди или дозволата е одбиена.</Help>
            ) : (
              <View style={styles.list}>
                {devices.map((d) => (
                  <DeviceRow
                    key={d.address}
                    label={d.name}
                    detail={d.address}
                    selected={settings.carDevice?.address === d.address}
                    onPress={() => onPickCar(d)}
                  />
                ))}
              </View>
            )}
          </>
        ) : (
          <>
            <ListRow
              muted
              icon="bluetooth"
              title={Platform.OS === 'ios' ? 'Недостапно на iOS' : 'Недостапно на овој уред'}
              subtitle="Apple не дозволува апликации да го следат Bluetooth на колата"
            />
            {Platform.OS === 'ios' && (
              <ListRow
                outlined
                title="Направи Shortcut автоматизација"
                subtitle={`Кога ќе се поврзе колата, прати „${gradski.stopCommand}“ на ${gradski.number}`}
                onPress={explainShortcut}
              />
            )}
          </>
        )}
      </View>

      <View style={styles.section}>
        <Label>Возила</Label>
        <View style={styles.list}>
          {vehicles.map((v) => (
            <ListRow
              key={v.id}
              left={<PlateChip plate={v.plate} small />}
              title={v.name}
              right={<TextButton label="Избриши" onPress={() => confirmRemove(v)} tone="accent" />}
            />
          ))}
          {vehicles.length === 0 && <Help>Нема возила.</Help>}
        </View>
      </View>

      <Spacer />
      <Text style={styles.footer}>Park My Car 1.0 · ништо не се праќа никаде освен SMS-от што го гледаш</Text>
    </Screen>
  );
}

function DeviceRow({
  label,
  detail,
  selected,
  onPress,
}: {
  label: string;
  detail?: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.device, selected && styles.deviceSelected]}
      accessibilityRole="radio"
      accessibilityState={{ selected }}>
      <View style={styles.deviceText}>
        <Text style={styles.deviceLabel}>{label}</Text>
        {detail && <Text style={styles.deviceDetail}>{detail}</Text>}
      </View>
      <Text style={styles.deviceMark}>{selected ? '●' : '○'}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10, marginBottom: spacing.lg },
  inset: { paddingHorizontal: spacing.xs },
  list: { gap: 8 },
  device: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.paper,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'transparent',
    paddingVertical: 12,
    paddingHorizontal: 16,
    minHeight: 44,
  },
  deviceSelected: { borderColor: colors.accent, backgroundColor: colors.background },
  deviceText: { flex: 1 },
  deviceLabel: { fontFamily: font.medium, fontSize: 15, color: colors.text },
  deviceDetail: { fontFamily: font.regular, fontSize: 12, color: colors.muted },
  deviceMark: { fontSize: 18, color: colors.accent },
  footer: { fontFamily: font.regular, fontSize: 12, color: colors.faint, paddingTop: spacing.md },
});
