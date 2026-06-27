import { useState, useEffect } from 'react';
import api from '../../services/api';
import { FiSearch, FiFilter, FiX } from 'react-icons/fi';
import { SORT_OPTIONS } from '../../utils/constants';

const DoctorFilters = ({ filters, onChange, onReset }) => {
  const [specializations, setSpecializations] = useState([]);
  const [showMobile, setShowMobile] = useState(false);

  useEffect(() => {
    fetchSpecializations();
  }, []);

  const fetchSpecializations = async () => {
    try {
      const { data } = await api.get('/doctors/specializations');
      setSpecializations(data.data);
    } catch (err) {
      console.error('Failed to fetch specializations', err);
    }
  };

  const handleChange = (key, value) => {
    onChange({ ...filters, [key]: value });
  };

  const handleReset = () => {
    onChange({ specialization: '', search: '', sort: '' });
    onReset?.();
  };

  const hasActiveFilters = filters.specialization || filters.search || filters.sort;

  const FilterContent = () => (
    <div className="grid md:grid-cols-3 gap-4">
      {/* Search */}
      <div className="relative">
        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search by name or specialization..."
          className="input-field pl-10"
          value={filters.search || ''}
          onChange={(e) => handleChange('search', e.target.value)}
        />
      </div>

      {/* Specialization */}
      <select
        className="input-field"
        value={filters.specialization || ''}
        onChange={(e) => handleChange('specialization', e.target.value)}
      >
        <option value="">All Specializations</option>
        {specializations.map((spec) => (
          <option key={spec} value={spec}>{spec}</option>
        ))}
      </select>

      {/* Sort */}
      <select
        className="input-field"
        value={filters.sort || ''}
        onChange={(e) => handleChange('sort', e.target.value)}
      >
        {SORT_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="card mb-6">
      {/* Desktop filters */}
      <div className="hidden md:block">
        <FilterContent />
      </div>

      {/* Mobile toggle */}
      <div className="md:hidden">
        <button
          onClick={() => setShowMobile(!showMobile)}
          className="flex items-center justify-between w-full"
        >
          <span className="flex items-center gap-2 font-medium">
            <FiFilter />
            Filters
            {hasActiveFilters && (
              <span className="px-2 py-0.5 bg-primary-100 text-primary-700 rounded-full text-xs">
                Active
              </span>
            )}
          </span>
          <FiX className={showMobile ? 'rotate-0' : 'rotate-45'} style={{ transition: 'transform' }} />
        </button>

        {showMobile && (
          <div className="mt-4 space-y-3">
            <FilterContent />
          </div>
        )}
      </div>

      {/* Reset button */}
      {hasActiveFilters && (
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={handleReset}
            className="text-sm text-primary-600 hover:underline flex items-center gap-1"
          >
            <FiX /> Clear all filters
          </button>
        </div>
      )}
    </div>
  );
};

export default DoctorFilters;