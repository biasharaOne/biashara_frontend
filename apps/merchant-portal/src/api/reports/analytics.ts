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

export interface InventoryIntelligenceResponse {
  days: number;
  currency: string;
  valuation: {
    cost_value: number;
    retail_value: number;
    potential_profit: number;
    frozen_capital: number;
  };
  health: {
    total_variants: number;
    healthy: number;
    low_stock: number;
    out_of_stock: number;
    slow_movers_count: number;
  };
  by_warehouse: Array<{
    warehouse: string;
    total_units: number;
    cost_value: number;
    retail_value: number;
    low_stock: number;
    out_of_stock: number;
  }>;
  by_category: Array<{
    name: string;
    cost_value: number;
    retail_value: number;
    units: number;
    item_count: number;
  }>;
  restock_alerts: Array<{
    variant_id: string;
    name: string;
    sku: string;
    category: string;
    unit: string;
    stock_qty: number;
    threshold: number;
    avg_daily_units: number;
    days_of_cover: number | null;
    status: 'out_of_stock' | 'low_stock' | 'healthy';
  }>;
  slow_movers: Array<{
    variant_id: string;
    name: string;
    sku: string;
    category: string;
    unit: string;
    stock_qty: number;
    cost_value: number;
    retail_value: number;
  }>;
}

export interface FinancialIntelligenceResponse {
  days: number;
  currency: string;
  debt_aging: {
    '0_15_days': number;
    '16_30_days': number;
    '30p_days': number;
    currency: string;
  };
  profitability: {
    revenue: number;
    cogs: number;
    gross_profit: number;
    margin_percentage: number;
    operating_expenses: number;
    net_profit: number;
    net_margin_percentage: number;
  };
  reconciliation: {
    total_sales: number;
    total_collected: number;
    variance: number;
  };
  expenses_by_category: Array<{
    category: string;
    amount: number;
    count: number;
    pct: number;
  }>;
  cashflow_series: Array<{
    date: string;
    revenue: number;
    expenses: number;
    net_profit: number;
  }>;
  top_debtors: Array<{
    id: string;
    name: string;
    phone: string;
    total_debt: number;
    credit_limit: number;
  }>;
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

  getInventoryIntelligence: async (days = 30): Promise<InventoryIntelligenceResponse> => {
    const response = await api.get(`reports/dashboard/inventory-intelligence/?days=${days}`);
    return response.data;
  },

  getFinancialIntelligence: async (days = 30): Promise<FinancialIntelligenceResponse> => {
    const response = await api.get(`reports/dashboard/financials/?days=${days}`);
    return response.data;
  },

  getSalesIntelligence: async (days = 30): Promise<SalesIntelligenceResponse> => {
    const response = await api.get(`reports/dashboard/sales-intelligence/?days=${days}`);
    return response.data;
  },
};
