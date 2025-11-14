/**
 * Generic Markdown Editor Component
 * 
 * A markdown editor with live preview
 */

import React, { useState } from 'react';
import { Eye, FileText, Download } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface GenericMarkdownEditorProps {
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  showPreview?: boolean;
  showToolbar?: boolean;
  splitView?: boolean;
  onChange?: (value: string) => void;
  onPreviewChange?: (html: string) => void;
  className?: string;
}

export const GenericMarkdownEditor: React.FC<GenericMarkdownEditorProps> = ({
  value,
  defaultValue = '',
  placeholder = 'Start writing markdown...',
  showPreview = true,
  showToolbar = true,
  splitView = true,
  onChange,
  onPreviewChange,
  className,
}) => {
  const [markdown, setMarkdown] = useState(value || defaultValue);
  const [showPreviewOnly, setShowPreviewOnly] = useState(false);
  const [html, setHtml] = useState('');

  // Simple markdown to HTML converter (for demo)
  // In production, use a library like 'marked' or 'remark'
  const convertMarkdown = (md: string): string => {
    let html = md
      .replace(/^# (.*$)/gim, '<h1>$1</h1>')
      .replace(/^## (.*$)/gim, '<h2>$1</h2>')
      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
      .replace(/^#### (.*$)/gim, '<h4>$1</h4>')
      .replace(/^\*\*(.*)\*\*/gim, '<strong>$1</strong>')
      .replace(/^\*(.*)\*/gim, '<em>$1</em>')
      .replace(/`([^`]+)`/gim, '<code>$1</code>')
      .replace(/\[([^\]]+)\]\(([^)]+)\)/gim, '<a href="$2">$1</a>')
      .replace(/^\* (.*$)/gim, '<li>$1</li>')
      .replace(/\n\n/g, '</p><p>')
      .replace(/\n/g, '<br />');
    
    if (!html.startsWith('<p>')) html = '<p>' + html;
    if (!html.endsWith('</p>')) html = html + '</p>';
    
    return html;
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    setMarkdown(newValue);
    onChange?.(newValue);
    
    if (showPreview) {
      const convertedHtml = convertMarkdown(newValue);
      setHtml(convertedHtml);
      onPreviewChange?.(convertedHtml);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `document-${Date.now()}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const insertMarkdown = (before: string, after: string = '') => {
    const textarea = document.querySelector('textarea');
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = markdown.substring(start, end);
    
    const newValue = 
      markdown.substring(0, start) +
      before + selectedText + after +
      markdown.substring(end);
    
    setMarkdown(newValue);
    onChange?.(newValue);
    
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start + before.length,
        end + before.length
      );
    }, 0);
  };

  return (
    <div className={cn('w-full border border-gray-300 rounded-lg overflow-hidden', className)}>
      {showToolbar && (
        <div className="flex items-center justify-between px-4 py-2 bg-gray-50 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => insertMarkdown('**', '**')}
              className="px-2 py-1 text-sm font-bold hover:bg-gray-200 rounded"
              title="Bold"
            >
              B
            </button>
            <button
              onClick={() => insertMarkdown('*', '*')}
              className="px-2 py-1 text-sm italic hover:bg-gray-200 rounded"
              title="Italic"
            >
              I
            </button>
            <button
              onClick={() => insertMarkdown('`', '`')}
              className="px-2 py-1 text-sm font-mono hover:bg-gray-200 rounded"
              title="Code"
            >
              {'</>'}
            </button>
            <button
              onClick={() => insertMarkdown('# ', '')}
              className="px-2 py-1 text-sm hover:bg-gray-200 rounded"
              title="Heading"
            >
              H1
            </button>
            <button
              onClick={() => insertMarkdown('- ', '')}
              className="px-2 py-1 text-sm hover:bg-gray-200 rounded"
              title="List"
            >
              • List
            </button>
          </div>

          <div className="flex items-center space-x-2">
            {showPreview && (
              <button
                onClick={() => setShowPreviewOnly(!showPreviewOnly)}
                className="p-1.5 hover:bg-gray-200 rounded transition-colors"
                title={showPreviewOnly ? 'Show Editor' : 'Preview Only'}
              >
                <Eye className="h-4 w-4" />
              </button>
            )}
            <button
              onClick={handleDownload}
              className="p-1.5 hover:bg-gray-200 rounded transition-colors"
              title="Download"
            >
              <Download className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <div className={cn('flex', splitView && !showPreviewOnly && 'divide-x divide-gray-300')}>
        {(!showPreviewOnly || !showPreview) && (
          <div className={cn('flex-1', splitView && showPreview && 'w-1/2')}>
            <textarea
              value={markdown}
              onChange={handleChange}
              placeholder={placeholder}
              className="w-full h-96 p-4 font-mono text-sm outline-none resize-none border-0 focus:ring-0"
              style={{ fontFamily: 'monospace' }}
            />
          </div>
        )}

        {showPreview && (showPreviewOnly || splitView) && (
          <div className={cn(
            'flex-1 p-4 overflow-y-auto',
            splitView && !showPreviewOnly && 'w-1/2 h-96',
            showPreviewOnly && 'w-full'
          )}>
            <div
              className="prose max-w-none"
              dangerouslySetInnerHTML={{ __html: html || convertMarkdown(markdown) }}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default GenericMarkdownEditor;
