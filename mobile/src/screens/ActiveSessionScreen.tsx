import { useEffect, useState } from 'react';
import { Platform, StyleSheet, Switch, Text, View } from 'react-native';
import { Screen, Spacer } from '../components/Screen';
import { Card, Dot, Label, ListRow, PrimaryButton, TextButton } from '../components/ui';
import { isPrepaid, providerById, zoneGroupOf } from '../data/providers';
import { GEOFENCE_RADIUS_METERS } from '../services/geofence';
import type { LeaveTriggerStatus } from '../services/leaveTriggers';
import type { ParkingSession } from '../storage/session';
import { colors, font, spacing, type, zoneColor } from '../theme';

type Props = {
  session: ParkingSession;
  /** Which leaving triggers are armed; null while loading. */
  triggers: LeaveTriggerStatus | null;
  /** Opens the SMS compose sheet with the provider's stop command. */
  onStop: () => void;
  /** Ends the session locally without sending anything. */
  onDismiss: () => void;
  onToggleGeofence: (enabled: boolean) => Promise<void>;
  onSettings: () => void;
};

function formatTime(epochMs: number): string {
  return new Date(epochMs).toLocaleTimeString('mk-MK', { hour: '2-digit', minute: '2-digit' });
}

/** h:mm, never negative. */
function formatSpan(ms: number): string {
  const totalMinutes = Math.max(0, Math.floor(ms / 60000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}:${String(minutes).padStart(2, '0')}`;
}

export function ActiveSessionScreen({ session, triggers, onStop, onDismiss, onToggleGeofence, onSettings }: Props) {
  const provider = providerById(session.providerId);
  const prepaid = isPrepaid(provider);
  const [now, setNow] = useState(() => Date.now());
  const [toggling, setToggling] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(timer);
  }, []);

  const expired = session.endsAt !== undefined && now >= session.endsAt;
  const stop = provider.stopCommand ?? 's';

  const toggleGeofence = async (enabled: boolean) => {
    setToggling(true);
    try {
      await onToggleGeofence(enabled);
    } finally {
      setToggling(false);
    }
  };

  let caption: string;
  let span: string;
  let detail: string;
  if (session.endsAt !== undefined) {
    caption = expired ? 'Истече' : 'Преостанува';
    span = formatSpan(session.endsAt - now);
    detail = expired
      ? `истече во ${formatTime(session.endsAt)} · премести го возилото`
      : `до ${formatTime(session.endsAt)} · потсетник 10 мин порано`;
  } else {
    caption = 'Трае веќе';
    span = formatSpan(now - session.startedAt);
    detail = `почнато во ${formatTime(session.startedAt)} · потсетник на секој час`;
  }

  const group = zoneGroupOf(provider, session.zoneCode);

  return (
    <Screen
      dark
      eyebrow="Активен паркинг"
      eyebrowDot={expired ? colors.danger : colors.success}
      headerAction={prepaid ? undefined : { label: 'Поставки', onPress: onSettings }}
      footer={
        prepaid ? (
          <PrimaryButton tone="white" label="Заврши" onPress={onDismiss} />
        ) : (
          <>
            <PrimaryButton tone="white" icon="square" label={`Стоп · испрати „${stop}“`} onPress={onStop} />
            <TextButton dark label="Заврши без SMS" onPress={onDismiss} />
          </>
        )
      }>
      <View style={styles.timerBlock}>
        <Text style={styles.caption}>{caption}</Text>
        <Text style={[type.timer, styles.timer, expired && { color: colors.inkAccent }]}>{span}</Text>
        <Text style={styles.caption}>{detail}</Text>
      </View>

      <View style={styles.facts}>
        <Card dark style={styles.fact}>
          <Label dark>Зона</Label>
          <View style={styles.zoneRow}>
            <Dot color={zoneColor(group?.name)} outlined={group?.name === 'D'} />
            <Text style={styles.zone}>{session.zoneCode}</Text>
          </View>
        </Card>
        <Card dark style={styles.fact}>
          <Label dark>Возило</Label>
          <Text style={styles.plate}>{session.vehicle.plate}</Text>
          <Text style={styles.factSub}>{session.vehicle.name}</Text>
        </Card>
        <Card dark style={styles.fact}>
          <Label dark>Оператор</Label>
          <Text style={styles.factValue}>{provider.shortName}</Text>
          <Text style={styles.factSub}>{provider.number}</Text>
        </Card>
      </View>

      {!prepaid && (
        <View style={styles.triggers}>
          <Label dark>Потсетник кога заминуваш</Label>
          <View style={styles.triggerList}>
            <ListRow
              dark
              icon="map-pin"
              title="Локација"
              subtitle={geofenceSubtitle(triggers, session)}
              right={
                <Switch
                  value={triggers?.geofence.enabled ?? false}
                  onValueChange={toggleGeofence}
                  disabled={triggers === null || toggling}
                  trackColor={{ true: colors.success, false: colors.inkTrack }}
                  ios_backgroundColor={colors.inkTrack}
                />
              }
            />
            <ListRow
              dark
              icon="bluetooth"
              title="Bluetooth на колата"
              subtitle={bluetoothSubtitle(triggers)}
              right={<Text style={styles.status}>{bluetoothStatus(triggers)}</Text>}
            />
          </View>
        </View>
      )}
      <Spacer />
    </Screen>
  );
}

function geofenceSubtitle(triggers: LeaveTriggerStatus | null, session: ParkingSession): string {
  if (!triggers) return '…';
  if (!triggers.geofence.enabled) return 'Вклучи за потсетник кога ќе се оддалечиш';
  if (triggers.geofence.armed && session.location) {
    return `Јавува кога ќе излезеш од ${GEOFENCE_RADIUS_METERS} m околу колата`;
  }
  return 'Вклучено, но нема позиција за овој паркинг';
}

function bluetoothSubtitle(triggers: LeaveTriggerStatus | null): string {
  if (Platform.OS === 'ios') return 'Само на Android · на iOS преку Shortcuts';
  if (!triggers) return '…';
  switch (triggers.bluetooth.kind) {
    case 'armed':
      return `Јавува кога ќе се поврзе ${triggers.bluetooth.device}`;
    case 'no-device':
      return 'Избери го автомобилот во Поставки';
    case 'unsupported':
      return 'Не е достапно на овој уред';
  }
}

function bluetoothStatus(triggers: LeaveTriggerStatus | null): string {
  if (!triggers) return '';
  switch (triggers.bluetooth.kind) {
    case 'armed':
      return 'чека';
    case 'no-device':
      return 'исклучено';
    case 'unsupported':
      return 'недостапно';
  }
}

const styles = StyleSheet.create({
  timerBlock: { marginTop: spacing.lg, gap: 6 },
  caption: { fontFamily: font.regular, fontSize: 15, color: colors.inkMuted },
  timer: { color: colors.textOnDark, fontVariant: ['tabular-nums'] },
  facts: { flexDirection: 'row', gap: 10, marginTop: spacing.xl },
  fact: { flex: 1, paddingHorizontal: 14, paddingBottom: 12, gap: 6 },
  zoneRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  zone: { fontFamily: font.semibold, fontSize: 22, color: colors.textOnDark },
  plate: { fontFamily: font.semibold, fontSize: 15, letterSpacing: 0.6, color: colors.textOnDark },
  factValue: { fontFamily: font.semibold, fontSize: 15, color: colors.textOnDark },
  factSub: { fontFamily: font.regular, fontSize: 12, color: colors.inkMuted, marginTop: -4 },
  triggers: { marginTop: spacing.xl, gap: 10 },
  triggerList: { gap: 8 },
  status: { fontFamily: font.semibold, fontSize: 12, color: colors.inkMuted },
});
