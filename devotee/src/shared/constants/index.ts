/**
 * Azhagan Murugan Temple — shared constants.
 * Mirrored byte-for-byte between devotee/src/shared and admin/src/shared.
 */

import type { Camera, SevaDefinition, Zone } from '../types';

/* ------------------------------------------------------------ Temple info */

export const TEMPLE = {
  name: 'Azhagan Murugan Temple',
  nameTA: 'அழகன் முருகன் திருக்கோயில்',
  nameHI: 'अझगन मुरुगन मंदिर',
  tagline: 'Hosur Hilltop Abode of Lord Muruga',
  taglineTA: 'ஓசூர் மலைமேல் முருகப்பெருமான் திருத்தலம்',
  address: {
    line1: 'Opposite the New Municipality, Bagalur Road',
    line2: 'Thillai Nagar, Hosur',
    district: 'Krishnagiri',
    state: 'Tamil Nadu',
    pincode: '635109',
    country: 'India',
  },
  coordinates: { lat: 12.757917, lng: 77.8411693 },
  mapsUrl:
    'https://www.google.com/maps/search/azhagan+murugar+Azhagan+Malai+Murugan+Temple+Hosur/@12.757917,77.8411693,87126m/data=!3m1!1e3?entry=ttu&g_ep=EgoyMDI2MTIwMi4wIKXMDSoASAFQAw%3D%3D',
  phone: '+91 97890 45678',
  altPhone: '+91 94430 12345',
  email: 'info@azhaganmurugan.org',
  statueHeightFt: 92,
  statueConsecration: new Date('2025-06-08'),
  kumbhabhishekam: new Date('2025-11-03'),
  constructionBudgetCr: 4,
  distanceFromBangaloreKm: 33,
  timings: {
    morning: { open: '04:00', close: '13:30' },
    evening: { open: '15:30', close: '21:00' },
    abhishekam: '11:30',
    deeparadhanai: '6:30 PM',
  },
} as const;

export const DRESS_CODE = [
  { en: 'Traditional attire is preferred — veshti/dhoti or saree', ta: 'பாரம்பரிய உடை விரும்பத்தக்கது — வேட்டி அல்லது புடவை' },
  { en: 'Shoulders and knees must be covered', ta: 'தோள்களும் முழங்கால்களும் மறைக்கப்பட வேண்டும்' },
  { en: 'Footwear to be left at the designated stand', ta: 'காலணிகளை குறிப்பிட்ட இடத்தில் விட வேண்டும்' },
  { en: 'No shorts, sleeveless tops or short skirts inside the prakaram', ta: 'பிராகாரத்தினுள் ஷார்ட்ஸ், கைஇல்லா உடைகள் அனுமதி இல்லை' },
];

export const TEMPLE_RULES = [
  { en: 'Photography is not permitted inside the sanctum', ta: 'கர்ப்பகிரகத்தினுள் புகைப்படம் எடுக்க அனுமதி இல்லை' },
  { en: 'Please maintain silence in the queue corridor', ta: 'வரிசை நடைபாதையில் அமைதி காக்கவும்' },
  { en: 'Mobile phones on silent mode', ta: 'கைபேசிகளை அமைதி நிலையில் வைக்கவும்' },
  { en: 'Do not carry prohibited items up the hill steps', ta: 'மலைப்படிகளில் தடைசெய்யப்பட்ட பொருட்களை எடுத்துச் செல்ல வேண்டாம்' },
  { en: 'Senior citizens and differently-abled may use the priority queue', ta: 'மூத்த குடிமக்களும் மாற்றுத்திறனாளிகளும் முன்னுரிமை வரிசையைப் பயன்படுத்தலாம்' },
];

/* ---------------------------------------------------------------- Deities */

