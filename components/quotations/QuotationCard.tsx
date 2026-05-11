'use client';

import Link from 'next/link';
import { Quotation } from '@/lib/types';
import { formatCurrency } from '@/lib/auth';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ChevronRight } from 'lucide-react';

interface QuotationCardProps {
  quotation: Quotation;
}

export function QuotationCard({ quotation }: QuotationCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft':
        return 'bg-muted text-muted-foreground';
      case 'sent':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'approved':
        return 'bg-success text-white';
      case 'rejected':
        return 'bg-destructive text-white';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'draft':
        return 'Borrador';
      case 'sent':
        return 'Enviada';
      case 'approved':
        return 'Aprobada';
      case 'rejected':
        return 'Rechazada';
      default:
        return status;
    }
  };

  const createdDate = new Date(quotation.createdAt);
  const formattedDate = createdDate.toLocaleDateString('es-PE', {
    month: 'short',
    day: 'numeric',
  });

  return (
    <Link href={`/quotations/${quotation.id}`}>
      <Card className="p-4 cursor-pointer hover:shadow-md transition-shadow mb-3">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-foreground truncate">{quotation.clientName}</h3>
            <p className="text-sm text-muted-foreground">Placa: {quotation.vehiclePlate}</p>
          </div>
          <Badge className={`ml-2 flex-shrink-0 ${getStatusColor(quotation.status)}`}>
            {getStatusLabel(quotation.status)}
          </Badge>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-lg font-bold text-primary">
              {formatCurrency(quotation.total)}
            </p>
            <p className="text-xs text-muted-foreground">{formattedDate}</p>
          </div>
          <ChevronRight className="w-5 h-5 text-muted-foreground" />
        </div>
      </Card>
    </Link>
  );
}
