import { ExerciseType } from "../database/schema";

// トレーニング記録（一覧取得用）の型
export interface WorkoutSetRecord {
  id: number;
  date: string;
  setNumber: number;
  weightValue: number;
  reps: number;
  calculatedLoad: number;
  exerciseId: number;
  exerciseName: string;
  exerciseType: ExerciseType;
}

// 過去の最高負荷記録の型
export interface PreviousMaxRecord {
  id: number;
  date: string;
  exerciseId: number;
  setNumber: number;
  weightValue: number;
  reps: number;
  calculatedLoad: number;
}

// 種目ごとにグループ化された記録の型
export interface GroupedWorkoutRecord {
  exerciseId: number;
  exerciseName: string;
  exerciseType: ExerciseType;
  sets: WorkoutSetRecord[];
}
