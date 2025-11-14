/**
 * AI Layout
 * 
 * AI-powered dashboard with chat assistant sidebar
 */

'use client';

import React, { useState } from 'react';
import { useLayout } from '@/context/LayoutProvider';
import { AppHeader, AppFooter, AppSidebar } from '@/components/layout';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/lib/utils';
import { Sparkles, Send, MessageSquare, Zap, TrendingUp, Activity } from 'lucide-react';

export interface AILayoutProps {
  children: React.ReactNode;
  headerTitle?: string;
  actions?: React.ReactNode;
  aiSuggestions?: string[];
  sidebarItems?: any[];
}

export const AILayout: React.FC<AILayoutProps> = ({
  children,
  headerTitle,
  actions,
  aiSuggestions = [],
  sidebarItems = [],
}) => {
  const { config } = useLayout();
  const { colors } = useColorScheme();
  const [aiOpen, setAiOpen] = useState(false);
  const [messages, setMessages] = useState([
    { id: '1', role: 'ai', text: 'Hello! I can help you analyze your data and provide insights.' },
  ]);

  const defaultSuggestions = [
    'Show me top performing products',
    'Analyze user engagement trends',
    'Generate sales report',
    'What are the key metrics?',
  ];

  const suggestions = aiSuggestions.length > 0 ? aiSuggestions : defaultSuggestions;

  return (
    <div className="flex h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-purple-50 to-pink-50 dark:from-gray-950 dark:via-purple-950/20 dark:to-pink-950/20">
      {/* Main Sidebar */}
      {config.sidebar.enabled && (
        <AppSidebar
          items={sidebarItems}
          brand={{ name: 'AI Dashboard' }}
          variant={config.sidebar.mini ? 'mini' : config.sidebar.collapsed ? 'mini' : 'default'}
        />
      )}
      
      <div className="flex flex-col flex-1 overflow-hidden w-full lg:w-auto">
        {config.header.enabled && (
          <div className={`bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b-2 ${colors.border} dark:${colors.borderDark} shadow-lg`}>
            <AppHeader 
              title={headerTitle || 'AI Dashboard'} 
              actions={
                <>
                  {actions}
                  <button
                    onClick={() => setAiOpen(!aiOpen)}
                    className={`relative p-2 rounded-lg ${colors.bg} text-white hover:${colors.hover} transition-all shadow-lg hover:scale-105`}
                  >
                    <Sparkles className="h-5 w-5" />
                    {!aiOpen && (
                      <span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full animate-pulse" />
                    )}
                  </button>
                </>
              }
            />
          </div>
        )}
        <main className={cn(
          'flex-1 overflow-y-auto relative bg-gray-50 dark:bg-gray-950',
          config.content.padding === 'sm' && 'p-2 sm:p-3',
          config.content.padding === 'md' && 'p-3 sm:p-4 md:p-6',
          config.content.padding === 'lg' && 'p-4 sm:p-6 lg:p-8',
        )}>
          {children}
        </main>
        {config.footer.enabled && <AppFooter />}
      </div>

      {/* AI Assistant Sidebar */}
      {aiOpen && (
        <div className={cn(
          "fixed inset-y-0 right-0 w-full sm:w-96 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl shadow-2xl z-50 flex flex-col",
          `border-l-2 ${colors.border} dark:${colors.borderDark}`
        )}>
          <div className={`p-4 border-b-2 ${colors.border} dark:${colors.borderDark} bg-gradient-to-r from-purple-500 to-pink-500`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                  <Sparkles className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-semibold text-white">AI Assistant</h3>
                  <p className="text-white/80 text-xs">Powered by AI</p>
                </div>
              </div>
              <button
                onClick={() => setAiOpen(false)}
                className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
              >
                <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-800 bg-gradient-to-br from-gray-50 to-purple-50/30 dark:from-gray-900 dark:to-purple-900/10">
            <h4 className="text-sm font-medium mb-3 text-gray-700 dark:text-gray-300">Quick Actions</h4>
            <div className="grid grid-cols-2 gap-2">
              <button className={`p-3 rounded-lg ${colors.bgLight} dark:${colors.bgDark} hover:${colors.bg} hover:text-white transition-all text-left group`}>
                <TrendingUp className="h-4 w-4 mb-1 group-hover:text-white" />
                <p className="text-xs font-medium">Analytics</p>
              </button>
              <button className={`p-3 rounded-lg ${colors.bgLight} dark:${colors.bgDark} hover:${colors.bg} hover:text-white transition-all text-left group`}>
                <Activity className="h-4 w-4 mb-1 group-hover:text-white" />
                <p className="text-xs font-medium">Insights</p>
              </button>
              <button className={`p-3 rounded-lg ${colors.bgLight} dark:${colors.bgDark} hover:${colors.bg} hover:text-white transition-all text-left group`}>
                <Zap className="h-4 w-4 mb-1 group-hover:text-white" />
                <p className="text-xs font-medium">Actions</p>
              </button>
              <button className={`p-3 rounded-lg ${colors.bgLight} dark:${colors.bgDark} hover:${colors.bg} hover:text-white transition-all text-left group`}>
                <MessageSquare className="h-4 w-4 mb-1 group-hover:text-white" />
                <p className="text-xs font-medium">Chat</p>
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  'flex items-start space-x-2',
                  msg.role === 'ai' ? 'justify-start' : 'justify-end'
                )}
              >
                {msg.role === 'ai' && (
                  <div className={`p-2 rounded-full ${colors.bg} text-white`}>
                    <Sparkles className="h-4 w-4" />
                  </div>
                )}
                <div
                  className={cn(
                    'max-w-[80%] rounded-lg p-3',
                    msg.role === 'ai'
                      ? `${colors.bgLight} dark:${colors.bgDark} ${colors.text} dark:${colors.textDark}`
                      : `${colors.bg} text-white`
                  )}
                >
                  <p className="text-sm">{msg.text}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Suggestions */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-800 space-y-2">
            <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">Suggestions:</p>
            {suggestions.map((suggestion, i) => (
              <button
                key={i}
                className={`w-full text-left px-3 py-2 text-xs rounded-lg ${colors.bgLight} dark:${colors.bgDark} hover:${colors.bg} hover:text-white transition-all`}
              >
                {suggestion}
              </button>
            ))}
          </div>

          {/* Input */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <div className="flex items-center space-x-2">
              <input
                type="text"
                placeholder="Ask AI anything..."
                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <button className={`p-2 ${colors.bg} text-white rounded-lg hover:${colors.hover} transition-colors`}>
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AILayout;

