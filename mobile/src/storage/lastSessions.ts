import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ProviderId } from '../data/providers';

/** What was picked the last time a vehicle was parked, so it can be repeated in one tap. */
export type LastSession = {
  vehicleId: string;
  providerId: ProviderId;
  zoneCode: string;
  durationCode?: string;
  /** Epoch ms of the start. */
  at: number;
};

const KEY = 'lastSessions';

async function readAll(): Promise<Record<string, LastSession>> {
  const raw = await AsyncStorage.getItem(KEY);
  if (raw === null) return {};
  try {
    return JSON.parse(raw) as Record<string, LastSession>;
  } catch {
    return {};
  }
}

export async function rememberSession(last: LastSession): Promise<void> {
  const all = await readAll();
  all[last.vehicleId] = last;
  await AsyncStorage.setItem(KEY, JSON.stringify(all));
}

/** Keyed by vehicle id. */
export async function loadLastSessions(): Promise<Record<string, LastSession>> {
  return readAll();
}

/** The most recent one across all vehicles, if any. */
export function latestOf(all: Record<string, LastSession>): LastSession | undefined {
  return Object.values(all).sort((a, b) => b.at - a.at)[0];
}

export async function forgetVehicle(vehicleId: string): Promise<void> {
  const all = await readAll();
  delete all[vehicleId];
  await AsyncStorage.setItem(KEY, JSON.stringify(all));
}
