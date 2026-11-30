import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  icon?: React.ReactNode;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  icon,
  leftIcon,
  rightIcon,
  className = '',
  disabled,
  ...props
}) => {
  const baseClasses =
    'inline-flex items-center justify-center font-medium rounded-xl transition-all duration-150 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none select-none';

  const sizeClasses = {
    sm: 'text-xs px-3 py-2 gap-1.5',
    md: 'text-sm px-4 py-2.5 gap-2',
    lg: 'text-base px-5 py-3.5 gap-2.5'
  };

  const variantClasses = {
    primary:
      'bg-brand-orange text-white hover:bg-brand-orange-hover shadow-sm shadow-brand-orange/20',
    secondary:
      'bg-brand-charcoal text-white hover:bg-brand-charcoal-light shadow-sm',
    outline:
      'bg-white text-brand-charcoal border border-gray-200 hover:bg-gray-50',
    ghost:
      'bg-transparent text-brand-charcoal hover:bg-gray-100',
    danger:
      'bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200'
  };

  const widthClass = fullWidth ? 'w-full' : '';
  const renderedLeftIcon = icon || leftIcon;

  return (
    <button
      className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${widthClass} ${className}`}
      disabled={disabled}
      {...props}
    >
      {renderedLeftIcon && <span className="inline-flex shrink-0">{renderedLeftIcon}</span>}
      <span>{children}</span>
      {rightIcon && <span className="inline-flex shrink-0">{rightIcon}</span>}
    </button>
  );
};
