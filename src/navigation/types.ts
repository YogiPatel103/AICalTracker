import { FoodItem } from '../models/FoodItem';

export type RootStackParamList = {
  MainTabs: undefined;
  ScanPhoto: undefined;
  ScanBarcode: undefined;
  FoodResult: { foodItem: FoodItem; source: 'photo' | 'barcode' | 'search' };
  AddToLog: { foodItem: FoodItem };
};

export type MainTabParamList = {
  Home: undefined;
  History: undefined;
  Insights: undefined;
  Settings: undefined;
};
