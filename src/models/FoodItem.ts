export interface Macros {
  protein: number; // grams
  carbs: number;   // grams
  fat: number;     // grams
  fiber?: number;  // grams
  sugar?: number;  // grams
}

export interface Micros {
  sodium?: number;       // mg
  calcium?: number;      // mg
  iron?: number;         // mg
  vitaminC?: number;     // mg
  vitaminA?: number;     // IU
  potassium?: number;    // mg
  cholesterol?: number;  // mg
  saturatedFat?: number; // g
  transFat?: number;     // g
}

export interface FoodItem {
  id: string;
  name: string;
  brand?: string;
  calories: number;     // kcal per serving
  servingSize: number;  // numeric portion
  servingUnit: string;  // e.g. "g", "oz", "cup", "item"
  macros: Macros;
  micros?: Micros;
  imageUrl?: string;
  barcode?: string;
  source?: 'demo' | 'openfoodfacts' | 'nutritionix' | 'manual';
}
