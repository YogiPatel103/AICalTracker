/**
 * Demo AI Provider
 *
 * Uses a small bundled food database and simple heuristics to simulate
 * AI food recognition. All data is made up / approximate — it exists
 * so the entire app flow works end-to-end with zero network calls or
 * API keys.
 */

import { FoodItem } from '../models/FoodItem';
import { NutritionProvider } from './types';
import { generateId } from '../storage/storage';

// ─── Bundled food database ────────────────────────────────────────────────────

const DEMO_FOODS: Omit<FoodItem, 'id' | 'source'>[] = [
  {
    name: 'Grilled Chicken Breast',
    calories: 165,
    servingSize: 100,
    servingUnit: 'g',
    macros: { protein: 31, carbs: 0, fat: 3.6, fiber: 0 },
    micros: { sodium: 74, calcium: 11, iron: 0.9, potassium: 256 },
  },
  {
    name: 'Brown Rice (cooked)',
    calories: 218,
    servingSize: 1,
    servingUnit: 'cup',
    macros: { protein: 4.5, carbs: 45.8, fat: 1.6, fiber: 3.5, sugar: 0.7 },
    micros: { sodium: 10, potassium: 84 },
  },
  {
    name: 'Banana',
    calories: 89,
    servingSize: 1,
    servingUnit: 'medium',
    macros: { protein: 1.1, carbs: 23, fat: 0.3, fiber: 2.6, sugar: 12 },
    micros: { potassium: 358, vitaminC: 8.7, vitaminA: 64 },
  },
  {
    name: 'Avocado',
    calories: 160,
    servingSize: 100,
    servingUnit: 'g',
    macros: { protein: 2, carbs: 9, fat: 15, fiber: 7, sugar: 0.7 },
    micros: { potassium: 485, vitaminC: 10, vitaminA: 146 },
  },
  {
    name: 'Scrambled Eggs (2 large)',
    calories: 182,
    servingSize: 2,
    servingUnit: 'eggs',
    macros: { protein: 12.4, carbs: 1.6, fat: 13.7, fiber: 0 },
    micros: { sodium: 342, calcium: 60, iron: 1.5, cholesterol: 372 },
  },
  {
    name: 'Greek Yogurt (plain)',
    calories: 100,
    servingSize: 170,
    servingUnit: 'g',
    macros: { protein: 17, carbs: 6, fat: 0.7, fiber: 0, sugar: 6 },
    micros: { calcium: 187, sodium: 65, potassium: 240 },
  },
  {
    name: 'Salmon (baked)',
    calories: 208,
    servingSize: 100,
    servingUnit: 'g',
    macros: { protein: 20, carbs: 0, fat: 13, fiber: 0 },
    micros: { sodium: 59, potassium: 363, vitaminA: 40 },
  },
  {
    name: 'Mixed Salad',
    calories: 35,
    servingSize: 100,
    servingUnit: 'g',
    macros: { protein: 2.5, carbs: 5.5, fat: 0.4, fiber: 2.1, sugar: 2.1 },
    micros: { sodium: 25, potassium: 210, vitaminC: 18 },
  },
  {
    name: 'Oatmeal (cooked)',
    calories: 158,
    servingSize: 1,
    servingUnit: 'cup',
    macros: { protein: 5.9, carbs: 27.4, fat: 3.2, fiber: 4, sugar: 1.1 },
    micros: { sodium: 115, calcium: 187, iron: 2 },
  },
  {
    name: 'Apple',
    calories: 95,
    servingSize: 1,
    servingUnit: 'medium',
    macros: { protein: 0.5, carbs: 25, fat: 0.3, fiber: 4.4, sugar: 19 },
    micros: { potassium: 195, vitaminC: 8.4 },
  },
  {
    name: 'Whole Wheat Bread',
    calories: 69,
    servingSize: 1,
    servingUnit: 'slice',
    macros: { protein: 3.6, carbs: 12, fat: 1.1, fiber: 1.9, sugar: 1.4 },
    micros: { sodium: 132, calcium: 24, iron: 1 },
  },
  {
    name: 'Almonds',
    calories: 164,
    servingSize: 28,
    servingUnit: 'g',
    macros: { protein: 6, carbs: 6, fat: 14, fiber: 3.5 },
    micros: { calcium: 76, iron: 1.1, potassium: 208 },
  },
  {
    name: 'Protein Shake (vanilla)',
    calories: 130,
    servingSize: 1,
    servingUnit: 'scoop',
    macros: { protein: 25, carbs: 5, fat: 2, fiber: 0, sugar: 2 },
    micros: { sodium: 130, calcium: 120 },
  },
  {
    name: 'Sweet Potato',
    calories: 112,
    servingSize: 1,
    servingUnit: 'medium',
    macros: { protein: 2, carbs: 26, fat: 0.1, fiber: 3.8, sugar: 5.4 },
    micros: { potassium: 438, vitaminA: 19218, vitaminC: 22 },
  },
  {
    name: 'Broccoli (steamed)',
    calories: 55,
    servingSize: 1,
    servingUnit: 'cup',
    macros: { protein: 3.7, carbs: 11, fat: 0.6, fiber: 5.1, sugar: 2.2 },
    micros: { calcium: 62, vitaminC: 101, vitaminA: 2224 },
  },
  {
    name: 'Peanut Butter',
    calories: 188,
    servingSize: 2,
    servingUnit: 'tbsp',
    macros: { protein: 8, carbs: 6, fat: 16, fiber: 1.8, sugar: 3.4 },
    micros: { sodium: 147, potassium: 208 },
  },
  {
    name: 'Pasta (cooked)',
    calories: 220,
    servingSize: 1,
    servingUnit: 'cup',
    macros: { protein: 8, carbs: 43, fat: 1.3, fiber: 2.5 },
    micros: { sodium: 1, iron: 1.8 },
  },
  {
    name: 'Orange',
    calories: 62,
    servingSize: 1,
    servingUnit: 'medium',
    macros: { protein: 1.2, carbs: 15, fat: 0.2, fiber: 3.1, sugar: 12 },
    micros: { vitaminC: 70, calcium: 60, potassium: 237 },
  },
  {
    name: 'Cottage Cheese (low fat)',
    calories: 163,
    servingSize: 1,
    servingUnit: 'cup',
    macros: { protein: 28, carbs: 6.2, fat: 2.3, fiber: 0 },
    micros: { sodium: 918, calcium: 138, potassium: 194 },
  },
  {
    name: 'Pizza Slice',
    calories: 285,
    servingSize: 1,
    servingUnit: 'slice',
    macros: { protein: 12, carbs: 36, fat: 10, fiber: 2, sugar: 3.6 },
    micros: { sodium: 640, calcium: 200, iron: 2 },
  },
];

