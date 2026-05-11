'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { MessageSquare, BarChart3, FileText, User } from 'lucide-react';
import { cn } from '@/lib/utils';

export function BottomNav() {
  const pathname = usePathname();
  const { user } = useAuth();

  if (!user) return null;

  const navItems = [
    {
      href: '/quotations',
      label: 'Cotizaciones',
      icon: FileText,
      active: pathname.startsWith('/quotations'),
    },
    {
      href: '/chat',
      label: 'Chat',
      icon: MessageSquare,
      active: pathname === '/chat',
    },
    ...(user.role !== 'TB'
      ? [
          {
            href: '/reports',
            label: 'Reportes',
            icon: BarChart3,
            active: pathname === '/reports',
          },
        ]
      : []),
    {
      href: '/profile',
      label: 'Perfil',
      icon: User,
      active: pathname === '/profile',
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border">
      <div className="flex justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex-1 flex flex-col items-center justify-center py-3 px-2 transition-colors border-b-2',
                item.active
                  ? 'text-primary border-b-primary bg-primary/5'
                  : 'text-muted-foreground border-b-transparent hover:bg-muted/50'
              )}
            >
              <Icon className="w-5 h-5 mb-1" />
              <span className="text-xs font-medium text-center">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
