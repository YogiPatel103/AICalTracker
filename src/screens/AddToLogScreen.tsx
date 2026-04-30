import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { Colors, Typography, Spacing, Radius, Shadow } from '../theme';
import { RootStackParamList } from '../navigation/types';
import { useApp } from '../context/AppContext';
import { generateId } from '../storage/storage';
import { LogEntry } from '../models/LogEntry';
import MacroPill from '../components/MacroPill';

type Route = RouteProp<RootStackParamList, 'AddToLog'>;

const MEAL_TYPES: { key: LogEntry['mealType']; label: string; emoji: string }[] = [
  { key: 'breakfast', label: 'Breakfast', emoji: '🌅' },
  { key: 'lunch', label: 'Lunch', emoji: '☀️' },
  { key: 'dinner', label: 'Dinner', emoji: '🌙' },
  { key: 'snack', label: 'Snack', emoji: '🍎' },
];

export default function AddToLogScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute<Route>();
  const { foodItem } = route.params;
  const { addEntry } = useApp();

  const [quantity, setQuantity] = useState('1');
  const [mealType, setMealType] = useState<LogEntry['mealType']>('snack');
  const [isSaving, setIsSaving] = useState(false);

  const qty = Math.max(parseFloat(quantity) || 0, 0);
  const adjustedCalories = Math.round(foodItem.calories * qty);
  const adjustedProtein = Math.round(foodItem.macros.protein * qty * 10) / 10;
  const adjustedCarbs = Math.round(foodItem.macros.carbs * qty * 10) / 10;
  const adjustedFat = Math.round(foodItem.macros.fat * qty * 10) / 10;

  const handleSave = async () => {
    if (qty <= 0) {
      Alert.alert('Invalid quantity', 'Please enter a quantity greater than 0.');
      return;
    }

    setIsSaving(true);
    try {
      const entry: LogEntry = {
        id: generateId(),
        timestamp: Date.now(),
        foodItem,
        quantity: qty,
        mealType,
      };
      await addEntry(entry);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      // Navigate back to home
      navigation.reset({ index: 0, routes: [{ name: 'MainTabs' as never }] });
    } catch {
      Alert.alert('Error', 'Could not save entry. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const adjust = (delta: number) => {
    const current = parseFloat(quantity) || 1;
    const next = Math.max(0.25, Math.round((current + delta) * 4) / 4);
    setQuantity(String(next));
    Haptics.selectionAsync();
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Food header */}
        <View style={[styles.foodHeader, Shadow.sm]}>
          <View style={styles.foodIconWrap}>
            <Text style={styles.foodEmoji}>🍽️</Text>
          </View>
          <View style={styles.foodHeaderInfo}>
            <Text style={styles.foodName} numberOfLines={2}>{foodItem.name}</Text>
            {foodItem.brand && <Text style={styles.foodBrand}>{foodItem.brand}</Text>}
            <Text style={styles.servingBase}>
              1 serving = {foodItem.servingSize} {foodItem.servingUnit}
            </Text>
          </View>
        </View>

        {/* Quantity picker */}
        <Text style={styles.sectionTitle}>Servings</Text>
        <View style={[styles.quantityCard, Shadow.sm]}>
          <TouchableOpacity style={styles.qtyBtn} onPress={() => adjust(-0.5)}>
            <Ionicons name="remove" size={24} color={Colors.text} />
          </TouchableOpacity>
          <View style={styles.qtyInputWrap}>
            <TextInput
              style={styles.qtyInput}
              value={quantity}
              onChangeText={setQuantity}
              keyboardType="decimal-pad"
              selectTextOnFocus
            />
            <Text style={styles.qtyLabel}>servings</Text>
          </View>
          <TouchableOpacity style={styles.qtyBtn} onPress={() => adjust(0.5)}>
            <Ionicons name="add" size={24} color={Colors.text} />
          </TouchableOpacity>
        </View>

        {/* Quick amounts */}
        <View style={styles.quickAmounts}>
          {[0.5, 1, 1.5, 2].map((v) => (
            <TouchableOpacity
              key={v}
              style={[styles.quickBtn, parseFloat(quantity) === v && styles.quickBtnActive]}
              onPress={() => { setQuantity(String(v)); Haptics.selectionAsync(); }}
            >
              <Text style={[styles.quickBtnText, parseFloat(quantity) === v && styles.quickBtnTextActive]}>
                {v}×
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Meal type */}
        <Text style={styles.sectionTitle}>Meal</Text>
        <View style={styles.mealTypes}>
          {MEAL_TYPES.map((m) => (
            <TouchableOpacity
              key={m.key}
              style={[styles.mealType, mealType === m.key && styles.mealTypeActive]}
              onPress={() => { setMealType(m.key); Haptics.selectionAsync(); }}
            >
              <Text style={styles.mealEmoji}>{m.emoji}</Text>
              <Text style={[styles.mealLabel, mealType === m.key && styles.mealLabelActive]}>
                {m.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Nutrition preview */}
        <Text style={styles.sectionTitle}>Nutrition ({qty === 1 ? '1 serving' : `${qty} servings`})</Text>
        <View style={[styles.nutritionPreview, Shadow.sm]}>
          <View style={styles.calRow}>
            <Text style={styles.calLabel}>Total Calories</Text>
            <Text style={styles.calValue}>{adjustedCalories} kcal</Text>
          </View>
          <View style={styles.macrosPillRow}>
            <MacroPill label="Protein" value={adjustedProtein} color={Colors.protein} bgColor={Colors.proteinBg} size="sm" />
            <MacroPill label="Carbs" value={adjustedCarbs} color={Colors.carbs} bgColor={Colors.carbsBg} size="sm" />
            <MacroPill label="Fat" value={adjustedFat} color={Colors.fat} bgColor={Colors.fatBg} size="sm" />
          </View>
        </View>
      </ScrollView>

      {/* Save button */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.md }]}>
        <TouchableOpacity
          style={[styles.saveBtn, isSaving && styles.saveBtnDisabled]}
          onPress={handleSave}
          disabled={isSaving}
          activeOpacity={0.85}
        >
          <Ionicons name="checkmark-circle" size={22} color="#fff" />
          <Text style={styles.saveBtnText}>{isSaving ? 'Saving…' : 'Save to Log'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.base },

  foodHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    gap: Spacing.md,
  },
  foodIconWrap: {
    width: 56,
    height: 56,
    borderRadius: Radius.md,
    backgroundColor: Colors.primaryBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  foodEmoji: { fontSize: 30 },
  foodHeaderInfo: { flex: 1 },
  foodName: {
    fontSize: Typography.md,
    fontWeight: Typography.semiBold,
    color: Colors.text,
    marginBottom: 2,
  },
  foodBrand: { fontSize: Typography.sm, color: Colors.textSecondary, marginBottom: 2 },
  servingBase: { fontSize: Typography.xs, color: Colors.textMuted },

  sectionTitle: {
    fontSize: Typography.md,
    fontWeight: Typography.semiBold,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },

  quantityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  qtyBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceAlt,
    borderRadius: Radius.md,
  },
  qtyInputWrap: { flex: 1, alignItems: 'center' },
  qtyInput: {
    fontSize: Typography.xxl,
    fontWeight: Typography.bold,
    color: Colors.text,
    textAlign: 'center',
    minWidth: 80,
  },
  qtyLabel: { fontSize: Typography.xs, color: Colors.textMuted, marginTop: -4 },

  quickAmounts: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  quickBtn: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  quickBtnActive: {
    backgroundColor: Colors.primaryBg,
    borderColor: Colors.primary,
  },
  quickBtnText: {
    fontSize: Typography.sm,
    fontWeight: Typography.medium,
    color: Colors.textSecondary,
  },
  quickBtnTextActive: { color: Colors.primaryDark },

  mealTypes: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  mealType: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceAlt,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  mealTypeActive: {
    backgroundColor: Colors.primaryBg,
    borderColor: Colors.primary,
  },
  mealEmoji: { fontSize: 20, marginBottom: 4 },
  mealLabel: { fontSize: Typography.xs, color: Colors.textSecondary },
  mealLabelActive: { color: Colors.primaryDark, fontWeight: Typography.medium },

  nutritionPreview: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  calRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  calLabel: { fontSize: Typography.base, color: Colors.textSecondary },
  calValue: {
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    color: Colors.calories,
  },
  macrosPillRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },

  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    padding: Spacing.base,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
  },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: {
    fontSize: Typography.base,
    fontWeight: Typography.semiBold,
    color: '#fff',
  },
});
