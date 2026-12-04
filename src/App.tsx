import { useEffect, useMemo, useRef, useState } from 'react';
import { RecordsTable } from './components/RecordsTable';
import { SummaryCards } from './components/SummaryCards';
import { UsageChart } from './components/UsageChart';
import { UsageForm } from './components/UsageForm';
import { createSampleRecords } from './data/tipsAndSamples';
import {
  RecordStatus,
  UsageCategory,
  UtilityRecord,
  UtilityType,
} from './types/utility';
import {
  exportRecordsToCsv,
  loadUtilityRecords,
  saveUtilityRecords,
} from './utils/storage';

function generateRecordId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `rec-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const [records, setRecords] = useState<UtilityRecord[]>(() =>
    loadUtilityRecords()
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [utilityFilter, setUtilityFilter] = useState<UtilityType | 'All'>('All');
  const [categoryFilter, setCategoryFilter] = useState<UsageCategory | 'All'>(
    'All'
  );
  const [statusFilter, setStatusFilter] = useState<RecordStatus | 'All'>('All');
  const [recentlyDeleted, setRecentlyDeleted] = useState<{
    record: UtilityRecord;
    index: number;
  } | null>(null);

  const itemNameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    saveUtilityRecords(records);
  }, [records]);

  useEffect(() => {
    if (!recentlyDeleted) return;
    const timer = window.setTimeout(() => {
      setRecentlyDeleted(null);
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [recentlyDeleted]);

  const filteredRecords = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return records
      .filter((record) => {
        if (utilityFilter !== 'All' && record.utilityType !== utilityFilter) {
          return false;
        }
        if (categoryFilter !== 'All' && record.category !== categoryFilter) {
          return false;
        }
        if (statusFilter !== 'All' && record.status !== statusFilter) {
          return false;
        }
        if (query) {
          const haystack = `${record.itemName} ${record.notes} ${record.category} ${record.utilityType}`.toLowerCase();
          if (!haystack.includes(query)) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        if (b.date !== a.date) {
          return b.date.localeCompare(a.date);
        }
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [records, searchQuery, utilityFilter, categoryFilter, statusFilter]);

  const handleAddRecord = (
    payload: Omit<UtilityRecord, 'id' | 'createdAt' | 'status'>
  ) => {
    const newRecord: UtilityRecord = {
      ...payload,
      id: generateRecordId(),
      status: 'Logged',
      createdAt: new Date().toISOString(),
    };
    setRecords((prev) => [newRecord, ...prev]);
  };

  const handleUpdateStatus = (id: string, status: RecordStatus) => {
    setRecords((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item))
    );
  };

  const handleDeleteRecord = (id: string) => {
    const index = records.findIndex((item) => item.id === id);
    if (index === -1) return;
    const removed = records[index];
    setRecords((prev) => prev.filter((item) => item.id !== id));
    setRecentlyDeleted({ record: removed, index });
  };

  const handleUndoDelete = () => {
    if (!recentlyDeleted) return;
    const { record, index } = recentlyDeleted;
    setRecords((prev) => {
      const next = [...prev];
      const insertAt = Math.min(index, next.length);
      next.splice(insertAt, 0, record);
      return next;
    });
    setRecentlyDeleted(null);
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setUtilityFilter('All');
    setCategoryFilter('All');
    setStatusFilter('All');
  };

  const handleChartFilterSelect = (
    category: UsageCategory | 'All',
    utility: UtilityType | 'All'
  ) => {
    setCategoryFilter(category);
    setUtilityFilter(utility);
  };

  const handleFocusForm = () => {
    const formSection = document.getElementById('log-usage');
    if (formSection) {
      formSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.setTimeout(() => {
      itemNameInputRef.current?.focus();
    }, 200);
  };

  const handleClearAllRecords = () => {
    setRecords([]);
    setRecentlyDeleted(null);
  };

  const handleRestoreSamples = () => {
    setRecords(createSampleRecords());
    handleClearFilters();
    setRecentlyDeleted(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Clean 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#overview"
            className="text-base sm:text-lg font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0 truncate max-w-[230px] sm:max-w-none"
          >
            Smart Campus &amp; Hostel Utility Tracker
          </a>

          {/* Zone 2: Single-line Navigation Links */}
          <nav
            aria-label="Primary sections"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#overview"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Overview
            </a>
            <a
              href="#log-usage"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Log Usage
            </a>
            <a
              href="#analytics"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Analytics
            </a>
            <a
              href="#records"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Records
            </a>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleFocusForm}
              className="h-9 px-4 bg-teal-700 hover:bg-teal-800 text-white text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
            >
              Log Entry
            </button>
          </div>
        </div>
      </header>

      {/* Main Dashboard Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Page Heading */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance">
              Campus &amp; Hostel Utility Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-600 max-w-2xl">
              Monitor electricity and water consumption across residential blocks and campus facilities, surface peak categories, and export audit logs.
            </p>
          </div>
        </div>

        {/* Summary Cards */}
        <SummaryCards
          records={records}
          activeCategoryFilter={categoryFilter}
          onSelectCategory={(category) => {
            setCategoryFilter((prev) => (prev === category ? 'All' : category));
            const recordsEl = document.getElementById('records');
            recordsEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
        />

        {/* Two-Column Workspace: Log Form (Left) + Breakdown Chart (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5">
            <UsageForm
              onAddRecord={handleAddRecord}
              itemNameInputRef={itemNameInputRef}
            />
          </div>
          <div className="lg:col-span-7 h-full">
            <UsageChart
              records={records}
              activeCategoryFilter={categoryFilter}
              activeUtilityFilter={utilityFilter}
              onFilterSelect={handleChartFilterSelect}
            />
          </div>
        </div>

        {/* Undo Delete Banner */}
        {recentlyDeleted && (
          <div
            role="status"
            aria-live="polite"
            className="bg-slate-900 text-white px-4 py-3 rounded-xl flex items-center justify-between gap-4 text-sm"
          >
            <span className="truncate">
              Deleted &ldquo;{recentlyDeleted.record.itemName}&rdquo;.
            </span>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={handleUndoDelete}
                className="text-teal-300 hover:text-teal-200 font-medium underline underline-offset-2 cursor-pointer whitespace-nowrap"
              >
                Undo
              </button>
              <button
                type="button"
                onClick={() => setRecentlyDeleted(null)}
                className="text-slate-400 hover:text-white text-xs cursor-pointer whitespace-nowrap"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* Filterable Table of Saved Records */}
        <RecordsTable
          records={records}
          filteredRecords={filteredRecords}
          searchQuery={searchQuery}
          utilityFilter={utilityFilter}
          categoryFilter={categoryFilter}
          statusFilter={statusFilter}
          onSearchChange={setSearchQuery}
          onUtilityFilterChange={setUtilityFilter}
          onCategoryFilterChange={setCategoryFilter}
          onStatusFilterChange={setStatusFilter}
          onClearFilters={handleClearFilters}
          onUpdateStatus={handleUpdateStatus}
          onDeleteRecord={handleDeleteRecord}
          onExportCsv={() => exportRecordsToCsv(filteredRecords)}
          onClearAllRecords={handleClearAllRecords}
          onRestoreSamples={handleRestoreSamples}
          onFocusForm={handleFocusForm}
        />
      </main>

      <footer className="border-t border-slate-200 bg-white mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>Smart Campus &amp; Hostel Utility Tracker</span>
          <span>Data persists locally in browser storage · Export CSV anytime</span>
        </div>
      </footer>
    </div>
  );
}
