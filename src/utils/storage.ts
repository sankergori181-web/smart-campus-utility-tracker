import { createSampleRecords } from '../data/tipsAndSamples';
import { UtilityRecord, getUnitLabel } from '../types/utility';

const STORAGE_KEY = 'smart_campus_utility_records_v1';
const INITIALIZED_KEY = 'smart_campus_utility_initialized_v1';

export function loadUtilityRecords(): UtilityRecord[] {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const initialized = window.localStorage.getItem(INITIALIZED_KEY);

    if (raw === null && !initialized) {
      const starter = createSampleRecords();
      saveUtilityRecords(starter);
      window.localStorage.setItem(INITIALIZED_KEY, 'true');
      return starter;
    }

    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(
      (item): item is UtilityRecord =>
        item &&
        typeof item.id === 'string' &&
        typeof item.itemName === 'string' &&
        (item.utilityType === 'Electricity' || item.utilityType === 'Water') &&
        (item.category === 'Essential' ||
          item.category === 'High-Load' ||
          item.category === 'Standby') &&
        typeof item.quantity === 'number' &&
        Number.isFinite(item.quantity) &&
        typeof item.date === 'string'
    );
  } catch {
    return [];
  }
}

export function saveUtilityRecords(records: UtilityRecord[]): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    window.localStorage.setItem(INITIALIZED_KEY, 'true');
  } catch {
    // Ignore storage quota errors cleanly
  }
}

function escapeCsvCell(value: string | number): string {
  const stringValue = String(value ?? '');
  if (/[",\n\r]/.test(stringValue)) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }
  return stringValue;
}

export function exportRecordsToCsv(records: UtilityRecord[]): void {
  const headers = [
    'ID',
    'Date',
    'Item / Appliance',
    'Utility Type',
    'Category',
    'Quantity',
    'Unit',
    'Status',
    'Notes',
  ];

  const rows = records.map((record) => [
    record.id,
    record.date,
    record.itemName,
    record.utilityType,
    record.category,
    record.quantity,
    getUnitLabel(record.utilityType),
    record.status,
    record.notes,
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const today = new Date().toISOString().slice(0, 10);

  anchor.href = url;
  anchor.setAttribute('download', `campus-hostel-utility-records-${today}.csv`);
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
