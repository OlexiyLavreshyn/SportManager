import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { matchService } from '../../services/match.service';

function ResultCard({ match, onPress }) {
  const home = match.homeTeam?.name || match.team1?.name || 'Team 1';
  const away = match.awayTeam?.name || match.team2?.name || 'Team 2';
  const homeScore = match.homeScore ?? match.score1 ?? '—';
  const awayScore = match.awayScore ?? match.score2 ?? '—';
  const date = match.completedAt || match.date;
  const formattedDate = date
    ? new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : 'Unknown date';

  const homeWon = typeof homeScore === 'number' && typeof awayScore === 'number' && homeScore > awayScore;
  const awayWon = typeof homeScore === 'number' && typeof awayScore === 'number' && awayScore > homeScore;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.75}>
      {match.tournament?.name && (
        <View style={styles.tournamentTag}>
          <Ionicons name="trophy-outline" size={12} color="#58a6ff" />
          <Text style={styles.tournamentTagText}>{match.tournament.name}</Text>
        </View>
      )}
      <View style={styles.scoreRow}>
        <View style={styles.teamSide}>
          <Text style={[styles.teamName, homeWon && styles.winner]} numberOfLines={1}>{home}</Text>
          <Text style={[styles.score, homeWon && styles.winnerScore]}>{homeScore}</Text>
        </View>
        <Text style={styles.vs}>VS</Text>
        <View style={[styles.teamSide, styles.teamRight]}>
          <Text style={[styles.teamName, awayWon && styles.winner]} numberOfLines={1}>{away}</Text>
          <Text style={[styles.score, awayWon && styles.winnerScore]}>{awayScore}</Text>
        </View>
      </View>
      <Text style={styles.dateText}>{formattedDate}</Text>
    </TouchableOpacity>
  );
}

export default function ResultsScreen({ navigation }) {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchResults = useCallback(async () => {
    try {
      setError(null);
      const data = await matchService.getRecentResults({ status: 'completed', limit: 50 });
      const list = Array.isArray(data) ? data : data.matches || data.results || [];
      setResults(list);
    } catch (err) {
      setError('Failed to load results. Pull down to retry.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchResults();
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
      <FlatList
        data={results}
        keyExtractor={(item, index) => item._id || item.id || String(index)}
        renderItem={({ item }) => (
          <ResultCard
            match={item}
            onPress={() => navigation.navigate('MatchDetail', { matchId: item._id || item.id })}
          />
        )}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#58a6ff" />}
        ListEmptyComponent={
          error ? (
            <View style={styles.centered}>
              <Ionicons name="warning-outline" size={40} color="#f85149" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : (
            <View style={styles.centered}>
              <Ionicons name="stats-chart-outline" size={48} color="#30363d" />
              <Text style={styles.emptyText}>No results yet</Text>
              <Text style={styles.emptySubtext}>Completed match results will appear here</Text>
            </View>
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0d1117' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, marginTop: 80 },
  list: { padding: 14, paddingBottom: 30 },
  card: {
    backgroundColor: '#161b22',
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#30363d',
  },
  tournamentTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 10,
  },
  tournamentTagText: { fontSize: 12, color: '#58a6ff', fontWeight: '600' },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  teamSide: { flex: 1 },
  teamRight: { alignItems: 'flex-end' },
  teamName: { fontSize: 14, color: '#8b949e', marginBottom: 4 },
  winner: { color: '#e6edf3', fontWeight: '700' },
  score: { fontSize: 28, fontWeight: '700', color: '#484f58' },
  winnerScore: { color: '#58a6ff' },
  vs: { fontSize: 12, fontWeight: '700', color: '#484f58', marginHorizontal: 12 },
  dateText: { fontSize: 12, color: '#484f58' },
  emptyText: { fontSize: 16, fontWeight: '600', color: '#8b949e', marginTop: 14, marginBottom: 4 },
  emptySubtext: { fontSize: 13, color: '#484f58', textAlign: 'center' },
  errorText: { fontSize: 14, color: '#f85149', marginTop: 12, textAlign: 'center' },
});
