import { eq, gte } from "drizzle-orm";
import { db } from "../database/client";
import { bodyWeights } from "../database/schema";

export const WeightService = {
  // すべての体重データを取得し、{ '2026-05-26': 65.5, ... } の辞書型で返す
  async getAllWeights(): Promise<{ [date: string]: number }> {
    try {
      const weights = await db.select().from(bodyWeights);
      const wMap: { [date: string]: number } = {};
      weights.forEach((row) => {
        wMap[row.date] = row.weight;
      });
      return wMap;
    } catch (error) {
      console.error("体重データの取得に失敗:", error);
      throw error;
    }
  },

  // 特定の日の体重を保存（または更新）する
  async saveWeight(date: string, weightValue: number): Promise<void> {
    try {
      const existing = await db
        .select()
        .from(bodyWeights)
        .where(eq(bodyWeights.date, date));

      if (existing.length > 0) {
        await db
          .update(bodyWeights)
          .set({ weight: weightValue })
          .where(eq(bodyWeights.date, date));
      } else {
        await db
          .insert(bodyWeights)
          .values({ date: date, weight: weightValue });
      }
    } catch (error) {
      console.error("体重データの保存に失敗:", error);
      throw error;
    }
  },

  // 特定の日付の体重を削除する
  async deleteWeight(date: string) {
    try {
      await db.delete(bodyWeights).where(eq(bodyWeights.date, date));
    } catch (error) {
      console.error("体重の削除に失敗:", error);
      throw error;
    }
  },

  // グラフ表示用に、日付順に並べた体重履歴を取得する
  async getWeightHistory(): Promise<{ date: string; weight: number }[]> {
    try {
      // orderBy を使って日付の昇順（古い順）で取得
      return await db.select().from(bodyWeights).orderBy(bodyWeights.date);
    } catch (error) {
      console.error("体重履歴の取得に失敗:", error);
      throw error;
    }
  },

  // 指定された日数（30, 90, 180, 360）の範囲の体重履歴を取得する
  async getWeightHistoryByDays(
    days: number,
  ): Promise<{ date: string; weight: number }[]> {
    try {
      // 基準となる過去の日付を計算
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() - days);

      const y = targetDate.getFullYear();
      const m = String(targetDate.getMonth() + 1).padStart(2, "0");
      const d = String(targetDate.getDate()).padStart(2, "0");
      const dateStringLimit = `${y}-${m}-${d}`; // 'YYYY-MM-DD' 形式の文字列

      // gte(カラム, 値) で「指定日以降」のデータを日付順（古い順）に取得
      return await db
        .select()
        .from(bodyWeights)
        .where(gte(bodyWeights.date, dateStringLimit))
        .orderBy(bodyWeights.date);
    } catch (error) {
      console.error(`${days}日間の体重履歴の取得に失敗:`, error);
      throw error;
    }
  },
};
