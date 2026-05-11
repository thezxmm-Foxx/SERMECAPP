'use client';

import { useState } from 'react';
import { useQuotations } from '@/contexts/QuotationContext';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthGuard } from '@/hooks/useAuthGuard';
import { BottomNav } from '@/components/layout/BottomNav';
import { Card } from '@/components/ui/card';
import { formatCurrency } from '@/lib/auth';
import { BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp } from 'lucide-react';

export default function ReportsPage() {
  const { user, isLoading } = useAuthGuard(['ADMIN', 'JF', 'AS']);
  const { quotations } = useQuotations();
  const [dateRange, setDateRange] = useState<'month' | 'quarter' | 'year'>('month');

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Get filtered quotations based on date range
  const getFilteredQuotations = () => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();
    const currentQuarter = Math.floor(currentMonth / 3);

    return quotations.filter(q => {
      const qDate = new Date(q.createdAt);
      const qYear = qDate.getFullYear();
      const qMonth = qDate.getMonth();
      const qQuarter = Math.floor(qMonth / 3);

      if (dateRange === 'month') {
        return qYear === currentYear && qMonth === currentMonth;
      } else if (dateRange === 'quarter') {
        return qYear === currentYear && qQuarter === currentQuarter;
      } else {
        return qYear === currentYear;
      }
    });
  };

  const filteredQuotations = getFilteredQuotations();

  // Calculate statistics
  const approved = filteredQuotations.filter(q => q.status === 'approved');
  const totalRevenue = approved.reduce((sum, q) => sum + q.total, 0);
  const averageQuotation = filteredQuotations.length > 0 ? filteredQuotations.reduce((sum, q) => sum + q.total, 0) / filteredQuotations.length : 0;
  const approvalRate = filteredQuotations.length > 0 ? (approved.length / filteredQuotations.length * 100).toFixed(1) : '0';
  const rejectionCount = filteredQuotations.filter(q => q.status === 'rejected').length;

  // Vehicle distribution
  const vehicleDistribution = Object.entries(
    filteredQuotations.reduce((acc, q) => {
      acc[q.vehicleType] = (acc[q.vehicleType] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([type, count]) => ({
    name: type.replace(/([A-Z])/g, ' $1').trim(),
    value: count,
  }));

  // Monthly data
  const monthlyData = Array.from({ length: 12 }, (_, i) => {
    const date = new Date(2026, i, 1);
    const month = date.toLocaleDateString('es-PE', { month: 'short' });
    const count = filteredQuotations.filter(q => {
      const qDate = new Date(q.createdAt);
      return qDate.getMonth() === i && qDate.getFullYear() === 2026;
    }).length;
    return { month, quotations: count };
  });

  // Worker statistics
  const workerStats = Object.entries(
    filteredQuotations.reduce((acc, q) => {
      acc[q.createdBy] = (acc[q.createdBy] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([workerId, count]) => ({
    worker: workerId.slice(0, 6),
    count,
  }));

  const COLORS = ['#E31E24', '#C9A84C', '#1a1a1a', '#10b981', '#3b82f6'];

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-card border-b border-border px-4 py-4">
        <h1 className="text-2xl font-display font-bold text-primary mb-3">Reportes</h1>

        {/* Date Range Selector */}
        <div className="flex gap-2">
          {(['month', 'quarter', 'year'] as const).map((range) => {
            const labels: Record<string, string> = {
              month: 'Mes',
              quarter: 'Trimestre',
              year: 'Año'
            };
            return (
              <button
                key={range}
                onClick={() => setDateRange(range)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  dateRange === range
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {labels[range]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div className="px-4 py-4 space-y-4">
        {/* Key Metrics */}
        <div className="grid grid-cols-2 gap-3">
          <Card className="p-4 bg-primary/5 border-primary/20">
            <p className="text-xs text-muted-foreground mb-1">Total Cotizaciones</p>
            <p className="text-2xl font-bold text-primary">{filteredQuotations.length}</p>
          </Card>

          <Card className="p-4 bg-success/5 border-success/20">
            <p className="text-xs text-muted-foreground mb-1">Aprobadas</p>
            <p className="text-2xl font-bold text-success">{approved.length}</p>
          </Card>

          <Card className="p-4 bg-amber-100/20 border-amber-200/50 dark:bg-amber-900/20">
            <p className="text-xs text-muted-foreground mb-1">Tasa Aprobación</p>
            <p className="text-2xl font-bold text-amber-600">{approvalRate}%</p>
          </Card>

          <Card className="p-4 bg-destructive/5 border-destructive/20">
            <p className="text-xs text-muted-foreground mb-1">Rechazadas</p>
            <p className="text-2xl font-bold text-destructive">{rejectionCount}</p>
          </Card>
        </div>

        {/* Revenue Section */}
        <Card className="p-4">
          <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            Resumen Financiero
          </h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Ingresos Totales (Aprobadas):</span>
              <span className="font-bold text-primary">{formatCurrency(totalRevenue)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Cotización Promedio:</span>
              <span className="font-bold text-foreground">{formatCurrency(averageQuotation)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Pendiente Aprobación:</span>
              <span className="font-bold text-foreground">
                {formatCurrency(
                  filteredQuotations
                    .filter(q => q.status === 'draft' || q.status === 'sent')
                    .reduce((sum, q) => sum + q.total, 0)
                )}
              </span>
            </div>
          </div>
        </Card>

        {/* Monthly Quotations Chart */}
        <Card className="p-4">
          <h3 className="font-semibold text-foreground mb-3">Cotizaciones Mensuales</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--card)',
                  border: `1px solid var(--border)`,
                  borderRadius: '0.5rem',
                }}
              />
              <Bar dataKey="quotations" fill="var(--primary)" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Vehicle Distribution */}
        {vehicleDistribution.length > 0 && (
          <Card className="p-4">
            <h3 className="font-semibold text-foreground mb-3">Distribución de Vehículos</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={vehicleDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {vehicleDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--card)',
                    border: `1px solid var(--border)`,
                    borderRadius: '0.5rem',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        )}

        {/* Worker Statistics */}
        {workerStats.length > 0 && (
          <Card className="p-4">
            <h3 className="font-semibold text-foreground mb-3">Cotizaciones por Trabajador</h3>
            <div className="space-y-2">
              {workerStats.map((stat) => (
                <div key={stat.worker} className="flex justify-between items-center">
                  <span className="text-sm text-foreground">{stat.worker}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary"
                        style={{
                          width: `${(stat.count / Math.max(...workerStats.map(s => s.count))) * 100}%`,
                        }}
                      />
                    </div>
                    <span className="font-semibold text-foreground min-w-[40px] text-right">
                      {stat.count}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Empty State */}
        {filteredQuotations.length === 0 && (
          <Card className="p-8 text-center">
            <p className="text-muted-foreground">No hay datos disponibles para este período</p>
            <p className="text-xs text-muted-foreground mt-2">Crea cotizaciones para ver reportes</p>
          </Card>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
