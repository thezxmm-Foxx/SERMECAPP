'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthGuard } from '@/hooks/useAuthGuard';
import { useNotification } from '@/contexts/ToastContext';
import { BottomNav } from '@/components/layout/BottomNav';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { LogOut, Lock, Camera } from 'lucide-react';

export default function ProfilePage() {
  const router = useRouter();
  const { user, isLoading, logout, changePassword } = useAuthGuard();
  const auth = useAuth();
  const updateProfilePhoto = auth.updateProfilePhoto;
  const { success: showSuccess, error: showError } = useNotification();
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isChanging, setIsChanging] = useState(false);
  const [profilePhoto, setProfilePhoto] = useState<string | null>(user?.profilePhoto || null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const handleChangePassword = async () => {
    setError('');
    setSuccess('');

    if (!newPassword || !confirmPassword) {
      setError('Complete todos los campos');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    if (newPassword.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres');
      return;
    }

    setIsChanging(true);

    try {
      await changePassword(currentPassword, newPassword);
      showSuccess('Contraseña cambiada correctamente');
      setTimeout(() => {
        setShowPasswordModal(false);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setError('');
      }, 2000);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Error al cambiar la contraseña';
      setError(errorMsg);
      showError(errorMsg);
    } finally {
      setIsChanging(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      setProfilePhoto(result);
      updateProfilePhoto(result);
      showSuccess('Foto de perfil actualizada');
    };
    reader.readAsDataURL(file);
  };

  const getRoleInfo = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return {
          label: 'Administrador',
          color: 'bg-primary text-primary-foreground',
          description: 'Acceso completo y gestión del sistema',
        };
      case 'JF':
        return {
          label: 'Junior Flores',
          color: 'bg-blue-100 text-blue-900 dark:bg-blue-900 dark:text-blue-100',
          description: 'Gestión y aprobación de cotizaciones',
        };
      case 'AS':
        return {
          label: 'Yesenia (AS)',
          color: 'bg-purple-100 text-purple-900 dark:bg-purple-900 dark:text-purple-100',
          description: 'Gestión y aprobación de cotizaciones',
        };
      case 'TB':
        return {
          label: 'Técnico',
          color: 'bg-amber-100 text-amber-900 dark:bg-amber-900 dark:text-amber-100',
          description: 'Crear y ver cotizaciones',
        };
      default:
        return {
          label: role,
          color: 'bg-muted text-muted-foreground',
          description: 'Usuario',
        };
    }
  };

  const roleInfo = getRoleInfo(user?.role || '');

  const permissions = {
    ADMIN: [
      'Crear cotizaciones',
      'Aprobar/rechazar cotizaciones',
      'Ver reportes y análisis',
      'Gestionar usuarios',
      'Ver chat del equipo',
    ],
    JF: [
      'Crear cotizaciones',
      'Aprobar/rechazar cotizaciones',
      'Ver reportes y análisis',
      'Ver chat del equipo',
    ],
    AS: [
      'Crear cotizaciones',
      'Aprobar/rechazar cotizaciones',
      'Ver reportes y análisis',
      'Ver chat del equipo',
    ],
    TB: ['Crear cotizaciones', 'Ver chat del equipo', 'Ver mis cotizaciones'],
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-card border-b border-border px-4 py-4">
        <h1 className="text-2xl font-display font-bold text-primary">Perfil</h1>
      </div>

      {/* Content */}
      <div className="px-4 py-4 space-y-4">
        {/* User Info Card */}
        <Card className="p-6 text-center">
          <div className="relative w-20 h-20 rounded-full mx-auto mb-4 overflow-hidden">
            {profilePhoto ? (
              <img
                src={profilePhoto}
                alt="Foto de perfil"
                className="w-full h-full object-cover"
              />
            ) : (
              <div
                className={`w-full h-full flex items-center justify-center ${roleInfo.color}`}
              >
                <span className="text-2xl font-bold">
                  {user?.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')}
                </span>
              </div>
            )}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="absolute bottom-0 right-0 bg-primary hover:bg-primary/90 text-white p-2 rounded-full shadow-lg"
            >
              <Camera className="w-4 h-4" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />
          </div>
          <h2 className="text-xl font-semibold text-foreground mb-1">{user?.name}</h2>
          <p className="text-sm text-muted-foreground mb-3">{user?.email}</p>
          <div className={`inline-block px-4 py-1.5 rounded-full font-semibold text-sm ${roleInfo.color}`}>
            {roleInfo.label}
          </div>
          <p className="text-xs text-muted-foreground mt-3">{roleInfo.description}</p>
        </Card>

        {/* Permissions Card */}
        <Card className="p-4">
          <h3 className="font-semibold text-foreground mb-3">Permisos</h3>
          <div className="space-y-2">
            {permissions[user?.role as keyof typeof permissions]?.map((permission, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <span className="text-primary mt-1">✓</span>
                <span className="text-sm text-foreground">{permission}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Account Section */}
        <Card className="p-4">
          <h3 className="font-semibold text-foreground mb-3">Cuenta</h3>
          <div className="space-y-2 text-sm mb-4">
            <div>
              <p className="text-muted-foreground text-xs mb-1">Correo</p>
              <p className="text-foreground">{user?.email}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs mb-1">Rol</p>
              <p className="text-foreground">{user?.role}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs mb-1">Miembro Desde</p>
              <p className="text-foreground">
                {user?.createdAt
                  ? new Date(user.createdAt).toLocaleDateString('es-PE')
                  : 'N/A'}
              </p>
            </div>
          </div>
        </Card>

        {/* Action Buttons */}
        <div className="space-y-2">
          <Button
            onClick={() => setShowPasswordModal(true)}
            variant="outline"
            className="w-full"
          >
            <Lock className="w-4 h-4 mr-2" />
            Cambiar Contraseña
          </Button>
          <Button
            onClick={handleLogout}
            className="w-full bg-destructive hover:bg-destructive/90 text-destructive-foreground"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Cerrar Sesión
          </Button>
        </div>
      </div>

      {/* Change Password Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black/50 flex items-end z-40">
          <Card className="w-full rounded-t-2xl p-6">
            <h3 className="text-lg font-semibold mb-4">Cambiar Contraseña</h3>

            <div className="space-y-3 mb-4">
              <div>
                <label className="text-sm font-medium text-foreground block mb-1">
                  Contraseña Actual
                </label>
                <Input
                  type="password"
                  placeholder="Ingrese contraseña actual"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  disabled={isChanging}
                />
              </div>

              <div>
                <label className="text-sm font-medium text-foreground block mb-1">
                  Nueva Contraseña
                </label>
                <Input
                  type="password"
                  placeholder="Ingrese nueva contraseña"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  disabled={isChanging}
                />
              </div>

              <div>
                <label className="text-sm font-medium text-foreground block mb-1">
                  Confirm Password
                </label>
                <Input
                  type="password"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={isChanging}
                />
              </div>
            </div>

            {error && (
              <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md text-destructive text-sm mb-4">
                {error}
              </div>
            )}

            {success && (
              <div className="p-3 bg-success/10 border border-success/20 rounded-md text-success text-sm mb-4">
                {success}
              </div>
            )}

            <div className="flex gap-2">
              <Button
                onClick={() => setShowPasswordModal(false)}
                variant="outline"
                className="flex-1"
                disabled={isChanging}
              >
                Cancel
              </Button>
              <Button
                onClick={handleChangePassword}
                className="flex-1 bg-primary hover:bg-primary/90"
                disabled={isChanging}
              >
                {isChanging ? 'Changing...' : 'Change'}
              </Button>
            </div>
          </Card>
        </div>
      )}

      <BottomNav />
    </div>
  );
}
