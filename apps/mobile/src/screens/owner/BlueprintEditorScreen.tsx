import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  Animated,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
} from 'react-native';
import { FloorCanvas } from '../../components/blueprint/FloorCanvas';
import { useBlueprint } from '../../hooks/useBlueprint';
import { BlueprintData, BlueprintFloor, BlueprintRoom, SeatStatus, RoomType } from '@findable/shared-types';
import { usePgStore } from '../../state/usePgStore';
import { Ionicons } from '@expo/vector-icons';

// Styles defined first to avoid TypeScript inference issues
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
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
  floorSelectorContainer: { paddingHorizontal: 16, paddingBottom: 8 },
  sectionLabel: { color: '#64748B', fontSize: 11, fontWeight: '600', textTransform: 'uppercase', marginBottom: 8, letterSpacing: 0.5 },
  floorSelectorScroll: { gap: 8 },
  floorChip: { paddingHorizontal: 16, paddingVertical: 8, backgroundColor: '#1E293B', borderRadius: 20, borderWidth: 1, borderColor: '#334155' },
  floorChipActive: { backgroundColor: '#0284C7', borderColor: '#0284C7' },
  floorChipText: { color: '#94A3B8', fontWeight: '600', fontSize: 13 },
  floorChipTextActive: { color: '#FFFFFF' },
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
  zoomControls: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  zoomBtn: { width: 36, height: 36, borderRadius: 8, backgroundColor: '#0F172A', borderWidth: 1, borderColor: '#334155', alignItems: 'center', justifyContent: 'center' },
  zoomLevel: { color: '#F8FAFC', fontWeight: '600', fontSize: 13, minWidth: 44, textAlign: 'center' },
  toast: { position: 'absolute', bottom: 100, left: 16, right: 16, backgroundColor: '#1E293B', borderWidth: 1, borderColor: '#334155', borderRadius: 8, padding: 14 },
  toastText: { color: '#F8FAFC', fontSize: 13, textAlign: 'center' },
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
});

interface AddRoomModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (data: { x: number; y: number; w: number; h: number; roomType: RoomType; gender: string }) => void;
}

