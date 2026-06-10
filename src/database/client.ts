import { drizzle } from "drizzle-orm/expo-sqlite";
import { openDatabaseSync } from "expo-sqlite";
import * as schema from "./schema";

// 'fitness_app.db' という名前でローカルデータベースを作成（存在する場合は読み込み）
const expoDb = openDatabaseSync("fitness_app.db");

// アプリ全体で使い回すための Drizzle ORM クライアントをエクスポート
export const db = drizzle(expoDb, { schema });
