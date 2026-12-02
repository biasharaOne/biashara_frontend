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

export interface CustomerIntelligenceResponse {
  summary: {
    days: number;
    currency: string;
    active_customers: number;
    new_customers: number;
    repeat_rate_pct: number;
    avg_customer_spend: number;
    registered_revenue: number;
    walkin_revenue: number;
    registered_orders: number;
    walkin_orders: number;
    registered_share_pct: number;
  };
  segments: Array<{
    segment: string;
    key: 'vip' | 'repeat' | 'one_time' | 'dormant';
    count: number;
  }>;
  acquisition_series: Array<{
    date: string;
    new_customers: number;
    registered_orders: number;
  }>;
  top_customers: Array<{
    id: string;
    name: string;
    phone: string;
    orders: number;
    total_spend: number;
    avg_basket: number;
    total_debt: number;
    last_visit: string;
  }>;
  at_risk_customers: Array<{
    id: string;
    name: string;
    phone: string;
    orders: number;
    historical_spend: number;
    last_visit: string;
    days_since_last: number;
  }>;
}

export interface StaffIntelligenceResponse {
  summary: {
    days: number;
    currency: string;
    active_staff_count: number;
    top_performer: string;
    total_revenue: number;
    total_orders: number;
    avg_orders_per_staff: number;
  };
  staff_series: Array<{
    staff_id: string;
    name: string;
    email: string;
    role: string;
    orders_count: number;
    revenue: number;
    collected: number;
    credit_given: number;
    avg_basket: number;
    share_pct: number;
  }>;
}

export interface DashboardHomeResponse {
  currency: string;
  today: {
    revenue: number;
    yesterday_revenue: number;
    revenue_change_pct: number;
    collected: number;
    credit: number;
    orders: number;
  };
  chart_7d: Array<{
    date: string;
    revenue: number;
    orders: number;
  }>;
  recent_sales: Array<{
    id: string;
    customer_name: string;
    cashier: string;
    amount: number;
    status: string;
    created_at: string;
  }>;
  top_products_7d: Array<{
    name: string;
    units_sold: number;
    revenue: number;
  }>;
  alerts: {
    low_stock_count: number;
    out_of_stock_count: number;
    total_customer_debt: number;
  };
}

export interface PosZReportResponse {
  date: string;
  currency: string;
  summary: {
    total_sales: number;
    orders_count: number;
    cash_collected: number;
    mobile_money_collected: number;
    card_collected: number;
    credit_given: number;
    expected_drawer_cash: number;
  };
  cashier_shifts: Array<{
    staff_id: string;
    name: string;
    first_sale_at: string;
    last_sale_at: string;
    orders_count: number;
    cash_collected: number;
    mobile_money_collected: number;
    card_collected: number;
    credit_given: number;
    total_sales: number;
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

  getCustomerIntelligence: async (days = 30): Promise<CustomerIntelligenceResponse> => {
    const response = await api.get(`reports/dashboard/customer-intelligence/?days=${days}`);
    return response.data;
  },

  getStaffIntelligence: async (days = 30): Promise<StaffIntelligenceResponse> => {
    const response = await api.get(`reports/dashboard/staff-intelligence/?days=${days}`);
    return response.data;
  },

  getHomeSummary: async (): Promise<DashboardHomeResponse> => {
    const response = await api.get('reports/dashboard/home/');
    return response.data;
  },

  getPosZReport: async (date?: string): Promise<PosZReportResponse> => {
    const qs = date ? `?date=${encodeURIComponent(date)}` : '';
    const response = await api.get(`reports/dashboard/pos-z-report/${qs}`);
    return response.data;
  },
};
