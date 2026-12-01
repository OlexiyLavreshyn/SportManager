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
import { tournamentService } from '../../services/tournament.service';
import { teamService } from '../../services/team.service';
import { useAuth } from '../../hooks/useAuth';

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

export default function TournamentDetailScreen({ route, navigation }) {
  const { tournamentId } = route.params;
  const { user } = useAuth();

  const [tournament, setTournament] = useState(null);
  const [myTeams, setMyTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [registering, setRegistering] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      setError(null);
      const [tourneyData, teamsData] = await Promise.allSettled([
        tournamentService.getById(tournamentId),
        teamService.getMyTeams(),
      ]);

      if (tourneyData.status === 'fulfilled') {
        const t = tourneyData.value;
        setTournament(t.tournament || t);
      } else {
        setError('Failed to load tournament.');
      }

      if (teamsData.status === 'fulfilled') {
        const d = teamsData.value;
        setMyTeams(Array.isArray(d) ? d : d.teams || []);
      }
    } catch (err) {
      setError('Failed to load tournament details.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [tournamentId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const isRegistered = (teamId) => {
    if (!tournament?.registeredTeams) return false;
    return tournament.registeredTeams.some(t => (t._id || t.id || t) === teamId);
  };

  const handleRegister = async (team) => {
    if (isRegistered(team._id || team.id)) {
      Alert.alert('Already Registered', `${team.name} is already registered for this tournament.`);
      return;
    }
    Alert.alert(
      'Register Team',
      `Register ${team.name} for ${tournament.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Register',
          onPress: async () => {
            setRegistering(true);
            try {
              await tournamentService.register(tournamentId, team._id || team.id);
              Alert.alert('Success', `${team.name} has been registered!`);
              fetchData();
            } catch (err) {
              Alert.alert('Error', err.response?.data?.message || 'Registration failed.');
            } finally {
              setRegistering(false);
            }
          },
        },
      ]
    );
  };

  const canRegister = tournament?.status?.toLowerCase() === 'registration' || tournament?.status?.toLowerCase() === 'open';

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#58a6ff" />
      </View>
    );
  }

  if (error || !tournament) {
    return (
      <View style={styles.centered}>
        <Ionicons name="warning-outline" size={40} color="#f85149" />
        <Text style={styles.errorText}>{error || 'Tournament not found'}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={fetchData}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const startDate = tournament.start_date
    ? new Date(tournament.start_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : null;
  const endDate = tournament.endDate
    ? new Date(tournament.endDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : null;

  const registeredTeams = Array.isArray(tournament.registrations) ? tournament.registrations : [];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#58a6ff" />}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.tournamentIcon}>
          <Ionicons name="trophy" size={32} color="#58a6ff" />
        </View>
        <Text style={styles.title}>{tournament.name}</Text>
        {tournament.status && (
          <View style={[styles.statusBadge, tournament.status === 'active' && styles.statusActive]}>
            <Text style={styles.statusText}>{tournament.status}</Text>
          </View>
        )}
        {tournament.description && (
          <Text style={styles.description}>{tournament.description}</Text>
        )}
      </View>

      {/* Details */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Tournament Info</Text>
        <InfoRow icon="football-outline" label="Sport" value={tournament.sport} />
        <InfoRow icon="calendar-outline" label="Start Date" value={startDate} />
        <InfoRow icon="calendar" label="End Date" value={endDate} />
        <InfoRow icon="people-outline" label="Max Teams" value={tournament.max_teams ? String(tournament.max_teams) : null} />
        <InfoRow icon="git-branch-outline" label="Format" value={tournament.format} />
        <InfoRow icon="location-outline" label="Location" value={tournament.location} />
        <InfoRow icon="person-outline" label="Organizer" value={tournament.organizer?.name || tournament.createdBy?.name} />
      </View>

      {/* Bracket button */}
      <TouchableOpacity
        style={styles.bracketButton}
        onPress={() => navigation.navigate('Bracket', { tournamentId, name: tournament.name })}
      >
        <Ionicons name="git-branch-outline" size={18} color="#58a6ff" />
        <Text style={styles.bracketButtonText}>View Bracket</Text>
        <Ionicons name="chevron-forward" size={16} color="#58a6ff" />
      </TouchableOpacity>

      {/* Registration */}
      {canRegister && myTeams.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Register a Team</Text>
          {myTeams.map((team) => {
            const registered = isRegistered(team._id || team.id);
            return (
              <TouchableOpacity
                key={team._id || team.id}
                style={[styles.teamRow, registered && styles.teamRegistered]}
                onPress={() => !registered && handleRegister(team)}
                disabled={registering || registered}
              >
                <View style={styles.teamRowLeft}>
                  <Ionicons name="people-outline" size={18} color={registered ? '#3fb950' : '#8b949e'} />
                  <Text style={[styles.teamName, registered && styles.teamNameRegistered]}>{team.name}</Text>
                </View>
                {registered ? (
                  <View style={styles.registeredTag}>
                    <Ionicons name="checkmark-circle" size={14} color="#3fb950" />
                    <Text style={styles.registeredText}>Registered</Text>
                  </View>
                ) : (
                  <Text style={styles.registerAction}>Register</Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {canRegister && myTeams.length === 0 && (
        <View style={styles.registerHint}>
          <Ionicons name="information-circle-outline" size={18} color="#58a6ff" />
          <Text style={styles.registerHintText}>Create a team first to register for this tournament</Text>
        </View>
      )}

      {/* Registered Teams */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>
          Registered Teams ({registeredTeams.length}{tournament.max_teams ? `/${tournament.max_teams}` : ''})
        </Text>
        {registeredTeams.length === 0 ? (
          <Text style={styles.noTeamsText}>No teams registered yet</Text>
        ) : (
          registeredTeams.map((team, index) => (
            <View key={team._id || team.id || index} style={styles.registeredTeamRow}>
              <View style={styles.teamNumBadge}>
                <Text style={styles.teamNum}>{index + 1}</Text>
              </View>
              <Text style={styles.registeredTeamName}>{team.team_name}</Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0d1117' },
  content: { padding: 16, paddingBottom: 40 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0d1117', padding: 24 },
  header: { alignItems: 'center', marginBottom: 20 },
  tournamentIcon: {
    width: 72,
    height: 72,
    borderRadius: 18,
    backgroundColor: '#1f6feb22',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: { fontSize: 22, fontWeight: '700', color: '#e6edf3', textAlign: 'center', marginBottom: 8 },
  statusBadge: {
    backgroundColor: '#1f6feb33',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginBottom: 10,
  },
  statusActive: { backgroundColor: '#23863633' },
  statusText: { fontSize: 12, fontWeight: '700', color: '#58a6ff', textTransform: 'uppercase' },
  description: { fontSize: 14, color: '#8b949e', textAlign: 'center', lineHeight: 20 },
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
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#21262d',
  },
  infoLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  infoLabel: { fontSize: 14, color: '#8b949e' },
  infoValue: { fontSize: 14, color: '#e6edf3', fontWeight: '500' },
  bracketButton: {
    backgroundColor: '#161b22',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#30363d',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 10,
    marginBottom: 14,
  },
  bracketButtonText: { flex: 1, fontSize: 15, fontWeight: '600', color: '#58a6ff' },
  teamRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderTopWidth: 1,
    borderTopColor: '#21262d',
  },
  teamRegistered: { opacity: 0.8 },
  teamRowLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  teamName: { fontSize: 15, color: '#e6edf3' },
  teamNameRegistered: { color: '#3fb950' },
  registeredTag: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  registeredText: { fontSize: 12, color: '#3fb950', fontWeight: '600' },
  registerAction: { fontSize: 14, color: '#58a6ff', fontWeight: '600' },
  registerHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#1f6feb22',
    borderRadius: 10,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#1f6feb44',
  },
  registerHintText: { flex: 1, fontSize: 14, color: '#58a6ff' },
  noTeamsText: { fontSize: 14, color: '#484f58', padding: 14, textAlign: 'center' },
  registeredTeamRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#21262d',
  },
  teamNumBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#30363d',
    alignItems: 'center',
    justifyContent: 'center',
  },
  teamNum: { fontSize: 12, fontWeight: '700', color: '#8b949e' },
  registeredTeamName: { fontSize: 15, color: '#e6edf3' },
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
