import { useMemo, useState } from 'react';
import { BarChart3, PieChart } from 'lucide-react';
import {
  USAGE_CATEGORIES,
  UsageCategory,
  UtilityRecord,
  UtilityType,
} from '../types/utility';

interface UsageChartProps {
  records: UtilityRecord[];
  activeCategoryFilter: UsageCategory | 'All';
  activeUtilityFilter: UtilityType | 'All';
  onFilterSelect: (category: UsageCategory | 'All', utility: UtilityType | 'All') => void;
}

type ChartKind = 'bar' | 'pie';
type UtilityScope = 'Both' | UtilityType;

const CATEGORY_COLORS: Record<UsageCategory, string> = {
  Essential: '#0F766E',
  'High-Load': '#EA580C',
  Standby: '#4F46E5',
};

const UTILITY_COLORS: Record<UtilityType, string> = {
  Electricity: '#D97706',
  Water: '#0284C7',
};

const COMBO_COLORS: Record<string, string> = {
  'Essential-Electricity': '#0F766E',
  'Essential-Water': '#14B8A6',
  'High-Load-Electricity': '#EA580C',
  'High-Load-Water': '#F59E0B',
  'Standby-Electricity': '#4F46E5',
  'Standby-Water': '#0284C7',
};

function formatNum(value: number): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: value % 1 === 0 ? 0 : 1,
    maximumFractionDigits: 1,
  });
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArcSlice(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  startAngle: number,
  endAngle: number
): string {
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  const p1 = polarToCartesian(cx, cy, outerR, startAngle);
  const p2 = polarToCartesian(cx, cy, outerR, endAngle);
  const p3 = polarToCartesian(cx, cy, innerR, endAngle);
  const p4 = polarToCartesian(cx, cy, innerR, startAngle);

  return [
    `M ${p1.x} ${p1.y}`,
    `A ${outerR} ${outerR} 0 ${largeArc} 1 ${p2.x} ${p2.y}`,
    `L ${p3.x} ${p3.y}`,
    `A ${innerR} ${innerR} 0 ${largeArc} 0 ${p4.x} ${p4.y}`,
    'Z',
  ].join(' ');
}

