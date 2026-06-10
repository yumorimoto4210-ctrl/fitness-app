// components/weight-record-modal/index.tsx
import React, { useRef } from "react";
import {
  Keyboard,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";

interface WeightRecordModalProps {
  visible: boolean;
  date: string;
  weightInput: string;
  onWeightInputChange: (text: string) => void;
  onClose: () => void;
  onSave: () => void;
  onDelete?: () => void;
  hasExistingRecord: boolean; // 親から受け取る
}

export default function WeightRecordModal({
  visible,
  date,
  weightInput,
  onWeightInputChange,
  onClose,
  onSave,
  onDelete,
  hasExistingRecord,
}: WeightRecordModalProps) {
  const inputRef = useRef<TextInput>(null);

  const handleTextChange = (text: string) => {
    let cleaned = text.replace(/[^0-9.]/g, "");

    if (cleaned.includes(".")) {
      const parts = cleaned.split(".");
      if (parts[0].length > 3) parts[0] = parts[0].slice(0, 3);
      if (parts[1] && parts[1].length > 2) parts[1] = parts[1].slice(0, 2);
      onWeightInputChange(parts.join("."));
      return;
    }

    const len = cleaned.length;

    if (len >= 2) {
      const firstTwo = parseInt(cleaned.slice(0, 2), 10);

      if (firstTwo >= 20) {
        if (len === 3) {
          cleaned = `${cleaned.slice(0, 2)}.${cleaned.slice(2)}`;
        } else if (len > 3) {
          cleaned = `${cleaned.slice(0, 2)}.${cleaned.slice(2, 4)}`;
        }
      } else {
        if (len === 4) {
          cleaned = `${cleaned.slice(0, 3)}.${cleaned.slice(3)}`;
        } else if (len > 4) {
          cleaned = `${cleaned.slice(0, 3)}.${cleaned.slice(3, 5)}`;
        }
      }
    }

    onWeightInputChange(cleaned);
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      onShow={() => {
        setTimeout(() => {
          inputRef.current?.focus();
        }, 100);
      }}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{date} の体重</Text>

            <View style={styles.inputContainer}>
              <TextInput
                ref={inputRef}
                style={styles.input}
                value={weightInput}
                onChangeText={handleTextChange}
                keyboardType="numeric"
                placeholder="0.0"
                maxLength={6}
              />
              <Text style={styles.unitText}>kg</Text>
            </View>

            {/* メインのアクションボタン（横並び） */}
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={onClose}
              >
                <Text style={styles.cancelButtonText}>キャンセル</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.saveButton]}
                onPress={onSave}
              >
                <Text style={styles.saveButtonText}>保存</Text>
              </TouchableOpacity>
            </View>

            {/* ★修正: 削除ボタン */}
            {/* デザインを揃えるため、横並びボタンの下に、同じ幅の赤い四角いボタンを配置する */}
            {hasExistingRecord && onDelete && (
              <View style={styles.deleteButtonContainer}>
                <TouchableOpacity
                  style={[styles.button, styles.deleteButton]}
                  onPress={onDelete}
                >
                  <Text style={styles.deleteButtonText}>
                    この記録を削除する
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </TouchableWithoutFeedback>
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
    borderRadius: 16,
    padding: 25,
    width: "80%",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 20,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 2,
    borderBottomColor: "#10b981",
    marginBottom: 25,
    paddingHorizontal: 10,
  },
  input: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#0f172a",
    textAlign: "right",
    width: 120,
    paddingVertical: 5,
  },
  unitText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#64748b",
    marginLeft: 10,
    paddingBottom: 5,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    gap: 12,
  },
  // ★共通スタイル: 四角い色付きボタンの基本設定
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center", // 上下中央に追加
  },
  cancelButton: {
    backgroundColor: "#f1f5f9",
  },
  cancelButtonText: {
    color: "#475569",
    fontWeight: "bold",
  },
  saveButton: {
    backgroundColor: "#10b981",
  },
  saveButtonText: {
    color: "#ffffff",
    fontWeight: "bold",
  },

  // ★修正: 削除ボタン用のスタイル群
  // 削除ボタン用のコンテナ（キャンセル・保存ボタンとの隙間を管理）
  deleteButtonContainer: {
    width: "100%", // 親（modalContent）いっぱいに広げる
    marginTop: 15, // 上のボタンとの隙間
    flexDirection: "row", // styles.button 内の flex: 1 を効かせるために必要
  },
  // 削除ボタン専用の警告色（赤）
  deleteButton: {
    backgroundColor: "#ef4444",
  },
  // 削除ボタンの文字色（白、太字）
  deleteButtonText: {
    color: "#ffffff",
    fontWeight: "bold",
  },
});
