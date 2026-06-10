import { Stack, useFocusEffect, useLocalSearchParams } from "expo-router";
import React, { useCallback, useMemo, useRef, useState } from "react";
import {
  Alert,
  FlatList,
  Keyboard,
  Modal,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import {
  WorkoutMaster,
  WorkoutMasterService,
} from "../../services/workout-master-service";
import { WorkoutRecordService } from "../../services/workout-record-service";
import {
  GroupedWorkoutRecord,
  PreviousMaxRecord,
  WorkoutSetRecord,
} from "../../types/workout-record-types";
import { styles } from "./styles";

export default function WorkoutRecordScreen() {
  const { date } = useLocalSearchParams<{ date: string }>();
  const flatListRef = useRef<FlatList>(null);
  const [records, setRecords] = useState<WorkoutSetRecord[]>([]);
  const [exerciseList, setExerciseList] = useState<WorkoutMaster[]>([]);

  const [selectedExercise, setSelectedExercise] =
    useState<WorkoutMaster | null>(null);
  const [weightInput, setWeightInput] = useState("");
  const [repsInput, setRepsInput] = useState("");

  const [previousMaxMap, setPreviousMaxMap] = useState<
    Record<number, PreviousMaxRecord>
  >({});

  const [isExerciseModalVisible, setIsExerciseModalVisible] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (date) {
        loadData();
      }
    }, [date]),
  );

  const loadData = async () => {
    try {
      const fetchedExercises = await WorkoutMasterService.getAllWorkouts();
      setExerciseList(fetchedExercises);
    } catch (error) {
      Alert.alert("エラー", "種目マスタの読み込みに失敗しました");
      return;
    }

    try {
      if (date) {
        const fetchedRecords = (await WorkoutRecordService.getRecordsByDate(
          date,
        )) as WorkoutSetRecord[];

        setRecords(fetchedRecords);

        const uniqueExerciseIds = Array.from(
          new Set(fetchedRecords.map((r) => r.exerciseId)),
        );
        const maxMap: Record<number, PreviousMaxRecord> = {};

        for (const exId of uniqueExerciseIds) {
          const maxRecord = await WorkoutRecordService.getPreviousMaxLoad(
            exId,
            date,
          );
          if (maxRecord) {
            maxMap[exId] = maxRecord as PreviousMaxRecord;
          }
        }
        setPreviousMaxMap(maxMap);
      }
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : String(error);
      Alert.alert("DBエラー", `記録の読み込みに失敗しました:\n${errMsg}`);
    }
  };

  const groupedRecords = useMemo(() => {
    const groups: GroupedWorkoutRecord[] = [];

    records.forEach((record) => {
      let group = groups.find((g) => g.exerciseId === record.exerciseId);

      if (!group) {
        group = {
          exerciseId: record.exerciseId,
          exerciseName: record.exerciseName,
          exerciseType: record.exerciseType,
          sets: [],
        };
        groups.push(group);
      }

      group.sets.push(record);
    });

    return groups;
  }, [records]);

  const handleSelectExercise = (exercise: WorkoutMaster) => {
    setSelectedExercise(exercise);
    setIsExerciseModalVisible(false);
    setWeightInput("");
    setRepsInput("");
  };

  const handleSaveSet = async () => {
    if (!selectedExercise) {
      Alert.alert("エラー", "種目を選択してください");
      return;
    }

    let rawWeight = weightInput;
    if (rawWeight.trim() === "" && selectedExercise.type === "bodyweight") {
      rawWeight = "0";
    }

    const weightNum = parseFloat(rawWeight);
    const repsNum = parseInt(repsInput, 10);

    if (isNaN(weightNum) || isNaN(repsNum)) {
      Alert.alert(
        "入力エラー",
        "重量(加重)と回数は正しい数値を入力してください",
      );
      return;
    }

    try {
      await WorkoutRecordService.addSet(
        date as string,
        selectedExercise.id,
        weightNum,
        repsNum,
      );
      setRepsInput("");
      loadData();
      Keyboard.dismiss();
    } catch (error: unknown) {
      Alert.alert("エラー", "保存に失敗しました");
    }
  };

  const handleDeleteSet = (id: number) => {
    Alert.alert("確認", "このセットを削除しますか？", [
      { text: "キャンセル", style: "cancel" },
      {
        text: "削除",
        style: "destructive",
        onPress: async () => {
          await WorkoutRecordService.deleteSet(id);
          loadData();
        },
      },
    ]);
  };

  const isBodyweight = selectedExercise?.type === "bodyweight";

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: `${date} の記録` }} />

      <View style={styles.inputCard}>
        <Text style={styles.sectionTitle}>セットを追加</Text>

        <TouchableOpacity
          style={styles.exerciseSelector}
          onPress={() => setIsExerciseModalVisible(true)}
        >
          <Text style={styles.exerciseSelectorText}>
            {selectedExercise
              ? selectedExercise.name
              : "種目を選択してください"}
          </Text>
          <Text style={styles.dropdownIcon}>▼</Text>
        </TouchableOpacity>

        <View style={styles.row}>
          <View style={styles.inputWrap}>
            <Text style={styles.inputLabel}>
              {isBodyweight ? "加重 (kg)" : "重量 (kg)"}
            </Text>
            <TextInput
              style={styles.input}
              value={weightInput}
              onChangeText={setWeightInput}
              keyboardType="numeric"
              placeholder="0"
            />
          </View>
          <Text style={styles.crossIcon}>×</Text>
          <View style={styles.inputWrap}>
            <Text style={styles.inputLabel}>回数 (reps)</Text>
            <TextInput
              style={styles.input}
              value={repsInput}
              onChangeText={setRepsInput}
              keyboardType="numeric"
              placeholder="0"
            />
          </View>
        </View>

        <TouchableOpacity style={styles.saveButton} onPress={handleSaveSet}>
          <Text style={styles.saveButtonText}>セットを保存</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.listTitle}>トレーニング記録</Text>

      <FlatList
        ref={flatListRef}
        onContentSizeChange={() => {
          flatListRef.current?.scrollToEnd({ animated: true });
        }}
        data={groupedRecords}
        keyExtractor={(item) => item.exerciseId.toString()}
        ListEmptyComponent={
          <Text style={styles.emptyText}>まだ記録がありません</Text>
        }
        contentContainerStyle={{ paddingBottom: 30 }}
        renderItem={({ item: group }) => {
          const pastMax = previousMaxMap[group.exerciseId];
          const isGroupBodyweight = group.exerciseType === "bodyweight";
          // 過去の体重を逆算する
          let pastBodyWeight = 0;
          if (pastMax && pastMax.reps > 0 && isGroupBodyweight) {
            const totalWeightPerRep = pastMax.calculatedLoad / pastMax.reps;
            pastBodyWeight = totalWeightPerRep - pastMax.weightValue;
          }
          // 小数点以下の計算誤差を防ぐために四捨五入
          const formattedBodyWeight = Math.round(pastBodyWeight * 100) / 100;

          return (
            <View style={styles.groupCard}>
              <Text style={styles.groupHeaderTitle}>{group.exerciseName}</Text>

              {pastMax && (
                <Text style={styles.groupPreviousMaxText}>
                  {isGroupBodyweight
                    ? // 自重種目の場合: (体重 ＋ 加重) × 回数 の表記にする
                      `過去の最高負荷: ${pastMax.calculatedLoad}kg (${formattedBodyWeight}kg ＋ ${pastMax.weightValue}kg) × ${pastMax.reps}回`
                    : // 通常種目の場合
                      `過去の最高負荷: ${pastMax.calculatedLoad}kg (${pastMax.weightValue}kg × ${pastMax.reps}回)`}
                </Text>
              )}

              {group.sets.map((set: WorkoutSetRecord, index: number) => {
                const isNewRecord =
                  pastMax && set.calculatedLoad > pastMax.calculatedLoad;

                return (
                  <View
                    key={set.id.toString()}
                    style={[
                      styles.setItem,
                      isNewRecord && styles.setItemNewRecord,
                    ]}
                  >
                    <View style={styles.setInfo}>
                      <Text style={styles.setIndex}>{index + 1}</Text>
                      <Text style={styles.setDetail}>
                        {set.exerciseType === "bodyweight" &&
                        set.weightValue === 0
                          ? `自重 × ${set.reps} 回`
                          : `${set.weightValue} kg × ${set.reps} 回`}
                      </Text>
                      {isNewRecord && (
                        <Text style={styles.newRecordBadge}>PR!</Text>
                      )}
                    </View>

                    <TouchableOpacity
                      onPress={() => handleDeleteSet(set.id)}
                      style={styles.deleteButton}
                    >
                      <Text style={styles.deleteButtonText}>削除</Text>
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>
          );
        }}
      />

      <Modal
        visible={isExerciseModalVisible}
        animationType="slide"
        transparent={true}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>種目を選択</Text>
            <FlatList
              data={exerciseList}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalItem}
                  onPress={() => handleSelectExercise(item)}
                >
                  <Text style={styles.modalItemText}>{item.name}</Text>
                </TouchableOpacity>
              )}
            />
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setIsExerciseModalVisible(false)}
            >
              <Text style={styles.modalCloseButtonText}>閉じる</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}
