import { School, Listing } from '../types/models';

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
  }
];

export const INITIAL_LISTINGS: Listing[] = [
  // --- UNN LODGES (Nsukka) ---
  {
    id: 'listing-unn-1',
    landlord_id: 'landlord-1',
    title: 'Diamond Crest Luxury Suites',
    description: 'Modern student lodge located directly behind Odim Gate. Fully tiled with personal borehole, solar inverter backup, dedicated prepaid meter, and gated 24/7 security guard.',
    price_amount: 280000,
    price_period: 'per_year',
    accommodation_type: 'self_contain',
    availability: 'available',
    status: 'published',
    address: 'Odim Gate Road, Hilltop Area, Nsukka',
    latitude: 6.8710,
    longitude: 7.4140,
    views_count: 142,
    contact_clicks_count: 28,
    created_at: '2026-11-20T10:00:00Z',
    updated_at: '2026-11-28T14:30:00Z',
    school_ids: ['school-unn'],
    photos: [
      { id: 'p1', listing_id: 'listing-unn-1', storage_path: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80', sort_order: 0, alt_text: 'Living & Bedroom space' },
      { id: 'p2', listing_id: 'listing-unn-1', storage_path: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80', sort_order: 1, alt_text: 'Modern private bathroom' },
      { id: 'p3', listing_id: 'listing-unn-1', storage_path: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=800&q=80', sort_order: 2, alt_text: 'Kitchenette space' }
    ],
    features: [
      { id: 'f1', listing_id: 'listing-unn-1', feature_key: 'running_water', feature_label: 'Constant Borehole Water' },
      { id: 'f2', listing_id: 'listing-unn-1', feature_key: 'prepaid_meter', feature_label: 'Prepaid Meter' },
      { id: 'f3', listing_id: 'listing-unn-1', feature_key: 'gated_security', feature_label: 'Gated & Security Guard' },
      { id: 'f4', listing_id: 'listing-unn-1', feature_key: 'tiled_floor', feature_label: 'Tiled Floors' }
    ],
    landlord: {
      id: 'landlord-1',
      user_id: 'user-landlord-1',
      display_name: 'Chief Okey Mgbechi',
      phone: '+2348031234567',
      whatsapp_number: '+2348031234567',
      declaration_agreed: true,
      verification_status: 'verified'
    }
  },
  {
    id: 'listing-unn-2',
    landlord_id: 'landlord-2',
    title: 'Hilltop Haven Executive 1-Bedroom',
    description: 'Spacious one-bedroom self-contained flat with balcony, large kitchen area, treated running water, and serene reading environment. Ideal for postgraduate or senior students.',
    price_amount: 380000,
    price_period: 'per_year',
    accommodation_type: 'one_bedroom',
    availability: 'available',
    status: 'published',
    address: 'Behind Franco Hostel, Green Hilltop, Nsukka',
    latitude: 6.8625,
    longitude: 7.4080,
    views_count: 98,
    contact_clicks_count: 17,
    created_at: '2026-11-22T08:00:00Z',
    updated_at: '2026-11-29T11:15:00Z',
    school_ids: ['school-unn'],
    photos: [
      { id: 'p4', listing_id: 'listing-unn-2', storage_path: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80', sort_order: 0, alt_text: 'Living room' },
      { id: 'p5', listing_id: 'listing-unn-2', storage_path: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80', sort_order: 1, alt_text: 'Bedroom' },
      { id: 'p6', listing_id: 'listing-unn-2', storage_path: 'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=800&q=80', sort_order: 2, alt_text: 'Kitchen' }
    ],
    features: [
      { id: 'f5', listing_id: 'listing-unn-2', feature_key: 'running_water', feature_label: 'Running Water' },
      { id: 'f6', listing_id: 'listing-unn-2', feature_key: 'balcony', feature_label: 'Private Balcony' },
      { id: 'f7', listing_id: 'listing-unn-2', feature_key: 'wardrobe', feature_label: 'Fitted Wardrobe' },
      { id: 'f8', listing_id: 'listing-unn-2', feature_key: 'fenced_compound', feature_label: 'Fenced Compound' }
    ],
    landlord: {
      id: 'landlord-2',
      user_id: 'user-landlord-2',
      display_name: 'Dr. (Mrs) N. Eze',
      phone: '+2348059876543',
      whatsapp_number: '+2348059876543',
      declaration_agreed: true,
      verification_status: 'verified'
    }
  },
  {
    id: 'listing-unn-3',
    landlord_id: 'landlord-3',
    title: 'Peace Villa Student Studios',
    description: 'Affordable self-contained rooms situated 5 minutes walk from Faculty of Arts. Clean environment, regular water pumping schedule, and good peer study network.',
    price_amount: 195000,
    price_period: 'per_year',
    accommodation_type: 'self_contain',
    availability: 'available',
    status: 'published',
    address: 'Alor Uno Road, Near Campus Gate, Nsukka',
    latitude: 6.8720,
    longitude: 7.4200,
    views_count: 210,
    contact_clicks_count: 45,
    created_at: '2026-11-15T12:00:00Z',
    updated_at: '2026-11-27T09:00:00Z',
    school_ids: ['school-unn'],
    photos: [
      { id: 'p7', listing_id: 'listing-unn-3', storage_path: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80', sort_order: 0, alt_text: 'Studio Room' },
      { id: 'p8', listing_id: 'listing-unn-3', storage_path: 'https://images.unsplash.com/photo-1507652313519-d4e9174996dd?auto=format&fit=crop&w=800&q=80', sort_order: 1, alt_text: 'Interior view' }
    ],
    features: [
      { id: 'f9', listing_id: 'listing-unn-3', feature_key: 'running_water', feature_label: 'Borehole Water' },
      { id: 'f10', listing_id: 'listing-unn-3', feature_key: 'tiled_floor', feature_label: 'Tiled Floors' }
    ],
    landlord: {
      id: 'landlord-3',
      user_id: 'user-landlord-3',
      display_name: 'Elder Kalu Okorie',
      phone: '+2348145550192',
      whatsapp_number: '+2348145550192',
      declaration_agreed: true,
      verification_status: 'unverified'
    }
  },

  // --- ABSU LODGES (Uturu) ---
  {
    id: 'listing-absu-1',
    landlord_id: 'landlord-4',
    title: 'Silver Crest Lodge (Uturu Junction)',
    description: 'Newly finished modern lodge along Okigwe-Uturu Express. Features personal water tank for each room, high perimeter fence with razor wire, steady power supply line, and clean tiles.',
    price_amount: 220000,
    price_period: 'per_year',
    accommodation_type: 'self_contain',
    availability: 'available',
    status: 'published',
    address: 'Okigwe-Uturu Express Road, ABSU Gate 1, Uturu',
    latitude: 5.8360,
    longitude: 7.6020,
    views_count: 175,
    contact_clicks_count: 34,
    created_at: '2026-11-18T14:00:00Z',
    updated_at: '2026-11-28T16:00:00Z',
    school_ids: ['school-absu'],
    photos: [
      { id: 'p9', listing_id: 'listing-absu-1', storage_path: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80', sort_order: 0, alt_text: 'Exterior View' },
      { id: 'p10', listing_id: 'listing-absu-1', storage_path: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=800&q=80', sort_order: 1, alt_text: 'Bedroom' }
    ],
    features: [
      { id: 'f11', listing_id: 'listing-absu-1', feature_key: 'running_water', feature_label: 'Dedicated Water Tank' },
      { id: 'f12', listing_id: 'listing-absu-1', feature_key: 'gated_security', feature_label: 'Razor Wire & Security Gate' },
      { id: 'f13', listing_id: 'listing-absu-1', feature_key: 'prepaid_meter', feature_label: 'Prepaid Meter' }
    ],
    landlord: {
      id: 'landlord-4',
      user_id: 'user-landlord-4',
      display_name: 'Barrister Emeka Nwosu',
      phone: '+2348067891234',
      whatsapp_number: '+2348067891234',
      declaration_agreed: true,
      verification_status: 'verified'
    }
  },
  {
    id: 'listing-absu-2',
    landlord_id: 'landlord-5',
    title: 'God’s Mercy Student Quarters',
    description: 'Clean single room accommodation with shared modern bathrooms and large compound. Ideal for budget-conscious students who want close proximity to campus lecture halls.',
    price_amount: 110000,
    price_period: 'per_year',
    accommodation_type: 'single_room',
    availability: 'available',
    status: 'published',
    address: 'Umuanyi Village, Near ABSU Back Gate, Uturu',
    latitude: 5.8310,
    longitude: 7.5950,
    views_count: 85,
    contact_clicks_count: 12,
    created_at: '2026-11-24T11:00:00Z',
    updated_at: '2026-11-29T10:00:00Z',
    school_ids: ['school-absu'],
    photos: [
      { id: 'p11', listing_id: 'listing-absu-2', storage_path: 'https://images.unsplash.com/photo-1540518614846-7ede433c4550?auto=format&fit=crop&w=800&q=80', sort_order: 0, alt_text: 'Room space' }
    ],
    features: [
      { id: 'f14', listing_id: 'listing-absu-2', feature_key: 'running_water', feature_label: 'Water Pumping' },
      { id: 'f15', listing_id: 'listing-absu-2', feature_key: 'fenced_compound', feature_label: 'Fenced Compound' }
    ],
    landlord: {
      id: 'landlord-5',
      user_id: 'user-landlord-5',
      display_name: 'Mrs. Abigail Uche',
      phone: '+2348123456780',
      whatsapp_number: null,
      declaration_agreed: true,
      verification_status: 'unverified'
    }
  },

  // --- MOU LODGES (Umudike) ---
  {
    id: 'listing-mou-1',
    landlord_id: 'landlord-6',
    title: 'Heritage Gardens Executive Lodge',
    description: 'Top-tier student apartments near MOU College of Veterinary Medicine. Includes running borehole water, prepaid light, serene environment, and POP ceiling throughout.',
    price_amount: 250000,
    price_period: 'per_year',
    accommodation_type: 'self_contain',
    availability: 'available',
    status: 'published',
    address: 'Umuahia-Ikot Ekpene Road, Beside MOU Main Gate, Umudike',
    latitude: 5.4800,
    longitude: 7.5490,
    views_count: 160,
    contact_clicks_count: 31,
    created_at: '2026-11-19T09:30:00Z',
    updated_at: '2026-11-28T12:00:00Z',
    school_ids: ['school-mou'],
    photos: [
      { id: 'p12', listing_id: 'listing-mou-1', storage_path: 'https://images.unsplash.com/photo-1502005229762-ae1b46b19a16?auto=format&fit=crop&w=800&q=80', sort_order: 0, alt_text: 'Main living space' },
      { id: 'p13', listing_id: 'listing-mou-1', storage_path: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80', sort_order: 1, alt_text: 'Private bathroom' }
    ],
    features: [
      { id: 'f16', listing_id: 'listing-mou-1', feature_key: 'running_water', feature_label: '24/7 Borehole' },
      { id: 'f17', listing_id: 'listing-mou-1', feature_key: 'prepaid_meter', feature_label: 'Individual Prepaid Meter' },
      { id: 'f18', listing_id: 'listing-mou-1', feature_key: 'gated_security', feature_label: 'Uniformed Security Guard' }
    ],
    landlord: {
      id: 'landlord-6',
      user_id: 'user-landlord-6',
      display_name: 'Engr. Chukwudi Ibe',
      phone: '+2348035552341',
      whatsapp_number: '+2348035552341',
      declaration_agreed: true,
      verification_status: 'verified'
    }
  },
  {
    id: 'listing-mou-2',
    landlord_id: 'landlord-7',
    title: 'Sunrise Court 2-Bedroom Flatshare',
    description: 'Well-spaced 2-bedroom flat with separate parlor, kitchen, and bathroom. Perfect for two or three course-mates sharing cost. Located in a quiet student residential street.',
    price_amount: 450000,
    price_period: 'per_year',
    accommodation_type: 'two_bedroom',
    availability: 'available',
    status: 'published',
    address: 'Oboro Road, Umudike Village, Abia State',
    latitude: 5.4740,
    longitude: 7.5420,
    views_count: 110,
    contact_clicks_count: 22,
    created_at: '2026-11-21T15:00:00Z',
    updated_at: '2026-11-29T14:00:00Z',
    school_ids: ['school-mou'],
    photos: [
      { id: 'p14', listing_id: 'listing-mou-2', storage_path: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80', sort_order: 0, alt_text: 'Bedroom 1' },
      { id: 'p15', listing_id: 'listing-mou-2', storage_path: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=80', sort_order: 1, alt_text: 'Living room area' }
    ],
    features: [
      { id: 'f19', listing_id: 'listing-mou-2', feature_key: 'running_water', feature_label: 'Running Water' },
      { id: 'f20', listing_id: 'listing-mou-2', feature_key: 'balcony', feature_label: 'Front Balcony' },
      { id: 'f21', listing_id: 'listing-mou-2', feature_key: 'kitchen_cabinet', feature_label: 'Kitchen Cabinets' }
    ],
    landlord: {
      id: 'landlord-7',
      user_id: 'user-landlord-7',
      display_name: 'Chief B. C. Onyekwere',
      phone: '+2348028889900',
      whatsapp_number: '+2348028889900',
      declaration_agreed: true,
      verification_status: 'verified'
    }
  }
];
