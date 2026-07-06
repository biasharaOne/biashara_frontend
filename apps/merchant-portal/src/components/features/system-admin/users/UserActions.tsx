'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { 
  MoreVertical, 
  ShieldCheck, 
  Activity, 
  Power, 
  MailCheck, 
  KeyRound, 
  Ban, 
  UserCog, 
  History,
  LockKeyhole,
  Eye
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { User, useUserActions } from '@/hooks/useUsers';
import { cn } from '@/lib/utils';
import { Link } from '@/i18n/routing';

interface UserActionsProps {
  user: User;
  onViewDetails: (user: User) => void;
  onMigrateRole: (user: User) => void;
}

export function UserActions({ user, onViewDetails, onMigrateRole }: UserActionsProps) {
  const t = useTranslations('Users.actions');
  const { 
    toggleActivation, 
    verifyUser, 
    triggerPasswordReset, 
    forcePasswordChange,
    impersonateUser, 
    revokeSessions,
    // migrateRole is now handled by the dashboard dialog
  } = useUserActions();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={
        <Button variant="ghost" size="icon" className="rounded-full h-8 w-8 hover:bg-muted transition-colors">
          <MoreVertical className="size-4" />
        </Button>
      } />
      <DropdownMenuContent align="end" className="w-64 rounded-xl shadow-xl border-muted/50 p-1">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="text-[10px] uppercase font-bold text-muted-foreground px-3 py-2 tracking-widest">
            Core Operations
          </DropdownMenuLabel>
          
          <DropdownMenuItem 
            className="gap-3 py-2.5 rounded-lg"
            onClick={() => onViewDetails(user)}
          >
            <Eye className="size-4 text-muted-foreground" />
            <div className="flex flex-col">
              <span className="text-sm font-medium">View Details</span>
              <span className="text-[10px] text-muted-foreground">Full forensic profile</span>
            </div>
          </DropdownMenuItem>

          <DropdownMenuItem 
            className="gap-3 py-2.5 rounded-lg"
            onClick={() => impersonateUser.mutate(user.id)}
          >
            <ShieldCheck className="size-4 text-blue-500" />
            <div className="flex flex-col">
              <span className="text-sm font-medium">{t('impersonate')}</span>
              <span className="text-[10px] text-muted-foreground">Direct environment access</span>
            </div>
          </DropdownMenuItem>

          <DropdownMenuItem 
            className="gap-3 py-2.5 rounded-lg"
            render={<Link href={`/system-admin/system/logs?user_id=${user.id}`} />}
          >
            <History className="size-4 text-emerald-500" />
            <div className="flex flex-col">
              <span className="text-sm font-medium">{t('viewAudit')}</span>
              <span className="text-[10px] text-muted-foreground">Investigate activity trail</span>
            </div>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        
        <DropdownMenuSeparator className="bg-muted/50" />
        
        <DropdownMenuGroup>
          <DropdownMenuLabel className="text-[10px] uppercase font-bold text-muted-foreground px-3 py-2 tracking-widest">
            Account Security
          </DropdownMenuLabel>

          {!user.is_verified && (
            <DropdownMenuItem 
              className="gap-3 py-2.5 rounded-lg"
              onClick={() => verifyUser.mutate(user.id)}
            >
              <MailCheck className="size-4 text-orange-500" />
              <div className="flex flex-col">
                <span className="text-sm font-medium">{t('verify')}</span>
                <span className="text-[10px] text-muted-foreground">Force email verification</span>
              </div>
            </DropdownMenuItem>
          )}

          <DropdownMenuItem 
            className="gap-3 py-2.5 rounded-lg"
            onClick={() => triggerPasswordReset.mutate(user.id)}
          >
            <KeyRound className="size-4 text-slate-500" />
            <div className="flex flex-col">
              <span className="text-sm font-medium">{t('resetPassword')}</span>
              <span className="text-[10px] text-muted-foreground">Send reset email</span>
            </div>
          </DropdownMenuItem>

          <DropdownMenuItem 
            className="gap-3 py-2.5 rounded-lg"
            onClick={() => {
              if (confirm('Force user to change password on next login?')) {
                forcePasswordChange.mutate(user.id);
              }
            }}
          >
            <LockKeyhole className="size-4 text-amber-500" />
            <div className="flex flex-col">
              <span className="text-sm font-medium">{t('forcePasswordChange')}</span>
              <span className="text-[10px] text-muted-foreground">Must reset on login</span>
            </div>
          </DropdownMenuItem>

          <DropdownMenuItem 
            className="gap-3 py-2.5 rounded-lg text-red-500 focus:text-red-500 focus:bg-red-50"
            onClick={() => {
              if (confirm(
                `⚠️ Revoke & Deactivate "${user.email}"?\n\n` +
                `This will:\n` +
                `• Terminate ALL active sessions immediately\n` +
                `• Deactivate the account (blocks new logins)\n\n` +
                `The account can be re-activated from the admin panel.`
              )) {
                revokeSessions.mutate(user.id);
              }
            }}
          >
            <Ban className="size-4" />
            <div className="flex flex-col">
              <span className="text-sm font-medium">Revoke &amp; Deactivate</span>
              <span className="text-[10px] text-muted-foreground opacity-70 italic truncate">Kill sessions + disable account</span>
            </div>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator className="bg-muted/50" />

        <DropdownMenuGroup>
          <DropdownMenuLabel className="text-[10px] uppercase font-bold text-muted-foreground px-3 py-2 tracking-widest">
            Policy & Status
          </DropdownMenuLabel>
          
          <DropdownMenuItem 
            className="gap-3 py-2.5 rounded-lg"
            onClick={() => onMigrateRole(user)}
          >
            <UserCog className="size-4 text-purple-500" />
            <div className="flex flex-col">
              <span className="text-sm font-medium">{t('migrateRole')}</span>
              <span className="text-[10px] text-muted-foreground">Superuser only action</span>
            </div>
          </DropdownMenuItem>

          <DropdownMenuItem 
            className="gap-3 py-2.5 rounded-lg"
            onClick={() => {
              if (!user.is_active || confirm(t('confirmDeactivate'))) {
                toggleActivation.mutate(user.id);
              }
            }}
          >
            <Power className={cn("size-4", user.is_active ? "text-orange-500" : "text-emerald-500")} />
            <div className="flex flex-col">
              <span className="text-sm font-medium">
                {user.is_active ? t('deactivate') : t('activate')}
              </span>
            </div>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
