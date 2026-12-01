import React from 'react';
import { AccommodationType } from '../../types/models';
import { useFilter } from '../../context/FilterContext';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { RotateCcw, Check } from 'lucide-react';

interface FilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const ACCOMMODATION_TYPES: { id: AccommodationType; label: string }[] = [
  { id: 'single_room', label: 'Single Room' },
  { id: 'self_contain', label: 'Self Contain' },
  { id: 'one_bedroom', label: '1 Bedroom Flat' },
  { id: 'two_bedroom', label: '2 Bedroom Flat' },
  { id: 'shared_apartment', label: 'Shared Flat' }
];

const AVAILABLE_FEATURES = [
  { key: 'running_water', label: 'Borehole / Running Water' },
  { key: 'prepaid_meter', label: 'Personal Prepaid Meter' },
  { key: 'gated_security', label: 'Gated & Security Guard' },
  { key: 'tiled_floor', label: 'Tiled Floors' },
  { key: 'balcony', label: 'Private Balcony' },
  { key: 'wardrobe', label: 'Fitted Wardrobe' },
  { key: 'fenced_compound', label: 'Fenced Compound' }
];

export const FilterDrawer: React.FC<FilterDrawerProps> = ({ isOpen, onClose }) => {
  const {
    filters,
    setRadiusMiles,
    setPriceRange,
    setAccommodationType,
    toggleFeature,
    clearFilters,
    activeFilterCount
  } = useFilter();

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Filter Lodges" maxWidth="md">
      <div className="space-y-6">
        {/* Discovery Radius */}
        <div>
          <label className="text-xs font-semibold text-brand-charcoal uppercase tracking-wider block mb-2">
            Campus Distance Radius
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setRadiusMiles(5)}
              className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all ${
                filters.radiusMiles === 5
                  ? 'bg-brand-charcoal text-white border-brand-charcoal shadow-sm'
                  : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
              }`}
            >
              5 Miles (Default)
            </button>
            <button
              type="button"
              onClick={() => setRadiusMiles(10)}
              className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all ${
                filters.radiusMiles === 10
                  ? 'bg-brand-charcoal text-white border-brand-charcoal shadow-sm'
                  : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
              }`}
            >
              10 Miles (Expanded)
            </button>
          </div>
        </div>

        {/* Price Range */}
        <div>
          <label className="text-xs font-semibold text-brand-charcoal uppercase tracking-wider block mb-2">
            Price Range (NGN / Year)
          </label>
          <div className="grid grid-cols-2 gap-2 mb-2">
            <div>
              <span className="text-[10px] text-gray-400 block mb-1">Min Price</span>
              <input
                type="number"
                placeholder="₦ Min"
                value={filters.minPrice || ''}
                onChange={(e) =>
                  setPriceRange(
                    e.target.value ? Number(e.target.value) : undefined,
                    filters.maxPrice
                  )
                }
                className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-orange/20 focus:border-brand-orange"
              />
            </div>
            <div>
              <span className="text-[10px] text-gray-400 block mb-1">Max Price</span>
              <input
                type="number"
                placeholder="₦ Max"
                value={filters.maxPrice || ''}
                onChange={(e) =>
                  setPriceRange(
                    filters.minPrice,
                    e.target.value ? Number(e.target.value) : undefined
                  )
                }
                className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-orange/20 focus:border-brand-orange"
              />
            </div>
          </div>

          {/* Quick presets */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            <button
              type="button"
              onClick={() => setPriceRange(undefined, 200000)}
              className="px-2.5 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 text-[11px] rounded-lg transition-colors"
            >
              Under ₦200k
            </button>
            <button
              type="button"
              onClick={() => setPriceRange(200000, 350000)}
              className="px-2.5 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 text-[11px] rounded-lg transition-colors"
            >
              ₦200k - ₦350k
            </button>
            <button
              type="button"
              onClick={() => setPriceRange(350000, undefined)}
              className="px-2.5 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 text-[11px] rounded-lg transition-colors"
            >
              Above ₦350k
            </button>
          </div>
        </div>

        {/* Accommodation Type */}
        <div>
          <label className="text-xs font-semibold text-brand-charcoal uppercase tracking-wider block mb-2">
            Accommodation Type
          </label>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setAccommodationType('all')}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                !filters.accommodationType || filters.accommodationType === 'all'
                  ? 'bg-brand-orange text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              All Types
            </button>
            {ACCOMMODATION_TYPES.map((type) => {
              const isSelected = filters.accommodationType === type.id;
              return (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => setAccommodationType(type.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                    isSelected
                      ? 'bg-brand-orange text-white shadow-sm'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {type.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Features Checklist */}
        <div>
          <label className="text-xs font-semibold text-brand-charcoal uppercase tracking-wider block mb-2">
            Must-Have Amenities
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {AVAILABLE_FEATURES.map((feat) => {
              const checked = filters.selectedFeatures.includes(feat.key);
              return (
                <button
                  key={feat.key}
                  type="button"
                  onClick={() => toggleFeature(feat.key)}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all ${
                    checked
                      ? 'border-brand-orange bg-brand-orange-light/40 text-brand-charcoal font-semibold'
                      : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded flex items-center justify-center border text-[10px] ${
                      checked
                        ? 'bg-brand-orange border-brand-orange text-white'
                        : 'border-gray-300 bg-white'
                    }`}
                  >
                    {checked && <Check size={12} strokeWidth={3} />}
                  </div>
                  <span className="text-xs">{feat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-3">
          {activeFilterCount > 0 ? (
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs text-gray-500 hover:text-brand-orange flex items-center gap-1.5 transition-colors font-medium"
            >
              <RotateCcw size={14} />
              <span>Clear All ({activeFilterCount})</span>
            </button>
          ) : (
            <div />
          )}

          <Button variant="primary" size="md" onClick={onClose}>
            Apply Filters
          </Button>
        </div>
      </div>
    </Modal>
  );
};