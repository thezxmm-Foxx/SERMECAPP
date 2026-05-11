'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuotations } from '@/contexts/QuotationContext';
import { useAuthGuard } from '@/hooks/useAuthGuard';
import { QuotationCard } from '@/components/quotations/QuotationCard';
import { BottomNav } from '@/components/layout/BottomNav';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search } from 'lucide-react';
import { QuotationStatus } from '@/lib/types';

export default function QuotationsPage() {
  const { user, isLoading } = useAuthGuard();
  const { quotations, getFilteredQuotations } = useQuotations();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeStatus, setActiveStatus] = useState<QuotationStatus | 'all'>('all');

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Filter quotations
  let filtered = activeStatus === 'all' 
    ? quotations 
    : getFilteredQuotations(activeStatus as QuotationStatus);

  if (searchTerm) {
    const term = searchTerm.toLowerCase();
    filtered = filtered.filter(q =>
      q.clientName.toLowerCase().includes(term) ||
      q.vehiclePlate.toLowerCase().includes(term) ||
      q.id.toLowerCase().includes(term)
    );
  }

  // Sort by newest first
  filtered = filtered.sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const statusTabs = [
    { label: 'Todas', value: 'all' },
    { label: 'Borrador', value: 'draft' },
    { label: 'Enviada', value: 'sent' },
    { label: 'Aprobada', value: 'approved' },
    { label: 'Rechazada', value: 'rejected' },
  ] as const;

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-card border-b border-border px-4 py-4">
        <h1 className="text-2xl font-display font-bold text-primary mb-4">Cotizaciones</h1>

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Buscar por cliente, placa o ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 w-full"
          />
        </div>

        {/* Status Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4">
          {statusTabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setActiveStatus(tab.value)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                activeStatus === tab.value
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="px-4 pt-4">
        {filtered.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">
              {searchTerm ? 'No se encontraron cotizaciones' : 'Sin cotizaciones aún'}
            </p>
            {!searchTerm && (
              <Link href="/quotations/create">
                <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
                  <Plus className="w-4 h-4 mr-2" />
                  Crear Primera Cotización
                </Button>
              </Link>
            )}
          </div>
        ) : (
          <div>
            {filtered.map((quotation) => (
              <QuotationCard key={quotation.id} quotation={quotation} />
            ))}
          </div>
        )}
      </div>

      {/* Floating Action Button */}
      <Link
        href="/quotations/create"
        className="fixed bottom-24 right-4 bg-primary hover:bg-primary/90 text-primary-foreground rounded-full p-4 shadow-lg transition-transform hover:scale-110"
      >
        <Plus className="w-6 h-6" />
      </Link>

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  );
}
