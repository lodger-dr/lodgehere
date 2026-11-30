import React, { createContext, useContext, useState } from 'react';
import { FilterState, AccommodationType } from '../types/models';
import { trackEvent } from '../lib/analytics';

interface FilterContextType {
  filters: FilterState;
  setSearchQuery: (query: string) => void;
  setRadiusMiles: (radius: 5 | 10) => void;
  setPriceRange: (min?: number, max?: number) => void;
  setAccommodationType: (type: AccommodationType | 'all') => void;
  toggleFeature: (featureKey: string) => void;
  setSortBy: (sortBy: FilterState['sortBy']) => void;
  clearFilters: () => void;
  activeFilterCount: number;
}

const DEFAULT_FILTERS: FilterState = {
  searchQuery: '',
  radiusMiles: 5,
  minPrice: undefined,
  maxPrice: undefined,
  accommodationType: 'all',
  selectedFeatures: [],
  sortBy: 'relevance'
};

const FilterContext = createContext<FilterContextType | undefined>(undefined);

export const FilterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);

  const setSearchQuery = (searchQuery: string) => {
    setFilters((prev) => ({ ...prev, searchQuery }));
    if (searchQuery.trim().length > 2) {
      trackEvent('search_submitted', { query: searchQuery });
    }
  };

  const setRadiusMiles = (radiusMiles: 5 | 10) => {
    setFilters((prev) => ({ ...prev, radiusMiles }));
    trackEvent('radius_changed', { radius_miles: radiusMiles });
  };

  const setPriceRange = (minPrice?: number, maxPrice?: number) => {
    setFilters((prev) => ({ ...prev, minPrice, maxPrice }));
    trackEvent('filter_applied', { filter_type: 'price', min: minPrice, max: maxPrice });
  };

  const setAccommodationType = (accommodationType: AccommodationType | 'all') => {
    setFilters((prev) => ({ ...prev, accommodationType }));
    trackEvent('filter_applied', { filter_type: 'accommodation_type', value: accommodationType });
  };

  const toggleFeature = (featureKey: string) => {
    setFilters((prev) => {
      const exists = prev.selectedFeatures.includes(featureKey);
      const selectedFeatures = exists
        ? prev.selectedFeatures.filter((f) => f !== featureKey)
        : [...prev.selectedFeatures, featureKey];
      return { ...prev, selectedFeatures };
    });
    trackEvent('filter_applied', { filter_type: 'feature', featureKey });
  };

  const setSortBy = (sortBy: FilterState['sortBy']) => {
    setFilters((prev) => ({ ...prev, sortBy }));
  };

  const clearFilters = () => {
    setFilters((prev) => ({
      ...DEFAULT_FILTERS,
      radiusMiles: prev.radiusMiles // Keep selected radius
    }));
  };

  const activeFilterCount =
    (filters.minPrice !== undefined || filters.maxPrice !== undefined ? 1 : 0) +
    (filters.accommodationType && filters.accommodationType !== 'all' ? 1 : 0) +
    filters.selectedFeatures.length;

  return (
    <FilterContext.Provider
      value={{
        filters,
        setSearchQuery,
        setRadiusMiles,
        setPriceRange,
        setAccommodationType,
        toggleFeature,
        setSortBy,
        clearFilters,
        activeFilterCount
      }}
    >
      {children}
    </FilterContext.Provider>
  );
};

export const useFilter = (): FilterContextType => {
  const context = useContext(FilterContext);
  if (!context) {
    throw new Error('useFilter must be used within a FilterProvider');
  }
  return context;
};
