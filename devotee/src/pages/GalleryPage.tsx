import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Badge, Tab, TabList, TabPanel, Tabs } from '@/components/ui';
import { GopuramIcon, LotusIcon, MuruganIcon, PageHeader, VelIcon } from '@/components/common';
import { cn } from '@/lib/cn';

type Category = 'temple' | 'festivals' | 'construction' | 'deities';

interface GalleryItem {
  id: string;
  title: string;
  category: Category;
  caption: string;
  /** Aspect ratio class, so the masonry grid has rhythm. */
  span: string;
  gradient: string;
  Icon: typeof GopuramIcon;
}

/**
 * Placeholder gallery.
 * Each tile is a generated gradient plate — replace `Icon`/`gradient` with a
 * real `<img src={item.url}>` once temple photography is supplied.
 */
const ITEMS: GalleryItem[] = [
  { id: 'g1', title: '92-ft Murugan at dawn', category: 'temple', caption: 'The statue catching first light from the Bagalur Road approach.', span: 'row-span-2', gradient: 'from-[#0B3026] to-[#D99628]', Icon: MuruganIcon },
  { id: 'g2', title: 'Rajagopuram', category: 'temple', caption: 'The entry gopuram at the foot of the hill steps.', span: '', gradient: 'from-[#12463A] to-[#EFC06B]', Icon: GopuramIcon },
  { id: 'g3', title: 'Karthikai Deepam', category: 'festivals', caption: 'Agal vilakkus lining the hill stairway on Deepam night.', span: '', gradient: 'from-[#06201A] to-[#E22E26]', Icon: LotusIcon },
  { id: 'g4', title: 'Thaipusam kavadi', category: 'festivals', caption: 'Devotees carrying kavadi up the steps at dawn.', span: 'row-span-2', gradient: 'from-[#E22E26] to-[#D99628]', Icon: VelIcon },
  { id: 'g5', title: 'Hillside levelling', category: 'construction', caption: 'Early groundwork on the hillside, 2023.', span: '', gradient: 'from-[#6B7B74] to-[#0B3026]', Icon: GopuramIcon },
  { id: 'g6', title: 'Statue installation', category: 'construction', caption: 'The 92-foot statue being raised ahead of the June 2025 consecration.', span: '', gradient: 'from-[#0B3026] to-[#D99628]', Icon: MuruganIcon },
  { id: 'g7', title: 'Moolavar sannadhi', category: 'deities', caption: 'The sanctum at the summit of the hill.', span: '', gradient: 'from-[#06201A] to-[#D99628]', Icon: VelIcon },
  { id: 'g8', title: 'Saneeswaran sannadhi', category: 'deities', caption: 'The dedicated Saneeswaran shrine, busiest on Saturdays.', span: '', gradient: 'from-[#051A14] to-[#6B7B74]', Icon: LotusIcon },
  { id: 'g9', title: 'Maha Kumbhabhishekam', category: 'festivals', caption: '3 November 2025 — thousands attended from across the district.', span: 'row-span-2', gradient: 'from-[#D99628] to-[#E22E26]', Icon: GopuramIcon },
  { id: 'g10', title: 'Annadanam hall', category: 'temple', caption: 'Meals served to every devotee, every day.', span: '', gradient: 'from-[#1A5A49] to-[#16834A]', Icon: LotusIcon },
  { id: 'g11', title: 'Prakaram at dusk', category: 'temple', caption: 'The pradakshina path after deeparadhanai.', span: '', gradient: 'from-[#0B3026] to-[#D99628]', Icon: GopuramIcon },
  { id: 'g12', title: 'Vinayagar sannadhi', category: 'deities', caption: 'First worship, at the foot of the steps.', span: '', gradient: 'from-[#12463A] to-[#D99628]', Icon: VelIcon },
];

const FILTERS: Array<{ id: 'all' | Category; labelKey: string }> = [
  { id: 'all', labelKey: 'gallery.filterAll' },
  { id: 'temple', labelKey: 'gallery.filterTemple' },
  { id: 'festivals', labelKey: 'gallery.filterFestivals' },
  { id: 'construction', labelKey: 'gallery.filterConstruction' },
  { id: 'deities', labelKey: 'gallery.filterDeities' },
];

