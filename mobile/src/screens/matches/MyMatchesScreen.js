import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  SectionList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { matchService } from '../../services/match.service';

const STATUS_CONFIG = {
  scheduled: { color: '#58a6ff', icon: 'calendar-outline', label: 'Scheduled' },
  pending: { color: '#d29922', icon: 'time-outline', label: 'Pending' },
  in_progress: { color: '#3fb950', icon: 'play-circle-outline', label: 'Live' },
  completed: { color: '#8b949e', icon: 'checkmark-circle-outline', label: 'Completed' },
  cancelled: { color: '#f85149', icon: 'close-circle-outline', label: 'Cancelled' },
};

function MatchCard({ match, onPress }) {
  const home = match.team1_name || 'TBD';
  const away = match.team2_name || 'TBD';

  const status = (match.status || 'PENDING').toLowerCase();
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.pending;

  const homeScore = match.team1_score;
  const awayScore = match.team2_score;

  const showScore =
    status === 'completed' &&
    typeof homeScore === 'number' &&
    typeof awayScore === 'number';

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={styles.cardTop}>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: config.color + '22' },
          ]}
        >
          <Ionicons
            name={config.icon}
            size={12}
            color={config.color}
          />

          <Text
            style={[
              styles.statusText,
              { color: config.color },
            ]}
          >
            {config.label}
          </Text>
        </View>

        <Text style={styles.tournamentName}>
          Round {match.round} • Match {match.match_number}
        </Text>
      </View>

      <View style={styles.teamsRow}>
        <Text
          style={styles.teamText}
          numberOfLines={1}
        >
          {home}
        </Text>

        {showScore ? (
          <View style={styles.scoreBox}>
            <Text style={styles.scoreText}>
              {homeScore} — {awayScore}
            </Text>
          </View>
        ) : (
          <Text style={styles.vsText}>VS</Text>
        )}

        <Text
          style={[styles.teamText, styles.teamRight]}
          numberOfLines={1}
        >
          {away}
        </Text>
      </View>

      <View style={styles.cardBottom}>
        <Ionicons
          name="git-branch-outline"
          size={12}
          color="#8b949e"
        />

        <Text style={styles.dateText}>
          Round {match.round}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

export default function MyMatchesScreen({ navigation }) {
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchMatches = useCallback(async () => {
    try {
      setError(null);
      const data = await matchService.getMyMatches();
      const matches = Array.isArray(data)
        ? data
        : Array.isArray(data.data)
          ? data.data
          : [];

      // Group by status
      const upcoming = matches.filter(m => ['scheduled', 'pending'].includes(m.status?.toLowerCase()));
      const active = matches.filter(m => m.status?.toLowerCase() === 'in_progress');
      const past = matches.filter(m => ['completed', 'cancelled'].includes(m.status?.toLowerCase()));

      const sects = [];
      if (active.length > 0) sects.push({ title: 'Live Now', data: active });
      if (upcoming.length > 0) sects.push({ title: 'Upcoming', data: upcoming });
      if (past.length > 0) sects.push({ title: 'Past Matches', data: past });

      setSections(sects);
    } catch (err) {
      setError('Failed to load matches.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchMatches();
  }, [fetchMatches]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchMatches();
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
        <Ionicons name="warning-outline" size={40} color="#f85149" />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={fetchMatches}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (sections.length === 0) {
    return (
      <View style={styles.centered}>
        <Ionicons name="football-outline" size={48} color="#30363d" />
        <Text style={styles.emptyText}>No matches yet</Text>
        <Text style={styles.emptySubtext}>Join a tournament to see your matches here</Text>
        <TouchableOpacity style={styles.browseBtn} onPress={() => navigation.navigate('Tournaments')}>
          <Text style={styles.browseBtnText}>Browse Tournaments</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <SectionList
        sections={sections}
        keyExtractor={(item, index) => item._id || item.id || String(index)}
        renderItem={({ item }) => (
          <MatchCard
            match={item}
            onPress={() => navigation.navigate('MatchDetail', { matchId: item._id || item.id })}
          />
        )}
        renderSectionHeader={({ section: { title } }) => (
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{title}</Text>
          </View>
        )}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#58a6ff" />}
        stickySectionHeadersEnabled={false}
        ListFooterComponent={
          sections.some(s => s.title === 'Past Matches') && (
            <TouchableOpacity
              style={styles.resultsLink}
              onPress={() => navigation.navigate('Results')}
            >
              <Ionicons name="stats-chart-outline" size={16} color="#58a6ff" />
              <Text style={styles.resultsLinkText}>View All Results</Text>
            </TouchableOpacity>
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0d1117' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0d1117', padding: 24 },
  list: { padding: 14, paddingBottom: 30 },
  sectionHeader: { marginBottom: 8, marginTop: 4 },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: '#8b949e', textTransform: 'uppercase', letterSpacing: 0.5 },
  card: {
    backgroundColor: '#161b22',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#30363d',
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  statusText: { fontSize: 11, fontWeight: '700' },
  tournamentName: { fontSize: 12, color: '#8b949e', flex: 1, textAlign: 'right', marginLeft: 8 },
  teamsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  teamText: { fontSize: 15, fontWeight: '600', color: '#e6edf3', flex: 1 },
  teamRight: { textAlign: 'right' },
  vsText: { fontSize: 12, fontWeight: '700', color: '#484f58', marginHorizontal: 12 },
  scoreBox: { marginHorizontal: 10 },
  scoreText: { fontSize: 16, fontWeight: '700', color: '#58a6ff' },
  cardBottom: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  dateText: { fontSize: 12, color: '#8b949e' },
  emptyText: { fontSize: 16, fontWeight: '600', color: '#8b949e', marginTop: 14, marginBottom: 4 },
  emptySubtext: { fontSize: 13, color: '#484f58', textAlign: 'center', marginBottom: 16 },
  browseBtn: { backgroundColor: '#1f6feb', borderRadius: 8, paddingHorizontal: 20, paddingVertical: 10 },
  browseBtnText: { color: '#ffffff', fontSize: 14, fontWeight: '600' },
  errorText: { fontSize: 14, color: '#f85149', marginTop: 12, textAlign: 'center' },
  retryBtn: { marginTop: 16, backgroundColor: '#21262d', borderRadius: 8, paddingHorizontal: 20, paddingVertical: 10 },
  retryText: { color: '#58a6ff', fontSize: 14, fontWeight: '600' },
  resultsLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 14,
    backgroundColor: '#161b22',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#30363d',
    marginTop: 6,
  },
  resultsLinkText: { fontSize: 14, fontWeight: '600', color: '#58a6ff' },
});
