'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { ShieldAlert, UserCog, CheckCircle2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { User, useUserActions } from '@/hooks/useUsers';
import { Badge } from '@/components/ui/badge';

interface RoleMigrationDialogProps {
  user: User | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RoleMigrationDialog({ user, open, onOpenChange }: RoleMigrationDialogProps) {
  const t = useTranslations('Users');
  const tr = useTranslations('Users.roles');
  const { migrateRole } = useUserActions();
  const [newRole, setNewRole] = React.useState<string>('');

  React.useEffect(() => {
    if (user) {
      setNewRole(user.role);
    }
  }, [user]);

  if (!user) return null;

  const handleMigrate = () => {
    if (newRole && newRole !== user.role) {
      migrateRole.mutate({ id: user.id, role: newRole as any }, {
        onSuccess: () => onOpenChange(false)
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] rounded-2xl p-0 overflow-hidden border-none shadow-2xl">
        <div className="bg-primary/5 p-6 border-b border-primary/10">
          <DialogHeader>
            <div className="flex items-center gap-4">
              <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <UserCog className="size-6" />
              </div>
              <div>
                <DialogTitle className="text-xl font-bold tracking-tight">{t('actions.migrateRole')}</DialogTitle>
                <DialogDescription className="text-xs">
                  Adjust administrative permissions and access levels.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
        </div>

        <div className="p-6 space-y-6">
          {/* Current State */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-muted/30 border">
            <div className="space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Current Role</p>
              <p className="text-sm font-semibold">{tr(user.role)}</p>
            </div>
            <Badge variant="outline" className="bg-background">{user.role}</Badge>
          </div>

          {/* Role Selection */}
          <div className="space-y-3">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">
              Select New Role
            </label>
            <Select value={newRole} onValueChange={(val) => val && setNewRole(val)}>
              <SelectTrigger className="h-12 rounded-xl bg-background border-muted-foreground/20 focus:ring-primary/20">
                <SelectValue placeholder="Select a role" />
              </SelectTrigger>
              <SelectContent className="rounded-xl shadow-xl">
                <SelectItem value="OWNER">{tr('OWNER')}</SelectItem>
                <SelectItem value="ADMIN">{tr('ADMIN')}</SelectItem>
                <SelectItem value="STAFF">{tr('STAFF')}</SelectItem>
                <SelectItem value="CUSTOMER">{tr('CUSTOMER')}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Security Warning */}
          <div className="flex gap-3 p-4 rounded-xl bg-amber-500/5 border border-amber-500/20">
            <ShieldAlert className="size-5 text-amber-500 shrink-0" />
            <p className="text-xs text-amber-700 leading-relaxed">
              <strong>Superuser Restriction:</strong> This action requires top-level platform authorization. Unauthorized attempts will be logged in the audit trail.
            </p>
          </div>
        </div>

        <DialogFooter className="p-6 pt-0 flex gap-2">
          <Button 
            variant="ghost" 
            onClick={() => onOpenChange(false)}
            className="rounded-xl flex-1 h-11"
          >
            Cancel
          </Button>
          <Button 
            onClick={handleMigrate}
            disabled={!newRole || newRole === user.role || migrateRole.isPending}
            className="rounded-xl flex-1 h-11 shadow-lg shadow-primary/20"
          >
            {migrateRole.isPending ? 'Migrating...' : 'Confirm Migration'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