export function UsageChart({
  records,
  activeCategoryFilter,
  activeUtilityFilter,
  onFilterSelect,
}: UsageChartProps) {
  const [chartKind, setChartKind] = useState<ChartKind>('bar');
  const [utilityScope, setUtilityScope] = useState<UtilityScope>('Both');
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  const summary = useMemo(() => {
    const byCategory: Record<
      UsageCategory,
      {
        electricity: number;
        water: number;
        elecCount: number;
        waterCount: number;
      }
    > = {
      Essential: { electricity: 0, water: 0, elecCount: 0, waterCount: 0 },
      'High-Load': { electricity: 0, water: 0, elecCount: 0, waterCount: 0 },
      Standby: { electricity: 0, water: 0, elecCount: 0, waterCount: 0 },
    };

    let totalElectricity = 0;
    let totalWater = 0;

    for (const r of records) {
      if (r.utilityType === 'Electricity') {
        totalElectricity += r.quantity;
        byCategory[r.category].electricity += r.quantity;
        byCategory[r.category].elecCount += 1;
      } else {
        totalWater += r.quantity;
        byCategory[r.category].water += r.quantity;
        byCategory[r.category].waterCount += 1;
      }
    }

    return { byCategory, totalElectricity, totalWater };
  }, [records]);

  const pieSlices = useMemo(() => {
    interface Slice {
      key: string;
      label: string;
      category: UsageCategory;
      utility: UtilityType | 'All';
      rawValueText: string;
      share: number;
      color: string;
      count: number;
    }

    const items: Slice[] = [];

    if (utilityScope === 'Both') {
      const hasElec = summary.totalElectricity > 0;
      const hasWater = summary.totalWater > 0;
      const weight = hasElec && hasWater ? 0.5 : 1;

      for (const category of USAGE_CATEGORIES) {
        const stats = summary.byCategory[category];
        if (stats.electricity > 0 && summary.totalElectricity > 0) {
          const share = (stats.electricity / summary.totalElectricity) * weight;
          items.push({
            key: `${category}-Electricity`,
            label: `${category} · Electricity`,
            category,
            utility: 'Electricity',
            rawValueText: `${formatNum(stats.electricity)} kWh`,
            share,
            color: COMBO_COLORS[`${category}-Electricity`],
            count: stats.elecCount,
          });
        }
        if (stats.water > 0 && summary.totalWater > 0) {
          const share = (stats.water / summary.totalWater) * weight;
          items.push({
            key: `${category}-Water`,
            label: `${category} · Water`,
            category,
            utility: 'Water',
            rawValueText: `${formatNum(stats.water)} L`,
            share,
            color: COMBO_COLORS[`${category}-Water`],
            count: stats.waterCount,
          });
        }
      }
    } else {
      const total =
        utilityScope === 'Electricity'
          ? summary.totalElectricity
          : summary.totalWater;
      const unit = utilityScope === 'Electricity' ? 'kWh' : 'L';

      if (total > 0) {
        for (const category of USAGE_CATEGORIES) {
          const stats = summary.byCategory[category];
          const val =
            utilityScope === 'Electricity' ? stats.electricity : stats.water;
          const count =
            utilityScope === 'Electricity' ? stats.elecCount : stats.waterCount;
          if (val > 0) {
            items.push({
              key: `${category}-${utilityScope}`,
              label: category,
              category,
              utility: utilityScope,
              rawValueText: `${formatNum(val)} ${unit}`,
              share: val / total,
              color: CATEGORY_COLORS[category],
              count,
            });
          }
        }
      }
    }

    let currentAngle = 0;
    return items.map((item) => {
      const angleSpan = item.share * 360;
      const startAngle = currentAngle;
      const endAngle = currentAngle + angleSpan;
      currentAngle = endAngle;
      return {
        ...item,
        startAngle,
        endAngle,
        percent: Math.round(item.share * 100),
      };
    });
  }, [summary, utilityScope]);

  const activeHoverSlice = pieSlices.find((s) => s.key === hoveredKey) ?? null;

  const hasDataForScope =
    utilityScope === 'Both'
      ? records.length > 0
      : utilityScope === 'Electricity'
      ? summary.totalElectricity > 0
      : summary.totalWater > 0;

  const singleUtilityMax = useMemo(() => {
    if (utilityScope === 'Both') return 100;
    const vals = USAGE_CATEGORIES.map((cat) =>
      utilityScope === 'Electricity'
        ? summary.byCategory[cat].electricity
        : summary.byCategory[cat].water
    );
    return Math.max(...vals, 1);
  }, [summary, utilityScope]);

  const handleBarOrSliceClick = (
    category: UsageCategory,
    utility: UtilityType | 'All'
  ) => {
    const isSame =
      activeCategoryFilter === category && activeUtilityFilter === utility;
    if (isSame) {
      onFilterSelect('All', 'All');
    } else {
      onFilterSelect(category, utility);
    }
  };

  return (
    <section
      id="analytics"
      aria-labelledby="analytics-heading"
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col justify-between h-full"
    >
      <div>
        {/* Header & Interactive Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h2
              id="analytics-heading"
              className="text-lg font-semibold text-slate-900 tracking-tight"
            >
              Usage Breakdown
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Compare consumption by category and utility type. Click any segment to filter records.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Chart Type Toggle */}
            <div
              role="group"
              aria-label="Chart type"
              className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200/70"
            >
              <button
                type="button"
                onClick={() => setChartKind('bar')}
                aria-pressed={chartKind === 'bar'}
                className={`h-8 px-2.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                  chartKind === 'bar'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>Bar</span>
              </button>
              <button
                type="button"
                onClick={() => setChartKind('pie')}
                aria-pressed={chartKind === 'pie'}
                className={`h-8 px-2.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                  chartKind === 'pie'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <PieChart className="w-3.5 h-3.5" />
                <span>Pie</span>
              </button>
            </div>

            {/* Utility Scope Toggle */}
            <div
              role="group"
              aria-label="Utility scope"
              className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200/70"
            >
              {(['Both', 'Electricity', 'Water'] as const).map((scope) => (
                <button
                  key={scope}
                  type="button"
                  onClick={() => {
                    setUtilityScope(scope);
                    setHoveredKey(null);
                  }}
                  aria-pressed={utilityScope === scope}
                  className={`h-8 px-2.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                    utilityScope === scope
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {scope === 'Both' ? 'All Utilities' : scope}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Chart Viewport */}
        {!hasDataForScope ? (
          <div className="py-16 text-center">
            <p className="text-sm font-medium text-slate-700">
              No {utilityScope === 'Both' ? 'utility' : utilityScope.toLowerCase()} usage data to display
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Add an entry using the form to visualize category distribution.
            </p>
          </div>
        ) : chartKind === 'bar' ? (
          <div className="mt-5">
            {/* Bar Legend */}
            <div className="flex items-center justify-between gap-4 flex-wrap mb-4 text-xs text-slate-600">
              <div className="flex items-center gap-4">
                {(utilityScope === 'Both' || utilityScope === 'Electricity') && (
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-xs inline-block"
                      style={{ backgroundColor: UTILITY_COLORS.Electricity }}
                    />
                    <span>
                      Electricity {utilityScope === 'Both' ? '(% of kWh total)' : '(kWh)'}
                    </span>
                  </span>
                )}
                {(utilityScope === 'Both' || utilityScope === 'Water') && (
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-xs inline-block"
                      style={{ backgroundColor: UTILITY_COLORS.Water }}
                    />
                    <span>
                      Water {utilityScope === 'Both' ? '(% of Liters total)' : '(Liters)'}
                    </span>
                  </span>
                )}
              </div>

              {hoveredKey && (
                <span className="font-mono tabular-nums text-slate-800 font-medium">
                  {hoveredKey}
                </span>
              )}
            </div>

            {/* Responsive SVG Bar Chart */}
            <div className="w-full">
              <svg
                viewBox="0 0 600 240"
                role="img"
                aria-label="Bar chart comparing usage across Essential, High-Load, and Standby categories"
                className="w-full h-auto overflow-visible"
              >
                {/* Horizontal gridlines */}
                {[0, 25, 50, 75, 100].map((tick) => {
                  const y = 195 - (tick / 100) * 165;
                  const label =
                    utilityScope === 'Both'
                      ? `${tick}%`
                      : formatNum((tick / 100) * singleUtilityMax);
                  return (
                    <g key={tick}>
                      <line
                        x1="54"
                        y1={y}
                        x2="584"
                        y2={y}
                        stroke="#E2E8F0"
                        strokeDasharray={tick === 0 ? undefined : '3 3'}
                        strokeWidth="1"
                      />
                      <text
                        x="46"
                        y={y + 4}
                        textAnchor="end"
                        className="fill-slate-400 text-[11px] font-mono tabular-nums"
                      >
                        {label}
                      </text>
                    </g>
                  );
                })}

                {/* Category Columns */}
                {USAGE_CATEGORIES.map((category, idx) => {
                  const stats = summary.byCategory[category];
                  const centerX = 142 + idx * 176;
                  const elecPct =
                    summary.totalElectricity > 0
                      ? (stats.electricity / summary.totalElectricity) * 100
                      : 0;
                  const waterPct =
                    summary.totalWater > 0
                      ? (stats.water / summary.totalWater) * 100
                      : 0;

                  const isCategorySelected = activeCategoryFilter === category;

                  if (utilityScope === 'Both') {
                    const elecHeight = Math.max(
                      stats.electricity > 0 ? 4 : 0,
                      (elecPct / 100) * 165
                    );
                    const waterHeight = Math.max(
                      stats.water > 0 ? 4 : 0,
                      (waterPct / 100) * 165
                    );

                    const elecHoverText = `${category} Electricity: ${formatNum(
                      stats.electricity
                    )} kWh (${Math.round(elecPct)}%)`;
                    const waterHoverText = `${category} Water: ${formatNum(
                      stats.water
                    )} L (${Math.round(waterPct)}%)`;

                    return (
                      <g key={category}>
                        {/* Electricity Bar */}
                        <rect
                          x={centerX - 38}
                          y={195 - elecHeight}
                          width={34}
                          height={elecHeight}
                          rx={4}
                          fill={UTILITY_COLORS.Electricity}
                          opacity={
                            activeCategoryFilter === 'All' ||
                            (isCategorySelected &&
                              (activeUtilityFilter === 'All' ||
                                activeUtilityFilter === 'Electricity'))
                              ? 1
                              : 0.35
                          }
                          className="cursor-pointer transition-opacity duration-150"
                          onMouseEnter={() => setHoveredKey(elecHoverText)}
                          onMouseLeave={() => setHoveredKey(null)}
                          onClick={() =>
                            handleBarOrSliceClick(category, 'Electricity')
                          }
                        />
                        {stats.electricity > 0 && (
                          <text
                            x={centerX - 21}
                            y={189 - elecHeight}
                            textAnchor="middle"
                            className="fill-slate-700 text-[10px] font-mono tabular-nums pointer-events-none"
                          >
                            {Math.round(elecPct)}%
                          </text>
                        )}

                        {/* Water Bar */}
                        <rect
                          x={centerX + 4}
                          y={195 - waterHeight}
                          width={34}
                          height={waterHeight}
                          rx={4}
                          fill={UTILITY_COLORS.Water}
                          opacity={
                            activeCategoryFilter === 'All' ||
                            (isCategorySelected &&
                              (activeUtilityFilter === 'All' ||
                                activeUtilityFilter === 'Water'))
                              ? 1
                              : 0.35
                          }
                          className="cursor-pointer transition-opacity duration-150"
                          onMouseEnter={() => setHoveredKey(waterHoverText)}
                          onMouseLeave={() => setHoveredKey(null)}
                          onClick={() =>
                            handleBarOrSliceClick(category, 'Water')
                          }
                        />
                        {stats.water > 0 && (
                          <text
                            x={centerX + 21}
                            y={189 - waterHeight}
                            textAnchor="middle"
                            className="fill-slate-700 text-[10px] font-mono tabular-nums pointer-events-none"
                          >
                            {Math.round(waterPct)}%
                          </text>
                        )}

                        <text
                          x={centerX}
                          y={218}
                          textAnchor="middle"
                          className={`text-[12px] font-medium cursor-pointer ${
                            isCategorySelected
                              ? 'fill-teal-700'
                              : 'fill-slate-700'
                          }`}
                          onClick={() => handleBarOrSliceClick(category, 'All')}
                        >
                          {category}
                        </text>
                      </g>
                    );
                  }

                  const rawValue =
                    utilityScope === 'Electricity'
                      ? stats.electricity
                      : stats.water;
                  const unit = utilityScope === 'Electricity' ? 'kWh' : 'L';
                  const barHeight = Math.max(
                    rawValue > 0 ? 4 : 0,
                    (rawValue / singleUtilityMax) * 165
                  );
                  const barColor = UTILITY_COLORS[utilityScope];
                  const hoverText = `${category} ${utilityScope}: ${formatNum(
                    rawValue
                  )} ${unit}`;

                  return (
                    <g key={category}>
                      <rect
                        x={centerX - 28}
                        y={195 - barHeight}
                        width={56}
                        height={barHeight}
                        rx={5}
                        fill={barColor}
                        opacity={
                          activeCategoryFilter === 'All' || isCategorySelected
                            ? 1
                            : 0.35
                        }
                        className="cursor-pointer transition-opacity duration-150"
                        onMouseEnter={() => setHoveredKey(hoverText)}
                        onMouseLeave={() => setHoveredKey(null)}
                        onClick={() =>
                          handleBarOrSliceClick(category, utilityScope)
                        }
                      />
                      {rawValue > 0 && (
                        <text
                          x={centerX}
                          y={188 - barHeight}
                          textAnchor="middle"
                          className="fill-slate-700 text-[11px] font-mono tabular-nums pointer-events-none"
                        >
                          {formatNum(rawValue)} {unit}
                        </text>
                      )}
                      <text
                        x={centerX}
                        y={218}
                        textAnchor="middle"
                        className={`text-[12px] font-medium cursor-pointer ${
                          isCategorySelected ? 'fill-teal-700' : 'fill-slate-700'
                        }`}
                        onClick={() =>
                          handleBarOrSliceClick(category, utilityScope)
                        }
                      >
                        {category}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
        ) : (
          /* Interactive Pie / Donut Chart */
          <div className="mt-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            <div className="md:col-span-6 flex items-center justify-center">
              <div className="relative w-56 h-56">
                <svg
                  viewBox="0 0 220 220"
                  role="img"
                  aria-label="Pie chart breaking down usage by category and utility type"
                  className="w-full h-full"
                >
                  {pieSlices.length === 1 ? (
                    <circle
                      cx="110"
                      cy="110"
                      r="74"
                      fill="none"
                      stroke={pieSlices[0].color}
                      strokeWidth="36"
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredKey(pieSlices[0].key)}
                      onMouseLeave={() => setHoveredKey(null)}
                      onClick={() =>
                        handleBarOrSliceClick(
                          pieSlices[0].category,
                          pieSlices[0].utility
                        )
                      }
                    />
                  ) : (
                    pieSlices.map((slice) => {
                      const isHovered = hoveredKey === slice.key;
                      const isDimmed =
                        hoveredKey !== null && hoveredKey !== slice.key;
                      return (
                        <path
                          key={slice.key}
                          d={describeArcSlice(
                            110,
                            110,
                            isHovered ? 96 : 92,
                            54,
                            slice.startAngle,
                            slice.endAngle - 0.8
                          )}
                          fill={slice.color}
                          opacity={isDimmed ? 0.45 : 1}
                          className="cursor-pointer transition-opacity duration-150"
                          onMouseEnter={() => setHoveredKey(slice.key)}
                          onMouseLeave={() => setHoveredKey(null)}
                          onClick={() =>
                            handleBarOrSliceClick(slice.category, slice.utility)
                          }
                        />
                      );
                    })
                  )}
                </svg>

                {/* Center Metric Readout */}
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-6">
                  {activeHoverSlice ? (
                    <>
                      <span className="text-lg font-semibold font-mono tabular-nums text-slate-900">
                        {activeHoverSlice.percent}%
                      </span>
                      <span className="text-[11px] font-medium text-slate-600 leading-tight mt-0.5">
                        {activeHoverSlice.label}
                      </span>
                      <span className="text-[11px] font-mono tabular-nums text-slate-500 mt-0.5">
                        {activeHoverSlice.rawValueText}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="text-base font-semibold font-mono tabular-nums text-slate-900">
                        {records.length}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {utilityScope === 'Both'
                          ? 'Total entries'
                          : `${utilityScope} share`}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Interactive Legend */}
            <div className="md:col-span-6 space-y-2">
              {pieSlices.map((slice) => {
                const isSelected =
                  activeCategoryFilter === slice.category &&
                  (activeUtilityFilter === slice.utility ||
                    activeUtilityFilter === 'All');
                return (
                  <button
                    key={slice.key}
                    type="button"
                    onMouseEnter={() => setHoveredKey(slice.key)}
                    onMouseLeave={() => setHoveredKey(null)}
                    onClick={() =>
                      handleBarOrSliceClick(slice.category, slice.utility)
                    }
                    className={`w-full px-3 py-2 rounded-lg border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                      isSelected
                        ? 'border-teal-500 bg-teal-50/50'
                        : 'border-slate-200/80 hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-xs shrink-0"
                        style={{ backgroundColor: slice.color }}
                      />
                      <span className="text-xs font-medium text-slate-800 truncate">
                        {slice.label}
                      </span>
                    </span>
                    <span className="text-xs font-mono tabular-nums text-slate-600 whitespace-nowrap shrink-0">
                      {slice.rawValueText} · {slice.percent}%
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Category & Utility Numerical Breakdown Table */}
      <div className="mt-6 pt-4 border-t border-slate-100">
        <div className="grid grid-cols-3 text-xs font-medium text-slate-500 pb-2">
          <span>Category</span>
          <span className="text-right">Electricity</span>
          <span className="text-right">Water</span>
        </div>
        <div className="divide-y divide-slate-100">
          {USAGE_CATEGORIES.map((category) => {
            const stats = summary.byCategory[category];
            const elecPct =
              summary.totalElectricity > 0
                ? Math.round((stats.electricity / summary.totalElectricity) * 100)
                : 0;
            const waterPct =
              summary.totalWater > 0
                ? Math.round((stats.water / summary.totalWater) * 100)
                : 0;
            const isActive = activeCategoryFilter === category;

            return (
              <button
                key={category}
                type="button"
                onClick={() => handleBarOrSliceClick(category, 'All')}
                className={`w-full grid grid-cols-3 items-center py-2 text-xs transition-colors cursor-pointer rounded px-1 -mx-1 ${
                  isActive ? 'bg-teal-50/60 text-teal-900' : 'hover:bg-slate-50'
                }`}
              >
                <span className="text-left font-medium text-slate-800 flex items-center gap-2">
                  <span
                    className="w-2 h-2 rounded-xs shrink-0"
                    style={{ backgroundColor: CATEGORY_COLORS[category] }}
                  />
                  <span>{category}</span>
                </span>
                <span className="text-right font-mono tabular-nums text-slate-700">
                  {formatNum(stats.electricity)} kWh{' '}
                  <span className="text-slate-400">({elecPct}%)</span>
                </span>
                <span className="text-right font-mono tabular-nums text-slate-700">
                  {formatNum(stats.water)} L{' '}
                  <span className="text-slate-400">({waterPct}%)</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
