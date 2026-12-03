'use client';

// ═══════════════════════════════════════
// Admin Layout
// ═══════════════════════════════════════
// The sidebar only shows links the signed-in role can actually use. That is a
// convenience: Proxy blocks the page load and each API route re-checks the
// permission, so hiding a link is never what keeps anyone out.

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Package,
  Receipt,
  Users,
  BarChart3,
  CreditCard,
  Brain,
  ShoppingCart,
  ChevronLeft,
  ChevronRight,
  LogOut,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { useAdminStore } from '@/store/admin.store';
import { useSession } from '@/lib/hooks/use-session';
import { BrandTile, BrandWordmark } from '@/components/brand/brand-logo';
import type { Permission } from '@/lib/auth/rbac';

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  permission: Permission;
}

const NAV_ITEMS: NavItem[] = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard, permission: 'reports.read' },
  { href: '/admin/inventory', label: 'Inventory', icon: Package, permission: 'inventory.read' },
  { href: '/admin/sales', label: 'Sales History', icon: Receipt, permission: 'sale.read.all' },
  { href: '/admin/purchases', label: 'Purchases', icon: Truck, permission: 'purchase.read' },
  { href: '/admin/staff', label: 'Staff', icon: Users, permission: 'staff.manage' },
  { href: '/admin/reports', label: 'Reports', icon: BarChart3, permission: 'reports.read' },
  { href: '/admin/emi', label: 'EMI Tracker', icon: CreditCard, permission: 'reports.read' },
  { href: '/admin/ai', label: 'AI Insights', icon: Brain, permission: 'ai.read' },
  { href: '/admin/audit', label: 'Audit Log', icon: ShieldCheck, permission: 'audit.read' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { sidebarOpen, toggleSidebar } = useAdminStore();
  const { user, can, logout } = useSession();

  const visibleItems = NAV_ITEMS.filter((item) => can(item.permission));

  return (
    <div className="min-h-screen flex bg-background">
      <aside
        className={cn(
          'fixed left-0 top-0 h-full bg-sidebar bg-gradient-to-b from-brand-deep to-[#071A3D] text-sidebar-foreground flex flex-col transition-all duration-300 z-50',
          sidebarOpen ? 'w-64' : 'w-[68px]'
        )}
      >
        <div className={cn('h-[72px] flex items-center gap-3 shrink-0', sidebarOpen ? 'px-4' : 'justify-center')}>
          <BrandTile size={40} />
          {sidebarOpen && (
            <div className="min-w-0">
              <BrandWordmark tone="dark" className="text-lg" />
            </div>
          )}
        </div>

        <div className="brand-rule opacity-80" />

        <nav className="flex-1 py-3 px-2 space-y-1 overflow-y-auto">
          {visibleItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <Link
                key={item.href}
                href={item.href}
                title={sidebarOpen ? undefined : item.label}
                className={cn(
                  'relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all',
                  isActive
                    ? 'bg-white/10 text-white font-semibold shadow-sm before:absolute before:left-0 before:top-2 before:bottom-2 before:w-1 before:rounded-full before:bg-brand-green-light'
                    : 'text-sidebar-foreground/70 hover:text-white hover:bg-white/5'
                )}
              >
                <item.icon className={cn('w-5 h-5 shrink-0', isActive && 'text-[#7FD3A3]')} />
                {sidebarOpen && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <Separator className="bg-white/10" />

        {sidebarOpen && user && (
          <div className="px-3 py-2.5">
            <p className="text-xs font-medium truncate">{user.name}</p>
            <Badge variant="outline" className="text-[9px] mt-1 border-brand-green-light/40 text-[#7FD3A3]">
              {user.role}
            </Badge>
          </div>
        )}

        <div className="p-2 space-y-1">
          {can('pos.sell') && (
            <Link
              href="/billing"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold bg-brand-green text-white hover:bg-brand-green-dark transition-all"
            >
              <ShoppingCart className="w-5 h-5 shrink-0" />
              {sidebarOpen && <span>POS Billing</span>}
            </Link>
          )}
          <button
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-sidebar-foreground/70 hover:text-red-400 hover:bg-white/5 transition-all w-full"
            onClick={() => void logout()}
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {sidebarOpen && <span>Sign out</span>}
          </button>
        </div>

        <div className="p-2">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-center text-sidebar-foreground/50 hover:text-sidebar-foreground"
            onClick={toggleSidebar}
            aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          >
            {sidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </Button>
        </div>
      </aside>

      <main
        className={cn(
          'flex-1 transition-all duration-300 h-screen overflow-y-auto',
          sidebarOpen ? 'ml-64' : 'ml-[68px]'
        )}
      >
        {children}
      </main>
    </div>
  );
}
