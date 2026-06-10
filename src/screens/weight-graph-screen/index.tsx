import {
  Circle,
  Rect,
  Line as SkiaLine,
  useFont,
  vec,
} from "@shopify/react-native-skia";
import { Stack } from "expo-router";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";
import { CartesianChart, Line as ChartLine } from "victory-native";
import { WeightService } from "../../services/weight-service";
import { styles } from "./styles";

type PeriodDays = 30 | 90 | 180 | 360;

export default function WeightGraphScreen() {
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodDays>(30);
  const [chartData, setChartData] = useState<
    { date: number; weight: number }[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);

  const [yDomain, setYDomain] = useState<{ min: number; max: number }>({
    min: 0,
    max: 100,
  });

  const font = useFont(
    require("../../../assets/fonts/NotoSansJP-Regular.ttf"),
    12,
  );

  useEffect(() => {
    loadGraphData(selectedPeriod);
  }, [selectedPeriod]);

  const loadGraphData = async (days: number) => {
    setIsLoading(true);
    try {
      const history = await WeightService.getWeightHistoryByDays(days);

      if (history.length > 0) {
        const formattedData = history.map((record) => ({
          date: new Date(`${record.date}T00:00:00`).getTime(),
          weight: record.weight,
        }));

        const weights = formattedData.map((d) => d.weight);
        const maxW = Math.max(...weights);
        const minW = Math.min(...weights);

        const yMin = Math.floor((minW - 10) / 5) * 5;
        const yMax = Math.ceil((maxW + 10) / 5) * 5;

        setYDomain({
          min: yMin,
          max: yMax,
        });

        setChartData(formattedData);
      } else {
        setChartData([]);
      }
    } catch (error) {
      console.error("グラフデータの読み込みに失敗:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const endDate = new Date();
  endDate.setHours(0, 0, 0, 0);

  const startDate = new Date();
  if (selectedPeriod === 30) {
    startDate.setDate(endDate.getDate() - 28);
  } else {
    startDate.setDate(endDate.getDate() - selectedPeriod + 1);
  }
  startDate.setHours(0, 0, 0, 0);

  const yTickCount = (yDomain.max - yDomain.min) / 5;

  // 縦線を引くための「点」の配列（30日なら7日ごと、90日以降なら各月の1日）
  const getGridTicks = () => {
    const ticks: number[] = [];
    if (selectedPeriod === 30) {
      const end = endDate.getTime();
      const oneDay = 24 * 60 * 60 * 1000;
      for (let i = 4; i >= 0; i--) {
        ticks.push(end - i * 7 * oneDay);
      }
      return ticks;
    }

    const d = new Date(startDate);
    d.setDate(1);
    d.setHours(0, 0, 0, 0);

    while (d.getTime() <= endDate.getTime()) {
      ticks.push(d.getTime());
      d.setMonth(d.getMonth() + 1);
    }
    return ticks;
  };

  // 背景ストライプと文字幅の計算に使う「期間（面）」の配列
  const getIntervals = () => {
    const arr: { start: number; end: number }[] = [];
    if (selectedPeriod === 30) {
      const end = endDate.getTime();
      const oneDay = 24 * 60 * 60 * 1000;
      for (let i = 4; i > 0; i--) {
        arr.push({
          start: end - i * 7 * oneDay,
          end: end - (i - 1) * 7 * oneDay,
        });
      }
    } else {
      const d = new Date(startDate);
      d.setDate(1);
      d.setHours(0, 0, 0, 0);
      // 開始月から終了月までの「すべての月」をブロックとして確実に配列化する
      while (d.getTime() <= endDate.getTime()) {
        const start = d.getTime();
        const next = new Date(d);
        next.setMonth(next.getMonth() + 1);
        const end = next.getTime();
        arr.push({ start, end });
        d.setMonth(d.getMonth() + 1);
      }
    }
    return arr;
  };

  const gridTicks = getGridTicks();
  const intervals = getIntervals();
  const yTicks = getYTickValues();

  function getYTickValues() {
    const ticks: number[] = [];
    for (let i = yDomain.min; i <= yDomain.max; i += 5) {
      ticks.push(i);
    }
    return ticks;
  }

  // X軸の文字を描画する位置（配列）
  // 30日はグリッド線の上。90日以降は「見えている期間の真ん中」に置く
  const activeXTicks =
    selectedPeriod === 30
      ? gridTicks
      : intervals.map((inv) => {
          // 見えている範囲の開始と終了
          const drawStart = Math.max(inv.start, startDate.getTime());
          const drawEnd = Math.min(inv.end, endDate.getTime());
          // どんなに狭くても、その空間のピッタリ真ん中の座標を返す
          return (drawStart + drawEnd) / 2;
        });

  if (isLoading || !font) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ title: "体重推移グラフ" }} />
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#10b981" />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: "体重推移グラフ" }} />

      <View style={styles.card}>
        <Text style={styles.cardTitle}>
          体重推移（過去{selectedPeriod}日間）
        </Text>

        {chartData.length > 0 ? (
          <View style={styles.chartWrapper}>
            <CartesianChart
              data={chartData}
              xKey="date"
              yKeys={["weight"]}
              domain={{
                x: [startDate.getTime(), endDate.getTime()],
                y: [yDomain.min, yDomain.max],
              }}
              domainPadding={{ top: 20, bottom: 20, left: 20, right: 30 }}
              axisOptions={{
                font,
                tickCount: { x: activeXTicks.length, y: yTickCount + 1 },
                tickValues: { x: activeXTicks, y: yTicks },
                lineColor: "transparent",
                labelColor: "#64748b",
                formatXLabel: (value) => {
                  const d = new Date(value);
                  if (selectedPeriod === 360) {
                    return `${d.getMonth() + 1}`;
                  }
                  if (selectedPeriod >= 90) {
                    return `${d.getMonth() + 1}月`;
                  }
                  return `${d.getMonth() + 1}/${d.getDate()}`;
                },
                formatYLabel: (value) => `${value}kg`,
              }}
            >
              {({ points, chartBounds, xScale, yScale }) => {
                const startXPos = xScale(startDate.getTime());
                const endXPos = xScale(endDate.getTime());

                const graphStartX = Math.max(startXPos, chartBounds.left);
                const graphEndX = Math.min(endXPos, chartBounds.right);

                return (
                  <>
                    {/* ゼブラ柄のストライプ */}
                    {intervals.map((inv, index) => {
                      if (index % 2 !== 0) return null;

                      const drawStart = Math.max(
                        inv.start,
                        startDate.getTime(),
                      );
                      const drawEnd = Math.min(inv.end, endDate.getTime());

                      if (drawStart >= drawEnd) return null;

                      const rectStartX = Math.max(
                        xScale(drawStart),
                        graphStartX,
                      );
                      const rectEndX = Math.min(xScale(drawEnd), graphEndX);

                      return (
                        <Rect
                          key={`bg-stripe-${index}`}
                          x={rectStartX}
                          y={chartBounds.top}
                          width={rectEndX - rectStartX}
                          height={chartBounds.bottom - chartBounds.top}
                          color="#f1f5f9"
                        />
                      );
                    })}

                    {/* 横方向（体重）の目盛り線 */}
                    {yTicks.map((yVal) => (
                      <SkiaLine
                        key={`y-${yVal}`}
                        p1={vec(graphStartX, yScale(yVal))}
                        p2={vec(graphEndX, yScale(yVal))}
                        color="#e2e8f0"
                        strokeWidth={1}
                      />
                    ))}

                    {/* 左右の境界線（グラフの枠） */}
                    <SkiaLine
                      p1={vec(graphStartX, chartBounds.top)}
                      p2={vec(graphStartX, chartBounds.bottom)}
                      color="#cbd5e1"
                      strokeWidth={1}
                    />
                    <SkiaLine
                      p1={vec(graphEndX, chartBounds.top)}
                      p2={vec(graphEndX, chartBounds.bottom)}
                      color="#cbd5e1"
                      strokeWidth={1}
                    />

                    {/* 縦方向（月初）の目盛り線 */}
                    {gridTicks.map((xVal) => {
                      // 外枠と重なる部分は二重描画を避けるためスキップ
                      if (
                        xVal <= startDate.getTime() ||
                        xVal >= endDate.getTime()
                      )
                        return null;

                      const xPos = xScale(xVal);
                      if (xPos <= graphStartX + 1 || xPos >= graphEndX - 1)
                        return null;

                      return (
                        <SkiaLine
                          key={`x-${xVal}`}
                          p1={vec(xPos, chartBounds.top)}
                          p2={vec(xPos, chartBounds.bottom)}
                          color="#cbd5e1"
                          strokeWidth={1}
                        />
                      );
                    })}

                    {/* 折れ線グラフ */}
                    <ChartLine
                      points={points.weight}
                      color="#10b981"
                      strokeWidth={3}
                      animate={{ type: "timing", duration: 300 }}
                    />

                    {/* 180日以下のデータポイント描画 */}
                    {selectedPeriod <= 180 &&
                      points.weight.map((p, index) =>
                        p.x != null && p.y != null ? (
                          <Circle
                            key={index}
                            cx={p.x}
                            cy={p.y}
                            r={3}
                            color="#059669"
                          />
                        ) : null,
                      )}
                  </>
                );
              }}
            </CartesianChart>
          </View>
        ) : (
          <View style={styles.centerBox}>
            <Text style={styles.emptyText}>この期間のデータがありません。</Text>
            <Text style={styles.emptySubText}>
              カレンダーから体重を記録してください。
            </Text>
          </View>
        )}
      </View>

      <View style={styles.periodSelectorContainer}>
        {([30, 90, 180, 360] as PeriodDays[]).map((days) => (
          <TouchableOpacity
            key={days}
            style={[
              styles.periodButton,
              selectedPeriod === days && styles.periodButtonActive,
            ]}
            onPress={() => setSelectedPeriod(days)}
          >
            <Text
              style={[
                styles.periodButtonText,
                selectedPeriod === days && styles.periodButtonTextActive,
              ]}
            >
              {days === 360 ? "1年" : `${days}日`}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}
