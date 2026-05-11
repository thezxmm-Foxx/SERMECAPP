'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useQuotations } from '@/contexts/QuotationContext';
import { useAuthGuard } from '@/hooks/useAuthGuard';
import { useNotification } from '@/contexts/ToastContext';
import { generateId } from '@/lib/auth';
import { Quotation, QuotationItem } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { BottomNav } from '@/components/layout/BottomNav';
import { Plus, Trash2 } from 'lucide-react';

type Step = 'type' | 'client' | 'items' | 'photos' | 'review';

export default function CreateQuotationPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoading } = useAuthGuard();
  const { addQuotation, getQuotation, updateQuotation } = useQuotations();
  const { success, error: showError } = useNotification();
  const [currentStep, setCurrentStep] = useState<Step>('type');
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [items, setItems] = useState<QuotationItem[]>([]);
  const [showItemModal, setShowItemModal] = useState(false);
  const [vehicleType, setVehicleType] = useState('truck');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [vehiclePlate, setVehiclePlate] = useState('');
  const [vehicleVIN, setVehicleVIN] = useState('');
  const [serviceType, setServiceType] = useState('repair');
  const [diagnosis, setDiagnosis] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);

  // Item form data
  const [itemDescription, setItemDescription] = useState('');
  const [itemLaborHours, setItemLaborHours] = useState('');
  const [itemLaborRate, setItemLaborRate] = useState('150');
  const [itemPartsCost, setItemPartsCost] = useState('');
  const [itemQuantity, setItemQuantity] = useState('1');

  // Initialize search params on client side only
  useEffect(() => {
    const id = searchParams.get('editId');
    if (id) {
      setEditId(id);
      const quotation = getQuotation(id);
      if (quotation) {
        setIsEditing(true);
        setVehicleType(quotation.vehicleType);
        setClientName(quotation.clientName);
        setClientPhone(quotation.clientPhone);
        setClientEmail(quotation.clientEmail);
        setVehiclePlate(quotation.vehiclePlate);
        setVehicleVIN(quotation.vehicleVIN || '');
        setServiceType(quotation.serviceType);
        setDiagnosis(quotation.diagnosis);
        setItems(quotation.items);
        setPhotos(quotation.photos);
      }
    }
    setMounted(true);
  }, []);

  if (isLoading || !mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const calculateTotals = () => {
    const subtotal = items.reduce((acc, item) => {
      const labor = parseFloat(item.laborCost) || 0;
      const parts = parseFloat(item.partsCost) || 0;
      return acc + labor + parts;
    }, 0);

    const igv = subtotal * 0.18;
    const total = subtotal + igv;

    return { subtotal, igv, total };
  };

  const handleAddItem = () => {
    if (!itemDescription.trim()) return;

    const newItem: QuotationItem = {
      id: generateId(),
      description: itemDescription,
      quantity: parseInt(itemQuantity) || 1,
      laborHours: parseFloat(itemLaborHours) || 0,
      laborRate: parseFloat(itemLaborRate) || 150,
      laborCost: (parseFloat(itemLaborHours) || 0) * (parseFloat(itemLaborRate) || 150),
      partsCost: parseFloat(itemPartsCost) || 0,
    };

    setItems([...items, newItem]);
    setItemDescription('');
    setItemLaborHours('');
    setItemLaborRate('150');
    setItemPartsCost('');
    setItemQuantity('1');
    setShowItemModal(false);
  };

  const handleRemoveItem = (id: string) => {
    setItems(items.filter(item => item.id !== id));
  };

  const handleCreateQuotation = async () => {
    if (!user) return;

    const { subtotal, igv, total } = calculateTotals();

    if (isEditing && editId) {
      // Update existing quotation
      updateQuotation(editId, {
        clientName,
        clientPhone,
        clientEmail,
        vehiclePlate: vehiclePlate.toUpperCase(),
        vehicleVIN,
        serviceType,
        items,
        diagnosis,
        photos,
        subtotal,
        igv,
        total,
      });
      success('Cotización actualizada correctamente');
      router.push(`/quotations/${editId}`);
    } else {
      // Create new quotation
      const quotation: Quotation = {
        id: generateId(),
        clientName,
        clientPhone,
        clientEmail,
        vehiclePlate: vehiclePlate.toUpperCase(),
        vehicleVIN,
        vehicleType: vehicleType as any,
        serviceType,
        items,
        diagnosis,
        photos,
        status: 'draft',
        subtotal,
        igv,
        total,
        createdBy: user.id,
        createdAt: new Date(),
      };

      addQuotation(quotation);
      success('Cotización creada correctamente');
      router.push(`/quotations/${quotation.id}`);
    }
  };

  const handleNext = () => {
    const steps: Step[] = ['type', 'client', 'items', 'photos', 'review'];
    const currentIndex = steps.indexOf(currentStep);
    
    if (currentStep === 'type' && !vehicleType) {
      showError('Por favor selecciona un tipo de vehículo');
      return;
    }
    if (currentStep === 'client') {
      if (!clientName.trim() || !clientPhone.trim() || !clientEmail.trim() || !vehiclePlate.trim()) {
        showError('Por favor completa todos los campos requeridos');
        return;
      }
    }
    
    if (currentIndex < steps.length - 1) {
      setCurrentStep(steps[currentIndex + 1]);
    } else {
      handleCreateQuotation();
    }
  };

  const handleBack = () => {
    const steps: Step[] = ['type', 'client', 'items', 'photos', 'review'];
    const currentIndex = steps.indexOf(currentStep);
    if (currentIndex > 0) {
      setCurrentStep(steps[currentIndex - 1]);
    } else {
      router.back();
    }
  };

  const stepNumber = ['type', 'client', 'items', 'photos', 'review'].indexOf(currentStep) + 1;

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Top Navigation Bar - Fixed, No Gap */}
      <div className="flex-shrink-0 flex items-center justify-between px-4 py-3 bg-card border-b border-border gap-3">
        <button
          onClick={handleBack}
          className="flex-shrink-0 px-4 py-2 border border-border rounded-md hover:bg-muted text-foreground text-sm font-medium transition-colors"
        >
          ← Atrás
        </button>
        <h1 className="flex-1 text-center text-sm font-semibold text-foreground whitespace-nowrap">
          Nueva Cotización - Paso {stepNumber}/5
        </h1>
        <button
          onClick={handleNext}
          className="flex-shrink-0 px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md text-sm font-medium transition-colors"
        >
          Próximo
        </button>
      </div>

      {/* Main Content Area - Scrollable with proper padding */}
      <div className="flex-1 overflow-y-auto">
        <div className="px-4 py-4 space-y-4 pb-24">
          {/* Step 1: Vehicle Type */}
          {currentStep === 'type' && (
            <div className="space-y-4">
              <h2 className="font-semibold text-foreground text-lg">Tipo de Vehículo</h2>
              <div className="space-y-2">
                {[
                  { value: 'truck', label: 'Camión' },
                  { value: 'volquete', label: 'Volquete' },
                  { value: 'bus', label: 'Autobús' },
                  { value: 'tractor', label: 'Tractor' },
                  { value: 'heavyMachinery', label: 'Maquinaria Pesada' },
                  { value: 'lightVehicle', label: 'Vehículo Ligero' },
                ].map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setVehicleType(option.value)}
                    className={`w-full px-4 py-3 rounded-lg border-2 transition-all text-left font-medium text-base ${
                      vehicleType === option.value
                        ? 'border-red-600 bg-red-50 text-red-600'
                        : 'border-border bg-card text-foreground hover:border-red-300'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              <div className="pt-4 border-t border-border">
                <label className="text-sm font-medium text-foreground block mb-2">Tipo de Servicio</label>
                <select
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value as any)}
                  className="w-full px-3 py-2.5 border border-border rounded-md bg-background text-foreground"
                >
                  <option value="repair">Reparación</option>
                  <option value="maintenance">Mantenimiento</option>
                  <option value="inspection">Inspección</option>
                </select>
              </div>
            </div>
          )}

          {/* Step 2: Client Data */}
          {currentStep === 'client' && (
            <div className="space-y-4">
              <h2 className="font-semibold text-foreground">Información del Cliente</h2>
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-foreground block mb-1">Nombre</label>
                  <Input
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Nombre completo"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground block mb-1">Teléfono</label>
                  <Input
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="+51 ..."
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground block mb-1">Correo</label>
                  <Input
                    type="email"
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    placeholder="correo@ejemplo.com"
                  />
                </div>
              </div>

              <div className="border-t border-border pt-4">
                <h3 className="font-semibold text-foreground mb-3">Detalles del Vehículo</h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-foreground block mb-1">Placa</label>
                    <Input
                      value={vehiclePlate}
                      onChange={(e) => setVehiclePlate(e.target.value)}
                      placeholder="ABC-1234"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground block mb-1">VIN (Opcional)</label>
                    <Input
                      value={vehicleVIN}
                      onChange={(e) => setVehicleVIN(e.target.value)}
                      placeholder="Número de identificación del vehículo"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Items */}
          {currentStep === 'items' && (
            <div className="space-y-4">
              <h2 className="font-semibold text-foreground">Elementos de Servicio</h2>
              
              {items.length > 0 && (
                <div className="space-y-2">
                  {items.map((item) => (
                    <Card key={item.id} className="p-3">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1">
                          <p className="font-medium text-foreground text-sm">{item.description}</p>
                          <p className="text-xs text-muted-foreground">Cantidad: {item.quantity}</p>
                        </div>
                        <button
                          onClick={() => handleRemoveItem(item.id)}
                          className="text-destructive hover:text-destructive/80"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Mano de obra: ${item.laborCost.toFixed(2)}</span>
                        <span>Partes: ${item.partsCost.toFixed(2)}</span>
                      </div>
                    </Card>
                  ))}
                </div>
              )}

              <Button
                onClick={() => setShowItemModal(true)}
                variant="outline"
                className="w-full"
              >
                <Plus className="w-4 h-4 mr-2" />
                Agregar Elemento
              </Button>

              {showItemModal && (
                <div className="fixed inset-0 bg-black/50 flex items-end z-50">
                  <Card className="w-full rounded-t-2xl p-6 bg-card border border-border">
                    <h3 className="text-lg font-semibold mb-4 text-foreground">Nuevo Elemento</h3>
                    <div className="space-y-3 mb-4">
                      <Input
                        placeholder="Descripción"
                        value={itemDescription}
                        onChange={(e) => setItemDescription(e.target.value)}
                      />
                      <Input
                        type="number"
                        placeholder="Cantidad"
                        value={itemQuantity}
                        onChange={(e) => setItemQuantity(e.target.value)}
                      />
                      <Input
                        type="number"
                        placeholder="Horas de mano de obra"
                        value={itemLaborHours}
                        onChange={(e) => setItemLaborHours(e.target.value)}
                      />
                      <Input
                        type="number"
                        placeholder="Tarifa de mano de obra"
                        value={itemLaborRate}
                        onChange={(e) => setItemLaborRate(e.target.value)}
                      />
                      <Input
                        type="number"
                        placeholder="Costo de partes"
                        value={itemPartsCost}
                        onChange={(e) => setItemPartsCost(e.target.value)}
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => setShowItemModal(false)}
                        variant="outline"
                        className="flex-1"
                      >
                        Cancelar
                      </Button>
                      <Button
                        onClick={handleAddItem}
                        className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                      >
                        Agregar
                      </Button>
                    </div>
                  </Card>
                </div>
              )}

              <div className="border-t border-border pt-4">
                <h3 className="font-semibold text-foreground mb-3">Diagnóstico</h3>
                <textarea
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  placeholder="Describe el diagnóstico del vehículo..."
                  className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground min-h-24"
                />
              </div>
            </div>
          )}

          {/* Step 4: Photos */}
          {currentStep === 'photos' && (
            <div className="space-y-4">
              <h2 className="font-semibold text-foreground">Fotos</h2>
              <p className="text-sm text-muted-foreground">Añade fotos del vehículo y daños</p>
              <Button variant="outline" className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Agregar Fotos
              </Button>
            </div>
          )}

          {/* Step 5: Review */}
          {currentStep === 'review' && (
            <div className="space-y-4">
              <h2 className="font-semibold text-foreground text-lg">Resumen de Cotización</h2>
              {(() => {
                const { subtotal, igv, total } = calculateTotals();
                return (
                  <Card className="p-4 bg-primary/5 border border-border">
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Subtotal:</span>
                        <span className="font-medium text-foreground">S/. {subtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">IGV (18%):</span>
                        <span className="font-medium text-foreground">S/. {igv.toFixed(2)}</span>
                      </div>
                      <div className="border-t border-border pt-2 flex justify-between">
                        <span className="font-semibold text-foreground">Total:</span>
                        <span className="font-semibold text-red-600">S/. {total.toFixed(2)}</span>
                      </div>
                    </div>
                  </Card>
                );
              })()}

              <Button
                onClick={handleCreateQuotation}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-medium"
              >
                {isEditing ? 'Actualizar Cotización' : 'Crear Cotización'}
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Navigation Bar */}
      <BottomNav />
    </div>
  );
}