// ─── Keyword → food name mapping (for photo heuristics) ──────────────────────

const PHOTO_KEYWORDS: Record<string, string> = {
  chicken: 'Grilled Chicken Breast',
  breast: 'Grilled Chicken Breast',
  rice: 'Brown Rice (cooked)',
  banana: 'Banana',
  avocado: 'Avocado',
  egg: 'Scrambled Eggs (2 large)',
  eggs: 'Scrambled Eggs (2 large)',
  yogurt: 'Greek Yogurt (plain)',
  salmon: 'Salmon (baked)',
  salad: 'Mixed Salad',
  oatmeal: 'Oatmeal (cooked)',
  oats: 'Oatmeal (cooked)',
  apple: 'Apple',
  bread: 'Whole Wheat Bread',
  almond: 'Almonds',
  nuts: 'Almonds',
  protein: 'Protein Shake (vanilla)',
  shake: 'Protein Shake (vanilla)',
  sweet: 'Sweet Potato',
  potato: 'Sweet Potato',
  broccoli: 'Broccoli (steamed)',
  peanut: 'Peanut Butter',
  butter: 'Peanut Butter',
  pasta: 'Pasta (cooked)',
  orange: 'Orange',
  cottage: 'Cottage Cheese (low fat)',
  pizza: 'Pizza Slice',
};

function findFood(name: string): (Omit<FoodItem, 'id' | 'source'>) | undefined {
  return DEMO_FOODS.find((f) => f.name === name);
}

function foodWithId(base: Omit<FoodItem, 'id' | 'source'>): FoodItem {
  return { ...base, id: generateId(), source: 'demo' };
}

// ─── Demo Provider ────────────────────────────────────────────────────────────

export const demoProvider: NutritionProvider = {
  async analyzePhoto(imageUri: string): Promise<FoodItem[]> {
    // Simulate network delay
    await new Promise((r) => setTimeout(r, 1500));

    // Try to find keywords in the URI (file names sometimes contain clues)
    const lower = imageUri.toLowerCase();
    for (const [kw, foodName] of Object.entries(PHOTO_KEYWORDS)) {
      if (lower.includes(kw)) {
        const base = findFood(foodName);
        if (base) return [foodWithId(base)];
      }
    }

    // Return a random food when we can't detect anything
    const random = DEMO_FOODS[Math.floor(Math.random() * DEMO_FOODS.length)];
    return [foodWithId(random)];
  },

  async lookupBarcode(barcode: string): Promise<FoodItem | null> {
    await new Promise((r) => setTimeout(r, 800));
    // For barcodes, always return a plausible demo food
    const idx = parseInt(barcode.slice(-2), 10) % DEMO_FOODS.length;
    return foodWithId(DEMO_FOODS[idx]);
  },

  async searchFood(query: string): Promise<FoodItem[]> {
    await new Promise((r) => setTimeout(r, 400));
    const q = query.toLowerCase();

    // Score each food by relevance
    const scored = DEMO_FOODS.map((food) => {
      const name = food.name.toLowerCase();
      let score = 0;
      if (name.startsWith(q)) score += 3;
      if (name.includes(q)) score += 2;
      q.split(' ').forEach((word) => {
        if (name.includes(word)) score += 1;
      });
      return { food, score };
    })
      .filter((s) => s.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 8);

    if (scored.length === 0) {
      // Return top 5 when query matches nothing
      return DEMO_FOODS.slice(0, 5).map(foodWithId);
    }

    return scored.map((s) => foodWithId(s.food));
  },
};
