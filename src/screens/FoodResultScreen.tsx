import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import { Colors, Typography, Spacing, Radius, Shadow } from '../theme';
import { RootStackParamList } from '../navigation/types';
import MacroPill from '../components/MacroPill';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type Route = RouteProp<RootStackParamList, 'FoodResult'>;

export default function FoodResultScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { foodItem, source } = route.params;

  const sourceLabel = {
    photo: 'AI Photo Analysis',
    barcode: 'Barcode Lookup',
    search: 'Food Search',
  }[source];

  const sourceBadgeColor = {
    photo: Colors.primary,
    barcode: '#6366F1',
    search: Colors.info,
  }[source];

  const microRows: { label: string; value: number; unit: string }[] = [];
  if (foodItem.micros) {
    const m = foodItem.micros;
    if (m.sodium != null) microRows.push({ label: 'Sodium', value: Math.round(m.sodium), unit: 'mg' });
    if (m.cholesterol != null) microRows.push({ label: 'Cholesterol', value: Math.round(m.cholesterol), unit: 'mg' });
    if (m.potassium != null) microRows.push({ label: 'Potassium', value: Math.round(m.potassium), unit: 'mg' });
    if (m.calcium != null) microRows.push({ label: 'Calcium', value: Math.round(m.calcium), unit: 'mg' });
    if (m.iron != null) microRows.push({ label: 'Iron', value: Math.round(m.iron * 10) / 10, unit: 'mg' });
    if (m.vitaminC != null) microRows.push({ label: 'Vitamin C', value: Math.round(m.vitaminC), unit: 'mg' });
    if (m.saturatedFat != null) microRows.push({ label: 'Saturated Fat', value: Math.round(m.saturatedFat * 10) / 10, unit: 'g' });
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <View style={styles.hero}>
          {foodItem.imageUrl ? (
            <Image source={{ uri: foodItem.imageUrl }} style={styles.heroImage} />
          ) : (
            <View style={styles.heroPlaceholder}>
              <Text style={styles.heroEmoji}>🍽️</Text>
            </View>
          )}

          {/* Source badge */}
          <View style={[styles.sourceBadge, { backgroundColor: sourceBadgeColor }]}>
            <Ionicons
              name={source === 'photo' ? 'sparkles' : source === 'barcode' ? 'barcode' : 'search'}
              size={12}
              color="#fff"
            />
            <Text style={styles.sourceBadgeText}>{sourceLabel}</Text>
          </View>
        </View>

        {/* Name + brand */}
        <View style={styles.nameSection}>
          <Text style={styles.foodName}>{foodItem.name}</Text>
          {foodItem.brand && <Text style={styles.brandName}>{foodItem.brand}</Text>}
          <Text style={styles.serving}>
            Serving: {foodItem.servingSize} {foodItem.servingUnit}
          </Text>
        </View>

        {/* Calorie spotlight */}
        <View style={[styles.calorieSpotlight, Shadow.md]}>
          <View style={styles.calorieMain}>
            <Text style={styles.calorieValue}>{foodItem.calories}</Text>
            <Text style={styles.calorieUnit}>kcal</Text>
          </View>
          <Text style={styles.calorieNote}>per serving</Text>
        </View>

        {/* Macros */}
        <Text style={styles.sectionTitle}>Macronutrients</Text>
        <View style={styles.macrosGrid}>
          <MacroPill
            label="Protein"
            value={foodItem.macros.protein}
            color={Colors.protein}
            bgColor={Colors.proteinBg}
          />
          <MacroPill
            label="Carbs"
            value={foodItem.macros.carbs}
            color={Colors.carbs}
            bgColor={Colors.carbsBg}
          />
          <MacroPill
            label="Fat"
            value={foodItem.macros.fat}
            color={Colors.fat}
            bgColor={Colors.fatBg}
          />
          {foodItem.macros.fiber != null && (
            <MacroPill
              label="Fiber"
              value={foodItem.macros.fiber}
              color={Colors.fiber}
              bgColor={Colors.fiberBg}
            />
          )}
        </View>

        {/* Sugar if available */}
        {foodItem.macros.sugar != null && (
          <View style={styles.sugarRow}>
            <Ionicons name="nutrition-outline" size={16} color={Colors.textSecondary} />
            <Text style={styles.sugarText}>
              Includes {Math.round(foodItem.macros.sugar)}g sugar
            </Text>
          </View>
        )}

        {/* Micros */}
        {microRows.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Additional Nutrition</Text>
            <View style={[styles.microsCard, Shadow.sm]}>
              {microRows.map((row, i) => (
                <View
                  key={row.label}
                  style={[styles.microRow, i < microRows.length - 1 && styles.microRowBorder]}
                >
                  <Text style={styles.microLabel}>{row.label}</Text>
                  <Text style={styles.microValue}>
                    {row.value} {row.unit}
                  </Text>
                </View>
              ))}
            </View>
          </>
        )}

        {/* Source disclaimer */}
        {foodItem.source === 'demo' && (
          <View style={styles.demoDisclaimer}>
            <Ionicons name="information-circle-outline" size={16} color={Colors.warning} />
            <Text style={styles.demoDisclaimerText}>
              Demo data — approximate values only. Configure a real API in Settings for accurate nutrition info.
            </Text>
          </View>
        )}
      </ScrollView>

      {/* CTA */}
      <View style={[styles.cta, { paddingBottom: insets.bottom + Spacing.md }]}>
        <TouchableOpacity
          style={styles.ctaBtn}
          onPress={() => navigation.navigate('AddToLog', { foodItem })}
          activeOpacity={0.85}
        >
          <Ionicons name="add-circle" size={22} color="#fff" />
          <Text style={styles.ctaBtnText}>Add to Log</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.ctaSecondary}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.ctaSecondaryText}>Discard</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  content: { paddingHorizontal: Spacing.base },

  hero: {
    height: 220,
    marginHorizontal: -Spacing.base,
    marginBottom: Spacing.lg,
    position: 'relative',
    backgroundColor: Colors.surfaceAlt,
    overflow: 'hidden',
  },
  heroImage: { width: '100%', height: '100%' },
  heroPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primaryBg,
  },
  heroEmoji: { fontSize: 80 },

  sourceBadge: {
    position: 'absolute',
    bottom: Spacing.md,
    left: Spacing.base,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 5,
    borderRadius: Radius.full,
  },
  sourceBadgeText: {
    color: '#fff',
    fontSize: Typography.xs,
    fontWeight: Typography.semiBold,
  },

  nameSection: { marginBottom: Spacing.lg },
  foodName: {
    fontSize: Typography.xxl,
    fontWeight: Typography.bold,
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  brandName: {
    fontSize: Typography.base,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  serving: { fontSize: Typography.sm, color: Colors.textMuted },

  calorieSpotlight: {
    backgroundColor: Colors.primaryDark,
    borderRadius: Radius.xl,
    paddingVertical: Spacing.lg,
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  calorieMain: { flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  calorieValue: {
    fontSize: Typography.xxxl,
    fontWeight: Typography.bold,
    color: '#fff',
  },
  calorieUnit: {
    fontSize: Typography.lg,
    fontWeight: Typography.medium,
    color: 'rgba(255,255,255,0.75)',
    paddingBottom: 4,
  },
  calorieNote: {
    fontSize: Typography.sm,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 2,
  },

  sectionTitle: {
    fontSize: Typography.md,
    fontWeight: Typography.semiBold,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  macrosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },

  sugarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.lg,
    backgroundColor: Colors.carbsBg,
    padding: Spacing.sm,
    borderRadius: Radius.md,
  },
  sugarText: { fontSize: Typography.sm, color: Colors.textSecondary },

  microsCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    marginBottom: Spacing.lg,
  },
  microRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
  },
  microRowBorder: { borderBottomWidth: 1, borderBottomColor: Colors.border },
  microLabel: { fontSize: Typography.base, color: Colors.textSecondary },
  microValue: { fontSize: Typography.base, fontWeight: Typography.medium, color: Colors.text },

  demoDisclaimer: {
    flexDirection: 'row',
    gap: Spacing.sm,
    backgroundColor: '#FFFBEB',
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    alignItems: 'flex-start',
  },
  demoDisclaimerText: {
    flex: 1,
    fontSize: Typography.sm,
    color: '#92400E',
    lineHeight: Typography.lineHeightBase,
  },

  cta: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    padding: Spacing.base,
    gap: Spacing.sm,
  },
  ctaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
  },
  ctaBtnText: {
    fontSize: Typography.base,
    fontWeight: Typography.semiBold,
    color: '#fff',
  },
  ctaSecondary: { alignItems: 'center', paddingVertical: Spacing.sm },
  ctaSecondaryText: { fontSize: Typography.base, color: Colors.textSecondary },
});
