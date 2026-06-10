import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

// ==========================================
// 共通の型定義
// ==========================================

// 部位の型 (DB保存用)
// back: 背, chest: 胸, shoulder: 肩, arm: 腕, leg: 脚, other: その他
export type ExercisePart =
  | "back"
  | "chest"
  | "shoulder"
  | "arm"
  | "leg"
  | "other";

// 種目種別の型 (DB保存用)
// weight: ウェイト, bodyweight: 自重
export type ExerciseType = "weight" | "bodyweight";

// ==========================================
// 1. 体重記録テーブル (body_weights)
// ==========================================
export const bodyWeights = sqliteTable("body_weights", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  // 日付は 'YYYY-MM-DD' 形式で保存。1日1レコードとするため unique() 制約を付与
  date: text("date").notNull().unique(),
  // 体重 (kg) 小数点以下も保存できるよう real 型を使用
  weight: real("weight").notNull(),
});

// ==========================================
// 2. トレーニング種目マスタ (exercises)
// ==========================================
export const exercises = sqliteTable("exercises", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  // 種目名 (例: ベンチプレス)。重複登録を防ぐため unique() 制約を付与
  name: text("name").notNull().unique(),
  type: text("type").$type<ExerciseType>().notNull(),
  part: text("part").$type<ExercisePart>().notNull(),
});

// ==========================================
// 3. セット記録履歴テーブル (workout_sets)
// ==========================================
export const workoutSets = sqliteTable("workout_sets", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  // 実施日 ('YYYY-MM-DD')
  date: text("date").notNull(),
  // exercises テーブルへの外部キー
  // onDelete: 'cascade' により、種目が削除されたら関連する記録も自動削除される
  exerciseId: integer("exercise_id")
    .notNull()
    .references(() => exercises.id, { onDelete: "cascade" }),
  // その日のセット順序 (1, 2, 3...)
  setNumber: integer("set_number").notNull(),
  // 挙上重量 または 加重重量 (kg)
  weightValue: real("weight_value").notNull(),
  // レップ数
  reps: integer("reps").notNull(),
  // 算出された総負荷 (過去の最高負荷比較用)
  calculatedLoad: real("calculated_load").notNull(),
});
