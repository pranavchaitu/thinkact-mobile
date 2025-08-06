import React, { createContext, useContext, useState } from 'react';
import { contentData } from '../data/contentData';

interface ChatContextType {
  searchContent: (query: string) => any[];
  getContentById: (id: string) => any;
  getRecentContent: () => any[];
  getContentByCategory: (category: string) => any[];
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const searchContent = (query: string) => {
    const lowerQuery = query.toLowerCase();
    return contentData.filter(item => 
      item.rfiName.toLowerCase().includes(lowerQuery) ||
      item.rfiTemplateDescription.toLowerCase().includes(lowerQuery) ||
      item.data[0]?.domain.toLowerCase().includes(lowerQuery) ||
      item.data[0]?.department.toLowerCase().includes(lowerQuery) ||
      item.data[0]?.searchedCategory.toLowerCase().includes(lowerQuery)
    );
  };

  const getContentById = (id: string) => {
    return contentData.find(item => item.id === id);
  };

  const getRecentContent = () => {
    return contentData
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .slice(0, 5);
  };

  const getContentByCategory = (category: string) => {
    return contentData.filter(item => 
      item.data[0]?.searchedCategory.toLowerCase().includes(category.toLowerCase()) ||
      item.data[0]?.domain.toLowerCase().includes(category.toLowerCase())
    );
  };

  return (
    <ChatContext.Provider value={{
      searchContent,
      getContentById,
      getRecentContent,
      getContentByCategory,
    }}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChatContext = () => {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChatContext must be used within a ChatProvider');
  }
  return context;
};