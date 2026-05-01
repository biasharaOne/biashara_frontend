'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { 
  User, 
  Target, 
  Clock, 
  Shield, 
  Globe, 
  Monitor, 
  Fingerprint 
} from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AuditLogEntry } from '@/hooks/useAuditLogs';
import { DiffVisualizer } from './DiffVisualizer';

interface LogDetailSheetProps {
  log: AuditLogEntry | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function LogDetailSheet({ log, open, onOpenChange }: LogDetailSheetProps) {
  const t = useTranslations('AuditLogs.details');
  const ts = useTranslations('AuditLogs.severities');

  if (!log) return null;

  const getSeverityColor = (sev: string) => {
    switch (sev) {
      case 'CRITICAL': return 'destructive';
      case 'WARNING': return 'secondary';
      default: return 'outline';
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-4xl w-full p-0 border-l-0 shadow-2xl">
        <ScrollArea className="h-full">
          <div className="p-8 space-y-10">
            <SheetHeader>
              <div className="flex items-center justify-between">
                <Badge variant={getSeverityColor(log.severity) as any} className="uppercase tracking-widest text-[10px] px-3 py-1">
                  {ts(log.severity.toLowerCase() as any)}
                </Badge>
                <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
                  <Clock className="size-3.5" />
                  {new Date(log.timestamp).toLocaleString()}
                </div>
              </div>
              <SheetTitle className="text-3xl font-bold mt-4 tracking-tight">{log.action}</SheetTitle>
              <SheetDescription className="text-base">{t('description')}</SheetDescription>
            </SheetHeader>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <section className="space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  <User className="size-3.5" />
                  {t('actorInfo')}
                </div>
                <div className="space-y-4 p-5 rounded-2xl border bg-muted/20 shadow-sm">
                  <div className="text-base font-semibold break-all leading-relaxed">
                    {log.actor?.email || 'System Process'}
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
                      <Globe className="size-3.5 text-primary/60" />
                      {log.actor?.ip || 'Internal System Loop'}
                    </div>
                    <div className="text-[10px] text-muted-foreground font-mono bg-background/50 p-2 rounded-lg border border-muted-foreground/10 break-all">
                      ID: {log.actor?.id || 'N/A'}
                    </div>
                  </div>
                </div>
              </section>

              <section className="space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  <Target className="size-3.5" />
                  {t('targetInfo')}
                </div>
                <div className="space-y-4 p-5 rounded-2xl border bg-muted/20 shadow-sm">
                  <div className="text-base font-semibold break-all leading-relaxed">
                    {log.target?.display_name || 'Platform Level Event'}
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium uppercase tracking-wide">
                      <Shield className="size-3.5 text-primary/60" />
                      {log.target?.type || 'System'}
                    </div>
                    <div className="text-[10px] text-muted-foreground font-mono bg-background/50 p-2 rounded-lg border border-muted-foreground/10 break-all">
                      ID: {log.target?.id || 'N/A'}
                    </div>
                  </div>
                </div>
              </section>
            </div>



            <Separator />

            <section className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <Shield className="size-3" />
                {t('changeSet')}
              </div>
              <DiffVisualizer changeSet={log.change_set} />
            </section>

            <Separator />

            <section className="space-y-4 pb-8">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <Fingerprint className="size-3" />
                {t('context')}
              </div>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Monitor className="size-4 mt-0.5 text-muted-foreground" />
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-muted-foreground uppercase">{t('userAgent')}</div>
                    <div className="text-xs break-all leading-relaxed bg-muted p-2 rounded border">
                      {log.context?.user_agent || 'N/A'}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Shield className="size-4 mt-0.5 text-muted-foreground" />
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-muted-foreground uppercase">{t('requestId')}</div>
                    <div className="text-xs font-mono bg-muted p-2 rounded border">
                      {log.context?.request_id || 'N/A'}
                    </div>
                  </div>
                </div>
              </div>
            </section>

          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
