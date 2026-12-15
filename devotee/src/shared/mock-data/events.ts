import type { TempleEvent } from '../types';

/**
 * Festival & event calendar for the prototype.
 *
 * NOTE FOR PRODUCTION: these dates are computed from the commonly published
 * Tamil panchangam for 2026–2027 and are accurate to within a day for most
 * entries. Before go-live they must be confirmed against the temple's own
 * panchangam, since tithi-based festivals shift with sunrise at Hosur.
 */

const img = (name: string) => `/images/events/${name}.jpg`;
const templeImg = (name: string) => `/assets/temple/${name}`;

export const TEMPLE_EVENTS: TempleEvent[] = [
  /* ------------------------------------------------------------- Past 2026 */
  {
    id: 'evt-sashti-2026',
    name: 'Skanda Sashti',
    nameTA: 'கந்த சஷ்டி',
    nameHI: 'स्कंद षष्ठी',
    date: new Date('2026-11-15T05:30:00'),
    endDate: new Date('2026-11-20T21:00:00'),
    type: 'festival',
    description:
      'The six-day Skanda Sashti festival commemorating Lord Muruga vanquishing Surapadman, concluding with Soorasamharam and Thirukalyanam.',
    descriptionTA:
      'சூரபத்மனை முருகப்பெருமான் வதம் செய்த ஆறு நாள் கந்த சஷ்டி விழா. சூரசம்ஹாரம் மற்றும் திருக்கல்யாணத்துடன் நிறைவடைகிறது.',
    expectedCrowd: 'extreme',
    crowdMultiplier: 3.2,
    specialTimings: { open: '04:00', close: '23:00' },
    imageUrl: templeImg('kandha-sashti-vel.png'),
    volunteersNeeded: 180,
    volunteersAssigned: 180,
  },

  /* ------------------------------------------------------- Upcoming 2026 */
  {
    id: 'evt-karthikai-deepam-2026',
    name: 'Karthikai Deepam',
    nameTA: 'கார்த்திகை தீபம்',
    nameHI: 'कार्तिक दीपम',
    date: new Date('2026-12-02T05:30:00'),
    type: 'festival',
    description:
      'The festival of lights. A giant deepam is lit at the feet of the 92-ft statue and is visible across Hosur. Agal vilakkus line the entire hill stairway.',
    descriptionTA:
      'தீப திருவிழா. 92 அடி சிலையின் அடியில் பெரும் தீபம் ஏற்றப்பட்டு ஓசூர் முழுவதும் தெரியும். மலைப்படிகள் முழுவதும் அகல் விளக்குகள் ஏற்றப்படும்.',
    expectedCrowd: 'extreme',
    crowdMultiplier: 3.0,
    specialTimings: { open: '04:30', close: '23:30' },
    imageUrl: templeImg('festival-card-lamp.png'),
    volunteersNeeded: 160,
    volunteersAssigned: 124,
  },
  {
    id: 'evt-krithigai-dec-2026',
    name: 'Monthly Krithigai',
    nameTA: 'மாத கிருத்திகை',
    nameHI: 'मासिक कृत्तिका',
    date: new Date('2026-12-29T05:30:00'),
    type: 'special-pooja',
    description:
      'Monthly Krithigai nakshatram day, the most auspicious day for Muruga worship. Special abhishekam and Vel pooja through the day.',
    descriptionTA:
      'முருக வழிபாட்டிற்கு உகந்த மாத கிருத்திகை நாள். நாள் முழுவதும் சிறப்பு அபிஷேகம் மற்றும் வேல் பூஜை.',
    expectedCrowd: 'very-high',
    crowdMultiplier: 2.1,
    specialTimings: { open: '05:00', close: '22:00' },
    imageUrl: templeImg('kandha-sashti-vel.png'),
    volunteersNeeded: 60,
    volunteersAssigned: 48,
  },
  {
    id: 'evt-annadanam-newyear-2027',
    name: 'New Year Annadanam',
    nameTA: 'புத்தாண்டு அன்னதானம்',
    nameHI: 'नव वर्ष अन्नदान',
    date: new Date('2027-01-01T11:00:00'),
    type: 'annadanam',
    description:
      'Mass annadanam on New Year day. Over 5,000 meals served to devotees at the Annadanam hall.',
    descriptionTA:
      'புத்தாண்டு தினத்தில் மகா அன்னதானம். அன்னதான மண்டபத்தில் 5,000-க்கும் மேற்பட்ட பக்தர்களுக்கு உணவு.',
    expectedCrowd: 'high',
    crowdMultiplier: 1.8,
    imageUrl: img('annadanam'),
    volunteersNeeded: 90,
    volunteersAssigned: 52,
  },
  {
    id: 'evt-thaipusam-2027',
    name: 'Thaipusam',
    nameTA: 'தைப்பூசம்',
    nameHI: 'थैपूसम',
    date: new Date('2027-01-22T04:00:00'),
    endDate: new Date('2027-01-22T21:00:00'),
    type: 'festival',
    description:
      'Join us for the second annual Thaipusam festival at Azhagan Murugan Temple, Azhagan Malai, opposite the Municipal Corporation office on Bagalur Road, Hosur. The Moola Mantra Homam begins at 9 AM.',
    descriptionTA:
      'ஒசூர், பாகலூர் ரோடு, மாநகராட்சி அலுவலகம் எதிரில், அழகன் மலையில் உள்ள அருள்மிகு ஸ்ரீ வள்ளி தெய்வானை சமேத அழகன் முருகன் திருக்கோயிலின் இரண்டாம் ஆண்டு தைப்பூசத் திருவிழாவிற்கு அனைவரையும் வரவேற்கிறோம். காலை 9 மணிக்கு மூலமந்திர ஹோமம் நடைபெறும்.',
    descriptionHI: 'अज़गन मुरुगन मंदिर के दूसरे वार्षिक थैपूसम उत्सव में आपका स्वागत है। मंदिर होसूर में बागलूर रोड पर नगर निगम कार्यालय के सामने अज़गन मलै पर है। मूल मंत्र होम सुबह 9 बजे शुरू होगा।',
    expectedCrowd: 'extreme',
    crowdMultiplier: 3.6,
    specialTimings: { open: '04:00', close: '13:30', evening: { open: '15:30', close: '21:00' } },
    imageUrl: img('thaipusam'),
    volunteersNeeded: 220,
    volunteersAssigned: 95,
  },
  {
    id: 'evt-thai-poosam-annadanam-2027',
    name: 'Thaipusam Annadanam',
    nameTA: 'தைப்பூச அன்னதானம்',
    nameHI: 'थैपूसम अन्नदान',
    date: new Date('2027-01-22T10:00:00'),
    endDate: new Date('2027-01-22T20:30:00'),
    type: 'annadanam',
    description: 'Special Thaipusam annadanam runs from 10 AM to 8:30 PM. Please contact the temple office to sponsor meals.',
    descriptionTA: 'தைப்பூச சிறப்பு அன்னதானம் காலை 10 மணி முதல் இரவு 8.30 மணி வரை நடைபெறும். நன்கொடை அளிக்கக் கோவில் நிர்வாகத்தைத் தொடர்புகொள்ளவும்.',
    descriptionHI: 'थैपूसम पर विशेष अन्नदान सुबह 10 बजे से रात 8:30 बजे तक होगा। अन्नदान में सहयोग के लिए मंदिर प्रशासन से संपर्क करें।',
    expectedCrowd: 'extreme',
    crowdMultiplier: 3.6,
    imageUrl: img('annadanam'),
    volunteersNeeded: 140,
    volunteersAssigned: 61,
  },
  {
    id: 'evt-maha-shivaratri-2027',
    name: 'Maha Shivaratri',
    nameTA: 'மகா சிவராத்திரி',
    nameHI: 'महा शिवरात्रि',
    date: new Date('2027-03-06T18:00:00'),
    endDate: new Date('2027-03-07T06:00:00'),
    type: 'festival',
    description:
      'Night-long vigil at the Sivan sannadhi with abhishekam in four jaamams. The temple stays open through the night.',
    descriptionTA:
      'சிவன் சன்னதியில் நான்கு ஜாமங்களில் அபிஷேகத்துடன் இரவு முழுவதும் விழிப்பு. கோயில் இரவு முழுவதும் திறந்திருக்கும்.',
    expectedCrowd: 'very-high',
    crowdMultiplier: 2.4,
    specialTimings: { open: '05:30', close: '06:00' },
    imageUrl: img('shivaratri'),
    volunteersNeeded: 110,
    volunteersAssigned: 0,
  },
  {
    id: 'evt-panguni-uthiram-2027',
    name: 'Panguni Uthiram',
    nameTA: 'பங்குனி உத்திரம்',
    nameHI: 'पंगुनी उत्तिरम',
    date: new Date('2027-03-22T05:30:00'),
    type: 'festival',
    description:
      'Celestial wedding of Lord Muruga and Deivanai. Thirukalyanam performed in the evening before the 92-ft statue.',
    descriptionTA:
      'முருகப்பெருமான் - தெய்வானை திருக்கல்யாணம். மாலையில் 92 அடி சிலை முன் திருக்கல்யாணம் நடைபெறும்.',
    expectedCrowd: 'very-high',
    crowdMultiplier: 2.6,
    specialTimings: { open: '04:30', close: '22:30' },
    imageUrl: img('panguni-uthiram'),
    volunteersNeeded: 120,
    volunteersAssigned: 0,
  },
  {
    id: 'evt-tamil-new-year-2027',
    name: 'Tamil New Year (Chithirai 1)',
    nameTA: 'தமிழ்ப் புத்தாண்டு',
    nameHI: 'तमिल नव वर्ष',
    date: new Date('2027-04-14T05:30:00'),
    type: 'festival',
    description:
      'Panchanga padanam at dawn followed by special abhishekam and distribution of maanga pachadi.',
    descriptionTA:
      'விடியற்காலையில் பஞ்சாங்க படனம், தொடர்ந்து சிறப்பு அபிஷேகம் மற்றும் மாங்காய் பச்சடி வழங்கல்.',
    expectedCrowd: 'high',
    crowdMultiplier: 1.9,
    specialTimings: { open: '05:00', close: '21:30' },
    imageUrl: img('tamil-new-year'),
    volunteersNeeded: 70,
    volunteersAssigned: 0,
  },
  {
    id: 'evt-vaikasi-visakam-2027',
    name: 'Vaikasi Visakam',
    nameTA: 'வைகாசி விசாகம்',
    nameHI: 'वैकासी विशाखम',
    date: new Date('2027-05-30T05:00:00'),
    type: 'festival',
    description:
      'The birth star of Lord Muruga and the temple’s most important Vaikasi observance. Maha abhishekam with 1,008 kalasams.',
    descriptionTA:
      'முருகப்பெருமானின் அவதார நட்சத்திரம். 1,008 கலசங்களுடன் மகா அபிஷேகம்.',
    expectedCrowd: 'extreme',
    crowdMultiplier: 3.1,
    specialTimings: { open: '03:30', close: '23:00' },
    imageUrl: img('vaikasi-visakam'),
    volunteersNeeded: 200,
    volunteersAssigned: 0,
  },
  {
    id: 'evt-statue-anniversary-2027',
    name: 'Statue Consecration Anniversary',
    nameTA: 'சிலை பிரதிஷ்டை ஆண்டு விழா',
    nameHI: 'प्रतिमा प्रतिष्ठा वर्षगांठ',
    date: new Date('2027-06-08T05:30:00'),
    type: 'special-pooja',
    description:
      'Second anniversary of the consecration of the 92-foot Murugan statue. Special maha deeparadhanai at dusk.',
    descriptionTA:
      '92 அடி முருகன் சிலை பிரதிஷ்டையின் இரண்டாம் ஆண்டு நிறைவு. அந்தி வேளையில் சிறப்பு மகா தீபாராதனை.',
    expectedCrowd: 'very-high',
    crowdMultiplier: 2.3,
    imageUrl: templeImg('festival-lamps.png'),
    volunteersNeeded: 100,
    volunteersAssigned: 0,
  },
  {
    id: 'evt-aadi-krithigai-2027',
    name: 'Aadi Krithigai',
    nameTA: 'ஆடி கிருத்திகை',
    nameHI: 'आडी कृत्तिका',
    date: new Date('2027-08-05T05:00:00'),
    type: 'festival',
    description:
      'Aadi month Krithigai, when devotees climb the hill steps barefoot carrying paal kudam. Free buttermilk stalls along the route.',
    descriptionTA:
      'ஆடி மாத கிருத்திகை. பக்தர்கள் பால்குடம் ஏந்தி வெறுங்காலுடன் மலைப்படிகள் ஏறுவர். வழி நெடுக இலவச மோர் பந்தல்.',
    expectedCrowd: 'extreme',
    crowdMultiplier: 2.9,
    specialTimings: { open: '04:00', close: '22:30' },
    imageUrl: img('thaipusam'),
    volunteersNeeded: 170,
    volunteersAssigned: 0,
  },
  {
    id: 'evt-vinayaka-chaturthi-2027',
    name: 'Vinayaka Chaturthi',
    nameTA: 'விநாயகர் சதுர்த்தி',
    nameHI: 'विनायक चतुर्थी',
    date: new Date('2027-09-04T05:30:00'),
    type: 'festival',
    description:
      'Special poojas at the Vinayagar sannadhi at the foot of the hill steps, with kozhukattai neivedhyam.',
    descriptionTA:
      'மலைப்படி அடிவாரத்தில் உள்ள விநாயகர் சன்னதியில் சிறப்பு பூஜைகள் மற்றும் கொழுக்கட்டை நைவேத்தியம்.',
    expectedCrowd: 'high',
    crowdMultiplier: 1.7,
    imageUrl: templeImg('shrine-ganapathi-illustration.png'),
    volunteersNeeded: 60,
    volunteersAssigned: 0,
  },
  {
    id: 'evt-navaratri-2027',
    name: 'Navaratri',
    nameTA: 'நவராத்திரி',
    nameHI: 'नवरात्रि',
    date: new Date('2027-10-09T05:30:00'),
    endDate: new Date('2027-10-18T21:00:00'),
    type: 'festival',
    description:
      'Nine nights of worship at the Dhurgai Amman sannadhi, with golu display in the mandapam and nightly cultural programmes.',
    descriptionTA:
      'துர்க்கை அம்மன் சன்னதியில் ஒன்பது இரவு வழிபாடு. மண்டபத்தில் கொலு மற்றும் இரவு கலை நிகழ்ச்சிகள்.',
    expectedCrowd: 'high',
    crowdMultiplier: 1.6,
    imageUrl: img('navaratri'),
    volunteersNeeded: 80,
    volunteersAssigned: 0,
  },
  {
    id: 'evt-kumbhabhishekam-anniv-2027',
    name: 'Kumbhabhishekam Anniversary',
    nameTA: 'கும்பாபிஷேக ஆண்டு விழா',
    nameHI: 'कुंभाभिषेक वर्षगांठ',
    date: new Date('2027-11-03T05:00:00'),
    type: 'special-pooja',
    description:
      'Mandala abhishekam marking the anniversary of the Maha Kumbhabhishekam performed on 3 November 2025.',
    descriptionTA:
      '3 நவம்பர் 2025 அன்று நடைபெற்ற மகா கும்பாபிஷேகத்தின் ஆண்டு நிறைவை முன்னிட்டு மண்டல அபிஷேகம்.',
    expectedCrowd: 'very-high',
    crowdMultiplier: 2.2,
    imageUrl: img('vaikasi-visakam'),
    volunteersNeeded: 130,
    volunteersAssigned: 0,
  },
  {
    id: 'evt-maintenance-jan-2027',
    name: 'Hill Stairway Maintenance',
    nameTA: 'மலைப்படி பராமரிப்பு',
    nameHI: 'पहाड़ी सीढ़ी रखरखाव',
    date: new Date('2027-02-09T06:00:00'),
    endDate: new Date('2027-02-11T18:00:00'),
    type: 'maintenance',
    description:
      'Handrail and anti-skid work on the hill stairway. Devotees routed via the ramp path; expect slower movement.',
    descriptionTA:
      'மலைப்படியில் கைப்பிடி மற்றும் வழுக்கல் தடுப்புப் பணி. பக்தர்கள் சாய்வுப் பாதை வழியாக அனுப்பப்படுவர்.',
    expectedCrowd: 'normal',
    crowdMultiplier: 0.7,
    imageUrl: templeImg('visit-complex.jpg'),
  },
  {
    id: 'evt-cultural-dec-2026',
    name: 'Thiruppugazh Isai Vizha',
    nameTA: 'திருப்புகழ் இசை விழா',
    nameHI: 'तिरुप्पुगळ संगीत उत्सव',
    date: new Date('2026-12-14T18:00:00'),
    type: 'cultural',
    description:
      'Evening of Thiruppugazh recital by Hosur bhajan mandalis in the open mandapam below the statue.',
    descriptionTA:
      'சிலைக்குக் கீழே உள்ள திறந்தவெளி மண்டபத்தில் ஓசூர் பஜனை மண்டலிகளின் திருப்புகழ் இசை நிகழ்ச்சி.',
    expectedCrowd: 'normal',
    crowdMultiplier: 1.2,
    imageUrl: img('cultural'),
    volunteersNeeded: 25,
    volunteersAssigned: 19,
  },
];

/** Events sorted ascending by date. */
export const EVENTS_BY_DATE = [...TEMPLE_EVENTS].sort(
  (a, b) => a.date.getTime() - b.date.getTime(),
);

/** The next event starting at or after `from`. */
export function nextEvent(from: Date = new Date()): TempleEvent | undefined {
  return EVENTS_BY_DATE.find((e) => (e.endDate ?? e.date).getTime() >= from.getTime());
}

/** All events active on a given calendar day. */
export function eventsOnDay(day: Date): TempleEvent[] {
  const dayStart = new Date(day);
  dayStart.setHours(0, 0, 0, 0);
  const dayEnd = new Date(day);
  dayEnd.setHours(23, 59, 59, 999);
  return TEMPLE_EVENTS.filter((e) => {
    const start = e.date.getTime();
    const end = (e.endDate ?? e.date).getTime();
    return start <= dayEnd.getTime() && end >= dayStart.getTime();
  });
}

/**
 * Crowd multiplier for a day — the highest multiplier among that day's events,
 * or 1 on an ordinary day.
 */
export function crowdMultiplierForDay(day: Date): number {
  const events = eventsOnDay(day);
  if (events.length === 0) return 1;
  return Math.max(...events.map((e) => e.crowdMultiplier));
}
