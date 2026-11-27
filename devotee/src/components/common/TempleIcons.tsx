import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement> & { title?: string };

function base({ title, ...rest }: IconProps) {
  return {
    viewBox: '0 0 24 24',
    role: title ? ('img' as const) : ('presentation' as const),
    'aria-hidden': title ? undefined : true,
    ...rest,
  };
}

/** Om symbol — used as the temple mark and in the loading state. */
export function OmIcon({ title, ...props }: IconProps) {
  return (
    <svg {...base({ title, ...props })} fill="none" stroke="currentColor" strokeWidth={1.6}>
      {title && <title>{title}</title>}
      <path
        d="M6.2 9.4c1.5-2 4.3-1.7 5 .4.5 1.6-.6 3-2.1 3-1.3 0-2.2-1-2.1-2.2"
        strokeLinecap="round"
      />
      <path
        d="M4.1 15.2c0 2.2 2 3.6 4.3 3.6 3 0 5.1-2 5.1-4.8 0-1.6-.7-2.9-1.8-3.7"
        strokeLinecap="round"
      />
      <path d="M13.4 10.3c1.6-.6 3.3.2 3.9 1.7.7 1.8-.4 3.7-2.3 4" strokeLinecap="round" />
      <path d="M15.6 6.8c1 0 1.9.5 2.5 1.3" strokeLinecap="round" />
      <circle cx="18.6" cy="4.6" r="1" fill="currentColor" stroke="none" />
      <path d="M14.8 3.6c1.2-.9 2.8-.9 4 0" strokeLinecap="round" />
    </svg>
  );
}

/** Vel — Lord Muruga's spear. */
export function VelIcon({ title, ...props }: IconProps) {
  return (
    <svg {...base({ title, ...props })} fill="none" stroke="currentColor" strokeWidth={1.6}>
      {title && <title>{title}</title>}
      <path d="M12 2.5c2.6 2.4 4 5 4 7.3 0 2.3-1.8 3.7-4 3.7s-4-1.4-4-3.7c0-2.3 1.4-4.9 4-7.3Z" />
      <path d="M12 13.5V21.5" strokeLinecap="round" />
      <path d="M9.2 15.4h5.6" strokeLinecap="round" />
    </svg>
  );
}

/** Peacock — Muruga's vahana. */
export function PeacockIcon({ title, ...props }: IconProps) {
  return (
    <svg {...base({ title, ...props })} fill="none" stroke="currentColor" strokeWidth={1.5}>
      {title && <title>{title}</title>}
      <circle cx="12" cy="5.5" r="2" />
      <path d="M12 7.5v4.2" strokeLinecap="round" />
      <path d="M10.6 4.4 9 3.1M13.4 4.4 15 3.1" strokeLinecap="round" />
      <path d="M12 11.7c-3.6 0-6.5 2.6-6.5 5.8 0 2 1.4 3.5 3.1 3.5" strokeLinecap="round" />
      <path d="M12 11.7c3.6 0 6.5 2.6 6.5 5.8 0 2-1.4 3.5-3.1 3.5" strokeLinecap="round" />
      <circle cx="7.4" cy="16.4" r="1.1" />
      <circle cx="16.6" cy="16.4" r="1.1" />
      <circle cx="12" cy="18.6" r="1.1" />
    </svg>
  );
}

/** Lotus — used as a decorative divider. */
export function LotusIcon({ title, ...props }: IconProps) {
  return (
    <svg {...base({ title, ...props })} fill="none" stroke="currentColor" strokeWidth={1.5}>
      {title && <title>{title}</title>}
      <path d="M12 5.5c1.9 2 2.8 4 2.8 6.1 0 1.5-1.2 2.6-2.8 2.6s-2.8-1.1-2.8-2.6c0-2.1.9-4.1 2.8-6.1Z" />
      <path d="M9.2 13.4c-1.4-1.1-3-1.6-4.7-1.4.2 2.6 2.3 4.3 5 4.3" strokeLinecap="round" />
      <path d="M14.8 13.4c1.4-1.1 3-1.6 4.7-1.4-.2 2.6-2.3 4.3-5 4.3" strokeLinecap="round" />
      <path d="M4 17.5c2.2 2 5 3 8 3s5.8-1 8-3" strokeLinecap="round" />
    </svg>
  );
}

/** Gopuram silhouette — the temple tower. */
export function GopuramIcon({ title, ...props }: IconProps) {
  return (
    <svg {...base({ title, ...props })} fill="none" stroke="currentColor" strokeWidth={1.5}>
      {title && <title>{title}</title>}
      <path d="M12 2.2 14.4 5H9.6L12 2.2Z" />
      <path d="M9.6 5h4.8l1.2 3H8.4l1.2-3Z" />
      <path d="M8.4 8h7.2l1.3 3.4H7.1L8.4 8Z" />
      <path d="M7.1 11.4h9.8L18.4 15H5.6l1.5-3.6Z" />
      <path d="M5.6 15h12.8v6.3H5.6V15Z" />
      <path d="M10.6 21.3v-3.6a1.4 1.4 0 0 1 2.8 0v3.6" />
    </svg>
  );
}

/** Murugan silhouette with vel — hero decorative mark. */
export function MuruganIcon({ title, ...props }: IconProps) {
  return (
    <svg {...base({ title, ...props })} fill="none" stroke="currentColor" strokeWidth={1.5}>
      {title && <title>{title}</title>}
      <circle cx="11" cy="5" r="2.2" />
      <path d="M11 7.2c-2.3 0-4 1.7-4 3.9v3.3h1.6l.5 6.4h3.8l.5-6.4H15v-3.3c0-2.2-1.7-3.9-4-3.9Z" />
      <path d="M18.5 3.2c1.1 1.2 1.7 2.4 1.7 3.4 0 1-.8 1.7-1.7 1.7s-1.7-.7-1.7-1.7c0-1 .6-2.2 1.7-3.4Z" />
      <path d="M18.5 8.3V21" strokeLinecap="round" />
    </svg>
  );
}

/** A small decorative kolam divider. */
export function KolamDivider({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 16"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.2}
      aria-hidden
    >
      <path d="M2 8h34" strokeLinecap="round" />
      <path d="M84 8h34" strokeLinecap="round" />
      <circle cx="60" cy="8" r="4" />
      <path d="M60 1.5 62 8l-2 6.5L58 8l2-6.5Z" />
      <path d="M53.5 8 60 6l6.5 2-6.5 2-6.5-2Z" />
      <circle cx="44" cy="8" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="76" cy="8" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}
