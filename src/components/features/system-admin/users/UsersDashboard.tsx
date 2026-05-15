'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Users as UsersIcon, RefreshCcw, Download } from 'lucide-react';
import { motion } from 'framer-motion';
import { useUsers, useUserStats, UserFilters } from '@/hooks/useUsers';
import { UserStats } from './UserStats';
import { UsersFilters } from './UsersFilters';
import { UsersTable } from './UsersTable';
import { UserDetailSheet } from './UserDetailSheet';
import { RoleMigrationDialog } from './RoleMigrationDialog';
import { AddEmployeeDialog } from './AddEmployeeDialog';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { User } from '@/hooks/useUsers';
import { useSearchParams } from 'next/navigation';

import { getApiUrl } from '@/api/config';

export function UsersDashboard() {
  const t = useTranslations('Users');
  const searchParams = useSearchParams();
  
  const [filters, setFilters] = React.useState<UserFilters>({ 
    page: 1,
    search: searchParams.get('search') || undefined,
    role: searchParams.get('role') || undefined,
    tenant_id: searchParams.get('tenant_id') || undefined,
    plan_id: searchParams.get('plan_id') || undefined,
    is_active: searchParams.get('is_active') === 'true' ? true : searchParams.get('is_active') === 'false' ? false : undefined
  });
  const [selectedUser, setSelectedUser] = React.useState<User | null>(null);
  const [isDetailOpen, setIsDetailOpen] = React.useState(false);

  const [userToMigrate, setUserToMigrate] = React.useState<User | null>(null);
  const [isRoleDialogOpen, setIsRoleDialogOpen] = React.useState(false);

  const [isAddEmployeeOpen, setIsAddEmployeeOpen] = React.useState(false);
  
  // Data Fetching
  const { data: usersData, isLoading: isUsersLoading, isFetching: isUsersFetching, refetch: refetchUsers } = useUsers(filters);
  const { data: statsData, isLoading: isStatsLoading, refetch: refetchStats } = useUserStats();

  const handleReset = () => {
    setFilters({ page: 1 });
  };

  const handleRefresh = () => {
    refetchUsers();
    refetchStats();
  };

  const handleViewDetails = (user: User) => {
    setSelectedUser(user);
    setIsDetailOpen(true);
  };

  const handleMigrateRole = (user: User) => {
    setUserToMigrate(user);
    setIsRoleDialogOpen(true);
  };

  const handleExport = () => {
    // Implementing streaming CSV export via direct location assignment as per spec
    const params = new URLSearchParams();
    if (filters.search) params.append('search', filters.search);
    if (filters.role) params.append('role', filters.role);
    if (filters.tenant_id) params.append('tenant_id', filters.tenant_id);
    if (filters.plan_id) params.append('plan_id', filters.plan_id);
    if (filters.is_active !== undefined) params.append('is_active', filters.is_active.toString());

    const exportUrl = `${getApiUrl('platform-admin/users/export/')}?${params.toString()}`;
    
    toast.info('Starting streaming CSV export...');
    window.location.assign(exportUrl);
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 p-6 sm:p-10">
      {/* Header */}
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-inner">
            <UsersIcon className="size-8" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              {t('title')}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {t('description')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isUsersFetching}
            className="gap-2 rounded-full shadow-sm bg-background/50 backdrop-blur-sm"
          >
            <RefreshCcw className={`size-4 ${isUsersFetching ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button 
            onClick={() => setIsAddEmployeeOpen(true)}
            variant="default"
            size="sm"
            className="gap-2 rounded-full shadow-lg hover:shadow-primary/20 transition-all px-6"
          >
            <Plus className="size-4" />
            {t('addEmployee.title')}
          </Button>
          <Button 
            onClick={handleExport}
            variant="outline"
            size="sm"
            className="gap-2 rounded-full shadow-sm bg-background/50 backdrop-blur-sm px-6"
          >
            <Download className="size-4" />
            {t('actions.exportCsv')}
          </Button>
        </div>
      </div>

      {/* Stats */}
      {statsData && (
        <UserStats 
          total_users={statsData.total_users}
          active_today={statsData.active_today}
          pending_verification={statsData.pending_verification}
          staff_count={statsData.staff_count}
        />
      )}

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <UsersFilters 
          filters={filters} 
          onFilterChange={setFilters} 
          onReset={handleReset} 
        />
      </motion.div>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <UsersTable 
          users={usersData?.results || []} 
          totalCount={usersData?.count || 0}
          page={filters.page || 1}
          isLoading={isUsersLoading}
          onViewDetails={handleViewDetails}
          onMigrateRole={handleMigrateRole}
          onPageChange={(page) => setFilters({ ...filters, page })}
        />
      </motion.div>

      <UserDetailSheet 
        user={selectedUser} 
        open={isDetailOpen} 
        onOpenChange={setIsDetailOpen} 
      />

      <RoleMigrationDialog 
        user={userToMigrate} 
        open={isRoleDialogOpen} 
        onOpenChange={setIsRoleDialogOpen} 
      />

      <AddEmployeeDialog 
        open={isAddEmployeeOpen} 
        onOpenChange={setIsAddEmployeeOpen} 
      />
    </div>
  );
}
