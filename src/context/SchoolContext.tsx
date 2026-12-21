import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { School } from '../types/models';
import { INITIAL_SCHOOLS } from '../lib/demoData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { trackEvent } from '../lib/analytics';

interface SchoolContextType {
  schools: School[];
  selectedSchool: School | null;
  selectSchool: (school: School) => void;
  selectSchoolById: (schoolId: string) => School | null;
  updateSchool: (school: School) => void;
  addSchool: (school: Omit<School, 'id' | 'created_at' | 'updated_at'>) => void;
  hasSelectedSchool: boolean;
  isSchoolLocationValid: (school: School | null | undefined) => boolean;
}

const SchoolContext = createContext<SchoolContextType | undefined>(undefined);

export const isValidSchoolCoordinates = (school: School | null | undefined): boolean => {
  if (!school) return false;
  return (
    typeof school.campus_latitude === 'number' &&
    typeof school.campus_longitude === 'number' &&
    Number.isFinite(school.campus_latitude) &&
    Number.isFinite(school.campus_longitude) &&
    school.campus_latitude !== 0 &&
    school.campus_longitude !== 0
  );
};

export const SchoolProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [schools, setSchools] = useState<School[]>(() => {
    const saved = localStorage.getItem('lh_schools');
    if (!saved) return INITIAL_SCHOOLS;
    try {
      const parsed: School[] = JSON.parse(saved);
      const existingSlugs = new Set(parsed.map((s) => s.slug));
      const missingDefaults = INITIAL_SCHOOLS.filter((s) => !existingSlugs.has(s.slug));
      return missingDefaults.length > 0 ? [...parsed, ...missingDefaults] : parsed;
    } catch {
      return INITIAL_SCHOOLS;
    }
  });

  const [selectedSchool, setSelectedSchool] = useState<School | null>(() => {
    const savedId = localStorage.getItem('lh_selected_school_id');
    if (savedId) {
      const found = schools.find((s) => s.id === savedId || s.slug === savedId);
      if (found) return found;
    }
    return schools[1] || schools[0] || null;
  });

  const [hasSelectedSchool, setHasSelectedSchool] = useState<boolean>(() => {
    return !!localStorage.getItem('lh_has_selected_school');
  });

  // Fetch canonical schools from Supabase when configured
  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    let active = true;
    (supabase.from('schools') as any)
      .select('*')
      .eq('is_active', true)
      .order('name', { ascending: true })
      .then(({ data, error }: { data: School[] | null; error: any }) => {
        if (!active || error || !data || data.length === 0) return;

        // Merge Supabase schools with INITIAL_SCHOOLS so newly seeded local campuses
        // remain available even before remote DB migrations are applied.
        const bySlug = new Map<string, School>();
        for (const fallback of INITIAL_SCHOOLS) {
          bySlug.set(fallback.slug, fallback);
        }
        for (const remote of data) {
          const normalized: School = {
            ...remote,
            campus_latitude: Number(remote.campus_latitude),
            campus_longitude: Number(remote.campus_longitude)
          };
          bySlug.set(normalized.slug, normalized);
        }
        const merged = Array.from(bySlug.values()).sort((a, b) =>
          a.name.localeCompare(b.name)
        );

        setSchools(merged);
        localStorage.setItem('lh_schools', JSON.stringify(merged));

        setSelectedSchool((prev) => {
          if (prev) {
            const match = merged.find(
              (s) => s.id === prev.id || s.slug === prev.slug || s.short_name === prev.short_name
            );
            if (match) {
              localStorage.setItem('lh_selected_school_id', match.id);
              return match;
            }
          }
          return merged.find((s) => s.slug === 'unn') || merged[0];
        });
      })
      .catch(() => {
        // Keep local fallback schools
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('lh_schools', JSON.stringify(schools));
  }, [schools]);

  const selectSchool = useCallback((school: School) => {
    setSelectedSchool(school);
    setHasSelectedSchool(true);
    localStorage.setItem('lh_selected_school_id', school.id);
    localStorage.setItem('lh_has_selected_school', 'true');
    trackEvent('school_selected', { school_id: school.id, school_name: school.name });
  }, []);

  const selectSchoolById = useCallback(
    (schoolId: string): School | null => {
      const found = schools.find((s) => s.id === schoolId || s.slug === schoolId);
      if (found) {
        selectSchool(found);
        return found;
      }
      return null;
    },
    [schools, selectSchool]
  );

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
        selectSchoolById,
        updateSchool,
        addSchool,
        hasSelectedSchool,
        isSchoolLocationValid: isValidSchoolCoordinates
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
