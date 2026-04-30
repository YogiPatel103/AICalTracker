/**
 * Nutritionix Provider
 *
 * Requires credentials from https://developer.nutritionix.com/
 * Set them in the Settings screen of the app.
 *
 * Free tier: 500 calls/day — enough for personal use.
 *
 * Endpoints used:
 *   POST /v2/natural/nutrients  → text-based food lookup
 *   GET  /v2/search/item?upc=   → barcode lookup
 */

import { FoodItem, Macros, Micros } from '../models/FoodItem';
import { NutritionProvider } from './types';
import { AppSettings } from '../storage/storage';
import { generateId } from '../storage/storage';
import { demoProvider } from './demoProvider';

const BASE = 'https://trackapi.nutritionix.com';

function headers(settings: AppSettings): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    'x-app-id': settings.nutritionixAppId,
    'x-app-key': settings.nutritionixApiKey,
  };
}

function parseFoodItem(food: Record<string, unknown>): FoodItem {
  const m = food as {
    food_name: string;
    brand_name?: string;
    nf_calories: number;
    serving_qty: number;
    serving_unit: string;
    nf_total_fat: number;
    nf_saturated_fat?: number;
    nf_cholesterol?: number;
    nf_sodium?: number;
    nf_total_carbohydrate: number;
    nf_dietary_fiber?: number;
    nf_sugars?: number;
    nf_protein: number;
    nf_potassium?: number;
    nf_p?: number;
    photo?: { thumb?: string };
    upc?: string;
  };

  const macros: Macros = {
    protein: m.nf_protein ?? 0,
    carbs: m.nf_total_carbohydrate ?? 0,
    fat: m.nf_total_fat ?? 0,
    fiber: m.nf_dietary_fiber ?? undefined,
    sugar: m.nf_sugars ?? undefined,
  };

  const micros: Micros = {
    sodium: m.nf_sodium ?? undefined,
    cholesterol: m.nf_cholesterol ?? undefined,
    potassium: m.nf_potassium ?? undefined,
    saturatedFat: m.nf_saturated_fat ?? undefined,
  };

  return {
    id: generateId(),
    name: m.food_name,
    brand: m.brand_name ?? undefined,
    calories: Math.round(m.nf_calories ?? 0),
    servingSize: m.serving_qty ?? 1,
    servingUnit: m.serving_unit ?? 'serving',
    macros,
    micros,
    imageUrl: m.photo?.thumb ?? undefined,
    barcode: m.upc ?? undefined,
    source: 'nutritionix',
  };
}

export function createNutritionixProvider(settings: AppSettings): NutritionProvider {
  const hasCredentials =
    settings.nutritionixAppId.trim() !== '' && settings.nutritionixApiKey.trim() !== '';

  return {
    async analyzePhoto(imageUri: string): Promise<FoodItem[]> {
      // Nutritionix doesn't offer a vision API in the free tier
      // If credentials are present, try a generic query; otherwise demo
      if (!hasCredentials) return demoProvider.analyzePhoto(imageUri);
      return demoProvider.analyzePhoto(imageUri);
    },

    async lookupBarcode(barcode: string): Promise<FoodItem | null> {
      if (!hasCredentials) return null;
      try {
        const res = await fetch(`${BASE}/v2/search/item?upc=${encodeURIComponent(barcode)}`, {
          headers: headers(settings),
        });
        if (!res.ok) return null;
        const data = await res.json() as { foods?: Record<string, unknown>[] };
        if (!data.foods || data.foods.length === 0) return null;
        return parseFoodItem(data.foods[0]);
      } catch {
        return null;
      }
    },

    async searchFood(query: string): Promise<FoodItem[]> {
      if (!hasCredentials) return demoProvider.searchFood(query);
      try {
        const res = await fetch(`${BASE}/v2/natural/nutrients`, {
          method: 'POST',
          headers: headers(settings),
          body: JSON.stringify({ query }),
        });
        if (!res.ok) return demoProvider.searchFood(query);
        const data = await res.json() as { foods?: Record<string, unknown>[] };
        if (!data.foods) return [];
        return data.foods.map(parseFoodItem);
      } catch {
        return demoProvider.searchFood(query);
      }
    },
  };
}
