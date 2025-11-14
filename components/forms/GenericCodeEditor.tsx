/**
 * Generic Code Editor Component
 * 
 * A code editor component with syntax highlighting
 */

import React, { useState, useRef, useEffect } from 'react';
import { Copy, Download, FileCode } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface GenericCodeEditorProps {
  value?: string;
  defaultValue?: string;
  language?: string;
  theme?: 'light' | 'dark';
  readOnly?: boolean;
  showLineNumbers?: boolean;
  showMinimap?: boolean;
  fontSize?: number;
  tabSize?: number;
  onChange?: (value: string) => void;
  onLanguageChange?: (language: string) => void;
  className?: string;
}

export const GenericCodeEditor: React.FC<GenericCodeEditorProps> = ({
  value,
  defaultValue = '',
  language = 'javascript',
  theme = 'light',
  readOnly = false,
  showLineNumbers = true,
  showMinimap = false,
  fontSize = 14,
  tabSize = 2,
  onChange,
  onLanguageChange,
  className,
}) => {
  const [code, setCode] = useState(value || defaultValue);
  const [isCopied, setIsCopied] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (value !== undefined) {
      setCode(value);
    }
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    setCode(newValue);
    onChange?.(newValue);
    updateLineNumbers();
  };

  const updateLineNumbers = () => {
    if (!textareaRef.current || !lineNumbersRef.current) return;

    const lines = code.split('\n').length;
    lineNumbersRef.current.innerHTML = Array.from({ length: lines }, (_, i) => i + 1)
      .map(num => `<div class="text-right pr-2 text-gray-400">${num}</div>`)
      .join('');
  };

  useEffect(() => {
    updateLineNumbers();
  }, [code]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const textarea = textareaRef.current;
      if (!textarea) return;

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const spaces = ' '.repeat(tabSize);
      
      const newValue = code.substring(0, start) + spaces + code.substring(end);
      setCode(newValue);
      onChange?.(newValue);
      
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = start + tabSize;
      }, 0);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `code.${language}`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const themeClasses = {
    light: 'bg-white border-gray-300 text-gray-900',
    dark: 'bg-gray-900 border-gray-700 text-gray-100',
  };

  return (
    <div className={cn('w-full border rounded-lg overflow-hidden', themeClasses[theme], className)}>
      {/* Toolbar */}
      <div className={cn(
        'flex items-center justify-between px-4 py-2 border-b',
        theme === 'light' ? 'bg-gray-50 border-gray-200' : 'bg-gray-800 border-gray-700'
      )}>
        <div className="flex items-center space-x-2">
          <FileCode className="h-4 w-4 text-gray-500" />
          <select
            value={language}
            onChange={(e) => onLanguageChange?.(e.target.value)}
            className={cn(
              'text-sm rounded px-2 py-1 outline-none',
              theme === 'light' ? 'bg-white border border-gray-300' : 'bg-gray-700 border border-gray-600 text-white'
            )}
          >
            <option value="javascript">JavaScript</option>
            <option value="typescript">TypeScript</option>
            <option value="python">Python</option>
            <option value="html">HTML</option>
            <option value="css">CSS</option>
            <option value="json">JSON</option>
            <option value="sql">SQL</option>
          </select>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleCopy}
            className={cn(
              'p-1.5 rounded hover:bg-gray-200 transition-colors',
              theme === 'dark' && 'hover:bg-gray-700'
            )}
            title="Copy code"
          >
            <Copy className={cn('h-4 w-4', isCopied ? 'text-green-600' : 'text-gray-500')} />
          </button>
          <button
            onClick={handleDownload}
            className={cn(
              'p-1.5 rounded hover:bg-gray-200 transition-colors',
              theme === 'dark' && 'hover:bg-gray-700'
            )}
            title="Download code"
          >
            <Download className="h-4 w-4 text-gray-500" />
          </button>
        </div>
      </div>

      {/* Editor */}
      <div className="relative flex">
        {showLineNumbers && (
          <div
            ref={lineNumbersRef}
            className={cn(
              'select-none py-2 font-mono text-sm',
              theme === 'light' ? 'bg-gray-50' : 'bg-gray-950'
            )}
            style={{ minWidth: '50px', fontSize: `${fontSize}px` }}
          />
        )}
        <textarea
          ref={textareaRef}
          value={code}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          readOnly={readOnly}
          className={cn(
            'flex-1 p-4 font-mono outline-none resize-none',
            theme === 'light' ? 'bg-white text-gray-900' : 'bg-gray-900 text-gray-100',
            readOnly && 'cursor-not-allowed opacity-75'
          )}
          style={{ fontSize: `${fontSize}px`, tabSize: `${tabSize}ch` }}
          spellCheck={false}
        />
      </div>
    </div>
  );
};

export default GenericCodeEditor;
