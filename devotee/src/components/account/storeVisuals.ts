import { BookOpen, Flame, Gift, Soup, type LucideIcon } from 'lucide-react';
import type { StoreCategory } from '@shared/index';
import { TEMPLE_ASSETS } from '@/components/temple/TempleHero';

export const CATEGORY_ICON: Record<StoreCategory, LucideIcon> = {
  prasadam: Soup,
  pooja: Flame,
  books: BookOpen,
  gifts: Gift,
};

export const CATEGORY_TILE: Record<StoreCategory, string> = {
  prasadam: 'bg-amber-50 text-[#B8731A]',
  pooja: 'bg-orange-50 text-[#C2410C]',
  books: 'bg-emerald-50 text-[#0B2F25]',
  gifts: 'bg-[#0B2F25] text-[#F0BE60]',
};

/** Product image paths keyed by StoreProduct.id. */
export const PRODUCT_IMAGE: Record<string, string> = {
  'prasadam-panchamirtham': '/assets/store/prasadam-panchamirtham.svg',
  'prasadam-laddu': '/assets/store/prasadam-laddu.svg',
  'prasadam-vibhuti': '/assets/store/prasadam-vibhuti.svg',
  'prasadam-kumkum': '/assets/store/prasadam-kumkum.svg',
  'pooja-lamp': `${TEMPLE_ASSETS}festival-card-lamp.png`,
  'pooja-camphor': '/assets/store/pooja-camphor.svg',
  'pooja-archanai-kit': '/assets/store/pooja-archanai-kit.svg',
  'pooja-rudraksha': '/assets/store/pooja-rudraksha.svg',
  'book-kanda-sashti': '/assets/store/book-kanda-sashti.svg',
  'book-thiruppugazh': '/assets/store/book-thiruppugazh.svg',
  'book-audio': '/assets/store/book-audio.svg',
  'gift-vel-pendant': '/assets/store/gift-vel-pendant.svg',
  'gift-statue-frame': `${TEMPLE_ASSETS}hero-temple.png`,
  'gift-peacock': '/assets/store/gift-peacock.svg',
};

export function productImageFor(id: string): string | undefined {
  return PRODUCT_IMAGE[id];
}
