/**
 * Open Food Facts Provider (barcode lookup — completely free, no key needed)
 * https://world.openfoodfacts.org/
 */

import { FoodItem } from '../models/FoodItem';
import { NutritionProvider } from './types';
import { generateId } from '../storage/storage';
import { demoProvider } from './demoProvider';

const BASE = 'https://world.openfoodfacts.org/api/v0/product';

function parseProduct(product: Record<string, unknown>): FoodItem | null {
  const nutriments = (product.nutriments ?? {}) as Record<string, number>;

  const name =
    (product.product_name_en as string) ||
    (product.product_name as string) ||
    null;
  if (!name) return null;

  const calories = nutriments['energy-kcal_100g'] ?? nutriments['energy-kcal'] ?? 0;
  const serving = parseFloat((product.serving_size as string) ?? '100') || 100;

  return {
    id: generateId(),
    name,
    brand: (product.brands as string) ?? undefined,
    calories: Math.round(calories),
    servingSize: serving,
    servingUnit: 'g',
    barcode: (product.code as string) ?? undefined,
    source: 'openfoodfacts',
    macros: {
      protein: nutriments.proteins_100g ?? 0,
      carbs: nutriments.carbohydrates_100g ?? 0,
      fat: nutriments.fat_100g ?? 0,
      fiber: nutriments.fiber_100g ?? undefined,
      sugar: nutriments.sugars_100g ?? undefined,
    },
    micros: {
      sodium: nutriments.sodium_100g ? nutriments.sodium_100g * 1000 : undefined,
      calcium: nutriments.calcium_100g ? nutriments.calcium_100g * 1000 : undefined,
      iron: nutriments.iron_100g ? nutriments.iron_100g * 1000 : undefined,
      potassium: nutriments.potassium_100g ? nutriments.potassium_100g * 1000 : undefined,
      cholesterol: nutriments.cholesterol_100g ? nutriments.cholesterol_100g * 1000 : undefined,
      saturatedFat: nutriments['saturated-fat_100g'] ?? undefined,
      transFat: nutriments['trans-fat_100g'] ?? undefined,
    },
  };
}

export const openFoodFactsProvider: NutritionProvider = {
  async analyzePhoto(_imageUri: string): Promise<FoodItem[]> {
    // OFF doesn't support photo analysis — fall back to demo
    return demoProvider.analyzePhoto(_imageUri);
  },

  async lookupBarcode(barcode: string): Promise<FoodItem | null> {
    try {
      const res = await fetch(`${BASE}/${barcode}.json`);
      if (!res.ok) return null;
      const data = await res.json() as { status: number; product?: Record<string, unknown> };
      if (data.status !== 1 || !data.product) return null;
      return parseProduct(data.product);
    } catch {
      return null;
    }
  },

  async searchFood(query: string): Promise<FoodItem[]> {
    try {
      const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=10`;
      const res = await fetch(url);
      if (!res.ok) return [];
      const data = await res.json() as { products?: Record<string, unknown>[] };
      if (!data.products) return [];
      return data.products
        .map(parseProduct)
        .filter((f): f is FoodItem => f !== null)
        .slice(0, 8);
    } catch {
      return [];
    }
  },
};
