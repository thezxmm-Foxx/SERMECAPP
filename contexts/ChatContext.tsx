'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { ChatMessage, ChatContextType } from '@/lib/types';
import { getMessages, saveMessages } from '@/lib/storage';

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load messages from storage on mount
  useEffect(() => {
    const stored = getMessages();
    setMessages(stored);
    setIsLoaded(true);
  }, []);

  const addMessage = (message: ChatMessage) => {
    const updated = [...messages, message];
    setMessages(updated);
    saveMessages(updated);
  };

  const deleteMessage = (messageId: string, deleteForAll: boolean, userId: string) => {
    if (deleteForAll) {
      // Delete for everyone - remove the message completely
      const updated = messages.filter(m => m.id !== messageId);
      setMessages(updated);
      saveMessages(updated);
    } else {
      // Delete for myself - mark message as deleted for this user
      const updated = messages.map(m => {
        if (m.id === messageId) {
          return {
            ...m,
            content: '[Mensaje eliminado]',
            photos: undefined,
          };
        }
        return m;
      });
      setMessages(updated);
      saveMessages(updated);
    }
  };

  const getQuotationMessages = (quotationId: string) => {
    return messages.filter(m => m.quotationId === quotationId);
  };

  const value: ChatContextType = {
    messages,
    addMessage,
    deleteMessage,
    getQuotationMessages,
  };

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
}
