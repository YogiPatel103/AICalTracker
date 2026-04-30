import { FoodItem } from '../models/FoodItem';

export interface NutritionProvider {
  /** Analyze a food photo (URI) and return detected food items */
  analyzePhoto(imageUri: string): Promise<FoodItem[]>;
  /** Look up a barcode (UPC/EAN) */
  lookupBarcode(barcode: string): Promise<FoodItem | null>;
  /** Search for food by text query */
  searchFood(query: string): Promise<FoodItem[]>;
}

export type ProviderName = 'demo' | 'nutritionix' | 'openfoodfacts';
