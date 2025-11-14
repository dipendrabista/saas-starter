/**
 * Font Utilities
 * 
 * Standardized font classes for consistent typography across layouts
 */

export const fontSizes = {
  // Headings
  h1: 'text-2xl sm:text-3xl font-bold',
  h2: 'text-xl sm:text-2xl font-semibold',
  h3: 'text-lg sm:text-xl font-semibold',
  h4: 'text-base sm:text-lg font-semibold',
  
  // Body text
  body: 'text-sm sm:text-base',
  bodyLarge: 'text-base sm:text-lg',
  
  // Small text
  small: 'text-xs sm:text-sm',
  tiny: 'text-xs',
  
  // Labels & Buttons
  label: 'text-xs font-medium',
  button: 'text-sm font-medium',
  buttonSmall: 'text-xs font-medium',
  
  // Special
  caption: 'text-xs text-gray-500 dark:text-gray-400',
  stat: 'text-2xl sm:text-3xl font-bold',
  statLabel: 'text-xs font-medium text-gray-500 dark:text-gray-400',
} as const;

export const fontWeights = {
  normal: 'font-normal',
  medium: 'font-medium',
  semibold: 'font-semibold',
  bold: 'font-bold',
} as const;

// Typography classes for consistent usage
export const typography = {
  // Page titles (PageHeader)
  pageTitle: 'text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100',
  pageDescription: 'text-sm sm:text-base text-gray-600 dark:text-gray-400',
  
  // Section headers
  sectionTitle: 'text-lg sm:text-xl font-semibold text-gray-900 dark:text-gray-100',
  sectionDescription: 'text-sm text-gray-600 dark:text-gray-400',
  
  // Card titles
  cardTitle: 'text-base sm:text-lg font-semibold text-gray-900 dark:text-gray-100',
  cardDescription: 'text-sm text-gray-600 dark:text-gray-400',
  
  // Header title (AppHeader)
  headerTitle: 'text-lg sm:text-xl font-semibold text-gray-900 dark:text-gray-100',
  
  // Sidebar brand
  sidebarBrand: 'text-sm sm:text-base font-semibold text-gray-900 dark:text-gray-100',
  
  // List items
  listItem: 'text-sm text-gray-900 dark:text-gray-100',
  listItemSmall: 'text-xs text-gray-600 dark:text-gray-400',
  
  // Stats
  statValue: 'text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100',
  statLabel: 'text-xs font-medium text-gray-500 dark:text-gray-400',
  statChange: 'text-xs font-medium',
  
  // Badges
  badge: 'text-xs font-medium',
  
  // Buttons
  button: 'text-sm font-medium',
  buttonSmall: 'text-xs font-medium',
  
  // Form labels
  label: 'text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300',
  
  // Captions & hints
  caption: 'text-xs text-gray-500 dark:text-gray-400',
  hint: 'text-xs text-gray-400 dark:text-gray-500',
} as const;

