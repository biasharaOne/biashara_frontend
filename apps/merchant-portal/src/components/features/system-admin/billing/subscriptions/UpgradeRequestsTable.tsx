'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { 
  CheckCircle2, 
  XCircle, 
  ArrowUpCircle,
  MessageSquare,
  Clock,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { format } from 'date-fns';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { UpgradeRequest, useSubscriptionActions } from '@/hooks/useSubscriptions';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Textarea } from '@/components/ui/textarea';

interface UpgradeRequestsTableProps {
  requests: UpgradeRequest[];
  isLoading: boolean;
  page: number;
  totalCount: number;
  onPageChange: (page: number) => void;
}

export function UpgradeRequestsTable({ 
  requests, 
  isLoading, 
  page, 
  totalCount, 
  onPageChange 
}: UpgradeRequestsTableProps) {
  const t = useTranslations('Subscriptions');
  const { processUpgrade, isProcessing } = useSubscriptionActions();
  
  const [confirmAction, setConfirmAction] = React.useState<{ id: string; action: 'APPROVE' | 'REJECT' } | null>(null);
  const [notes, setNotes] = React.useState('');

  const handleAction = async () => {
    if (!confirmAction) return;
    await processUpgrade({ 
      id: confirmAction.id, 
      data: { action: confirmAction.action, notes: notes || undefined } 
    });
    setConfirmAction(null);
    setNotes('');
  };

  if (isLoading) {
    return (
      <div className="rounded-2xl border bg-card/50 backdrop-blur-sm overflow-hidden p-8 space-y-4">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-12 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border bg-card/50 backdrop-blur-sm overflow-hidden">
      <Table>
        <TableHeader className="bg-muted/30">
          <TableRow className="hover:bg-transparent border-muted-foreground/10">
            <TableHead className="font-bold py-4">{t('table.tenant')}</TableHead>
            <TableHead className="font-bold">{t('table.oldPlan')}</TableHead>
            <TableHead className="font-bold">{t('table.newPlan')}</TableHead>
            <TableHead className="font-bold">{t('table.requestedAt')}</TableHead>
            <TableHead className="text-right font-bold pr-6">{t('table.actions')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {requests.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                No upgrade requests found.
              </TableCell>
            </TableRow>
          ) : (
            requests.map((request) => (
              <TableRow key={request.id} className="group hover:bg-muted/30 border-muted-foreground/10 transition-colors">
                <TableCell className="py-4">
                  <div className="flex flex-col">
                    <span className="font-semibold text-foreground">{request.tenant?.name || 'Unknown Tenant'}</span>
                    {request.notes && (
                      <div className="flex items-center gap-1.5 mt-1">
                        <MessageSquare className="size-3 text-muted-foreground" />
                        <span className="text-[10px] text-muted-foreground truncate max-w-[200px] italic">"{request.notes}"</span>
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-muted-foreground">{request.old_plan?.name || '--'}</span>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <ArrowUpCircle className="size-4 text-primary" />
                    <span className="text-sm font-bold text-primary">{request.new_plan?.name || '--'}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="size-3" />
                    {request.created_at ? format(new Date(request.created_at), 'MMM dd, HH:mm') : '--'}
                  </div>
                </TableCell>
                <TableCell className="text-right pr-6">
                  {request.status === 'PENDING' ? (
                    <div className="flex items-center justify-end gap-2">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger 
                            render={
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="h-8 border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/10 rounded-lg px-3"
                                onClick={() => setConfirmAction({ id: request.id, action: 'APPROVE' })}
                              />
                            }
                          >
                            <CheckCircle2 className="size-4" />
                          </TooltipTrigger>
                          <TooltipContent>{t('actions.approve')}</TooltipContent>
                        </Tooltip>
                      </TooltipProvider>

                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger 
                            render={
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="h-8 border-destructive/30 text-destructive hover:bg-destructive/10 rounded-lg px-3"
                                onClick={() => setConfirmAction({ id: request.id, action: 'REJECT' })}
                              />
                            }
                          >
                            <XCircle className="size-4" />
                          </TooltipTrigger>
                          <TooltipContent>{t('actions.reject')}</TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                  ) : (
                    <Badge variant={request.status === 'APPROVED' ? 'outline' : 'secondary'} className={request.status === 'APPROVED' ? 'bg-emerald-500/10 text-emerald-500' : ''}>
                      {t(`status.${request.status}`)}
                    </Badge>
                  )}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      <AlertDialog open={!!confirmAction} onOpenChange={(open) => !open && setConfirmAction(null)}>
        <AlertDialogContent className="rounded-2xl border-muted-foreground/10 max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl font-bold">
              {confirmAction?.action === 'APPROVE' ? t('upgrade.approveTitle') : t('upgrade.rejectTitle')}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm">
              {confirmAction?.action === 'APPROVE' ? t('upgrade.approveDescription') : t('upgrade.rejectDescription')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          
          <div className="py-4 space-y-2">
            <label className="text-xs font-bold uppercase text-muted-foreground tracking-widest">{t('validation.notes')}</label>
            <Textarea 
              placeholder="Add administrative notes..." 
              className="resize-none h-24 bg-muted/50 rounded-xl"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel disabled={isProcessing}>
              {t('cancel')}
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={(e) => {
                e.preventDefault();
                handleAction();
              }}
              className={`rounded-xl h-11 ${confirmAction?.action === 'APPROVE' ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-destructive hover:bg-destructive/90'}`}
              disabled={isProcessing}
            >
              {isProcessing ? 'Processing...' : (confirmAction?.action === 'APPROVE' ? t('actions.approve') : t('actions.reject'))}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Pagination */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-t border-muted-foreground/10 bg-muted/20">
        <p className="text-xs text-muted-foreground order-2 sm:order-1 text-center sm:text-left">
          Showing <strong>{requests.length}</strong> of <strong>{totalCount}</strong> requests
        </p>
        <div className="flex items-center gap-2 order-1 sm:order-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => onPageChange(Math.max(1, page - 1))}
            disabled={page === 1}
            className="h-8 w-8 rounded-full shadow-sm bg-background/50"
          >
            <ChevronLeft className="size-4" />
          </Button>
          <div className="bg-background/50 px-4 py-1 rounded-full border border-muted-foreground/10">
            <span className="text-[10px] font-bold uppercase tracking-wider">Page {page}</span>
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={() => onPageChange(page + 1)}
            disabled={page * 10 >= totalCount}
            className="h-8 w-8 rounded-full shadow-sm bg-background/50"
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
