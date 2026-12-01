import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { tournamentService } from '../../services/tournament.service';

const STATUS_COLORS = {
  active: '#3fb950',
  open: '#58a6ff',
  registration: '#d29922',
  completed: '#8b949e',
  upcoming: '#bc8cff',
};

const SPORT_ICONS = {
  football: 'american-football',
  soccer: 'football',
  basketball: 'basketball',
  tennis: 'tennisball',
  volleyball: 'baseball',
  default: 'trophy',
};

function TournamentCard({ tournament, onPress }) {
  const status = tournament.status?.toLowerCase() || 'upcoming';
  const statusColor = STATUS_COLORS[status] || '#8b949e';
  const sport = tournament.sport?.toLowerCase() || 'default';
  const iconName = SPORT_ICONS[sport] || SPORT_ICONS.default;

  const startDate = tournament.startDate
    ? new Date(tournament.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    : 'TBD';

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.75}>
      <View style={styles.cardHeader}>
        <View style={styles.sportIcon}>
          <Ionicons name={iconName} size={22} color="#58a6ff" />
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.cardTitle} numberOfLines={2}>{tournament.name}</Text>
          <View style={styles.cardMeta}>
            <Ionicons name="calendar-outline" size={12} color="#8b949e" />
            <Text style={styles.cardDate}>{startDate}</Text>
          </View>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: statusColor + '22', borderColor: statusColor + '44' }]}>
          <Text style={[styles.statusText, { color: statusColor }]}>{status}</Text>
        </View>
      </View>

      {(tournament.maxTeams || tournament.registeredTeams) && (
        <View style={styles.cardFooter}>
          <View style={styles.teamCount}>
            <Ionicons name="people-outline" size={13} color="#8b949e" />
            <Text style={styles.teamCountText}>
              {tournament.registeredTeams?.length || tournament.registeredCount || 0}
              {tournament.maxTeams ? `/${tournament.maxTeams}` : ''} teams
            </Text>
          </View>
          {tournament.sport && (
            <View style={styles.sportTag}>
              <Text style={styles.sportTagText}>{tournament.sport}</Text>
            </View>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
}

export default function TournamentsScreen({ navigation }) {
  const [tournaments, setTournaments] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchTournaments = useCallback(async () => {
    try {
      setError(null);
      const data = await tournamentService.getAll();

      const list = Array.isArray(data)
        ? data
        : data.data || data.tournaments || [];

      setTournaments(list);
      setFiltered(list);
    } catch (err) {
      setError('Failed to load tournaments.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchTournaments();
  }, [fetchTournaments]);

  useEffect(() => {
    if (!search.trim()) {
      setFiltered(tournaments);
    } else {
      const q = search.toLowerCase();
      setFiltered(tournaments.filter(t =>
        t.name?.toLowerCase().includes(q) ||
        t.sport?.toLowerCase().includes(q) ||
        t.status?.toLowerCase().includes(q)
      ));
    }
  }, [search, tournaments]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchTournaments();
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#58a6ff" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <Ionicons name="search" size={18} color="#8b949e" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search tournaments..."
          placeholderTextColor="#484f58"
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color="#8b949e" />
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item, index) => item._id || item.id || String(index)}
        renderItem={({ item }) => (
          <TournamentCard
            tournament={item}
            onPress={() => navigation.navigate('TournamentDetail', { tournamentId: item._id || item.id, name: item.name })}
          />
        )}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#58a6ff" />}
        ListEmptyComponent={
          error ? (
            <View style={styles.emptyState}>
              <Ionicons name="warning-outline" size={40} color="#f85149" />
              <Text style={styles.errorText}>{error}</Text>
              <TouchableOpacity style={styles.retryBtn} onPress={fetchTournaments}>
                <Text style={styles.retryText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="trophy-outline" size={48} color="#30363d" />
              <Text style={styles.emptyText}>No tournaments found</Text>
              <Text style={styles.emptySubtext}>
                {search ? 'Try a different search term' : 'Check back later for upcoming tournaments'}
              </Text>
            </View>
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0d1117' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0d1117' },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#161b22',
    borderRadius: 10,
    margin: 14,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#30363d',
    gap: 8,
  },
  searchInput: { flex: 1, color: '#e6edf3', fontSize: 15, paddingVertical: 11 },
  list: { paddingHorizontal: 14, paddingBottom: 30 },
  card: {
    backgroundColor: '#161b22',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#30363d',
  },
  cardHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  sportIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#1f6feb22',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardInfo: { flex: 1 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#e6edf3', marginBottom: 4 },
  cardMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  cardDate: { fontSize: 12, color: '#8b949e' },
  statusBadge: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
  },
  statusText: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#21262d',
  },
  teamCount: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  teamCountText: { fontSize: 12, color: '#8b949e' },
  sportTag: {
    backgroundColor: '#30363d',
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  sportTagText: { fontSize: 11, color: '#8b949e', textTransform: 'capitalize' },
  emptyState: { alignItems: 'center', padding: 40, marginTop: 40 },
  emptyText: { fontSize: 16, fontWeight: '600', color: '#8b949e', marginTop: 14, marginBottom: 4 },
  emptySubtext: { fontSize: 13, color: '#484f58', textAlign: 'center' },
  errorText: { fontSize: 14, color: '#f85149', marginTop: 12, textAlign: 'center' },
  retryBtn: {
    marginTop: 16,
    backgroundColor: '#21262d',
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  retryText: { color: '#58a6ff', fontSize: 14, fontWeight: '600' },
});
