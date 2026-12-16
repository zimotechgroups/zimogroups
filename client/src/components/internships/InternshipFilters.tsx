import React from 'react';
import { Search, X } from 'lucide-react';
import { INTERNSHIP_WORK_MODES, JOB_COMPANIES } from '../../../../shared/types';

interface InternshipFiltersProps {
  search: string;
  onSearchChange: (val: string) => void;
  division: string;
  onDivisionChange: (val: string) => void;
  workMode: string;
  onWorkModeChange: (val: string) => void;
  location: string;
  onLocationChange: (val: string) => void;
  onClearFilters: () => void;
  locations: string[];
}

export const InternshipFilters: React.FC<InternshipFiltersProps> = ({
  search,
  onSearchChange,
  division,
  onDivisionChange,
  workMode,
  onWorkModeChange,
  location,
  onLocationChange,
  onClearFilters,
  locations,
}) => {
  const isFiltered =
    Boolean(search) ||
    division !== 'All' ||
    workMode !== 'All' ||
    location !== 'All';

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-2xs space-y-4">
      {/* Top Search Bar */}
      <div className="relative">
        <label htmlFor="internship-search-input" className="sr-only">
          Search internships by role, skills, or reference ID
        </label>
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
          <Search className="w-4 h-4" aria-hidden="true" />
        </div>
        <input
          id="internship-search-input"
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search internships by title, required skills, or ID (e.g. DTCP, TypeScript, Survey)..."
          className="w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg text-sm shadow-2xs focus:ring-primary focus:border-primary placeholder-gray-400"
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
            aria-label="Clear internship search text"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Filter Dropdowns Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Division / Company */}
        <div>
          <label htmlFor="filter-internship-division" className="block text-xs font-medium text-gray-700 mb-1">
            Operating Division
          </label>
          <select
            id="filter-internship-division"
            value={division}
            onChange={(e) => onDivisionChange(e.target.value)}
            className="w-full px-3 py-2.5 lg:py-2 min-h-[44px] lg:min-h-0 border border-gray-300 rounded-md text-xs shadow-2xs focus:ring-primary focus:border-primary bg-white text-gray-700"
          >
            <option value="All">All Operating Divisions</option>
            {JOB_COMPANIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* Work Mode */}
        <div>
          <label htmlFor="filter-internship-workmode" className="block text-xs font-medium text-gray-700 mb-1">
            Work Mode / Arrangement
          </label>
          <select
            id="filter-internship-workmode"
            value={workMode}
            onChange={(e) => onWorkModeChange(e.target.value)}
            className="w-full px-3 py-2.5 lg:py-2 min-h-[44px] lg:min-h-0 border border-gray-300 rounded-md text-xs shadow-2xs focus:ring-primary focus:border-primary bg-white text-gray-700"
          >
            <option value="All">All Work Modes</option>
            {INTERNSHIP_WORK_MODES.map((mode) => (
              <option key={mode} value={mode}>
                {mode}
              </option>
            ))}
          </select>
        </div>

        {/* Location */}
        <div>
          <label htmlFor="filter-internship-location" className="block text-xs font-medium text-gray-700 mb-1">
            Location
          </label>
          <select
            id="filter-internship-location"
            value={location}
            onChange={(e) => onLocationChange(e.target.value)}
            className="w-full px-3 py-2.5 lg:py-2 min-h-[44px] lg:min-h-0 border border-gray-300 rounded-md text-xs shadow-2xs focus:ring-primary focus:border-primary bg-white text-gray-700"
          >
            <option value="All">All Locations</option>
            {locations.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Clear Filters Action */}
      {isFiltered && (
        <div className="flex justify-end pt-1">
          <button
            type="button"
            id="reset-internship-filters-btn"
            onClick={onClearFilters}
            className="text-xs text-primary font-semibold hover:underline inline-flex items-center gap-1"
          >
            <X className="w-3.5 h-3.5" />
            <span>Reset Active Filters</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default InternshipFilters;

