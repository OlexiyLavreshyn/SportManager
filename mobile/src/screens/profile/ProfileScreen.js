import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../hooks/useAuth';

function ProfileRow({ icon, label, value }) {
  return (
    <View style={styles.profileRow}>
      <View style={styles.profileRowLeft}>
        <Ionicons name={icon} size={18} color="#8b949e" />
        <Text style={styles.profileRowLabel}>{label}</Text>
      </View>
      <Text style={styles.profileRowValue}>{value || '—'}</Text>
    </View>
  );
}

function MenuItem({ icon, label, onPress, danger }) {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.menuLeft}>
        <Ionicons name={icon} size={20} color={danger ? '#f85149' : '#8b949e'} />
        <Text style={[styles.menuLabel, danger && styles.menuDanger]}>{label}</Text>
      </View>
      {!danger && <Ionicons name="chevron-forward" size={16} color="#484f58" />}
    </TouchableOpacity>
  );
}

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            setLoggingOut(true);
            try {
              await logout();
            } catch {
              setLoggingOut(false);
            }
          },
        },
      ]
    );
  };

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  const joinedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long' })
    : null;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Avatar section */}
      <View style={styles.avatarSection}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={styles.name}>{user?.name || 'Athlete'}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        {user?.role && (
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>{user.role}</Text>
          </View>
        )}
      </View>

      {/* Profile info */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Account Info</Text>
        <ProfileRow icon="person-outline" label="Full Name" value={user?.name} />
        <ProfileRow icon="mail-outline" label="Email" value={user?.email} />
        {joinedDate && <ProfileRow icon="calendar-outline" label="Member Since" value={joinedDate} />}
        {user?.role && <ProfileRow icon="shield-outline" label="Role" value={user.role} />}
      </View>

      {/* Menu */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Activity</Text>
        <MenuItem
          icon="trophy-outline"
          label="My Tournaments"
          onPress={() => navigation.navigate('Tournaments')}
        />
        <MenuItem
          icon="people-outline"
          label="My Teams"
          onPress={() => navigation.navigate('My Teams')}
        />
        <MenuItem
          icon="football-outline"
          label="My Matches"
          onPress={() => navigation.navigate('Matches')}
        />
      </View>

      <View style={styles.card}>
        <TouchableOpacity
          style={[styles.logoutButton, loggingOut && styles.logoutDisabled]}
          onPress={handleLogout}
          disabled={loggingOut}
        >
          {loggingOut ? (
            <ActivityIndicator size="small" color="#f85149" />
          ) : (
            <>
              <Ionicons name="log-out-outline" size={20} color="#f85149" />
              <Text style={styles.logoutText}>Sign Out</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      <Text style={styles.version}>Sports Tournament Manager v1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0d1117' },
  content: { padding: 16, paddingBottom: 40 },
  avatarSection: { alignItems: 'center', paddingVertical: 28 },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#1f6feb',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarText: { fontSize: 28, fontWeight: '700', color: '#ffffff' },
  name: { fontSize: 22, fontWeight: '700', color: '#e6edf3', marginBottom: 4 },
  email: { fontSize: 14, color: '#8b949e', marginBottom: 8 },
  roleBadge: {
    backgroundColor: '#238636',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  roleText: { fontSize: 12, color: '#ffffff', fontWeight: '600', textTransform: 'capitalize' },
  card: {
    backgroundColor: '#161b22',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#30363d',
    marginBottom: 14,
    overflow: 'hidden',
  },
  cardTitle: { fontSize: 13, fontWeight: '600', color: '#8b949e', padding: 14, paddingBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  profileRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#21262d',
  },
  profileRowLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  profileRowLabel: { fontSize: 14, color: '#8b949e' },
  profileRowValue: { fontSize: 14, color: '#e6edf3', fontWeight: '500', maxWidth: '60%', textAlign: 'right' },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: '#21262d',
  },
  menuLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  menuLabel: { fontSize: 15, color: '#e6edf3' },
  menuDanger: { color: '#f85149' },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 16,
  },
  logoutDisabled: { opacity: 0.6 },
  logoutText: { fontSize: 15, fontWeight: '600', color: '#f85149' },
  version: { textAlign: 'center', fontSize: 12, color: '#484f58', marginTop: 8 },
});
