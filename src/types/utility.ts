export type UtilityType = 'Electricity' | 'Water';

export type UsageCategory = 'Essential' | 'High-Load' | 'Standby';

export type RecordStatus = 'Logged' | 'Reviewed' | 'Optimized';

export interface UtilityRecord {
  id: string;
  itemName: string;
  utilityType: UtilityType;
  category: UsageCategory;
  quantity: number;
  date: string; // YYYY-MM-DD
  notes: string;
  status: RecordStatus;
  createdAt: string;
}

export interface UtilityFormValues {
  itemName: string;
  utilityType: UtilityType;
  category: UsageCategory;
  quantity: string;
  date: string;
  notes: string;
}

export interface FormErrors {
  itemName?: string;
  quantity?: string;
  date?: string;
  notes?: string;
}

export interface SavingTip {
  id: string;
  category: UsageCategory;
  utilityType: UtilityType;
  headline: string;
  recommendation: string;
  estimatedImpact: string;
}

export const UTILITY_TYPES: readonly UtilityType[] = ['Electricity', 'Water'];

export const USAGE_CATEGORIES: readonly UsageCategory[] = [
  'Essential',
  'High-Load',
  'Standby',
];

export const RECORD_STATUSES: readonly RecordStatus[] = [
  'Logged',
  'Reviewed',
  'Optimized',
];

export function getUnitLabel(utilityType: UtilityType): string {
  return utilityType === 'Electricity' ? 'kWh' : 'Liters';
}

export function getShortUnitLabel(utilityType: UtilityType): string {
  return utilityType === 'Electricity' ? 'kWh' : 'L';
}

export function formatQuantity(quantity: number, utilityType: UtilityType): string {
  const formatted = Number.isInteger(quantity)
    ? quantity.toLocaleString('en-US')
    : quantity.toLocaleString('en-US', {
        minimumFractionDigits: 1,
        maximumFractionDigits: 2,
      });
  return `${formatted} ${getShortUnitLabel(utilityType)}`;
}
