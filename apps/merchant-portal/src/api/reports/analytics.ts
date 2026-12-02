import api from '@/api/axios';

export interface AnalyticsOverviewResponse {
  sales: {
    today: number;
    last_30_days: number;
    currency: string;
  };
  financials: {
    total_debt: number;
    pending_payments: number;
  };
  engagement: {
    active_customers: number;
  };
  distribution: Array<{
    payment_method: string;
    count: number;
    total: number;
  }>;
  performance_chart: Array<{
    date: string;
    total: number;
  }>;
}

export interface InventoryAnalyticsResponse {
  valuation: {
    total: number;
    currency: string;
  };
  health: {
    total_variants: number;
    out_of_stock: number;
    low_stock: number;
    healthy: number;
  };
  distribution: Array<{
    name: string;
    valuation: number;
    item_count: number;
  }>;
}

export interface FinancialIntelligenceResponse {
  debt_aging: {
    '0_15_days': number;
    '16_30_days': number;
    '30p_days': number;
    currency: string;
  };
  profitability: {
    revenue: number;
    gross_profit: number;
    margin_percentage: number;
  };
  reconciliation: {
    total_sales: number;
    total_collected: number;
    variance: number;
  };
}

export interface SalesIntelligenceResponse {
  summary: {
    days: number;
    currency: string;
    revenue: number;
    prev_revenue: number;
    growth_pct: number;
    orders_count: number;
    avg_basket: number;
    collected: number;
    credit_given: number;
    collection_rate_pct: number;
  };
  daily_series: Array<{
    date: string;
    revenue: number;
    collected: number;
    credit: number;
    orders: number;
  }>;
  forecast_series: Array<{
    date: string;
    forecast: number;
  }>;
  by_weekday: Array<{
    day: string;
    revenue: number;
    orders: number;
  }>;
  by_hour: Array<{
    hour: string;
    revenue: number;
    orders: number;
  }>;
  by_payment_method: Array<{
    method: string;
    count: number;
    total: number;
    share_pct: number;
  }>;
  by_currency: Array<{
    currency: string;
    count: number;
    original_total: number;
    base_total: number;
  }>;
  top_products: Array<{
    name: string;
    sku: string;
    units_sold: number;
    revenue: number;
    profit: number;
    margin_pct: number;
  }>;
}

export const analyticsService = {
  getOverview: async (days = 30): Promise<AnalyticsOverviewResponse> => {
    const response = await api.get(`reports/dashboard/?days=${days}`);
    return response.data;
  },

  getInventoryAnalytics: async (): Promise<InventoryAnalyticsResponse> => {
    const response = await api.get('reports/dashboard/inventory/');
    return response.data;
  },

  getFinancialIntelligence: async (): Promise<FinancialIntelligenceResponse> => {
    const response = await api.get('reports/dashboard/financials/');
    return response.data;
  },

  getSalesIntelligence: async (days = 30): Promise<SalesIntelligenceResponse> => {
    const response = await api.get(`reports/dashboard/sales-intelligence/?days=${days}`);
    return response.data;
  },
};
