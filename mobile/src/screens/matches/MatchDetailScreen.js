import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { matchService } from '../../services/match.service';
import { teamService } from '../../services/team.service';

function InfoRow({ icon, label, value }) {
  if (!value) return null;
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoLeft}>
        <Ionicons name={icon} size={16} color="#8b949e" />
        <Text style={styles.infoLabel}>{label}</Text>
      </View>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const STATUS_CONFIG = {
  scheduled: { color: '#58a6ff', bg: '#58a6ff22', label: 'Scheduled' },
  pending: { color: '#d29922', bg: '#d2992222', label: 'Pending' },
  in_progress: { color: '#3fb950', bg: '#3fb95022', label: 'Live' },
  completed: { color: '#8b949e', bg: '#8b949e22', label: 'Completed' },
  cancelled: { color: '#f85149', bg: '#f8514922', label: 'Cancelled' },
};

export default function MatchDetailScreen({ route, navigation }) {
  const { matchId } = route.params;
  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [checkingIn, setCheckingIn] = useState(false);
  const [myTeam, setMyTeam] = useState(null);

const fetchMatch = useCallback(async () => {
  try {
    setError(null);

    const [matchResponse, teamsResponse] = await Promise.all([
      matchService.getById(matchId),
      teamService.getMyTeams(),
    ]);

    const matchData = matchResponse?.data || null;

    const teams = Array.isArray(teamsResponse?.data)
      ? teamsResponse.data
      : [];

    setMatch(matchData);

    const userTeam = teams.find(
      team =>
        team.id === matchData?.team1_id ||
        team.id === matchData?.team2_id
    );

    setMyTeam(userTeam || null);

    console.log('Match:', matchData);
    console.log('My teams:', teams);
    console.log('My team in match:', userTeam);
  } catch (err) {
    console.error('Failed to load match:', err);
    setError('Failed to load match details.');
  } finally {
    setLoading(false);
    setRefreshing(false);
  }
}, [matchId]);

  useEffect(() => {
    fetchMatch();
  }, [fetchMatch]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchMatch();
  };

const handleCheckIn = async () => {
  if (!myTeam) {
    Alert.alert(
      'Cannot Check In',
      'Your team is not participating in this match.'
    );
    return;
  }

  Alert.alert(
    'Check In',
    `Confirm your attendance for ${myTeam.name}?`,
    [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Check In',
        onPress: async () => {
          setCheckingIn(true);

          try {
            console.log('Match ID:', matchId);
            console.log('My Team ID:', myTeam.id);

            await matchService.checkIn(
              matchId,
              myTeam.id
            );

            Alert.alert(
              'Success',
              'You have checked in for this match!'
            );

            fetchMatch();
          } catch (err) {
            console.error(
              'Check-in error:',
              err.response?.data
            );

            Alert.alert(
              'Error',
              err.response?.data?.message ||
                'Check-in failed.'
            );
          } finally {
            setCheckingIn(false);
          }
        },
      },
    ]
  );
};

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#58a6ff" />
      </View>
    );
  }

  if (error || !match) {
    return (
      <View style={styles.centered}>
        <Ionicons name="warning-outline" size={40} color="#f85149" />
        <Text style={styles.errorText}>{error || 'Match not found'}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={fetchMatch}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const home = match.team1_name || 'TBD';
  const away = match.team2_name || 'TBD';

  const status = (match.status || 'PENDING').toLowerCase();

  const config =
    STATUS_CONFIG[status] || STATUS_CONFIG.pending;

  const homeScore = match.team1_score;
  const awayScore = match.team2_score;

  const showScore =
    status === 'completed' &&
    typeof homeScore === 'number' &&
    typeof awayScore === 'number';

  const homeWon =
    showScore &&
    match.winner_team_id === match.team1_id;

  const awayWon =
    showScore &&
    match.winner_team_id === match.team2_id;

  const scheduledDate = match.scheduledAt || match.date;
  const formattedDate = scheduledDate
    ? new Date(scheduledDate).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  const canCheckIn =
  (status === 'scheduled' || status === 'pending') &&
  !!myTeam;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#58a6ff" />}
    >
      {/* Status */}
      <View style={[styles.statusBanner, { backgroundColor: config.bg }]}>
        <Text style={[styles.statusText, { color: config.color }]}>{config.label}</Text>
      </View>

      {/* Score display */}
      <View style={styles.scoreSection}>
        <View style={styles.teamBlock}>
          <Text style={[styles.teamName, homeWon && styles.winnerName]}>{home}</Text>
          {showScore && (
            <Text style={[styles.bigScore, homeWon && styles.winnerScore]}>{homeScore}</Text>
          )}
        </View>
        <Text style={styles.vsLabel}>{showScore ? 'FINAL' : 'VS'}</Text>
        <View style={[styles.teamBlock, styles.teamRight]}>
          <Text style={[styles.teamName, awayWon && styles.winnerName]}>{away}</Text>
          {showScore && (
            <Text style={[styles.bigScore, awayWon && styles.winnerScore]}>{awayScore}</Text>
          )}
        </View>
      </View>

      {/* Check-in button */}
      {canCheckIn && (
        <TouchableOpacity
          style={[styles.checkInButton, checkingIn && styles.buttonDisabled]}
          onPress={handleCheckIn}
          disabled={checkingIn}
        >
          {checkingIn ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <>
              <Ionicons name="checkmark-circle-outline" size={20} color="#ffffff" />
              <Text style={styles.checkInText}>Check In</Text>
            </>
          )}
        </TouchableOpacity>
      )}

      {match.checkedIn && (
        <View style={styles.checkedInBanner}>
          <Ionicons name="checkmark-circle" size={18} color="#3fb950" />
          <Text style={styles.checkedInText}>You're checked in</Text>
        </View>
      )}

      {/* Match info */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Match Info</Text>
        <InfoRow icon="football-outline" label="Round" value={match.round ? `Round ${match.round}` : null} />
        <InfoRow icon="calendar-outline" label="Date & Time" value={formattedDate} />
        <InfoRow icon="location-outline" label="Venue" value={match.venue} />
        <InfoRow icon="trophy-outline" label="Tournament" value={match.tournament?.name} />
        <InfoRow icon="git-branch-outline" label="Stage" value={match.stage} />
        {match.referee && <InfoRow icon="person-outline" label="Referee" value={match.referee} />}
      </View>

      {/* Winner highlight */}
      {showScore && (homeWon || awayWon) && (
        <View style={styles.winnerCard}>
          <Ionicons name="trophy" size={24} color="#d29922" />
          <Text style={styles.winnerLabel}>Winner: {homeWon ? home : away}</Text>
        </View>
      )}

      {/* Notes / description */}
      {match.notes && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Notes</Text>
          <Text style={styles.notesText}>{match.notes}</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0d1117' },
  content: { padding: 16, paddingBottom: 40 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0d1117', padding: 24 },
  statusBanner: {
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  statusText: { fontSize: 13, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 },
  scoreSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#161b22',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#30363d',
  },
  teamBlock: { flex: 1, alignItems: 'flex-start' },
  teamRight: { alignItems: 'flex-end' },
  teamName: { fontSize: 16, fontWeight: '600', color: '#8b949e', marginBottom: 8 },
  winnerName: { color: '#e6edf3', fontWeight: '700' },
  bigScore: { fontSize: 42, fontWeight: '800', color: '#30363d' },
  winnerScore: { color: '#58a6ff' },
  vsLabel: { fontSize: 14, fontWeight: '700', color: '#484f58', marginHorizontal: 12 },
  checkInButton: {
    backgroundColor: '#238636',
    borderRadius: 10,
    paddingVertical: 13,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  buttonDisabled: { opacity: 0.6 },
  checkInText: { color: '#ffffff', fontSize: 15, fontWeight: '700' },
  checkedInBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#23863633',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#23863666',
  },
  checkedInText: { fontSize: 14, color: '#3fb950', fontWeight: '600' },
  card: {
    backgroundColor: '#161b22',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#30363d',
    marginBottom: 14,
    overflow: 'hidden',
  },
  cardTitle: { fontSize: 13, fontWeight: '700', color: '#8b949e', padding: 14, paddingBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderTopWidth: 1,
    borderTopColor: '#21262d',
  },
  infoLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  infoLabel: { fontSize: 14, color: '#8b949e' },
  infoValue: { fontSize: 14, color: '#e6edf3', fontWeight: '500', maxWidth: '55%', textAlign: 'right' },
  winnerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#d2992222',
    borderRadius: 12,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#d2992244',
  },
  winnerLabel: { fontSize: 16, fontWeight: '700', color: '#d29922' },
  notesText: { fontSize: 14, color: '#8b949e', padding: 14, lineHeight: 20 },
  errorText: { fontSize: 14, color: '#f85149', marginTop: 12, textAlign: 'center' },
  retryBtn: { marginTop: 16, backgroundColor: '#21262d', borderRadius: 8, paddingHorizontal: 20, paddingVertical: 10 },
  retryText: { color: '#58a6ff', fontSize: 14, fontWeight: '600' },
});
