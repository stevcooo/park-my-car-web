import type { ReactNode } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { Screen } from '../components/Screen';
import { ListRow } from '../components/ui';
import { providers, type Provider } from '../data/providers';
import { colors, radius } from '../theme';

type Props = {
  context: ReactNode;
  onSelect: (provider: Provider) => void;
  onBack: () => void;
};

export function SelectProviderScreen({ context, onSelect, onBack }: Props) {
  return (
    <Screen title="Паркинг" onBack={onBack} context={context}>
      <View style={styles.list}>
        {providers.map((p) => (
          <ListRow
            key={p.id}
            left={
              <View style={styles.logoBox}>
                <Image source={p.logo} style={styles.logo} resizeMode="contain" accessibilityLabel={p.name} />
              </View>
            }
            title={p.name}
            subtitle={`${p.tagline} · SMS на ${p.number}`}
            onPress={() => onSelect(p)}
          />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: 10 },
  logoBox: {
    width: 64,
    height: 44,
    borderRadius: radius.plate,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: { width: 56, height: 36 },
});
