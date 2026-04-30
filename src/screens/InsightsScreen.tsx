import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Typography, Spacing, Radius, Shadow } from '../theme';
import { useApp } from '../context/AppContext';
import { calcTotals, entriesForDate, lastNDays } from '../storage/storage';
import EmptyState from '../components/EmptyState';

const { width: SCREEN_W } = Dimensions.get('window');
const CHART_W = SCREEN_W - Spacing.base * 2 - Spacing.lg * 2;

export default function InsightsScreen() {
  const insets = useSafeAreaInsets();
  const { entries, settings } = useApp();

  const days = useMemo(() => lastNDays(7), []);

  const weekData = useMemo(
    () =>
      days.map((d) => {
        const dayEntries = entriesForDate(entries, d);
        const totals = calcTotals(dayEntries);
        return { date: d, ...totals };
      }),
    [entries, days],
  );

  const totalCaloriesWeek = weekData.reduce((s, d) => s + d.calories, 0);
  const avgCalories = Math.round(totalCaloriesWeek / 7);
  const maxCalories = Math.max(...weekData.map((d) => d.calories), 1);

  const totalProtein = weekData.reduce((s, d) => s + d.protein, 0);
  const totalCarbs = weekData.reduce((s, d) => s + d.carbs, 0);
  const totalFat = weekData.reduce((s, d) => s + d.fat, 0);
  const totalMacro = totalProtein + totalCarbs + totalFat || 1;

  const proteinPct = Math.round((totalProtein / totalMacro) * 100);
  const carbsPct = Math.round((totalCarbs / totalMacro) * 100);
  const fatPct = 100 - proteinPct - carbsPct;

  const hasAnyData = weekData.some((d) => d.calories > 0);

  /** Format calories as e.g. "1.8k" for bar chart labels */
  const formatCalKilo = (kcal: number) => `${Math.round(kcal / 100) / 10}k`;

  const formatDay = (d: string) => {
    const today = new Date().toISOString().split('T')[0];
    if (d === today) return 'Today';
    return new Date(d + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short' });
  };

  if (!hasAnyData) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <Text style={styles.title}>Insights</Text>
          <Text style={styles.subtitle}>Last 7 days</Text>
        </View>
        <EmptyState
          icon="bar-chart-outline"
          title="No data yet"
          subtitle="Start logging food to see your weekly insights and trends."
        />
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.screen]}
      contentContainerStyle={[styles.content, { paddingTop: insets.top, paddingBottom: insets.bottom + Spacing.xxl }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Insights</Text>
        <Text style={styles.subtitle}>Last 7 days</Text>
      </View>

      {/* Summary cards */}
      <View style={styles.summaryRow}>
        <SummaryCard
          label="Avg Daily"
          value={`${avgCalories}`}
          unit="kcal"
          color={Colors.calories}
          bgColor={Colors.caloriesBg}
          goal={settings.dailyCalorieGoal}
        />
        <SummaryCard
          label="Weekly Total"
          value={`${Math.round(totalCaloriesWeek)}`}
          unit="kcal"
          color={Colors.primary}
          bgColor={Colors.primaryBg}
        />
      </View>

      {/* Bar chart */}
      <View style={[styles.chartCard, Shadow.md]}>
        <Text style={styles.chartTitle}>Daily Calories</Text>
        <Text style={styles.chartSubtitle}>Goal: {settings.dailyCalorieGoal} kcal/day</Text>
        <View style={styles.barChart}>
          {weekData.map((d) => {
            const heightPct = d.calories / Math.max(maxCalories, settings.dailyCalorieGoal);
            const isToday = d.date === new Date().toISOString().split('T')[0];
            const overGoal = d.calories > settings.dailyCalorieGoal;
            const barColor = overGoal ? Colors.error : isToday ? Colors.primary : Colors.primaryLight;
            const goalH = (settings.dailyCalorieGoal / Math.max(maxCalories, settings.dailyCalorieGoal)) * 120;

            return (
              <View key={d.date} style={styles.barGroup}>
                <View style={styles.barContainer}>
                  {/* Goal line */}
                  <View style={[styles.goalLine, { bottom: goalH }]} />
                  {d.calories > 0 ? (
                    <View
                      style={[
                        styles.bar,
                        {
                          height: Math.max(heightPct * 120, 4),
                          backgroundColor: barColor,
                        },
                      ]}
                    />
                  ) : (
                    <View style={styles.barEmpty} />
                  )}
                </View>
                <Text style={[styles.barLabel, isToday && styles.barLabelToday]}>
                  {formatDay(d.date)}
                </Text>
                {d.calories > 0 && (
                  <Text style={styles.barValue}>{formatCalKilo(d.calories)}</Text>
                )}
              </View>
            );
          })}
        </View>
        <View style={styles.chartLegend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: Colors.primary }]} />
            <Text style={styles.legendText}>Within goal</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: Colors.error }]} />
            <Text style={styles.legendText}>Over goal</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.goalLineLegend]} />
            <Text style={styles.legendText}>Goal line</Text>
          </View>
        </View>
      </View>

      {/* Macro split */}
      <View style={[styles.macroCard, Shadow.md]}>
        <Text style={styles.chartTitle}>Macro Split (7-day avg)</Text>
        <View style={styles.macroSplitBar}>
          <View style={[styles.macroSegment, { flex: proteinPct, backgroundColor: Colors.protein }]} />
          <View style={[styles.macroSegment, { flex: carbsPct, backgroundColor: Colors.carbs }]} />
          <View style={[styles.macroSegment, { flex: Math.max(fatPct, 0), backgroundColor: Colors.fat }]} />
        </View>
        <View style={styles.macroLegend}>
          <MacroLegendItem label="Protein" pct={proteinPct} color={Colors.protein} grams={Math.round(totalProtein / 7)} />
          <MacroLegendItem label="Carbs" pct={carbsPct} color={Colors.carbs} grams={Math.round(totalCarbs / 7)} />
          <MacroLegendItem label="Fat" pct={fatPct} color={Colors.fat} grams={Math.round(totalFat / 7)} />
        </View>
      </View>

      {/* Goal achievement */}
      <View style={[styles.achieveCard, Shadow.sm]}>
        <Text style={styles.chartTitle}>Goal Achievement</Text>
        {weekData.map((d) => {
          const pct = d.calories > 0 ? Math.min(d.calories / settings.dailyCalorieGoal, 1.2) : 0;
          const over = d.calories > settings.dailyCalorieGoal;
          return (
            <View key={d.date} style={styles.achieveRow}>
              <Text style={styles.achieveLabel}>{formatDay(d.date)}</Text>
              <View style={styles.achieveTrack}>
                <View
                  style={[
                    styles.achieveFill,
                    {
                      width: `${Math.min(pct * 100, 100)}%`,
                      backgroundColor: over ? Colors.error : Colors.primary,
                    },
                  ]}
                />
                <View style={styles.achieveGoalMark} />
              </View>
              <Text style={[styles.achievePct, over && { color: Colors.error }]}>
                {d.calories > 0 ? `${Math.round(pct * 100)}%` : '—'}
              </Text>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

function SummaryCard({
  label, value, unit, color, bgColor, goal,
}: {
  label: string; value: string; unit: string; color: string; bgColor: string; goal?: number;
}) {
  return (
    <View style={[styles.summaryCard, { backgroundColor: bgColor }, Shadow.sm]}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={[styles.summaryValue, { color }]}>{value}</Text>
      <Text style={[styles.summaryUnit, { color }]}>{unit}</Text>
      {goal && <Text style={styles.summaryGoal}>Goal: {goal}</Text>}
    </View>
  );
}

function MacroLegendItem({
  label, pct, color, grams,
}: {
  label: string; pct: number; color: string; grams: number;
}) {
  return (
    <View style={styles.macroLegendItem}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <View>
        <Text style={styles.macroLegendLabel}>{label}</Text>
        <Text style={styles.macroLegendVal}>{pct}% · {grams}g/day avg</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  content: { paddingHorizontal: Spacing.base },

  header: { paddingVertical: Spacing.md, marginBottom: Spacing.sm },
  title: { fontSize: Typography.xxl, fontWeight: Typography.bold, color: Colors.text },
  subtitle: { fontSize: Typography.sm, color: Colors.textSecondary, marginTop: 2 },

  summaryRow: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.lg },
  summaryCard: {
    flex: 1,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    alignItems: 'center',
  },
  summaryLabel: { fontSize: Typography.xs, color: Colors.textSecondary, marginBottom: 4 },
  summaryValue: { fontSize: Typography.xxl, fontWeight: Typography.bold },
  summaryUnit: { fontSize: Typography.xs, marginTop: 2 },
  summaryGoal: { fontSize: Typography.xs, color: Colors.textMuted, marginTop: 4 },

  chartCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  chartTitle: {
    fontSize: Typography.md,
    fontWeight: Typography.semiBold,
    color: Colors.text,
    marginBottom: 4,
  },
  chartSubtitle: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },

  barChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 160,
    marginBottom: Spacing.md,
  },
  barGroup: { flex: 1, alignItems: 'center' },
  barContainer: {
    width: '70%',
    height: 120,
    justifyContent: 'flex-end',
    position: 'relative',
  },
  bar: {
    width: '100%',
    borderRadius: 4,
    minHeight: 4,
  },
  barEmpty: { height: 4, width: '100%', backgroundColor: Colors.border, borderRadius: 4 },
  goalLine: {
    position: 'absolute',
    left: -4,
    right: -4,
    height: 1.5,
    backgroundColor: Colors.warning,
    opacity: 0.6,
  },
  barLabel: { fontSize: 10, color: Colors.textSecondary, marginTop: 4 },
  barLabelToday: { color: Colors.primary, fontWeight: Typography.semiBold },
  barValue: { fontSize: 9, color: Colors.textMuted, marginTop: 1 },

  chartLegend: {
    flexDirection: 'row',
    gap: Spacing.md,
    flexWrap: 'wrap',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.md,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: Typography.xs, color: Colors.textSecondary },
  goalLineLegend: {
    width: 16,
    height: 2,
    backgroundColor: Colors.warning,
  },

  macroCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  macroSplitBar: {
    flexDirection: 'row',
    height: 20,
    borderRadius: Radius.full,
    overflow: 'hidden',
    marginTop: Spacing.md,
    marginBottom: Spacing.md,
  },
  macroSegment: {},
  macroLegend: { gap: Spacing.sm },
  macroLegendItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  macroLegendLabel: { fontSize: Typography.sm, fontWeight: Typography.medium, color: Colors.text },
  macroLegendVal: { fontSize: Typography.xs, color: Colors.textSecondary },

  achieveCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  achieveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  achieveLabel: { fontSize: Typography.sm, color: Colors.textSecondary, width: 46 },
  achieveTrack: {
    flex: 1,
    height: 8,
    backgroundColor: Colors.surfaceAlt,
    borderRadius: Radius.full,
    overflow: 'visible',
    position: 'relative',
  },
  achieveFill: {
    height: '100%',
    borderRadius: Radius.full,
    minWidth: 4,
  },
  achieveGoalMark: {
    position: 'absolute',
    right: 0,
    top: -3,
    width: 2,
    height: 14,
    backgroundColor: Colors.warning,
    borderRadius: 1,
  },
  achievePct: {
    fontSize: Typography.xs,
    fontWeight: Typography.medium,
    color: Colors.primary,
    width: 36,
    textAlign: 'right',
  },
});
