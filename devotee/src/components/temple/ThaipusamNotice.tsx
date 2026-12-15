import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { X, ZoomIn, ZoomOut } from 'lucide-react';
import { useLanguage } from '@/hooks';
import { to12Hour } from '@shared/index';

const poster = '/images/events/thaipusam-2027-notice.jpg';
const copy = {
  en: {
    title: 'Festival programme',
    poster: 'Open the Tamil invitation full size',
    zoom: 'Zoom in on invitation',
    offering: 'Paal Kudam & Kavadi',
    arrival: 'Please arrive between 6 AM and noon. Bring only cow’s milk.',
    meals: 'Special annadanam',
    donation: 'Contact the temple office to sponsor meals or contribute to temple renovation.',
  },
  ta: {
    title: 'நிகழ்ச்சி நிரல்',
    poster: 'அழைப்பிதழை முழு அளவில் பார்க்க',
    zoom: 'அழைப்பிதழைப் பெரிதாக்கு',
    offering: 'பால்குடம் மற்றும் காவடி',
    arrival: 'காலை 6 மணி முதல் நண்பகல் 12 மணிக்குள் வரவும். பசும்பால் மட்டும் கொண்டு வரவும்.',
    meals: 'சிறப்பு அன்னதானம்',
    donation: 'அன்னதானம் மற்றும் கோவில் திருப்பணிக்கு நன்கொடை அளிக்கக் கோவில் நிர்வாகத்தைத் தொடர்புகொள்ளவும்.',
  },
  hi: {
    title: 'उत्सव का कार्यक्रम',
    poster: 'तमिल निमंत्रण पूरे आकार में देखें',
    zoom: 'निमंत्रण बड़ा करें',
    offering: 'पाल कुडम और कावड़ी',
    arrival: 'सुबह 6 बजे से दोपहर 12 बजे के बीच आएँ। केवल गाय का दूध लाएँ।',
    meals: 'विशेष अन्नदान',
    donation: 'अन्नदान या मंदिर के जीर्णोद्धार में सहयोग के लिए मंदिर प्रशासन से संपर्क करें।',
  },
};

const programme = [
  ['04:00', 'Temple opens with auspicious music', 'நடை திறப்பு, மங்கல இசை', 'मंगल संगीत के साथ मंदिर के द्वार खुलेंगे'],
  ['04:30', 'Maha Deeparadhana', 'மஹா தீபாராதனை', 'महा दीपाराधना'],
  ['09:00', 'Moola Mantra Homam', 'மூலமந்திர ஹோமம்', 'मूल मंत्र होम'],
  ['11:30', 'Vishesha Dravya Abhishekam', 'விசேஷ திரவிய அபிஷேகம்', 'विशेष द्रव्य अभिषेक'],
  ['12:00', 'Maha Poornahuti, Deeparadhana and Kalasam procession', 'மஹா பூர்ணாஹுதி, தீபாராதனை, கடம் புறப்பாடு', 'महा पूर्णाहुति, दीपाराधना और कलश यात्रा'],
  ['12:30', 'Thaipusam Maha Abhishekam, Maha Deeparadhana and prasadam distribution', 'தைப்பூச மஹா அபிஷேகம், மஹா தீபாராதனை, பிரசாதம் வழங்குதல்', 'थैपूसम महा अभिषेक, महा दीपाराधना और प्रसाद वितरण'],
  ['13:30', 'Temple closes for the afternoon', 'நடை சாத்துதல்', 'दोपहर के लिए मंदिर बंद होगा'],
  ['15:30', 'Temple reopens', 'நடை திறப்பு', 'मंदिर फिर खुलेगा'],
  ['18:00', 'Maha Deeparadhana', 'மஹா தீபாராதனை', 'महा दीपाराधना'],
  ['21:00', 'Temple closes', 'நடை சாத்துதல்', 'मंदिर बंद होगा'],
] as const;

function InvitationBanner() {
  // Align the photographed border with the frame, starting at (50, 5) in the 1536 × 2048 original.
  return (
    <span className="block aspect-[1410/1900] overflow-hidden">
      <img src={poster} width={1536} height={2048} alt=""
        className="max-w-none origin-top-left"
        style={{ width: '108.94%', transform: 'skew(1.15deg, -1.1deg) translate(-3.255%, -0.244%)' }} />
    </span>
  );
}

export function ThaipusamNotice() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [zoomed, setZoomed] = useState(false);
  const { t } = useTranslation();
  const { language } = useLanguage();
  const labels = copy[language];
  const column = { en: 1, ta: 2, hi: 3 }[language];

  return (
    <section aria-labelledby="thaipusam-programme" className="mt-5 grid gap-5 rounded-3xl border border-line bg-white p-4 sm:p-6 md:grid-cols-[43%_1fr] lg:gap-8">
      <button type="button" onClick={() => dialog.current?.showModal()} aria-haspopup="dialog"
        className="group mx-auto block w-full max-w-lg cursor-zoom-in self-start overflow-hidden rounded-xl border-2 border-temple-gold bg-temple-deep text-white shadow-card">
        <InvitationBanner />
        <span className="flex items-center justify-center gap-2 p-3 text-center text-sm font-semibold group-hover:underline">
          <ZoomIn size={18} aria-hidden />{labels.poster}
        </span>
      </button>
      <dialog ref={dialog} aria-label={labels.poster}
        className="m-auto max-h-[95dvh] w-[min(96vw,900px)] max-w-none overflow-hidden rounded-xl bg-temple-deep p-0 text-white backdrop:bg-black/80"
        onClose={() => setZoomed(false)}
        onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
        <form method="dialog" className="flex h-12 items-center justify-end gap-2 px-2">
          <button type="button" aria-label={labels.zoom} aria-pressed={zoomed}
            onClick={() => setZoomed(!zoomed)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-white/10">
            {zoomed ? <ZoomOut size={20} aria-hidden /> : <ZoomIn size={20} aria-hidden />}
          </button>
          <button type="submit" aria-label={t('common.close')} className="grid h-10 w-10 place-items-center rounded-full hover:bg-white/10">
            <X size={20} aria-hidden />
          </button>
        </form>
        <div key={String(zoomed)} className="max-h-[calc(95dvh-3rem)] overflow-auto overscroll-contain">
          <div className={zoomed ? 'w-[1410px]' : 'w-full'}><InvitationBanner /></div>
        </div>
      </dialog>
      <div>
        <h2 id="thaipusam-programme" className="font-display text-2xl font-bold text-temple-deep">{labels.title}</h2>
        <ol className="mt-2 divide-y divide-line text-sm xl:text-base">
          {programme.map(row => (
            <li key={row[0]} className="grid grid-cols-[5rem_1fr] gap-2 py-2 xl:grid-cols-[6rem_1fr] xl:py-3">
              <time dateTime={row[0]} className="font-semibold tabular-nums text-temple-deep">{to12Hour(row[0])}</time>
              <span>{row[column]}</span>
            </li>
          ))}
        </ol>
        <div className="mt-3 space-y-2 rounded-xl bg-ivory p-4 text-sm leading-relaxed">
          <p><strong className="block text-temple-deep">{labels.offering}</strong>{labels.arrival}</p>
          <p><strong className="block text-temple-deep">{labels.meals} · 10:00 AM – 8:30 PM</strong>{labels.donation}</p>
        </div>
      </div>
    </section>
  );
}
