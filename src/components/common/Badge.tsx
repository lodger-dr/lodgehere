import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'available' | 'unavailable' | 'pending' | 'brand' | 'charcoal' | 'neutral';
  size?: 'sm' | 'md';
  dot?: boolean;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  size = 'md',
  dot = false,
  className = ''
}) => {
  const baseClasses = 'inline-flex items-center font-medium rounded-full';
  
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-[11px] gap-1',
    md: 'px-2.5 py-1 text-xs gap-1.5'
  };

  const variantClasses = {
    available: 'bg-emerald-50 text-emerald-700 border border-emerald-200/60',
    unavailable: 'bg-slate-100 text-slate-600 border border-slate-200',
    pending: 'bg-amber-50 text-amber-700 border border-amber-200/60',
    brand: 'bg-brand-orange-light text-brand-orange border border-orange-200/80 font-semibold',
    charcoal: 'bg-brand-charcoal text-white',
    neutral: 'bg-gray-100 text-gray-700 border border-gray-200/60'
  };

  const dotClasses = {
    available: 'bg-emerald-500',
    unavailable: 'bg-slate-400',
    pending: 'bg-amber-500',
    brand: 'bg-brand-orange',
    charcoal: 'bg-white',
    neutral: 'bg-gray-400'
  };

  return (
    <span className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}>
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${dotClasses[variant]} animate-pulse`} />}
      {children}
    </span>
  );
};