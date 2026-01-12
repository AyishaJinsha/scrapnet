import { ReactNode, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Header } from './Header';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import {
  LayoutDashboard,
  Car,
  FileText,
  Bell,
  Settings,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Users,
  Shield,
  BarChart3,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface NavItem {
  label: string;
  href: string;
  icon: ReactNode;
  roles: string[];
}

const navItems: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: <LayoutDashboard className="h-5 w-5" />, roles: ['user', 'agency', 'rto'] },
  { label: 'My Vehicles', href: '/vehicles', icon: <Car className="h-5 w-5" />, roles: ['user'] },
  { label: 'Scrap Requests', href: '/requests', icon: <FileText className="h-5 w-5" />, roles: ['user'] },
  { label: 'Pending Reviews', href: '/agency/reviews', icon: <ClipboardCheck className="h-5 w-5" />, roles: ['agency'] },
  { label: 'All Requests', href: '/agency/requests', icon: <FileText className="h-5 w-5" />, roles: ['agency'] },
  { label: 'Vehicle Owners', href: '/agency/users', icon: <Users className="h-5 w-5" />, roles: ['agency'] },
  { label: 'Verifications', href: '/rto/verifications', icon: <Shield className="h-5 w-5" />, roles: ['rto'] },
  { label: 'Approved Cases', href: '/rto/approved', icon: <ClipboardCheck className="h-5 w-5" />, roles: ['rto'] },
  { label: 'Statistics', href: '/rto/stats', icon: <BarChart3 className="h-5 w-5" />, roles: ['rto'] },
  { label: 'Notifications', href: '/notifications', icon: <Bell className="h-5 w-5" />, roles: ['user', 'agency', 'rto'] },
];

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { role } = useAuth();

  const filteredNavItems = navItems.filter(item => role && item.roles.includes(role));

  return (
    <div className="min-h-screen bg-background">
      <Header onMenuClick={() => setMobileOpen(!mobileOpen)} showMenuButton />
      
      <div className="flex">
        {/* Mobile overlay */}
        {mobileOpen && (
          <div 
            className="fixed inset-0 z-40 bg-foreground/20 backdrop-blur-sm md:hidden"
            onClick={() => setMobileOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside
          className={cn(
            "fixed left-0 top-16 z-50 h-[calc(100vh-4rem)] border-r bg-sidebar transition-all duration-300 md:sticky",
            collapsed ? "w-16" : "w-64",
            mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
          )}
        >
          <div className="flex h-full flex-col">
            <nav className="flex-1 space-y-1 p-3">
              {filteredNavItems.map((item) => {
                const isActive = location.pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    to={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-sidebar-primary text-sidebar-primary-foreground"
                        : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                    )}
                  >
                    {item.icon}
                    {!collapsed && <span>{item.label}</span>}
                  </Link>
                );
              })}
            </nav>

            {/* Collapse button - desktop only */}
            <div className="hidden border-t p-3 md:block">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCollapsed(!collapsed)}
                className="w-full justify-center text-sidebar-foreground hover:bg-sidebar-accent"
              >
                {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </aside>

        {/* Main content */}
        <main className={cn(
          "flex-1 transition-all duration-300",
          collapsed ? "md:ml-0" : "md:ml-0"
        )}>
          <div className="container py-6 px-4 md:px-6 lg:px-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
