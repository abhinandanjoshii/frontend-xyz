import type {
  ApiErrorPayload,
  CreateExpenseRequest,
  CsvUploadResponse,
  DashboardResponse,
  Expense,
  HealthResponse,
  UpsertRuleRequest,
  VendorRule
} from '../types/api';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.trim() || 'http://localhost:8080/api/v1';

export class ApiError extends Error {
  readonly status: number;
  readonly details?: ApiErrorPayload;

  constructor(status: number, message: string, details?: ApiErrorPayload) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

const parseResponse = async <T>(response: Response): Promise<T> => {
  const contentType = response.headers.get('content-type') ?? '';
  const isJson = contentType.includes('application/json');
  const payload = isJson ? await response.json() : null;

  if (!response.ok) {
    const details = (payload ?? undefined) as ApiErrorPayload | undefined;
    throw new ApiError(
      response.status,
      details?.message || `Request failed with status ${response.status}`,
      details
    );
  }

  return payload as T;
};

const request = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      ...(init?.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(init?.headers ?? {})
    }
  });

  return parseResponse<T>(response);
};

export const apiClient = {
  getHealth: () => request<HealthResponse>('/health'),

  getRules: () => request<VendorRule[]>('/rules'),

  upsertRule: (payload: UpsertRuleRequest) =>
    request<VendorRule>('/rules', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  createExpense: (payload: CreateExpenseRequest) =>
    request<Expense>('/expenses', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  uploadCsv: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);

    return request<CsvUploadResponse>('/expenses/upload-csv', {
      method: 'POST',
      body: formData
    });
  },

  getDashboard: (month: string) =>
    request<DashboardResponse>(`/dashboard?month=${encodeURIComponent(month)}`)
};

export const getApiBaseUrl = (): string => API_BASE_URL;
