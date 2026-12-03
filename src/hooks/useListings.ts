import { useState, useEffect, useMemo, useCallback } from "react";
import {
  Listing,
  ListingStatus,
  AvailabilityStatus,
  PropertyVerificationDocument
} from "../types/models";
import { INITIAL_LISTINGS } from "../lib/demoData";
import { useSchool } from "../context/SchoolContext";
import { useFilter } from "../context/FilterContext";
import { calculateDistanceMiles } from "../lib/mapUtils";
import { trackEvent } from "../lib/analytics";
import { supabase, isSupabaseConfigured } from "../lib/supabase";

// Filter out any mock/sample listings from old development test runs
function purgeMockListings(items: Listing[]): Listing[] {
  if (!Array.isArray(items)) return [];
  return items.filter(
    (l) =>
      l &&
      l.id &&
      !l.id.startsWith("listing-unn-") &&
      !l.id.startsWith("listing-absu-") &&
      !l.id.startsWith("listing-mou-") &&
      !l.id.startsWith("mock-") &&
      !l.id.startsWith("demo-")
  );
}

const isUuid = (val: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);

export function useListings() {
  const { selectedSchool, schools } = useSchool();
  const { filters } = useFilter();

  const [allListings, setAllListings] = useState<Listing[]>(() => {
    try {
      const saved = localStorage.getItem("lh_listings");
      if (saved) {
        const parsed = JSON.parse(saved);
        const cleaned = purgeMockListings(parsed);
        localStorage.setItem("lh_listings", JSON.stringify(cleaned));
        return cleaned;
      }
    } catch {
      // ignore
    }
    return INITIAL_LISTINGS;
  });

  const [isLoadingListings, setIsLoadingListings] = useState<boolean>(false);

  const fetchRemoteListings = useCallback(async () => {
    if (!isSupabaseConfigured()) return;
    setIsLoadingListings(true);
    try {
      const { data, error } = await (supabase.from("listings") as any).select(`
        id,
        title,
        description,
        accommodation_type,
        price_amount,
        price_period,
        address,
        city,
        neighbourhood,
        available_rooms,
        rules,
        onboarding_step,
        ownership_verification_status,
        ownership_verification_feedback,
        ownership_verified_by,
        ownership_verified_at,
        verification_status,
        verification_submitted_at,
        verification_reviewed_at,
        verification_rejection_reason,
        verified_at,
        latitude,
        longitude,
        status,
        availability,
        views_count,
        contact_clicks_count,
        rejection_reason,
        landlord_id,
        created_at,
        updated_at,
        listing_photos (
          id,
          listing_id,
          storage_path,
          sort_order,
          alt_text,
          category,
          is_cover
        ),
        listing_features (
          id,
          listing_id,
          feature_key,
          feature_label
        ),
        listing_schools (
          school_id
        ),
        property_verification_documents (
          id,
          listing_id,
          landlord_id,
          document_type,
          storage_path,
          file_name,
          status,
          reviewer_note,
          created_at,
          updated_at
        ),
        landlord_profiles:landlord_id (
          id,
          user_id,
          display_name,
          phone,
          whatsapp_number,
          declaration_agreed,
          verification_status,
          relationship_type,
          business_name,
          owner_name,
          authorisation_confirmed,
          profile_completed
        )
      `);

      if (error) {
        console.warn("[LodgeHere] Remote listings fetch error:", error.message);
        return;
      }

      if (data) {
        const mapped: Listing[] = data.map((item: any) => ({
          id: item.id,
          landlord_id: item.landlord_id,
          title: item.title,
          description: item.description,
          accommodation_type: item.accommodation_type,
          price_amount: Number(item.price_amount),
          price_period: item.price_period,
          address: item.address,
          city: item.city || null,
          neighbourhood: item.neighbourhood || null,
          available_rooms: item.available_rooms ?? null,
          rules: item.rules || null,
          onboarding_step: item.onboarding_step || "done",
          ownership_verification_status: item.ownership_verification_status || "not_submitted",
          ownership_verification_feedback: item.ownership_verification_feedback || null,
          ownership_verified_by: item.ownership_verified_by || null,
          ownership_verified_at: item.ownership_verified_at || null,
          verification_status: item.verification_status || "draft",
          verification_submitted_at: item.verification_submitted_at || null,
          verification_reviewed_at: item.verification_reviewed_at || null,
          verification_rejection_reason: item.verification_rejection_reason || null,
          verified_at: item.verified_at || null,
          latitude: Number(item.latitude),
          longitude: Number(item.longitude),
          status: item.status,
          availability: item.availability,
          rejection_reason: item.rejection_reason || null,
          views_count: item.views_count || 0,
          contact_clicks_count: item.contact_clicks_count || 0,
          created_at: item.created_at,
          updated_at: item.updated_at,
          photos: (item.listing_photos || [])
            .map((p: any) => ({
              id: p.id,
              listing_id: p.listing_id || item.id,
              storage_path: p.storage_path,
              sort_order: p.sort_order ?? 0,
              alt_text: p.alt_text || null,
              category: p.category || "other",
              is_cover: Boolean(p.is_cover)
            }))
            .sort((a: any, b: any) => (a.sort_order || 0) - (b.sort_order || 0)),
          features: (item.listing_features || []).map((f: any) => ({
            id: f.id,
            listing_id: f.listing_id || item.id,
            feature_key: f.feature_key,
            feature_label: f.feature_label
          })),
          school_ids: (item.listing_schools || []).map((s: any) => s.school_id),
          verification_documents: (item.property_verification_documents || []) as PropertyVerificationDocument[],
          landlord: item.landlord_profiles
            ? {
                id: item.landlord_profiles.id,
                user_id: item.landlord_profiles.user_id,
                display_name: item.landlord_profiles.display_name || "Landlord",
                phone: item.landlord_profiles.phone || "",
                whatsapp_number: item.landlord_profiles.whatsapp_number || null,
                declaration_agreed: Boolean(item.landlord_profiles.declaration_agreed),
                verification_status: item.landlord_profiles.verification_status || "unverified",
                relationship_type: item.landlord_profiles.relationship_type || "owner",
                business_name: item.landlord_profiles.business_name || null,
                owner_name: item.landlord_profiles.owner_name || null,
                authorisation_confirmed: Boolean(item.landlord_profiles.authorisation_confirmed),
                profile_completed: Boolean(item.landlord_profiles.profile_completed)
              }
            : undefined
        }));

        setAllListings((prev) => {
          const existingIds = new Set(mapped.map((m) => m.id));
          const localOnly = prev.filter(
            (p) =>
              !existingIds.has(p.id) &&
              !isUuid(p.id) &&
              !p.id.startsWith("listing-unn-") &&
              !p.id.startsWith("listing-absu-") &&
              !p.id.startsWith("listing-mou-")
          );
          const combined = [...mapped, ...localOnly];
          localStorage.setItem("lh_listings", JSON.stringify(combined));
          return combined;
        });
      }
    } catch (err) {
      console.warn("[LodgeHere] Could not reach Supabase listings:", err);
    } finally {
      setIsLoadingListings(false);
    }
  }, []);

  useEffect(() => {
    fetchRemoteListings();
  }, [fetchRemoteListings]);

  useEffect(() => {
    localStorage.setItem("lh_listings", JSON.stringify(allListings));
  }, [allListings]);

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

  const discoveryListings = useMemo(() => {
    if (!selectedSchool) return [];

    return listingsWithDistance
      .filter((listing) => {
        if (
          listing.status !== "published" ||
          listing.availability !== "available" ||
          listing.ownership_verification_status !== "verified"
        ) {
          return false;
        }

        if (listing.distance_miles !== undefined && listing.distance_miles > filters.radiusMiles) {
          return false;
        }

        if (filters.searchQuery.trim().length > 0) {
          const query = filters.searchQuery.toLowerCase();
          const matchesTitle = listing.title.toLowerCase().includes(query);
          const matchesAddress = listing.address.toLowerCase().includes(query);
          const matchesDesc = listing.description.toLowerCase().includes(query);
          if (!matchesTitle && !matchesAddress && !matchesDesc) {
            return false;
          }
        }

        if (filters.minPrice !== undefined && listing.price_amount < filters.minPrice) {
          return false;
        }
        if (filters.maxPrice !== undefined && listing.price_amount > filters.maxPrice) {
          return false;
        }

        if (filters.accommodationType && filters.accommodationType !== "all") {
          if (listing.accommodation_type !== filters.accommodationType) {
            return false;
          }
        }

        if (filters.selectedFeatures.length > 0) {
          const listingFeatureKeys = listing.features.map((f) => f.feature_key);
          const hasAllFeatures = filters.selectedFeatures.every((f) =>
            listingFeatureKeys.includes(f)
          );
          if (!hasAllFeatures) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (filters.sortBy === "distance") {
          return (a.distance_miles || 0) - (b.distance_miles || 0);
        }
        if (filters.sortBy === "price_low") {
          return a.price_amount - b.price_amount;
        }
        if (filters.sortBy === "price_high") {
          return b.price_amount - a.price_amount;
        }
        return 0;
      });
  }, [listingsWithDistance, selectedSchool, filters]);

  const syncListingRelationsInSupabase = useCallback(
    async (
      listingId: string,
      listingLat: number,
      listingLng: number,
      data: Partial<Listing>
    ) => {
      if (!isSupabaseConfigured() || !isUuid(listingId)) return;

      if (data.school_ids !== undefined) {
        await (supabase.from("listing_schools") as any).delete().eq("listing_id", listingId);
        if (data.school_ids.length > 0) {
          const schoolRows = data.school_ids.map((sid) => {
            const sch = schools.find((s) => s.id === sid);
            const dist = sch
              ? Number(
                  calculateDistanceMiles(
                    sch.campus_latitude,
                    sch.campus_longitude,
                    listingLat,
                    listingLng
                  ).toFixed(2)
                )
              : 0;
            return {
              listing_id: listingId,
              school_id: sid,
              distance_miles: dist
            };
          });
          await (supabase.from("listing_schools") as any).insert(schoolRows);
        }
      }

      if (data.photos !== undefined) {
        await (supabase.from("listing_photos") as any).delete().eq("listing_id", listingId);
        if (data.photos.length > 0) {
          const photoRows = data.photos.map((p, idx) => ({
            listing_id: listingId,
            storage_path: p.storage_path,
            sort_order: p.sort_order ?? idx,
            alt_text: p.alt_text || null,
            category: p.category || "other",
            is_cover: idx === 0 ? true : Boolean(p.is_cover)
          }));
          await (supabase.from("listing_photos") as any).insert(photoRows);
        }
      }

      if (data.features !== undefined) {
        await (supabase.from("listing_features") as any).delete().eq("listing_id", listingId);
        if (data.features.length > 0) {
          const featRows = data.features.map((f) => ({
            listing_id: listingId,
            feature_key: f.feature_key,
            feature_label: f.feature_label
          }));
          await (supabase.from("listing_features") as any).insert(featRows);
        }
      }
    },
    [schools]
  );

  // Action: Add new listing (supports both draft creation and full submission)
  const addListing = useCallback(
    async (
      newListing: Omit<
        Listing,
        "id" | "created_at" | "updated_at" | "views_count" | "contact_clicks_count"
      >
    ): Promise<Listing> => {
      const now = new Date().toISOString();
      let createdId = "listing-" + Math.random().toString(36).substr(2, 9);

      if (isSupabaseConfigured() && isUuid(newListing.landlord_id)) {
        const { data: inserted, error } = await (supabase.from("listings") as any)
          .insert({
            landlord_id: newListing.landlord_id,
            title: newListing.title,
            description: newListing.description || "",
            price_amount: newListing.price_amount ?? 0,
            price_period: newListing.price_period || "per_year",
            accommodation_type: newListing.accommodation_type || "self_contain",
            availability: newListing.availability || "available",
            status: newListing.status || "draft",
            address: newListing.address || "",
            city: newListing.city || null,
            neighbourhood: newListing.neighbourhood || null,
            available_rooms: newListing.available_rooms ?? null,
            rules: newListing.rules || null,
            onboarding_step: newListing.onboarding_step || "done",
            ownership_verification_status: newListing.ownership_verification_status || "not_submitted",
            verification_status: newListing.verification_status || (newListing.status === "pending_review" ? "pending_verification" : "draft"),
            verification_submitted_at: newListing.status === "pending_review" ? now : null,
            latitude: newListing.latitude ?? 0,
            longitude: newListing.longitude ?? 0
          })
          .select()
          .single();

        if (!error && inserted?.id) {
          createdId = inserted.id;
          await syncListingRelationsInSupabase(
            createdId,
            Number(inserted.latitude),
            Number(inserted.longitude),
            newListing
          );
        } else if (error) {
          console.warn("[LodgeHere] Supabase insert listing error:", error.message);
          throw new Error(error.message || "You must complete landlord KYC verification before creating a property listing.");
        }
      }

      const listing: Listing = {
        ...newListing,
        id: createdId,
        views_count: 0,
        contact_clicks_count: 0,
        created_at: now,
        updated_at: now
      };

      setAllListings((prev) => [listing, ...prev]);
      if (listing.status === "pending_review") {
        trackEvent("listing_submitted", { listing_id: listing.id, title: listing.title });
      }
      return listing;
    },
    [syncListingRelationsInSupabase]
  );

  // Action: Update listing (persists to Supabase + local state)
  const updateListing = useCallback(
    async (id: string, updates: Partial<Listing>) => {
      const now = new Date().toISOString();

      if (isSupabaseConfigured() && isUuid(id)) {
        const dbUpdates: Record<string, any> = { updated_at: now };
        const scalarKeys = [
          "title",
          "description",
          "price_amount",
          "price_period",
          "accommodation_type",
          "availability",
          "status",
          "rejection_reason",
          "address",
          "city",
          "neighbourhood",
          "available_rooms",
          "rules",
          "onboarding_step",
          "latitude",
          "longitude"
        ] as const;

        for (const k of scalarKeys) {
          if (updates[k] !== undefined) {
            dbUpdates[k] = updates[k];
          }
        }

        const { error } = await (supabase.from("listings") as any)
          .update(dbUpdates)
          .eq("id", id);

        if (error) {
          console.warn("[LodgeHere] Supabase update listing error:", error.message);
        }

        const existing = allListings.find((l) => l.id === id);
        const lat = updates.latitude ?? existing?.latitude ?? 0;
        const lng = updates.longitude ?? existing?.longitude ?? 0;
        await syncListingRelationsInSupabase(id, lat, lng, updates);
      }

      setAllListings((prev) =>
        prev.map((l) => (l.id === id ? { ...l, ...updates, updated_at: now } : l))
      );
    },
    [allListings, syncListingRelationsInSupabase]
  );

  // Action: Update status (Admin approval/rejection/pause)
  const updateListingStatus = useCallback(
    async (id: string, status: ListingStatus, rejectionReason?: string) => {
      await updateListing(id, {
        status,
        rejection_reason: rejectionReason || null
      });
      if (status === "published") trackEvent("listing_approved", { listing_id: id });
      if (status === "rejected") {
        trackEvent("listing_rejected", { listing_id: id, reason: rejectionReason });
      }
    },
    [updateListing]
  );

  // Action: Update availability
  const updateAvailability = useCallback(
    async (id: string, availability: AvailabilityStatus) => {
      await updateListing(id, { availability });
    },
    [updateListing]
  );

  // Action: Increment view count
  const recordView = useCallback((id: string) => {
    setAllListings((prev) =>
      prev.map((l) => (l.id === id ? { ...l, views_count: l.views_count + 1 } : l))
    );
  }, []);

  // Action: Delete listing
  const deleteListing = useCallback(async (id: string) => {
    if (isSupabaseConfigured() && isUuid(id)) {
      await (supabase.from("listings") as any).delete().eq("id", id);
    }
    setAllListings((prev) => prev.filter((l) => l.id !== id));
  }, []);

  return {
    allListings,
    discoveryListings,
    isLoadingListings,
    refreshListings: fetchRemoteListings,
    addListing,
    updateListing,
    updateListingStatus,
    updateAvailability,
    recordView,
    deleteListing
  };
}
