import { sql } from "drizzle-orm";
import { Stack } from "expo-router";
import { SQLiteProvider } from "expo-sqlite";
import { useEffect } from "react";
import { StatusBar } from "react-native";
import { db } from "../database/client";

// TODO: テストデータ作成用なので不要になったら削除
const formatDate = (date: Date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

// テーブルを初期化する関数（SQLの直接実行）
const initializeDatabase = async () => {
  try {
    // 体重テーブル
    await db.run(sql`
      CREATE TABLE IF NOT EXISTS body_weights (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT NOT NULL UNIQUE,
        weight REAL NOT NULL
      );
    `);

    // 種目テーブル
    await db.run(sql`
      CREATE TABLE IF NOT EXISTS exercises (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        type TEXT NOT NULL,
        part TEXT NOT NULL
      );
    `);

    // 記録テーブル
    await db.run(sql`
      CREATE TABLE IF NOT EXISTS workout_sets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT NOT NULL,
        exercise_id INTEGER NOT NULL,
        set_number INTEGER NOT NULL,
        weight_value REAL NOT NULL,
        reps INTEGER NOT NULL,
        calculated_load REAL NOT NULL,
        FOREIGN KEY (exercise_id) REFERENCES exercises (id) ON DELETE CASCADE
      );
    `);
    console.log("データベースの初期化が完了しました");
  } catch (error) {
    console.error("データベースの初期化に失敗しました:", error);
  }
};

export default function RootLayout() {
  // アプリ起動時に一度だけテーブル作成を実行
  useEffect(() => {
    initializeDatabase();
  }, []);

  return (
    // アプリ全体を SQLiteProvider で囲むことで DB を安定して使えるようにする
    <SQLiteProvider databaseName="fitness_app.db">
      <StatusBar backgroundColor="#000000" barStyle="light-content" />
      <Stack
        screenOptions={{
          // ヘッダー（タイトルバー）の背景色
          headerStyle: { backgroundColor: "#f8fafc" },
          // ヘッダーの文字色（戻るボタンやタイトル）
          headerTintColor: "#0f172a",
          // 画面全体（コンテンツ部分）の背景色
          contentStyle: { backgroundColor: "#f8fafc" },
        }}
      >
        <Stack.Screen name="index" options={{ title: "ホーム" }} />
      </Stack>
    </SQLiteProvider>
  );
}
