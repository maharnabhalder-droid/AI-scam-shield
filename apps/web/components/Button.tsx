'use client';

import React from 'react';
import { Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: React.ReactNode;
}

const VARIANT_STYLES: Record<ButtonVariant, React.CSSProperties> = {
  primary: {
    backgroundColor: 'var(--primary)',
    color: 'var(--primary-text)',
    border: '1px solid transparent',
    boxShadow: 'var(--shadow-sm)',
  },
  secondary: {
    backgroundColor: 'var(--surface)',
    color: 'var(--text)',
    border: '1px solid var(--glass-border)',
    boxShadow: 'var(--shadow-sm)',
  },
  ghost: {
    backgroundColor: 'transparent',
    color: 'var(--text)',
    border: '1px solid transparent',
  },
  danger: {
    backgroundColor: 'var(--danger)',
    color: '#ffffff',
    border: '1px solid transparent',
    boxShadow: 'var(--shadow-sm)',
  },
};

const SIZE_STYLES: Record<ButtonSize, React.CSSProperties> = {
  sm: { minHeight: '44px', padding: '0 14px', fontSize: '0.875rem' },
  md: { minHeight: '44px', padding: '0 18px', fontSize: '0.95rem' },
  lg: { minHeight: '48px', padding: '0 24px', fontSize: '1rem' },
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon,
  children,
  style,
  onClick,
  type = 'button',
  ...rest
}: ButtonProps) {
  const isBlocked = disabled || loading;

  return (
    <button
      type={type}
      disabled={isBlocked}
      aria-busy={loading || undefined}
      onClick={isBlocked ? undefined : onClick}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        borderRadius: 'var(--radius-md)',
        fontWeight: 600,
        cursor: isBlocked ? 'not-allowed' : 'pointer',
        opacity: isBlocked ? 0.65 : 1,
        transition: 'transform 160ms ease, box-shadow 160ms ease, background-color 160ms ease',
        ...VARIANT_STYLES[variant],
        ...SIZE_STYLES[size],
        ...style,
      }}
      onMouseDown={(e) => {
        if (!isBlocked) e.currentTarget.style.transform = 'scale(0.97)';
      }}
      onMouseUp={(e) => {
        e.currentTarget.style.transform = 'scale(1)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'scale(1)';
      }}
      {...rest}
    >
      {loading ? <Loader2 size={18} className="animate-spin-slow" aria-hidden="true" /> : icon}
      <span>{children}</span>
    </button>
  );
}