export const DEITIES = [
  {
    id: 'muruga',
    name: 'Lord Muruga',
    nameTA: 'முருகப்பெருமான்',
    nameHI: 'भगवान मुरुगन',
    role: 'Presiding Deity',
    roleTA: 'மூலவர்',
    description:
      'The 92-foot statue of Lord Muruga crowns the hill and is visible from across Hosur. Consecrated on 8 June 2025, it is among the tallest Murugan statues in the world.',
    descriptionTA:
      '92 அடி உயர முருகப்பெருமான் சிலை மலையுச்சியில் அமைந்து ஓசூர் முழுவதும் தெரிகிறது. 8 ஜூன் 2025 அன்று பிரதிஷ்டை செய்யப்பட்டது.',
    isPrimary: true,
  },
  {
    id: 'saneeswaran',
    name: 'Saneeswaran',
    nameTA: 'சனீஸ்வரன்',
    nameHI: 'शनीश्वर',
    role: 'Dedicated Sannadhi',
    roleTA: 'தனி சன்னதி',
    description:
      'A large dedicated sannadhi for Saneeswaran draws devotees every Saturday, especially during Sani Peyarchi.',
    descriptionTA:
      'சனீஸ்வரருக்கு தனி பெரிய சன்னதி உள்ளது. சனிக்கிழமைகளில் ஏராளமான பக்தர்கள் வருகை தருகின்றனர்.',
    isPrimary: false,
  },
  {
    id: 'vinayagar',
    name: 'Vinayagar',
    nameTA: 'விநாயகர்',
    nameHI: 'विनायक',
    role: 'First Worship',
    roleTA: 'முதல் வழிபாடு',
    description: 'Worshipped first by every devotee entering the temple, at the foot of the hill steps.',
    descriptionTA: 'மலைப்படிகளின் அடிவாரத்தில் அமைந்துள்ளார். ஒவ்வொரு பக்தரும் முதலில் வழிபடுகின்றனர்.',
    isPrimary: false,
  },
  {
    id: 'guru',
    name: 'Guru Bhagavan',
    nameTA: 'குரு பகவான்',
    nameHI: 'गुरु भगवान',
    role: 'Navagraha',
    roleTA: 'நவகிரகம்',
    description: 'Guru sannadhi, visited especially on Thursdays for blessings in learning and marriage.',
    descriptionTA: 'வியாழக்கிழமைகளில் கல்வி மற்றும் திருமண வரம் வேண்டி வழிபடப்படுகிறார்.',
    isPrimary: false,
  },
  {
    id: 'sivan',
    name: 'Sivan',
    nameTA: 'சிவன்',
    nameHI: 'शिव',
    role: 'Parivara Devata',
    roleTA: 'பரிவார தேவதை',
    description: 'Shiva shrine within the prakaram, with special abhishekam on Somawara and Maha Shivaratri.',
    descriptionTA: 'பிராகாரத்தில் அமைந்த சிவன் சன்னதி. சோமவாரம் மற்றும் மகா சிவராத்திரியில் சிறப்பு அபிஷேகம்.',
    isPrimary: false,
  },
  {
    id: 'dhurgai',
    name: 'Dhurgai Amman',
    nameTA: 'துர்க்கை அம்மன்',
    nameHI: 'दुर्गा माता',
    role: 'Parivara Devata',
    roleTA: 'பரிவார தேவதை',
    description: 'Dhurgai shrine facing north, worshipped on Fridays and during Navaratri.',
    descriptionTA: 'வடக்கு நோக்கிய துர்க்கை சன்னதி. வெள்ளிக்கிழமைகளிலும் நவராத்திரியிலும் வழிபடப்படுகிறது.',
    isPrimary: false,
  },
  {
    id: 'naga-devis',
    name: 'Naga Devis',
    nameTA: 'நாக தேவிகள்',
    nameHI: 'नाग देवी',
    role: 'Parivara Devata',
    roleTA: 'பரிவார தேவதை',
    description: 'Naga shrines under the sacred tree, worshipped for progeny and relief from Naga dosham.',
    descriptionTA: 'ஸ்தல விருட்சத்தின் கீழ் நாக சன்னதிகள். நாக தோஷ நிவர்த்திக்காக வழிபடப்படுகிறது.',
    isPrimary: false,
  },
  {
    id: 'navagraham',
    name: 'Nava Kirakam',
    nameTA: 'நவ கிரகம்',
    nameHI: 'नवग्रह',
    role: 'Nine Planets',
    roleTA: 'ஒன்பது கிரகங்கள்',
    description: 'The nine planetary deities, circumambulated nine times for planetary remedies.',
    descriptionTA: 'ஒன்பது கிரக தேவதைகள். கிரக தோஷ நிவர்த்திக்காக ஒன்பது முறை வலம் வரப்படுகிறது.',
    isPrimary: false,
  },
  {
    id: 'vishnu',
    name: 'Perumal',
    nameTA: 'பெருமாள்',
    nameHI: 'विष्णु',
    role: 'Small Shrine',
    roleTA: 'சிறு சன்னதி',
    description: 'A small Vishnu shrine within the temple complex, a reminder of Hari-Hara harmony.',
    descriptionTA: 'கோயில் வளாகத்தில் அமைந்த சிறிய விஷ்ணு சன்னதி.',
    isPrimary: false,
  },
] as const;

