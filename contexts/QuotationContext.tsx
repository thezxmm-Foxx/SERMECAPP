'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Quotation, QuotationStatus, QuotationContextType } from '@/lib/types';
import { getQuotations, saveQuotations } from '@/lib/storage';

const QuotationContext = createContext<QuotationContextType | undefined>(undefined);

export function QuotationProvider({ children }: { children: React.ReactNode }) {
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load quotations from storage on mount
  useEffect(() => {
    const stored = getQuotations();
    setQuotations(stored);
    setIsLoaded(true);
  }, []);

  const addQuotation = (quotation: Quotation) => {
    const updated = [...quotations, quotation];
    setQuotations(updated);
    saveQuotations(updated);
  };

  const updateQuotation = (id: string, updatedData: Partial<Quotation>) => {
    const updated = quotations.map(q =>
      q.id === id ? { ...q, ...updatedData } : q
    );
    setQuotations(updated);
    saveQuotations(updated);
  };

  const getQuotation = (id: string) => {
    return quotations.find(q => q.id === id);
  };

  const deleteQuotation = (id: string) => {
    const updated = quotations.filter(q => q.id !== id);
    setQuotations(updated);
    saveQuotations(updated);
  };

  const getFilteredQuotations = (status?: QuotationStatus) => {
    if (!status) return quotations;
    return quotations.filter(q => q.status === status);
  };

  const value: QuotationContextType = {
    quotations,
    addQuotation,
    updateQuotation,
    getQuotation,
    deleteQuotation,
    getFilteredQuotations,
  };

  return (
    <QuotationContext.Provider value={value}>
      {children}
    </QuotationContext.Provider>
  );
}

export function useQuotations() {
  const context = useContext(QuotationContext);
  if (context === undefined) {
    throw new Error('useQuotations must be used within a QuotationProvider');
  }
  return context;
}
