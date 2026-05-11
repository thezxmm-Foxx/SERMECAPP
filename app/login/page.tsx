'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useNotification } from '@/contexts/ToastContext';
import { initializeAppData } from '@/lib/initializeApp';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import Image from 'next/image';

export default function LoginPage() {
  const router = useRouter();
  const { user, login } = useAuth();
  const { success, error: showError } = useNotification();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [initialized, setInitialized] = useState(false);

  // Initialize app data on first load
  useEffect(() => {
    const initApp = async () => {
      await initializeAppData();
      setInitialized(true);
    };
    initApp();
  }, []);

  // Redirect if already logged in
  useEffect(() => {
    if (user && initialized) {
      router.push('/quotations');
    }
  }, [user, router, initialized]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await login(email, password);
      success('Ingreso exitoso');
      // Redirect will happen via useEffect above
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Error al ingresar';
      setError(errorMsg);
      showError(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        {/* Logo and Title */}
        <div className="text-center mb-8">
          <div className="w-24 h-24 mx-auto mb-4 relative">
            <img 
              src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/WhatsApp_Image_2026-02-18_at_9.50.50_PM__1_-removebg-preview-6Qy6Yj9ZHhJaEUWaRr3nA3clPRbLYP.png"
              alt="SERMEC Logo"
              className="w-full h-full object-contain"
            />
          </div>
          <h1 className="text-4xl font-display font-bold text-primary mb-2">
            SERMEC
          </h1>
          <p className="text-muted-foreground text-sm">
            Servicios Mecánicos - Gestión de Cotizaciones
          </p>
        </div>

        {/* Login Form Card */}
        <Card className="p-6 mb-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Input */}
            <div>
              <label htmlFor="email" className="text-sm font-medium text-foreground block mb-2">
                Correo Electrónico
              </label>
              <Input
                id="email"
                type="email"
                placeholder="usuario@ejemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isLoading}
                className="w-full"
              />
            </div>

            {/* Password Input */}
            <div>
              <label htmlFor="password" className="text-sm font-medium text-foreground block mb-2">
                Contraseña
              </label>
              <Input
                id="password"
                type="password"
                placeholder="Ingrese su contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isLoading}
                className="w-full"
              />
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md text-destructive text-sm">
                {error === 'Invalid email or password' ? 'Correo o contraseña inválidos' : error}
              </div>
            )}

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-2 h-10"
            >
              {isLoading ? 'Ingresando...' : 'Ingresar'}
            </Button>
          </form>
        </Card>

        {/* Footer Info */}
        <p className="text-center text-xs text-muted-foreground mt-6">
          © 2026 SERMEC Servicios Mecánicos. Todos los derechos reservados.
        </p>
      </div>
    </div>
  );
}
