import React, { useEffect, useState } from "react";
import { Alert, View } from "react-native";
import ActionButtons from "../../components/action-buttons";
import CustomCalendar from "../../components/custom-calendar";
import WeightRecordModal from "../../components/weight-record-modal";
import { db } from "../../database/client";
import { workoutSets } from "../../database/schema";
import { WeightService } from "../../services/weight-service";
import { getTodayString } from "../../utils/date-formatter";
import { styles } from "./styles";

export default function TopScreen() {
  const today = getTodayString();
  const [selectedDate, setSelectedDate] = useState(today);

  const [weightMap, setWeightMap] = useState<{ [date: string]: number }>({});
  const [workoutDates, setWorkoutDates] = useState<string[]>([]);

  const [isWeightModalVisible, setIsWeightModalVisible] = useState(false);
  const [weightInput, setWeightInput] = useState("");

  useEffect(() => {
    fetchCalendarData();
  }, [selectedDate]);

  const fetchCalendarData = async () => {
    try {
      const wMap = await WeightService.getAllWeights();
      setWeightMap(wMap);

      const workouts = await db
        .select({ date: workoutSets.date })
        .from(workoutSets);
      const uniqueDates = Array.from(new Set(workouts.map((row) => row.date)));
      setWorkoutDates(uniqueDates);
    } catch (error) {
      console.error("カレンダーデータの取得に失敗:", error);
    }
  };

  const openWeightModal = () => {
    const currentWeight = weightMap[selectedDate];
    setWeightInput(currentWeight !== undefined ? currentWeight.toString() : "");
    setIsWeightModalVisible(true);
  };

  const handleSaveWeight = async () => {
    const numWeight = parseFloat(weightInput);
    if (isNaN(numWeight) || numWeight <= 0) {
      Alert.alert("入力エラー", "正しい体重の数値を入力してください。");
      return;
    }
    try {
      await WeightService.saveWeight(selectedDate, numWeight);
      setWeightMap((prev) => ({ ...prev, [selectedDate]: numWeight }));
      setIsWeightModalVisible(false);
    } catch (error) {
      Alert.alert("エラー", "データの保存に失敗しました。");
    }
  };

  const handleDeleteWeight = () => {
    Alert.alert("記録の削除", `${selectedDate}の体重記録を削除しますか？`, [
      { text: "キャンセル", style: "cancel" },
      {
        text: "削除する",
        style: "destructive",
        onPress: async () => {
          try {
            await WeightService.deleteWeight(selectedDate);
            setWeightMap((prev) => {
              const newMap = { ...prev };
              delete newMap[selectedDate];
              return newMap;
            });
            setIsWeightModalVisible(false);
          } catch (error) {
            Alert.alert("エラー", "記録の削除に失敗しました。");
          }
        },
      },
    ]);
  };

  return (
    <View style={[styles.container]}>
      <CustomCalendar
        today={today}
        selectedDate={selectedDate}
        weightMap={weightMap}
        workoutDates={workoutDates}
        onSelectDate={setSelectedDate}
      />
      <ActionButtons
        selectedDate={selectedDate}
        onOpenWeightModal={openWeightModal}
      />
      <WeightRecordModal
        visible={isWeightModalVisible}
        date={selectedDate}
        weightInput={weightInput}
        onWeightInputChange={setWeightInput}
        onClose={() => setIsWeightModalVisible(false)}
        onSave={handleSaveWeight}
        onDelete={handleDeleteWeight}
        hasExistingRecord={weightMap[selectedDate] !== undefined}
      />
    </View>
  );
}
