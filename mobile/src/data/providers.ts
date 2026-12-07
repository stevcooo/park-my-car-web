import type { ImageSourcePropType } from 'react-native';

export type Zone = { code: string; name?: string };
export type ZoneGroup = {
  name: string;
  children: Zone[];
  /** Short caption under the group name, e.g. the colour and time limit on the street signs. */
  note?: string;
};
export type ZoneItem = Zone | ZoneGroup;

export type Duration = { code: string; name: string; hours: number };

export type ProviderId = 'poc' | 'gradski';

export type Provider = {
  id: ProviderId;
  name: string;
  /** Fits in a chip: 'ПОЦ', 'Градски паркинг'. */
  shortName: string;
  /** One line of how billing works, shown when picking the provider. */
  tagline: string;
  /** Short number the SMS goes to. */
  number: string;
  logo: ImageSourcePropType;
  zones: ZoneItem[];
  /** Empty means the provider bills start/stop instead of prepaid hours. */
  durations: Duration[];
  /** SMS text that ends an active session, for start/stop providers. */
  stopCommand?: string;
};

export function isZoneGroup(item: ZoneItem): item is ZoneGroup {
  return 'children' in item;
}

export function zoneLabel(zone: Zone): string {
  return zone.name ?? zone.code;
}

export const providers: Provider[] = [
  {
    id: 'poc',
    name: 'Паркинзи на општина Центар',
    shortName: 'ПОЦ',
    tagline: 'Претплата од 1 до 4 часа',
    number: '141414',
    logo: require('../../assets/providers/poc.png'),
    zones: [
      { name: 'Зона 01', code: '01' },
      { name: 'Зона 0', code: '0' },
      { name: 'Зона 1', code: '1' },
      { name: 'Зона 2', code: '2' },
    ],
    durations: [
      { name: '1 час', code: '1', hours: 1 },
      { name: '2 часа', code: '2', hours: 2 },
      { name: '3 часа', code: '3', hours: 3 },
      { name: '4 часа', code: '4', hours: 4 },
    ],
  },
  {
    id: 'gradski',
    name: 'Паркинзи на Град Скопје',
    shortName: 'Градски паркинг',
    tagline: 'Старт и стоп, плаќаш колку стоиш',
    number: '144144',
    logo: require('../../assets/providers/gradski.jpeg'),
    // Groups and captions follow the operator's zone list and the street signs.
    zones: [
      {
        name: 'A0',
        note: 'Портокалова · центар и Водно',
        children: ['A0', 'A01', 'A05', 'A06'].map((code) => ({ code })),
      },
      {
        name: 'A',
        note: 'Црвена · најмногу 2 часа',
        children: ['A3', 'A4', 'A8'].map((code) => ({ code })),
      },
      {
        name: 'B',
        note: 'Жолта · најмногу 4 часа',
        children: ['B2', 'B3', 'B6', 'B7', 'B10'].map((code) => ({ code })),
      },
      {
        name: 'C',
        note: 'Зелена · без ограничување',
        children: ['C8', 'C9', 'C15', 'C17', 'C19', 'C33', 'C35', 'C45', 'C46', 'C80', 'C81'].map(
          (code) => ({ code }),
        ),
      },
      {
        name: 'D',
        note: 'Бела · Аеродром',
        children: ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D40', 'D42', 'D62'].map(
          (code) => ({ code }),
        ),
      },
    ],
    durations: [],
    // TODO: confirm the exact stop text the provider expects.
    stopCommand: 's',
  },
];

export function providerById(id: ProviderId): Provider {
  const found = providers.find((p) => p.id === id);
  if (!found) throw new Error(`Unknown provider ${id}`);
  return found;
}

export function isPrepaid(provider: Provider): boolean {
  return provider.durations.length > 0;
}

/** Text of the SMS that starts parking, identical to what the web app sent. */
export function startSmsText(zoneCode: string, plate: string, duration?: Duration): string {
  return [zoneCode, plate, duration?.code].filter(Boolean).join(' ');
}

/** The group a zone code belongs to, for its colour; undefined for flat zone lists. */
export function zoneGroupOf(provider: Provider, code: string): ZoneGroup | undefined {
  for (const item of provider.zones) {
    if (isZoneGroup(item) && item.children.some((z) => z.code === code)) return item;
  }
  return undefined;
}

export function zoneByCode(provider: Provider, code: string): Zone | undefined {
  for (const item of provider.zones) {
    if (isZoneGroup(item)) {
      const hit = item.children.find((z) => z.code === code);
      if (hit) return hit;
    } else if (item.code === code) {
      return item;
    }
  }
  return undefined;
}
