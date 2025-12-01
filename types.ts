export interface MaifipRecord {
  id: string;
  dateDischarged: Date | null;
  year: number;
  month: string;
  approvedBy: string;
  amount: number;
  classification: string;
  batchNo: string;
  patientName: string; // Assuming this exists or we use a placeholder
}

export interface DashboardMetrics {
  totalAmount: number;
  totalPatients: number;
  averageSubsidy: number;
  // topApprover: string; // Removed as requested
}

export type FilterType = 'year' | 'approvedBy' | 'classification' | 'batchNo' | null;

export interface FilterState {
  year: string; // 'All' or '2023', '2024'
  drillDown: {
    category: FilterType;
    value: string | null;
  };
}
