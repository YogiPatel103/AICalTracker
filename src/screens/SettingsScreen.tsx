import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { Colors, Typography, Spacing, Radius, Shadow } from '../theme';
import { useApp } from '../context/AppContext';
import { clearAllEntries } from '../storage/storage';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { settings, updateSettings, reload } = useApp();

  const [appId, setAppId] = useState(settings.nutritionixAppId);
  const [apiKey, setApiKey] = useState(settings.nutritionixApiKey);
  const [showKey, setShowKey] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [calGoal, setCalGoal] = useState(String(settings.dailyCalorieGoal));
  const [proteinGoal, setProteinGoal] = useState(String(settings.dailyProteinGoal));
  const [carbsGoal, setCarbsGoal] = useState(String(settings.dailyCarbsGoal));
  const [fatGoal, setFatGoal] = useState(String(settings.dailyFatGoal));

  const hasNutritionixKeys = appId.trim() !== '' && apiKey.trim() !== '';

  const handleSaveCredentials = async () => {
    setIsSaving(true);
    await updateSettings({
      nutritionixAppId: appId.trim(),
      nutritionixApiKey: apiKey.trim(),
      nutritionProvider: hasNutritionixKeys ? 'nutritionix' : 'demo',
    });
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setIsSaving(false);
    Alert.alert('Saved', 'API credentials saved. Using Nutritionix for lookups.');
  };

  const handleSaveGoals = async () => {
    const cal = parseInt(calGoal, 10);
    const p = parseInt(proteinGoal, 10);
    const c = parseInt(carbsGoal, 10);
    const f = parseInt(fatGoal, 10);

    if (!cal || !p || !c || !f) {
      Alert.alert('Invalid', 'Please enter valid numeric goals.');
      return;
    }
    await updateSettings({
      dailyCalorieGoal: cal,
      dailyProteinGoal: p,
      dailyCarbsGoal: c,
      dailyFatGoal: f,
    });
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert('Saved', 'Daily goals updated!');
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'This will permanently delete your entire food log. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Data',
          style: 'destructive',
          onPress: async () => {
            await clearAllEntries();
            await reload();
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            Alert.alert('Done', 'All food log data has been cleared.');
          },
        },
      ],
    );
  };

  const handleSwitchProvider = async (provider: 'demo' | 'nutritionix' | 'openfoodfacts') => {
    if (provider === 'nutritionix' && !hasNutritionixKeys) {
      Alert.alert('API Key Required', 'Please enter your Nutritionix credentials below first.');
      return;
    }
    await updateSettings({ nutritionProvider: provider });
    await Haptics.selectionAsync();
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + Spacing.md, paddingBottom: insets.bottom + Spacing.xxl }]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.pageTitle}>Settings</Text>

      {/* ── Provider ──────────────────────────────────────────── */}
      <SectionHeader title="Nutrition Provider" />
      <View style={[styles.card, Shadow.sm]}>
        <ProviderOption
          title="Demo AI"
          subtitle="Works offline, no API key needed. Approximate values only."
          icon="sparkles-outline"
          active={settings.nutritionProvider === 'demo'}
          onPress={() => handleSwitchProvider('demo')}
        />
        <View style={styles.divider} />
        <ProviderOption
          title="Open Food Facts"
          subtitle="Free barcode database. No key needed. Limited search."
          icon="barcode-outline"
          active={settings.nutritionProvider === 'openfoodfacts'}
          onPress={() => handleSwitchProvider('openfoodfacts')}
        />
        <View style={styles.divider} />
        <ProviderOption
          title="Nutritionix"
          subtitle={hasNutritionixKeys ? 'API key configured ✓' : 'Requires free API key (see below)'}
          icon="nutrition-outline"
          active={settings.nutritionProvider === 'nutritionix'}
          badge={hasNutritionixKeys ? undefined : 'Key needed'}
          onPress={() => handleSwitchProvider('nutritionix')}
        />
      </View>

      {/* ── Nutritionix credentials ───────────────────────────── */}
      <SectionHeader
        title="Nutritionix API Keys"
        subtitle="Get a free key at developer.nutritionix.com"
      />
      <View style={[styles.card, Shadow.sm]}>
        <View style={styles.fieldRow}>
          <Text style={styles.fieldLabel}>App ID</Text>
          <TextInput
            style={styles.fieldInput}
            value={appId}
            onChangeText={setAppId}
            placeholder="e.g. abc123de"
            placeholderTextColor={Colors.textMuted}
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>
        <View style={styles.divider} />
        <View style={styles.fieldRow}>
          <Text style={styles.fieldLabel}>API Key</Text>
          <View style={styles.keyInputWrap}>
            <TextInput
              style={[styles.fieldInput, { flex: 1 }]}
              value={apiKey}
              onChangeText={setApiKey}
              placeholder="Paste API key here"
              placeholderTextColor={Colors.textMuted}
              secureTextEntry={!showKey}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity onPress={() => setShowKey((s) => !s)} style={styles.eyeBtn}>
              <Ionicons
                name={showKey ? 'eye-off-outline' : 'eye-outline'}
                size={18}
                color={Colors.textSecondary}
              />
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.divider} />
        <TouchableOpacity
          style={[styles.saveCredBtn, isSaving && styles.saveBtnDisabled]}
          onPress={handleSaveCredentials}
          disabled={isSaving}
        >
          <Ionicons name="save-outline" size={18} color={Colors.primary} />
          <Text style={styles.saveCredBtnText}>{isSaving ? 'Saving…' : 'Save Credentials'}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.infoBox}>
        <Ionicons name="information-circle-outline" size={16} color={Colors.info} />
        <Text style={styles.infoText}>
          API credentials are stored in the device's secure keychain (expo-secure-store) and never sent anywhere except the Nutritionix API. Photo analysis requires a backend — Demo AI is used for photos regardless of provider.
        </Text>
      </View>

      {/* ── Daily Goals ───────────────────────────────────────── */}
      <SectionHeader title="Daily Goals" />
      <View style={[styles.card, Shadow.sm]}>
        <GoalRow label="Calories" unit="kcal" value={calGoal} onChange={setCalGoal} color={Colors.calories} />
        <View style={styles.divider} />
        <GoalRow label="Protein" unit="g" value={proteinGoal} onChange={setProteinGoal} color={Colors.protein} />
        <View style={styles.divider} />
        <GoalRow label="Carbs" unit="g" value={carbsGoal} onChange={setCarbsGoal} color={Colors.carbs} />
        <View style={styles.divider} />
        <GoalRow label="Fat" unit="g" value={fatGoal} onChange={setFatGoal} color={Colors.fat} />
        <View style={styles.divider} />
        <TouchableOpacity style={styles.saveCredBtn} onPress={handleSaveGoals}>
          <Ionicons name="checkmark-circle-outline" size={18} color={Colors.primary} />
          <Text style={styles.saveCredBtnText}>Save Goals</Text>
        </TouchableOpacity>
      </View>

      {/* ── Danger zone ───────────────────────────────────────── */}
      <SectionHeader title="Danger Zone" />
      <TouchableOpacity style={[styles.dangerBtn, Shadow.sm]} onPress={handleClearData}>
        <Ionicons name="trash-outline" size={20} color={Colors.error} />
        <View style={styles.dangerBtnInfo}>
          <Text style={styles.dangerBtnTitle}>Clear All Data</Text>
          <Text style={styles.dangerBtnSubtitle}>Permanently delete your entire food log</Text>
        </View>
        <Ionicons name="chevron-forward" size={16} color={Colors.error} />
      </TouchableOpacity>

      {/* ── App info ──────────────────────────────────────────── */}
      <View style={styles.appInfo}>
        <Text style={styles.appInfoText}>AI Calorie Tracker · v1.0.0</Text>
        <Text style={styles.appInfoSub}>Built with Expo · Open Food Facts · Nutritionix</Text>
      </View>
    </ScrollView>
  );
}

