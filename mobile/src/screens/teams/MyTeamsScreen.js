import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { teamService } from '../../services/team.service';

function TeamCard({ team, onEdit, onDelete }) {
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.teamAvatar}>
          <Text style={styles.teamAvatarText}>{team.name?.[0]?.toUpperCase() || 'T'}</Text>
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.teamName}>{team.name}</Text>
          {team.sport && <Text style={styles.teamSport}>{team.sport}</Text>}
        </View>
        <View style={styles.cardActions}>
          <TouchableOpacity style={styles.iconButton} onPress={() => onEdit(team)}>
            <Ionicons name="pencil-outline" size={18} color="#8b949e" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton} onPress={() => onDelete(team)}>
            <Ionicons name="trash-outline" size={18} color="#f85149" />
          </TouchableOpacity>
        </View>
      </View>
      {(team.members?.length || team.memberCount) && (
        <View style={styles.cardFooter}>
          <Ionicons name="people-outline" size={13} color="#8b949e" />
          <Text style={styles.memberCount}>
            {team.members?.length || team.memberCount || 0} member{(team.members?.length || team.memberCount) !== 1 ? 's' : ''}
          </Text>
        </View>
      )}
      {team.description && <Text style={styles.teamDesc} numberOfLines={2}>{team.description}</Text>}
    </View>
  );
}

