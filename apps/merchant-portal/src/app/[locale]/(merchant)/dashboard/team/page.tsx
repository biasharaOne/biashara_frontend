'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { fetchStaffMembers } from '@/api/team';
import { AddStaffDialog } from '@/components/features/team/AddStaffDialog';
import { UserCircle2 } from 'lucide-react';

export default function TeamPage() {
  const t = useTranslations('settings'); // Fallback translation namespace for now
  const [staff, setStaff] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadStaff = async () => {
    setIsLoading(true);
    try {
      const data = await fetchStaffMembers();
      // Django DRF paginated response returns .results array usually, or raw array
      setStaff(data.results || data || []);
    } catch (error) {
      console.error('Failed to load staff members', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadStaff();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Team Management</h1>
          <p className="text-muted-foreground text-sm">
            Manage your staff members, cashiers, and store managers.
          </p>
        </div>
        <AddStaffDialog onSuccess={loadStaff} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Staff Members</CardTitle>
          <CardDescription>
            All operational staff assigned to your tenant.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center h-24 text-muted-foreground">
                      Loading staff members...
                    </TableCell>
                  </TableRow>
                ) : staff.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center h-24 text-muted-foreground">
                      No staff members found. Add one above.
                    </TableCell>
                  </TableRow>
                ) : (
                  staff.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="flex items-center gap-3">
                        <UserCircle2 className="h-8 w-8 text-muted-foreground" />
                        <div>
                          <p className="font-medium">{user.name || user.username}</p>
                          <p className="text-xs text-muted-foreground">@{user.username}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={user.role === 'staff_manager' ? 'bg-secondary text-secondary-foreground' : 'text-muted-foreground'}>
                          {user.role === 'staff_manager' ? 'Manager' : 'Cashier'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {user.is_active ? (
                          <Badge variant="secondary" className="bg-secondary text-secondary-foreground hover:bg-secondary/80">Active</Badge>
                        ) : (
                          <Badge variant="outline" className="text-muted-foreground">Inactive</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <span className="text-xs text-muted-foreground">Edit (Coming soon)</span>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