function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {subtitle && <Text style={styles.sectionSubtitle}>{subtitle}</Text>}
    </View>
  );
}

function ProviderOption({
  title, subtitle, icon, active, badge, onPress,
}: {
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  active: boolean;
  badge?: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity style={styles.providerRow} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.providerIconWrap, active && styles.providerIconActive]}>
        <Ionicons name={icon} size={20} color={active ? Colors.primary : Colors.textSecondary} />
      </View>
      <View style={styles.providerInfo}>
        <View style={styles.providerTitleRow}>
          <Text style={styles.providerTitle}>{title}</Text>
          {badge && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{badge}</Text>
            </View>
          )}
        </View>
        <Text style={styles.providerSubtitle} numberOfLines={2}>{subtitle}</Text>
      </View>
      <View style={[styles.radioOuter, active && styles.radioOuterActive]}>
        {active && <View style={styles.radioInner} />}
      </View>
    </TouchableOpacity>
  );
}

function GoalRow({ label, unit, value, onChange, color }: {
  label: string; unit: string; value: string; onChange: (v: string) => void; color: string;
}) {
  return (
    <View style={styles.fieldRow}>
      <View style={styles.goalLabelWrap}>
        <View style={[styles.goalDot, { backgroundColor: color }]} />
        <Text style={styles.fieldLabel}>{label}</Text>
      </View>
      <View style={styles.goalInputWrap}>
        <TextInput
          style={[styles.goalInput]}
          value={value}
          onChangeText={onChange}
          keyboardType="number-pad"
          selectTextOnFocus
        />
        <Text style={styles.goalUnit}>{unit}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  content: { paddingHorizontal: Spacing.base },

  pageTitle: {
    fontSize: Typography.xxl,
    fontWeight: Typography.bold,
    color: Colors.text,
    marginBottom: Spacing.lg,
  },

  sectionHeader: { marginTop: Spacing.lg, marginBottom: Spacing.sm },
  sectionTitle: {
    fontSize: Typography.sm,
    fontWeight: Typography.semiBold,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  sectionSubtitle: { fontSize: Typography.xs, color: Colors.textMuted, marginTop: 2 },

  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    overflow: 'hidden',
  },
  divider: { height: 1, backgroundColor: Colors.border, marginLeft: Spacing.base },

  providerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    gap: Spacing.md,
  },
  providerIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  providerIconActive: { backgroundColor: Colors.primaryBg },
  providerInfo: { flex: 1 },
  providerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: 2 },
  providerTitle: { fontSize: Typography.base, fontWeight: Typography.medium, color: Colors.text },
  providerSubtitle: { fontSize: Typography.sm, color: Colors.textSecondary, lineHeight: 18 },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  radioOuterActive: { borderColor: Colors.primary },
  radioInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.primary },
  badge: {
    backgroundColor: Colors.carbsBg,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  badgeText: { fontSize: 10, color: Colors.warning, fontWeight: Typography.medium },

  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    gap: Spacing.md,
  },
  fieldLabel: {
    fontSize: Typography.base,
    color: Colors.textSecondary,
    width: 60,
    flexShrink: 0,
  },
  fieldInput: {
    flex: 1,
    fontSize: Typography.base,
    color: Colors.text,
    padding: 0,
  },
  keyInputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  eyeBtn: { padding: Spacing.xs },

  saveCredBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
  },
  saveCredBtnText: {
    fontSize: Typography.base,
    fontWeight: Typography.medium,
    color: Colors.primary,
  },
  saveBtnDisabled: { opacity: 0.6 },

  goalLabelWrap: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, width: 80 },
  goalDot: { width: 8, height: 8, borderRadius: 4, flexShrink: 0 },
  goalInputWrap: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  goalInput: {
    fontSize: Typography.base,
    fontWeight: Typography.semiBold,
    color: Colors.text,
    textAlign: 'right',
    minWidth: 64,
    backgroundColor: Colors.surfaceAlt,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.sm,
  },
  goalUnit: { fontSize: Typography.sm, color: Colors.textSecondary },

  infoBox: {
    flexDirection: 'row',
    gap: Spacing.sm,
    backgroundColor: '#EFF6FF',
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginTop: Spacing.md,
    alignItems: 'flex-start',
  },
  infoText: {
    flex: 1,
    fontSize: Typography.xs,
    color: '#1E40AF',
    lineHeight: 18,
  },

  dangerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: '#FEE2E2',
  },
  dangerBtnInfo: { flex: 1 },
  dangerBtnTitle: { fontSize: Typography.base, fontWeight: Typography.medium, color: Colors.error },
  dangerBtnSubtitle: { fontSize: Typography.sm, color: Colors.textSecondary, marginTop: 2 },

  appInfo: {
    alignItems: 'center',
    marginTop: Spacing.xxl,
    gap: Spacing.xs,
  },
  appInfoText: { fontSize: Typography.sm, color: Colors.textMuted },
  appInfoSub: { fontSize: Typography.xs, color: Colors.textMuted },
});
