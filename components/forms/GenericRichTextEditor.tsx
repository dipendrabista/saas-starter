/**
 * Generic Rich Text Editor Component
 * 
 * A rich text editor component
 */

import React, { useRef, useState } from 'react';
import { Bold, Italic, Underline, List, Link, AlignLeft, AlignCenter, AlignRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface GenericRichTextEditorProps {
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  showToolbar?: boolean;
  minHeight?: number;
  maxHeight?: number;
  onChange?: (html: string) => void;
  className?: string;
}

export const GenericRichTextEditor: React.FC<GenericRichTextEditorProps> = ({
  value,
  defaultValue = '',
  placeholder = 'Start typing...',
  showToolbar = true,
  minHeight = 200,
  maxHeight = 500,
  onChange,
  className,
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const [html, setHtml] = useState(value || defaultValue);

  const executeCommand = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
    updateContent();
  };

  const updateContent = () => {
    const content = editorRef.current?.innerHTML || '';
    setHtml(content);
    onChange?.(content);
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text/plain');
    document.execCommand('insertText', false, text);
    updateContent();
  };

  const toolbarButtons = [
    { icon: Bold, command: 'bold', title: 'Bold' },
    { icon: Italic, command: 'italic', title: 'Italic' },
    { icon: Underline, command: 'underline', title: 'Underline' },
    { separator: true },
    { icon: AlignLeft, command: 'justifyLeft', title: 'Align Left' },
    { icon: AlignCenter, command: 'justifyCenter', title: 'Align Center' },
    { icon: AlignRight, command: 'justifyRight', title: 'Align Right' },
    { separator: true },
    { icon: List, command: 'insertUnorderedList', title: 'Bullet List' },
    { icon: Link, command: 'createLink', title: 'Insert Link' },
  ];

  return (
    <div className={cn('w-full border border-gray-300 rounded-lg overflow-hidden', className)}>
      {showToolbar && (
        <div className="flex items-center space-x-1 px-3 py-2 bg-gray-50 border-b border-gray-200">
          {toolbarButtons.map((button, index) => {
            if ('separator' in button) {
              return <div key={index} className="w-px h-6 bg-gray-300 mx-1" />;
            }
            
            const Icon = button.icon!;
            return (
              <button
                key={index}
                onClick={() => executeCommand(button.command!)}
                className="p-2 hover:bg-gray-200 rounded transition-colors"
                title={button.title}
              >
                <Icon className="h-4 w-4" />
              </button>
            );
          })}
        </div>
      )}

      <div
        ref={editorRef}
        contentEditable
        onInput={updateContent}
        onPaste={handlePaste}
        dangerouslySetInnerHTML={{ __html: html }}
        className={cn(
          'w-full p-4 outline-none overflow-y-auto',
          `min-h-[${minHeight}px] max-h-[${maxHeight}px]`
        )}
        style={{
          minHeight: `${minHeight}px`,
          maxHeight: `${maxHeight}px`,
        }}
        data-placeholder={placeholder}
      />

      <style jsx>{`
        [contenteditable][data-placeholder]:empty:before {
          content: attr(data-placeholder);
          color: #9ca3af;
          pointer-events: none;
        }
      `}</style>
    </div>
  );
};

export default GenericRichTextEditor;
