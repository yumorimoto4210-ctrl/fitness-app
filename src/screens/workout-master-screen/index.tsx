import { Stack } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
// ★修正: FlatList の代わりに SectionList をインポートします
import { Alert, SectionList, Text, TouchableOpacity, View } from "react-native";
import WorkoutMasterModal from "../../components/workout-master-modal";
import { ExercisePart, ExerciseType } from "../../database/schema";
import {
  WorkoutMaster,
  WorkoutMasterService,
} from "../../services/workout-master-service";
import { styles } from "./styles";

export default function WorkoutMasterScreen() {
  const [workoutList, setWorkoutList] = useState<WorkoutMaster[]>([]);

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [editingId, setEditingId] = useState<number | null>(null);

  const [inputName, setInputName] = useState("");
  const [inputType, setInputType] = useState<ExerciseType>("weight");
  const [inputPart, setInputPart] = useState<ExercisePart>("chest");

  const partMap: Record<ExercisePart, string> = {
    chest: "胸",
    back: "背",
    leg: "脚",
    shoulder: "肩",
    arm: "腕",
    other: "その他",
  };

  // ★追加: グループ化して表示する際の「部位の順番」を定義します
  const partOrder: ExercisePart[] = [
    "chest",
    "back",
    "leg",
    "shoulder",
    "arm",
    "other",
  ];

  useEffect(() => {
    loadWorkouts();
  }, []);

  const loadWorkouts = async () => {
    try {
      const data = await WorkoutMasterService.getAllWorkouts();
      setWorkoutList(data);
    } catch (error: unknown) {
      Alert.alert("エラー", "種目リストの読み込みに失敗しました");
    }
  };

  const groupedWorkouts = useMemo(() => {
    const sections = partOrder.map((part) => {
      // 1. 部位ごとに種目を抽出
      const items = workoutList.filter((w) => w.part === part);
      // 2. その部位の中で「ウェイト種目が先、自重種目が後」になるようにソート
      items.sort((a, b) => {
        if (a.type !== b.type) {
          return a.type === "weight" ? -1 : 1;
        }
        // 同じタイプなら登録順（ID順）または名前順
        return a.id - b.id;
      });
      return {
        title: partMap[part],
        data: items,
      };
    });
    // 登録が1つもない部位（空のグループ）は非表示にする
    return sections.filter((section) => section.data.length > 0);
  }, [workoutList]);

  const openAddModal = () => {
    setModalMode("add");
    setEditingId(null);
    setInputName("");
    setInputType("weight");
    setInputPart("chest");
    setIsModalVisible(true);
  };

  const openEditModal = (item: WorkoutMaster) => {
    setModalMode("edit");
    setEditingId(item.id);
    setInputName(item.name);
    setInputType(item.type);
    setInputPart(item.part);
    setIsModalVisible(true);
  };

  const handleSave = async () => {
    if (!inputName.trim()) {
      Alert.alert("入力エラー", "種目名を入力してください");
      return;
    }

    try {
      if (modalMode === "add") {
        await WorkoutMasterService.addWorkout(
          inputName.trim(),
          inputType,
          inputPart,
        );
      } else if (modalMode === "edit" && editingId !== null) {
        await WorkoutMasterService.updateWorkout(
          editingId,
          inputName.trim(),
          inputType,
          inputPart,
        );
      }
      setIsModalVisible(false);
      loadWorkouts();
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : String(error);
      Alert.alert("エラー", errMsg);
    }
  };

  const handleDelete = (id: number, name: string) => {
    Alert.alert(
      "種目の削除",
      `${name}を削除しますか？\n※関連する過去のトレーニング記録もすべて削除されます！`,
      [
        { text: "キャンセル", style: "cancel" },
        {
          text: "削除する",
          style: "destructive",
          onPress: async () => {
            try {
              await WorkoutMasterService.deleteWorkout(id);
              loadWorkouts();
            } catch (error: unknown) {
              Alert.alert("エラー", "削除に失敗しました");
            }
          },
        },
      ],
    );
  };

  const renderItem = ({ item }: { item: WorkoutMaster }) => (
    <View style={styles.listItem}>
      <View style={styles.itemInfo}>
        <Text style={styles.itemName}>{item.name}</Text>
        <View style={styles.badgeContainer}>
          <Text
            style={[
              styles.badge,
              item.type === "weight"
                ? styles.badgeWeight
                : styles.badgeBodyweight,
            ]}
          >
            {item.type === "weight" ? "ウェイト" : "自重"}
          </Text>
          <Text style={styles.badgePart}>{partMap[item.part]}</Text>
        </View>
      </View>

      <View style={styles.actionButtons}>
        <TouchableOpacity
          onPress={() => openEditModal(item)}
          style={styles.editButton}
        >
          <Text style={styles.editButtonText}>編集</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => handleDelete(item.id, item.name)}
          style={styles.deleteButton}
        >
          <Text style={styles.deleteButtonText}>削除</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: "種目管理" }} />
      <TouchableOpacity style={styles.triggerAddButton} onPress={openAddModal}>
        <Text style={styles.triggerAddButtonText}>＋ 新しい種目を追加</Text>
      </TouchableOpacity>
      <SectionList
        sections={groupedWorkouts}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        renderSectionHeader={({ section: { title } }) => (
          <View
            style={{
              backgroundColor: "#f8fafc",
              paddingVertical: 8,
              paddingHorizontal: 12,
              borderBottomWidth: 1,
              borderBottomColor: "#e2e8f0",
              marginTop: 8,
            }}
          >
            <Text
              style={{ fontSize: 14, fontWeight: "bold", color: "#64748b" }}
            >
              ■ {title}
            </Text>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>種目が登録されていません</Text>
        }
        contentContainerStyle={styles.listContent}
        stickySectionHeadersEnabled={false}
      />

      <WorkoutMasterModal
        visible={isModalVisible}
        mode={modalMode}
        name={inputName}
        onNameChange={setInputName}
        type={inputType}
        onTypeChange={setInputType}
        part={inputPart}
        onPartChange={setInputPart}
        onClose={() => setIsModalVisible(false)}
        onSave={handleSave}
      />
    </View>
  );
}
