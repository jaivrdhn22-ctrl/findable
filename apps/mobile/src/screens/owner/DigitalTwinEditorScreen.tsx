import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  Animated,
  Platform,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { DigitalTwinScene } from '../../components/digital-twin/DigitalTwinScene';
import { useDigitalTwin } from '../../hooks/useDigitalTwin';
import { DigitalTwinConfig, DigitalTwinFloor, DigitalTwinRoom, SpatialObjectType, RoomType } from '@findable/shared-types';
import { usePgStore } from '../../state/usePgStore';
import { Ionicons } from '@expo/vector-icons';

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617' },
  emptyTitle: { fontSize: 22, fontWeight: '700', color: '#F8FAFC', textAlign: 'center', marginTop: 60 },
  emptySubtitle: { fontSize: 14, color: '#94A3B8', textAlign: 'center', marginTop: 8 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: '#94A3B8', fontSize: 16, marginTop: 12 },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  errorTitle: { color: '#EF4444', fontSize: 18, fontWeight: '700' },
  errorText: { color: '#94A3B8', fontSize: 14, textAlign: 'center', marginTop: 8 },
  retryBtn: { marginTop: 16, paddingVertical: 12, paddingHorizontal: 24, backgroundColor: '#0284C7', borderRadius: 8 },
  retryText: { color: '#FFFFFF', fontWeight: '600' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#F8FAFC' },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  syncBadge: { paddingHorizontal: 8, paddingVertical: 4, backgroundColor: '#F59E0B', borderRadius: 4 },
  syncText: { color: '#FFFFFF', fontSize: 10, fontWeight: '600' },
  infoPanel: { paddingHorizontal: 16, paddingBottom: 8, backgroundColor: '#1E293B', borderTopWidth: 1, borderTopColor: '#334155', borderRadius: 16, borderTopLeftRadius: 0, borderTopRightRadius: 0, marginTop: -16 },
  infoTitle: { color: '#F8FAFC', fontSize: 16, fontWeight: '700', marginBottom: 2 },
  infoSubtitle: { color: '#94A3B8', fontSize: 12, marginBottom: 12 },
  infoActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  infoBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8, paddingHorizontal: 12, backgroundColor: '#0F172A', borderRadius: 8, borderWidth: 1, borderColor: '#334155' },
  infoBtnDanger: { borderColor: '#EF4444' },
  infoBtnText: { color: '#38BDF8', fontWeight: '600', fontSize: 12 },
  toolbar: { flexDirection: 'row', justifyContent: 'space-around', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#1E293B', borderTopWidth: 1, borderTopColor: '#334155', borderRadius: 16, borderTopLeftRadius: 0, borderTopRightRadius: 0 },
  toolBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8 },
  toolBtnEnabled: { backgroundColor: '#0284C7' },
  toolBtnText: { color: '#38BDF8', fontWeight: '600', fontSize: 12 },
  toolBtnDisabled: { opacity: 0.4 },
  toast: { position: 'absolute', bottom: 100, left: 16, right: 16, backgroundColor: '#1E293B', borderWidth: 1, borderColor: '#334155', borderRadius: 8, padding: 14 },
  toastText: { color: '#F8FAFC', fontSize: 13, textAlign: 'center' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalContainer: { width: '100%', maxWidth: 400, backgroundColor: '#1E293B', borderRadius: 16, borderWidth: 1, borderColor: '#334155', overflow: 'hidden' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderColor: '#334155' },
  modalTitle: { color: '#F8FAFC', fontSize: 18, fontWeight: '700' },
  modalContent: { maxHeight: 300 },
  modalContentContainer: { padding: 16 },
  field: { marginBottom: 16 },
  fieldRow: { flexDirection: 'row', justifyContent: 'space-between' },
  fieldRowItem: { width: '48%' },
  fieldLabel: { color: '#94A3B8', fontSize: 13, fontWeight: '600', marginBottom: 8 },
  segmentedControl: { flexDirection: 'row', backgroundColor: '#0F172A', borderRadius: 8, borderWidth: 1, borderColor: '#334155' },
  segment: { flex: 1, paddingVertical: 10, alignItems: 'center' },
  segmentActive: { backgroundColor: '#0284C7' },
  segmentText: { color: '#94A3B8', fontWeight: '600', fontSize: 13 },
  segmentTextActive: { color: '#FFFFFF' },
  input: { backgroundColor: '#0F172A', borderWidth: 1, borderColor: '#334155', borderRadius: 8, padding: 12, color: '#F8FAFC', fontSize: 14 },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', padding: 16, borderTopWidth: 1, borderColor: '#334155', gap: 12 },
  btnSecondary: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8, borderWidth: 1, borderColor: '#334155' },
  btnTextSecondary: { color: '#94A3B8', fontWeight: '600', fontSize: 14 },
  btnPrimary: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8, backgroundColor: '#0284C7' },
  btnTextPrimary: { color: '#FFFFFF', fontWeight: '600', fontSize: 14 },
  actionSheetOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  actionSheet: { backgroundColor: '#1E293B', borderTopLeftRadius: 16, borderTopRightRadius: 16, paddingTop: 8, paddingBottom: 24, borderWidth: 1, borderColor: '#334155', borderBottomWidth: 0 },
  actionSheetHandle: { width: 40, height: 4, backgroundColor: '#334155', borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  actionSheetTitle: { color: '#F8FAFC', fontSize: 16, fontWeight: '700', textAlign: 'center', marginBottom: 16 },
  actionSheetItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingHorizontal: 16 },
  actionSheetItemText: { color: '#F8FAFC', fontSize: 15, fontWeight: '500' },
  actionSheetItemDanger: { borderTopWidth: 1, borderTopColor: '#334155' },
  actionSheetItemTextDanger: { color: '#EF4444' },
  actionSheetCancel: { marginTop: 8, paddingVertical: 14, alignItems: 'center' },
  actionSheetCancelText: { color: '#94A3B8', fontSize: 15, fontWeight: '600' },
});