/* ------------------------------------------------------------------ Zones */

/** SVG viewBox for the temple layout map is "0 0 1000 700" — hill top at y=0. */
export const ZONE_SEED: Zone[] = [
  {
    id: 'sanctum',
    name: 'Sanctum (Moolasthanam)',
    nameTA: 'மூலஸ்தானம்',
    nameHI: 'गर्भगृह',
    maxCapacity: 120,
    currentCount: 0,
    densityLevel: 'low',
    coordinates: { x: 500, y: 110 },
    shape: '420,50 580,50 580,170 420,170',
    cameraIds: ['CAM-09'],
    thresholds: { yellow: 0.75, orange: 0.85, red: 0.95 },
    throughputPerMin: 45,
    isGateControlled: false,
    gateOpen: true,
  },
  {
    id: 'pradakshina',
    name: 'Pradakshina Path',
    nameTA: 'பிரதட்சண பாதை',
    nameHI: 'परिक्रमा पथ',
    maxCapacity: 400,
    currentCount: 0,
    densityLevel: 'low',
    coordinates: { x: 500, y: 215 },
    shape: '350,175 650,175 650,260 350,260',
    cameraIds: ['CAM-10', 'CAM-11'],
    thresholds: { yellow: 0.75, orange: 0.85, red: 0.95 },
    throughputPerMin: 60,
    isGateControlled: false,
    gateOpen: true,
  },
  {
    id: 'queue-corridor',
    name: 'Queue Corridor',
    nameTA: 'வரிசை நடைபாதை',
    nameHI: 'कतार गलियारा',
    maxCapacity: 600,
    currentCount: 0,
    densityLevel: 'low',
    coordinates: { x: 500, y: 330 },
    shape: '440,265 560,265 560,400 440,400',
    cameraIds: ['CAM-05', 'CAM-06', 'CAM-07'],
    thresholds: { yellow: 0.7, orange: 0.82, red: 0.92 },
    throughputPerMin: 50,
    isGateControlled: true,
    gateOpen: true,
  },
  {
    id: 'hilltop-steps',
    name: 'Hilltop Steps',
    nameTA: 'மலைப்படிகள்',
    nameHI: 'पहाड़ी सीढ़ियाँ',
    maxCapacity: 350,
    currentCount: 0,
    densityLevel: 'low',
    coordinates: { x: 500, y: 460 },
    shape: '455,405 545,405 545,515 455,515',
    cameraIds: ['CAM-03', 'CAM-04'],
    thresholds: { yellow: 0.65, orange: 0.78, red: 0.9 },
    throughputPerMin: 35,
    isGateControlled: true,
    gateOpen: true,
  },
  {
    id: 'entry-gate',
    name: 'Main Entry Gate',
    nameTA: 'முதன்மை நுழைவாயில்',
    nameHI: 'मुख्य प्रवेश द्वार',
    maxCapacity: 500,
    currentCount: 0,
    densityLevel: 'low',
    coordinates: { x: 500, y: 570 },
    shape: '380,520 620,520 620,620 380,620',
    cameraIds: ['CAM-01', 'CAM-02'],
    thresholds: { yellow: 0.75, orange: 0.88, red: 0.96 },
    throughputPerMin: 80,
    isGateControlled: true,
    gateOpen: true,
  },
  {
    id: 'parking',
    name: 'Parking Area',
    nameTA: 'வாகன நிறுத்துமிடம்',
    nameHI: 'पार्किंग क्षेत्र',
    maxCapacity: 800,
    currentCount: 0,
    densityLevel: 'low',
    coordinates: { x: 195, y: 545 },
    shape: '60,450 330,450 330,640 60,640',
    cameraIds: ['CAM-12', 'CAM-13'],
    thresholds: { yellow: 0.8, orange: 0.9, red: 0.97 },
    throughputPerMin: 100,
    isGateControlled: false,
    gateOpen: true,
  },
  {
    id: 'annadanam-hall',
    name: 'Annadanam Hall',
    nameTA: 'அன்னதான மண்டபம்',
    nameHI: 'अन्नदान हॉल',
    maxCapacity: 300,
    currentCount: 0,
    densityLevel: 'low',
    coordinates: { x: 820, y: 280,  },
    shape: '700,200 940,200 940,360 700,360',
    cameraIds: ['CAM-14'],
    thresholds: { yellow: 0.8, orange: 0.9, red: 0.97 },
    throughputPerMin: 70,
    isGateControlled: false,
    gateOpen: true,
  },
];

