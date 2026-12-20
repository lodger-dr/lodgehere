import { School } from '../types/models';

interface SchoolSeed {
  id: string;
  name: string;
  short_name: string;
  slug: string;
  campus_latitude: number;
  campus_longitude: number;
  city_state: string;
}

const RAW_NIGERIAN_SCHOOLS: SchoolSeed[] = [
  // Launch campuses (preserve exact IDs, slugs, and short_names)
  {
    id: 'school-absu',
    name: 'Abia State University',
    short_name: 'ABSU',
    slug: 'absu',
    campus_latitude: 5.8344,
    campus_longitude: 7.5992,
    city_state: 'Uturu, Abia State'
  },
  {
    id: 'school-unn',
    name: 'University of Nigeria, Nsukka',
    short_name: 'UNN',
    slug: 'unn',
    campus_latitude: 6.8670,
    campus_longitude: 7.4116,
    city_state: 'Nsukka, Enugu State'
  },
  {
    id: 'school-mou',
    name: 'Michael Okpara University of Agriculture',
    short_name: 'MOU',
    slug: 'mou',
    campus_latitude: 5.4772,
    campus_longitude: 7.5458,
    city_state: 'Umudike, Abia State'
  },
  {
    id: 'school-futo',
    name: 'Federal University of Technology, Owerri',
    short_name: 'FUTO',
    slug: 'futo',
    campus_latitude: 5.3856,
    campus_longitude: 6.9928,
    city_state: 'Owerri, Imo State'
  },
  {
    id: 'school-imsu',
    name: 'Imo State University',
    short_name: 'IMSU',
    slug: 'imsu',
    campus_latitude: 5.5053,
    campus_longitude: 7.0447,
    city_state: 'Owerri, Imo State'
  },
  {
    id: 'school-unizik',
    name: 'Nnamdi Azikiwe University',
    short_name: 'UNIZIK',
    slug: 'unizik',
    campus_latitude: 6.2459,
    campus_longitude: 7.1199,
    city_state: 'Awka, Anambra State'
  },

  // === ABIA STATE ===
  {
    id: 'school-gregory-uturu',
    name: 'Gregory University, Uturu',
    short_name: 'GUU',
    slug: 'gregory-university-uturu',
    campus_latitude: 5.8260,
    campus_longitude: 7.4160,
    city_state: 'Uturu, Abia State'
  },
  {
    id: 'school-clifford',
    name: 'Clifford University',
    short_name: 'CLU',
    slug: 'clifford-university',
    campus_latitude: 5.3660,
    campus_longitude: 7.4280,
    city_state: 'Owerrinta, Abia State'
  },
  {
    id: 'school-abiapoly',
    name: 'Abia State Polytechnic',
    short_name: 'ABIAPOLY',
    slug: 'abia-state-polytechnic',
    campus_latitude: 5.1216,
    campus_longitude: 7.3698,
    city_state: 'Aba, Abia State'
  },

  // === ADAMAWA STATE ===
  {
    id: 'school-mau',
    name: 'Modibbo Adama University',
    short_name: 'MAU',
    slug: 'modibbo-adama-university',
    campus_latitude: 9.3504,
    campus_longitude: 12.5015,
    city_state: 'Yola, Adamawa State'
  },
  {
    id: 'school-adsu',
    name: 'Adamawa State University',
    short_name: 'ADSU',
    slug: 'adamawa-state-university',
    campus_latitude: 10.2673,
    campus_longitude: 13.2610,
    city_state: 'Mubi, Adamawa State'
  },
  {
    id: 'school-aun',
    name: 'American University of Nigeria',
    short_name: 'AUN',
    slug: 'american-university-of-nigeria',
    campus_latitude: 9.1981,
    campus_longitude: 12.4950,
    city_state: 'Yola, Adamawa State'
  },
  {
    id: 'school-fedpoly-mubi',
    name: 'Federal Polytechnic, Mubi',
    short_name: 'FPMUBI',
    slug: 'federal-polytechnic-mubi',
    campus_latitude: 10.2700,
    campus_longitude: 13.2750,
    city_state: 'Mubi, Adamawa State'
  },
  {
    id: 'school-adamawa-poly',
    name: 'Adamawa State Polytechnic',
    short_name: 'SPYOLA',
    slug: 'adamawa-state-polytechnic',
    campus_latitude: 9.2615,
    campus_longitude: 12.4567,
    city_state: 'Yola, Adamawa State'
  },

  // === AKWA IBOM STATE ===
  {
    id: 'school-uniuyo',
    name: 'University of Uyo',
    short_name: 'UNIUYO',
    slug: 'university-of-uyo',
    campus_latitude: 5.0405,
    campus_longitude: 7.9218,
    city_state: 'Uyo, Akwa Ibom State'
  },
  {
    id: 'school-aksu',
    name: 'Akwa Ibom State University',
    short_name: 'AKSU',
    slug: 'akwa-ibom-state-university',
    campus_latitude: 4.6238,
    campus_longitude: 7.7640,
    city_state: 'Ikot Akpaden, Akwa Ibom State'
  },
  {
    id: 'school-ritman',
    name: 'Ritman University',
    short_name: 'RITMAN',
    slug: 'ritman-university',
    campus_latitude: 5.1828,
    campus_longitude: 7.7145,
    city_state: 'Ikot Ekpene, Akwa Ibom State'
  },
  {
    id: 'school-topfaith',
    name: 'Topfaith University',
    short_name: 'TOPFAITH',
    slug: 'topfaith-university',
    campus_latitude: 5.0600,
    campus_longitude: 7.6400,
    city_state: 'Mkpatak, Akwa Ibom State'
  },
  {
    id: 'school-fedpoly-ukana',
    name: 'Federal Polytechnic, Ukana',
    short_name: 'FEDPOLYUKANA',
    slug: 'federal-polytechnic-ukana',
    campus_latitude: 5.1950,
    campus_longitude: 7.6100,
    city_state: 'Ukana, Akwa Ibom State'
  },
  {
    id: 'school-akwaibom-poly',
    name: 'Akwa Ibom State Polytechnic',
    short_name: 'AKWAIBOMPOLY',
    slug: 'akwa-ibom-state-polytechnic',
    campus_latitude: 5.1480,
    campus_longitude: 7.6740,
    city_state: 'Ikot Osurua, Akwa Ibom State'
  },

  // === ANAMBRA STATE ===
  {
    id: 'school-coou',
    name: 'Chukwuemeka Odumegwu Ojukwu University',
    short_name: 'COOU',
    slug: 'chukwuemeka-odumegwu-ojukwu-university',
    campus_latitude: 5.8388,
    campus_longitude: 6.8422,
    city_state: 'Uli, Anambra State'
  },
  {
    id: 'school-madonna',
    name: 'Madonna University',
    short_name: 'MADONNA',
    slug: 'madonna-university-okija',
    campus_latitude: 5.8995,
    campus_longitude: 6.8415,
    city_state: 'Okija, Anambra State'
  },
  {
    id: 'school-tansian',
    name: 'Tansian University',
    short_name: 'TANSIAN',
    slug: 'tansian-university',
    campus_latitude: 6.1350,
    campus_longitude: 6.9550,
    city_state: 'Umunya, Anambra State'
  },
  {
    id: 'school-paul-awka',
    name: 'Paul University',
    short_name: 'PAULUNI',
    slug: 'paul-university-awka',
    campus_latitude: 6.2105,
    campus_longitude: 7.0715,
    city_state: 'Awka, Anambra State'
  },
  {
    id: 'school-legacy',
    name: 'Legacy University',
    short_name: 'LEGACY',
    slug: 'legacy-university-okija',
    campus_latitude: 5.8880,
    campus_longitude: 6.8400,
    city_state: 'Okija, Anambra State'
  },
  {
    id: 'school-fedpoly-oko',
    name: 'Federal Polytechnic, Oko',
    short_name: 'FEDPOKO',
    slug: 'federal-polytechnic-oko',
    campus_latitude: 6.0385,
    campus_longitude: 7.0980,
    city_state: 'Oko, Anambra State'
  },
  {
    id: 'school-anambra-poly',
    name: 'Anambra State Polytechnic',
    short_name: 'ANSPOLY',
    slug: 'anambra-state-polytechnic',
    campus_latitude: 6.1530,
    campus_longitude: 7.0580,
    city_state: 'Mgbakwu, Anambra State'
  },

  // === BAUCHI STATE ===
  {
    id: 'school-atbu',
    name: 'Abubakar Tafawa Balewa University',
    short_name: 'ATBU',
    slug: 'abubakar-tafawa-balewa-university',
    campus_latitude: 10.2788,
    campus_longitude: 9.7944,
    city_state: 'Bauchi, Bauchi State'
  },
  {
    id: 'school-basug',
    name: 'Sa’adu Zungur University (Bauchi State University)',
    short_name: 'BASUG',
    slug: 'bauchi-state-university-gadau',
    campus_latitude: 11.8350,
    campus_longitude: 10.1650,
    city_state: 'Gadau, Bauchi State'
  },
  {
    id: 'school-fedpoly-bauchi',
    name: 'Federal Polytechnic, Bauchi',
    short_name: 'FPTB',
    slug: 'federal-polytechnic-bauchi',
    campus_latitude: 10.2440,
    campus_longitude: 9.8110,
    city_state: 'Bauchi, Bauchi State'
  },
  {
    id: 'school-atbu-poly',
    name: 'Abubakar Tatari Ali Polytechnic',
    short_name: 'ATAPOLY',
    slug: 'abubakar-tatari-ali-polytechnic',
    campus_latitude: 10.2890,
    campus_longitude: 9.8190,
    city_state: 'Bauchi, Bauchi State'
  },

  // === BAYELSA STATE ===
  {
    id: 'school-fuotuoke',
    name: 'Federal University, Otuoke',
    short_name: 'FUOTUOKE',
    slug: 'federal-university-otuoke',
    campus_latitude: 4.7924,
    campus_longitude: 6.3204,
    city_state: 'Otuoke, Bayelsa State'
  },
  {
    id: 'school-ndu',
    name: 'Niger Delta University',
    short_name: 'NDU',
    slug: 'niger-delta-university',
    campus_latitude: 4.9767,
    campus_longitude: 6.1030,
    city_state: 'Wilberforce Island, Bayelsa State'
  },
  {
    id: 'school-uat',
    name: 'University of Africa, Toru-Orua',
    short_name: 'UAT',
    slug: 'university-of-africa-toru-orua',
    campus_latitude: 5.0950,
    campus_longitude: 6.0650,
    city_state: 'Toru-Orua, Bayelsa State'
  },
  {
    id: 'school-fedpoly-ekowe',
    name: 'Federal Polytechnic, Ekowe',
    short_name: 'FEDPOEKOWE',
    slug: 'federal-polytechnic-ekowe',
    campus_latitude: 4.7450,
    campus_longitude: 6.0400,
    city_state: 'Ekowe, Bayelsa State'
  },
  {
    id: 'school-bayelsa-poly',
    name: 'Bayelsa State Polytechnic',
    short_name: 'BYSPOLY',
    slug: 'bayelsa-state-polytechnic',
    campus_latitude: 5.0480,
    campus_longitude: 6.0120,
    city_state: 'Aleibiri, Bayelsa State'
  },

  // === BENUE STATE ===
  {
    id: 'school-joaust',
    name: 'Joseph Sarwuan Tarka University (FUAM)',
    short_name: 'JOSTUM',
    slug: 'joseph-sarwuan-tarka-university',
    campus_latitude: 7.7680,
    campus_longitude: 8.6180,
    city_state: 'Makurdi, Benue State'
  },
  {
    id: 'school-bsu',
    name: 'Benue State University',
    short_name: 'BSU',
    slug: 'benue-state-university',
    campus_latitude: 7.7322,
    campus_longitude: 8.5553,
    city_state: 'Makurdi, Benue State'
  },
  {
    id: 'school-uam-uhs',
    name: 'Federal University of Health Sciences, Otukpo',
    short_name: 'FUHSO',
    slug: 'federal-university-health-sciences-otukpo',
    campus_latitude: 7.1980,
    campus_longitude: 8.1320,
    city_state: 'Otukpo, Benue State'
  },
  {
    id: 'school-ummkar',
    name: 'University of Mkar',
    short_name: 'UMM',
    slug: 'university-of-mkar',
    campus_latitude: 7.3450,
    campus_longitude: 9.0450,
    city_state: 'Gboko, Benue State'
  },
  {
    id: 'school-benpoly',
    name: 'Benue State Polytechnic',
    short_name: 'BENPOLY',
    slug: 'benue-state-polytechnic',
    campus_latitude: 7.0540,
    campus_longitude: 8.0650,
    city_state: 'Ugbokolo, Benue State'
  },
  {
    id: 'school-fedpoly-wannune',
    name: 'Federal Polytechnic, Wannune',
    short_name: 'FEDPOWANNUNE',
    slug: 'federal-polytechnic-wannune',
    campus_latitude: 7.5650,
    campus_longitude: 8.8850,
    city_state: 'Wannune, Benue State'
  },

  // === BORNO STATE ===
  {
    id: 'school-unimaid',
    name: 'University of Maiduguri',
    short_name: 'UNIMAID',
    slug: 'university-of-maiduguri',
    campus_latitude: 11.8050,
    campus_longitude: 13.1970,
    city_state: 'Maiduguri, Borno State'
  },
  {
    id: 'school-bosu',
    name: 'Borno State University',
    short_name: 'BOSU',
    slug: 'borno-state-university',
    campus_latitude: 11.8460,
    campus_longitude: 13.1050,
    city_state: 'Maiduguri, Borno State'
  },
  {
    id: 'school-ramat-poly',
    name: 'Ramat Polytechnic, Maiduguri',
    short_name: 'RAMATPOLY',
    slug: 'ramat-polytechnic-maiduguri',
    campus_latitude: 11.8350,
    campus_longitude: 13.1450,
    city_state: 'Maiduguri, Borno State'
  },
  {
    id: 'school-fedpoly-monguno',
    name: 'Federal Polytechnic, Monguno',
    short_name: 'FEDPOMONGUNO',
    slug: 'federal-polytechnic-monguno',
    campus_latitude: 12.6700,
    campus_longitude: 13.6100,
    city_state: 'Monguno, Borno State'
  },

  // === CROSS RIVER STATE ===
  {
    id: 'school-unical',
    name: 'University of Calabar',
    short_name: 'UNICAL',
    slug: 'university-of-calabar',
    campus_latitude: 4.9525,
    campus_longitude: 8.3422,
    city_state: 'Calabar, Cross River State'
  },
  {
    id: 'school-unicross',
    name: 'University of Cross River State (CRUTECH)',
    short_name: 'UNICROSS',
    slug: 'university-of-cross-river-state',
    campus_latitude: 4.9295,
    campus_longitude: 8.3315,
    city_state: 'Calabar, Cross River State'
  },
  {
    id: 'school-arthur-jarvis',
    name: 'Arthur Jarvis University',
    short_name: 'AJU',
    slug: 'arthur-jarvis-university',
    campus_latitude: 5.1550,
    campus_longitude: 8.4350,
    city_state: 'Akpabuyo, Cross River State'
  },
  {
    id: 'school-fedpoly-ugep',
    name: 'Federal Polytechnic, Ugep',
    short_name: 'FEDPOUGEP',
    slug: 'federal-polytechnic-ugep',
    campus_latitude: 5.8050,
    campus_longitude: 8.0800,
    city_state: 'Ugep, Cross River State'
  },

  // === DELTA STATE ===
  {
    id: 'school-fupre',
    name: 'Federal University of Petroleum Resources',
    short_name: 'FUPRE',
    slug: 'federal-university-of-petroleum-resources',
    campus_latitude: 5.5735,
    campus_longitude: 5.8390,
    city_state: 'Effurun, Delta State'
  },
  {
    id: 'school-delsu',
    name: 'Delta State University, Abraka',
    short_name: 'DELSU',
    slug: 'delta-state-university-abraka',
    campus_latitude: 5.7924,
    campus_longitude: 6.1030,
    city_state: 'Abraka, Delta State'
  },
  {
    id: 'school-unidel',
    name: 'University of Delta, Agbor',
    short_name: 'UNIDEL',
    slug: 'university-of-delta-agbor',
    campus_latitude: 6.2560,
    campus_longitude: 6.1970,
    city_state: 'Agbor, Delta State'
  },
  {
    id: 'school-dsust',
    name: 'Delta State University of Science and Technology, Ozoro',
    short_name: 'DSUST',
    slug: 'delta-state-university-science-tech-ozoro',
    campus_latitude: 5.5450,
    campus_longitude: 6.2190,
    city_state: 'Ozoro, Delta State'
  },
  {
    id: 'school-dosc',
    name: 'Dennis Osadebay University',
    short_name: 'DOU',
    slug: 'dennis-osadebay-university',
    campus_latitude: 6.2080,
    campus_longitude: 6.6880,
    city_state: 'Asaba, Delta State'
  },
  {
    id: 'school-novena',
    name: 'Novena University',
    short_name: 'NOVENA',
    slug: 'novena-university',
    campus_latitude: 5.8250,
    campus_longitude: 6.2450,
    city_state: 'Ogume, Delta State'
  },
  {
    id: 'school-western-delta',
    name: 'Western Delta University',
    short_name: 'WDU',
    slug: 'western-delta-university',
    campus_latitude: 5.8450,
    campus_longitude: 5.6950,
    city_state: 'Oghara, Delta State'
  },
  {
    id: 'school-edwin-clark',
    name: 'Edwin Clark University',
    short_name: 'ECU',
    slug: 'edwin-clark-university',
    campus_latitude: 5.2950,
    campus_longitude: 5.9350,
    city_state: 'Kiagbodo, Delta State'
  },
  {
    id: 'school-fedpoly-orogun',
    name: 'Federal Polytechnic, Orogun',
    short_name: 'FEDPOOROGUN',
    slug: 'federal-polytechnic-orogun',
    campus_latitude: 5.6650,
    campus_longitude: 6.0850,
    city_state: 'Orogun, Delta State'
  },
  {
    id: 'school-dspg',
    name: 'Delta State Polytechnic, Ogwashi-Uku',
    short_name: 'DSPG',
    slug: 'delta-state-polytechnic-ogwashi-uku',
    campus_latitude: 6.1820,
    campus_longitude: 6.5250,
    city_state: 'Ogwashi-Uku, Delta State'
  },
  {
    id: 'school-dspo',
    name: 'Delta State Polytechnic, Otefe-Oghara',
    short_name: 'DSPO',
    slug: 'delta-state-polytechnic-otefe-oghara',
    campus_latitude: 5.9060,
    campus_longitude: 5.7160,
    city_state: 'Oghara, Delta State'
  },
  {
    id: 'school-pti',
    name: 'Petroleum Training Institute',
    short_name: 'PTI',
    slug: 'petroleum-training-institute-effurun',
    campus_latitude: 5.5680,
    campus_longitude: 5.7920,
    city_state: 'Effurun, Delta State'
  },

  // === EBONYI STATE ===
  {
    id: 'school-aefunai',
    name: 'Alex Ekwueme Federal University, Ndufu-Alike',
    short_name: 'AE-FUNAI',
    slug: 'alex-ekwueme-federal-university',
    campus_latitude: 6.1220,
    campus_longitude: 8.1510,
    city_state: 'Ikwo, Ebonyi State'
  },
  {
    id: 'school-ebsu',
    name: 'Ebonyi State University',
    short_name: 'EBSU',
    slug: 'ebonyi-state-university',
    campus_latitude: 6.3249,
    campus_longitude: 8.1137,
    city_state: 'Abakaliki, Ebonyi State'
  },
  {
    id: 'school-king-david',
    name: 'David Umahi Federal University of Health Sciences',
    short_name: 'DUFUHS',
    slug: 'david-umahi-federal-university-health-sciences',
    campus_latitude: 6.0380,
    campus_longitude: 7.7750,
    city_state: 'Uburu, Ebonyi State'
  },
  {
    id: 'school-akanu-ibiam',
    name: 'Akanu Ibiam Federal Polytechnic, Unwana',
    short_name: 'AIFPU',
    slug: 'akanu-ibiam-federal-polytechnic-unwana',
    campus_latitude: 5.7880,
    campus_longitude: 7.9370,
    city_state: 'Unwana, Ebonyi State'
  },

  // === EDO STATE ===
  {
    id: 'school-uniben',
    name: 'University of Benin',
    short_name: 'UNIBEN',
    slug: 'university-of-benin',
    campus_latitude: 6.3990,
    campus_longitude: 5.6140,
    city_state: 'Benin City, Edo State'
  },
  {
    id: 'school-aau',
    name: 'Ambrose Alli University',
    short_name: 'AAU',
    slug: 'ambrose-alli-university',
    campus_latitude: 6.7375,
    campus_longitude: 6.0850,
    city_state: 'Ekpoma, Edo State'
  },
  {
    id: 'school-edsu',
    name: 'Edo State University, Uzairue',
    short_name: 'EDSU',
    slug: 'edo-state-university-uzairue',
    campus_latitude: 7.0680,
    campus_longitude: 6.2680,
    city_state: 'Iyamho, Edo State'
  },
  {
    id: 'school-igbinedion',
    name: 'Igbinedion University, Okada',
    short_name: 'IUO',
    slug: 'igbinedion-university-okada',
    campus_latitude: 6.7310,
    campus_longitude: 5.3940,
    city_state: 'Okada, Edo State'
  },
  {
    id: 'school-benson-idahosa',
    name: 'Benson Idahosa University',
    short_name: 'BIU',
    slug: 'benson-idahosa-university',
    campus_latitude: 6.3060,
    campus_longitude: 5.6220,
    city_state: 'Benin City, Edo State'
  },
  {
    id: 'school-wellspring',
    name: 'Wellspring University',
    short_name: 'WELLSPRING',
    slug: 'wellspring-university',
    campus_latitude: 6.2800,
    campus_longitude: 5.6350,
    city_state: 'Benin City, Edo State'
  },
  {
    id: 'school-auchi-poly',
    name: 'Auchi Polytechnic',
    short_name: 'AUCHIPOLY',
    slug: 'auchi-polytechnic',
    campus_latitude: 7.0660,
    campus_longitude: 6.2630,
    city_state: 'Auchi, Edo State'
  },
  {
    id: 'school-edo-poly',
    name: 'Edo State Polytechnic, Usen',
    short_name: 'EDOPOLY',
    slug: 'edo-state-polytechnic-usen',
    campus_latitude: 6.7550,
    campus_longitude: 5.3450,
    city_state: 'Usen, Edo State'
  },

  // === EKITI STATE ===
  {
    id: 'school-fuoye',
    name: 'Federal University, Oye-Ekiti',
    short_name: 'FUOYE',
    slug: 'federal-university-oye-ekiti',
    campus_latitude: 7.7790,
    campus_longitude: 5.3150,
    city_state: 'Oye-Ekiti, Ekiti State'
  },
  {
    id: 'school-eksu',
    name: 'Ekiti State University',
    short_name: 'EKSU',
    slug: 'ekiti-state-university',
    campus_latitude: 7.7120,
    campus_longitude: 5.2520,
    city_state: 'Ado-Ekiti, Ekiti State'
  },
  {
    id: 'school-bouesti',
    name: 'Bamidele Olumilua University of Education, Science and Technology',
    short_name: 'BOUESTI',
    slug: 'bouesti-ikere',
    campus_latitude: 7.4950,
    campus_longitude: 5.2250,
    city_state: 'Ikere-Ekiti, Ekiti State'
  },
  {
    id: 'school-abuad',
    name: 'Afe Babalola University',
    short_name: 'ABUAD',
    slug: 'afe-babalola-university',
    campus_latitude: 7.6060,
    campus_longitude: 5.3060,
    city_state: 'Ado-Ekiti, Ekiti State'
  },
  {
    id: 'school-fedpoly-ado',
    name: 'Federal Polytechnic, Ado-Ekiti',
    short_name: 'FEDPOLYADO',
    slug: 'federal-polytechnic-ado-ekiti',
    campus_latitude: 7.5900,
    campus_longitude: 5.2970,
    city_state: 'Ado-Ekiti, Ekiti State'
  },

  // === ENUGU STATE ===
  {
    id: 'school-esut',
    name: 'Enugu State University of Science and Technology',
    short_name: 'ESUT',
    slug: 'esut-enugu',
    campus_latitude: 6.3060,
    campus_longitude: 7.5470,
    city_state: 'Agbani, Enugu State'
  },
  {
    id: 'school-caritas',
    name: 'Caritas University',
    short_name: 'CARITAS',
    slug: 'caritas-university',
    campus_latitude: 6.4620,
    campus_longitude: 7.5750,
    city_state: 'Amorji-Nike, Enugu State'
  },
  {
    id: 'school-godfrey-okoye',
    name: 'Godfrey Okoye University',
    short_name: 'GOUNI',
    slug: 'godfrey-okoye-university',
    campus_latitude: 6.4730,
    campus_longitude: 7.5480,
    city_state: 'Ugwuomu-Nike, Enugu State'
  },
  {
    id: 'school-coal-city',
    name: 'Coal City University',
    short_name: 'CCU',
    slug: 'coal-city-university',
    campus_latitude: 6.4450,
    campus_longitude: 7.5650,
    city_state: 'Enugu, Enugu State'
  },
  {
    id: 'school-imt-enugu',
    name: 'Institute of Management and Technology (IMT)',
    short_name: 'IMT',
    slug: 'imt-enugu',
    campus_latitude: 6.4530,
    campus_longitude: 7.5150,
    city_state: 'Enugu, Enugu State'
  },
  {
    id: 'school-fedpoly-ohodo',
    name: 'Federal Polytechnic, Ohodo',
    short_name: 'FEDPOOHODO',
    slug: 'federal-polytechnic-ohodo',
    campus_latitude: 6.7750,
    campus_longitude: 7.4250,
    city_state: 'Ohodo, Enugu State'
  },
  {
    id: 'school-enugu-poly',
    name: 'Enugu State Polytechnic, Iwollo',
    short_name: 'ESPOLY',
    slug: 'enugu-state-polytechnic-iwollo',
    campus_latitude: 6.4250,
    campus_longitude: 7.2650,
    city_state: 'Iwollo, Enugu State'
  },

  // === FCT ABUJA ===
  {
    id: 'school-uniabuja',
    name: 'University of Abuja',
    short_name: 'UNIABUJA',
    slug: 'university-of-abuja',
    campus_latitude: 8.9806,
    campus_longitude: 7.1806,
    city_state: 'Gwagwalada, FCT Abuja'
  },
  {
    id: 'school-noun',
    name: 'National Open University of Nigeria',
    short_name: 'NOUN',
    slug: 'national-open-university-of-nigeria',
    campus_latitude: 9.0120,
    campus_longitude: 7.4660,
    city_state: 'Jabi, FCT Abuja'
  },
  {
    id: 'school-nile',
    name: 'Nile University of Nigeria',
    short_name: 'NILE',
    slug: 'nile-university-of-nigeria',
    campus_latitude: 9.0170,
    campus_longitude: 7.4000,
    city_state: 'Jabi, FCT Abuja'
  },
  {
    id: 'school-baze',
    name: 'Baze University',
    short_name: 'BAZE',
    slug: 'baze-university-abuja',
    campus_latitude: 9.0070,
    campus_longitude: 7.4060,
    city_state: 'Kuchigoro, FCT Abuja'
  },
  {
    id: 'school-veritas',
    name: 'Veritas University',
    short_name: 'VERITAS',
    slug: 'veritas-university-abuja',
    campus_latitude: 9.2860,
    campus_longitude: 7.4080,
    city_state: 'Bwari, FCT Abuja'
  },
  {
    id: 'school-aust',
    name: 'African University of Science and Technology',
    short_name: 'AUST',
    slug: 'aust-abuja',
    campus_latitude: 8.9890,
    campus_longitude: 7.4340,
    city_state: 'Galadimawa, FCT Abuja'
  },
  {
    id: 'school-philomath',
    name: 'Philomath University',
    short_name: 'PHILOMATH',
    slug: 'philomath-university-abuja',
    campus_latitude: 8.8850,
    campus_longitude: 7.2150,
    city_state: 'Kuje, FCT Abuja'
  },
  {
    id: 'school-dorben',
    name: 'Dorben Polytechnic',
    short_name: 'DORBEN',
    slug: 'dorben-polytechnic-abuja',
    campus_latitude: 9.2150,
    campus_longitude: 7.3650,
    city_state: 'Garam, FCT Abuja'
  },

  // === GOMBE STATE ===
  {
    id: 'school-fukashere',
    name: 'Federal University of Kashere',
    short_name: 'FUKASHERE',
    slug: 'federal-university-of-kashere',
    campus_latitude: 9.8980,
    campus_longitude: 11.0080,
    city_state: 'Kashere, Gombe State'
  },
  {
    id: 'school-gsu',
    name: 'Gombe State University',
    short_name: 'GSU',
    slug: 'gombe-state-university',
    campus_latitude: 10.3050,
    campus_longitude: 11.1740,
    city_state: 'Gombe, Gombe State'
  },
  {
    id: 'school-fedpoly-kaltungo',
    name: 'Federal Polytechnic, Kaltungo',
    short_name: 'FEDPOKALTUNGO',
    slug: 'federal-polytechnic-kaltungo',
    campus_latitude: 9.8150,
    campus_longitude: 11.3100,
    city_state: 'Kaltungo, Gombe State'
  },
  {
    id: 'school-gombe-poly',
    name: 'Gombe State Polytechnic, Bajoga',
    short_name: 'GSPB',
    slug: 'gombe-state-polytechnic-bajoga',
    campus_latitude: 10.8550,
    campus_longitude: 11.4350,
    city_state: 'Bajoga, Gombe State'
  },

  // === IMO STATE ===
  {
    id: 'school-uaes',
    name: 'University of Agriculture and Environmental Sciences, Umuagwo',
    short_name: 'UAES',
    slug: 'uaes-umuagwo',
    campus_latitude: 5.3100,
    campus_longitude: 6.9420,
    city_state: 'Umuagwo, Imo State'
  },
  {
    id: 'school-ko-mbadiwe',
    name: 'Kingsley Ozumba Mbadiwe University',
    short_name: 'KOMU',
    slug: 'kingsley-ozumba-mbadiwe-university',
    campus_latitude: 5.8350,
    campus_longitude: 7.1250,
    city_state: 'Ideato, Imo State'
  },
  {
    id: 'school-hezekiah',
    name: 'Hezekiah University',
    short_name: 'UNIHEZ',
    slug: 'hezekiah-university',
    campus_latitude: 5.7150,
    campus_longitude: 7.1050,
    city_state: 'Umudi, Imo State'
  },
  {
    id: 'school-fedponek',
    name: 'Federal Polytechnic, Nekede',
    short_name: 'FEDPONEK',
    slug: 'federal-polytechnic-nekede',
    campus_latitude: 5.4420,
    campus_longitude: 7.0280,
    city_state: 'Nekede, Imo State'
  },
  {
    id: 'school-imopoly',
    name: 'Imo State Polytechnic',
    short_name: 'IMOPOLY',
    slug: 'imo-state-polytechnic',
    campus_latitude: 5.5650,
    campus_longitude: 6.9550,
    city_state: 'Omuma, Imo State'
  },

  // === JIGAWA STATE ===
  {
    id: 'school-fud',
    name: 'Federal University, Dutse',
    short_name: 'FUD',
    slug: 'federal-university-dutse',
    campus_latitude: 11.7120,
    campus_longitude: 9.3650,
    city_state: 'Dutse, Jigawa State'
  },
  {
    id: 'school-slu',
    name: 'Sule Lamido University',
    short_name: 'SLU',
    slug: 'sule-lamido-university',
    campus_latitude: 12.2280,
    campus_longitude: 9.9550,
    city_state: 'Kafin Hausa, Jigawa State'
  },
  {
    id: 'school-jigawa-poly',
    name: 'Jigawa State Polytechnic',
    short_name: 'JIGPOLY',
    slug: 'jigawa-state-polytechnic',
    campus_latitude: 11.7020,
    campus_longitude: 9.3450,
    city_state: 'Dutse, Jigawa State'
  },
  {
    id: 'school-hussaini-adamu',
    name: 'Hussaini Adamu Federal Polytechnic',
    short_name: 'HAFEDPOLY',
    slug: 'hussaini-adamu-federal-polytechnic',
    campus_latitude: 12.6480,
    campus_longitude: 8.4250,
    city_state: 'Kazaure, Jigawa State'
  },

  // === KADUNA STATE ===
  {
    id: 'school-abu-zaria',
    name: 'Ahmadu Bello University',
    short_name: 'ABU',
    slug: 'ahmadu-bello-university',
    campus_latitude: 11.1510,
    campus_longitude: 7.6540,
    city_state: 'Zaria, Kaduna State'
  },
  {
    id: 'school-nda',
    name: 'Nigerian Defence Academy',
    short_name: 'NDA',
    slug: 'nigerian-defence-academy',
    campus_latitude: 10.6060,
    campus_longitude: 7.3670,
    city_state: 'Kaduna, Kaduna State'
  },
  {
    id: 'school-kasu',
    name: 'Kaduna State University',
    short_name: 'KASU',
    slug: 'kaduna-state-university',
    campus_latitude: 10.5210,
    campus_longitude: 7.4500,
    city_state: 'Kaduna, Kaduna State'
  },
  {
    id: 'school-greenfield',
    name: 'Greenfield University',
    short_name: 'GFU',
    slug: 'greenfield-university-kaduna',
    campus_latitude: 10.3750,
    campus_longitude: 7.5150,
    city_state: 'Kaduna, Kaduna State'
  },
  {
    id: 'school-kadpoly',
    name: 'Kaduna Polytechnic',
    short_name: 'KADPOLY',
    slug: 'kaduna-polytechnic',
    campus_latitude: 10.5170,
    campus_longitude: 7.4050,
    city_state: 'Kaduna, Kaduna State'
  },
  {
    id: 'school-nuhu-bamalli',
    name: 'Nuhu Bamalli Polytechnic',
    short_name: 'NUBAPOLY',
    slug: 'nuhu-bamalli-polytechnic',
    campus_latitude: 11.0450,
    campus_longitude: 7.7050,
    city_state: 'Zaria, Kaduna State'
  },

  // === KANO STATE ===
  {
    id: 'school-buk',
    name: 'Bayero University, Kano',
    short_name: 'BUK',
    slug: 'bayero-university-kano',
    campus_latitude: 11.9760,
    campus_longitude: 8.4260,
    city_state: 'Kano, Kano State'
  },
  {
    id: 'school-adustech',
    name: 'Aliko Dangote University of Science and Technology, Wudil',
    short_name: 'ADUSTECH',
    slug: 'adustech-wudil',
    campus_latitude: 11.8050,
    campus_longitude: 8.8420,
    city_state: 'Wudil, Kano State'
  },
  {
    id: 'school-ymu',
    name: 'Yusuf Maitama Sule University',
    short_name: 'YUMSUK',
    slug: 'yusuf-maitama-sule-university',
    campus_latitude: 11.9950,
    campus_longitude: 8.4950,
    city_state: 'Kano, Kano State'
  },
  {
    id: 'school-skyline',
    name: 'Skyline University Nigeria',
    short_name: 'SUN',
    slug: 'skyline-university-nigeria',
    campus_latitude: 12.0050,
    campus_longitude: 8.5650,
    city_state: 'Kano, Kano State'
  },
  {
    id: 'school-kanopoly',
    name: 'Kano State Polytechnic',
    short_name: 'KANOPOLY',
    slug: 'kano-state-polytechnic',
    campus_latitude: 11.9880,
    campus_longitude: 8.5150,
    city_state: 'Kano, Kano State'
  },

  // === KATSINA STATE ===
  {
    id: 'school-fudma',
    name: 'Federal University, Dutsin-Ma',
    short_name: 'FUDMA',
    slug: 'federal-university-dutsin-ma',
    campus_latitude: 12.4550,
    campus_longitude: 7.4950,
    city_state: 'Dutsin-Ma, Katsina State'
  },
  {
    id: 'school-umyu',
    name: 'Umaru Musa Yar’adua University',
    short_name: 'UMYU',
    slug: 'umaru-musa-yaradua-university',
    campus_latitude: 12.8880,
    campus_longitude: 7.5750,
    city_state: 'Katsina, Katsina State'
  },
  {
    id: 'school-alqalam',
    name: 'Al-Qalam University, Katsina',
    short_name: 'AUK',
    slug: 'al-qalam-university-katsina',
    campus_latitude: 12.9550,
    campus_longitude: 7.5850,
    city_state: 'Katsina, Katsina State'
  },
  {
    id: 'school-fedpoly-daura',
    name: 'Federal Polytechnic, Daura',
    short_name: 'FEDPODAURA',
    slug: 'federal-polytechnic-daura',
    campus_latitude: 13.0350,
    campus_longitude: 8.3200,
    city_state: 'Daura, Katsina State'
  },
  {
    id: 'school-hukpoly',
    name: 'Hassan Usman Katsina Polytechnic',
    short_name: 'HUKPOLY',
    slug: 'hassan-usman-katsina-polytechnic',
    campus_latitude: 12.9780,
    campus_longitude: 7.6280,
    city_state: 'Katsina, Katsina State'
  },

  // === KEBBI STATE ===
  {
    id: 'school-fubk',
    name: 'Federal University, Birnin Kebbi',
    short_name: 'FUBK',
    slug: 'federal-university-birnin-kebbi',
    campus_latitude: 12.3750,
    campus_longitude: 4.1850,
    city_state: 'Birnin Kebbi, Kebbi State'
  },
  {
    id: 'school-ksusta',
    name: 'Kebbi State University of Science and Technology',
    short_name: 'KSUSTA',
    slug: 'ksusta-aliero',
    campus_latitude: 12.2850,
    campus_longitude: 4.4650,
    city_state: 'Aliero, Kebbi State'
  },
  {
    id: 'school-waziri-umaru',
    name: 'Waziri Umaru Federal Polytechnic',
    short_name: 'WUFPBK',
    slug: 'waziri-umaru-federal-polytechnic',
    campus_latitude: 12.4350,
    campus_longitude: 4.2150,
    city_state: 'Birnin Kebbi, Kebbi State'
  },

  // === KOGI STATE ===
  {
    id: 'school-fulokoja',
    name: 'Federal University, Lokoja',
    short_name: 'FULOKOJA',
    slug: 'federal-university-lokoja',
    campus_latitude: 7.8250,
    campus_longitude: 6.7350,
    city_state: 'Lokoja, Kogi State'
  },
  {
    id: 'school-paau',
    name: 'Prince Abubakar Audu University (KSU)',
    short_name: 'PAAU',
    slug: 'prince-abubakar-audu-university',
    campus_latitude: 7.4750,
    campus_longitude: 7.1850,
    city_state: 'Anyigba, Kogi State'
  },
  {
    id: 'school-custech',
    name: 'Confluence University of Science and Technology',
    short_name: 'CUSTECH',
    slug: 'confluence-university-osara',
    campus_latitude: 7.6850,
    campus_longitude: 6.4550,
    city_state: 'Osara, Kogi State'
  },
  {
    id: 'school-salem',
    name: 'Salem University',
    short_name: 'SALEM',
    slug: 'salem-university-lokoja',
    campus_latitude: 7.7550,
    campus_longitude: 6.7150,
    city_state: 'Lokoja, Kogi State'
  },
  {
    id: 'school-fedpoly-idah',
    name: 'Federal Polytechnic, Idah',
    short_name: 'FPI-IDAH',
    slug: 'federal-polytechnic-idah',
    campus_latitude: 7.1050,
    campus_longitude: 6.7450,
    city_state: 'Idah, Kogi State'
  },
  {
    id: 'school-kogipoly',
    name: 'Kogi State Polytechnic',
    short_name: 'KOGIPOLY',
    slug: 'kogi-state-polytechnic',
    campus_latitude: 7.8350,
    campus_longitude: 6.7250,
    city_state: 'Lokoja, Kogi State'
  },

  // === KWARA STATE ===
  {
    id: 'school-unilorin',
    name: 'University of Ilorin',
    short_name: 'UNILORIN',
    slug: 'university-of-ilorin',
    campus_latitude: 8.4810,
    campus_longitude: 4.6740,
    city_state: 'Ilorin, Kwara State'
  },
  {
    id: 'school-kwasu',
    name: 'Kwara State University',
    short_name: 'KWASU',
    slug: 'kwara-state-university',
    campus_latitude: 8.7160,
    campus_longitude: 4.4780,
    city_state: 'Malete, Kwara State'
  },
  {
    id: 'school-alhikmah',
    name: 'Al-Hikmah University',
    short_name: 'ALHIKMAH',
    slug: 'al-hikmah-university',
    campus_latitude: 8.4860,
    campus_longitude: 4.5080,
    city_state: 'Ilorin, Kwara State'
  },
  {
    id: 'school-landmark',
    name: 'Landmark University',
    short_name: 'LMU',
    slug: 'landmark-university',
    campus_latitude: 8.1230,
    campus_longitude: 5.0830,
    city_state: 'Omu-Aran, Kwara State'
  },
  {
    id: 'school-summit',
    name: 'Summit University, Offa',
    short_name: 'SUMMIT',
    slug: 'summit-university-offa',
    campus_latitude: 8.1480,
    campus_longitude: 4.7150,
    city_state: 'Offa, Kwara State'
  },
  {
    id: 'school-fedpoffa',
    name: 'Federal Polytechnic, Offa',
    short_name: 'FEDPOFFA',
    slug: 'federal-polytechnic-offa',
    campus_latitude: 8.1650,
    campus_longitude: 4.7050,
    city_state: 'Offa, Kwara State'
  },
  {
    id: 'school-kwarapoly',
    name: 'Kwara State Polytechnic',
    short_name: 'KWARAPOLY',
    slug: 'kwara-state-polytechnic',
    campus_latitude: 8.5350,
    campus_longitude: 4.6250,
    city_state: 'Ilorin, Kwara State'
  },

  // === LAGOS STATE ===
  {
    id: 'school-unilag',
    name: 'University of Lagos',
    short_name: 'UNILAG',
    slug: 'university-of-lagos',
    campus_latitude: 6.5158,
    campus_longitude: 3.3898,
    city_state: 'Akoka, Lagos State'
  },
  {
    id: 'school-lasu',
    name: 'Lagos State University',
    short_name: 'LASU',
    slug: 'lagos-state-university',
    campus_latitude: 6.4654,
    campus_longitude: 3.2007,
    city_state: 'Ojo, Lagos State'
  },
  {
    id: 'school-lasustech',
    name: 'Lagos State University of Science and Technology',
    short_name: 'LASUSTECH',
    slug: 'lasustech-ikorodu',
    campus_latitude: 6.6450,
    campus_longitude: 3.5150,
    city_state: 'Ikorodu, Lagos State'
  },
  {
    id: 'school-lasued',
    name: 'Lagos State University of Education',
    short_name: 'LASUED',
    slug: 'lasued-oto-ijanikin',
    campus_latitude: 6.4750,
    campus_longitude: 3.0950,
    city_state: 'Oto/Ijanikin, Lagos State'
  },
  {
    id: 'school-pau',
    name: 'Pan-Atlantic University',
    short_name: 'PAU',
    slug: 'pan-atlantic-university',
    campus_latitude: 6.4870,
    campus_longitude: 3.8540,
    city_state: 'Ibeju-Lekki, Lagos State'
  },
  {
    id: 'school-caleb',
    name: 'Caleb University',
    short_name: 'CALEB',
    slug: 'caleb-university',
    campus_latitude: 6.6780,
    campus_longitude: 3.6050,
    city_state: 'Imota, Lagos State'
  },
  {
    id: 'school-anchor',
    name: 'Anchor University',
    short_name: 'AUL',
    slug: 'anchor-university-lagos',
    campus_latitude: 6.5980,
    campus_longitude: 3.2350,
    city_state: 'Ayobo, Lagos State'
  },
  {
    id: 'school-yabatech',
    name: 'Yaba College of Technology',
    short_name: 'YABATECH',
    slug: 'yaba-college-of-technology',
    campus_latitude: 6.5170,
    campus_longitude: 3.3740,
    city_state: 'Yaba, Lagos State'
  },
  {
    id: 'school-lagoscitypoly',
    name: 'Lagos City Polytechnic',
    short_name: 'LCP',
    slug: 'lagos-city-polytechnic',
    campus_latitude: 6.5980,
    campus_longitude: 3.3480,
    city_state: 'Ikeja, Lagos State'
  },

  // === NASARAWA STATE ===
  {
    id: 'school-fulafia',
    name: 'Federal University of Lafia',
    short_name: 'FULAFIA',
    slug: 'federal-university-of-lafia',
    campus_latitude: 8.4850,
    campus_longitude: 8.5550,
    city_state: 'Lafia, Nasarawa State'
  },
  {
    id: 'school-nsuk',
    name: 'Nasarawa State University, Keffi',
    short_name: 'NSUK',
    slug: 'nasarawa-state-university-keffi',
    campus_latitude: 8.8470,
    campus_longitude: 7.8920,
    city_state: 'Keffi, Nasarawa State'
  },
  {
    id: 'school-bingham',
    name: 'Bingham University',
    short_name: 'BINGHAM',
    slug: 'bingham-university',
    campus_latitude: 8.9580,
    campus_longitude: 7.6980,
    city_state: 'Karu, Nasarawa State'
  },
  {
    id: 'school-fedpoly-nasarawa',
    name: 'Federal Polytechnic, Nasarawa',
    short_name: 'FEDPONAS',
    slug: 'federal-polytechnic-nasarawa',
    campus_latitude: 8.5450,
    campus_longitude: 7.7150,
    city_state: 'Nasarawa, Nasarawa State'
  },
  {
    id: 'school-imapoly',
    name: 'Isa Mustapha Agwai I Polytechnic',
    short_name: 'IMAPOLY',
    slug: 'isa-mustapha-agwai-polytechnic',
    campus_latitude: 8.5150,
    campus_longitude: 8.5250,
    city_state: 'Lafia, Nasarawa State'
  },

  // === NIGER STATE ===
  {
    id: 'school-futminna',
    name: 'Federal University of Technology, Minna',
    short_name: 'FUTMINNA',
    slug: 'fut-minna',
    campus_latitude: 9.5340,
    campus_longitude: 6.4530,
    city_state: 'Minna, Niger State'
  },
  {
    id: 'school-ibbul',
    name: 'Ibrahim Badamasi Babangida University',
    short_name: 'IBBUL',
    slug: 'ibbul-lapai',
    campus_latitude: 9.0650,
    campus_longitude: 6.5750,
    city_state: 'Lapai, Niger State'
  },
  {
    id: 'school-fedpoly-bida',
    name: 'Federal Polytechnic, Bida',
    short_name: 'FEDPOBIDA',
    slug: 'federal-polytechnic-bida',
    campus_latitude: 9.0550,
    campus_longitude: 6.0150,
    city_state: 'Bida, Niger State'
  },
  {
    id: 'school-nigerpoly',
    name: 'Niger State Polytechnic, Zungeru',
    short_name: 'NIGERPOLY',
    slug: 'niger-state-polytechnic-zungeru',
    campus_latitude: 9.8150,
    campus_longitude: 6.1550,
    city_state: 'Zungeru, Niger State'
  },

  // === OGUN STATE ===
  {
    id: 'school-funaab',
    name: 'Federal University of Agriculture, Abeokuta',
    short_name: 'FUNAAB',
    slug: 'funaab-abeokuta',
    campus_latitude: 7.2290,
    campus_longitude: 3.4380,
    city_state: 'Abeokuta, Ogun State'
  },
  {
    id: 'school-oou',
    name: 'Olabisi Onabanjo University',
    short_name: 'OOU',
    slug: 'olabisi-onabanjo-university',
    campus_latitude: 6.9150,
    campus_longitude: 3.8830,
    city_state: 'Ago-Iwoye, Ogun State'
  },
  {
    id: 'school-tasued',
    name: 'Tai Solarin University of Education',
    short_name: 'TASUED',
    slug: 'tai-solarin-university-of-education',
    campus_latitude: 6.7980,
    campus_longitude: 3.9160,
    city_state: 'Ijagun, Ogun State'
  },
  {
    id: 'school-covenant',
    name: 'Covenant University',
    short_name: 'CU',
    slug: 'covenant-university',
    campus_latitude: 6.6718,
    campus_longitude: 3.1581,
    city_state: 'Ota, Ogun State'
  },
  {
    id: 'school-babcock',
    name: 'Babcock University',
    short_name: 'BABCOCK',
    slug: 'babcock-university',
    campus_latitude: 6.8930,
    campus_longitude: 3.7190,
    city_state: 'Ilishan-Remo, Ogun State'
  },
  {
    id: 'school-bells',
    name: 'Bells University of Technology',
    short_name: 'BELLSTECH',
    slug: 'bells-university-of-technology',
    campus_latitude: 6.6850,
    campus_longitude: 3.1750,
    city_state: 'Ota, Ogun State'
  },
  {
    id: 'school-crawford',
    name: 'Crawford University',
    short_name: 'CRAWFORD',
    slug: 'crawford-university',
    campus_latitude: 6.5950,
    campus_longitude: 3.0950,
    city_state: 'Igbesa, Ogun State'
  },
  {
    id: 'school-crescent',
    name: 'Crescent University',
    short_name: 'CRESCENT',
    slug: 'crescent-university-abeokuta',
    campus_latitude: 7.1850,
    campus_longitude: 3.3150,
    city_state: 'Abeokuta, Ogun State'
  },
  {
    id: 'school-mt-top',
    name: 'Mountain Top University',
    short_name: 'MTU',
    slug: 'mountain-top-university',
    campus_latitude: 6.7950,
    campus_longitude: 3.4150,
    city_state: 'Makogi Oba, Ogun State'
  },
  {
    id: 'school-chrisland',
    name: 'Chrisland University',
    short_name: 'CHRISLAND',
    slug: 'chrisland-university',
    campus_latitude: 7.1350,
    campus_longitude: 3.3550,
    city_state: 'Abeokuta, Ogun State'
  },
  {
    id: 'school-fedpoly-ilaro',
    name: 'Federal Polytechnic, Ilaro',
    short_name: 'FPI-ILARO',
    slug: 'federal-polytechnic-ilaro',
    campus_latitude: 6.8930,
    campus_longitude: 2.9870,
    city_state: 'Ilaro, Ogun State'
  },
  {
    id: 'school-mapoly',
    name: 'Moshood Abiola Polytechnic',
    short_name: 'MAPOLY',
    slug: 'moshood-abiola-polytechnic',
    campus_latitude: 7.1050,
    campus_longitude: 3.3290,
    city_state: 'Abeokuta, Ogun State'
  },
  {
    id: 'school-ogitech',
    name: 'Ogun State Institute of Technology, Igbesa',
    short_name: 'OGITECH',
    slug: 'ogitech-igbesa',
    campus_latitude: 6.5350,
    campus_longitude: 3.1350,
    city_state: 'Igbesa, Ogun State'
  },

  // === ONDO STATE ===
  {
    id: 'school-futa',
    name: 'Federal University of Technology, Akure',
    short_name: 'FUTA',
    slug: 'fut-akure',
    campus_latitude: 7.3040,
    campus_longitude: 5.1360,
    city_state: 'Akure, Ondo State'
  },
  {
    id: 'school-aaua',
    name: 'Adekunle Ajasin University',
    short_name: 'AAUA',
    slug: 'adekunle-ajasin-university',
    campus_latitude: 7.4790,
    campus_longitude: 5.7360,
    city_state: 'Akungba-Akoko, Ondo State'
  },
  {
    id: 'school-oaustech',
    name: 'Olusegun Agagu University of Science and Technology',
    short_name: 'OAUSTECH',
    slug: 'oaustech-okitipupa',
    campus_latitude: 6.4650,
    campus_longitude: 4.7650,
    city_state: 'Okitipupa, Ondo State'
  },
  {
    id: 'school-unimed',
    name: 'University of Medical Sciences, Ondo',
    short_name: 'UNIMED',
    slug: 'unimed-ondo',
    campus_latitude: 7.0950,
    campus_longitude: 4.8250,
    city_state: 'Ondo, Ondo State'
  },
  {
    id: 'school-elizade',
    name: 'Elizade University',
    short_name: 'ELIZADE',
    slug: 'elizade-university',
    campus_latitude: 7.3650,
    campus_longitude: 5.1050,
    city_state: 'Ilara-Mokin, Ondo State'
  },
  {
    id: 'school-achievers',
    name: 'Achievers University, Owo',
    short_name: 'AUO',
    slug: 'achievers-university-owo',
    campus_latitude: 7.2150,
    campus_longitude: 5.5850,
    city_state: 'Owo, Ondo State'
  },
  {
    id: 'school-wesley',
    name: 'Wesley University, Ondo',
    short_name: 'WESLEY',
    slug: 'wesley-university-ondo',
    campus_latitude: 7.0850,
    campus_longitude: 4.8450,
    city_state: 'Ondo, Ondo State'
  },
  {
    id: 'school-fedpoly-ileoluji',
    name: 'Federal Polytechnic, Ile-Oluji',
    short_name: 'FEDPOLEL',
    slug: 'federal-polytechnic-ile-oluji',
    campus_latitude: 7.2050,
    campus_longitude: 4.8650,
    city_state: 'Ile-Oluji, Ondo State'
  },
  {
    id: 'school-rugipo',
    name: 'Rufus Giwa Polytechnic',
    short_name: 'RUGIPO',
    slug: 'rufus-giwa-polytechnic',
    campus_latitude: 7.1950,
    campus_longitude: 5.5750,
    city_state: 'Owo, Ondo State'
  },

  // === OSUN STATE ===
  {
    id: 'school-oau',
    name: 'Obafemi Awolowo University',
    short_name: 'OAU',
    slug: 'obafemi-awolowo-university',
    campus_latitude: 7.5175,
    campus_longitude: 4.5270,
    city_state: 'Ile-Ife, Osun State'
  },
  {
    id: 'school-uniosun',
    name: 'Osun State University',
    short_name: 'UNIOSUN',
    slug: 'osun-state-university',
    campus_latitude: 7.7610,
    campus_longitude: 4.6010,
    city_state: 'Osogbo, Osun State'
  },
  {
    id: 'school-unilesa',
    name: 'University of Ilesa',
    short_name: 'UNILESA',
    slug: 'university-of-ilesa',
    campus_latitude: 7.6280,
    campus_longitude: 4.7150,
    city_state: 'Ilesa, Osun State'
  },
  {
    id: 'school-redeemers',
    name: 'Redeemer’s University',
    short_name: 'RUN',
    slug: 'redeemers-university',
    campus_latitude: 7.6760,
    campus_longitude: 4.4590,
    city_state: 'Ede, Osun State'
  },
  {
    id: 'school-bowen',
    name: 'Bowen University',
    short_name: 'BOWEN',
    slug: 'bowen-university',
    campus_latitude: 7.6230,
    campus_longitude: 4.1920,
    city_state: 'Iwo, Osun State'
  },
  {
    id: 'school-fountain',
    name: 'Fountain University',
    short_name: 'FUO',
    slug: 'fountain-university-osogbo',
    campus_latitude: 7.7450,
    campus_longitude: 4.5550,
    city_state: 'Osogbo, Osun State'
  },
  {
    id: 'school-adeleke',
    name: 'Adeleke University',
    short_name: 'AU-EDE',
    slug: 'adeleke-university',
    campus_latitude: 7.7280,
    campus_longitude: 4.4420,
    city_state: 'Ede, Osun State'
  },
  {
    id: 'school-joseph-ayo',
    name: 'Joseph Ayo Babalola University',
    short_name: 'JABU',
    slug: 'joseph-ayo-babalola-university',
    campus_latitude: 7.4150,
    campus_longitude: 4.9550,
    city_state: 'Ikeji-Arakeji, Osun State'
  },
  {
    id: 'school-fedpoly-ede',
    name: 'Federal Polytechnic, Ede',
    short_name: 'FEDPOLYEDE',
    slug: 'federal-polytechnic-ede',
    campus_latitude: 7.7340,
    campus_longitude: 4.4250,
    city_state: 'Ede, Osun State'
  },
  {
    id: 'school-ospoly',
    name: 'Osun State Polytechnic, Iree',
    short_name: 'OSPOLY',
    slug: 'osun-state-polytechnic-iree',
    campus_latitude: 7.9150,
    campus_longitude: 4.7150,
    city_state: 'Iree, Osun State'
  },

  // === OYO STATE ===
  {
    id: 'school-ui',
    name: 'University of Ibadan',
    short_name: 'UI',
    slug: 'university-of-ibadan',
    campus_latitude: 7.4443,
    campus_longitude: 3.8995,
    city_state: 'Ibadan, Oyo State'
  },
  {
    id: 'school-lautech',
    name: 'Ladoke Akintola University of Technology',
    short_name: 'LAUTECH',
    slug: 'lautech-ogbomoso',
    campus_latitude: 8.1700,
    campus_longitude: 4.2650,
    city_state: 'Ogbomoso, Oyo State'
  },
  {
    id: 'school-techu',
    name: 'First Technical University, Ibadan',
    short_name: 'TECH-U',
    slug: 'first-technical-university-ibadan',
    campus_latitude: 7.3150,
    campus_longitude: 3.8850,
    city_state: 'Ibadan, Oyo State'
  },
  {
    id: 'school-lead-city',
    name: 'Lead City University',
    short_name: 'LCU',
    slug: 'lead-city-university',
    campus_latitude: 7.3260,
    campus_longitude: 3.8760,
    city_state: 'Ibadan, Oyo State'
  },
  {
    id: 'school-ajayi-crowther',
    name: 'Ajayi Crowther University',
    short_name: 'ACU',
    slug: 'ajayi-crowther-university',
    campus_latitude: 7.8520,
    campus_longitude: 3.9480,
    city_state: 'Oyo, Oyo State'
  },
  {
    id: 'school-kdu',
    name: 'KolaDaisi University',
    short_name: 'KDU',
    slug: 'koladaisi-university',
    campus_latitude: 7.5650,
    campus_longitude: 3.9150,
    city_state: 'Ibadan, Oyo State'
  },
  {
    id: 'school-polyibadan',
    name: 'The Polytechnic, Ibadan',
    short_name: 'POLYIBADAN',
    slug: 'the-polytechnic-ibadan',
    campus_latitude: 7.4340,
    campus_longitude: 3.8850,
    city_state: 'Ibadan, Oyo State'
  },
  {
    id: 'school-fedpoly-ayede',
    name: 'Federal Polytechnic, Ayede',
    short_name: 'FEDPOAYEDE',
    slug: 'federal-polytechnic-ayede',
    campus_latitude: 8.2150,
    campus_longitude: 4.1850,
    city_state: 'Ayede, Oyo State'
  },
  {
    id: 'school-adpol',
    name: 'Adeseun Ogundoyin Polytechnic, Eruwa',
    short_name: 'AOPE',
    slug: 'adeseun-ogundoyin-polytechnic',
    campus_latitude: 7.5450,
    campus_longitude: 3.4150,
    city_state: 'Eruwa, Oyo State'
  },

  // === PLATEAU STATE ===
  {
    id: 'school-unijos',
    name: 'University of Jos',
    short_name: 'UNIJOS',
    slug: 'university-of-jos',
    campus_latitude: 9.9490,
    campus_longitude: 8.8900,
    city_state: 'Jos, Plateau State'
  },
  {
    id: 'school-plasu',
    name: 'Plateau State University',
    short_name: 'PLASU',
    slug: 'plateau-state-university',
    campus_latitude: 9.3350,
    campus_longitude: 9.0050,
    city_state: 'Bokkos, Plateau State'
  },
  {
    id: 'school-plapoly',
    name: 'Plateau State Polytechnic',
    short_name: 'PLAPOLY',
    slug: 'plateau-state-polytechnic',
    campus_latitude: 9.5450,
    campus_longitude: 8.8950,
    city_state: 'Barkin Ladi, Plateau State'
  },
  {
    id: 'school-fedpoly-nyak',
    name: 'Federal Polytechnic, Nyak',
    short_name: 'FEDPONYAK',
    slug: 'federal-polytechnic-nyak',
    campus_latitude: 8.8850,
    campus_longitude: 9.4550,
    city_state: 'Shendam, Plateau State'
  },

  // === RIVERS STATE ===
  {
    id: 'school-uniport',
    name: 'University of Port Harcourt',
    short_name: 'UNIPORT',
    slug: 'university-of-port-harcourt',
    campus_latitude: 4.9020,
    campus_longitude: 6.9240,
    city_state: 'Choba, Rivers State'
  },
  {
    id: 'school-rsu',
    name: 'Rivers State University',
    short_name: 'RSU',
    slug: 'rivers-state-university',
    campus_latitude: 4.7980,
    campus_longitude: 6.9820,
    city_state: 'Port Harcourt, Rivers State'
  },
  {
    id: 'school-iaue',
    name: 'Ignatius Ajuru University of Education',
    short_name: 'IAUE',
    slug: 'ignatius-ajuru-university',
    campus_latitude: 4.8050,
    campus_longitude: 6.9350,
    city_state: 'Rumuolumeni, Rivers State'
  },
  {
    id: 'school-pamo',
    name: 'PAMO University of Medical Sciences',
    short_name: 'PUMS',
    slug: 'pamo-university-of-medical-sciences',
    campus_latitude: 4.8350,
    campus_longitude: 7.0850,
    city_state: 'Port Harcourt, Rivers State'
  },
  {
    id: 'school-ken-saro-wiwa',
    name: 'Kenule Beeson Saro-Wiwa Polytechnic',
    short_name: 'KENPOLY',
    slug: 'ken-saro-wiwa-polytechnic',
    campus_latitude: 4.6750,
    campus_longitude: 7.3650,
    city_state: 'Bori, Rivers State'
  },
  {
    id: 'school-capt-elechi',
    name: 'Captain Elechi Amadi Polytechnic',
    short_name: 'CEAPOLY',
    slug: 'captain-elechi-amadi-polytechnic',
    campus_latitude: 4.8550,
    campus_longitude: 6.9950,
    city_state: 'Rumuola, Rivers State'
  },
  {
    id: 'school-fedpoly-bonny',
    name: 'Federal Polytechnic of Oil and Gas, Bonny',
    short_name: 'FPOG-BONNY',
    slug: 'federal-polytechnic-oil-gas-bonny',
    campus_latitude: 4.4350,
    campus_longitude: 7.1750,
    city_state: 'Bonny, Rivers State'
  },

  // === SOKOTO STATE ===
  {
    id: 'school-udusok',
    name: 'Usmanu Danfodiyo University',
    short_name: 'UDUSOK',
    slug: 'usmanu-danfodiyo-university',
    campus_latitude: 13.1280,
    campus_longitude: 5.2050,
    city_state: 'Sokoto, Sokoto State'
  },
  {
    id: 'school-ssu',
    name: 'Sokoto State University',
    short_name: 'SSU',
    slug: 'sokoto-state-university',
    campus_latitude: 12.9750,
    campus_longitude: 5.2350,
    city_state: 'Sokoto, Sokoto State'
  },
  {
    id: 'school-umaru-ali',
    name: 'Umaru Ali Shinkafi Polytechnic',
    short_name: 'UASPOLY',
    slug: 'umaru-ali-shinkafi-polytechnic',
    campus_latitude: 13.0450,
    campus_longitude: 5.2150,
    city_state: 'Sokoto, Sokoto State'
  },

  // === TARABA STATE ===
  {
    id: 'school-fuwukari',
    name: 'Federal University, Wukari',
    short_name: 'FUWUKARI',
    slug: 'federal-university-wukari',
    campus_latitude: 7.8450,
    campus_longitude: 9.7750,
    city_state: 'Wukari, Taraba State'
  },
  {
    id: 'school-tsuniversity',
    name: 'Taraba State University',
    short_name: 'TSU',
    slug: 'taraba-state-university',
    campus_latitude: 8.8950,
    campus_longitude: 11.3150,
    city_state: 'Jalingo, Taraba State'
  },
  {
    id: 'school-fedpoly-bali',
    name: 'Federal Polytechnic, Bali',
    short_name: 'FEDPOBALI',
    slug: 'federal-polytechnic-bali',
    campus_latitude: 7.8550,
    campus_longitude: 10.9750,
    city_state: 'Bali, Taraba State'
  },
  {
    id: 'school-tarabapoly',
    name: 'Taraba State Polytechnic, Suntai',
    short_name: 'TARABAPOLY',
    slug: 'taraba-state-polytechnic',
    campus_latitude: 8.8650,
    campus_longitude: 11.3550,
    city_state: 'Jalingo, Taraba State'
  },

  // === YOBE STATE ===
  {
    id: 'school-fugashua',
    name: 'Federal University, Gashua',
    short_name: 'FUGASHUA',
    slug: 'federal-university-gashua',
    campus_latitude: 12.8750,
    campus_longitude: 11.0450,
    city_state: 'Gashua, Yobe State'
  },
  {
    id: 'school-ysu',
    name: 'Yobe State University',
    short_name: 'YSU',
    slug: 'yobe-state-university',
    campus_latitude: 11.6750,
    campus_longitude: 11.9550,
    city_state: 'Damaturu, Yobe State'
  },
  {
    id: 'school-fedpoly-damaturu',
    name: 'Federal Polytechnic, Damaturu',
    short_name: 'FEDPODAM',
    slug: 'federal-polytechnic-damaturu',
    campus_latitude: 11.7350,
    campus_longitude: 11.9650,
    city_state: 'Damaturu, Yobe State'
  },
  {
    id: 'school-mai-idris',
    name: 'Mai Idris Alooma Polytechnic',
    short_name: 'MIAPOLY',
    slug: 'mai-idris-alooma-polytechnic',
    campus_latitude: 12.8150,
    campus_longitude: 11.9250,
    city_state: 'Geidam, Yobe State'
  },

  // === ZAMFARA STATE ===
  {
    id: 'school-fugus',
    name: 'Federal University, Gusau',
    short_name: 'FUGUS',
    slug: 'federal-university-gusau',
    campus_latitude: 12.1250,
    campus_longitude: 6.7750,
    city_state: 'Gusau, Zamfara State'
  },
  {
    id: 'school-zamsut',
    name: 'Zamfara State University',
    short_name: 'ZAMSUT',
    slug: 'zamfara-state-university',
    campus_latitude: 12.5650,
    campus_longitude: 6.0650,
    city_state: 'Talata Mafara, Zamfara State'
  },
  {
    id: 'school-fedpoly-namoda',
    name: 'Federal Polytechnic, Kaura Namoda',
    short_name: 'FEDPONAM',
    slug: 'federal-polytechnic-kaura-namoda',
    campus_latitude: 12.5950,
    campus_longitude: 6.5850,
    city_state: 'Kaura Namoda, Zamfara State'
  },
  {
    id: 'school-abdu-gusau',
    name: 'Abdu Gusau Polytechnic',
    short_name: 'AGP',
    slug: 'abdu-gusau-polytechnic',
    campus_latitude: 12.5750,
    campus_longitude: 6.0750,
    city_state: 'Talata Mafara, Zamfara State'
  }
];

const now = new Date().toISOString();

export const INITIAL_SCHOOLS: School[] = RAW_NIGERIAN_SCHOOLS.map((school) => ({
  ...school,
  is_active: true,
  created_at: now,
  updated_at: now
}));
