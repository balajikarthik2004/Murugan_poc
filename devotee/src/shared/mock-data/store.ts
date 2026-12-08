/**
 * Temple store — prasadam, pooja materials and keepsakes sold at the counter
 * below the hill and posted to devotees who cannot climb.
 *
 * Prototype data. Prices are the sort a Tamil Nadu temple trust actually
 * charges; nothing here contacts a real catalogue or payment gateway.
 */

export type StoreCategory = 'prasadam' | 'pooja' | 'books' | 'gifts';

export interface StoreProduct {
  id: string;
  name: string;
  nameTA: string;
  nameHI: string;
  blurb: string;
  blurbTA: string;
  blurbHI: string;
  category: StoreCategory;
  price: number;
  /** Unit shown beside the price, already localised at the call site. */
  unit?: string;
  inStock: boolean;
  /** Two-letter mark drawn into the product tile when there is no photograph. */
  mark: string;
  /** Background wash for the tile, chosen from the brand ramp. */
  tone: 'gold' | 'green' | 'ember' | 'deep';
}

export const STORE_PRODUCTS: StoreProduct[] = [
  {
    id: 'prasadam-panchamirtham',
    name: 'Panchamirtham',
    nameTA: 'பஞ்சாமிர்தம்',
    nameHI: 'पंचामृत',
    blurb: 'Banana, jaggery, honey, cardamom and ghee, prepared at the sannadhi kitchen.',
    blurbTA: 'சன்னதி சமையலறையில் தயாரிக்கப்படும் வாழை, வெல்லம், தேன், ஏலக்காய், நெய்.',
    blurbHI: 'सन्निधि रसोई में बना केला, गुड़, शहद, इलायची और घी का प्रसाद।',
    category: 'prasadam',
    price: 120,
    inStock: true,
    mark: 'பஞ்',
    tone: 'gold',
  },
  {
    id: 'prasadam-laddu',
    name: 'Temple Laddu (box of 6)',
    nameTA: 'கோயில் லட்டு (6)',
    nameHI: 'मंदिर लड्डू (6)',
    blurb: 'Hand-rolled the morning of the abhishekam and boxed at the counter.',
    blurbTA: 'அபிஷேக நாள் காலையில் கையால் உருட்டி, கவுண்டரில் பெட்டியிடப்படுகிறது.',
    blurbHI: 'अभिषेक की सुबह हाथ से बने और काउंटर पर पैक किए गए।',
    category: 'prasadam',
    price: 250,
    inStock: true,
    mark: 'லட்',
    tone: 'ember',
  },
  {
    id: 'prasadam-vibhuti',
    name: 'Vibhuti packet',
    nameTA: 'விபூதி',
    nameHI: 'विभूति',
    blurb: 'Sacred ash from the homam, in a sealed 50 g packet.',
    blurbTA: 'ஹோமத்தின் திருநீறு, 50 கிராம் அடைக்கப்பட்ட பொட்டலத்தில்.',
    blurbHI: 'हवन की पवित्र भस्म, 50 ग्राम के बंद पैकेट में।',
    category: 'prasadam',
    price: 40,
    inStock: true,
    mark: 'வி',
    tone: 'green',
  },
  {
    id: 'prasadam-kumkum',
    name: 'Kumkum & sandal set',
    nameTA: 'குங்குமம் & சந்தனம்',
    nameHI: 'कुमकुम और चंदन',
    blurb: 'A pair of brass cups with kumkum and sandal paste from the sannadhi.',
    blurbTA: 'சன்னதியின் குங்குமமும் சந்தனமும் அடங்கிய இரு பித்தளைக் கிண்ணங்கள்.',
    blurbHI: 'सन्निधि का कुमकुम और चंदन, पीतल की दो कटोरियों में।',
    category: 'prasadam',
    price: 180,
    inStock: true,
    mark: 'கு',
    tone: 'ember',
  },
  {
    id: 'pooja-lamp',
    name: 'Brass kuthuvilakku',
    nameTA: 'பித்தளை குத்துவிளக்கு',
    nameHI: 'पीतल कुत्तुविलक्कु',
    blurb: 'Nine-inch standing lamp, cast in Kumbakonam and blessed at the sanctum.',
    blurbTA: 'கும்பகோணத்தில் வார்க்கப்பட்டு மூலஸ்தானத்தில் ஆசீர்வதிக்கப்பட்ட 9 அங்குல விளக்கு.',
    blurbHI: 'कुंभकोणम में ढला नौ इंच का दीपक, गर्भगृह में अर्चित।',
    category: 'pooja',
    price: 1450,
    inStock: true,
    mark: 'வி',
    tone: 'gold',
  },
  {
    id: 'pooja-camphor',
    name: 'Camphor & wick bundle',
    nameTA: 'கற்பூரம் & திரி',
    nameHI: 'कपूर और बाती',
    blurb: 'A month of evening lamps: 100 g camphor with cotton wicks.',
    blurbTA: 'ஒரு மாத மாலை விளக்குக்கு: 100 கிராம் கற்பூரம், பருத்தித் திரிகள்.',
    blurbHI: 'एक महीने की संध्या-दीप सामग्री: 100 ग्राम कपूर और रुई की बातियाँ।',
    category: 'pooja',
    price: 220,
    inStock: true,
    mark: 'கற்',
    tone: 'green',
  },
  {
    id: 'pooja-archanai-kit',
    name: 'Archanai thattu',
    nameTA: 'அர்ச்சனைத் தட்டு',
    nameHI: 'अर्चना थाली',
    blurb: 'Coconut, betel, banana, flowers and camphor, arranged for the counter.',
    blurbTA: 'தேங்காய், வெற்றிலை, வாழை, மலர், கற்பூரம் — கவுண்டருக்குத் தயாராக.',
    blurbHI: 'नारियल, पान, केला, फूल और कपूर — काउंटर के लिए सजी थाली।',
    category: 'pooja',
    price: 150,
    inStock: true,
    mark: 'அர்',
    tone: 'ember',
  },
  {
    id: 'pooja-rudraksha',
    name: 'Rudraksha mala',
    nameTA: 'ருத்ராட்ச மாலை',
    nameHI: 'रुद्राक्ष माला',
    blurb: '108 five-faced beads strung on cotton, for the Sashti vratham.',
    blurbTA: 'சஷ்டி விரதத்திற்கு, பருத்தி நூலில் கோக்கப்பட்ட 108 பஞ்சமுக மணிகள்.',
    blurbHI: 'षष्ठी व्रत के लिए रुई के धागे में पिरोए 108 पंचमुखी दाने।',
    category: 'pooja',
    price: 850,
    inStock: false,
    mark: 'ரு',
    tone: 'deep',
  },
  {
    id: 'book-kanda-sashti',
    name: 'Kanda Sashti Kavasam',
    nameTA: 'கந்த சஷ்டி கவசம்',
    nameHI: 'कंद षष्ठी कवचम',
    blurb: 'Pocket edition with Tamil text, transliteration and English meaning.',
    blurbTA: 'தமிழ் பாடல், ஒலிபெயர்ப்பு, ஆங்கில விளக்கத்துடன் சிறிய பதிப்பு.',
    blurbHI: 'तमिल पाठ, लिप्यंतरण और अंग्रेज़ी अर्थ सहित जेबी संस्करण।',
    category: 'books',
    price: 90,
    inStock: true,
    mark: 'கந்',
    tone: 'green',
  },
  {
    id: 'book-thiruppugazh',
    name: 'Thiruppugazh selections',
    nameTA: 'திருப்புகழ் தேர்வு',
    nameHI: 'तिरुप्पुगळ चयन',
    blurb: 'Fifty songs of Arunagirinathar with notes on the tala of each.',
    blurbTA: 'அருணகிரிநாதரின் ஐம்பது பாடல்கள், ஒவ்வொன்றின் தாள விளக்கத்துடன்.',
    blurbHI: 'अरुणगिरिनाथर के पचास गीत, प्रत्येक के ताल की टिप्पणी सहित।',
    category: 'books',
    price: 240,
    inStock: true,
    mark: 'திரு',
    tone: 'gold',
  },
  {
    id: 'book-audio',
    name: 'Kavasam audio (USB)',
    nameTA: 'கவச ஒலி (USB)',
    nameHI: 'कवचम ऑडियो (USB)',
    blurb: 'Morning and evening recitation recorded at the sanctum, on a 16 GB drive.',
    blurbTA: 'மூலஸ்தானத்தில் பதிவான காலை, மாலைப் பாராயணம் — 16 GB டிரைவில்.',
    blurbHI: 'गर्भगृह में रिकॉर्ड पाठ, 16 GB ड्राइव पर।',
    category: 'books',
    price: 390,
    inStock: true,
    mark: 'ஒலி',
    tone: 'deep',
  },
  {
    id: 'gift-vel-pendant',
    name: 'Silver Vel pendant',
    nameTA: 'வெள்ளி வேல் தொங்கட்டான்',
    nameHI: 'चाँदी का वेल पेंडेंट',
    blurb: '92.5 silver, cast after the Vel held by the hilltop statue.',
    blurbTA: 'மலைமேல் சிலை ஏந்தும் வேலின் வடிவில், 92.5 வெள்ளியில்.',
    blurbHI: '92.5 चाँदी में, पहाड़ी मूर्ति के वेल की आकृति पर।',
    category: 'gifts',
    price: 1100,
    inStock: true,
    mark: 'வேல்',
    tone: 'gold',
  },
  {
    id: 'gift-statue-frame',
    name: '92-ft statue photo frame',
    nameTA: '92 அடி சிலை படச்சட்டம்',
    nameHI: '92 फुट मूर्ति फ़ोटो फ़्रेम',
    blurb: 'Kumbhabhishekam-morning photograph, printed and framed in teak.',
    blurbTA: 'கும்பாபிஷேக காலைப் புகைப்படம், தேக்குச் சட்டத்தில்.',
    blurbHI: 'कुंभाभिषेकम की सुबह का चित्र, सागौन फ़्रेम में।',
    category: 'gifts',
    price: 650,
    inStock: true,
    mark: '92',
    tone: 'deep',
  },
  {
    id: 'gift-peacock',
    name: 'Peacock brass bell',
    nameTA: 'மயில் பித்தளை மணி',
    nameHI: 'मोर पीतल घंटी',
    blurb: 'A small hand bell with the peacock handle used at the evening lamp.',
    blurbTA: 'மாலை தீபாராதனையில் பயன்படும் மயில் கைப்பிடி மணி.',
    blurbHI: 'संध्या दीपाराधना में प्रयुक्त मोर-हत्थे वाली छोटी घंटी।',
    category: 'gifts',
    price: 480,
    inStock: true,
    mark: 'மயி',
    tone: 'ember',
  },
];

export function productById(id: string): StoreProduct | undefined {
  return STORE_PRODUCTS.find((p) => p.id === id);
}

/** Postage is waived once the basket passes this amount. */
export const FREE_POSTAGE_ABOVE = 1500;
export const POSTAGE_FLAT = 80;

/** `AMT-STORE-261208-4821` — the reference printed on the counter slip. */
export function orderReference(date = new Date()): string {
  const stamp = [
    String(date.getFullYear()).slice(2),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('');
  const serial = String(Math.floor(Math.random() * 9000) + 1000);
  return `AMT-STORE-${stamp}-${serial}`;
}
