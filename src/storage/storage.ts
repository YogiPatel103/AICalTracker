import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { LogEntry } from '../models/LogEntry';
import { FoodItem } from '../models/FoodItem';

const KEYS = {
  LOG_ENTRIES: 'log_entries',
  SETTINGS: 'app_settings',
};

// Secure storage helpers — SecureStore on device, AsyncStorage fallback (web/test)
const SECURE_KEYS = {
  NUTRITIONIX_APP_ID: 'nutritionix_app_id',
  NUTRITIONIX_API_KEY: 'nutritionix_api_key',
};

async function secureSet(key: string, value: string): Promise<void> {
  try {
    await SecureStore.setItemAsync(key, value);
  } catch {
    await AsyncStorage.setItem(`secure_${key}`, value);
  }
}

async function secureGet(key: string): Promise<string> {
  try {
    return (await SecureStore.getItemAsync(key)) ?? '';
  } catch {
    return (await AsyncStorage.getItem(`secure_${key}`)) ?? '';
  }
}

// ─── Settings ────────────────────────────────────────────────────────────────

export interface AppSettings {
  nutritionProvider: 'demo' | 'nutritionix' | 'openfoodfacts';
  nutritionixAppId: string;
  nutritionixApiKey: string;
  units: 'metric' | 'imperial';
  dailyCalorieGoal: number;
  dailyProteinGoal: number;
  dailyCarbsGoal: number;
  dailyFatGoal: number;
}

export const DEFAULT_SETTINGS: AppSettings = {
  nutritionProvider: 'demo',
  nutritionixAppId: '',
  nutritionixApiKey: '',
  units: 'metric',
  dailyCalorieGoal: 2000,
  dailyProteinGoal: 150,
  dailyCarbsGoal: 250,
  dailyFatGoal: 65,
};

export async function loadSettings(): Promise<AppSettings> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.SETTINGS);
    const base: AppSettings = raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : { ...DEFAULT_SETTINGS };
    // Load sensitive credentials from SecureStore
    base.nutritionixAppId = await secureGet(SECURE_KEYS.NUTRITIONIX_APP_ID);
    base.nutritionixApiKey = await secureGet(SECURE_KEYS.NUTRITIONIX_API_KEY);
    return base;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: Partial<AppSettings>): Promise<void> {
  // Save sensitive credentials to SecureStore
  if (settings.nutritionixAppId !== undefined) {
    await secureSet(SECURE_KEYS.NUTRITIONIX_APP_ID, settings.nutritionixAppId);
  }
  if (settings.nutritionixApiKey !== undefined) {
    await secureSet(SECURE_KEYS.NUTRITIONIX_API_KEY, settings.nutritionixApiKey);
  }
  // Strip sensitive fields before saving non-sensitive settings to AsyncStorage
  const { nutritionixAppId, nutritionixApiKey, ...rest } = settings;
  if (Object.keys(rest).length > 0) {
    const current = await loadSettings();
    const { nutritionixAppId: _a, nutritionixApiKey: _b, ...currentRest } = current;
    await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify({ ...currentRest, ...rest }));
  }
}

// ─── Log Entries ─────────────────────────────────────────────────────────────

export async function loadAllEntries(): Promise<LogEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.LOG_ENTRIES);
    if (!raw) return [];
    return JSON.parse(raw) as LogEntry[];
  } catch {
    return [];
  }
}

export async function saveEntry(entry: LogEntry): Promise<void> {
  const entries = await loadAllEntries();
  entries.push(entry);
  await AsyncStorage.setItem(KEYS.LOG_ENTRIES, JSON.stringify(entries));
}

export async function deleteEntry(id: string): Promise<void> {
  const entries = await loadAllEntries();
  const filtered = entries.filter((e) => e.id !== id);
  await AsyncStorage.setItem(KEYS.LOG_ENTRIES, JSON.stringify(filtered));
}

export async function clearAllEntries(): Promise<void> {
  await AsyncStorage.setItem(KEYS.LOG_ENTRIES, JSON.stringify([]));
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

export function dateKey(timestamp: number): string {
  return new Date(timestamp).toISOString().split('T')[0];
}

export function todayKey(): string {
  return new Date().toISOString().split('T')[0];
}

export function entriesForDate(entries: LogEntry[], date: string): LogEntry[] {
  return entries.filter((e) => dateKey(e.timestamp) === date);
}

export function calcTotals(entries: LogEntry[]) {
  return entries.reduce(
    (acc, e) => {
      const qty = e.quantity;
      acc.calories += e.foodItem.calories * qty;
      acc.protein += e.foodItem.macros.protein * qty;
      acc.carbs += e.foodItem.macros.carbs * qty;
      acc.fat += e.foodItem.macros.fat * qty;
      return acc;
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/** Returns last N days as YYYY-MM-DD strings (oldest first) */
export function lastNDays(n: number): string[] {
  const days: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().split('T')[0]);
  }
  return days;
}

/** Alias for FoodItem snapshot used in search results */
export type FoodSearchResult = Omit<FoodItem, 'id'>;
