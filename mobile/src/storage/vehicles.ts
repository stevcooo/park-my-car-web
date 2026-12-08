import AsyncStorage from '@react-native-async-storage/async-storage';

export type Vehicle = {
  id: string;
  name: string;
  plate: string;
};

const KEY = 'vehicles';

// 1.0.0 seeded two example vehicles on first launch; drop them if still around.
const SEED_IDS = ['seed-1', 'seed-2'];

async function write(vehicles: Vehicle[]): Promise<Vehicle[]> {
  await AsyncStorage.setItem(KEY, JSON.stringify(vehicles));
  return vehicles;
}

/** The list starts empty; the first vehicle is the user's own. */
export async function getVehicles(): Promise<Vehicle[]> {
  const raw = await AsyncStorage.getItem(KEY);
  if (raw === null) return [];
  try {
    const stored = JSON.parse(raw) as Vehicle[];
    const kept = stored.filter((v) => !SEED_IDS.includes(v.id));
    return kept.length === stored.length ? stored : write(kept);
  } catch {
    return write([]);
  }
}

/** Plates are sent inside an SMS, so keep them upper-case with no spaces. */
export function normalizePlate(plate: string): string {
  return plate.replace(/\s+/g, '').toUpperCase();
}

export async function addVehicle(input: { name: string; plate: string }): Promise<Vehicle[]> {
  const vehicles = await getVehicles();
  const vehicle: Vehicle = {
    id: `${Date.now()}`,
    name: input.name.trim(),
    plate: normalizePlate(input.plate),
  };
  return write([...vehicles, vehicle]);
}

export async function removeVehicle(id: string): Promise<Vehicle[]> {
  const vehicles = await getVehicles();
  return write(vehicles.filter((v) => v.id !== id));
}
