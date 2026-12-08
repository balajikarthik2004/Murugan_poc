import { BookOpen, Flame, Soup, type LucideIcon } from 'lucide-react';
import type { StoreCategory } from '@shared/index';
import { TEMPLE_ASSETS } from '@/components/temple/TempleHero';

export const CATEGORY_ICON: Record<StoreCategory, LucideIcon> = {
  prasadam: Soup,
  pooja: Flame,
  books: BookOpen,
};

export const CATEGORY_TILE: Record<StoreCategory, string> = {
  prasadam: 'bg-amber-50 text-[#B8731A]',
  pooja: 'bg-orange-50 text-[#C2410C]',
  books: 'bg-emerald-50 text-[#0B2F25]',
};

/** Store reference photographs keyed by product ID. */
export const PRODUCT_IMAGE: Record<string, string> = {
  'prasadam-panchamirtham': '/assets/store/photos/prasadam-panchamirtham.webp',
  'prasadam-vibhuti': '/assets/store/photos/prasadam-vibhuti.webp',
  'prasadam-kumkum': '/assets/store/photos/prasadam-kumkum.webp',
  'pooja-lamp': '/assets/store/photos/pooja-lamp.webp',
  'book-kanda-sashti': '/assets/store/photos/book-kanda-sashti.webp',
  'book-thiruppugazh': '/assets/store/photos/book-thiruppugazh.webp',
  'murugan-framed-photo': `${TEMPLE_ASSETS}shrine-murugan-illustration.png`,
  'murugan-vibhuthi-jawadhu': '/assets/store/photos/prasadam-vibhuti.webp',
  'murugan-silver-vel': `${TEMPLE_ASSETS}kandha-sashti-vel.png`,
  'murugan-palani-panchamirtham': '/assets/store/photos/prasadam-panchamirtham.webp',
};

export function productImageFor(id: string): string | undefined {
  return PRODUCT_IMAGE[id];
}