/** Flow edges between zones, used by the crowd flow visualisation. */
export const ZONE_FLOW: Array<{ from: string; to: string; bottleneck: boolean }> = [
  { from: 'parking', to: 'entry-gate', bottleneck: false },
  { from: 'entry-gate', to: 'hilltop-steps', bottleneck: true },
  { from: 'hilltop-steps', to: 'queue-corridor', bottleneck: true },
  { from: 'queue-corridor', to: 'sanctum', bottleneck: false },
  { from: 'sanctum', to: 'pradakshina', bottleneck: false },
  { from: 'pradakshina', to: 'annadanam-hall', bottleneck: false },
];

/* ---------------------------------------------------------------- Cameras */

const CAMERA_SEED: Array<Omit<Camera, 'lastPing'>> = [
  { id: 'CAM-01', label: 'CAM-01 Main Gate North', zoneId: 'entry-gate', status: 'online', type: 'ptz', feedUrl: '/feeds/gate-01.mp4', posterUrl: '/feeds/gate-01.jpg', signalQuality: 94, uptimePct: 99.6, isRecording: true },
  { id: 'CAM-02', label: 'CAM-02 Main Gate South', zoneId: 'entry-gate', status: 'online', type: 'day', feedUrl: '/feeds/gate-02.mp4', posterUrl: '/feeds/gate-02.jpg', signalQuality: 88, uptimePct: 98.9, isRecording: true },
  { id: 'CAM-03', label: 'CAM-03 Hilltop Steps Lower', zoneId: 'hilltop-steps', status: 'online', type: 'day', feedUrl: '/feeds/steps-01.mp4', posterUrl: '/feeds/steps-01.jpg', signalQuality: 91, uptimePct: 99.1, isRecording: true },
  { id: 'CAM-04', label: 'CAM-04 Hilltop Steps Upper', zoneId: 'hilltop-steps', status: 'online', type: 'night', feedUrl: '/feeds/steps-02.mp4', posterUrl: '/feeds/steps-02.jpg', signalQuality: 79, uptimePct: 97.4, isRecording: true },
  { id: 'CAM-05', label: 'CAM-05 Queue Line A', zoneId: 'queue-corridor', status: 'online', type: 'day', feedUrl: '/feeds/queue-01.mp4', posterUrl: '/feeds/queue-01.jpg', signalQuality: 96, uptimePct: 99.8, isRecording: true },
  { id: 'CAM-06', label: 'CAM-06 Queue Line B', zoneId: 'queue-corridor', status: 'online', type: 'day', feedUrl: '/feeds/queue-02.mp4', posterUrl: '/feeds/queue-02.jpg', signalQuality: 92, uptimePct: 99.3, isRecording: true },
  { id: 'CAM-07', label: 'CAM-07 Queue Line C', zoneId: 'queue-corridor', status: 'maintenance', type: 'day', feedUrl: '/feeds/queue-03.mp4', posterUrl: '/feeds/queue-03.jpg', signalQuality: 0, uptimePct: 86.2, isRecording: false },
  { id: 'CAM-08', label: 'CAM-08 Emergency Exit', zoneId: 'entry-gate', status: 'online', type: 'night', feedUrl: '/feeds/exit-01.mp4', posterUrl: '/feeds/exit-01.jpg', signalQuality: 85, uptimePct: 98.1, isRecording: true },
  { id: 'CAM-09', label: 'CAM-09 Sanctum Entrance', zoneId: 'sanctum', status: 'online', type: 'ptz', feedUrl: '/feeds/sanctum-01.mp4', posterUrl: '/feeds/sanctum-01.jpg', signalQuality: 97, uptimePct: 99.9, isRecording: true },
  { id: 'CAM-10', label: 'CAM-10 Pradakshina East', zoneId: 'pradakshina', status: 'online', type: 'day', feedUrl: '/feeds/prad-01.mp4', posterUrl: '/feeds/prad-01.jpg', signalQuality: 90, uptimePct: 99.0, isRecording: true },
  { id: 'CAM-11', label: 'CAM-11 Pradakshina West', zoneId: 'pradakshina', status: 'offline', type: 'day', feedUrl: '/feeds/prad-02.mp4', posterUrl: '/feeds/prad-02.jpg', signalQuality: 0, uptimePct: 91.5, isRecording: false },
  { id: 'CAM-12', label: 'CAM-12 Parking Lot A', zoneId: 'parking', status: 'online', type: 'ptz', feedUrl: '/feeds/park-01.mp4', posterUrl: '/feeds/park-01.jpg', signalQuality: 83, uptimePct: 97.8, isRecording: true },
  { id: 'CAM-13', label: 'CAM-13 Parking Lot B', zoneId: 'parking', status: 'online', type: 'night', feedUrl: '/feeds/park-02.mp4', posterUrl: '/feeds/park-02.jpg', signalQuality: 87, uptimePct: 98.5, isRecording: true },
  { id: 'CAM-14', label: 'CAM-14 Annadanam Hall', zoneId: 'annadanam-hall', status: 'online', type: 'day', feedUrl: '/feeds/anna-01.mp4', posterUrl: '/feeds/anna-01.jpg', signalQuality: 93, uptimePct: 99.4, isRecording: true },
];

