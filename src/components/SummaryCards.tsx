import { Droplets, Layers, Zap } from 'lucide-react';
import { USAGE_CATEGORIES, UsageCategory, UtilityRecord } from '../types/utility';

interface SummaryCardsProps {
  records: UtilityRecord[];
  activeCategoryFilter: UsageCategory | 'All';
  onSelectCategory?: (category: UsageCategory) => void;
}

interface CategoryShareSummary {
  category: UsageCategory;
  sharePercent: number;
  electricityTotal: number;
  waterTotal: number;
  entryCount: number;
}

function computeHighestCategory(records: UtilityRecord[]): CategoryShareSummary | null {
  if (records.length === 0) {
    return null;
  }

  let totalElectricity = 0;
  let totalWater = 0;

  const stats: Record<
    UsageCategory,
    { electricity: number; water: number; count: number }
  > = {
    Essential: { electricity: 0, water: 0, count: 0 },
    'High-Load': { electricity: 0, water: 0, count: 0 },
    Standby: { electricity: 0, water: 0, count: 0 },
  };

  for (const record of records) {
    stats[record.category].count += 1;
    if (record.utilityType === 'Electricity') {
      totalElectricity += record.quantity;
      stats[record.category].electricity += record.quantity;
    } else {
      totalWater += record.quantity;
      stats[record.category].water += record.quantity;
    }
  }

  const activeUtilitiesCount =
    (totalElectricity > 0 ? 1 : 0) + (totalWater > 0 ? 1 : 0);

  if (activeUtilitiesCount === 0) {
    return null;
  }

  let best: CategoryShareSummary | null = null;

  for (const category of USAGE_CATEGORIES) {
    const entry = stats[category];
    const elecShare = totalElectricity > 0 ? entry.electricity / totalElectricity : 0;
    const waterShare = totalWater > 0 ? entry.water / totalWater : 0;
    const normalizedShare = (elecShare + waterShare) / activeUtilitiesCount;
    const sharePercent = Math.round(normalizedShare * 100);

    if (
      !best ||
      normalizedShare > best.sharePercent / 100 ||
      (Math.abs(normalizedShare - best.sharePercent / 100) < 0.0001 &&
        entry.count > best.entryCount)
    ) {
      best = {
        category,
        sharePercent,
        electricityTotal: entry.electricity,
        waterTotal: entry.water,
        entryCount: entry.count,
      };
    }
  }

  return best;
}

function formatNumber(val: number): string {
  return val.toLocaleString('en-US', {
    minimumFractionDigits: val % 1 === 0 ? 0 : 1,
    maximumFractionDigits: 1,
  });
}

export function SummaryCards({
  records,
  activeCategoryFilter,
  onSelectCategory,
}: SummaryCardsProps) {
  const electricityRecords = records.filter((r) => r.utilityType === 'Electricity');
  const waterRecords = records.filter((r) => r.utilityType === 'Water');

  const totalElectricity = electricityRecords.reduce((sum, r) => sum + r.quantity, 0);
  const totalWater = waterRecords.reduce((sum, r) => sum + r.quantity, 0);

  const optimizedElecCount = electricityRecords.filter(
    (r) => r.status === 'Optimized'
  ).length;
  const optimizedWaterCount = waterRecords.filter(
    (r) => r.status === 'Optimized'
  ).length;

  const highestCategory = computeHighestCategory(records);

  return (
    <section
      id="overview"
      aria-label="Utility usage summary"
      className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-5"
    >
      {/* Card 1: Total Electricity Units */}
      <article className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-medium text-slate-600">
            Total Electricity Units
          </span>
          <span
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-amber-50 text-amber-700 border border-amber-200/70"
            aria-hidden="true"
          >
            <Zap className="w-4 h-4" />
          </span>
        </div>

        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-semibold tracking-tight text-slate-900 font-mono tabular-nums">
              {formatNumber(totalElectricity)}
            </span>
            <span className="text-sm font-medium text-slate-500 font-mono">kWh</span>
          </div>
          <p className="mt-2 text-xs text-slate-500 flex items-center gap-1.5 flex-wrap">
            <span className="font-mono tabular-nums text-slate-700 font-medium">
              {electricityRecords.length}
            </span>
            <span>{electricityRecords.length === 1 ? 'entry' : 'entries'}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-teal-700 font-medium">
              {optimizedElecCount} optimized
            </span>
          </p>
        </div>
      </article>

      {/* Card 2: Total Water Usage */}
      <article className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-medium text-slate-600">
            Total Water Usage
          </span>
          <span
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-sky-50 text-sky-700 border border-sky-200/70"
            aria-hidden="true"
          >
            <Droplets className="w-4 h-4" />
          </span>
        </div>

        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-semibold tracking-tight text-slate-900 font-mono tabular-nums">
              {formatNumber(totalWater)}
            </span>
            <span className="text-sm font-medium text-slate-500 font-mono">Liters</span>
          </div>
          <p className="mt-2 text-xs text-slate-500 flex items-center gap-1.5 flex-wrap">
            <span className="font-mono tabular-nums text-slate-700 font-medium">
              {waterRecords.length}
            </span>
            <span>{waterRecords.length === 1 ? 'entry' : 'entries'}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-teal-700 font-medium">
              {optimizedWaterCount} optimized
            </span>
          </p>
        </div>
      </article>

      {/* Card 3: Highest Usage Category */}
      <article className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-medium text-slate-600">
            Highest Usage Category
          </span>
          <span
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-teal-50 text-teal-700 border border-teal-200/70"
            aria-hidden="true"
          >
            <Layers className="w-4 h-4" />
          </span>
        </div>

        {highestCategory ? (
          <div>
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                {highestCategory.category}
              </span>
              <span className="text-sm font-medium text-teal-700 font-mono tabular-nums">
                {highestCategory.sharePercent}% share
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between gap-2 text-xs text-slate-500 flex-wrap">
              <p className="flex items-center gap-1.5">
                <span className="font-mono tabular-nums text-slate-700">
                  {formatNumber(highestCategory.electricityTotal)} kWh
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-slate-700">
                  {formatNumber(highestCategory.waterTotal)} L
                </span>
              </p>
              {onSelectCategory && (
                <button
                  type="button"
                  onClick={() => onSelectCategory(highestCategory.category)}
                  className="text-teal-700 hover:text-teal-800 font-medium underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {activeCategoryFilter === highestCategory.category
                    ? 'Showing in table'
                    : 'Filter records'}
                </button>
              )}
            </div>
          </div>
        ) : (
          <div>
            <span className="text-2xl font-semibold tracking-tight text-slate-400">
              No records yet
            </span>
            <p className="mt-2 text-xs text-slate-500">
              Log electricity or water usage to identify peak demand.
            </p>
          </div>
        )}
      </article>
    </section>
  );
}
