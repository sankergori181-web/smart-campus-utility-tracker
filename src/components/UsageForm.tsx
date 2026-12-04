import { FormEvent, RefObject, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Droplets,
  Lightbulb,
  Plus,
  RefreshCw,
  X,
  Zap,
} from 'lucide-react';
import {
  CATEGORY_DESCRIPTIONS,
  QUICK_APPLIANCE_PRESETS,
  SAVING_TIPS,
  pickSavingTip,
} from '../data/tipsAndSamples';
import {
  FormErrors,
  SavingTip,
  USAGE_CATEGORIES,
  UTILITY_TYPES,
  UsageCategory,
  UtilityFormValues,
  UtilityRecord,
  UtilityType,
  formatQuantity,
  getUnitLabel,
} from '../types/utility';

interface UsageFormProps {
  onAddRecord: (record: Omit<UtilityRecord, 'id' | 'createdAt' | 'status'>) => void;
  itemNameInputRef?: RefObject<HTMLInputElement | null>;
}

function getTodayDateString(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60 * 1000);
  return local.toISOString().slice(0, 10);
}

interface TipFeedbackState {
  recordLabel: string;
  quantityText: string;
  category: UsageCategory;
  utilityType: UtilityType;
  tipIndex: number;
  tip: SavingTip;
}

