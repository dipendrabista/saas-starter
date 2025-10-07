'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/common/Button';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { ColorPicker } from '@/components/common/ColorPicker';
import { OrganizationSwitcher } from '@/components/layout/OrganizationSwitcher';
import { useTheme } from '@/hooks/useTheme';
import { Menu, X, User, LogOut } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@radix-ui/react-dropdown-menu';

export function Header() {
  const { user, logout } = useAuth();
  const { colorScheme, setColorScheme } = useTheme();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const pathname = usePathname();

  // Check if we're on a dashboard page (hide marketing links)
  const isDashboardPage =
    pathname?.startsWith('/dashboard') ||
    pathname?.startsWith('/organizations') ||
    pathname?.startsWith('/organization/') ||
    pathname?.startsWith('/tenant/') ||
    pathname?.startsWith('/admin') ||
    pathname?.startsWith('/profile') ||
    pathname?.startsWith('/settings');

  const handleSignOut = async () => {
    await logout();
    window.location.href = '/';
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur-sm supports-[backdrop-filter]:bg-background/90 shadow-soft">
      <div className="container flex h-16 items-center justify-between">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center space-x-2 group"
          aria-label="SaaS Starter - Go to homepage"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-primary/80 shadow-soft group-hover:shadow-glow transition-all duration-300 group-hover:scale-110">
            <span className="text-lg font-bold text-primary-foreground">S</span>
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
            SaaS Starter
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav
          className="hidden items-center space-x-6 md:flex"
          role="navigation"
          aria-label="Main navigation"
        >
          {/* Marketing links - only show on home page */}
          {!isDashboardPage && (
            <>
              <Link
                href="/features"
                className="text-sm font-medium text-muted-foreground transition-all duration-200 hover:text-foreground hover:scale-105 relative group"
              >
                Features
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-200 group-hover:w-full" />
              </Link>
              <Link
                href="/pricing"
                className="text-sm font-medium text-muted-foreground transition-all duration-200 hover:text-foreground hover:scale-105 relative group"
              >
                Pricing
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-200 group-hover:w-full" />
              </Link>
              <Link
                href="/docs"
                className="text-sm font-medium text-muted-foreground transition-all duration-200 hover:text-foreground hover:scale-105 relative group"
              >
                Docs
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-200 group-hover:w-full" />
              </Link>
              <Link
                href="/subscription"
                className="text-sm font-medium text-muted-foreground transition-all duration-200 hover:text-foreground hover:scale-105 relative group"
              >
                Subscription
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-200 group-hover:w-full" />
              </Link>
            </>
          )}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center space-x-4 md:flex">
          <ColorPicker
            currentScheme={colorScheme}
            onColorChange={setColorScheme}
          />
          <ThemeToggle />

          {user && isDashboardPage && <OrganizationSwitcher />}

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-9 w-9">
                  <User className="h-4 w-4" />
                  <span className="sr-only">User menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <div className="p-1">
                  {/* User Info Section */}
                  <div className="px-2 py-3 border-b border-border">
                    <div className="flex items-center space-x-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/80 text-primary-foreground text-sm font-semibold">
                        {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {user?.name || 'User'}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {user?.email || 'user@example.com'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Menu Items */}
                  <div className="py-1">
                    <Link
                      href="/dashboard"
                      className="block w-full px-2 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground rounded-sm"
                    >
                      Dashboard
                    </Link>
                    <Link
                      href="/organizations"
                      className="block w-full px-2 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground rounded-sm"
                    >
                      My Organizations
                    </Link>
                    <Link
                      href="/profile"
                      className="block w-full px-2 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground rounded-sm"
                    >
                      Profile
                    </Link>
                    <Link
                      href="/settings"
                      className="block w-full px-2 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground rounded-sm"
                    >
                      Settings
                    </Link>
                    <button
                      onClick={handleSignOut}
                      className="flex w-full items-center px-2 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground rounded-sm"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Sign out
                    </button>
                  </div>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center space-x-2">
              <Button variant="ghost" asChild>
                <Link href="/auth/login">Sign in</Link>
              </Button>
              <Button asChild>
                <Link href="/auth/signup">Get started</Link>
              </Button>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label={
            isMobileMenuOpen ? 'Close mobile menu' : 'Open mobile menu'
          }
          aria-expanded={isMobileMenuOpen}
          aria-controls="mobile-navigation"
        >
          {isMobileMenuOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
          <span className="sr-only">Toggle menu</span>
        </Button>
      </div>

      {/* Mobile Navigation */}
      {isMobileMenuOpen && (
        <div
          id="mobile-navigation"
          className="border-t bg-background md:hidden"
        >
          <div className="container space-y-4 py-4">
            <nav
              className="flex flex-col space-y-2"
              role="navigation"
              aria-label="Mobile navigation"
            >
              {/* Marketing links - only show on home page */}
              {!isDashboardPage && (
                <>
                  <Link
                    href="/features"
                    className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Features
                  </Link>
                  <Link
                    href="/pricing"
                    className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Pricing
                  </Link>
                  <Link
                    href="/docs"
                    className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Docs
                  </Link>
                  <Link
                    href="/subscription"
                    className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Subscription
                  </Link>
                  <Link
                    href="/color-customization"
                    className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Colors
                  </Link>
                </>
              )}

              {/* Dashboard links - only show on dashboard pages */}
              {isDashboardPage && (
                <>
                  <Link
                    href="/organizations"
                    className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Organizations
                  </Link>
                  {(user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN') && (
                    <Link
                      href="/admin"
                      className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      Admin
                    </Link>
                  )}
                </>
              )}
            </nav>

            <div className="flex items-center justify-between border-t pt-4">
              <div className="flex items-center space-x-2">
                <ColorPicker
                  currentScheme={colorScheme}
                  onColorChange={setColorScheme}
                />
                <ThemeToggle />
              </div>

              {user ? (
                <div className="flex items-center space-x-2">
                  <Button variant="ghost" asChild>
                    <Link href="/dashboard">Dashboard</Link>
                  </Button>
                  <Button variant="ghost" asChild>
                    <Link href="/organizations">Organizations</Link>
                  </Button>
                  <Button variant="outline" onClick={handleSignOut}>
                    Sign out
                  </Button>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Button variant="ghost" asChild>
                    <Link href="/auth/login">Sign in</Link>
                  </Button>
                  <Button asChild>
                    <Link href="/auth/signup">Get started</Link>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
