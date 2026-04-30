/**
 * Central nutrition service — picks the right provider based on settings,
 * chains fallbacks, and exposes a single clean API to the rest of the app.
 */

import { FoodItem } from '../models/FoodItem';
import { NutritionProvider } from './types';
import { AppSettings } from '../storage/storage';
import { demoProvider } from './demoProvider';
import { openFoodFactsProvider } from './openFoodFactsProvider';
import { createNutritionixProvider } from './nutritionixProvider';

export function buildProvider(settings: AppSettings): NutritionProvider {
  const hasNutritionixKeys =
    settings.nutritionixAppId.trim() !== '' && settings.nutritionixApiKey.trim() !== '';

  switch (settings.nutritionProvider) {
    case 'nutritionix':
      if (hasNutritionixKeys) return createNutritionixProvider(settings);
      // fall through to demo if no keys
      return demoProvider;
    case 'openfoodfacts':
      return openFoodFactsProvider;
    case 'demo':
    default:
      return demoProvider;
  }
}

/**
 * Barcode lookup with automatic multi-provider fallback:
 * 1. Try configured provider
 * 2. Always try Open Food Facts (free)
 * 3. Fallback to demo
 */
export async function lookupBarcodeWithFallback(
  barcode: string,
  settings: AppSettings,
): Promise<FoodItem | null> {
  const primary = buildProvider(settings);
  let result = await primary.lookupBarcode(barcode);
  if (result) return result;

  // Always try OFF as fallback (it's free and has huge coverage)
  if (settings.nutritionProvider !== 'openfoodfacts') {
    result = await openFoodFactsProvider.lookupBarcode(barcode);
    if (result) return result;
  }

  // Last resort: demo
  return demoProvider.lookupBarcode(barcode);
}

export type { NutritionProvider };
