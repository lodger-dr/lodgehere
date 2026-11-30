import React, { useState, useEffect } from 'react';
import { School } from '../../types/models';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
interface SchoolManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (schoolData: any) => void;
  initialSchool?: School | null;
}

export const SchoolManagerModal: React.FC<SchoolManagerModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialSchool
}) => {
  const [name, setName] = useState('');
  const [shortName, setShortName] = useState('');
  const [slug, setSlug] = useState('');
  const [cityState, setCityState] = useState('');
  const [campusLatitude, setCampusLatitude] = useState<number>(6.867);
  const [campusLongitude, setCampusLongitude] = useState<number>(7.411);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (initialSchool) {
      setName(initialSchool.name);
      setShortName(initialSchool.short_name);
      setSlug(initialSchool.slug);
      setCityState(initialSchool.city_state);
      setCampusLatitude(initialSchool.campus_latitude);
      setCampusLongitude(initialSchool.campus_longitude);
      setIsActive(initialSchool.is_active);
    } else {
      setName('');
      setShortName('');
      setSlug('');
      setCityState('');
      setCampusLatitude(5.5);
      setCampusLongitude(7.5);
      setIsActive(true);
    }
  }, [initialSchool, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...(initialSchool || {}),
      name,
      short_name: shortName,
      slug: slug || shortName.toLowerCase().replace(/[^a-z0-9]/g, ''),
      city_state: cityState,
      campus_latitude: Number(campusLatitude),
      campus_longitude: Number(campusLongitude),
      is_active: isActive
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialSchool ? `Edit Campus: ${initialSchool.short_name}` : 'Add New University Campus'}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-brand-charcoal mb-1">
            University Full Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!slug && !initialSchool) {
                setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, ''));
              }
            }}
            placeholder="e.g. Federal University of Technology, Owerri"
            className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-orange"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-medium text-brand-charcoal mb-1">
              Short Name / Acronym *
            </label>
            <input
              type="text"
              required
              value={shortName}
              onChange={(e) => setShortName(e.target.value)}
              placeholder="e.g. FUTO"
              className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-orange"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-brand-charcoal mb-1">
              Unique URL Slug *
            </label>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value.toLowerCase())}
              placeholder="e.g. futo"
              className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-orange"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-brand-charcoal mb-1">
            City and State *
          </label>
          <input
            type="text"
            required
            value={cityState}
            onChange={(e) => setCityState(e.target.value)}
            placeholder="e.g. Owerri, Imo State"
            className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-orange"
          />
        </div>

        <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 space-y-2">
          <span className="text-xs font-semibold text-brand-charcoal block">
            Campus Geographic Anchor (Center of Explore Map)
          </span>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] text-gray-500 mb-0.5">Latitude *</label>
              <input
                type="number"
                step="0.0001"
                required
                value={campusLatitude}
                onChange={(e) => setCampusLatitude(Number(e.target.value))}
                className="w-full px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[11px] text-gray-500 mb-0.5">Longitude *</label>
              <input
                type="number"
                step="0.0001"
                required
                value={campusLongitude}
                onChange={(e) => setCampusLongitude(Number(e.target.value))}
                className="w-full px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <input
            type="checkbox"
            id="isActiveCampus"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="accent-brand-orange"
          />
          <label htmlFor="isActiveCampus" className="text-xs font-medium text-brand-charcoal cursor-pointer">
            Campus is active and discoverable by students
          </label>
        </div>

        <div className="pt-2 border-t border-gray-100 flex items-center justify-end gap-2">
          <Button variant="ghost" size="sm" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" type="submit">
            {initialSchool ? 'Save Changes' : 'Add Campus'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};