/** Sample catalog for the temple store and Razorpay test checkout. */

export type StoreCategory = 'prasadam' | 'pooja' | 'books';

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
  /** Optional low-stock count shown as an amber pill (e.g. "Only 15 left"). */
  stockLeft?: number;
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
    category: 'pooja',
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
    id: 'murugan-framed-photo',
    name: 'Framed Deity Photo (8×10)',
    nameTA: 'முருகன் திருவுருவப் படம் (8×10)',
    nameHI: 'मुरुगन देव चित्र फ़्रेम (8×10)',
    blurb: 'Sacred 8×10 archival print of Lord Murugan in an antique teakwood temple frame.',
    blurbTA: 'தேக்குமரச் சட்டத்தில் 8×10 அருள்மிகு முருகன் திருவுருவப் படம்.',
    blurbHI: 'सागौन फ़्रेम में भगवान मुरुगन का 8×10 पावन चित्र।',
    category: 'pooja',
    price: 2499,
    inStock: true,
    mark: 'படம்',
    tone: 'deep',
  },
  {
    id: 'murugan-vibhuthi-jawadhu',
    name: 'Sacred Vibhuthi & Jawadhu Set',
    nameTA: 'திருநீறு & ஜவ்வாது தொகுப்பு',
    nameHI: 'पवित्र विभूति व जवादु सेट',
    blurb: 'Pure sanctum Vibhuthi paired with traditional fragrant Jawadhu herbal powder.',
    blurbTA: 'சன்னதி திருநீறு மற்றும் நறுமண ஜவ்வாது பொடி இணைந்த தொகுப்பு.',
    blurbHI: 'सन्निधि की शुद्ध विभूति और सुगंधित पारंपरिक जवादु चूर्ण।',
    category: 'prasadam',
    price: 749,
    inStock: true,
    mark: 'ஜவ்',
    tone: 'green',
  },
  {
    id: 'murugan-silver-vel',
    name: 'Silver Vel (Spear) Replica',
    nameTA: 'வெள்ளி வேல் (சிறு வடிவம்)',
    nameHI: 'चाँदी का वेल प्रतिकृति',
    blurb: 'Miniature silver-plated Vel, the divine weapon of Lord Murugan.',
    blurbTA: 'முருகப்பெருமானின் திருக்கர வேலின் வெள்ளிப் பூச்சுச் சிறு வடிவம்.',
    blurbHI: 'भगवान मुरुगन के दिव्य अस्त्र वेल की लघु रजत प्रतिकृति।',
    category: 'pooja',
    price: 2899,
    inStock: true,
    stockLeft: 15,
    mark: 'வேல்',
    tone: 'gold',
  },
  {
    id: 'murugan-palani-panchamirtham',
    name: 'Palani Panchamirtham (500g)',
    nameTA: 'பழனி பஞ்சாமிர்தம் (500 கிராம்)',
    nameHI: 'पलनी पंचामृत (500g)',
    blurb: 'Traditional 500g temple panchamirtham prepared with hill banana, honey, and jaggery.',
    blurbTA: 'மலை வாழை, தேன், வெல்லம் கலந்த பாரம்பரிய 500 கிராம் பஞ்சாமிர்தம்.',
    blurbHI: 'पहाड़ी केले, शहद और गुड़ से बना पारंपरिक 500 ग्राम पंचामृत।',
    category: 'prasadam',
    price: 999,
    inStock: true,
    mark: 'பழ',
    tone: 'ember',
  },
];

export function productById(id: string): StoreProduct | undefined {
  return STORE_PRODUCTS.find((p) => p.id === id);
}

/** Postage is waived when the basket reaches this amount. */
export const FREE_POSTAGE_ABOVE = 1500;
export const POSTAGE_FLAT = 80;
export const STORE_MAX_QUANTITY = 9;

export type Fulfilment = 'collect' | 'post';

export interface CartLine {
  productId: string;
  quantity: number;
}

export function resolveCart(lines: CartLine[], fulfilment: Fulfilment) {
  const resolved = lines.flatMap((line) => {
    const product = productById(line.productId);
    if (!product?.inStock) return [];
    return [{ ...line, product, lineTotal: product.price * line.quantity }];
  });
  const subtotal = resolved.reduce((sum, line) => sum + line.lineTotal, 0);
  const postage = fulfilment === 'post' && subtotal > 0 && subtotal < FREE_POSTAGE_ABOVE
    ? POSTAGE_FLAT
    : 0;
  return {
    lines: resolved,
    subtotal,
    postage,
    total: subtotal + postage,
    count: resolved.reduce((sum, line) => sum + line.quantity, 0),
  };
}
