import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  SectionList,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { Colors, Typography, Spacing, Radius, Shadow } from '../theme';
import { useApp } from '../context/AppContext';
import { entriesForDate, calcTotals, lastNDays, dateKey } from '../storage/storage';
import { LogEntry } from '../models/LogEntry';
import EmptyState from '../components/EmptyState';

const MEAL_LABELS: Record<string, string> = {
  breakfast: '🌅 Breakfast',
  lunch: '☀️ Lunch',
  dinner: '🌙 Dinner',
  snack: '🍎 Snack',
  undefined: '🍽️ Other',
};

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const { entries, removeEntry } = useApp();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const days = useMemo(() => lastNDays(7).reverse(), []);

  const dayEntries = useMemo(
    () => entriesForDate(entries, selectedDate),
    [entries, selectedDate],
  );

  const totals = useMemo(() => calcTotals(dayEntries), [dayEntries]);

  const sections = useMemo(() => {
    const byMeal: Record<string, LogEntry[]> = {};
    dayEntries.forEach((e) => {
      const key = e.mealType ?? 'undefined';
      if (!byMeal[key]) byMeal[key] = [];
      byMeal[key].push(e);
    });
    const order = ['breakfast', 'lunch', 'dinner', 'snack', 'undefined'];
    return order
      .filter((k) => byMeal[k]?.length)
      .map((k) => ({ title: MEAL_LABELS[k], data: byMeal[k] }));
  }, [dayEntries]);

  const handleDelete = (id: string, name: string) => {
    Alert.alert('Remove entry', `Remove "${name}" from your log?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          await removeEntry(id);
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        },
      },
    ]);
  };

  const formatDate = (d: string) => {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    if (d === today) return 'Today';
    if (d === yesterday) return 'Yesterday';
    return new Date(d + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  const formatDayShort = (d: string) => {
    const today = new Date().toISOString().split('T')[0];
    if (d === today) return 'Today';
    return new Date(d + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short' });
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Food Log</Text>
        <Text style={styles.subtitle}>{formatDate(selectedDate)}</Text>
      </View>

      {/* Day selector */}
      <View style={styles.daySelectorWrap}>
        <FlatList
          data={days}
          keyExtractor={(d) => d}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.daySelector}
          renderItem={({ item: d }) => {
            const isSelected = d === selectedDate;
            const dayEntryCount = entries.filter((e) => dateKey(e.timestamp) === d).length;
            return (
              <TouchableOpacity
                style={[styles.dayChip, isSelected && styles.dayChipActive]}
                onPress={() => setSelectedDate(d)}
                activeOpacity={0.7}
              >
                <Text style={[styles.dayChipLabel, isSelected && styles.dayChipLabelActive]}>
                  {formatDayShort(d)}
                </Text>
                <Text style={[styles.dayChipDate, isSelected && styles.dayChipDateActive]}>
                  {new Date(d + 'T12:00:00').getDate()}
                </Text>
                {dayEntryCount > 0 && (
                  <View style={[styles.dayDot, isSelected && styles.dayDotActive]} />
                )}
              </TouchableOpacity>
            );
          }}
        />
      </View>

      {/* Daily totals bar */}
      {dayEntries.length > 0 && (
        <View style={[styles.totalsBar, Shadow.sm]}>
          <TotalStat value={Math.round(totals.calories)} label="kcal" color={Colors.calories} />
          <TotalStat value={Math.round(totals.protein)} label="protein" color={Colors.protein} unit="g" />
          <TotalStat value={Math.round(totals.carbs)} label="carbs" color={Colors.carbs} unit="g" />
          <TotalStat value={Math.round(totals.fat)} label="fat" color={Colors.fat} unit="g" />
        </View>
      )}

      {/* Log entries */}
      {dayEntries.length === 0 ? (
        <EmptyState
          icon="restaurant-outline"
          title="No food logged"
          subtitle={`You haven't logged any food ${selectedDate === new Date().toISOString().split('T')[0] ? 'today' : 'on this day'} yet.`}
        />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: Spacing.base, paddingBottom: insets.bottom + Spacing.xxl }}
          showsVerticalScrollIndicator={false}
          renderSectionHeader={({ section }) => (
            <Text style={styles.mealHeader}>{section.title}</Text>
          )}
          renderItem={({ item: entry }) => (
            <View style={[styles.entryCard, Shadow.sm]}>
              <View style={styles.entryIcon}>
                <Ionicons name="fast-food-outline" size={20} color={Colors.primary} />
              </View>
              <View style={styles.entryBody}>
                <Text style={styles.entryName} numberOfLines={1}>{entry.foodItem.name}</Text>
                {entry.foodItem.brand && (
                  <Text style={styles.entryBrand} numberOfLines={1}>{entry.foodItem.brand}</Text>
                )}
                <Text style={styles.entryMeta}>
                  {entry.quantity}× · {entry.foodItem.servingSize} {entry.foodItem.servingUnit}
                </Text>
              </View>
              <View style={styles.entryRight}>
                <Text style={styles.entryCal}>{Math.round(entry.foodItem.calories * entry.quantity)}</Text>
                <Text style={styles.entryCalUnit}>kcal</Text>
                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={() => handleDelete(entry.id, entry.foodItem.name)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Ionicons name="trash-outline" size={16} color={Colors.error} />
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

function TotalStat({ value, label, color, unit = '' }: { value: number; label: string; color: string; unit?: string }) {
  return (
    <View style={styles.totalStat}>
      <Text style={[styles.totalStatValue, { color }]}>{value}{unit}</Text>
      <Text style={styles.totalStatLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: Spacing.base, paddingTop: Spacing.md, paddingBottom: Spacing.sm },
  title: { fontSize: Typography.xxl, fontWeight: Typography.bold, color: Colors.text },
  subtitle: { fontSize: Typography.sm, color: Colors.textSecondary, marginTop: 2 },

  daySelectorWrap: { backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  daySelector: { paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm, gap: Spacing.sm },
  dayChip: {
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.lg,
    backgroundColor: Colors.surfaceAlt,
    minWidth: 52,
  },
  dayChipActive: { backgroundColor: Colors.primary },
  dayChipLabel: { fontSize: Typography.xs, color: Colors.textSecondary, fontWeight: Typography.medium },
  dayChipLabelActive: { color: '#fff' },
  dayChipDate: { fontSize: Typography.md, fontWeight: Typography.bold, color: Colors.text },
  dayChipDateActive: { color: '#fff' },
  dayDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: Colors.primary,
    marginTop: 3,
  },
  dayDotActive: { backgroundColor: 'rgba(255,255,255,0.7)' },

  totalsBar: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.base,
    justifyContent: 'space-around',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  totalStat: { alignItems: 'center' },
  totalStatValue: { fontSize: Typography.md, fontWeight: Typography.bold },
  totalStatLabel: { fontSize: Typography.xs, color: Colors.textSecondary, marginTop: 2 },

  mealHeader: {
    fontSize: Typography.sm,
    fontWeight: Typography.semiBold,
    color: Colors.textSecondary,
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  entryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  entryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primaryBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
    flexShrink: 0,
  },
  entryBody: { flex: 1, marginRight: Spacing.sm },
  entryName: { fontSize: Typography.base, fontWeight: Typography.medium, color: Colors.text },
  entryBrand: { fontSize: Typography.xs, color: Colors.textMuted, marginTop: 1 },
  entryMeta: { fontSize: Typography.xs, color: Colors.textSecondary, marginTop: 2 },
  entryRight: { alignItems: 'flex-end', gap: 2 },
  entryCal: { fontSize: Typography.md, fontWeight: Typography.bold, color: Colors.calories },
  entryCalUnit: { fontSize: Typography.xs, color: Colors.textMuted },
  deleteBtn: { marginTop: 4, padding: 2 },
});
