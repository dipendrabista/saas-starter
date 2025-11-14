/**
 * Accessibility Checker Component
 * 
 * WCAG compliance checker
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Shield, AlertCircle, CheckCircle, X } from 'lucide-react';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/lib/utils';

interface AccessibilityIssue {
  id: string;
  type: 'error' | 'warning' | 'info';
  message: string;
  element?: string;
}

export const AccessibilityChecker: React.FC<{ className?: string }> = ({ className }) => {
  const { colors } = useColorScheme();
  const [isOpen, setIsOpen] = useState(false);
  const [issues, setIssues] = useState<AccessibilityIssue[]>([]);
  const [score, setScore] = useState<number>(100);

  const checkAccessibility = () => {
    const newIssues: AccessibilityIssue[] = [];

    // Check for missing alt text on images
    const images = document.querySelectorAll('img');
    images.forEach((img, index) => {
      if (!img.getAttribute('alt')) {
        newIssues.push({
          id: `img-${index}`,
          type: 'error',
          message: 'Image missing alt text',
          element: img.src || 'Unknown image',
        });
      }
    });

    // Check for missing labels on form inputs
    const inputs = document.querySelectorAll('input, textarea, select');
    inputs.forEach((input, index) => {
      const id = input.getAttribute('id');
      const label = id ? document.querySelector(`label[for="${id}"]`) : null;
      const ariaLabel = input.getAttribute('aria-label');
      const ariaLabelledBy = input.getAttribute('aria-labelledby');

      if (!label && !ariaLabel && !ariaLabelledBy) {
        newIssues.push({
          id: `input-${index}`,
          type: 'warning',
          message: 'Form input missing label',
          element: input.tagName.toLowerCase(),
        });
      }
    });

    // Check for color contrast
    const textElements = document.querySelectorAll('p, span, div, h1, h2, h3, h4, h5, h6');
    textElements.forEach((el, index) => {
      const style = window.getComputedStyle(el);
      const color = style.color;
      const bgColor = style.backgroundColor;
      
      // Simple contrast check (would need proper contrast calculation)
      if (color === bgColor || color === 'transparent') {
        newIssues.push({
          id: `contrast-${index}`,
          type: 'warning',
          message: 'Potential color contrast issue',
          element: el.tagName.toLowerCase(),
        });
      }
    });

    // Check for missing ARIA labels on interactive elements
    const buttons = document.querySelectorAll('button, a');
    buttons.forEach((btn, index) => {
      const text = btn.textContent?.trim() || '';
      const ariaLabel = btn.getAttribute('aria-label');
      
      if (!text && !ariaLabel && btn.getAttribute('aria-hidden') !== 'true') {
        newIssues.push({
          id: `button-${index}`,
          type: 'error',
          message: 'Interactive element missing accessible name',
          element: btn.tagName.toLowerCase(),
        });
      }
    });

    // Calculate score
    const errorCount = newIssues.filter(i => i.type === 'error').length;
    const warningCount = newIssues.filter(i => i.type === 'warning').length;
    const calculatedScore = Math.max(0, 100 - (errorCount * 10) - (warningCount * 5));

    setIssues(newIssues);
    setScore(calculatedScore);
  };

  useEffect(() => {
    if (isOpen) {
      checkAccessibility();
    }
  }, [isOpen]);

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className={cn(
          'fixed bottom-32 left-4 z-50 p-3 bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700',
          'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors',
          className
        )}
        title="Accessibility Checker"
      >
        <Shield className="h-5 w-5" />
      </button>
    );
  }

  const errors = issues.filter(i => i.type === 'error');
  const warnings = issues.filter(i => i.type === 'warning');
  const infos = issues.filter(i => i.type === 'info');

  return (
    <div className={cn('fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4', className)}>
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-gray-600 dark:text-gray-400" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Accessibility Checker
            </h2>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Score */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">Accessibility Score</span>
            <div className={cn(
              'flex items-center gap-2',
              score >= 90 ? 'text-green-600 dark:text-green-400' :
              score >= 70 ? 'text-yellow-600 dark:text-yellow-400' :
              'text-red-600 dark:text-red-400'
            )}>
              <span className="text-2xl font-bold">{score}</span>
              <span className="text-sm">/ 100</span>
            </div>
          </div>
          <div className="mt-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div
              className={cn(
                'h-2 rounded-full transition-all',
                score >= 90 ? 'bg-green-600' :
                score >= 70 ? 'bg-yellow-600' :
                'bg-red-600'
              )}
              style={{ width: `${score}%` }}
            />
          </div>
        </div>

        {/* Issues */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {errors.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-red-600 dark:text-red-400 mb-2 flex items-center gap-2">
                <AlertCircle className="h-4 w-4" />
                Errors ({errors.length})
              </h3>
              <div className="space-y-2">
                {errors.map((issue) => (
                  <div
                    key={issue.id}
                    className="p-3 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-lg"
                  >
                    <p className="text-sm text-red-900 dark:text-red-100">{issue.message}</p>
                    {issue.element && (
                      <p className="text-xs text-red-700 dark:text-red-300 mt-1">{issue.element}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {warnings.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-yellow-600 dark:text-yellow-400 mb-2 flex items-center gap-2">
                <AlertCircle className="h-4 w-4" />
                Warnings ({warnings.length})
              </h3>
              <div className="space-y-2">
                {warnings.map((issue) => (
                  <div
                    key={issue.id}
                    className="p-3 bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-800 rounded-lg"
                  >
                    <p className="text-sm text-yellow-900 dark:text-yellow-100">{issue.message}</p>
                    {issue.element && (
                      <p className="text-xs text-yellow-700 dark:text-yellow-300 mt-1">{issue.element}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {issues.length === 0 && (
            <div className="text-center py-8">
              <CheckCircle className="h-12 w-12 text-green-600 dark:text-green-400 mx-auto mb-3" />
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">No accessibility issues found!</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={checkAccessibility}
            className={cn(
              'w-full px-4 py-2 text-sm font-medium rounded-lg transition-colors',
              'bg-blue-600 text-white hover:bg-blue-700'
            )}
          >
            Re-check Accessibility
          </button>
        </div>
      </div>
    </div>
  );
};

