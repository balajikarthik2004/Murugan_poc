import { cn } from '@/lib/cn';

type Size = 'sm' | 'md' | 'lg' | 'xl';

/**
 * The temple's own Murugan artwork, used as the brand mark.
 *
 * The source file is a 3 MB 1232px PNG, which has no business loading in a
 * header on a site where most traffic is mobile. These are pre-sized
 * derivatives: WebP first, PNG as the fallback, with width/height set so the
 * layout never shifts while the image decodes.
 */
const SIZES: Record<Size, { px: 96 | 192 | 512; cls: string }> = {
  sm: { px: 96, cls: 'h-9 w-9' },
  md: { px: 96, cls: 'h-11 w-11' },
  lg: { px: 192, cls: 'h-16 w-16' },
  xl: { px: 512, cls: 'h-full w-full' },
};

export function TempleLogo({
  size = 'md',
  className,
  alt = '',
  rounded = 'rounded-2xl',
}: {
  size?: Size;
  className?: string;
  /** Empty by default — the mark normally sits beside the temple name. */
  alt?: string;
  rounded?: string;
}) {
  const { px, cls } = SIZES[size];
  const webp = px === 512 ? '/brand/logo-512.webp' : `/brand/logo-${px}.webp`;
  const png = px === 512 ? '/brand/logo-192.png' : `/brand/logo-${px}.png`;

  return (
    <picture>
      <source srcSet={webp} type="image/webp" />
      <img
        src={png}
        width={px}
        height={px}
        alt={alt}
        aria-hidden={alt === '' ? true : undefined}
        loading={size === 'xl' ? 'eager' : 'lazy'}
        decoding="async"
        className={cn('shrink-0 object-cover', rounded, cls, className)}
      />
    </picture>
  );
}
