import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/cn';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

const VARIANTS: Record<Variant, string> = {
  // Temple Green commits; Saffron Gold invites. Gold is the warmer, more
  // devotional call — booking a darshan, sponsoring a meal — so it is the
  // secondary variant rather than a second primary.
  primary:
    'bg-temple-deep text-white font-semibold shadow-card hover:bg-temple-deep-700 hover:shadow-lift active:translate-y-px',
  secondary:
    'bg-gold-gradient text-temple-deep-900 font-bold shadow-card hover:shadow-glow active:translate-y-px',
  outline:
    'border border-temple-deep/25 bg-ivory-hi text-temple-deep font-semibold hover:border-temple-deep/50 hover:bg-ivory-lo active:translate-y-px',
  ghost: 'text-temple-deep font-semibold hover:bg-temple-deep/[0.06]',
  danger:
    'bg-temple-crimson text-white font-semibold shadow-card hover:bg-temple-crimson-700 active:translate-y-px',
};

const SIZES: Record<Size, string> = {
  sm: 'h-9 px-4 text-sm gap-1.5 rounded-lg',
  md: 'h-11 px-5 text-sm gap-2 rounded-xl',
  lg: 'h-13 px-7 text-base gap-2.5 rounded-xl',
};

interface BaseProps {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export type ButtonProps = BaseProps & ButtonHTMLAttributes<HTMLButtonElement>;

function classesFor({ variant = 'primary', size = 'md', fullWidth, className }: BaseProps) {
  return cn(
    'inline-flex items-center justify-center rounded-lg transition-all duration-200',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-temple-gold focus-visible:ring-offset-2',
    'disabled:cursor-not-allowed disabled:opacity-55',
    VARIANTS[variant],
    SIZES[size],
    fullWidth && 'w-full',
    className,
  );
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant, size, loading, fullWidth, leftIcon, rightIcon, children, className, disabled, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={classesFor({ variant, size, fullWidth, className })}
      {...rest}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : leftIcon}
      {children}
      {!loading && rightIcon}
    </button>
  );
});

interface ButtonLinkProps extends BaseProps {
  to: string;
  'aria-label'?: string;
}

/** Same visual treatment as Button, rendered as a router link. */
export function ButtonLink({
  to,
  variant,
  size,
  fullWidth,
  leftIcon,
  rightIcon,
  children,
  className,
  ...rest
}: ButtonLinkProps) {
  return (
    <Link to={to} className={classesFor({ variant, size, fullWidth, className })} {...rest}>
      {leftIcon}
      {children}
      {rightIcon}
    </Link>
  );
}
