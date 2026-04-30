import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import { Colors, Typography, Spacing, Radius, Shadow } from '../theme';
import { useApp } from '../context/AppContext';
import { calcTotals, entriesForDate, todayKey } from '../storage/storage';
import MacroBar from '../components/MacroBar';
import { RootStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<Nav>();
  const { entries, settings } = useApp();

  const todayEntries = useMemo(() => entriesForDate(entries, todayKey()), [entries]);
  const totals = useMemo(() => calcTotals(todayEntries), [todayEntries]);

  const calPct = Math.min(totals.calories / settings.dailyCalorieGoal, 1);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning! 🌅';
    if (h < 17) return 'Good afternoon! ☀️';
    return 'Good evening! 🌙';
  };

  const remaining = Math.max(settings.dailyCalorieGoal - totals.calories, 0);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + Spacing.base }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>{greeting()}</Text>
          <Text style={styles.subtitle}>Track your nutrition today</Text>
        </View>
        <View style={styles.streakBadge}>
          <Text style={styles.streakText}>🔥</Text>
        </View>
      </View>

      {/* Calorie Ring Card */}
      <View style={[styles.card, styles.calorieCard]}>
        <View style={styles.calorieRingWrapper}>
          <View style={styles.ringOuter}>
            <View style={styles.ringInner}>
              <Text style={styles.calorieNum}>{Math.round(totals.calories)}</Text>
              <Text style={styles.calorieLabel}>kcal eaten</Text>
            </View>
          </View>
          <View style={styles.calorieMeta}>
            <View style={styles.calorieStat}>
              <Text style={styles.calorieStatNum}>{settings.dailyCalorieGoal}</Text>
              <Text style={styles.calorieStatLabel}>goal</Text>
            </View>
            <View style={[styles.calorieDivider]} />
            <View style={styles.calorieStat}>
              <Text style={[styles.calorieStatNum, { color: Colors.primary }]}>
                {Math.round(remaining)}
              </Text>
              <Text style={styles.calorieStatLabel}>remaining</Text>
            </View>
          </View>
        </View>

        {/* Progress bar */}
        <View style={styles.calProgressTrack}>
          <View style={[styles.calProgressFill, { width: `${calPct * 100}%` }]} />
        </View>

        {/* Macros */}
        <View style={styles.macrosRow}>
          <MacroBar
            label="Protein"
            value={totals.protein}
            goal={settings.dailyProteinGoal}
            color={Colors.protein}
            bgColor={Colors.proteinBg}
          />
          <MacroBar
            label="Carbs"
            value={totals.carbs}
            goal={settings.dailyCarbsGoal}
            color={Colors.carbs}
            bgColor={Colors.carbsBg}
          />
          <MacroBar
            label="Fat"
            value={totals.fat}
            goal={settings.dailyFatGoal}
            color={Colors.fat}
            bgColor={Colors.fatBg}
          />
        </View>
      </View>

      {/* Quick Actions */}
      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.actionsGrid}>
        <ActionButton
          icon="camera"
          label="Scan Photo"
          color={Colors.primary}
          bg={Colors.primaryBg}
          onPress={() => navigation.navigate('ScanPhoto')}
        />
        <ActionButton
          icon="barcode"
          label="Scan Barcode"
          color="#6366F1"
          bg="#EEF2FF"
          onPress={() => navigation.navigate('ScanBarcode')}
        />
      </View>

      {/* Today's Meals */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Today's Log</Text>
        <Text style={styles.entryCount}>{todayEntries.length} items</Text>
      </View>

      {todayEntries.length === 0 ? (
        <View style={styles.emptyLog}>
          <Ionicons name="leaf-outline" size={36} color={Colors.primaryLight} />
          <Text style={styles.emptyLogText}>No food logged yet today</Text>
          <Text style={styles.emptyLogSubtext}>Use the scan buttons above to get started!</Text>
        </View>
      ) : (
        todayEntries
          .slice()
          .reverse()
          .slice(0, 5)
          .map((entry) => (
            <View key={entry.id} style={[styles.entryCard, Shadow.sm]}>
              <View style={styles.entryIcon}>
                <Ionicons name="fast-food-outline" size={20} color={Colors.primary} />
              </View>
              <View style={styles.entryInfo}>
                <Text style={styles.entryName} numberOfLines={1}>
                  {entry.foodItem.name}
                </Text>
                <Text style={styles.entryDetails}>
                  {entry.quantity}× serving · {entry.foodItem.servingSize} {entry.foodItem.servingUnit}
                </Text>
              </View>
              <Text style={styles.entryCal}>
                {Math.round(entry.foodItem.calories * entry.quantity)} kcal
              </Text>
            </View>
          ))
      )}

      <View style={{ height: Spacing.xxl }} />
    </ScrollView>
  );
}

function ActionButton({
  icon,
  label,
  color,
  bg,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  color: string;
  bg: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity style={[styles.actionBtn, { backgroundColor: bg }]} onPress={onPress} activeOpacity={0.8}>
      <View style={[styles.actionIconWrap, { backgroundColor: color }]}>
        <Ionicons name={icon} size={22} color="#fff" />
      </View>
      <Text style={[styles.actionLabel, { color }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  content: { paddingHorizontal: Spacing.base },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  greeting: { fontSize: Typography.xl, fontWeight: Typography.bold, color: Colors.text },
  subtitle: { fontSize: Typography.sm, color: Colors.textSecondary, marginTop: 2 },
  streakBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.carbsBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  streakText: { fontSize: 22 },

  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    ...Shadow.md,
  },
  calorieCard: {},
  calorieRingWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  ringOuter: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 8,
    borderColor: Colors.primaryBg,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginRight: Spacing.lg,
  },
  ringInner: { alignItems: 'center' },
  calorieNum: {
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    color: Colors.primaryDark,
  },
  calorieLabel: { fontSize: Typography.xs, color: Colors.textSecondary },
  calorieMeta: { flex: 1 },
  calorieStat: { marginBottom: Spacing.sm },
  calorieStatNum: {
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
    color: Colors.text,
  },
  calorieStatLabel: { fontSize: Typography.xs, color: Colors.textSecondary },
  calorieDivider: { height: 1, backgroundColor: Colors.border, marginBottom: Spacing.sm },

  calProgressTrack: {
    height: 8,
    backgroundColor: Colors.primaryBg,
    borderRadius: Radius.full,
    marginBottom: Spacing.md,
    overflow: 'hidden',
  },
  calProgressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: Radius.full,
  },
  macrosRow: {},

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    fontSize: Typography.md,
    fontWeight: Typography.semiBold,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  entryCount: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },

  actionsGrid: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  actionBtn: {
    flex: 1,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    ...Shadow.sm,
  },
  actionIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  actionLabel: {
    fontSize: Typography.sm,
    fontWeight: Typography.semiBold,
  },

  emptyLog: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    ...Shadow.sm,
  },
  emptyLogText: {
    fontSize: Typography.base,
    fontWeight: Typography.medium,
    color: Colors.text,
    marginTop: Spacing.sm,
  },
  emptyLogSubtext: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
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
  },
  entryInfo: { flex: 1 },
  entryName: {
    fontSize: Typography.base,
    fontWeight: Typography.medium,
    color: Colors.text,
  },
  entryDetails: { fontSize: Typography.sm, color: Colors.textSecondary, marginTop: 2 },
  entryCal: {
    fontSize: Typography.sm,
    fontWeight: Typography.semiBold,
    color: Colors.calories,
  },
});
