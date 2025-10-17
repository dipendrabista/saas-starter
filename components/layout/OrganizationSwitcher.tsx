'use client';

import React, { useState } from 'react';
import { useOrganization } from '@/contexts/OrganizationContext';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/common/DropdownMenu';
import {
  Building2,
  ChevronDown,
  Check,
  Plus,
  Settings,
  Users,
} from 'lucide-react';
import { useRouter } from 'next/navigation';

export function OrganizationSwitcher() {
  const { currentOrganization, organizations, switchOrganization, loading } =
    useOrganization();
  const [open, setOpen] = useState(false);
  const router = useRouter();

  if (loading) {
    return (
      <div className="flex items-center space-x-2 px-3 py-2">
        <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        <span className="text-sm text-muted-foreground">Loading...</span>
      </div>
    );
  }

  if (!currentOrganization) {
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={() => router.push('/organizations/create')}
        className="flex items-center space-x-2"
      >
        <Plus className="h-4 w-4" />
        <span>Create Organization</span>
      </Button>
    );
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="flex items-center space-x-2 min-w-0 max-w-64 px-3 py-2 h-9"
        >
          <Building2 className="h-4 w-4 flex-shrink-0 text-primary" />
          <div className="flex items-center space-x-2 flex-1 min-w-0">
            <span className="truncate font-medium text-sm">
              {currentOrganization.name}
            </span>
            {currentOrganization.isDefault && (
              <Badge
                variant="secondary"
                className="text-xs px-1.5 py-0.5 bg-primary/10 text-primary border-primary/20"
              >
                Default
              </Badge>
            )}
          </div>
          <ChevronDown className="h-3 w-3 flex-shrink-0 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-72">
        <DropdownMenuLabel className="text-xs text-muted-foreground">
          Organizations
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        {organizations.map((org) => (
          <DropdownMenuItem
            key={org.id}
            onClick={() => {
              switchOrganization(org.id);
              setOpen(false);
            }}
            className="flex items-center justify-between cursor-pointer px-3 py-2.5 hover:bg-muted/50"
          >
            <div className="flex items-center space-x-3 flex-1 min-w-0">
              <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Building2 className="h-4 w-4 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2 mb-1">
                  <span className="truncate font-medium text-sm">
                    {org.name}
                  </span>
                  {org.isDefault && (
                    <Badge
                      variant="secondary"
                      className="text-xs px-1.5 py-0.5 bg-primary/10 text-primary border-primary/20"
                    >
                      Default
                    </Badge>
                  )}
                </div>
                <div className="text-xs text-muted-foreground">
                  {org.description || 'Organization'}
                </div>
              </div>
            </div>
            {currentOrganization.id === org.id && (
              <Check className="h-4 w-4 text-primary flex-shrink-0" />
            )}
          </DropdownMenuItem>
        ))}

        <DropdownMenuSeparator />

        <DropdownMenuItem
          onClick={() => {
            router.push('/organizations/create');
            setOpen(false);
          }}
          className="cursor-pointer px-3 py-2.5 hover:bg-muted/50"
        >
          <div className="h-8 w-8 rounded-lg bg-green-500/100/20 dark:bg-green-900 flex items-center justify-center mr-3">
            <Plus className="h-4 w-4 text-green-600 dark:text-green-400 dark:text-green-400" />
          </div>
          <div>
            <div className="font-medium text-sm">Create Organization</div>
            <div className="text-xs text-muted-foreground">
              Add a new organization
            </div>
          </div>
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() => {
            router.push('/organizations');
            setOpen(false);
          }}
          className="cursor-pointer px-3 py-2.5 hover:bg-muted/50"
        >
          <div className="h-8 w-8 rounded-lg bg-blue-500/20 dark:bg-blue-900 flex items-center justify-center mr-3">
            <Settings className="h-4 w-4 text-blue-600 dark:text-blue-400 dark:text-blue-400" />
          </div>
          <div>
            <div className="font-medium text-sm">Manage Organizations</div>
            <div className="text-xs text-muted-foreground">
              View and edit organizations
            </div>
          </div>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
