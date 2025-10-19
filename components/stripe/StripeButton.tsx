/**
 * Stripe Button Component
 * 
 * A reusable button component for Stripe operations.
 * Copy this file to your new project for consistent Stripe UI.
 */

'use client';

import { Button } from '@/components/common/Button';
import { useStripe } from '@/hooks/useStripe';
import { cn } from '@/lib/utils';

interface StripeButtonProps {
  plan: string;
  children: React.ReactNode;
  variant?: 'default' | 'outline' | 'gradient';
  size?: 'default' | 'sm' | 'lg' | 'xl';
  className?: string;
  disabled?: boolean;
  onSuccess?: (data: unknown) => void;
  onError?: (error: Error) => void;
}

export function StripeButton({
  plan,
  children,
  variant = 'default',
  size = 'default',
  className,
  disabled = false,
  onSuccess,
  onError,
}: StripeButtonProps) {
  const { handleUpgrade, isLoading, isAuthenticated } = useStripe({
    onSuccess,
    onError,
  });

  const handleClick = () => {
    if (!isAuthenticated) {
      // Redirect to sign in or show sign in modal
      return;
    }
    handleUpgrade(plan);
  };

  return (
    <Button
      variant={variant}
      size={size}
      className={cn(className)}
      onClick={handleClick}
      disabled={disabled || isLoading}
    >
      {isLoading ? 'Processing...' : children}
    </Button>
  );
}
