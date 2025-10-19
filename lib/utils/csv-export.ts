/**
 * CSV Export Utility
 * 
 * Helper functions for exporting data to CSV
 */

export interface ExportColumn<T = any> {
  key: keyof T | string;
  label: string;
  format?: (value: React.FormEvent, item: T) => string;
}

export interface ExportOptions {
  filename?: string;
  includeHeaders?: boolean;
  delimiter?: string;
  newline?: string;
}

/**
 * Convert data to CSV string
 */
export function convertToCSV<T>(
  data: T[],
  columns: ExportColumn<T>[],
  options: ExportOptions = {}
): string {
  const {
    includeHeaders = true,
    delimiter = ',',
    newline = '\n',
  } = options;

  const rows: string[] = [];

  // Add headers
  if (includeHeaders) {
    const headers = columns.map((col) => escapeCSVValue(col.label));
    rows.push(headers.join(delimiter));
  }

  // Add data rows
  for (const item of data) {
    const values = columns.map((col) => {
      let value: React.FormEvent;
      
      if (typeof col.key === 'string' && col.key.includes('.')) {
        // Handle nested properties (e.g., "user.name")
        value = getNestedValue(item, col.key);
      } else {
        value = (item as any)[col.key];
      }

      // Format value if formatter is provided
      if (col.format) {
        value = col.format(value, item);
      }

      // Convert to string and escape
      return escapeCSVValue(String(value ?? ''));
    });

    rows.push(values.join(delimiter));
  }

  return rows.join(newline);
}

/**
 * Export data to CSV file
 */
export function exportToCSV<T>(
  data: T[],
  columns: ExportColumn<T>[],
  options: ExportOptions = {}
): void {
  const { filename = 'export.csv' } = options;

  // Convert to CSV
  const csv = convertToCSV(data, columns, options);

  // Create blob
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });

  // Create download link
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}

/**
 * Export table element to CSV
 */
export function exportTableToCSV(
  tableId: string,
  filename: string = 'table-export.csv'
): void {
  const table = document.getElementById(tableId) as HTMLTableElement;
  if (!table) {
    throw new Error(`Table with ID "${tableId}" not found`);
  }

  const rows: string[][] = [];

  // Get headers
  const headerRow = table.querySelector('thead tr');
  if (headerRow) {
    const headers = Array.from(headerRow.querySelectorAll('th')).map(
      (th) => escapeCSVValue(th.textContent?.trim() || '')
    );
    rows.push(headers);
  }

  // Get data rows
  const bodyRows = table.querySelectorAll('tbody tr');
  bodyRows.forEach((row) => {
    const cells = Array.from(row.querySelectorAll('td')).map(
      (td) => escapeCSVValue(td.textContent?.trim() || '')
    );
    rows.push(cells);
  });

  // Convert to CSV string
  const csv = rows.map((row) => row.join(',')).join('\n');

  // Download
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}

/**
 * Escape CSV value
 */
function escapeCSVValue(value: string): string {
  // If value contains comma, quote, or newline, wrap in quotes
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    // Escape quotes by doubling them
    value = value.replace(/"/g, '""');
    return `"${value}"`;
  }
  return value;
}

/**
 * Get nested property value
 */
function getNestedValue(obj: unknown, path: string): unknown {
  return path.split('.').reduce((current, prop) => current?.[prop], obj);
}

/**
 * Format common data types
 */
export const formatters = {
  date: (value: React.FormEvent): string => {
    if (!value) return '';
    const date = new Date(value);
    return date.toLocaleDateString();
  },

  datetime: (value: React.FormEvent): string => {
    if (!value) return '';
    const date = new Date(value);
    return date.toLocaleString();
  },

  currency: (value: React.FormEvent, currency: string = 'USD'): string => {
    if (value == null) return '';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(Number(value));
  },

  number: (value: React.FormEvent): string => {
    if (value == null) return '';
    return new Intl.NumberFormat('en-US').format(Number(value));
  },

  boolean: (value: React.FormEvent): string => {
    return value ? 'Yes' : 'No';
  },

  array: (value: React.FormEvent): string => {
    if (!Array.isArray(value)) return '';
    return value.join(', ');
  },

  truncate: (value: React.FormEvent, length: number = 50): string => {
    const str = String(value ?? '');
    return str.length > length ? str.substring(0, length) + '...' : str;
  },
};

/**
 * React hook for CSV export
 */
export function useCSVExport<T>() {
  const [isExporting, setIsExporting] = React.useState(false);

  const exportData = async (
    data: T[],
    columns: ExportColumn<T>[],
    options: ExportOptions = {}
  ) => {
    setIsExporting(true);
    try {
      // Add small delay for better UX
      await new Promise((resolve) => setTimeout(resolve, 100));
      exportToCSV(data, columns, options);
    } finally {
      setIsExporting(false);
    }
  };

  return { exportData, isExporting };
}

// React import for hook
import * as React from 'react';
import React from 'react';