const AddRoomModal: React.FC<AddRoomModalProps> = ({ visible, onClose, onSubmit }) => {
  const [roomType, setRoomType] = useState<RoomType>(RoomType.SINGLE);
  const [gender, setGender] = useState('BOYS');
  const [width, setWidth] = useState('160');
  const [height, setHeight] = useState('120');

  const handleSubmit = () => {
    onSubmit({
      x: 50,
      y: 50,
      w: parseInt(width) || 160,
      h: parseInt(height) || 120,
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
                <Text style={styles.fieldLabel}>Width</Text>
                <TextInput
                  style={styles.input}
                  value={width}
                  onChangeText={setWidth}
                  keyboardType="numeric"
                  placeholder="160"
                />
              </View>
              <View style={[styles.field, styles.fieldRowItem]}>
                <Text style={styles.fieldLabel}>Height</Text>
                <TextInput
                  style={styles.input}
                  value={height}
                  onChangeText={setHeight}
                  keyboardType="numeric"
                  placeholder="120"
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

export const BlueprintEditorScreen = ({ navigation, route }: any) => {
  const pgId = route.params?.pgId;
  const { activePg, setActivePg, setActiveBlueprint } = usePgStore();
  const targetPgId = pgId || activePg?.id;

  const {
    blueprint,
    activeFloorId,
    setActiveFloorId,
    loading,
    error,
    refresh,
    updateRoomPosition,
    updateSeatPosition,
    updateSeatStatus,
    updateSeatPublic,
    addRoom,
    addSeat,
    deleteRoom,
    deleteSeat,
    pendingChanges,
  } = useBlueprint(targetPgId);

  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [selectedSeatId, setSelectedSeatId] = useState<string | null>(null);
  const [showAddRoomModal, setShowAddRoomModal] = useState(false);
  const [scale, setScale] = useState(1);
  const [translate, setTranslate] = useState({ x: 0, y: 0 });
  const [toast, setToast] = useState<string | null>(null);
  const [seatActionSheet, setSeatActionSheet] = useState<{ seatId: string; seat: any } | null>(null);

  useEffect(() => {
    if (targetPgId && targetPgId !== activePg?.id) {
      setActivePg({ id: targetPgId } as any);
    }
  }, [targetPgId, activePg?.id, setActivePg]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 3000);
  }, []);

  const handleAddRoom = useCallback(async (data: { x: number; y: number; w: number; h: number; roomType: RoomType; gender: string }) => {
    try {
      await addRoom(activeFloorId!, { ...data, label: `R${Date.now().toString(36).toUpperCase()}`, floorId: activeFloorId! });
      showToast('Room added successfully');
    } catch (e: any) {
      showToast(e.message || 'Failed to add room');
    }
  }, [activeFloorId, addRoom, showToast]);

  const handleAddSeat = useCallback(async (roomId: string, x: number, y: number) => {
    try {
      await addSeat(roomId, { x, y, status: SeatStatus.VACANT, public: true, label: 'A' });
      showToast('Bed added');
    } catch (e: any) {
      showToast(e.message || 'Failed to add bed');
    }
  }, [addSeat, showToast]);

  const handleRoomPress = useCallback((roomId: string) => {
    setSelectedRoomId(roomId);
    setSelectedSeatId(null);
  }, []);

  const handleRoomLongPress = useCallback((room: BlueprintRoom) => {
    Alert.alert(
      'Room Actions',
      'What would you like to do?',
      [
        { text: 'Add Bed', onPress: () => handleAddSeat(room.id, room.x + room.w / 2, room.y + room.h / 2) },
        { text: 'Delete Room', style: 'destructive', onPress: () => deleteRoom(room.id) },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  }, [deleteRoom, handleAddSeat]);

  const handleSeatPress = useCallback((seatId: string) => {
    setSelectedSeatId(seatId);
    setSelectedRoomId(null);
  }, []);

  const handleSeatLongPress = useCallback((seatId: string) => {
    const seat = blueprint?.floors.flatMap(f => f.rooms.flatMap(r => r.seats)).find(s => s.id === seatId);
    if (seat) setSeatActionSheet({ seatId, seat });
  }, [blueprint]);

  const handleSeatAction = useCallback(async (action: 'status' | 'public' | 'delete') => {
    if (!seatActionSheet) return;
    const { seatId, seat } = seatActionSheet;
    setSeatActionSheet(null);

    try {
      if (action === 'status') {
        const statuses = [SeatStatus.VACANT, SeatStatus.OCCUPIED, SeatStatus.RESERVED];
        const currentIndex = statuses.indexOf(seat.status);
        const nextStatus = statuses[(currentIndex + 1) % statuses.length];
        await updateSeatStatus(seatId, nextStatus);
        showToast(`Status: ${nextStatus}`);
      } else if (action === 'public') {
        await updateSeatPublic(seatId, !seat.public);
        showToast(`Public listing: ${!seat.public ? 'ON' : 'OFF'}`);
      } else if (action === 'delete') {
        Alert.alert('Delete Bed', 'Are you sure?', [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Delete', style: 'destructive', onPress: () => deleteSeat(seatId) },
        ]);
      }
    } catch (e: any) {
      showToast(e.message || 'Action failed');
    }
  }, [seatActionSheet, updateSeatStatus, updateSeatPublic, deleteSeat, showToast]);

  const renderSelectedSeatInfo = () => {
    const seat = blueprint?.floors.flatMap(f => f.rooms.flatMap(r => r.seats)).find(s => s.id === selectedSeatId);
    if (!seat) return null;
    return (
      <View>
        <Text style={styles.infoTitle}>Bed {seat.label}</Text>
        <Text style={styles.infoSubtitle}>{getStatusLabel(seat.status)} • {seat.public ? 'Public' : 'Private'}</Text>
        <View style={styles.infoActions}>
          <TouchableOpacity style={styles.infoBtn} onPress={() => handleSeatAction('status')}>
            <Ionicons name="swap-horizontal" size={18} color="#F59E0B" />
            <Text style={styles.infoBtnText}>Change Status</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.infoBtn} onPress={() => handleSeatAction('public')}>
            <Ionicons name={seat.public ? 'eye-off' : 'eye'} size={18} color="#0284C7" />
            <Text style={styles.infoBtnText}>{seat.public ? 'Hide' : 'Show'} in Discovery</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.infoBtn, styles.infoBtnDanger]} onPress={() => handleSeatAction('delete')}>
            <Ionicons name="trash" size={18} color="#EF4444" />
            <Text style={[styles.infoBtnText, { color: '#EF4444' }]}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const activeFloor = blueprint?.floors.find(f => f.floor_id === activeFloorId);
  const floorOptions = blueprint?.floors.map(f => ({ label: f.label || `Floor ${f.floor_number}`, value: f.floor_id })) || [];

  if (!targetPgId) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.emptyTitle}>No PG Selected</Text>
        <Text style={styles.emptySubtitle}>Select a PG from the dashboard to edit its blueprint</Text>
      </SafeAreaView>
    );
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading blueprint...</Text>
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

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Ionicons name="arrow-back" size={24} color="#F8FAFC" onPress={() => navigation.goBack()} />
          <Text style={styles.headerTitle}>Blueprint Editor</Text>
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

      {/* Floor Selector */}
      <View style={styles.floorSelectorContainer}>
        <Text style={styles.sectionLabel}>FLOOR</Text>
        <ScrollView horizontal={true} showsHorizontalScrollIndicator={false} style={styles.floorSelectorScroll}>
          {floorOptions.map((opt) => (
            <TouchableOpacity
              key={opt.value}
              style={[
                styles.floorChip,
                activeFloorId === opt.value && styles.floorChipActive,
              ]}
              onPress={() => setActiveFloorId(opt.value)}
            >
              <Text style={[
                styles.floorChipText,
                activeFloorId === opt.value && styles.floorChipTextActive,
              ]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Canvas */}
      {activeFloor && (
        <FloorCanvas
          floor={activeFloor}
          scale={scale}
          translateX={translate.x}
          translateY={translate.y}
          onScaleChange={setScale}
          onTranslateChange={(x, y) => setTranslate({ x, y })}
          onRoomDrag={updateRoomPosition}
          onSeatDrag={updateSeatPosition}
          onRoomSelect={handleRoomPress}
          onSeatSelect={handleSeatPress}
          selectedRoomId={selectedRoomId}
          selectedSeatId={selectedSeatId}
          readOnly={false}
        />
      )}

      {/* Room/Seat Info Panel */}
      {(selectedRoomId || selectedSeatId) && (
        <View style={styles.infoPanel}>
          {selectedRoomId && (
            <View>
              <Text style={styles.infoTitle}>Room {activeFloor?.rooms.find(r => r.id === selectedRoomId)?.label}</Text>
              <Text style={styles.infoSubtitle}>
                {activeFloor?.rooms.find(r => r.id === selectedRoomId)?.seats.length || 0} beds
              </Text>
              <View style={styles.infoActions}>
                <TouchableOpacity
                  style={styles.infoBtn}
                  onPress={() => handleAddSeat(selectedRoomId, 0, 0)}
                >
                  <Ionicons name="add" size={18} color="#38BDF8" />
                  <Text style={styles.infoBtnText}>Add Bed</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.infoBtn, styles.infoBtnDanger]}
                  onPress={() => {
                    const room = activeFloor?.rooms.find(r => r.id === selectedRoomId);
                    if (room) handleRoomLongPress(room);
                  }}
                >
                  <Ionicons name="trash" size={18} color="#EF4444" />
                  <Text style={[styles.infoBtnText, { color: '#EF4444' }]}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {selectedSeatId && !selectedRoomId && renderSelectedSeatInfo()}
        </View>
      )}

      {/* Toolbar */}
      <View style={styles.toolbar}>
        <TouchableOpacity
          style={[styles.toolBtn, activeFloor && styles.toolBtnEnabled]}
          onPress={() => activeFloor && setShowAddRoomModal(true)}
          disabled={!activeFloor}
        >
          <Ionicons name="add" size={24} color="#38BDF8" />
          <Text style={styles.toolBtnText}>Add Room</Text>
        </TouchableOpacity>

        <View style={styles.zoomControls}>
          <TouchableOpacity style={styles.zoomBtn} onPress={() => setScale(Math.min(2, scale + 0.2))}>
            <Ionicons name="add" size={20} color="#F8FAFC" />
          </TouchableOpacity>
          <Text style={styles.zoomLevel}>{Math.round(scale * 100)}%</Text>
          <TouchableOpacity style={styles.zoomBtn} onPress={() => setScale(Math.max(0.5, scale - 0.2))}>
            <Ionicons name="remove" size={20} color="#F8FAFC" />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.toolBtn} onPress={() => { setScale(1); setTranslate({ x: 0, y: 0 }); }}>
          <Ionicons name="resize" size={24} color="#94A3B8" />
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

      {seatActionSheet && (
        <Modal visible animationType="slide" transparent={true} onRequestClose={() => setSeatActionSheet(null)}>
          <View style={styles.actionSheetOverlay}>
            <View style={styles.actionSheet}>
              <View style={styles.actionSheetHandle} />
              <Text style={styles.actionSheetTitle}>Bed {seatActionSheet.seat.label}</Text>
              <TouchableOpacity style={styles.actionSheetItem} onPress={() => handleSeatAction('status')}>
                <Ionicons name="swap-horizontal" size={22} color="#F59E0B" />
                <Text style={styles.actionSheetItemText}>Change Status ({seatActionSheet.seat.status})</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionSheetItem} onPress={() => handleSeatAction('public')}>
                <Ionicons name={seatActionSheet.seat.public ? 'eye-off' : 'eye'} size={22} color="#0284C7" />
                <Text style={styles.actionSheetItemText}>{seatActionSheet.seat.public ? 'Hide from Discovery' : 'Show in Discovery'}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionSheetItem, styles.actionSheetItemDanger]} onPress={() => handleSeatAction('delete')}>
                <Ionicons name="trash" size={22} color="#EF4444" />
                <Text style={styles.actionSheetItemTextDanger}>Delete Bed</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionSheetCancel} onPress={() => setSeatActionSheet(null)}>
                <Text style={styles.actionSheetCancelText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}
    </SafeAreaView>
  );
};

const getStatusLabel = (status: SeatStatus) => {
  switch (status) {
    case SeatStatus.VACANT: return 'VACANT';
    case SeatStatus.OCCUPIED: return 'OCCUPIED';
    case SeatStatus.RESERVED: return 'RESERVED';
    default: return 'UNKNOWN';
  }
};

export default BlueprintEditorScreen;