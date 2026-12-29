import { axiosInstance } from './axiosInstance';
import {
  calculateOperationsSummary,
  generateOperationsDataset,
  type GeneratedDataset,
} from '../data/mockOperations';
import type {
  ApiResponse,
  Branch,
  InventoryItem,
  OperationsSummary,
  SaleRecord,
} from '../types/operations.types';

const USE_MOCK = import.meta.env.VITE_USE_MOCK_API !== 'false';

let cachedDataset: GeneratedDataset | null = null;

function getDataset(): GeneratedDataset {
  if (!cachedDataset) {
    cachedDataset = generateOperationsDataset(2500);
  }
  return cachedDataset;
}

function simulateLatency<T>(payload: T, ms = 180): Promise<T> {
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(payload), ms);
  });
}

export interface OperationsBundle {
  branches: Branch[];
  inventory: InventoryItem[];
  sales: SaleRecord[];
  summary: OperationsSummary;
}

export async function fetchOperationsBundle(
  branchId: string | 'ALL' = 'ALL'
): Promise<OperationsBundle> {
  if (!USE_MOCK) {
    const query = branchId === 'ALL' ? '' : `?branchId=${encodeURIComponent(branchId)}`;
    const { data } = await axiosInstance.get<ApiResponse<OperationsBundle>>(
      `/operations/bundle${query}`
    );
    return data.data;
  }

  const dataset = getDataset();
  const filteredInventory =
    branchId === 'ALL'
      ? dataset.inventory
      : dataset.inventory.filter((item) => item.branchId === branchId);

  const filteredSales =
    branchId === 'ALL'
      ? dataset.sales
      : dataset.sales.filter((sale) => sale.branchId === branchId);

  const summary = calculateOperationsSummary(filteredInventory, filteredSales);

  return simulateLatency({
    branches: dataset.branches,
    inventory: filteredInventory,
    sales: filteredSales,
    summary,
  });
}

export async function transferInventoryStock(params: {
  itemId: string;
  targetBranchId: string;
  quantity: number;
}): Promise<{ ok: boolean; updatedItemId: string }> {
  if (!USE_MOCK) {
    const { data } = await axiosInstance.post<{ ok: boolean; updatedItemId: string }>(
      '/inventory/transfer',
      params
    );
    return data;
  }

  const dataset = getDataset();
  const sourceItem = dataset.inventory.find((item) => item.id === params.itemId);

  if (!sourceItem || params.quantity <= 0 || sourceItem.quantity < params.quantity) {
    return Promise.reject({
      message: 'Insufficient stock quantity for transfer',
      status: 400,
    });
  }

  sourceItem.quantity -= params.quantity;
  sourceItem.updatedAt = new Date().toISOString();

  return simulateLatency({ ok: true, updatedItemId: sourceItem.id }, 220);
}