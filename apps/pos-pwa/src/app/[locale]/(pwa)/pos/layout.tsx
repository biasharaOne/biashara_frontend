'use client';

import * as React from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { ShoppingCart, LogOut, User as UserIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/routing';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useAuth } from '@/hooks/useAuth';

function Clock() {
  const [time, setTime] = React.useState(new Date());

  React.useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <span className="text-sm font-bold tracking-wider text-muted-foreground">
      {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
    </span>
  );
}

export default function PosLayout({ children }: { children: React.ReactNode }) {
  const t = useTranslations('Pos');
  const user = useAuthStore((state) => state.user);
  const { logout } = useAuth();
  const router = useRouter();
  
  const businessName = user?.tenant?.name || 'Biashara';
  const userInitials = user?.name ? user.name.substring(0, 2).toUpperCase() : 'U';

  const handleLogout = async () => {
    await logout();
    router.push('/auth/login');
  };

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-background">
      {/* POS Top Navigation Bar */}
      <header className="flex h-16 shrink-0 items-center justify-between border-b bg-card px-4 shadow-sm md:px-6">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 font-bold text-xl tracking-tight">
            <ShoppingCart className="h-6 w-6 text-primary" />
            <span>{businessName} POS</span>
          </div>
          <div className="h-4 w-[1px] bg-border hidden sm:block" />
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground hidden sm:block">
            {t('terminal')}
          </span>
        </div>

        <div className="flex items-center gap-6">
          <Clock />
          
          <DropdownMenu>
            <DropdownMenuTrigger className="relative h-10 w-10 rounded-full focus:outline-none">
              <Avatar className="h-10 w-10 border border-border/50 shadow-sm hover:ring-2 ring-primary transition-all">
                <AvatarFallback className="bg-primary/10 text-primary font-bold">{userInitials}</AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56 rounded-2xl" align="end">
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-bold leading-none">{user?.name}</p>
                  <p className="text-xs leading-none text-muted-foreground">
                    {user?.email}
                  </p>
                  <p className="text-[10px] uppercase font-bold text-primary mt-1 tracking-wider">
                    {user?.role?.replace('_', ' ')}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push('/dashboard')} className="cursor-pointer">
                <UserIcon className="mr-2 h-4 w-4" />
                <span>Dashboard</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-red-500 focus:text-red-500 focus:bg-red-500/10">
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden relative">
        {children}
      </main>
    </div>
  );
}
