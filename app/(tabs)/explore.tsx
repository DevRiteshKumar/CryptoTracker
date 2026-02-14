import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useWatchlist } from '@/hooks/useWatchlist';
import { fetchTopMarketCoins, type MarketCoin } from '@/services/coingecko';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function ExploreScreen() {
  const insets = useSafeAreaInsets();
  const [allCoins, setAllCoins] = useState<MarketCoin[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toggle, isInWatchlist } = useWatchlist();
  const colorScheme = useColorScheme() ?? 'light';

  useEffect(() => {
    async function load() {
      try {
        setError(null);
        setLoading(true);
        const data = await fetchTopMarketCoins();
        setAllCoins(data);
      } catch (e: any) {
        setError(e?.message ?? 'Failed to load markets');
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allCoins;
    return allCoins.filter(
      (c) => c.name.toLowerCase().includes(q) || c.symbol.toLowerCase().includes(q)
    );
  }, [allCoins, query]);

  const renderItem = ({ item }: { item: MarketCoin }) => {
    const inWatchlist = isInWatchlist(item.id);
    const change = item.price_change_percentage_24h ?? 0;
    const isUp = change >= 0;
    const changeColor = isUp ? '#16a34a' : '#dc2626';

    return (
      <View
        style={[
          styles.card,
          {
            borderColor: inWatchlist ? Colors[colorScheme].tint : 'rgba(148,163,184,0.4)',
          },
        ]}>
        <View style={styles.row}>
          <View style={styles.rowLeft}>
            <ThemedText type="defaultSemiBold">
              {item.name} ({item.symbol.toUpperCase()})
            </ThemedText>
            <ThemedText style={styles.sub}>
              Price: ${item.current_price.toFixed(2)} • Rank #{item.market_cap_rank ?? '-'}
            </ThemedText>
            <ThemedText style={[styles.sub, { color: changeColor }]}>
              {isUp ? '↑' : '↓'} {change.toFixed(2)}% (24h)
            </ThemedText>
          </View>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => {
              void toggle(item.id);
            }}
            style={[
              styles.watchButton,
              {
                borderColor: inWatchlist ? Colors[colorScheme].tint : Colors[colorScheme].icon,
                backgroundColor: inWatchlist ? Colors[colorScheme].tint : 'transparent',
              },
            ]}>
            <ThemedText
              style={{
                color: inWatchlist ? Colors[colorScheme].background : Colors[colorScheme].text,
                fontSize: 12,
              }}>
              {inWatchlist ? 'Remove' : 'Watch'}
            </ThemedText>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <ThemedView style={[styles.container, { paddingTop: insets.top + 16 }]}>
      <ThemedText type="title" style={styles.title}>
        Explore assets
      </ThemedText>
      <ThemedText style={styles.subtitle}>Search the top market cap coins</ThemedText>
      <View style={styles.searchWrapper}>
        <TextInput
          placeholder="Search by name or symbol (e.g. bitcoin, btc)"
          value={query}
          onChangeText={setQuery}
          autoCapitalize="none"
          style={[
            styles.input,
            {
              color: Colors[colorScheme].text,
            },
          ]}
          placeholderTextColor={Colors[colorScheme].icon}
        />
      </View>

      {!!error && (
        <View style={styles.errorBox}>
          <ThemedText style={{ color: '#b91c1c' }}>{error}</ThemedText>
        </View>
      )}

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator />
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.listContent}
        />
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  title: {
    marginBottom: 2,
  },
  subtitle: {
    marginBottom: 10,
    opacity: 0.75,
  },
  searchWrapper: {
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 4,
    backgroundColor: 'rgba(148, 163, 184,0.18)',
    marginBottom: 10,
  },
  input: {
    paddingVertical: 6,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    paddingVertical: 4,
  },
  card: {
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 10,
    backgroundColor: 'rgba(15,23,42,0.75)',
    borderWidth: 1,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowLeft: {
    flexShrink: 1,
    paddingRight: 8,
  },
  watchButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  sub: {
    fontSize: 12,
    opacity: 0.8,
  },
  errorBox: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#fee2e2',
    marginBottom: 8,
  },
});
