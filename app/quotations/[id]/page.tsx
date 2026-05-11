'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuotations } from '@/contexts/QuotationContext';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthGuard } from '@/hooks/useAuthGuard';
import { useChat } from '@/contexts/ChatContext';
import { useNotification } from '@/contexts/ToastContext';
import { formatCurrency } from '@/lib/auth';
import { generateId } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { BottomNav } from '@/components/layout/BottomNav';
import {
  CheckCircle,
  XCircle,
  Share2,
  MessageCircle,
  ArrowLeft,
  Edit2,
  Download,
  Trash2,
  X,
} from 'lucide-react';

interface Props {
  params: Promise<{
    id: string;
  }>;
}

export default function QuotationDetailPage({ params: paramsPromise }: Props) {
  const router = useRouter();
  const { user, isLoading } = useAuthGuard();
  const { getQuotation, updateQuotation, deleteQuotation } = useQuotations();
  const { addMessage } = useChat();
  const { success, error } = useNotification();
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [params, setParams] = React.useState<{ id: string } | null>(null);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);
  const [photoComment, setPhotoComment] = useState('');
  const [showPhotoModal, setShowPhotoModal] = useState(false);

  React.useEffect(() => {
    paramsPromise.then(setParams);
  }, [paramsPromise]);

  const quotation = params ? getQuotation(params.id) : null;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!quotation) {
    return (
      <div className="min-h-screen bg-background pb-24">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h1 className="text-2xl font-display font-bold text-primary">No Encontrada</h1>
          <button onClick={() => router.back()} className="text-primary">
            <ArrowLeft className="w-6 h-6" />
          </button>
        </div>
        <div className="flex items-center justify-center py-12">
          <p className="text-muted-foreground">Cotización no encontrada</p>
        </div>
        <BottomNav />
      </div>
    );
  }

  const handleApprove = () => {
    if (!user) return;
    updateQuotation(quotation.id, {
      status: 'approved',
      approverName: user.name,
      approverEmail: user.email,
    });
    
    // Add chat message
    addMessage({
      id: generateId(),
      senderName: user.name,
      senderRole: user.role,
      senderId: user.id,
      content: `Cotización #${quotation.id.slice(0, 6)} aprobada`,
      quotationId: quotation.id,
      timestamp: new Date(),
    });
    
    success('Cotización aprobada correctamente');
    router.back();
  };

  const handleReject = () => {
    if (!user) return;
    updateQuotation(quotation.id, {
      status: 'rejected',
      rejectionReason,
    });
    
    // Add chat message
    addMessage({
      id: generateId(),
      senderName: user.name,
      senderRole: user.role,
      senderId: user.id,
      content: `Cotización #${quotation.id.slice(0, 6)} rechazada${rejectionReason ? ': ' + rejectionReason : ''}`,
      quotationId: quotation.id,
      timestamp: new Date(),
    });
    
    setShowRejectModal(false);
    success('Cotización rechazada correctamente');
    router.back();
  };

  const handleShare = () => {
    const message = `SERMEC Quotation #${quotation.id}\nClient: ${quotation.clientName}\nPlate: ${quotation.vehiclePlate}\nTotal: ${formatCurrency(quotation.total)}\n\nCheck full details in the app.`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleShareInChat = () => {
    if (!user || !quotation) return;
    
    const message = `Cotización #${quotation.id.slice(0, 6)} - Cliente: ${quotation.clientName} | Placa: ${quotation.vehiclePlate} | Total: ${formatCurrency(quotation.total)}`;
    
    addMessage({
      id: generateId(),
      senderName: user.name,
      senderRole: user.role,
      senderId: user.id,
      content: message,
      quotationId: quotation.id,
      timestamp: new Date(),
    });
    
    success('Cotización compartida en el chat');
  };

  const handleDeleteQuotation = () => {
    if (!quotation) return;
    if (window.confirm('¿Estás seguro de que deseas eliminar esta cotización?')) {
      deleteQuotation(quotation.id);
      success('Cotización eliminada correctamente');
      router.push('/quotations');
    }
  };

  const handleAddPhotoComment = () => {
    if (!quotation || selectedPhotoIndex === null || !photoComment.trim() || !user) return;

    const newComment = {
      id: generateId(),
      photoIndex: selectedPhotoIndex,
      authorName: user.name,
      content: photoComment,
      createdAt: new Date(),
    };

    const existingComments = quotation.photoComments || [];
    updateQuotation(quotation.id, {
      photoComments: [...existingComments, newComment],
    });

    setPhotoComment('');
    success('Comentario agregado');
  };

  const getPhotoComments = (photoIndex: number) => {
    return (quotation?.photoComments || []).filter(c => c.photoIndex === photoIndex);
  };

  const handleEditQuotation = () => {
    if (!quotation) return;
    router.push(`/quotations/create?editId=${quotation.id}`);
  };

  const getStatusBadge = () => {
    switch (quotation.status) {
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

  const canApprove = user && ['JF', 'ADMIN', 'AS'].includes(user.role) && quotation.status === 'draft';
  const canReject = user && ['JF', 'ADMIN', 'AS'].includes(user.role) && quotation.status === 'draft';

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border bg-card sticky top-0 z-10">
        <button
          onClick={() => router.back()}
          className="text-primary hover:text-primary/80 transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-lg font-display font-bold text-primary flex-1 text-center">
          Cotización #{quotation.id.slice(0, 6)}
        </h1>
        <div className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadge()}`}>
          {quotation.status === 'draft' ? 'Borrador' : quotation.status === 'sent' ? 'Enviada' : quotation.status === 'approved' ? 'Aprobada' : 'Rechazada'}
        </div>
      </div>

      {/* Content */}
      <div className="px-4 py-4 space-y-4">
        {/* Client Information */}
        <Card className="p-4">
          <h2 className="font-semibold text-foreground mb-3">Información del Cliente</h2>
          <div className="space-y-2 text-sm">
            <p>
              <span className="text-muted-foreground">Nombre:</span>{' '}
              <span className="font-medium">{quotation.clientName}</span>
            </p>
            <p>
              <span className="text-muted-foreground">Teléfono:</span>{' '}
              <span className="font-medium">{quotation.clientPhone}</span>
            </p>
            <p>
              <span className="text-muted-foreground">Correo:</span>{' '}
              <span className="font-medium">{quotation.clientEmail}</span>
            </p>
          </div>
        </Card>

        {/* Vehicle Information */}
        <Card className="p-4">
          <h2 className="font-semibold text-foreground mb-3">Información del Vehículo</h2>
          <div className="space-y-2 text-sm">
            <p>
              <span className="text-muted-foreground">Tipo:</span>{' '}
              <span className="font-medium capitalize">{quotation.vehicleType}</span>
            </p>
            <p>
              <span className="text-muted-foreground">Placa:</span>{' '}
              <span className="font-medium uppercase">{quotation.vehiclePlate}</span>
            </p>
            {quotation.vehicleVIN && (
              <p>
                <span className="text-muted-foreground">VIN:</span>{' '}
                <span className="font-medium">{quotation.vehicleVIN}</span>
              </p>
            )}
            <p>
              <span className="text-muted-foreground">Tipo de Servicio:</span>{' '}
              <span className="font-medium capitalize">{quotation.serviceType}</span>
            </p>
          </div>
        </Card>

        {/* Items Table */}
        <Card className="p-4">
          <h2 className="font-semibold text-foreground mb-3">Elementos de Servicio</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 px-2 text-muted-foreground">Descripción</th>
                  <th className="text-right py-2 px-2 text-muted-foreground">Cantidad</th>
                  <th className="text-right py-2 px-2 text-muted-foreground">Mano de Obra</th>
                  <th className="text-right py-2 px-2 text-muted-foreground">Partes</th>
                  <th className="text-right py-2 px-2 text-muted-foreground">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {quotation.items.map((item) => (
                  <tr key={item.id} className="border-b border-border/50">
                    <td className="py-2 px-2 text-foreground">{item.description}</td>
                    <td className="text-right py-2 px-2 text-foreground">{item.quantity}</td>
                    <td className="text-right py-2 px-2 text-foreground">
                      {formatCurrency(item.laborHours * item.laborRatePerHour)}
                    </td>
                    <td className="text-right py-2 px-2 text-foreground">
                      {formatCurrency(item.partsCost * item.quantity)}
                    </td>
                    <td className="text-right py-2 px-2 font-semibold text-primary">
                      {formatCurrency(item.subtotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Diagnosis */}
        {quotation.diagnosis && (
          <Card className="p-4">
            <h2 className="font-semibold text-foreground mb-2">Diagnóstico</h2>
            <p className="text-sm text-foreground whitespace-pre-wrap">{quotation.diagnosis}</p>
          </Card>
        )}

        {/* Financial Summary */}
        <Card className="p-4 bg-primary/5 border-primary/20">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal:</span>
              <span className="font-medium">{formatCurrency(quotation.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">IGV (18%):</span>
              <span className="font-medium">{formatCurrency(quotation.igv)}</span>
            </div>
            <div className="flex justify-between border-t border-primary/20 pt-2">
              <span className="font-semibold">Total:</span>
              <span className="font-bold text-lg text-primary">
                {formatCurrency(quotation.total)}
              </span>
            </div>
          </div>
        </Card>

        {/* Photos */}
        {quotation.photos.length > 0 && (
          <Card className="p-4">
            <h2 className="font-semibold text-foreground mb-3">Fotos</h2>
            <div className="grid grid-cols-3 gap-2 mb-4">
              {quotation.photos.map((photo, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setSelectedPhotoIndex(idx);
                    setShowPhotoModal(true);
                  }}
                  className="w-full h-24 rounded-md overflow-hidden hover:opacity-80 transition-opacity border border-border"
                >
                  <img
                    src={photo}
                    alt={`Foto ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2 flex-wrap">
          <Button
            onClick={handleShare}
            variant="outline"
            className="flex-1 min-w-[120px]"
          >
            <Share2 className="w-4 h-4 mr-2" />
            WhatsApp
          </Button>
          <Button
            onClick={handleShareInChat}
            variant="outline"
            className="flex-1 min-w-[120px]"
          >
            <MessageCircle className="w-4 h-4 mr-2" />
            Compartir
          </Button>
          {canApprove && (
            <Button
              onClick={handleApprove}
              className="flex-1 min-w-[120px] bg-success hover:bg-success/90"
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Aprobar
            </Button>
          )}
          {canReject && (
            <Button
              onClick={() => setShowRejectModal(true)}
              variant="outline"
              className="flex-1 min-w-[120px] border-destructive text-destructive"
            >
              <XCircle className="w-4 h-4 mr-2" />
              Rechazar
            </Button>
          )}
          {quotation.status === 'draft' && (
            <Button
              onClick={handleEditQuotation}
              variant="outline"
              className="flex-1 min-w-[120px]"
            >
              <Edit2 className="w-4 h-4 mr-2" />
              Editar
            </Button>
          )}
          <Button
            onClick={handleDeleteQuotation}
            variant="outline"
            className="flex-1 min-w-[120px] border-destructive text-destructive"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Eliminar
          </Button>
        </div>
      </div>

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-end z-40">
          <Card className="w-full rounded-t-2xl p-6">
            <h3 className="text-lg font-semibold mb-4">Rechazar Cotización</h3>
            <Input
              type="text"
              placeholder="Motivo del rechazo (opcional)"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="mb-4"
            />
            <div className="flex gap-2">
              <Button
                onClick={() => setShowRejectModal(false)}
                variant="outline"
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleReject}
                className="flex-1 bg-destructive hover:bg-destructive/90 text-destructive-foreground"
              >
                Rechazar
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Photo Fullscreen Modal */}
      {showPhotoModal && selectedPhotoIndex !== null && quotation && (
        <div className="fixed inset-0 bg-black/95 z-50 flex flex-col">
          {/* Close Button */}
          <div className="flex justify-between items-center p-4 bg-black/50">
            <h3 className="text-white font-semibold">Foto {selectedPhotoIndex + 1} de {quotation.photos.length}</h3>
            <button
              onClick={() => setShowPhotoModal(false)}
              className="text-white hover:text-gray-300"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Photo */}
          <div className="flex-1 flex items-center justify-center overflow-auto">
            <img
              src={quotation.photos[selectedPhotoIndex]}
              alt="Foto expandida"
              className="max-w-full max-h-full object-contain"
            />
          </div>

          {/* Comments Section */}
          <div className="bg-card border-t border-border max-h-60 overflow-y-auto p-4 space-y-3">
            <div className="space-y-2">
              {getPhotoComments(selectedPhotoIndex).map(comment => (
                <div key={comment.id} className="bg-background p-2 rounded-md text-sm">
                  <p className="font-semibold text-primary text-xs">{comment.authorName}</p>
                  <p className="text-foreground text-xs mt-1">{comment.content}</p>
                  <p className="text-muted-foreground text-xs mt-1">
                    {new Date(comment.createdAt).toLocaleString('es-PE')}
                  </p>
                </div>
              ))}
            </div>

            {/* Add Comment */}
            <div className="flex gap-2 border-t border-border pt-3">
              <Input
                type="text"
                placeholder="Agregar comentario..."
                value={photoComment}
                onChange={(e) => setPhotoComment(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleAddPhotoComment();
                  }
                }}
                className="text-sm"
              />
              <Button
                onClick={handleAddPhotoComment}
                size="sm"
                disabled={!photoComment.trim()}
              >
                Enviar
              </Button>
            </div>
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  );
}