export const CAMERAS: Camera[] = CAMERA_SEED.map((c) => ({
  ...c,
  lastPing: new Date(),
}));

/* ------------------------------------------------------------------ Sevas */

export const SEVAS: SevaDefinition[] = [
  {
    id: 'abhishekam',
    name: 'Abhishekam',
    nameTA: 'அபிஷேகம்',
    nameHI: 'अभिषेक',
    description: 'Sacred bathing of the deity with milk, honey, sandal and holy water.',
    descriptionTA: 'பால், தேன், சந்தனம் மற்றும் புனித நீரால் மூலவருக்கு நடத்தப்படும் அபிஷேகம்.',
    amount: 1500,
    durationMin: 45,
    dailyCapacity: 12,
    icon: 'droplets',
    isActive: true,
  },
  {
    id: 'archana',
    name: 'Archana',
    nameTA: 'அர்ச்சனை',
    nameHI: 'अर्चना',
    description: 'Recitation of the 108 names of Lord Muruga in your name and nakshatram.',
    descriptionTA: 'உங்கள் பெயர் மற்றும் நட்சத்திரத்தில் முருகனின் 108 நாமங்கள் அர்ச்சனை.',
    amount: 100,
    durationMin: 10,
    dailyCapacity: 300,
    icon: 'flower',
    isActive: true,
  },
  {
    id: 'kavadi',
    name: 'Kavadi Seva',
    nameTA: 'காவடி சேவை',
    nameHI: 'कावड़ी सेवा',
    description: 'Traditional kavadi offering carried up the hill steps to the sanctum.',
    descriptionTA: 'மலைப்படிகள் வழியாக மூலஸ்தானம் வரை எடுத்துச் செல்லப்படும் பாரம்பரிய காவடி.',
    amount: 750,
    durationMin: 60,
    dailyCapacity: 25,
    icon: 'mountain',
    isActive: true,
  },
  {
    id: 'annadanam-sponsor',
    name: 'Annadanam Sponsorship',
    nameTA: 'அன்னதான நிதி',
    nameHI: 'अन्नदान प्रायोजन',
    description: 'Sponsor a full day of free meals for devotees at the Annadanam hall.',
    descriptionTA: 'அன்னதான மண்டபத்தில் ஒரு நாள் முழுவதும் பக்தர்களுக்கு இலவச உணவு வழங்க நிதியளிக்கவும்.',
    amount: 11000,
    durationMin: 0,
    dailyCapacity: 3,
    icon: 'utensils',
    isActive: true,
  },
  {
    id: 'deeparadhanai',
    name: 'Special Deeparadhanai',
    nameTA: 'சிறப்பு தீபாராதனை',
    nameHI: 'विशेष दीपाराधना',
    description: 'Evening lamp offering performed in your family name before the 92-ft statue.',
    descriptionTA: '92 அடி சிலை முன் உங்கள் குடும்பப் பெயரில் நடத்தப்படும் மாலை தீபாராதனை.',
    amount: 500,
    durationMin: 20,
    dailyCapacity: 40,
    icon: 'flame',
    isActive: true,
  },
  {
    id: 'vel-pooja',
    name: 'Vel Pooja',
    nameTA: 'வேல் பூஜை',
    nameHI: 'वेल पूजा',
    description: 'Special pooja to the sacred Vel, performed on Sashti and Krithigai days.',
    descriptionTA: 'சஷ்டி மற்றும் கிருத்திகை நாட்களில் நடத்தப்படும் புனித வேல் பூஜை.',
    amount: 300,
    durationMin: 15,
    dailyCapacity: 60,
    icon: 'zap',
    isActive: true,
  },
  {
    id: 'sani-pooja',
    name: 'Saneeswara Pooja',
    nameTA: 'சனீஸ்வர பூஜை',
    nameHI: 'शनीश्वर पूजा',
    description: 'Saturday pooja at the dedicated Saneeswaran sannadhi with til oil offering.',
    descriptionTA: 'சனீஸ்வரர் சன்னதியில் எள் எண்ணெய் சமர்ப்பணத்துடன் சனிக்கிழமை பூஜை.',
    amount: 250,
    durationMin: 20,
    dailyCapacity: 80,
    icon: 'circle-dot',
    isActive: true,
  },
  {
    id: 'thirukalyanam',
    name: 'Thirukalyanam',
    nameTA: 'திருக்கல்யாணம',
    nameHI: 'तिरुकल्याणम',
    description: 'Celestial wedding ceremony of Lord Muruga, sponsored on auspicious days.',
    descriptionTA: 'நல்ல நாட்களில் நடத்தப்படும் முருகப்பெருமானின் திருக்கல்யாண வைபவம்.',
    amount: 5000,
    durationMin: 90,
    dailyCapacity: 2,
    icon: 'heart',
    isActive: true,
  },
];

