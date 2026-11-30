import React, { createContext, useContext, useState, useEffect } from 'react';
import { School } from '../types/models';
import { INITIAL_SCHOOLS } from '../lib/demoData';
import { trackEvent } from '../lib/analytics';

interface SchoolContextType {
  schools: School[];
  selectedSchool: School | null;
  selectSchool: (school: School) => void;
  updateSchool: (school: School) => void;
  addSchool: (school: Omit<School, 'id' | 'created_at' | 'updated_at'>) => void;
  hasSelectedSchool: boolean;
}

const SchoolContext = createContext<SchoolContextType | undefined>(undefined);

export const SchoolProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [schools, setSchools] = useState<School[]>(() => {
    const saved = localStorage.getItem('lh_schools');
    if (!saved) return INITIAL_SCHOOLS;
    try {
      const parsed: School[] = JSON.parse(saved);
      const existingIds = new Set(parsed.map((s) => s.id));
      const missingDefaults = INITIAL_SCHOOLS.filter((s) => !existingIds.has(s.id));
      return missingDefaults.length > 0 ? [...parsed, ...missingDefaults] : parsed;
    } catch {
      return INITIAL_SCHOOLS;
    }
  });

  const [selectedSchool, setSelectedSchool] = useState<School | null>(() => {
    const savedId = localStorage.getItem('lh_selected_school_id');
    if (savedId) {
      const found = schools.find((s) => s.id === savedId);
      if (found) return found;
    }
    // Default to UNN if not set
    return schools[1] || schools[0] || null;
  });

  const [hasSelectedSchool, setHasSelectedSchool] = useState<boolean>(() => {
    return !!localStorage.getItem('lh_has_selected_school');
  });

  useEffect(() => {
    localStorage.setItem('lh_schools', JSON.stringify(schools));
  }, [schools]);

  const selectSchool = (school: School) => {
    setSelectedSchool(school);
    setHasSelectedSchool(true);
    localStorage.setItem('lh_selected_school_id', school.id);
    localStorage.setItem('lh_has_selected_school', 'true');
    trackEvent('school_selected', { school_id: school.id, school_name: school.name });
  };

  const updateSchool = (updated: School) => {
    setSchools((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    if (selectedSchool?.id === updated.id) {
      setSelectedSchool(updated);
    }
  };

  const addSchool = (schoolData: Omit<School, 'id' | 'created_at' | 'updated_at'>) => {
    const newSchool: School = {
      ...schoolData,
      id: 'school-' + Math.random().toString(36).substr(2, 9),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    setSchools((prev) => [...prev, newSchool]);
  };

  return (
    <SchoolContext.Provider
      value={{
        schools,
        selectedSchool,
        selectSchool,
        updateSchool,
        addSchool,
        hasSelectedSchool
      }}
    >
      {children}
    </SchoolContext.Provider>
  );
};

export const useSchool = (): SchoolContextType => {
  const context = useContext(SchoolContext);
  if (!context) {
    throw new Error('useSchool must be used within a SchoolProvider');
  }
  return context;
};
