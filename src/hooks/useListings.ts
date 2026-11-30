import { useState, useEffect, useMemo, useCallback } from 'react';
import { Listing, ListingStatus, AvailabilityStatus } from '../types/models';
import { INITIAL_LISTINGS } from '../lib/demoData';
import { useSchool } from '../context/SchoolContext';
import { useFilter } from '../context/FilterContext';
import { calculateDistanceMiles } from '../lib/mapUtils';
import { trackEvent } from '../lib/analytics';

export function useListings() {
  const { selectedSchool } = useSchool();
  const { filters } = useFilter();

  const [allListings, setAllListings] = useState<Listing[]>(() => {
    const saved = localStorage.getItem('lh_listings');
    return saved ? JSON.parse(saved) : INITIAL_LISTINGS;
  });

  useEffect(() => {
    localStorage.setItem('lh_listings', JSON.stringify(allListings));
  }, [allListings]);

  // Compute listings with distance relative to selected school
  const listingsWithDistance = useMemo(() => {
    if (!selectedSchool) return [];

    return allListings.map((listing) => {
      const distance = calculateDistanceMiles(
        selectedSchool.campus_latitude,
        selectedSchool.campus_longitude,
        listing.latitude,
        listing.longitude
      );
      return {
        ...listing,
        distance_miles: distance
      };
    });
  }, [allListings, selectedSchool]);

  // Filtered listings for student discovery (published & available within radius)
  const discoveryListings = useMemo(() => {
    if (!selectedSchool) return [];

    return listingsWithDistance.filter((listing) => {
      // Must be published and available for normal discovery
      if (listing.status !== 'published' || listing.availability !== 'available') {
        return false;
      }

      // Check distance within selected radius
      if (listing.distance_miles !== undefined && listing.distance_miles > filters.radiusMiles) {
        return false;
      }

      // Search query filter
      if (filters.searchQuery.trim().length > 0) {
        const query = filters.searchQuery.toLowerCase();
        const matchesTitle = listing.title.toLowerCase().includes(query);
        const matchesAddress = listing.address.toLowerCase().includes(query);
        const matchesDesc = listing.description.toLowerCase().includes(query);
        if (!matchesTitle && !matchesAddress && !matchesDesc) {
          return false;
        }
      }

      // Price filter
      if (filters.minPrice !== undefined && listing.price_amount < filters.minPrice) {
        return false;
      }
      if (filters.maxPrice !== undefined && listing.price_amount > filters.maxPrice) {
        return false;
      }

      // Accommodation type filter
      if (filters.accommodationType && filters.accommodationType !== 'all') {
        if (listing.accommodation_type !== filters.accommodationType) {
          return false;
        }
      }

      // Selected features filter
      if (filters.selectedFeatures.length > 0) {
        const listingFeatureKeys = listing.features.map((f) => f.feature_key);
        const hasAllFeatures = filters.selectedFeatures.every((f) => listingFeatureKeys.includes(f));
        if (!hasAllFeatures) return false;
      }

      return true;
    }).sort((a, b) => {
      if (filters.sortBy === 'distance') {
        return (a.distance_miles || 0) - (b.distance_miles || 0);
      }
      if (filters.sortBy === 'price_low') {
        return a.price_amount - b.price_amount;
      }
      if (filters.sortBy === 'price_high') {
        return b.price_amount - a.price_amount;
      }
      return 0; // relevance
    });
  }, [listingsWithDistance, selectedSchool, filters]);

  // Action: Add new listing (Landlord submission)
  const addListing = useCallback((newListing: Omit<Listing, 'id' | 'created_at' | 'updated_at' | 'views_count' | 'contact_clicks_count'>) => {
    const listing: Listing = {
      ...newListing,
      id: 'listing-' + Math.random().toString(36).substr(2, 9),
      views_count: 0,
      contact_clicks_count: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    setAllListings((prev) => [listing, ...prev]);
    trackEvent('listing_submitted', { listing_id: listing.id, title: listing.title });
    return listing;
  }, []);

  // Action: Update listing
  const updateListing = useCallback((id: string, updates: Partial<Listing>) => {
    setAllListings((prev) =>
      prev.map((l) => (l.id === id ? { ...l, ...updates, updated_at: new Date().toISOString() } : l))
    );
  }, []);

  // Action: Update status (Admin approval/rejection/pause)
  const updateListingStatus = useCallback((id: string, status: ListingStatus, rejectionReason?: string) => {
    setAllListings((prev) =>
      prev.map((l) =>
        l.id === id
          ? {
              ...l,
              status,
              rejection_reason: rejectionReason || null,
              updated_at: new Date().toISOString()
            }
          : l
      )
    );
    if (status === 'published') trackEvent('listing_approved', { listing_id: id });
    if (status === 'rejected') trackEvent('listing_rejected', { listing_id: id, reason: rejectionReason });
  }, []);

  // Action: Update availability
  const updateAvailability = useCallback((id: string, availability: AvailabilityStatus) => {
    setAllListings((prev) =>
      prev.map((l) => (l.id === id ? { ...l, availability, updated_at: new Date().toISOString() } : l))
    );
  }, []);

  // Action: Increment view count
  const recordView = useCallback((id: string) => {
    setAllListings((prev) =>
      prev.map((l) => (l.id === id ? { ...l, views_count: l.views_count + 1 } : l))
    );
  }, []);

  // Action: Delete listing
  const deleteListing = useCallback((id: string) => {
    setAllListings((prev) => prev.filter((l) => l.id !== id));
  }, []);

  return {
    allListings,
    discoveryListings,
    addListing,
    updateListing,
    updateListingStatus,
    updateAvailability,
    recordView,
    deleteListing
  };
}
