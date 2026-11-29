import React, { useState, useEffect } from 'react';
import { Search, Filter, X } from 'lucide-react';
import { useDebounce } from '../../hooks/useDebounce';

export default function TransactionFilters({ filters, onFilterChange }) {
  const [searchTerm, setSearchTerm] = useState(filters.search || '');
  const debouncedSearch = useDebounce(searchTerm, 400);

  useEffect(() => {
    onFilterChange({ search: debouncedSearch });
  }, [debouncedSearch]);

  const handleClear = () => {
    setSearchTerm('');
    onFilterChange({
      search: '',
      type: '',
      startDate: '',
      endDate: ''
    });
  };

  return (
    <div
      className="card"
      style={{
        padding: '1rem',
        marginBottom: '1.5rem',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '0.75rem',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}
    >
      <div style={{ position: 'relative', flex: '1 1 260px' }}>
        <Search
          size={16}
          style={{
            position: 'absolute',
            left: 12,
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--text-muted)'
          }}
        />
        <input
          type="text"
          className="form-input"
          style={{ paddingLeft: '2.25rem' }}
          placeholder="Search by merchant, note, or description..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
        <select
          className="form-select"
          style={{ width: 'auto' }}
          value={filters.type || ''}
          onChange={(e) => onFilterChange({ type: e.target.value })}
        >
          <option value="">All Types</option>
          <option value="EXPENSE">Expense</option>
          <option value="INCOME">Income</option>
        </select>

        <input
          type="date"
          className="form-input"
          style={{ width: 'auto' }}
          value={filters.startDate || ''}
          onChange={(e) => onFilterChange({ startDate: e.target.value })}
          placeholder="Start date"
        />

        <input
          type="date"
          className="form-input"
          style={{ width: 'auto' }}
          value={filters.endDate || ''}
          onChange={(e) => onFilterChange({ endDate: e.target.value })}
          placeholder="End date"
        />

        {(filters.type || filters.startDate || filters.endDate || searchTerm) && (
          <button
            onClick={handleClear}
            className="btn btn-outline btn-sm"
            style={{ color: 'var(--danger)' }}
          >
            <X size={14} /> Clear
          </button>
        )}
      </div>
    </div>
  );
}
