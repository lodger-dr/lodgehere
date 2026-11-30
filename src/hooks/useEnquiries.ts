import { useState, useEffect, useCallback } from 'react';
import { Enquiry, Listing } from '../types/models';
import { useAuth } from '../context/AuthContext';
import { trackEvent } from '../lib/analytics';

export function useEnquiries(allListings: Listing[]) {
  const { user } = useAuth();
  const [enquiries, setEnquiries] = useState<Enquiry[]>(() => {
    const saved = localStorage.getItem('lh_enquiries');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('lh_enquiries', JSON.stringify(enquiries));
  }, [enquiries]);

  // Record contact intent
  const recordContactIntent = useCallback(
    (listing: Listing, channel: 'phone' | 'whatsapp') => {
      if (!user) return;

      const newEnquiry: Enquiry = {
        id: 'enq-' + Math.random().toString(36).substr(2, 9),
        student_id: user.id,
        listing_id: listing.id,
        channel,
        created_at: new Date().toISOString()
      };

      setEnquiries((prev) => [newEnquiry, ...prev]);

      if (channel === 'phone') {
        trackEvent('contact_phone_clicked', { listing_id: listing.id, landlord_phone: listing.landlord?.phone }, user.id);
      } else {
        trackEvent('contact_whatsapp_clicked', { listing_id: listing.id, whatsapp: listing.landlord?.whatsapp_number }, user.id);
      }
    },
    [user]
  );

  // User's enquiry history
  const userEnquiries = enquiries
    .filter((e) => user && e.student_id === user.id)
    .map((e) => ({
      ...e,
      listing: allListings.find((l) => l.id === e.listing_id)
    }))
    .filter((e): e is Enquiry & { listing: Listing } => !!e.listing);

  return {
    recordContactIntent,
    userEnquiries
  };
}
