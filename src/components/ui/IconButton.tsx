import React from 'react';
import { LucideIcon } from 'lucide-react';

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: LucideIcon;
  label: string;
  variant?: 'ghost' | 'primary' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export default function IconButton({
  icon: Icon,
  label,
  variant = 'ghost',
  size = 'md',
  className = '',
  ...props
}: IconButtonProps) {
  const baseClasses = 'inline-flex items-center justify-center rounded-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variantClasses = {
    ghost: 'p-2 rounded-md hover:bg-black/5 dark:hover:bg-white/10',
    primary: 'p-2 rounded-md bg-white/10 hover:bg-white/20 border border-white/20',
    danger: 'p-2 rounded-md bg-red-50/10 hover:bg-red-500/10 text-red-600 border border-red-500/30'
  };
  
  const sizeClasses = {
    sm: 'h-8 w-8',
    md: 'h-9 w-9',
    lg: 'h-10 w-10'
  };
  
  const classes = `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`;
  
  return (
    <button
      className={classes}
      aria-label={label}
      {...props}
    >
      <Icon aria-hidden className="h-4 w-4" />
      <span className="sr-only">{label}</span>
    </button>
  );
}