export function UsageForm({ onAddRecord, itemNameInputRef }: UsageFormProps) {
  const [values, setValues] = useState<UtilityFormValues>({
    itemName: '',
    utilityType: 'Electricity',
    category: 'Essential',
    quantity: '',
    date: getTodayDateString(),
    notes: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [tipFeedback, setTipFeedback] = useState<TipFeedbackState | null>(null);

  const validate = (form: UtilityFormValues): FormErrors => {
    const nextErrors: FormErrors = {};
    const trimmedName = form.itemName.trim();

    if (!trimmedName) {
      nextErrors.itemName = 'Enter an appliance, fixture, or room name.';
    } else if (trimmedName.length < 2) {
      nextErrors.itemName = 'Item name must be at least 2 characters.';
    } else if (trimmedName.length > 80) {
      nextErrors.itemName = 'Item name must be 80 characters or fewer.';
    }

    const numericQty = Number(form.quantity);
    if (!form.quantity.trim()) {
      nextErrors.quantity = `Enter ${getUnitLabel(form.utilityType).toLowerCase()} consumed.`;
    } else if (!Number.isFinite(numericQty) || numericQty <= 0) {
      nextErrors.quantity = 'Quantity must be a positive number greater than 0.';
    } else if (numericQty > 100000) {
      nextErrors.quantity = 'Quantity cannot exceed 100,000 units per entry.';
    }

    if (!form.date) {
      nextErrors.date = 'Select a valid usage date.';
    } else if (!/^\d{4}-\d{2}-\d{2}$/.test(form.date)) {
      nextErrors.date = 'Use YYYY-MM-DD date format.';
    }

    if (form.notes.trim().length > 240) {
      nextErrors.notes = 'Notes must be 240 characters or fewer.';
    }

    return nextErrors;
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const validationErrors = validate(values);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const numericQty = Math.round(Number(values.quantity) * 100) / 100;
    const trimmedName = values.itemName.trim();
    const trimmedNotes = values.notes.trim();

    onAddRecord({
      itemName: trimmedName,
      utilityType: values.utilityType,
      category: values.category,
      quantity: numericQty,
      date: values.date,
      notes: trimmedNotes,
    });

    const tip = pickSavingTip(values.category, values.utilityType, 0);
    setTipFeedback({
      recordLabel: trimmedName,
      quantityText: formatQuantity(numericQty, values.utilityType),
      category: values.category,
      utilityType: values.utilityType,
      tipIndex: 0,
      tip,
    });

    setValues((prev) => ({
      ...prev,
      itemName: '',
      quantity: '',
      notes: '',
    }));
    setErrors({});
  };

  const applyPreset = (preset: (typeof QUICK_APPLIANCE_PRESETS)[number]) => {
    setValues((prev) => ({
      ...prev,
      itemName: preset.label,
      utilityType: preset.utilityType,
      category: preset.category,
      quantity: preset.suggestedQty,
    }));
    setErrors({});
  };

  const cycleTip = () => {
    if (!tipFeedback) return;
    const pool = SAVING_TIPS[tipFeedback.category][tipFeedback.utilityType];
    const nextIdx = (tipFeedback.tipIndex + 1) % pool.length;
    setTipFeedback({
      ...tipFeedback,
      tipIndex: nextIdx,
      tip: pool[nextIdx],
    });
  };

  const unitLabel = getUnitLabel(values.utilityType);

  return (
    <section
      id="log-usage"
      aria-labelledby="log-usage-heading"
      className="flex flex-col gap-4"
    >
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h2
              id="log-usage-heading"
              className="text-lg font-semibold text-slate-900 tracking-tight"
            >
              Log Utility Usage
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Record dorm, lab, or common-area electricity and water consumption.
            </p>
          </div>
        </div>

        {/* Quick presets for fast campus logging */}
        <div className="mt-4">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-medium text-slate-500">
              Quick presets
            </span>
            <span className="text-xs text-slate-400">Click to pre-fill</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_APPLIANCE_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyPreset(preset)}
                className="px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 cursor-pointer whitespace-nowrap shrink-0"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          {/* Item / Appliance Name */}
          <div>
            <label
              htmlFor="itemName"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Item or Appliance Name
            </label>
            <input
              ref={itemNameInputRef}
              id="itemName"
              name="itemName"
              type="text"
              value={values.itemName}
              onChange={(e) => {
                const val = e.target.value;
                setValues((prev) => ({ ...prev, itemName: val }));
                if (errors.itemName) {
                  setErrors((prev) => ({ ...prev, itemName: undefined }));
                }
              }}
              placeholder="e.g., Block C Water Heater, Study Hall LEDs"
              aria-invalid={Boolean(errors.itemName)}
              aria-describedby={errors.itemName ? 'itemName-error' : undefined}
              className={`w-full h-10 px-3 text-sm rounded-lg border bg-white text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600 ${
                errors.itemName ? 'border-rose-500' : 'border-slate-300'
              }`}
            />
            {errors.itemName && (
              <p
                id="itemName-error"
                role="alert"
                className="mt-1.5 text-xs text-rose-600 flex items-center gap-1"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errors.itemName}</span>
              </p>
            )}
          </div>

          {/* Utility Type Segmented Selector */}
          <div>
            <span className="block text-sm font-medium text-slate-700 mb-1.5">
              Utility Type
            </span>
            <div
              role="group"
              aria-label="Utility type"
              className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-lg border border-slate-200/70"
            >
              {UTILITY_TYPES.map((type) => {
                const isActive = values.utilityType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() =>
                      setValues((prev) => ({ ...prev, utilityType: type }))
                    }
                    aria-pressed={isActive}
                    className={`h-9 px-3 rounded-md text-sm font-medium flex items-center justify-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 cursor-pointer whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {type === 'Electricity' ? (
                      <Zap
                        className={`w-4 h-4 ${
                          isActive ? 'text-amber-600' : 'text-slate-400'
                        }`}
                      />
                    ) : (
                      <Droplets
                        className={`w-4 h-4 ${
                          isActive ? 'text-sky-600' : 'text-slate-400'
                        }`}
                      />
                    )}
                    <span>{type}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category Segmented Selector */}
          <div>
            <span className="block text-sm font-medium text-slate-700 mb-1.5">
              Usage Category
            </span>
            <div
              role="group"
              aria-label="Usage category"
              className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-lg border border-slate-200/70"
            >
              {USAGE_CATEGORIES.map((category) => {
                const isActive = values.category === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setValues((prev) => ({ ...prev, category }))}
                    aria-pressed={isActive}
                    className={`h-9 px-2.5 rounded-md text-xs sm:text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 cursor-pointer whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              {CATEGORY_DESCRIPTIONS[values.category]}
            </p>
          </div>

          {/* Quantity & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="quantity"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Quantity ({unitLabel})
              </label>
              <div className="relative">
                <input
                  id="quantity"
                  name="quantity"
                  type="number"
                  step="any"
                  min="0.01"
                  value={values.quantity}
                  onChange={(e) => {
                    const val = e.target.value;
                    setValues((prev) => ({ ...prev, quantity: val }));
                    if (errors.quantity) {
                      setErrors((prev) => ({ ...prev, quantity: undefined }));
                    }
                  }}
                  placeholder={values.utilityType === 'Electricity' ? '12.5' : '150'}
                  aria-invalid={Boolean(errors.quantity)}
                  aria-describedby={errors.quantity ? 'quantity-error' : undefined}
                  className={`w-full h-10 pl-3 pr-14 text-sm font-mono tabular-nums rounded-lg border bg-white text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600 ${
                    errors.quantity ? 'border-rose-500' : 'border-slate-300'
                  }`}
                />
                <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-mono text-slate-500">
                  {unitLabel}
                </span>
              </div>
              {errors.quantity && (
                <p
                  id="quantity-error"
                  role="alert"
                  className="mt-1.5 text-xs text-rose-600 flex items-center gap-1"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.quantity}</span>
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="date"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Reading Date
              </label>
              <input
                id="date"
                name="date"
                type="date"
                value={values.date}
                onChange={(e) => {
                  const val = e.target.value;
                  setValues((prev) => ({ ...prev, date: val }));
                  if (errors.date) {
                    setErrors((prev) => ({ ...prev, date: undefined }));
                  }
                }}
                aria-invalid={Boolean(errors.date)}
                aria-describedby={errors.date ? 'date-error' : undefined}
                className={`w-full h-10 px-3 text-sm font-mono tabular-nums rounded-lg border bg-white text-slate-900 transition-colors focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600 ${
                  errors.date ? 'border-rose-500' : 'border-slate-300'
                }`}
              />
              {errors.date && (
                <p
                  id="date-error"
                  role="alert"
                  className="mt-1.5 text-xs text-rose-600 flex items-center gap-1"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.date}</span>
                </p>
              )}
            </div>
          </div>

          {/* Optional Notes */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="notes"
                className="block text-sm font-medium text-slate-700"
              >
                Notes <span className="text-slate-400 font-normal">(optional)</span>
              </label>
              <span className="text-xs font-mono tabular-nums text-slate-400">
                {values.notes.length}/240
              </span>
            </div>
            <textarea
              id="notes"
              name="notes"
              rows={2}
              value={values.notes}
              onChange={(e) => {
                const val = e.target.value;
                setValues((prev) => ({ ...prev, notes: val }));
                if (errors.notes) {
                  setErrors((prev) => ({ ...prev, notes: undefined }));
                }
              }}
              placeholder="Room number, meter location, or peak-hour observations"
              aria-invalid={Boolean(errors.notes)}
              aria-describedby={errors.notes ? 'notes-error' : undefined}
              className={`w-full px-3 py-2 text-sm rounded-lg border bg-white text-slate-900 placeholder:text-slate-400 resize-none transition-colors focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600 ${
                errors.notes ? 'border-rose-500' : 'border-slate-300'
              }`}
            />
            {errors.notes && (
              <p
                id="notes-error"
                role="alert"
                className="mt-1.5 text-xs text-rose-600 flex items-center gap-1"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errors.notes}</span>
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full h-10 px-4 bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add Usage Entry</span>
          </button>
        </form>
      </div>

      {/* Category-specific energy and water saving tip revealed after logging */}
      {tipFeedback && (
        <aside
          role="status"
          aria-live="polite"
          className="bg-teal-50/70 border border-teal-200 rounded-xl p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-medium text-teal-800">
              <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0" />
              <span>
                Logged {tipFeedback.recordLabel} ({tipFeedback.quantityText})
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {tipFeedback.category} {tipFeedback.utilityType}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setTipFeedback(null)}
              aria-label="Dismiss saving tip"
              className="text-teal-700/70 hover:text-teal-900 p-1 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-3 flex items-start gap-3">
            <span
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white border border-teal-200 text-teal-700 shrink-0 mt-0.5"
              aria-hidden="true"
            >
              <Lightbulb className="w-4 h-4" />
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-semibold text-slate-900">
                {tipFeedback.tip.headline}
              </h3>
              <p className="mt-1 text-sm text-slate-700 leading-relaxed">
                {tipFeedback.tip.recommendation}
              </p>
              <div className="mt-3 flex items-center justify-between gap-3 flex-wrap pt-2.5 border-t border-teal-200/70">
                <span className="text-xs font-medium text-teal-800 font-mono">
                  Impact: {tipFeedback.tip.estimatedImpact}
                </span>
                <button
                  type="button"
                  onClick={cycleTip}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-800 hover:text-teal-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Another {tipFeedback.category} tip</span>
                </button>
              </div>
            </div>
          </div>
        </aside>
      )}
    </section>
  );
}
