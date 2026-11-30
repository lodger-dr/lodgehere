import { useState, useEffect, useCallback } from 'react';
import { SavedListing, Listing } from '../types/models';
import { useAuth } from '../context/AuthContext';
import { trackEvent } from '../lib/analytics';

export function useSavedListings(allListings: Listing[]) {
  const { user } = useAuth();
  const [savedItems, setSavedItems] = useState<SavedListing[]>(() => {
    const saved = localStorage.getItem('lh_saved_listings');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('lh_saved_listings', JSON.stringify(savedItems));
  }, [savedItems]);

  const isSaved = useCallback(
    (listingId: string) => {
      if (!user) return false;
      return savedItems.some((s) => s.student_id === user.id && s.listing_id === listingId);
    },
    [savedItems, user]
  );

  const toggleSave = useCallback(
    (listingId: string) => {
      if (!user) return false;

      const existingIndex = savedItems.findIndex(
        (s) => s.student_id === user.id && s.listing_id === listingId
      );

      if (existingIndex >= 0) {
        setSavedItems((prev) => prev.filter((_, idx) => idx !== existingIndex));
        trackEvent('listing_unsaved', { listing_id: listingId }, user.id);
        return false;
      } else {
        const newSave: SavedListing = {
          id: 'save-' + Math.random().toString(36).substr(2, 9),
          student_id: user.id,
          listing_id: listingId,
          created_at: new Date().toISOString()
        };
        setSavedItems((prev) => [newSave, ...prev]);
        trackEvent('listing_saved', { listing_id: listingId }, user.id);
        return true;
      }
    },
    [savedItems, user]
  );

  // User's saved listings joined with live listing data
  const userSavedListings = savedItems
    .filter((s) => user && s.student_id === user.id)
    .map((s) => ({
      ...s,
      listing: allListings.find((l) => l.id === s.listing_id)
    }))
    .filter((s): s is SavedListing & { listing: Listing } => !!s.listing);

  return {
    isSaved,
    toggleSave,
    userSavedListings
  };
}
