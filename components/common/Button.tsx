import * as React from 'react';
import { cn } from '@/lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link' | 'gradient';
  size?: 'default' | 'sm' | 'lg' | 'xl' | 'icon';
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'default', asChild = false, children, ...props }, ref) => {
    const variantClasses = {
      default: 'bg-gradient-to-r from-primary to-primary/90 text-primary-foreground hover:from-primary/90 hover:to-primary shadow-soft hover:shadow-glow hover:scale-105 active:scale-95',
      destructive: 'bg-gradient-to-r from-destructive to-destructive/90 text-destructive-foreground hover:from-destructive/90 hover:to-destructive shadow-soft hover:shadow-lg hover:scale-105 active:scale-95',
      outline: 'border border-input bg-background/50 backdrop-blur-sm hover:bg-accent hover:text-accent-foreground hover:border-primary/50 hover:shadow-soft hover:scale-105 active:scale-95',
      secondary: 'bg-gradient-to-r from-secondary to-secondary/90 text-secondary-foreground hover:from-secondary/80 hover:to-secondary shadow-soft hover:shadow-medium hover:scale-105 active:scale-95',
      ghost: 'hover:bg-accent hover:text-accent-foreground hover:scale-105 active:scale-95',
      link: 'text-primary underline-offset-4 hover:underline hover:text-primary/80',
      gradient: 'bg-gradient-to-r from-primary via-accent to-primary text-primary-foreground shadow-soft hover:shadow-glow hover:scale-105 active:scale-95 bg-[length:200%_200%] animate-gradient',
    };

    const sizeClasses = {
      default: 'h-10 px-4 py-2 text-sm',
      sm: 'h-9 rounded-md px-3 text-xs min-h-[36px]',
      lg: 'h-12 rounded-lg px-8 text-base',
      xl: 'h-14 rounded-xl px-10 text-lg',
      icon: 'h-10 w-10',
    };

    const baseClasses = 'inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-semibold ring-offset-background transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 relative overflow-hidden group min-h-[44px] min-w-[44px]';

    return (
      <button
        className={cn(
          baseClasses,
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        ref={ref}
        {...props}
      >
        {variant === 'gradient' && (
          <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 animate-shimmer" />
        )}
        <span className="relative z-10">{children}</span>
      </button>
    );
  }
);
Button.displayName = 'Button';

export { Button };
