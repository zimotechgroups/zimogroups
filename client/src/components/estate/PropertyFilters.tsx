import React, { useState } from 'react';
import {
  Search,
  MapPin,
  X,
  SlidersHorizontal,
  RotateCcw,
  AlertTriangle,
} from 'lucide-react';
import {
  ALLOWED_ESTATE_LOCATIONS,
  PROPERTY_CATEGORIES,
  TRANSACTION_TYPES,
} from '../../../../shared/types';
import type { PropertyQueryParams } from '../../api/properties';
import { Button } from '../common/Button';

export interface PropertyFiltersProps {
  filters: PropertyQueryParams;
  onFilterChange: (newFilters: Partial<PropertyQueryParams>) => void;
  onClearFilters: () => void;
  totalResults: number;
  rejectedLocation?: string;
}

export const PropertyFilters: React.FC<PropertyFiltersProps> = ({
  filters,
  onFilterChange,
  onClearFilters,
  totalResults,
  rejectedLocation,
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Check how many filters are actively applied
  const activeCount = [
    Boolean(filters.search),
    Boolean(filters.location && filters.location !== 'All'),
    Boolean(filters.category && filters.category !== 'All'),
    Boolean(filters.transactionType && filters.transactionType !== 'All'),
    Boolean(filters.minPrice),
    Boolean(filters.maxPrice),
    Boolean(filters.minArea),
    Boolean(filters.maxArea),
  ].filter(Boolean).length;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-subtle space-y-5">
      {/* Location Boundary Notice / Rejection Warning */}
      {rejectedLocation && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs flex items-start gap-3"
        >
          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <span className="font-bold block">Invalid Location Filter Rejected:</span>
            <p className="leading-relaxed">
              ZIMO Estate serves verified property corridors all over <strong>Tamil Nadu</strong>, India.
              The location filter <code>"{rejectedLocation}"</code> is currently outside our active listings and was automatically cleared.
            </p>
          </div>
        </div>
      )}

      {/* Row 1: Search & Primary Dropdowns */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm-wide:gap-4">
        {/* Search by Title or ID */}
        <div className="md:col-span-5 relative">
          <label htmlFor="property-search" className="sr-only">
            Search listings by title or property ID
          </label>
          <div className="relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="property-search"
              type="text"
              value={filters.search || ''}
              onChange={(e) => onFilterChange({ search: e.target.value, page: 1 })}
              placeholder="Search by title, property ID (e.g. PROP-001)..."
              className="w-full pl-9 pr-9 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-xs sm:text-sm text-brand-charcoal-dark focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-violet focus:border-transparent transition-colors"
            />
            {filters.search && (
              <button
                type="button"
                onClick={() => onFilterChange({ search: '', page: 1 })}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 min-w-[36px] min-h-[36px] flex items-center justify-center rounded"
                aria-label="Clear search query"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Location Dropdown (Strictly Viluppuram, Panruti, Cuddalore) */}
        <div className="md:col-span-3">
          <label htmlFor="filter-location" className="sr-only">
            Select Location
          </label>
          <div className="relative">
            <MapPin
              className="w-3.5 h-3.5 text-brand-violet absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <select
              id="filter-location"
              value={filters.location || 'All'}
              onChange={(e) => onFilterChange({ location: e.target.value, page: 1 })}
              className="w-full pl-8 pr-7 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-xs sm:text-sm font-medium text-brand-charcoal-dark focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-violet focus:border-transparent transition-colors appearance-none cursor-pointer"
            >
              <option value="All">All Approved Locations</option>
              {ALLOWED_ESTATE_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}, TN
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Transaction Type Dropdown (Sale / Rent / Lease) */}
        <div className="md:col-span-2">
          <label htmlFor="filter-transaction" className="sr-only">
            Select Transaction Type
          </label>
          <select
            id="filter-transaction"
            value={filters.transactionType || 'All'}
            onChange={(e) => onFilterChange({ transactionType: e.target.value, page: 1 })}
            className="w-full px-3 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-xs sm:text-sm font-medium text-brand-charcoal-dark focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-violet focus:border-transparent transition-colors appearance-none cursor-pointer"
          >
            <option value="All">All Transactions</option>
            {TRANSACTION_TYPES.map((type) => (
              <option key={type} value={type}>
                For {type}
              </option>
            ))}
          </select>
        </div>

        {/* Category Dropdown */}
        <div className="md:col-span-2">
          <label htmlFor="filter-category" className="sr-only">
            Select Category
          </label>
          <select
            id="filter-category"
            value={filters.category || 'All'}
            onChange={(e) => onFilterChange({ category: e.target.value, page: 1 })}
            className="w-full px-3 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-xs sm:text-sm font-medium text-brand-charcoal-dark focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-violet focus:border-transparent transition-colors appearance-none cursor-pointer truncate"
          >
            <option value="All">All Categories</option>
            {PROPERTY_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Row 2: Advanced Price & Land Area Ranges (Expandable / Responsive) */}
      <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-violet hover:text-brand-violet-hover px-2.5 py-2 sm:py-1.5 min-h-[36px] sm:min-h-0 rounded focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-violet"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{showAdvanced ? 'Hide Price & Area Ranges' : 'Filter by Price & Land Area'}</span>
          </button>

          {activeCount > 0 && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-violet text-white">
              {activeCount} active
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 justify-between sm:justify-end">
          <span className="text-xs text-slate-500">
            Showing <strong className="text-brand-charcoal-dark">{totalResults}</strong> verified listing{totalResults === 1 ? '' : 's'}
          </span>

          {activeCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearFilters}
              leftIcon={<RotateCcw className="w-3 h-3" />}
              className="text-xs text-rose-600 hover:bg-rose-50 hover:text-rose-700"
            >
              Clear Filters
            </Button>
          )}
        </div>
      </div>

      {/* Advanced Filter Inputs: Price Range & Area Range */}
      {showAdvanced && (
        <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm-wide:grid-cols-2 lg:grid-cols-4 gap-4 animate-in fade-in duration-150">
          {/* Min Price */}
          <div className="space-y-1">
            <label htmlFor="min-price" className="text-xs font-semibold text-brand-charcoal">
              Min Price (₹)
            </label>
            <input
              id="min-price"
              type="number"
              min="0"
              step="50000"
              value={filters.minPrice || ''}
              onChange={(e) =>
                onFilterChange({
                  minPrice: e.target.value ? Number(e.target.value) : undefined,
                  page: 1,
                })
              }
              placeholder="e.g. 10,00,000"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs text-brand-charcoal-dark focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-violet"
            />
          </div>

          {/* Max Price */}
          <div className="space-y-1">
            <label htmlFor="max-price" className="text-xs font-semibold text-brand-charcoal">
              Max Price (₹)
            </label>
            <input
              id="max-price"
              type="number"
              min="0"
              step="50000"
              value={filters.maxPrice || ''}
              onChange={(e) =>
                onFilterChange({
                  maxPrice: e.target.value ? Number(e.target.value) : undefined,
                  page: 1,
                })
              }
              placeholder="e.g. 75,00,000"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs text-brand-charcoal-dark focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-violet"
            />
          </div>

          {/* Min Area (sq.ft) */}
          <div className="space-y-1">
            <label htmlFor="min-area" className="text-xs font-semibold text-brand-charcoal">
              Min Land Area (sq.ft)
            </label>
            <input
              id="min-area"
              type="number"
              min="0"
              step="500"
              value={filters.minArea || ''}
              onChange={(e) =>
                onFilterChange({
                  minArea: e.target.value ? Number(e.target.value) : undefined,
                  page: 1,
                })
              }
              placeholder="e.g. 1,200"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs text-brand-charcoal-dark focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-violet"
            />
          </div>

          {/* Max Area (sq.ft) */}
          <div className="space-y-1">
            <label htmlFor="max-area" className="text-xs font-semibold text-brand-charcoal">
              Max Land Area (sq.ft)
            </label>
            <input
              id="max-area"
              type="number"
              min="0"
              step="500"
              value={filters.maxArea || ''}
              onChange={(e) =>
                onFilterChange({
                  maxArea: e.target.value ? Number(e.target.value) : undefined,
                  page: 1,
                })
              }
              placeholder="e.g. 50,000"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs text-brand-charcoal-dark focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-violet"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default PropertyFilters;
