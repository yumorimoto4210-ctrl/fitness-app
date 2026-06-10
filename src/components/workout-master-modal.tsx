import React from "react";
import {
    Modal,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { ExercisePart, ExerciseType } from "../database/schema";

interface WorkoutMasterModalProps {
  visible: boolean;
  mode: "add" | "edit";
  name: string;
  onNameChange: (text: string) => void;
  type: ExerciseType;
  onTypeChange: (type: ExerciseType) => void;
  part: ExercisePart;
  onPartChange: (part: ExercisePart) => void;
  onClose: () => void;
  onSave: () => void;
}

export default function WorkoutMasterModal({
  visible,
  mode,
  name,
  onNameChange,
  type,
  onTypeChange,
  part,
  onPartChange,
  onClose,
  onSave,
}: WorkoutMasterModalProps) {
  const partMap: Record<ExercisePart, string> = {
    back: "背",
    chest: "胸",
    shoulder: "肩",
    arm: "腕",
    leg: "脚",
    other: "その他",
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>
            {mode === "add" ? "新しい種目を追加" : "種目の編集"}
          </Text>

          <TextInput
            style={styles.input}
            value={name}
            onChangeText={onNameChange}
            placeholder="種目名 (例: デッドリフト)"
            autoFocus={true}
          />

          <View style={styles.selectorRow}>
            <Text style={styles.selectorLabel}>種別:</Text>
            <TouchableOpacity
              style={[
                styles.selectorButton,
                type === "weight" && styles.selectorActive,
              ]}
              onPress={() => onTypeChange("weight")}
            >
              <Text
                style={
                  type === "weight"
                    ? styles.selectorTextActive
                    : styles.selectorText
                }
              >
                ウェイト
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.selectorButton,
                type === "bodyweight" && styles.selectorActive,
              ]}
              onPress={() => onTypeChange("bodyweight")}
            >
              <Text
                style={
                  type === "bodyweight"
                    ? styles.selectorTextActive
                    : styles.selectorText
                }
              >
                自重
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.selectorRow}>
            <Text style={styles.selectorLabel}>部位:</Text>
            <View style={styles.partWrap}>
              {(Object.keys(partMap) as ExercisePart[]).map((p) => (
                <TouchableOpacity
                  key={p}
                  style={[
                    styles.partButton,
                    part === p && styles.selectorActive,
                  ]}
                  onPress={() => onPartChange(p)}
                >
                  <Text
                    style={
                      part === p
                        ? styles.selectorTextActive
                        : styles.selectorText
                    }
                  >
                    {partMap[p]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.modalButtonRow}>
            <TouchableOpacity
              style={[styles.modalButton, styles.cancelButton]}
              onPress={onClose}
            >
              <Text style={styles.cancelButtonText}>キャンセル</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalButton, styles.saveButton]}
              onPress={onSave}
            >
              <Text style={styles.saveButtonText}>保存する</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#ffffff",
    width: "85%",
    padding: 20,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 20,
    textAlign: "center",
  },
  input: {
    backgroundColor: "#f1f5f9",
    padding: 12,
    borderRadius: 8,
    fontSize: 16,
    marginBottom: 15,
  },
  selectorRow: { flexDirection: "row", alignItems: "center", marginBottom: 15 },
  selectorLabel: { width: 40, fontWeight: "bold", color: "#475569" },
  selectorButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    marginHorizontal: 4,
    borderRadius: 6,
  },
  partWrap: { flex: 1, flexDirection: "row", flexWrap: "wrap" },
  partButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 16,
    margin: 3,
  },
  selectorActive: { backgroundColor: "#2563eb", borderColor: "#2563eb" },
  selectorText: { color: "#475569", fontSize: 13 },
  selectorTextActive: { color: "#fff", fontWeight: "bold", fontSize: 13 },
  modalButtonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginTop: 10,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginHorizontal: 5,
  },
  cancelButton: { backgroundColor: "#f1f5f9" },
  cancelButtonText: { color: "#64748b", fontWeight: "bold", fontSize: 16 },
  saveButton: { backgroundColor: "#2563eb" },
  saveButtonText: { color: "#ffffff", fontWeight: "bold", fontSize: 16 },
});