interface AddRoomModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (data: { x: number; y: number; w: number; h: number; roomType: RoomType; gender: string }) => void;
}

const AddRoomModal: React.FC<AddRoomModalProps> = ({ visible, onClose, onSubmit }) => {
  const [roomType, setRoomType] = useState<RoomType>(RoomType.SINGLE);
  const [gender, setGender] = useState('BOYS');
  const [width, setWidth] = useState('4');
  const [depth, setDepth] = useState('4');
  const [height, setHeight] = useState('3');

  const handleSubmit = () => {
    onSubmit({
      x: 0,
      y: 0,
      w: parseFloat(width) || 4,
      h: parseFloat(depth) || 4,
      roomType,
      gender,
    });
    onClose();
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add New Room</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent} contentContainerStyle={styles.modalContentContainer}>
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Room Type</Text>
              <View style={styles.segmentedControl}>
                {(Object.values(RoomType) as RoomType[]).map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.segment,
                      roomType === type && styles.segmentActive,
                    ]}
                    onPress={() => setRoomType(type)}
                  >
                    <Text style={[
                      styles.segmentText,
                      roomType === type && styles.segmentTextActive,
                    ]}>
                      {type === RoomType.SINGLE ? '1-Bed' : type === RoomType.DOUBLE ? '2-Bed' : type === RoomType.TRIPLE ? '3-Bed' : 'Dorm'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Gender</Text>
              <View style={styles.segmentedControl}>
                {['BOYS', 'GIRLS', 'CO_ED'].map((g) => (
                  <TouchableOpacity
                    key={g}
                    style={[
                      styles.segment,
                      gender === g && styles.segmentActive,
                    ]}
                    onPress={() => setGender(g)}
                  >
                    <Text style={[
                      styles.segmentText,
                      gender === g && styles.segmentTextActive,
                    ]}>
                      {g}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.fieldRow}>
              <View style={[styles.field, styles.fieldRowItem]}>
                <Text style={styles.fieldLabel}>Width (m)</Text>
                <TextInput
                  style={styles.input}
                  value={width}
                  onChangeText={setWidth}
                  keyboardType="numeric"
                  placeholder="4"
                />
              </View>
              <View style={[styles.field, styles.fieldRowItem]}>
                <Text style={styles.fieldLabel}>Depth (m)</Text>
                <TextInput
                  style={styles.input}
                  value={depth}
                  onChangeText={setDepth}
                  keyboardType="numeric"
                  placeholder="4"
                />
              </View>
            </View>

            <View style={styles.fieldRow}>
              <View style={[styles.field, styles.fieldRowItem]}>
                <Text style={styles.fieldLabel}>Height (m)</Text>
                <TextInput
                  style={styles.input}
                  value={height}
                  onChangeText={setHeight}
                  keyboardType="numeric"
                  placeholder="3"
                />
              </View>
            </View>
          </ScrollView>

          <View style={styles.modalActions}>
            <TouchableOpacity style={styles.btnSecondary} onPress={onClose}>
              <Text style={styles.btnTextSecondary}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.btnPrimary} onPress={handleSubmit}>
              <Text style={styles.btnTextPrimary}>Add Room</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export const DigitalTwinEditorScreen = ({ navigation, route }: any) => {
  const pgId = route.params?.pgId;
  const { activePg, setActivePg } = usePgStore();
  const targetPgId = pgId || activePg?.id;

  const {
    digitalTwin,
    activeFloorId,
    setActiveFloorId,
    loading,
    error,
    refresh,
    updateObjectTransform,
    updateObject,
    addRoom,
    addSeat,
    pendingChanges,
  } = useDigitalTwin(targetPgId);

  const [selectedObjectId, setSelectedObjectId] = useState<string | null>(null);
  const [selectedObjectType, setSelectedObjectType] = useState<SpatialObjectType | null>(null);
  const [showAddRoomModal, setShowAddRoomModal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (targetPgId && targetPgId !== activePg?.id) {
      setActivePg({ id: targetPgId } as any);
    }
  }, [targetPgId, activePg?.id, setActivePg]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 3000);
  }, []);

  const handleObjectSelect = useCallback((objectId: string, objectType: SpatialObjectType) => {
    setSelectedObjectId(objectId);
    setSelectedObjectType(objectType);
  }, []);

  const handleFloorChange = useCallback((floorId: string) => {
    setActiveFloorId(floorId);
    setSelectedObjectId(null);
  }, [setActiveFloorId]);

  const handleAddRoom = useCallback(async (data: { x: number; y: number; w: number; h: number; roomType: RoomType; gender: string }) => {
    try {
      await addRoom(activeFloorId!, {
        ...data,
        floorId: activeFloorId!,
        label: `Room ${Date.now().toString(36).toUpperCase()}`,
      });
      showToast('Room added successfully');
    } catch (e: any) {
      showToast(e.message || 'Failed to add room');
    }
  }, [activeFloorId, addRoom, showToast]);

  const handleAddSeat = useCallback(async (roomId: string) => {
    try {
      await addSeat(roomId, { x: 0, y: 0, status: 'VACANT', isPublicListed: true, label: 'A' });
      showToast('Bed added');
    } catch (e: any) {
      showToast(e.message || 'Failed to add bed');
    }
  }, [addSeat, showToast]);

  const handleObjectAction = useCallback(async (action: 'delete' | 'duplicate' | 'properties') => {
    if (!selectedObjectId || !selectedObjectType) return;

    if (action === 'delete') {
      Alert.alert('Delete Object', 'Are you sure?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => {
          updateObject(selectedObjectId, { visible: false });
          setSelectedObjectId(null);
          showToast('Object deleted');
        }},
      ]);
    } else if (action === 'duplicate') {
      // Implement duplicate logic
      showToast('Duplicated');
    } else if (action === 'properties') {
      // Show properties modal
      showToast('Properties panel - TODO');
    }
  }, [selectedObjectId, selectedObjectType, updateObject, showToast]);

  if (!targetPgId) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.emptyTitle}>No PG Selected</Text>
        <Text style={styles.emptySubtitle}>Select a PG from the dashboard to edit its digital twin</Text>
      </SafeAreaView>
    );
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading 3D Digital Twin...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>Error</Text>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={refresh}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const activeFloor = digitalTwin?.floors.find(f => f.id === activeFloorId);
  const selectedObject = digitalTwin ? findObjectById(digitalTwin, selectedObjectId!) : null;

  return (
    <SafeAreaView style={styles.container}>
      <DigitalTwinScene
        digitalTwin={digitalTwin}
        activeFloorId={activeFloorId}
        onFloorChange={handleFloorChange}
        onObjectSelect={handleObjectSelect}
        selectedObjectId={selectedObjectId}
        isOwnerView={true}
      />

      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Ionicons name="arrow-back" size={24} color="#F8FAFC" onPress={() => navigation.goBack()} />
          <Text style={styles.headerTitle}>3D Digital Twin</Text>
        </View>
        <View style={styles.headerRight}>
          {pendingChanges && (
            <Animated.View
              style={[styles.syncBadge, { opacity: pendingChanges ? 1 : 0 }]}
            >
              <Text style={styles.syncText}>Syncing...</Text>
            </Animated.View>
          )}
        </View>
      </View>

      {(selectedObjectId || selectedObjectType) && (
        <View style={styles.infoPanel}>
          {selectedObject && (
            <View>
              <Text style={styles.infoTitle}>
                {getObjectTypeLabel(selectedObjectType)} {selectedObject.label || selectedObject.id}
              </Text>
              <Text style={styles.infoSubtitle}>
                Type: {selectedObjectType} • Position: ({selectedObject.transform?.position?.x?.toFixed(1) || 0}, {selectedObject.transform?.position?.y?.toFixed(1) || 0}, {selectedObject.transform?.position?.z?.toFixed(1) || 0})
              </Text>
              <View style={styles.infoActions}>
                <TouchableOpacity style={styles.infoBtn} onPress={() => handleObjectAction('properties')}>
                  <Ionicons name="settings" size={18} color="#38BDF8" />
                  <Text style={styles.infoBtnText}>Properties</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.infoBtn} onPress={() => handleObjectAction('duplicate')}>
                  <Ionicons name="copy" size={18} color="#F59E0B" />
                  <Text style={styles.infoBtnText}>Duplicate</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.infoBtn, styles.infoBtnDanger]} onPress={() => handleObjectAction('delete')}>
                  <Ionicons name="trash" size={18} color="#EF4444" />
                  <Text style={[styles.infoBtnText, { color: '#EF4444' }]}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      )}

      <View style={styles.toolbar}>
        <TouchableOpacity
          style={[styles.toolBtn, activeFloor && styles.toolBtnEnabled]}
          onPress={() => activeFloor && setShowAddRoomModal(true)}
          disabled={!activeFloor}
        >
          <Ionicons name="add" size={24} color="#38BDF8" />
          <Text style={styles.toolBtnText}>Add Room</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.toolBtn} onPress={() => refresh()}>
          <Ionicons name="refresh" size={24} color="#94A3B8" />
          <Text style={styles.toolBtnText}>Refresh</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.toolBtn} onPress={() => { /* Reset camera - TODO */ }}>
          <Ionicons name="home" size={24} color="#94A3B8" />
          <Text style={styles.toolBtnText}>Reset View</Text>
        </TouchableOpacity>
      </View>

      <AddRoomModal
        visible={showAddRoomModal}
        onClose={() => setShowAddRoomModal(false)}
        onSubmit={handleAddRoom}
      />

      {toast && (
        <Animated.View style={styles.toast}>
          <Text style={styles.toastText}>{toast}</Text>
        </Animated.View>
      )}
    </SafeAreaView>
  );
};

