export type CurrencyCode = 'EGP' | 'USD';

export type InventoryStatus = 'healthy' | 'low' | 'critical' | 'out_of_stock';

export type SalePaymentMethod = 'cash' | 'card' | 'instapay' | 'transfer';

export interface Branch {
  id: string;
  code: string;
  name: string;
  city: string;
  managerName: string;
  targetRevenue: number;
  currentRevenue: number;
  activeAlerts: number;
}

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  branchId: string;
  quantity: number;
  reorderPoint: number;
  unitCost: number;
  unitPrice: number;
  status: InventoryStatus;
  updatedAt: string;
}

export interface SaleRecord {
  id: string;
  invoiceNumber: string;
  branchId: string;
  itemSku: string;
  itemName: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  paymentMethod: SalePaymentMethod;
  createdAt: string;
}

export interface OperationsSummary {
  totalRevenue: number;
  totalTransactions: number;
  averageOrderValue: number;
  lowStockCount: number;
  criticalStockCount: number;
}

export interface ApiResponse<T> {
  data: T;
  meta?: {
    total: number;
    page: number;
    pageSize: number;
  };
}