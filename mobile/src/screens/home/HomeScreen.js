import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../hooks/useAuth';
import { tournamentService } from '../../services/tournament.service';
import { teamService } from '../../services/team.service';
import { matchService } from '../../services/match.service';

function StatCard({ icon, label, value, color, onPress }) {
  return (
    <TouchableOpacity style={styles.statCard} onPress={onPress} activeOpacity={onPress ? 0.7 : 1}>
      <View style={[styles.statIcon, { backgroundColor: color + '22' }]}>
        <Ionicons name={icon} size={24} color={color} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

function MatchItem({ match }) {
  const home = match.homeTeam?.name || match.team1?.name || 'TBD';
  const away = match.awayTeam?.name || match.team2?.name || 'TBD';
  const date = match.scheduledAt || match.date;
  const formattedDate = date ? new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'TBD';

  return (
    <View style={styles.matchItem}>
      <Text style={styles.matchTeams}>{home} vs {away}</Text>
      <View style={styles.matchMeta}>
        <Ionicons name="calendar-outline" size={12} color="#8b949e" />
        <Text style={styles.matchDate}>{formattedDate}</Text>
        {match.status && (
          <View style={[styles.statusBadge, match.status === 'completed' && styles.statusCompleted]}>
            <Text style={styles.statusText}>{match.status}</Text>
          </View>
        )}
      </View>
    </View>
  );
}

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const [stats, setStats] = useState({ tournaments: 0, teams: 0, upcomingMatches: 0 });
  const [upcomingMatches, setUpcomingMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      setError(null);
      const [tournaments, teams, matches] = await Promise.allSettled([
        tournamentService.getAll(),
        teamService.getMyTeams(),
        matchService.getMyMatches(),
      ]);

      const tourneysData = tournaments.status === 'fulfilled' ? tournaments.value : [];
      const teamsData = teams.status === 'fulfilled' ? teams.value : [];
      const matchesData = matches.status === 'fulfilled' ? matches.value : [];

      const tourneysList = Array.isArray(tourneysData) ? tourneysData : tourneysData.tournaments || [];
      const teamsList = Array.isArray(teamsData) ? teamsData : teamsData.teams || [];
      const matchesList = Array.isArray(matchesData) ? matchesData : matchesData.matches || [];

      const upcoming = matchesList.filter(m => m.status === 'scheduled' || m.status === 'pending').slice(0, 5);

      setStats({
        tournaments: tourneysList.length,
        teams: teamsList.length,
        upcomingMatches: upcoming.length,
      });
      setUpcomingMatches(upcoming);
    } catch (err) {
      setError('Failed to load dashboard data.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#58a6ff" />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#58a6ff" />}
    >
      <View style={styles.heroSection}>
        <Text style={styles.greeting}>{greeting()},</Text>
        <Text style={styles.userName}>{user?.name || 'Athlete'}</Text>
        <Text style={styles.heroSubtitle}>Here's your tournament overview</Text>
      </View>

      {error && (
        <View style={styles.errorBanner}>
          <Ionicons name="warning-outline" size={16} color="#f85149" />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <Text style={styles.sectionTitle}>Quick Stats</Text>
      <View style={styles.statsGrid}>
        <StatCard
          icon="trophy-outline"
          label="Tournaments"
          value={stats.tournaments}
          color="#58a6ff"
          onPress={() => navigation.navigate('Tournaments')}
        />
        <StatCard
          icon="people-outline"
          label="My Teams"
          value={stats.teams}
          color="#3fb950"
          onPress={() => navigation.navigate('My Teams')}
        />
        <StatCard
          icon="football-outline"
          label="Upcoming"
          value={stats.upcomingMatches}
          color="#d29922"
          onPress={() => navigation.navigate('Matches')}
        />
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Upcoming Matches</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Matches')}>
          <Text style={styles.seeAll}>See all</Text>
        </TouchableOpacity>
      </View>

      {upcomingMatches.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="calendar-outline" size={40} color="#30363d" />
          <Text style={styles.emptyText}>No upcoming matches</Text>
          <Text style={styles.emptySubtext}>Register for tournaments to get started</Text>
        </View>
      ) : (
        <View style={styles.matchesList}>
          {upcomingMatches.map((match, index) => (
            <MatchItem key={match._id || match.id || index} match={match} />
          ))}
        </View>
      )}

      <TouchableOpacity
        style={styles.ctaButton}
        onPress={() => navigation.navigate('Tournaments')}
      >
        <Ionicons name="search" size={18} color="#ffffff" />
        <Text style={styles.ctaText}>Browse Tournaments</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0d1117' },
  content: { padding: 16, paddingBottom: 32 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0d1117' },
  heroSection: { marginBottom: 24 },
  greeting: { fontSize: 16, color: '#8b949e', marginBottom: 2 },
  userName: { fontSize: 28, fontWeight: '700', color: '#e6edf3', marginBottom: 4 },
  heroSubtitle: { fontSize: 14, color: '#8b949e' },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8514922',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    gap: 8,
    borderWidth: 1,
    borderColor: '#f8514944',
  },
  errorText: { color: '#f85149', fontSize: 14 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: '#e6edf3', marginBottom: 12 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, marginBottom: 12 },
  seeAll: { color: '#58a6ff', fontSize: 14, fontWeight: '600' },
  statsGrid: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  statCard: {
    flex: 1,
    backgroundColor: '#161b22',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#30363d',
  },
  statIcon: { borderRadius: 10, padding: 10, marginBottom: 8 },
  statValue: { fontSize: 24, fontWeight: '700', color: '#e6edf3', marginBottom: 4 },
  statLabel: { fontSize: 12, color: '#8b949e', textAlign: 'center' },
  matchesList: {
    backgroundColor: '#161b22',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#30363d',
    overflow: 'hidden',
    marginBottom: 20,
  },
  matchItem: {
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#21262d',
  },
  matchTeams: { fontSize: 15, fontWeight: '600', color: '#e6edf3', marginBottom: 6 },
  matchMeta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  matchDate: { fontSize: 12, color: '#8b949e' },
  statusBadge: {
    backgroundColor: '#1f6feb33',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginLeft: 6,
  },
  statusCompleted: { backgroundColor: '#23863633' },
  statusText: { fontSize: 11, color: '#58a6ff', fontWeight: '600' },
  emptyState: {
    backgroundColor: '#161b22',
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#30363d',
  },
  emptyText: { fontSize: 16, fontWeight: '600', color: '#8b949e', marginTop: 12, marginBottom: 4 },
  emptySubtext: { fontSize: 13, color: '#484f58', textAlign: 'center' },
  ctaButton: {
    backgroundColor: '#1f6feb',
    borderRadius: 10,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  ctaText: { color: '#ffffff', fontSize: 15, fontWeight: '700' },
});
