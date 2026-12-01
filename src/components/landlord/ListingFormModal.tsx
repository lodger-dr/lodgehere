import React, { useState, useEffect, useRef } from 'react';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { Listing, AccommodationType, PricePeriod } from '../../types/models';
import { useSchool } from '../../context/SchoolContext';
import { useAuth } from '../../context/AuthContext';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import {
  Check,
  Trash2,
  Eye,
  CheckCircle2,
  Upload,
  Loader2,
  AlertCircle
} from 'lucide-react';

interface ListingFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (listingData: any) => void;
  initialListing?: Listing | null;
}

const AMENITY_OPTIONS = [
  { key: 'running_water', label: 'Constant Borehole Water' },
  { key: 'prepaid_meter', label: 'Individual Prepaid Meter' },
  { key: 'gated_security', label: 'Gated & Security Guard' },
  { key: 'tiled_floor', label: 'Tiled Floors' },
  { key: 'balcony', label: 'Private Balcony' },
  { key: 'wardrobe', label: 'Fitted Wardrobe' },
  { key: 'fenced_compound', label: 'Fenced Compound' }
];

// Real photos only - no hardcoded presets

export const ListingFormModal: React.FC<ListingFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialListing
}) => {
  const { schools, selectedSchool } = useSchool();
  const { user } = useAuth();

  const [title, setTitle] = useState('');
  const [targetSchoolId, setTargetSchoolId] = useState('');
  const [accommodationType, setAccommodationType] = useState<AccommodationType>('self_contain');
  const [description, setDescription] = useState('');
  const [priceAmount, setPriceAmount] = useState<number | ''>('');
  const [pricePeriod, setPricePeriod] = useState<PricePeriod>('per_year');
  const [address, setAddress] = useState('');
  const [latitude, setLatitude] = useState<number>(6.867);
  const [longitude, setLongitude] = useState<number>(7.411);
  const [phone, setPhone] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>(['running_water', 'tiled_floor']);
  const [photos, setPhotos] = useState<string[]>([]);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [declarationAgreed, setDeclarationAgreed] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (initialListing) {
      setTitle(initialListing.title);
      setTargetSchoolId(initialListing.school_ids?.[0] || selectedSchool?.id || schools[0]?.id || '');
      setAccommodationType(initialListing.accommodation_type);
      setDescription(initialListing.description);
      setPriceAmount(initialListing.price_amount);
      setPricePeriod(initialListing.price_period);
      setAddress(initialListing.address);
      setLatitude(initialListing.latitude);
      setLongitude(initialListing.longitude);
      setPhone(initialListing.landlord?.phone || user?.phone || '');
      setWhatsappNumber(initialListing.landlord?.whatsapp_number || '');
      setSelectedFeatures(initialListing.features.map((f) => f.feature_key));
      setPhotos(initialListing.photos.map((p) => p.storage_path));
      setDeclarationAgreed(true);
    } else {
      const defaultSchool = selectedSchool || schools[0];
      setTargetSchoolId(defaultSchool?.id || '');
      if (defaultSchool) {
        // Small random offset near campus
        const latOffset = (Math.random() - 0.5) * 0.008;
        const lngOffset = (Math.random() - 0.5) * 0.008;
        setLatitude(Number((defaultSchool.campus_latitude + latOffset).toFixed(4)));
        setLongitude(Number((defaultSchool.campus_longitude + lngOffset).toFixed(4)));
      }
      setPhone(user?.phone || user?.landlordProfile?.phone || '');
      setWhatsappNumber(user?.landlordProfile?.whatsapp_number || '');
      setPhotos([]);
    }
  }, [initialListing, isOpen, selectedSchool, schools, user]);

  const handleSchoolChange = (schoolId: string) => {
    setTargetSchoolId(schoolId);
    const school = schools.find((s) => s.id === schoolId);
    if (school) {
      const latOffset = (Math.random() - 0.5) * 0.008;
      const lngOffset = (Math.random() - 0.5) * 0.008;
      setLatitude(Number((school.campus_latitude + latOffset).toFixed(4)));
      setLongitude(Number((school.campus_longitude + lngOffset).toFixed(4)));
    }
  };

  const handleToggleFeature = (key: string) => {
    setSelectedFeatures((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setPhotoError('');

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    const maxBytes = 5 * 1024 * 1024;
    const maxPhotos = 8;

    const remainingSlots = maxPhotos - photos.length;
    if (remainingSlots <= 0) {
      setPhotoError(`Maximum of ${maxPhotos} photos allowed per lodge.`);
      return;
    }

    const selectedFiles = Array.from(files).slice(0, remainingSlots);
    for (const file of selectedFiles) {
      if (!allowedTypes.includes(file.type)) {
        setPhotoError('Only JPG, PNG, and WebP images are supported.');
        return;
      }
      if (file.size > maxBytes) {
        setPhotoError(`"${file.name}" exceeds the 5 MB file size limit.`);
        return;
      }
    }

    if (!isSupabaseConfigured() || !user?.id) {
      setPhotoError('Photo upload requires an active Supabase session.');
      return;
    }

    setUploadingPhotos(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of selectedFiles) {
        const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
        const filePath = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from('listing-photos')
          .upload(filePath, file, { contentType: file.type, upsert: false });

        if (uploadError) {
          throw uploadError;
        }

        const { data: urlData } = supabase.storage
          .from('listing-photos')
          .getPublicUrl(filePath);

        if (urlData?.publicUrl) {
          uploadedUrls.push(urlData.publicUrl);
        }
      }
      setPhotos((prev) => [...prev, ...uploadedUrls]);
    } catch (err: any) {
      setPhotoError(err?.message || 'Failed to upload one or more images. Please try again.');
    } finally {
      setUploadingPhotos(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemovePhoto = (idx: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!declarationAgreed) return;

    const formattedFeatures = selectedFeatures.map((fKey) => ({
      id: 'feat-' + Math.random().toString(36).substr(2, 7),
      listing_id: initialListing?.id || '',
      feature_key: fKey,
      feature_label: AMENITY_OPTIONS.find((a) => a.key === fKey)?.label || fKey
    }));

    const formattedPhotos = photos.map((url, idx) => ({
      id: 'photo-' + Math.random().toString(36).substr(2, 7),
      listing_id: initialListing?.id || '',
      storage_path: url,
      sort_order: idx,
      alt_text: title
    }));

    const payload = {
      ...(initialListing || {}),
      title,
      description,
      accommodation_type: accommodationType,
      price_amount: Number(priceAmount) || 0,
      price_period: pricePeriod,
      address,
      latitude,
      longitude,
      school_ids: [targetSchoolId],
      features: formattedFeatures,
      photos: formattedPhotos,
      availability: initialListing?.availability || 'available',
      // New or updated listings enter pending review per specification
      status: initialListing?.status === 'published' ? 'published' : 'pending_review',
      landlord_id: user?.landlordProfile?.id || user?.id || 'landlord-1',
      landlord: {
        id: user?.landlordProfile?.id || 'landlord-1',
        user_id: user?.id || 'usr-1',
        display_name: user?.full_name || 'Property Owner',
        phone,
        whatsapp_number: whatsappNumber || null,
        declaration_agreed: true,
        verification_status: 'unverified'
      }
    };

    onSubmit(payload);
    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      onClose();
    }, 1200);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialListing ? 'Edit Property Listing' : 'Submit Lodge for Review'}
      maxWidth="lg"
    >
      {isSuccess ? (
        <div className="py-8 text-center space-y-2">
          <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 size={32} />
          </div>
          <h3 className="text-base font-bold text-brand-charcoal">
            {initialListing ? 'Listing Updated' : 'Listing Submitted for Review'}
          </h3>
          <p className="text-xs text-gray-500 max-w-sm mx-auto leading-relaxed">
            {initialListing
              ? 'Your property details have been saved.'
              : 'Our operations team will review location details and approve it for student discovery.'}
          </p>
        </div>
      ) : isPreviewMode ? (
        /* LIVE PREVIEW */
        <div className="space-y-4">
          <div className="p-3 bg-amber-50 border border-amber-200/80 rounded-xl text-xs text-amber-900 flex items-center justify-between">
            <span>Listing Preview: How students will see this lodge.</span>
            <button
              onClick={() => setIsPreviewMode(false)}
              className="text-xs font-semibold text-brand-orange hover:underline"
            >
              Back to Edit
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
            <img
              src={photos[0] || "/images/sample-self-contain.svg"}
              alt={title}
              className="w-full aspect-[16/9] object-cover"
            />
            <div className="p-4 space-y-2">
              <div className="flex items-center justify-between">
                <Badge variant="charcoal" size="sm">{accommodationType}</Badge>
                <span className="font-bold text-sm text-brand-orange">
                  ₦{Number(priceAmount).toLocaleString()} / {pricePeriod.replace('per_', '')}
                </span>
              </div>
              <h3 className="font-bold text-base text-brand-charcoal">{title || 'Untitled Lodge'}</h3>
              <p className="text-xs text-gray-500">{address}</p>
              <p className="text-xs text-gray-600 pt-2 border-t border-gray-100 leading-relaxed whitespace-pre-line">
                {description}
              </p>
            </div>
          </div>

          <div className="pt-2 border-t border-gray-100 flex items-center justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setIsPreviewMode(false)}>
              Edit Fields
            </Button>
            <Button variant="primary" size="sm" onClick={handleSubmit}>
              Confirm & Submit
            </Button>
          </div>
        </div>
      ) : (
        /* STRUCTURED FORM */
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 1. Basic Info */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-brand-charcoal uppercase tracking-wider">
              1. Property Overview
            </h4>

            <div>
              <label className="block text-xs font-medium text-brand-charcoal mb-1">
                Lodge / Property Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Diamond Villa Luxury Self-Contain"
                className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-orange"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-brand-charcoal mb-1">
                  Target Campus *
                </label>
                <select
                  value={targetSchoolId}
                  onChange={(e) => handleSchoolChange(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-orange"
                >
                  {schools.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.short_name} ({s.name})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-brand-charcoal mb-1">
                  Accommodation Type *
                </label>
                <select
                  value={accommodationType}
                  onChange={(e) => setAccommodationType(e.target.value as AccommodationType)}
                  className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-orange"
                >
                  <option value="single_room">Single Room</option>
                  <option value="self_contain">Self Contain</option>
                  <option value="one_bedroom">1 Bedroom Flat</option>
                  <option value="two_bedroom">2 Bedroom Flat</option>
                  <option value="shared_apartment">Shared Apartment</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-brand-charcoal mb-1">
                Description & Tenancy Terms *
              </label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe room condition, water availability, electricity schedule, gate closing time..."
                className="w-full p-2.5 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-orange placeholder:text-gray-400"
              />
            </div>
          </div>

          {/* 2. Pricing */}
          <div className="space-y-3 pt-2 border-t border-gray-100">
            <h4 className="text-xs font-semibold text-brand-charcoal uppercase tracking-wider">
              2. Rent & Payment
            </h4>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-brand-charcoal mb-1">
                  Price Amount (₦) *
                </label>
                <input
                  type="number"
                  required
                  min="1000"
                  value={priceAmount}
                  onChange={(e) => setPriceAmount(e.target.value ? Number(e.target.value) : '')}
                  placeholder="e.g. 250000"
                  className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-orange"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-brand-charcoal mb-1">
                  Payment Period *
                </label>
                <select
                  value={pricePeriod}
                  onChange={(e) => setPricePeriod(e.target.value as PricePeriod)}
                  className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-orange"
                >
                  <option value="per_year">Per Year (Standard)</option>
                  <option value="per_semester">Per Semester</option>
                  <option value="per_month">Per Month</option>
                </select>
              </div>
            </div>
          </div>

          {/* 3. Location */}
          <div className="space-y-3 pt-2 border-t border-gray-100">
            <h4 className="text-xs font-semibold text-brand-charcoal uppercase tracking-wider">
              3. Location & Map Placement
            </h4>

            <div>
              <label className="block text-xs font-medium text-brand-charcoal mb-1">
                Human-Readable Area / Street Address *
              </label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Behind Odim Gate, Hilltop, Nsukka"
                className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-orange"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-brand-charcoal mb-1">Latitude</label>
                <input
                  type="number"
                  step="0.0001"
                  required
                  value={latitude}
                  onChange={(e) => setLatitude(Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-brand-charcoal mb-1">Longitude</label>
                <input
                  type="number"
                  step="0.0001"
                  required
                  value={longitude}
                  onChange={(e) => setLongitude(Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-xl"
                />
              </div>
            </div>
            <p className="text-[11px] text-gray-400">
              Coordinates are calibrated to place your lodge correctly on the student exploration map.
            </p>
          </div>

          {/* 4. Amenities Checklist */}
          <div className="space-y-3 pt-2 border-t border-gray-100">
            <h4 className="text-xs font-semibold text-brand-charcoal uppercase tracking-wider">
              4. Features & Amenities
            </h4>

            <div className="grid grid-cols-2 gap-2">
              {AMENITY_OPTIONS.map((amenity) => {
                const isChecked = selectedFeatures.includes(amenity.key);
                return (
                  <button
                    key={amenity.key}
                    type="button"
                    onClick={() => handleToggleFeature(amenity.key)}
                    className={`flex items-center justify-between p-2 rounded-xl border text-xs text-left transition-all ${
                      isChecked
                        ? 'border-brand-orange bg-brand-orange-light/40 text-brand-charcoal font-medium'
                        : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <span className="truncate">{amenity.label}</span>
                    <div
                      className={`w-3.5 h-3.5 rounded flex items-center justify-center shrink-0 border ${
                        isChecked
                          ? 'bg-brand-orange border-brand-orange text-white'
                          : 'border-gray-300 bg-white'
                      }`}
                    >
                      {isChecked && <Check size={10} strokeWidth={3} />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5. Photos */}
          <div className="space-y-3 pt-2 border-t border-gray-100">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold text-brand-charcoal uppercase tracking-wider">
                5. Property Photos ({photos.length}/8)
              </h4>
              <span className="text-[11px] text-gray-500">JPG, PNG, WebP (max 5 MB)</span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={(e) => handleFileUpload(e.target.files)}
              className="hidden"
              id="landlord-photo-upload"
            />

            <label
              htmlFor="landlord-photo-upload"
              className={`flex flex-col items-center justify-center gap-2 p-5 rounded-xl border-2 border-dashed transition-colors cursor-pointer ${
                uploadingPhotos
                  ? 'border-brand-orange bg-brand-orange-light/40'
                  : 'border-gray-300 bg-gray-50 hover:border-brand-orange hover:bg-gray-100/70'
              }`}
            >
              {uploadingPhotos ? (
                <>
                  <Loader2 size={20} className="animate-spin text-brand-orange" />
                  <span className="text-xs font-semibold text-brand-charcoal">
                    Uploading photos...
                  </span>
                </>
              ) : (
                <>
                  <Upload size={20} className="text-brand-orange" />
                  <span className="text-xs font-bold text-brand-charcoal">
                    Click to upload lodge photos
                  </span>
                  <span className="text-[11px] text-gray-500">
                    Select one or more images from your device
                  </span>
                </>
              )}
            </label>

            {photoError && (
              <div className="p-2.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2">
                <AlertCircle size={14} className="shrink-0 mt-0.5" />
                <span>{photoError}</span>
              </div>
            )}

            {/* Photos Preview Strip */}
            {photos.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {photos.map((p, idx) => (
                  <div key={idx} className="relative aspect-[4/3] rounded-xl overflow-hidden group border border-gray-200">
                    <img src={p} alt={`Lodge photo ${idx + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      aria-label={`Remove photo ${idx + 1}`}
                      onClick={() => handleRemovePhoto(idx)}
                      className="absolute top-1 right-1 w-6 h-6 rounded-full bg-red-600 text-white flex items-center justify-center opacity-85 hover:opacity-100 transition-opacity"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 6. Contact Details */}
          <div className="space-y-3 pt-2 border-t border-gray-100">
            <h4 className="text-xs font-semibold text-brand-charcoal uppercase tracking-wider">
              6. Landlord Direct Contact
            </h4>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-brand-charcoal mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+234 803 123 4567"
                  className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-orange"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-brand-charcoal mb-1">
                  WhatsApp Number
                </label>
                <input
                  type="tel"
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  placeholder="+234 803 123 4567"
                  className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-orange"
                />
              </div>
            </div>
          </div>

          {/* 7. Landlord Declaration Checkbox */}
          <div className="p-3 bg-gray-50 rounded-xl border border-gray-200/80 space-y-1">
            <label className="flex items-start gap-2.5 cursor-pointer text-xs text-gray-700">
              <input
                type="checkbox"
                required
                checked={declarationAgreed}
                onChange={(e) => setDeclarationAgreed(e.target.checked)}
                className="mt-0.5 accent-brand-orange"
              />
              <span className="leading-snug">
                I declare that I am the verified owner or authorized property manager of this lodge and that all pricing and availability details provided are accurate.
              </span>
            </label>
          </div>

          {/* Form Actions */}
          <div className="pt-2 border-t border-gray-100 flex items-center justify-between gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              icon={<Eye size={14} />}
              onClick={() => setIsPreviewMode(true)}
            >
              Preview
            </Button>

            <div className="flex items-center gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={onClose}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={!declarationAgreed || photos.length === 0 || uploadingPhotos}
              >
                {initialListing ? 'Save Changes' : 'Submit for Review'}
              </Button>
            </div>
          </div>
        </form>
      )}
    </Modal>
  );
};