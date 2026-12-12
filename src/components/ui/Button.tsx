import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/cn';

type Variant = 'primary' | 'secondary' | 'outline';

const BASE = 'type-button inline-flex min-h-11 items-center justify-center gap-2 cursor-pointer';

const VARIANTS: Record<Variant, string> = {
  primary: 'tactile-btn-primary rounded-pill px-6 py-2.5',
  secondary:
    'rounded-xs py-2 text-primary underline decoration-2 underline-offset-4 hover:text-ink',
  outline: 'tactile-btn-outline rounded-pill px-5 py-2',
};

/** Outline on a dark band uses a warm translucent tactile button. */
const OUTLINE_ON_DARK = 'tactile-btn-dark-outline rounded-pill px-5 py-2';

function variantClass(variant: Variant, onDark: boolean): string {
  return variant === 'outline' && onDark ? OUTLINE_ON_DARK : VARIANTS[variant];
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  onDark?: boolean;
};

export function Button({
  variant = 'primary',
  onDark = false,
  className,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button type={type} className={cn(BASE, variantClass(variant, onDark), className)} {...rest} />
  );
}

type ButtonLinkProps = {
  to: string;
  children: ReactNode;
  variant?: Variant;
  onDark?: boolean;
  className?: string;
};

/** An in-app link that looks like a button. */
export function ButtonLink({
  to,
  children,
  variant = 'primary',
  onDark = false,
  className,
}: ButtonLinkProps) {
  return (
    <Link to={to} className={cn(BASE, variantClass(variant, onDark), className)}>
      {children}
    </Link>
  );
}
