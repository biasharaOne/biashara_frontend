import api from '@/api/axios';

export interface InvoiceRecord {
  id: string;
  number: string;
  sequence: number;
  source_model: string;
  source_object_id: string;
  file_url: string;
  file_hash: string;
  signature: string;
  language: 'en' | 'fr' | 'sw' | 'ln';
  document_type: 'PDF' | 'EXCEL';
  metadata: Record<string, any>;
  created_at: string;
}

export interface GenerateInvoicePayload {
  source_model?: 'sale';
  source_object_id: string;
  language: 'en' | 'fr' | 'sw' | 'ln';
  document_type: 'PDF' | 'EXCEL';
}

export interface VerifyInvoiceResponse {
  authentic: boolean;
  invoice?: InvoiceRecord;
  message: string;
}

export interface DeliverInvoicePayload {
  channel: 'email' | 'whatsapp';
  recipient: string;
}

export const invoiceService = {
  getInvoices: async (params?: { document_type?: string; search?: string }): Promise<InvoiceRecord[]> => {
    const query = new URLSearchParams();
    if (params?.document_type) query.append('document_type', params.document_type);
    if (params?.search) query.append('search', params.search);
    const qs = query.toString();
    const response = await api.get(`invoices/${qs ? `?${qs}` : ''}`);
    return response.data.results || response.data;
  },

  generateInvoice: async (payload: GenerateInvoicePayload): Promise<InvoiceRecord> => {
    const response = await api.post('invoices/', payload);
    return response.data;
  },

  verifyInvoice: async (file: File): Promise<VerifyInvoiceResponse> => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('invoices/verifications/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  deliverInvoice: async (id: string, payload: DeliverInvoicePayload): Promise<{ message: string }> => {
    const response = await api.post(`invoices/${id}/deliveries/`, payload);
    return response.data;
  },
};