export default function GalleryPage() {
  const { t } = useTranslation();
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [activeList, setActiveList] = useState<GalleryItem[]>(ITEMS);

  const current = lightbox !== null ? activeList[lightbox] : null;

  return (
    <>
      <PageHeader title={t('gallery.title')} subtitle={t('gallery.subtitle')} />

      <div className="container-page py-8">
        <Tabs defaultValue="all">
          <TabList>
            {FILTERS.map((filter) => (
              <Tab key={filter.id} value={filter.id}>
                {t(filter.labelKey)}
              </Tab>
            ))}
          </TabList>

          {FILTERS.map((filter) => {
            const list =
              filter.id === 'all' ? ITEMS : ITEMS.filter((item) => item.category === filter.id);
            return (
              <TabPanel key={filter.id} value={filter.id}>
                <Grid
                  items={list}
                  onOpen={(index) => {
                    setActiveList(list);
                    setLightbox(index);
                  }}
                />
              </TabPanel>
            );
          })}
        </Tabs>
      </div>

      {current && (
        <Lightbox
          item={current}
          onClose={() => setLightbox(null)}
          onPrev={() =>
            setLightbox((i) => (i === null ? null : (i - 1 + activeList.length) % activeList.length))
          }
          onNext={() => setLightbox((i) => (i === null ? null : (i + 1) % activeList.length))}
        />
      )}
    </>
  );
}

function Grid({ items, onOpen }: { items: GalleryItem[]; onOpen: (index: number) => void }) {
  const tiles = useMemo(() => items, [items]);

  return (
    <div className="grid auto-rows-[11rem] grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {tiles.map((item, index) => (
        <motion.button
          key={item.id}
          type="button"
          onClick={() => onOpen(index)}
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ delay: Math.min(index * 0.04, 0.25) }}
          className={cn(
            'group relative overflow-hidden rounded-xl bg-gradient-to-br text-left',
            item.gradient,
            item.span,
          )}
          aria-label={item.title}
        >
          <span className="absolute inset-0 grid place-items-center">
            <item.Icon className="h-14 w-14 text-ivory/25 transition-transform duration-500 group-hover:scale-110" />
          </span>
          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3">
            <span className="block text-xs font-semibold text-ivory">{item.title}</span>
          </span>
        </motion.button>
      ))}
    </div>
  );
}

function Lightbox({
  item,
  onClose,
  onPrev,
  onNext,
}: {
  item: GalleryItem;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const { t } = useTranslation();

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-maroon-dark/95 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label={t('common.close')}
        className="absolute right-4 top-4 rounded-full bg-ivory/10 p-2 text-ivory hover:bg-ivory/20"
      >
        <X className="h-5 w-5" aria-hidden />
      </button>

      <button
        type="button"
        onClick={onPrev}
        aria-label={t('common.back')}
        className="absolute left-3 rounded-full bg-ivory/10 p-2.5 text-ivory hover:bg-ivory/20"
      >
        <ChevronLeft className="h-6 w-6" aria-hidden />
      </button>

      <motion.div
        key={item.id}
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className={cn(
          'grid aspect-[4/3] w-full max-w-3xl place-items-center rounded-xl bg-gradient-to-br',
          item.gradient,
        )}
      >
        <item.Icon className="h-28 w-28 text-ivory/30" />
      </motion.div>

      <div className="mt-4 max-w-xl text-center">
        <Badge tone="gold">{item.category}</Badge>
        <h2 className="mt-2 font-display text-xl text-ivory">{item.title}</h2>
        <p className="mt-1 text-sm text-ivory/70">{item.caption}</p>
      </div>

      <button
        type="button"
        onClick={onNext}
        aria-label={t('common.next')}
        className="absolute right-3 rounded-full bg-ivory/10 p-2.5 text-ivory hover:bg-ivory/20"
      >
        <ChevronRight className="h-6 w-6" aria-hidden />
      </button>
    </div>
  );
}
