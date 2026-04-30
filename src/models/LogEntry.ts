import { FoodItem } from './FoodItem';

export interface LogEntry {
  id: string;
  timestamp: number;  // Unix ms
  foodItem: FoodItem; // snapshot at time of logging
  quantity: number;   // multiplier (1 = one serving)
  mealType?: 'breakfast' | 'lunch' | 'dinner' | 'snack';
}

export interface DailyLog {
  date: string;       // YYYY-MM-DD
  entries: LogEntry[];
  totalCalories: number;
  totalMacros: {
    protein: number;
    carbs: number;
    fat: number;
  };
}
