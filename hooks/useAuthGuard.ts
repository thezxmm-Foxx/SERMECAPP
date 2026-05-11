import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/lib/types';

export function useAuthGuard(allowedRoles?: UserRole[]) {
  const router = useRouter();
  const { user, isLoading, logout, changePassword } = useAuth();

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    } else if (allowedRoles && user && !allowedRoles.includes(user.role)) {
      router.push('/quotations');
    }
  }, [user, isLoading, router, allowedRoles]);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return { user, isLoading, logout: handleLogout, changePassword };
}
