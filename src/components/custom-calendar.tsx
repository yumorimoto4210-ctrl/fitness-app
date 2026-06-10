import React from "react";
import { StyleSheet, Text, TouchableOpacity } from "react-native";
import { Calendar, LocaleConfig } from "react-native-calendars";

LocaleConfig.locales["ja"] = {
  monthNames: [
    "1月",
    "2月",
    "3月",
    "4月",
    "5月",
    "6月",
    "7月",
    "8月",
    "9月",
    "10月",
    "11月",
    "12月",
  ],
  monthNamesShort: [
    "1月",
    "2月",
    "3月",
    "4月",
    "5月",
    "6月",
    "7月",
    "8月",
    "9月",
    "10月",
    "11月",
    "12月",
  ],
  dayNames: [
    "日曜日",
    "月曜日",
    "火曜日",
    "水曜日",
    "木曜日",
    "金曜日",
    "土曜日",
  ],
  dayNamesShort: ["日", "月", "火", "水", "木", "金", "土"],
  today: "今日",
};
LocaleConfig.defaultLocale = "ja";

interface CustomCalendarProps {
  today: string;
  selectedDate: string;
  weightMap: { [date: string]: number };
  workoutDates: string[];
  onSelectDate: (date: string) => void;
}

export default function CustomCalendar({
  today,
  selectedDate,
  weightMap,
  workoutDates,
  onSelectDate,
}: CustomCalendarProps) {
  const renderCustomDay = ({ date, state }: any) => {
    const dateStr = date.dateString;
    const isSelected = dateStr === selectedDate;
    const isToday = dateStr === today;
    const hasWeight = weightMap[dateStr] !== undefined;
    const weightValue = weightMap[dateStr];
    const hasWorkout = workoutDates.includes(dateStr);

    let dayStyle: any = [styles.dayCell];
    if (isSelected) dayStyle.push(styles.selectedDay);
    else if (hasWorkout) dayStyle.push(styles.workoutDay);

    let textStyle: any = [styles.dayText];
    if (state === "disabled") textStyle.push(styles.disabledText);
    else if (isSelected) textStyle.push(styles.selectedDayText);
    else if (isToday) textStyle.push(styles.todayText);

    return (
      <TouchableOpacity style={dayStyle} onPress={() => onSelectDate(dateStr)}>
        <Text style={textStyle}>{date.day}</Text>
        <Text
          style={[
            styles.weightText,
            isSelected && styles.selectedDayText,
            !hasWeight && { opacity: 0 },
          ]}
        >
          {hasWeight ? weightValue.toFixed(1) : "00.0"}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <Calendar
      current={today}
      dayComponent={renderCustomDay}
      theme={{ arrowColor: "#2563eb" }}
    />
  );
}

const styles = StyleSheet.create({
  dayCell: {
    width: 45,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 6,
    marginVertical: -2,
  },
  selectedDay: { backgroundColor: "#2563eb" },
  workoutDay: { backgroundColor: "#fee2e2" },
  dayText: { fontSize: 14, color: "#1e293b" },
  todayText: { color: "#2563eb", fontWeight: "bold" },
  selectedDayText: { color: "#ffffff", fontWeight: "bold" },
  disabledText: { color: "#cbd5e1" },
  weightText: {
    fontSize: 9,
    color: "#10b981",
    marginTop: 2,
    fontWeight: "500",
  },
});