export const POOJA_BOOKING_OPTIONS = SEVAS.filter(
  (seva) => seva.isActive && seva.id !== 'annadanam-sponsor',
);

/* -------------------------------------------------------- Donation causes */

export const DONATION_CAUSES = [
  {
    id: 'construction',
    name: 'Temple Construction',
    nameTA: 'கோயில் கட்டுமானம்',
    nameHI: 'मंदिर निर्माण',
    description: 'Complete the remaining mandapam and prakaram works of the hilltop complex.',
    descriptionTA: 'மலைமேல் வளாகத்தின் மீதமுள்ள மண்டபம் மற்றும் பிராகார பணிகளை நிறைவு செய்ய.',
    descriptionHI: 'पहाड़ी परिसर के शेष मंडपम और प्राकार कार्यों को पूरा करने हेतु।',
    goal: 40000000,
    raised: 28650000,
    icon: 'hammer',
    image: '/assets/temple/visit-complex.jpg',
    imagePos: 'center 42%',
  },
  {
    id: 'annadanam',
    name: 'Annadanam Fund',
    nameTA: 'அன்னதான நிதி',
    nameHI: 'अन्नदान कोष',
    description: 'Free meals served to every devotee, every day of the year.',
    descriptionTA: 'ஆண்டு முழுவதும் தினமும் ஒவ்வொரு பக்தருக்கும் இலவச உணவு.',
    descriptionHI: 'वर्ष के प्रत्येक दिन हर भक्त को निःशुल्क भोजन।',
    goal: 6000000,
    raised: 4120000,
    icon: 'utensils',
    image: '/images/events/annadanam.jpg',
    imagePos: 'center 60%',
  },
  {
    id: 'education',
    name: 'Veda Patasala',
    nameTA: 'வேத பாடசாலை',
    nameHI: 'वेद पाठशाला',
    description: 'Scholarships and upkeep for students learning Agama and Veda traditions.',
    descriptionTA: 'ஆகம மற்றும் வேத மரபுகளை கற்கும் மாணவர்களுக்கு உதவித்தொகை.',
    descriptionHI: 'आगम और वेद परंपरा सीखने वाले विद्यार्थियों हेतु छात्रवृत्ति और व्यवस्था।',
    goal: 2500000,
    raised: 980000,
    icon: 'graduation-cap',
    image: '/images/pooja/vel-pooja.webp',
    imagePos: 'center 45%',
  },
  {
    id: 'hundi',
    name: 'Hundi Offering',
    nameTA: 'உண்டியல் காணிக்கை',
    nameHI: 'हुंडी काणिक्कै',
    description: 'General offering towards daily poojas and temple upkeep.',
    descriptionTA: 'தினசரி பூஜைகள் மற்றும் கோயில் பராமரிப்புக்கான பொதுக் காணிக்கை.',
    descriptionHI: 'दैनिक पूजा और मंदिर रखरखाव हेतु सामान्य भेंट।',
    goal: 0,
    raised: 7340000,
    icon: 'gift',
    image: '/images/pooja/archana.webp',
    imagePos: 'center 55%',
  },
] as const;

export const DONATION_PRESETS = [101, 251, 501, 1001, 2501, 5001, 11001, 25001];

