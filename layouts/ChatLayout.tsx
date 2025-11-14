/**
 * Chat Layout
 * 
 * Messaging/chat interface layout
 */

'use client';

import React, { useState } from 'react';
import { useLayout } from '@/context/LayoutProvider';
import { AppHeader, AppFooter, AppSidebar } from '@/components/layout';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/lib/utils';
import { Send, Paperclip, Smile, Search, MoreVertical, Phone, Video } from 'lucide-react';

export interface ChatMessage {
  id: string;
  sender: {
    name: string;
    avatar?: string;
  };
  content: string;
  timestamp: string;
  isOwn: boolean;
}

export interface ChatContact {
  id: string;
  name: string;
  avatar?: string;
  lastMessage: string;
  timestamp: string;
  unread?: number;
  online?: boolean;
}

export interface ChatLayoutProps {
  children?: React.ReactNode;
  contacts?: ChatContact[];
  messages?: ChatMessage[];
  headerTitle?: string;
  headerLogo?: React.ReactNode;
  actions?: React.ReactNode;
  sidebarItems?: any[];
}

export const ChatLayout: React.FC<ChatLayoutProps> = ({
  children,
  contacts = [],
  messages = [],
  headerTitle,
  headerLogo,
  actions,
  sidebarItems = [],
}) => {
  const { config } = useLayout();
  const { colors } = useColorScheme();
  const [selectedContact, setSelectedContact] = useState<string | null>(null);
  const [messageInput, setMessageInput] = useState('');

  const defaultContacts: ChatContact[] = [
    { id: '1', name: 'John Doe', lastMessage: 'Hey, are you free today?', timestamp: '2m ago', unread: 2, online: true },
    { id: '2', name: 'Sarah Wilson', lastMessage: 'Thanks for the help!', timestamp: '1h ago', online: true },
    { id: '3', name: 'Mike Johnson', lastMessage: 'See you tomorrow', timestamp: '3h ago' },
    { id: '4', name: 'Emily Davis', lastMessage: 'Can we reschedule?', timestamp: '1d ago', unread: 1 },
  ];

  const defaultMessages: ChatMessage[] = [
    { id: '1', sender: { name: 'John Doe' }, content: 'Hey! How are you doing?', timestamp: '10:30 AM', isOwn: false },
    { id: '2', sender: { name: 'You' }, content: 'I\'m doing great, thanks for asking!', timestamp: '10:32 AM', isOwn: true },
    { id: '3', sender: { name: 'John Doe' }, content: 'That\'s awesome! Want to grab coffee later?', timestamp: '10:33 AM', isOwn: false },
    { id: '4', sender: { name: 'You' }, content: 'Sure, I\'d love to! What time works for you?', timestamp: '10:35 AM', isOwn: true },
  ];

  const displayContacts = contacts.length > 0 ? contacts : defaultContacts;
  const displayMessages = messages.length > 0 ? messages : defaultMessages;

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      {/* Main Header */}
      {config.header.enabled && (
        <AppHeader 
          title={headerTitle || 'Messages'} 
          logo={headerLogo}
          actions={actions}
          showSidebarToggle={config.sidebar.enabled}
        />
      )}
      
      <div className="flex flex-1 overflow-hidden">
        {/* Main Sidebar */}
        {config.sidebar.enabled && (
          <AppSidebar
            items={sidebarItems}
            brand={{ name: 'Messages' }}
            variant={config.sidebar.mini ? 'mini' : config.sidebar.collapsed ? 'mini' : 'default'}
          />
        )}
        
        {/* Contacts Sidebar */}
      <div className={cn(
        "w-80 bg-white dark:bg-gray-900 border-r",
        colors.border,
        "flex flex-col"
      )}>
        {/* Contacts Header */}
        <div className={cn(
          "p-4 border-b",
          colors.border
        )}>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search conversations..."
              className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg text-sm border-none outline-none text-gray-900 dark:text-gray-100"
            />
          </div>
        </div>

        {/* Contacts List */}
        <div className="flex-1 overflow-y-auto">
          {displayContacts.map((contact) => (
            <button
              key={contact.id}
              onClick={() => setSelectedContact(contact.id)}
              className={cn(
                "w-full px-4 py-3 flex items-center space-x-3 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors border-b",
                colors.border,
                selectedContact === contact.id && `${colors.bgLight} dark:${colors.bgDark}`
              )}
            >
              <div className="relative">
                <div className={`w-12 h-12 rounded-full ${colors.bg} flex items-center justify-center text-white font-semibold`}>
                  {contact.avatar || contact.name[0]}
                </div>
                {contact.online && (
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-gray-900"></div>
                )}
              </div>
              <div className="flex-1 text-left min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-gray-900 dark:text-gray-100 truncate">
                    {contact.name}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400 flex-shrink-0 ml-2">
                    {contact.timestamp}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                    {contact.lastMessage}
                  </p>
                  {contact.unread && (
                    <span className={`${colors.badge} text-white text-xs px-2 py-0.5 rounded-full flex-shrink-0 ml-2`}>
                      {contact.unread}
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Chat Header - shows contact info when selected */}
        {selectedContact && (
          <div className={cn(
            "bg-white dark:bg-gray-900 border-b-2",
            `${colors.border} dark:${colors.borderDark}`,
            "px-4 py-3 flex items-center justify-between h-16"
          )}>
            <div className="flex items-center space-x-3">
              <div className="relative">
                <div className={`w-10 h-10 rounded-full ${colors.bg} flex items-center justify-center text-white font-semibold`}>
                  {displayContacts.find(c => c.id === selectedContact)?.name[0] || 'U'}
                </div>
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-gray-900"></div>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                  {displayContacts.find(c => c.id === selectedContact)?.name}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">Online</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                <Phone className="h-5 w-5 text-gray-600 dark:text-gray-400" />
              </button>
              <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                <Video className="h-5 w-5 text-gray-600 dark:text-gray-400" />
              </button>
              <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                <MoreVertical className="h-5 w-5 text-gray-600 dark:text-gray-400" />
              </button>
            </div>
          </div>
        )}

        {/* Messages */}
        <main className={cn(
          'flex-1 overflow-y-auto bg-gray-100 dark:bg-gray-900 p-4 space-y-4',
          !selectedContact && 'flex items-center justify-center'
        )}>
          {selectedContact ? (
            displayMessages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "flex",
                  message.isOwn ? "justify-end" : "justify-start"
                )}
              >
                <div className={cn(
                  "max-w-md px-4 py-2 rounded-2xl",
                  message.isOwn
                    ? `${colors.bg} text-white`
                    : "bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                )}>
                  {!message.isOwn && (
                    <div className="text-xs font-semibold mb-1 opacity-70">
                      {message.sender.name}
                    </div>
                  )}
                  <p className="text-sm">{message.content}</p>
                  <div className="text-xs opacity-70 mt-1">
                    {message.timestamp}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center text-gray-500 dark:text-gray-400">
              <div className="text-6xl mb-4">💬</div>
              <p>Select a conversation to start chatting</p>
            </div>
          )}
        </main>

        {/* Message Input */}
        {selectedContact && (
          <div className={cn(
            "bg-white dark:bg-gray-900 border-t",
            colors.border,
            "p-4"
          )}>
            <div className="flex items-center space-x-2">
              <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                <Paperclip className="h-5 w-5 text-gray-600 dark:text-gray-400" />
              </button>
              <input
                type="text"
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 px-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg border-none outline-none text-gray-900 dark:text-gray-100"
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && messageInput.trim()) {
                    setMessageInput('');
                  }
                }}
              />
              <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                <Smile className="h-5 w-5 text-gray-600 dark:text-gray-400" />
              </button>
              <button
                disabled={!messageInput.trim()}
                className={cn(
                  "p-2 rounded-lg text-white",
                  messageInput.trim() ? colors.bg : "bg-gray-300 dark:bg-gray-700 cursor-not-allowed"
                )}
              >
                <Send className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}
        {config.footer.enabled && <AppFooter />}
      </div>
      </div>
    </div>
  );
};

export default ChatLayout;

