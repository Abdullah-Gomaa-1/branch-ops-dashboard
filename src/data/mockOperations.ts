import type {
  Branch,
  InventoryItem,
  InventoryStatus,
  OperationsSummary,
  SalePaymentMethod,
  SaleRecord,
} from '../types/operations.types';

const PAYMENT_METHODS: SalePaymentMethod[] = [
  'cash',
  'card',
  'instapay',
  'transfer',
];

const CATEGORIES = [
  'Networking',
  'Storage & SSD',
  'Peripherals',
  'Power & Cables',
  'Displays',
];

const PRODUCT_CATALOG = [
  { sku: 'NET-104', name: 'Managed Gigabit Switch 24-Port', category: 'Networking', cost: 4200, price: 5400 },
  { sku: 'SSD-980', name: 'NVMe PCIe Gen4 1TB Drive', category: 'Storage & SSD', cost: 2900, price: 3750 },
  { sku: 'PR-220', name: 'Mechanical Low-Profile Keyboard', category: 'Peripherals', cost: 1850, price: 2450 },
  { sku: 'PWR-650', name: 'USB-C GaN 65W Fast Adapter', category: 'Power & Cables', cost: 850, price: 1200 },
  { sku: 'DSP-240', name: 'IPS 24-Inch sRGB Monitor', category: 'Displays', cost: 6400, price: 7900 },
  { sku: 'NET-305', name: 'Wi-Fi 6E Ceiling Access Point', category: 'Networking', cost: 3600, price: 4650 },
  { sku: 'SSD-410', name: 'SATA 2.5" Enterprise 2TB', category: 'Storage & SSD', cost: 4800, price: 6100 },
  { sku: 'PWR-112', name: 'Cat6A Shielded Patch Cable 10m', category: 'Power & Cables', cost: 210, price: 340 },
];

export const MOCK_BRANCHES: Branch[] = [
  {
    id: 'br-cai-01',
    code: 'CAI-01',
    name: 'Smart Village Hub',
    city: 'Giza',
    managerName: 'Karim Adel',
    targetRevenue: 1_200_000,
    currentRevenue: 0,
    activeAlerts: 0,
  },
  {
    id: 'br-cai-02',
    code: 'CAI-02',
    name: 'Nasr City Flagship',
    city: 'Cairo',
    managerName: 'Salma Hassan',
    targetRevenue: 950_000,
    currentRevenue: 0,
    activeAlerts: 0,
  },
  {
    id: 'br-alx-01',
    code: 'ALX-01',
    name: 'Smouha Branch',
    city: 'Alexandria',
    managerName: 'Omar Tarek',
    targetRevenue: 700_000,
    currentRevenue: 0,
    activeAlerts: 0,
  },
  {
    id: 'br-mns-01',
    code: 'MNS-01',
    name: 'Delta Distribution Center',
    city: 'Mansoura',
    managerName: 'Nadia Samir',
    targetRevenue: 550_000,
    currentRevenue: 0,
    activeAlerts: 0,
  },
];

function resolveInventoryStatus(quantity: number, reorderPoint: number): InventoryStatus {
  if (quantity <= 0) return 'out_of_stock';
  if (quantity <= Math.max(2, Math.floor(reorderPoint * 0.4))) return 'critical';
  if (quantity <= reorderPoint) return 'low';
  return 'healthy';
}

export interface GeneratedDataset {
  branches: Branch[];
  inventory: InventoryItem[];
  sales: SaleRecord[];
}

export function generateOperationsDataset(salesCount = 2500): GeneratedDataset {
  const inventory: InventoryItem[] = [];
  const revenueByBranch: Record<string, number> = {};
  const alertsByBranch: Record<string, number> = {};

  for (const branch of MOCK_BRANCHES) {
    revenueByBranch[branch.id] = 0;
    alertsByBranch[branch.id] = 0;
  }

  MOCK_BRANCHES.forEach((branch, branchIdx) => {
    PRODUCT_CATALOG.forEach((prod, prodIdx) => {
      const seed = (branchIdx * 17 + prodIdx * 7) % 45;
      const reorderPoint = 15 + (prodIdx % 3) * 10;
      const quantity = seed === 0 ? 0 : seed;
      const status = resolveInventoryStatus(quantity, reorderPoint);

      if (status !== 'healthy') {
        alertsByBranch[branch.id] += 1;
      }

      inventory.push({
        id: `inv-${branch.code}-${prod.sku}`,
        sku: `${prod.sku}-${branch.code}`,
        name: prod.name,
        category: prod.category,
        branchId: branch.id,
        quantity,
        reorderPoint,
        unitCost: prod.cost,
        unitPrice: prod.price,
        status,
        updatedAt: '2026-12-29T09:30:00Z',
      });
    });
  });

  const sales: SaleRecord[] = [];
  const baseTime = new Date('2026-12-29T10:00:00Z').getTime();

  for (let i = 0; i < salesCount; i++) {
    const branch = MOCK_BRANCHES[i % MOCK_BRANCHES.length];
    const product = PRODUCT_CATALOG[(i * 3) % PRODUCT_CATALOG.length];
    const quantity = (i % 5) + 1;
    const totalAmount = quantity * product.price;
    const paymentMethod = PAYMENT_METHODS[i % PAYMENT_METHODS.length];

    revenueByBranch[branch.id] += totalAmount;

    sales.push({
      id: `sale-${i + 1}`,
      invoiceNumber: `INV-2026-${String(10000 + i)}`,
      branchId: branch.id,
      itemSku: `${product.sku}-${branch.code}`,
      itemName: product.name,
      quantity,
      unitPrice: product.price,
      totalAmount,
      paymentMethod,
      createdAt: new Date(baseTime - i * 180_000).toISOString(),
    });
  }

  const branches = MOCK_BRANCHES.map((branch) => ({
    ...branch,
    currentRevenue: revenueByBranch[branch.id],
    activeAlerts: alertsByBranch[branch.id],
  }));

  return { branches, inventory, sales };
}

export function calculateOperationsSummary(
  inventory: InventoryItem[],
  sales: SaleRecord[]
): OperationsSummary {
  let totalRevenue = 0;
  for (let i = 0; i < sales.length; i++) {
    totalRevenue += sales[i].totalAmount;
  }

  let lowStockCount = 0;
  let criticalStockCount = 0;
  for (let i = 0; i < inventory.length; i++) {
    const status = inventory[i].status;
    if (status === 'low') lowStockCount += 1;
    if (status === 'critical' || status === 'out_of_stock') criticalStockCount += 1;
  }

  const totalTransactions = sales.length;
  const averageOrderValue =
    totalTransactions > 0 ? Math.round(totalRevenue / totalTransactions) : 0;

  return {
    totalRevenue,
    totalTransactions,
    averageOrderValue,
    lowStockCount,
    criticalStockCount,
  };
}

export { CATEGORIES };