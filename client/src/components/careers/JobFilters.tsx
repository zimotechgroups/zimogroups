import React from 'react';
import { Search, X } from 'lucide-react';
import { EMPLOYMENT_TYPES, JOB_COMPANIES } from '../../../../shared/types';

interface JobFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  department: string;
  onDepartmentChange: (value: string) => void;
  employmentType: string;
  onEmploymentTypeChange: (value: string) => void;
  location: string;
  onLocationChange: (value: string) => void;
  company: string;
  onCompanyChange: (value: string) => void;
  onClearFilters: () => void;
  departments: string[];
  locations: string[];
}

export const JobFilters: React.FC<JobFiltersProps> = ({
  search,
  onSearchChange,
  department,
  onDepartmentChange,
  employmentType,
  onEmploymentTypeChange,
  location,
  onLocationChange,
  company,
  onCompanyChange,
  onClearFilters,
  departments,
  locations,
}) => {
  const isFiltered =
    Boolean(search) ||
    department !== 'All' ||
    employmentType !== 'All' ||
    location !== 'All' ||
    company !== 'All';

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-2xs space-y-4">
      {/* Top Search Bar */}
      <div className="relative">
        <label htmlFor="careers-search-input" className="sr-only">
          Search open job roles or required skills
        </label>
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
          <Search className="w-4 h-4" aria-hidden="true" />
        </div>
        <input
          id="careers-search-input"
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search positions by title, skills (e.g. TypeScript, DTCP, Survey)..."
          className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm shadow-2xs focus:ring-primary focus:border-primary placeholder-gray-400"
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
            aria-label="Clear search text"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Dropdown Filters Grid */}
      <div className="grid grid-cols-1 sm-wide:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Company / Subsidiary */}
        <div>
          <label htmlFor="filter-company" className="block text-xs font-medium text-gray-700 mb-1">
            Company / Subsidiary
          </label>
          <select
            id="filter-company"
            value={company}
            onChange={(e) => onCompanyChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-xs shadow-2xs focus:ring-primary focus:border-primary bg-white text-gray-700"
          >
            <option value="All">All Companies</option>
            {JOB_COMPANIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* Department */}
        <div>
          <label htmlFor="filter-department" className="block text-xs font-medium text-gray-700 mb-1">
            Department
          </label>
          <select
            id="filter-department"
            value={department}
            onChange={(e) => onDepartmentChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-xs shadow-2xs focus:ring-primary focus:border-primary bg-white text-gray-700"
          >
            <option value="All">All Departments</option>
            {departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        {/* Employment Type */}
        <div>
          <label htmlFor="filter-employment-type" className="block text-xs font-medium text-gray-700 mb-1">
            Employment Type
          </label>
          <select
            id="filter-employment-type"
            value={employmentType}
            onChange={(e) => onEmploymentTypeChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-xs shadow-2xs focus:ring-primary focus:border-primary bg-white text-gray-700"
          >
            <option value="All">All Types</option>
            {EMPLOYMENT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        {/* Location / Arrangement */}
        <div>
          <label htmlFor="filter-location" className="block text-xs font-medium text-gray-700 mb-1">
            Location
          </label>
          <select
            id="filter-location"
            value={location}
            onChange={(e) => onLocationChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-xs shadow-2xs focus:ring-primary focus:border-primary bg-white text-gray-700"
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
            id="reset-active-filters-btn"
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

export default JobFilters;
