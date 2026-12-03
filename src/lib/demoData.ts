import { School, Listing } from '../types/models';

	// Real verified Nigerian university launch campus anchors
export const INITIAL_SCHOOLS: School[] = [
  {
    id: 'school-absu',
    name: 'Abia State University',
    short_name: 'ABSU',
    slug: 'absu',
    campus_latitude: 5.8344,
    campus_longitude: 7.5992,
    city_state: 'Uturu, Abia State',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'school-unn',
    name: 'University of Nigeria, Nsukka',
    short_name: 'UNN',
    slug: 'unn',
    campus_latitude: 6.8670,
    campus_longitude: 7.4116,
    city_state: 'Nsukka, Enugu State',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'school-mou',
    name: 'Michael Okpara University of Agriculture',
    short_name: 'MOU',
    slug: 'mou',
    campus_latitude: 5.4772,
    campus_longitude: 7.5458,
    city_state: 'Umudike, Abia State',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'school-futo',
    name: 'Federal University of Technology, Owerri',
    short_name: 'FUTO',
    slug: 'futo',
    campus_latitude: 5.3856,
    campus_longitude: 6.9928,
    city_state: 'Owerri, Imo State',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'school-imsu',
    name: 'Imo State University',
    short_name: 'IMSU',
    slug: 'imsu',
    campus_latitude: 5.5053,
    campus_longitude: 7.0447,
    city_state: 'Owerri, Imo State',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'school-unizik',
    name: 'Nnamdi Azikiwe University',
    short_name: 'UNIZIK',
    slug: 'unizik',
    campus_latitude: 6.2459,
    campus_longitude: 7.1199,
    city_state: 'Awka, Anambra State',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

// No hardcoded listings - only real uploaded accommodation
export const INITIAL_LISTINGS: Listing[] = [];