/** Smallest and largest gift the online flow accepts, in rupees. */
export const DONATION_MIN = 10;
export const DONATION_MAX = 1000000;

/** Gifts at or above this are eligible for an 80G exemption certificate. */
export const DONATION_80G_MIN = 500;

/** Share of a temple donation that is deductible under 80G(2)(b). */
export const DONATION_80G_DEDUCTIBLE = 0.5;

/** The slabs a donor picks from when estimating what 80G is worth to them. */
export const INCOME_TAX_SLABS = [5, 20, 30] as const;

/** Income-tax PAN: five letters, four digits, one letter. */
export const PAN_PATTERN = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

export const DONATION_FREQUENCIES = [
  { id: 'once', labelKey: 'donate.freqOnce' },
  { id: 'monthly', labelKey: 'donate.freqMonthly' },
  { id: 'annual', labelKey: 'donate.freqAnnual' },
] as const;

/**
 * What a rupee buys, per cause.
 *
 * `rupeesPerUnit` is the temple's own working figure for one unit of the
 * work — one meal, one square foot of granite, one day of a student's
 * upkeep. The donate page multiplies it out live so a devotee sees the gift
 * as service rendered rather than as a number.
 */
export const DONATION_IMPACT: Record<
  string,
  { rupeesPerUnit: number; unit: string; unitTA: string; unitHI: string }
> = {
  construction: {
    rupeesPerUnit: 250,
    unit: 'granite blocks for the mandapam',
    unitTA: 'மண்டபத்திற்கான கருங்கல் கற்கள்',
    unitHI: 'मंडपम हेतु ग्रेनाइट शिलाएँ',
  },
  annadanam: {
    rupeesPerUnit: 50,
    unit: 'meals for devotees',
    unitTA: 'பக்தர்களுக்கு உணவு',
    unitHI: 'भक्तों हेतु भोजन',
  },
  education: {
    rupeesPerUnit: 250,
    unit: "days of a student's upkeep",
    unitTA: 'மாணவர் பராமரிப்பு நாட்கள்',
    unitHI: 'विद्यार्थी भरण-पोषण दिवस',
  },
  hundi: {
    rupeesPerUnit: 100,
    unit: 'archanai offerings',
    unitTA: 'அர்ச்சனைகள்',
    unitHI: 'अर्चनाएँ',
  },
};

/* --------------------------------------------------------- Tamil calendar */

export const TAMIL_MONTHS = [
  { en: 'Chithirai', ta: 'சித்திரை' },
  { en: 'Vaikasi', ta: 'வைகாசி' },
  { en: 'Aani', ta: 'ஆனி' },
  { en: 'Aadi', ta: 'ஆடி' },
  { en: 'Aavani', ta: 'ஆவணி' },
  { en: 'Purattasi', ta: 'புரட்டாசி' },
  { en: 'Aippasi', ta: 'ஐப்பசி' },
  { en: 'Karthikai', ta: 'கார்த்திகை' },
  { en: 'Margazhi', ta: 'மார்கழி' },
  { en: 'Thai', ta: 'தை' },
  { en: 'Maasi', ta: 'மாசி' },
  { en: 'Panguni', ta: 'பங்குனி' },
] as const;

export const NAKSHATRAMS = [
  'Ashwini', 'Bharani', 'Krithigai', 'Rohini', 'Mrigasheersham', 'Thiruvathirai',
  'Punarpoosam', 'Poosam', 'Ayilyam', 'Magam', 'Pooram', 'Uthiram',
  'Hastham', 'Chithirai', 'Swathi', 'Visakam', 'Anusham', 'Kettai',
  'Moolam', 'Pooradam', 'Uthiradam', 'Thiruvonam', 'Avittam', 'Sadhayam',
  'Poorattathi', 'Uthirattathi', 'Revathi',
] as const;

/* ---------------------------------------------------------------- Parking */

export const PARKING_CONFIG = {
  'two-wheeler': { label: 'Two-Wheeler', labelTA: 'இருசக்கர வாகனம்', total: 420, rows: 14 },
  car: { label: 'Car', labelTA: 'கார்', total: 180, rows: 12 },
  bus: { label: 'Bus', labelTA: 'பேருந்து', total: 24, rows: 4 },
} as const;

/* ------------------------------------------------------------- Time slots */

const queueHours = [TEMPLE.timings.morning, TEMPLE.timings.evening];

