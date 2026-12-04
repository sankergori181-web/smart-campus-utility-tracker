import { useState } from 'react';
import {
  Download,
  Droplets,
  RotateCcw,
  Search,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import {
  RECORD_STATUSES,
  RecordStatus,
  USAGE_CATEGORIES,
  UTILITY_TYPES,
  UsageCategory,
  UtilityRecord,
  UtilityType,
  formatQuantity,
} from '../types/utility';

interface RecordsTableProps {
  records: UtilityRecord[];
  filteredRecords: UtilityRecord[];
  searchQuery: string;
  utilityFilter: UtilityType | 'All';
  categoryFilter: UsageCategory | 'All';
  statusFilter: RecordStatus | 'All';
  onSearchChange: (value: string) => void;
  onUtilityFilterChange: (value: UtilityType | 'All') => void;
  onCategoryFilterChange: (value: UsageCategory | 'All') => void;
  onStatusFilterChange: (value: RecordStatus | 'All') => void;
  onClearFilters: () => void;
  onUpdateStatus: (id: string, status: RecordStatus) => void;
  onDeleteRecord: (id: string) => void;
  onExportCsv: () => void;
  onClearAllRecords: () => void;
  onRestoreSamples: () => void;
  onFocusForm: () => void;
}

function getStatusTextClass(status: RecordStatus): string {
  switch (status) {
    case 'Optimized':
      return 'text-teal-700 border-teal-200 bg-teal-50/50';
    case 'Reviewed':
      return 'text-amber-700 border-amber-200 bg-amber-50/50';
    default:
      return 'text-slate-700 border-slate-200 bg-white';
  }
}

export function RecordsTable({
  records,
  filteredRecords,
  searchQuery,
  utilityFilter,
  categoryFilter,
  statusFilter,
  onSearchChange,
  onUtilityFilterChange,
  onCategoryFilterChange,
  onStatusFilterChange,
  onClearFilters,
  onUpdateStatus,
  onDeleteRecord,
  onExportCsv,
  onClearAllRecords,
  onRestoreSamples,
  onFocusForm,
}: RecordsTableProps) {
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    utilityFilter !== 'All' ||
    categoryFilter !== 'All' ||
    statusFilter !== 'All';

  return (
    <section
      id="records"
      aria-labelledby="records-heading"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      {/* Table Header & Actions */}
      <div className="p-5 sm:p-6 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2
            id="records-heading"
            className="text-lg font-semibold text-slate-900 tracking-tight"
          >
            Saved Utility Records
          </h2>
          <p className="mt-1 text-sm text-slate-500 flex items-center gap-2 flex-wrap">
            <span>
              Showing{' '}
              <span className="font-mono tabular-nums font-medium text-slate-700">
                {filteredRecords.length}
              </span>{' '}
              of{' '}
              <span className="font-mono tabular-nums font-medium text-slate-700">
                {records.length}
              </span>{' '}
              {records.length === 1 ? 'record' : 'records'}
            </span>
            <span aria-hidden="true">·</span>
            <span>Saved locally in browser storage</span>
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {records.length === 0 ? (
            <button
              type="button"
              onClick={onRestoreSamples}
              className="h-9 px-3.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Load Sample Data</span>
            </button>
          ) : confirmClearAll ? (
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onClearAllRecords();
                  setConfirmClearAll(false);
                }}
                className="h-9 px-3 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
              >
                Confirm Clear All
              </button>
              <button
                type="button"
                onClick={() => setConfirmClearAll(false)}
                className="h-9 px-2.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClearAll(true)}
              className="h-9 px-3 text-xs font-medium text-slate-600 hover:text-rose-700 hover:border-rose-200 bg-white border border-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              Clear All
            </button>
          )}

          <button
            type="button"
            onClick={onExportCsv}
            disabled={filteredRecords.length === 0}
            className="h-9 px-4 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed rounded-lg inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="px-5 sm:px-6 py-3.5 bg-slate-50/70 border-b border-slate-200 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        {/* Search Input */}
        <div className="md:col-span-4 relative">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search appliance, block, or notes..."
            aria-label="Search saved records"
            className="w-full h-9 pl-9 pr-3 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
          />
        </div>

        {/* Utility Filter */}
        <div className="md:col-span-3">
          <label htmlFor="filter-utility" className="sr-only">
            Filter by utility type
          </label>
          <select
            id="filter-utility"
            value={utilityFilter}
            onChange={(e) =>
              onUtilityFilterChange(e.target.value as UtilityType | 'All')
            }
            className="w-full h-9 px-3 text-xs sm:text-sm bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
          >
            <option value="All">All Utilities</option>
            {UTILITY_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        {/* Category Filter */}
        <div className="md:col-span-2">
          <label htmlFor="filter-category" className="sr-only">
            Filter by category
          </label>
          <select
            id="filter-category"
            value={categoryFilter}
            onChange={(e) =>
              onCategoryFilterChange(e.target.value as UsageCategory | 'All')
            }
            className="w-full h-9 px-3 text-xs sm:text-sm bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
          >
            <option value="All">All Categories</option>
            {USAGE_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div className="md:col-span-2">
          <label htmlFor="filter-status" className="sr-only">
            Filter by status
          </label>
          <select
            id="filter-status"
            value={statusFilter}
            onChange={(e) =>
              onStatusFilterChange(e.target.value as RecordStatus | 'All')
            }
            className="w-full h-9 px-3 text-xs sm:text-sm bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
          >
            <option value="All">All Statuses</option>
            {RECORD_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        {/* Reset Filters */}
        <div className="md:col-span-1 flex justify-end">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="h-9 px-2.5 text-xs font-medium text-teal-700 hover:text-teal-900 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Empty States */}
      {records.length === 0 ? (
        <div className="p-12 text-center">
          <p className="text-base font-medium text-slate-800">
            No utility records saved yet
          </p>
          <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
            Log your first campus or hostel electricity or water entry to start tracking usage and exporting reports.
          </p>
          <div className="mt-5 flex items-center justify-center gap-3 flex-wrap">
            <button
              type="button"
              onClick={onFocusForm}
              className="h-9 px-4 bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Log First Entry
            </button>
            <button
              type="button"
              onClick={onRestoreSamples}
              className="h-9 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Load Sample Data
            </button>
          </div>
        </div>
      ) : filteredRecords.length === 0 ? (
        <div className="p-12 text-center">
          <p className="text-base font-medium text-slate-800">
            No records match your current filters
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing your search query or switching category and status filters.
          </p>
          <button
            type="button"
            onClick={onClearFilters}
            className="mt-4 h-9 px-4 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/40 text-xs font-medium text-slate-500">
                  <th className="py-3 pl-6 pr-3 whitespace-nowrap">Date</th>
                  <th className="py-3 px-3">Item / Appliance</th>
                  <th className="py-3 px-3 whitespace-nowrap">Utility</th>
                  <th className="py-3 px-3 whitespace-nowrap">Category</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">Quantity</th>
                  <th className="py-3 px-3 whitespace-nowrap">Status</th>
                  <th className="py-3 pl-3 pr-6 text-right whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredRecords.map((record) => (
                  <tr
                    key={record.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3 pl-6 pr-3 font-mono tabular-nums text-xs text-slate-600 whitespace-nowrap">
                      {record.date}
                    </td>
                    <td className="py-3 px-3 min-w-[200px] max-w-xs">
                      <div className="font-medium text-slate-900 truncate">
                        {record.itemName}
                      </div>
                      {record.notes && (
                        <div className="text-xs text-slate-500 truncate mt-0.5">
                          {record.notes}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                        {record.utilityType === 'Electricity' ? (
                          <Zap className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                        ) : (
                          <Droplets className="w-3.5 h-3.5 text-sky-600" aria-hidden="true" />
                        )}
                        <span>{record.utilityType}</span>
                      </span>
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-700 whitespace-nowrap">
                      {record.category}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums font-medium text-slate-900 whitespace-nowrap">
                      {formatQuantity(record.quantity, record.utilityType)}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <label htmlFor={`status-${record.id}`} className="sr-only">
                        Status for {record.itemName}
                      </label>
                      <select
                        id={`status-${record.id}`}
                        value={record.status}
                        onChange={(e) =>
                          onUpdateStatus(record.id, e.target.value as RecordStatus)
                        }
                        className={`h-8 px-2.5 text-xs font-medium rounded-md border transition-colors focus:outline-none focus:ring-2 focus:ring-teal-600/20 cursor-pointer ${getStatusTextClass(
                          record.status
                        )}`}
                      >
                        {RECORD_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 pl-3 pr-6 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onDeleteRecord(record.id)}
                        aria-label={`Delete ${record.itemName}`}
                        className="inline-flex items-center justify-center w-8 h-8 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Responsive List View */}
          <div className="md:hidden divide-y divide-slate-200">
            {filteredRecords.map((record) => (
              <div key={record.id} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-sm font-medium text-slate-900 truncate">
                      {record.itemName}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500 flex items-center gap-1.5 flex-wrap">
                      <span className="font-mono tabular-nums">{record.date}</span>
                      <span aria-hidden="true">·</span>
                      <span>{record.utilityType}</span>
                      <span aria-hidden="true">·</span>
                      <span>{record.category}</span>
                    </p>
                  </div>
                  <span className="text-sm font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap shrink-0">
                    {formatQuantity(record.quantity, record.utilityType)}
                  </span>
                </div>

                {record.notes && (
                  <p className="text-xs text-slate-600">{record.notes}</p>
                )}

                <div className="flex items-center justify-between gap-3 pt-1">
                  <select
                    aria-label={`Status for ${record.itemName}`}
                    value={record.status}
                    onChange={(e) =>
                      onUpdateStatus(record.id, e.target.value as RecordStatus)
                    }
                    className={`h-9 px-2.5 text-xs font-medium rounded-md border ${getStatusTextClass(
                      record.status
                    )}`}
                  >
                    {RECORD_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => onDeleteRecord(record.id)}
                    aria-label={`Delete ${record.itemName}`}
                    className="h-9 px-3 text-xs font-medium text-rose-600 hover:bg-rose-50 border border-rose-200 rounded-md inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
