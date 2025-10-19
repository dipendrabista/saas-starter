/**
 * Payment Method Manager Component
 *
 * A component for managing customer payment methods.
 * Copy this file to your new project for payment method management.
 */

'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { H3, P } from '@/components/common/Typography';
import { CreditCard, Trash2, Star, Plus, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useConfirmation } from '@/components/common/ConfirmationModal';
import { toast } from 'sonner';
import type { PaymentMethod } from '@/lib/stripe';
import { logger } from '@/lib/logger';

interface PaymentMethodManagerProps {
  className?: string;
}

export function PaymentMethodManager({ className }: PaymentMethodManagerProps) {
  const { confirm, ConfirmationModal } = useConfirmation();
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    fetchPaymentMethods();
  }, []);

  const fetchPaymentMethods = async () => {
    try {
      const response = await fetch('/api/subscriptions/payment-methods');
      const data = await response.json();

      if (data.paymentMethods) {
        setPaymentMethods(data.paymentMethods);
      }
    } catch (error) {
      logger.error('Error fetching payment methods:', error as Error);
      toast.error('Failed to fetch payment methods');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSetDefault = async (paymentMethodId: string) => {
    setActionLoading(paymentMethodId);
    try {
      const response = await fetch('/api/subscriptions/payment-methods', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'set_default',
          paymentMethodId,
        }),
      });

      if (response.ok) {
        toast.success('Default payment method updated');
        fetchPaymentMethods();
      } else {
        toast.error('Failed to update default payment method');
      }
    } catch (error) {
      logger.error('Error setting default payment method:', error as Error);
      toast.error('Failed to update default payment method');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDetachPaymentMethod = async (paymentMethodId: string) => {
    const confirmed = await confirm(
      'Remove Payment Method',
      'Are you sure you want to remove this payment method?',
      { type: 'warning', confirmText: 'Remove' }
    );

    if (!confirmed) {
      return;
    }

    setActionLoading(paymentMethodId);
    try {
      const response = await fetch('/api/subscriptions/payment-methods', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'detach',
          paymentMethodId,
        }),
      });

      if (response.ok) {
        toast.success('Payment method removed');
        fetchPaymentMethods();
      } else {
        toast.error('Failed to remove payment method');
      }
    } catch (error) {
      logger.error('Error detaching payment method:', error as Error);
      toast.error('Failed to remove payment method');
    } finally {
      setActionLoading(null);
    }
  };

  const getCardIcon = (brand: string) => {
    switch (brand.toLowerCase()) {
      case 'visa':
        return '💳';
      case 'mastercard':
        return '💳';
      case 'amex':
        return '💳';
      case 'discover':
        return '💳';
      default:
        return '💳';
    }
  };

  const formatExpiryDate = (month: number, year: number) => {
    return `${month.toString().padStart(2, '0')}/${year.toString().slice(-2)}`;
  };

  if (isLoading) {
    return (
      <Card className={className}>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span className="ml-2">Loading payment methods...</span>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={cn('space-y-6', className)}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <CreditCard className="h-5 w-5" />
            <span>Payment Methods</span>
          </CardTitle>
          <CardDescription>
            Manage your payment methods and billing information
          </CardDescription>
        </CardHeader>
        <CardContent>
          {paymentMethods.length === 0 ? (
            <div className="text-center py-8">
              <CreditCard className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <H3 className="text-lg mb-2">No Payment Methods</H3>
              <P className="text-muted-foreground mb-4">
                You haven't added any payment methods yet.
              </P>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Payment Method
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {paymentMethods.map((pm) => (
                <div
                  key={pm.id}
                  className={cn(
                    'flex items-center justify-between p-4 border rounded-lg transition-colors',
                    pm.isDefault && 'border-primary bg-primary/5'
                  )}
                >
                  <div className="flex items-center space-x-4">
                    <div className="text-2xl">
                      {getCardIcon(pm.card?.brand || 'card')}
                    </div>
                    <div>
                      <div className="font-medium">
                        {pm.card?.brand.toUpperCase()} •••• {pm.card?.last4}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Expires{' '}
                        {pm.card &&
                          formatExpiryDate(pm.card.exp_month, pm.card.exp_year)}
                      </div>
                    </div>
                    {pm.isDefault && (
                      <div className="flex items-center space-x-1 text-primary">
                        <Star className="h-4 w-4 fill-current" />
                        <span className="text-sm font-medium">Default</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center space-x-2">
                    {!pm.isDefault && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleSetDefault(pm.id)}
                        disabled={actionLoading === pm.id}
                      >
                        {actionLoading === pm.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          'Set Default'
                        )}
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDetachPaymentMethod(pm.id)}
                      disabled={actionLoading === pm.id}
                      className="text-destructive hover:text-destructive"
                    >
                      {actionLoading === pm.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              ))}

              <div className="pt-4 border-t">
                <Button variant="outline" className="w-full">
                  <Plus className="mr-2 h-4 w-4" />
                  Add New Payment Method
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
      {ConfirmationModal}
    </div>
  );
}