function TeamFormModal({ visible, team, onClose, onSave }) {
  const [name, setName] = useState('');
  const [sport, setSport] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (team) {
      setName(team.name || '');
      setSport(team.sport || '');
      setDescription(team.description || '');
    } else {
      setName('');
      setSport('');
      setDescription('');
    }
    setErrors({});
  }, [team, visible]);

  const validate = () => {
    const errs = {};
    if (!name.trim()) errs.name = 'Team name is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      await onSave({ name: name.trim(), sport: sport.trim(), description: description.trim() });
      onClose();
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to save team.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent presentationStyle="overFullScreen">
      <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{team ? 'Edit Team' : 'New Team'}</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={22} color="#8b949e" />
            </TouchableOpacity>
          </View>

          <View style={styles.modalBody}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Team Name *</Text>
              <TextInput
                style={[styles.input, errors.name && styles.inputError]}
                placeholder="My Awesome Team"
                placeholderTextColor="#484f58"
                value={name}
                onChangeText={setName}
              />
              {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Sport</Text>
              <TextInput
                style={styles.input}
                placeholder="Football, Basketball, etc."
                placeholderTextColor="#484f58"
                value={sport}
                onChangeText={setSport}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Description</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Tell us about your team..."
                placeholderTextColor="#484f58"
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>

            <TouchableOpacity
              style={[styles.saveButton, saving && styles.buttonDisabled]}
              onPress={handleSave}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color="#ffffff" size="small" />
              ) : (
                <Text style={styles.saveButtonText}>{team ? 'Save Changes' : 'Create Team'}</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export default function MyTeamsScreen() {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTeam, setEditingTeam] = useState(null);

  const fetchTeams = useCallback(async () => {
    try {
      setError(null);
      const data = await teamService.getMyTeams();

      console.log('TEAMS DATA:', data);

      setTeams(
        Array.isArray(data)
          ? data
          : data.data || data.teams || []
      );
      
    } catch (err) {
      setError('Failed to load teams.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchTeams();
  }, [fetchTeams]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchTeams();
  };

  const handleCreate = () => {
    setEditingTeam(null);
    setModalVisible(true);
  };

  const handleEdit = (team) => {
    setEditingTeam(team);
    setModalVisible(true);
  };

  const handleDelete = (team) => {
    Alert.alert(
      'Delete Team',
      `Are you sure you want to delete "${team.name}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await teamService.delete(team._id || team.id);
              setTeams(prev => prev.filter(t => (t._id || t.id) !== (team._id || team.id)));
            } catch (err) {
              Alert.alert('Error', err.response?.data?.message || 'Failed to delete team.');
            }
          },
        },
      ]
    );
  };

  const handleSave = async (data) => {
    if (editingTeam) {
      const updated = await teamService.update(editingTeam._id || editingTeam.id, data);
      setTeams(prev => prev.map(t => (t._id || t.id) === (editingTeam._id || editingTeam.id) ? (updated.team || updated) : t));
    } else {
      const created = await teamService.create(data);
      setTeams(prev => [...prev, created.team || created]);
    }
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
        data={teams}
        keyExtractor={(item, index) => item._id || item.id || String(index)}
        renderItem={({ item }) => (
          <TeamCard team={item} onEdit={handleEdit} onDelete={handleDelete} />
        )}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#58a6ff" />}
        ListEmptyComponent={
          error ? (
            <View style={styles.emptyState}>
              <Ionicons name="warning-outline" size={40} color="#f85149" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="people-outline" size={48} color="#30363d" />
              <Text style={styles.emptyText}>No teams yet</Text>
              <Text style={styles.emptySubtext}>Create a team to participate in tournaments</Text>
            </View>
          )
        }
        ListHeaderComponent={
          <TouchableOpacity style={styles.createButton} onPress={handleCreate}>
            <Ionicons name="add-circle-outline" size={20} color="#3fb950" />
            <Text style={styles.createButtonText}>Create New Team</Text>
          </TouchableOpacity>
        }
      />

      <TeamFormModal
        visible={modalVisible}
        team={editingTeam}
        onClose={() => setModalVisible(false)}
        onSave={handleSave}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0d1117' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0d1117' },
  list: { padding: 14, paddingBottom: 30 },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#161b22',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#238636',
    borderStyle: 'dashed',
  },
  createButtonText: { fontSize: 15, fontWeight: '600', color: '#3fb950' },
  card: {
    backgroundColor: '#161b22',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#30363d',
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  teamAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1f6feb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  teamAvatarText: { fontSize: 20, fontWeight: '700', color: '#ffffff' },
  cardInfo: { flex: 1 },
  teamName: { fontSize: 16, fontWeight: '700', color: '#e6edf3' },
  teamSport: { fontSize: 13, color: '#8b949e', textTransform: 'capitalize', marginTop: 2 },
  cardActions: { flexDirection: 'row', gap: 4 },
  iconButton: { padding: 6 },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#21262d',
  },
  memberCount: { fontSize: 12, color: '#8b949e' },
  teamDesc: { fontSize: 13, color: '#8b949e', marginTop: 8, lineHeight: 18 },
  emptyState: { alignItems: 'center', padding: 40, marginTop: 40 },
  emptyText: { fontSize: 16, fontWeight: '600', color: '#8b949e', marginTop: 14, marginBottom: 4 },
  emptySubtext: { fontSize: 13, color: '#484f58', textAlign: 'center' },
  errorText: { fontSize: 14, color: '#f85149', marginTop: 12, textAlign: 'center' },
  // Modal
  modalOverlay: { flex: 1, backgroundColor: '#00000080', justifyContent: 'flex-end' },
  modalContent: {
    backgroundColor: '#161b22',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 1,
    borderColor: '#30363d',
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#21262d',
  },
  modalTitle: { fontSize: 18, fontWeight: '700', color: '#e6edf3' },
  closeButton: { padding: 4 },
  modalBody: { padding: 18, gap: 14 },
  inputGroup: { gap: 6 },
  label: { fontSize: 14, fontWeight: '600', color: '#cdd9e5' },
  input: {
    backgroundColor: '#0d1117',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#30363d',
    paddingHorizontal: 12,
    paddingVertical: 12,
    color: '#e6edf3',
    fontSize: 15,
  },
  inputError: { borderColor: '#f85149' },
  textArea: { minHeight: 80, paddingTop: 12 },
  errorText2: { fontSize: 12, color: '#f85149' },
  saveButton: {
    backgroundColor: '#238636',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  buttonDisabled: { opacity: 0.6 },
  saveButtonText: { color: '#ffffff', fontSize: 16, fontWeight: '700' },
});
