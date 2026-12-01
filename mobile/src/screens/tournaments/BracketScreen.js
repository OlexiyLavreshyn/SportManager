import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { tournamentService } from '../../services/tournament.service';

function MatchBox({ match }) {
  if (!match) {
    return (
      <View style={styles.matchBox}>
        <View style={styles.matchSlot}>
          <Text style={styles.tbd}>TBD</Text>
        </View>

        <View style={styles.matchDivider} />

        <View style={styles.matchSlot}>
          <Text style={styles.tbd}>TBD</Text>
        </View>
      </View>
    );
  }

  const home = match.team1_name || 'TBD';
  const away = match.team2_name || 'TBD';

  const homeScore = match.team1_score;
  const awayScore = match.team2_score;

  const completed = match.status === 'COMPLETED';

  const homeWon =
    completed &&
    match.winner_team_id === match.team1_id;

  const awayWon =
    completed &&
    match.winner_team_id === match.team2_id;

  return (
    <View style={styles.matchBox}>
      <View style={[styles.matchSlot, homeWon && styles.winnerSlot]}>
        <Text
          style={[styles.teamName, homeWon && styles.winnerName]}
          numberOfLines={1}
        >
          {home}
        </Text>

        {typeof homeScore === 'number' && (
          <Text
            style={[
              styles.scoreText,
              homeWon && styles.winnerScore,
            ]}
          >
            {homeScore}
          </Text>
        )}
      </View>

      <View style={styles.matchDivider} />

      <View style={[styles.matchSlot, awayWon && styles.winnerSlot]}>
        <Text
          style={[styles.teamName, awayWon && styles.winnerName]}
          numberOfLines={1}
        >
          {away}
        </Text>

        {typeof awayScore === 'number' && (
          <Text
            style={[
              styles.scoreText,
              awayWon && styles.winnerScore,
            ]}
          >
            {awayScore}
          </Text>
        )}
      </View>
    </View>
  );
}
function RoundColumn({ round, matches }) {
  return (
    <View style={styles.roundColumn}>
      <Text style={styles.roundLabel}>{round}</Text>
      <View style={styles.roundMatches}>
        {matches.map((match, index) => (
          <MatchBox key={match?._id || match?.id || index} match={match} round={round} />
        ))}
      </View>
    </View>
  );
}

export default function BracketScreen({ route }) {
  const { tournamentId } = route.params;
  const [bracket, setBracket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchBracket = useCallback(async () => {
    try {
      setError(null);
      console.log("getBracket");
      const data = await tournamentService.getBracket(tournamentId);
      setBracket(data);
    } catch (err) {
      setError('Failed to load bracket. The tournament may not have started yet.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [tournamentId]);

  useEffect(() => {
    fetchBracket();
  }, [fetchBracket]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchBracket();
  };

  // Parse bracket data into rounds
const getRounds = () => {
  if (!bracket || !bracket.rounds) {
    return [];
  }

  return Object.keys(bracket.rounds)
    .sort((a, b) => Number(a) - Number(b))
    .map(roundNumber => ({
      label: `Round ${roundNumber}`,
      matches: Array.isArray(bracket.rounds[roundNumber])
        ? bracket.rounds[roundNumber]
        : [],
    }));
};

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#58a6ff" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Ionicons name="git-branch-outline" size={48} color="#30363d" />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={fetchBracket}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const rounds = getRounds();

  if (rounds.length === 0) {
    return (
      <View style={styles.centered}>
        <Ionicons name="git-branch-outline" size={48} color="#30363d" />
        <Text style={styles.emptyText}>No bracket data yet</Text>
        <Text style={styles.emptySubtext}>The bracket will appear once the tournament starts</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#58a6ff" />}
    >
      <View style={styles.legendRow}>
        <View style={[styles.legendDot, { backgroundColor: '#58a6ff' }]} />
        <Text style={styles.legendText}>Winner</Text>
        <View style={[styles.legendDot, { backgroundColor: '#30363d', marginLeft: 16 }]} />
        <Text style={styles.legendText}>Eliminated</Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.bracketScroll}>
        {rounds.map((round, index) => (
          <RoundColumn key={index} round={round.label} matches={round.matches} />
        ))}
      </ScrollView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0d1117' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0d1117', padding: 24 },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 6,
  },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: 12, color: '#8b949e' },
  bracketScroll: { paddingHorizontal: 14, paddingBottom: 40, gap: 12 },
  roundColumn: { minWidth: 140 },
  roundLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#58a6ff',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 10,
    textAlign: 'center',
  },
  roundMatches: { gap: 12 },
  matchBox: {
    backgroundColor: '#161b22',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#30363d',
    overflow: 'hidden',
  },
  matchSlot: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  winnerSlot: { backgroundColor: '#1f6feb22' },
  matchDivider: { height: 1, backgroundColor: '#21262d' },
  teamName: { fontSize: 12, color: '#8b949e', flex: 1 },
  winnerName: { color: '#e6edf3', fontWeight: '700' },
  tbd: { fontSize: 12, color: '#484f58', fontStyle: 'italic' },
  scoreText: { fontSize: 14, fontWeight: '700', color: '#8b949e', marginLeft: 6 },
  winnerScore: { color: '#58a6ff' },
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
