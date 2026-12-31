'use client';

import * as React from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, FileText, Loader2, ShieldAlert, Store } from 'lucide-react';

interface VerificationResponse {
  authentic: boolean;
  type?: 'invoice' | 'receipt';
  message: string;
  document?: {
    number?: string;
    id?: string;
    reference?: string;
    tenant_name?: string;
    customer_name?: string;
    cashier_name?: string;
    total_amount?: string;
    paid_amount?: string;
    currency?: string;
    payment_method?: string;
    status?: string;
    document_type?: string;
    created_at?: string;
    signature?: string;
  };
}

export default function VerifyDocumentPage() {
  const searchParams = useSearchParams();
  const type = searchParams.get('type') || 'invoice';
  const number = searchParams.get('number') || '';
  const id = searchParams.get('id') || '';
  const sig = searchParams.get('sig') || '';
  const offline = searchParams.get('offline') === '1';

  const [loading, setLoading] = React.useState(true);
  const [result, setResult] = React.useState<VerificationResponse | null>(null);

  React.useEffect(() => {
    let active = true;

    async function verify() {
      if (offline && !sig) {
        if (active) {
          setResult({
            authentic: false,
            message:
              'This receipt was issued while the POS terminal was offline. Please retry once the terminal has synced.',
          });
          setLoading(false);
        }
        return;
      }

      const apiBase = (
        process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1'
      ).replace(/\/$/, '');
      const params = new URLSearchParams({ type, sig });
      if (type === 'invoice' && number) params.set('number', number);
      if (type === 'receipt' && id) params.set('id', id);

      try {
        const res = await fetch(`${apiBase}/invoices/verifications/?${params.toString()}`, {
          cache: 'no-store',
        });
        const json = (await res.json()) as
          | VerificationResponse
          | { data?: VerificationResponse };
        const payload =
          json && typeof json === 'object' && 'data' in json && json.data
            ? json.data
            : (json as VerificationResponse);
        if (active) {
          setResult(payload);
        }
      } catch {
        if (active) {
          setResult({
            authentic: false,
            message: 'Unable to reach the verification server. Please try again shortly.',
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    verify();
    return () => {
      active = false;
    };
  }, [type, number, id, sig, offline]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-md rounded-xl border bg-card p-6 shadow-sm">
        <div className="mb-5 flex items-center gap-2 border-b pb-3">
          <FileText className="h-5 w-5 text-primary" />
          <div>
            <h1 className="text-base font-semibold">Biashara One Verification</h1>
            <p className="text-xs text-muted-foreground">
              Document authenticity check
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center gap-2 py-10 text-sm text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
            <span>Verifying document signature...</span>
          </div>
        ) : result?.authentic ? (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-emerald-900">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              <div>
                <p className="text-sm font-semibold">Authentic Document</p>
                <p className="text-xs text-emerald-800">{result.message}</p>
              </div>
            </div>

            {result.document ? (
              <dl className="space-y-2 rounded-lg border bg-background p-4 text-xs">
                {result.document.tenant_name ? (
                  <div className="flex justify-between gap-2">
                    <dt className="flex items-center gap-1 text-muted-foreground">
                      <Store className="h-3.5 w-3.5" /> Merchant
                    </dt>
                    <dd className="font-medium">{result.document.tenant_name}</dd>
                  </div>
                ) : null}
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">Document Type</dt>
                  <dd className="font-medium uppercase">{result.type}</dd>
                </div>
                {result.document.number ? (
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Invoice Number</dt>
                    <dd className="font-mono font-medium">{result.document.number}</dd>
                  </div>
                ) : null}
                {result.document.reference ? (
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Reference</dt>
                    <dd className="font-mono font-medium">{result.document.reference}</dd>
                  </div>
                ) : null}
                {result.document.customer_name ? (
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Customer</dt>
                    <dd className="font-medium">{result.document.customer_name}</dd>
                  </div>
                ) : null}
                {result.document.cashier_name ? (
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Sold By</dt>
                    <dd className="font-medium">{result.document.cashier_name}</dd>
                  </div>
                ) : null}
                {result.document.total_amount ? (
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Total Amount</dt>
                    <dd className="font-semibold tabular-nums">
                      {result.document.currency} {Number(result.document.total_amount).toLocaleString()}
                    </dd>
                  </div>
                ) : null}
                {result.document.created_at ? (
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Issued At</dt>
                    <dd>{new Date(result.document.created_at).toLocaleString()}</dd>
                  </div>
                ) : null}
                {result.document.signature ? (
                  <div className="border-t pt-2">
                    <dt className="text-[11px] text-muted-foreground">HMAC Signature</dt>
                    <dd className="mt-0.5 break-all font-mono text-[10px] text-muted-foreground">
                      {result.document.signature}
                    </dd>
                  </div>
                ) : null}
              </dl>
            ) : null}
          </div>
        ) : (
          <div className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-destructive">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="text-sm font-semibold">Verification Failed</p>
              <p className="mt-0.5 text-xs">
                {result?.message || 'This document could not be verified.'}
              </p>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