export const DARSHAN_OPTIONS = {
  free: { price: 0, hours: queueHours },
  paid: { price: 101, hours: queueHours },
  brahma: { price: 1501, hours: [{ open: '04:00', close: '06:00' }] },
  special: { price: 1001, hours: [{ open: '06:00', close: '11:30' }, TEMPLE.timings.evening] },
  abhishekam: { price: 1501, hours: [{ open: TEMPLE.timings.abhishekam, close: '12:30' }] },
} as const;

export type DarshanKind = keyof typeof DARSHAN_OPTIONS;

export const SLOT_DEFINITIONS = [
  { start: '04:00', end: '05:00', capacity: 300 },
  { start: '05:00', end: '06:00', capacity: 300 },
  { start: '06:00', end: '06:30', capacity: 150 },
  { start: '06:30', end: '07:30', capacity: 400 },
  { start: '07:30', end: '08:30', capacity: 450 },
  { start: '08:30', end: '09:30', capacity: 450 },
  { start: '09:30', end: '10:30', capacity: 500 },
  { start: '10:30', end: '11:30', capacity: 450 },
  { start: '11:30', end: '12:30', capacity: 350 },
  { start: '12:30', end: '13:30', capacity: 350 },
  { start: '15:30', end: '16:00', capacity: 175 },
  { start: '16:00', end: '17:00', capacity: 350 },
  { start: '17:00', end: '18:00', capacity: 450 },
  { start: '18:00', end: '19:00', capacity: 500, label: 'Deeparadhanai' },
  { start: '19:00', end: '20:00', capacity: 450 },
  { start: '20:00', end: '21:00', capacity: 300 },
] as const;

/* ------------------------------------------------------------- Thresholds */

export const DENSITY_COLORS: Record<string, string> = {
  low: '#16834A',
  moderate: '#D99628',
  high: '#D99628',
  critical: '#E22E26',
};

export const DENSITY_LABELS = {
  low: { en: 'Low', ta: 'குறைவு', hi: 'कम' },
  moderate: { en: 'Moderate', ta: 'மிதமான', hi: 'मध्यम' },
  high: { en: 'High', ta: 'அதிகம்', hi: 'अधिक' },
  critical: { en: 'Very High', ta: 'மிக அதிகம்', hi: 'बहुत अधिक' },
} as const;

/* ------------------------------------------------- Directions / transport */

export const DIRECTIONS = [
  {
    from: 'Bangalore',
    distanceKm: 33,
    durationMin: 55,
    routes: [
      'NH 44 (Hosur Road) south to Hosur — exit at Bagalur Road junction',
      'BMTC / KSRTC buses to Hosur Bus Stand, then 4 km auto to Thillai Nagar',
      'Nearest railway: Hosur Railway Station, 5 km from the temple',
    ],
  },
  {
    from: 'Chennai',
    distanceKm: 310,
    durationMin: 330,
    routes: [
      'NH 48 via Vellore and Krishnagiri, then Hosur Bagalur Road',
      'Train to Hosur via Bangalore (Cantt), then local transport',
    ],
  },
  {
    from: 'Coimbatore',
    distanceKm: 310,
    durationMin: 345,
    routes: [
      'NH 948 via Salem and Dharmapuri to Krishnagiri, then NH 44 to Hosur',
      'TNSTC overnight buses to Hosur Bus Stand',
    ],
  },
  {
    from: 'Salem',
    distanceKm: 160,
    durationMin: 180,
    routes: ['NH 44 north via Dharmapuri and Krishnagiri to Hosur'],
  },
] as const;

export const NEARBY_TEMPLES = [
  { name: 'Hosur Shivan Temple', nameTA: 'ஓசூர் சிவன் கோயில்', area: 'Bagalur Road, Brindavan Nagar', distanceKm: 2.4 },
  { name: 'Sri Badhrakaliamman Devi', nameTA: 'ஸ்ரீ பத்ரகாளியம்மன்', area: 'Hosur', distanceKm: 3.1 },
  { name: 'Chandira Choodeswarar Temple', nameTA: 'சந்திர சூடேஸ்வரர் கோயில்', area: 'Hosur', distanceKm: 4.8 },
  { name: 'Prithyengara Temple', nameTA: 'பிரத்யங்கிரா கோயில்', area: 'Hosur', distanceKm: 5.6 },
  { name: 'Venkateshwara Hill Temple', nameTA: 'வெங்கடேஸ்வரா மலைக்கோயில்', area: 'Hosur', distanceKm: 6.2 },
] as const;