function findObjectById(config: any, id: string): any {
  const search = (obj: any): any => {
    if (obj.id === id) return obj;
    if (obj.children) {
      for (const child of obj.children) {
        const found = search(child);
        if (found) return found;
      }
    }
    return null;
  };

  let result = search(config.building);
  if (result) return result;

  for (const floor of config.floors || []) {
    result = search(floor);
    if (result) return result;
    for (const room of floor.rooms || []) {
      result = search(room);
      if (result) return result;
    }
    for (const obj of [...(floor.walls || []), ...(floor.doors || []), ...(floor.windows || []), ...(floor.corridors || []), ...(floor.stairs || []), ...(floor.lifts || []), ...(floor.balconies || []), ...(floor.commonAreas || [])]) {
      result = search(obj);
      if (result) return result;
    }
  }
  for (const obj of config.globalObjects || []) {
    result = search(obj);
    if (result) return result;
  }
  return null;
}

function getObjectTypeLabel(type: SpatialObjectType | null): string {
  const labels: Record<string, string> = {
    BUILDING: 'Building',
    FLOOR: 'Floor',
    ROOM: 'Room',
    SEAT: 'Bed',
    WALL: 'Wall',
    DOOR: 'Door',
    WINDOW: 'Window',
    CORRIDOR: 'Corridor',
    STAIR: 'Stair',
    LIFT: 'Lift',
    BALCONY: 'Balcony',
    COMMON_AREA: 'Common Area',
  };
  return labels[type || ''] || 'Object';
}

export default DigitalTwinEditorScreen;