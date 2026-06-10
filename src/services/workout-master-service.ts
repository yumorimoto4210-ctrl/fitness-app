import { eq } from "drizzle-orm";
import { db } from "../database/client";
import { ExercisePart, exercises, ExerciseType } from "../database/schema"; // ※DBテーブル名(exercises)はそのまま利用します

// 画面で使いやすいように型を定義
export type WorkoutMaster = {
  id: number;
  name: string;
  type: ExerciseType;
  part: ExercisePart;
};

export const WorkoutMasterService = {
  // すべての種目を取得
  async getAllWorkouts(): Promise<WorkoutMaster[]> {
    try {
      return await db.select().from(exercises).orderBy(exercises.id);
    } catch (error) {
      console.error("種目データの取得に失敗:", error);
      throw error;
    }
  },

  // 新しい種目を登録
  async addWorkout(
    name: string,
    type: ExerciseType,
    part: ExercisePart,
  ): Promise<void> {
    try {
      await db.insert(exercises).values({ name, type, part });
    } catch (error: any) {
      if (error.message && error.message.includes("UNIQUE constraint failed")) {
        throw new Error("すでに同じ名前の種目が登録されています。");
      }
      console.error("種目データの保存に失敗:", error);
      throw new Error("データの保存に失敗しました。");
    }
  },

  // 種目内容を編集（更新）
  async updateWorkout(
    id: number,
    name: string,
    type: ExerciseType,
    part: ExercisePart,
  ): Promise<void> {
    try {
      await db
        .update(exercises)
        .set({ name, type, part })
        .where(eq(exercises.id, id));
    } catch (error: any) {
      // 既存の別種目と同じ名前を登録しようとした場合
      if (error.message && error.message.includes("UNIQUE constraint failed")) {
        throw new Error("すでに同じ名前の種目が登録されています。");
      }
      console.error("種目データの更新に失敗:", error);
      throw new Error("データの更新に失敗しました。");
    }
  },

  // 種目を削除
  async deleteWorkout(id: number): Promise<void> {
    try {
      await db.delete(exercises).where(eq(exercises.id, id));
    } catch (error) {
      console.error("種目データの削除に失敗:", error);
      throw error;
    }
  },
};
