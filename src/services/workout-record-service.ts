import { db } from "../database/client";
// ★修正: bodyWeights テーブルを新しく読み込みます
import { bodyWeights, exercises, workoutSets } from "../database/schema";
// ★修正: lte (Less Than or Equal = 指定日以下) を新しく読み込みます
import { and, count, desc, eq, lt, lte } from "drizzle-orm";

export const WorkoutRecordService = {
  // ① 指定した日付のトレーニング記録をすべて取得する
  async getRecordsByDate(date: string) {
    try {
      const records = await db
        .select({
          id: workoutSets.id,
          date: workoutSets.date,
          setNumber: workoutSets.setNumber,
          weightValue: workoutSets.weightValue,
          reps: workoutSets.reps,
          calculatedLoad: workoutSets.calculatedLoad,
          exerciseId: exercises.id,
          exerciseName: exercises.name,
          exerciseType: exercises.type,
        })
        .from(workoutSets)
        .innerJoin(exercises, eq(workoutSets.exerciseId, exercises.id))
        .where(eq(workoutSets.date, date))
        .orderBy(workoutSets.exerciseId, workoutSets.setNumber);

      return records;
    } catch (error) {
      console.error("トレーニング記録の取得に失敗:", error);
      throw error;
    }
  },

  // ② 新しいセットを保存する（総負荷の計算ロジックを強化）
  async addSet(
    date: string,
    exerciseId: number,
    weightValue: number,
    reps: number,
  ) {
    try {
      // 1. 保存しようとしている種目の詳細（タイプ）を取得
      const exerciseResult = await db
        .select()
        .from(exercises)
        .where(eq(exercises.id, exerciseId))
        .limit(1);

      const exerciseType = exerciseResult[0]?.type || "weight";

      // 2. 自重種目の場合、計算に使う「その日の体重」を取得する
      let currentBodyWeight = 0;
      if (exerciseType === "bodyweight") {
        // 記録日と同じ、またはそれより過去の「最新の体重」を1件探す
        const bwResult = await db
          .select()
          .from(bodyWeights)
          .where(lte(bodyWeights.date, date))
          .orderBy(desc(bodyWeights.date))
          .limit(1);

        if (bwResult.length > 0) {
          currentBodyWeight = bwResult[0].weight;
        }
      }

      // 3. 本日のセット数をカウント
      const existingSets = await db
        .select({ value: count() })
        .from(workoutSets)
        .where(
          and(
            eq(workoutSets.date, date),
            eq(workoutSets.exerciseId, exerciseId),
          ),
        );

      const nextSetNumber = (existingSets[0]?.value || 0) + 1;

      // 4. ★総負荷の計算（自重種目なら 体重＋加重 をベースにする）
      const calculatedLoad =
        exerciseType === "bodyweight"
          ? (currentBodyWeight + weightValue) * reps
          : weightValue * reps;

      // 5. データベースに保存
      await db.insert(workoutSets).values({
        date,
        exerciseId,
        setNumber: nextSetNumber,
        weightValue, // ここには入力した加重（0など）がそのまま入ります
        reps,
        calculatedLoad,
      });
    } catch (error) {
      console.error("セットの保存に失敗:", error);
      throw new Error("データの保存に失敗しました。");
    }
  },

  // ③ セットを削除する
  async deleteSet(id: number) {
    try {
      await db.delete(workoutSets).where(eq(workoutSets.id, id));
    } catch (error) {
      console.error("セットの削除に失敗:", error);
      throw error;
    }
  },

  // ④ 指定した種目の「過去の最高負荷」を取得する
  async getPreviousMaxLoad(exerciseId: number, currentDate: string) {
    try {
      const result = await db
        .select()
        .from(workoutSets)
        .where(
          and(
            eq(workoutSets.exerciseId, exerciseId),
            lt(workoutSets.date, currentDate),
          ),
        )
        .orderBy(desc(workoutSets.calculatedLoad))
        .limit(1);

      return result.length > 0 ? result[0] : null;
    } catch (error) {
      console.error("過去の最高負荷記録の取得に失敗:", error);
      return null;
    }
  },
};
