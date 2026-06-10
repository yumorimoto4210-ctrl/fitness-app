import { useRouter } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface ActionButtonsProps {
  selectedDate: string;
  onOpenWeightModal: () => void;
}

export default function ActionButtons({
  selectedDate,
  onOpenWeightModal,
}: ActionButtonsProps) {
  const router = useRouter();

  return (
    <View style={styles.actionContainer}>
      <Text style={styles.dateText}>{selectedDate} の記録</Text>
      <View style={styles.buttonGrid}>
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.button, styles.weightButton]}
            onPress={onOpenWeightModal}
          >
            <Text style={styles.buttonText}>体重を記録</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, styles.workoutButton]}
            onPress={() =>
              router.push(`/workout-record?date=${selectedDate}` as any)
            }
          >
            <Text style={styles.buttonText}>トレーニング記録</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.button, styles.graphButton]}
            onPress={() => router.push("/weight-graph" as any)}
          >
            <Text style={styles.buttonText}>体重グラフ表示</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, styles.masterButton]}
            onPress={() => router.push("/workout-master" as any)}
          >
            <Text style={styles.buttonText}>種目管理</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  actionContainer: { padding: 20, marginTop: 10 },
  dateText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 15,
  },
  buttonGrid: { gap: 10 },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  button: {
    flex: 1,
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginHorizontal: 5,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  weightButton: { backgroundColor: "#10b981" },
  workoutButton: { backgroundColor: "#ef4444" },
  graphButton: { backgroundColor: "#2563eb" },
  masterButton: { backgroundColor: "#64748b" },
  buttonText: { color: "#ffffff", fontWeight: "bold", fontSize: 14 },
});
