export interface ValidationErrorItem {
  field: string;
  message: string;
}

export interface ApiErrorPayload {
  message: string;
  errors?: ValidationErrorItem[];
}

export interface VendorRule {
  id: number;
  vendorKeyword: string;
  categoryName: string;
}

export interface UpsertRuleRequest {
  vendorKeyword: string;
  categoryName: string;
}

export interface CreateExpenseRequest {
  date: string;
  amount: number;
  vendorName: string;
  description: string;
}

export interface Expense {
  id: number;
  date: string;
  amount: number;
  vendorName: string;
  description: string;
  category: string;
  anomaly: boolean;
  source: 'MANUAL' | 'CSV';
}

export interface CsvUploadResponse {
  savedCount: number;
  anomalyCount: number;
  skippedCount: number;
}

export interface VendorSpend {
  vendorName: string;
  totalSpend: number;
}

export interface DashboardResponse {
  month: string;
  totalsPerCategory: Record<string, number>;
  topVendors: VendorSpend[];
  anomalyCount: number;
  anomalies: Expense[];
}

export interface HealthResponse {
  status: 'UP' | string;
}
