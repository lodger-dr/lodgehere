import React, { useState } from 'react';
import { School } from '../../types/models';
import { useSchool } from '../../context/SchoolContext';
import { Search, GraduationCap, MapPin, Check } from 'lucide-react';
import { Modal } from '../common/Modal';

interface SchoolSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SchoolSelectorModal: React.FC<SchoolSelectorModalProps> = ({ isOpen, onClose }) => {
  const { schools, selectedSchool, selectSchool } = useSchool();
  const [search, setSearch] = useState('');

  const filteredSchools = schools.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.short_name.toLowerCase().includes(search.toLowerCase()) ||
      s.city_state.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelect = (school: School) => {
    selectSchool(school);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Select Your School" maxWidth="md">
      <div className="space-y-4">
        <p className="text-xs text-gray-500">
          Choose your university to discover student lodges within 5 to 10 miles of your campus. No GPS required.
        </p>

        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={17} />
          <input
            type="text"
            placeholder="Search school name or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-orange/20 focus:border-brand-orange transition-all placeholder:text-gray-400"
          />
        </div>

        {/* Schools List */}
        <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
          {filteredSchools.map((school) => {
            const isSelected = selectedSchool?.id === school.id;
            return (
              <button
                key={school.id}
                onClick={() => handleSelect(school)}
                className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between group ${
                  isSelected
                    ? 'border-brand-orange bg-brand-orange-light/50 shadow-sm'
                    : 'border-gray-100 bg-white hover:border-gray-200 hover:bg-gray-50/80'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs transition-colors shrink-0 ${
                      isSelected
                        ? 'bg-brand-orange text-white'
                        : 'bg-gray-100 text-brand-charcoal group-hover:bg-gray-200'
                    }`}
                  >
                    <GraduationCap size={20} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-brand-charcoal">
                        {school.short_name}
                      </span>
                      <span className="text-xs text-gray-500 font-normal">
                        ({school.name})
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-gray-400 mt-0.5">
                      <MapPin size={12} />
                      <span>{school.city_state}</span>
                    </div>
                  </div>
                </div>

                {isSelected ? (
                  <div className="w-6 h-6 rounded-full bg-brand-orange text-white flex items-center justify-center shrink-0">
                    <Check size={14} strokeWidth={2.5} />
                  </div>
                ) : (
                  <span className="text-xs text-gray-400 group-hover:text-brand-orange transition-colors">
                    Select
                  </span>
                )}
              </button>
            );
          })}

          {filteredSchools.length === 0 && (
            <div className="text-center py-8 text-gray-400 text-xs">
              No matching schools found. Support for more campuses coming soon!
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};