'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useNotification } from '@/contexts/ToastContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

export default function ChangePasswordPage() {
  const router = useRouter();
  const { user, logout, changePassword } = useAuth();
  const { success, error: showError } = useNotification();
  const [currentPassword, setCurrentPassword] = useState('000000');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Redirect if user doesn't need to change password or not authenticated
  useEffect(() => {
    if (user && user.hasChangedPassword) {
      router.push('/quotations');
    }
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!newPassword || !confirmPassword) {
      setError('Please fill in all fields');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters long');
      return;
    }

    if (newPassword === currentPassword) {
      setError('New password cannot be the same as current password');
      return;
    }

    setIsLoading(true);

    try {
      await changePassword(currentPassword, newPassword);
      // Success - redirect to quotations
      success('Contraseña cambiada correctamente');
      router.push('/quotations');
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Error al cambiar la contraseña';
      setError(errorMsg);
      showError(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-display font-bold text-primary mb-2">
            Cambiar Contraseña
          </h1>
          <p className="text-muted-foreground text-sm">
            Debe cambiar su contraseña antes de acceder a la aplicación
          </p>
        </div>

        {/* Form Card */}
        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Current Password */}
            <div>
              <label htmlFor="currentPassword" className="text-sm font-medium text-foreground block mb-2">
                Contraseña Actual
              </label>
              <Input
                id="currentPassword"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                disabled={isLoading}
                className="w-full"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Contraseña por defecto: 000000
              </p>
            </div>

            {/* New Password */}
            <div>
              <label htmlFor="newPassword" className="text-sm font-medium text-foreground block mb-2">
                Nueva Contraseña
              </label>
              <Input
                id="newPassword"
                type="password"
                placeholder="Al menos 8 caracteres"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                disabled={isLoading}
                className="w-full"
              />
            </div>

            {/* Confirm Password */}
            <div>
              <label htmlFor="confirmPassword" className="text-sm font-medium text-foreground block mb-2">
                Confirmar Nueva Contraseña
              </label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="Reingrese su contraseña"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={isLoading}
                className="w-full"
              />
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md text-destructive text-sm">
                {error === 'Please fill in all fields' ? 'Complete todos los campos' : error === 'Passwords do not match' ? 'Las contraseñas no coinciden' : error === 'Password must be at least 8 characters long' ? 'La contraseña debe tener al menos 8 caracteres' : error === 'New password cannot be the same as current password' ? 'La nueva contraseña no puede ser igual a la actual' : error}
              </div>
            )}

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-2 h-10"
            >
              {isLoading ? 'Cambiando...' : 'Cambiar Contraseña'}
            </Button>

            {/* Logout Link */}
            <button
              type="button"
              onClick={logout}
              className="w-full py-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Cancelar / Cerrar Sesión
            </button>
          </form>
        </Card>

        {/* Requirements */}
        <div className="mt-6 p-4 bg-card border border-border rounded-lg">
          <h3 className="font-semibold text-foreground text-sm mb-2">Requisitos de Contraseña</h3>
          <ul className="text-xs text-muted-foreground space-y-1">
            <li>• Al menos 8 caracteres</li>
            <li>• Diferente a su contraseña actual</li>
            <li>• Las contraseñas deben coincidir</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
