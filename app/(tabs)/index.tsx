import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useWatchlist } from '@/hooks/useWatchlist';
import { fetchMarketCoinsByIds, type MarketCoin } from '@/services/coingecko';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function WatchlistScreen() {
  const insets = useSafeAreaInsets();
  const { ids, loading: loadingIds } = useWatchlist();
  const [coins, setCoins] = useState<MarketCoin[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { signOut } = useAuth();
  const colorScheme = useColorScheme() ?? 'light';

  const hasWatchlist = ids.length > 0;

  const load = async () => {
    if (!ids.length) {
      setCoins([]);
      setError(null);
      return;
    }
    try {
      setError(null);
      setLoading(true);
      const data = await fetchMarketCoinsByIds(ids);
      setCoins(data);
    } catch (e: any) {
      setError(e?.message ?? 'Failed to load prices');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids.join(',')]);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await load();
    } finally {
      setRefreshing(false);
    }
  };

  const sortedCoins = useMemo(
    () => [...coins].sort((a, b) => (a.market_cap_rank ?? 9999) - (b.market_cap_rank ?? 9999)),
    [coins]
  );

  const totalValue = useMemo(
    () => sortedCoins.reduce((sum, c) => sum + c.current_price, 0),
    [sortedCoins]
  );

  const renderItem = ({ item }: { item: MarketCoin }) => {
    const change = item.price_change_percentage_24h ?? 0;
    const isUp = change >= 0;
    const color = isUp ? '#16a34a' : '#dc2626';

    return (
      <View
        style={[
          styles.card,
          {
            borderColor: isUp ? 'rgba(34,197,94,0.6)' : 'rgba(248,113,113,0.7)',
          },
        ]}>
        <View style={styles.row}>
          <View style={styles.rowLeft}>
            <ThemedText type="defaultSemiBold">
              {item.name} ({item.symbol.toUpperCase()})
            </ThemedText>
            <View style={styles.badgeRow}>
              <View style={styles.rankPill}>
                <ThemedText style={styles.rankText}>Rank #{item.market_cap_rank ?? '-'}</ThemedText>
              </View>
            </View>
          </View>
          <View style={styles.rowRight}>
            <ThemedText type="defaultSemiBold">${item.current_price.toFixed(2)}</ThemedText>
            <ThemedText style={[styles.changeText, { color }]}>
              {isUp ? '↑' : '↓'} {change.toFixed(2)}%
            </ThemedText>
          </View>
        </View>
      </View>
    );
  };

  return (
    <ThemedView style={[styles.container, { paddingTop: insets.top + 16 }]}>
      <View style={styles.header}>
        <View>
          <ThemedText type="title">Your Watchlist</ThemedText>
          <ThemedText style={styles.headerSubtitle}>Track live prices at a glance</ThemedText>
        </View>
        <TouchableOpacity
          onPress={() => {
            void signOut();
          }}
          style={[styles.logoutButton, { borderColor: Colors[colorScheme].icon }]}>
          <ThemedText style={styles.logoutLabel}>Logout</ThemedText>
        </TouchableOpacity>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <ThemedText style={styles.statLabel}>Assets</ThemedText>
          <ThemedText type="defaultSemiBold" style={styles.statValue}>
            {ids.length}
          </ThemedText>
        </View>
        <View style={styles.statCard}>
          <ThemedText style={styles.statLabel}>Total value*</ThemedText>
          <ThemedText type="defaultSemiBold" style={styles.statValue}>
            ${totalValue.toFixed(0)}
          </ThemedText>
        </View>
      </View>

      {loadingIds && (
        <View style={styles.center}>
          <ActivityIndicator />
        </View>
      )}

      {!loadingIds && !hasWatchlist && (
        <View style={styles.center}>
          <ThemedText style={{ textAlign: 'center' }}>
            Your watchlist is empty.{'\n'}Go to the Explore tab and add some assets.
          </ThemedText>
        </View>
      )}

      {!!error && (
        <View style={styles.errorBox}>
          <ThemedText style={{ color: '#b91c1c' }}>{error}</ThemedText>
        </View>
      )}

      {hasWatchlist && (
        <FlatList
          data={sortedCoins}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={
            loading ? (
              <View style={styles.center}>
                <ActivityIndicator />
              </View>
            ) : null
          }
        />
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerSubtitle: {
    marginTop: 4,
    opacity: 0.7,
  },
  logoutButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  logoutLabel: {
    fontSize: 14,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  statCard: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: 'rgba(148, 163, 184,0.15)',
  },
  statLabel: {
    fontSize: 12,
    opacity: 0.8,
  },
  statValue: {
    marginTop: 4,
    fontSize: 18,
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
  rowRight: {
    alignItems: 'flex-end',
  },
  badgeRow: {
    flexDirection: 'row',
    marginTop: 4,
  },
  rankPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: 'rgba(148, 163, 184,0.35)',
  },
  rankText: {
    fontSize: 11,
  },
  changeText: {
    marginTop: 4,
  },
  errorBox: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#fee2e2',
    marginBottom: 8,
  },
});
