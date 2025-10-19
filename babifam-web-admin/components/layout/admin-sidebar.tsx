'use client';

import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth/context';
import { cn } from '@/lib/utils';
import {
  AlertCircle,
  BookOpen,
  FileText,
  LayoutDashboard,
  LogOut,
  Settings,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  {
    title: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    title: 'Người dùng',
    href: '/users',
    icon: Users,
  },
  {
    title: 'Bài viết',
    href: '/posts',
    icon: FileText,
  },
  {
    title: 'Báo cáo vi phạm',
    href: '/reports',
    icon: AlertCircle,
  },
  {
    title: 'Cẩm nang',
    href: '/handbook',
    icon: BookOpen,
  },
  {
    title: 'Cài đặt',
    href: '/settings',
    icon: Settings,
  },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const { logout, user } = useAuth();

  return (
    <div className="flex flex-col h-full border-r bg-background">
      {/* Logo */}
      <div className="p-6 border-b">
        <div className="flex items-center justify-center">
          <img 
            src="/logo.png" 
            alt="BabiFam Logo" 
            className="h-20 w-20 object-contain"
          />
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              )}
            >
              <Icon className="h-5 w-5" />
              {item.title}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t">
        <Button
          variant="ghost"
          className="w-full justify-start"
          onClick={() => logout()}
        >
          <LogOut className="mr-3 h-5 w-5" />
          Đăng xuất
        </Button>
      </div>
    </div>
  );
}
