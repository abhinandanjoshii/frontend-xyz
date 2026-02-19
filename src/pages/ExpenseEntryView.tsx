import { type FormEvent, useState } from 'react';
import { ApiError, apiClient } from '../api/client';
import type { CreateExpenseRequest, Expense } from '../types/api';
import { formatCurrency } from '../utils/date';

interface ExpenseEntryViewProps {
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

const initialForm: CreateExpenseRequest = {
  date: '',
  amount: 0,
  vendorName: '',
  description: ''
};

export default function ExpenseEntryView({ onSuccess, onError }: ExpenseEntryViewProps) {
  const [form, setForm] = useState<CreateExpenseRequest>(initialForm);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [createdExpense, setCreatedExpense] = useState<Expense | null>(null);

  const validate = (): boolean => {
    const errors: Record<string, string> = {};

    if (!form.date.trim()) {
      errors.date = 'Date is required.';
    }

    if (!form.amount || form.amount <= 0) {
      errors.amount = 'Amount must be greater than 0.';
    }

    if (!form.vendorName.trim()) {
      errors.vendorName = 'Vendor name is required.';
    }

    if (!form.description.trim()) {
      errors.description = 'Description is required.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (!validate()) {
      onError('Please fix form errors before submitting.');
      return;
    }

    setLoading(true);
    setFieldErrors({});

    try {
      const created = await apiClient.createExpense(form);
      setCreatedExpense(created);
      setForm(initialForm);
      onSuccess('Expense created successfully.');
    } catch (error) {
      if (error instanceof ApiError && error.details?.errors?.length) {
        const serverErrors: Record<string, string> = {};
        for (const item of error.details.errors) {
          serverErrors[item.field] = item.message;
        }
        setFieldErrors(serverErrors);
      }
      onError(error instanceof Error ? error.message : 'Failed to create expense.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="panel">
      <h2>Add Expense</h2>
      <form className="form-grid" onSubmit={handleSubmit}>
        <label>
          Date
          <input
            type="date"
            value={form.date}
            onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))}
            required
          />
          {fieldErrors.date && <span className="field-error">{fieldErrors.date}</span>}
        </label>

        <label>
          Amount
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={form.amount || ''}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, amount: e.target.value ? Number(e.target.value) : 0 }))
            }
            required
          />
          {fieldErrors.amount && <span className="field-error">{fieldErrors.amount}</span>}
        </label>

        <label>
          Vendor Name
          <input
            type="text"
            value={form.vendorName}
            onChange={(e) => setForm((prev) => ({ ...prev, vendorName: e.target.value }))}
            required
          />
          {fieldErrors.vendorName && <span className="field-error">{fieldErrors.vendorName}</span>}
        </label>

        <label>
          Description
          <input
            type="text"
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            required
          />
          {fieldErrors.description && <span className="field-error">{fieldErrors.description}</span>}
        </label>

        <button type="submit" disabled={loading}>
          {loading ? 'Saving...' : 'Save Expense'}
        </button>
      </form>

      {createdExpense && (
        <div className="result-card">
          <h3>Created Expense</h3>
          <p>
            <strong>ID:</strong> {createdExpense.id}
          </p>
          <p>
            <strong>Date:</strong> {createdExpense.date}
          </p>
          <p>
            <strong>Amount:</strong> {formatCurrency(createdExpense.amount)}
          </p>
          <p>
            <strong>Vendor:</strong> {createdExpense.vendorName}
          </p>
          <p>
            <strong>Description:</strong> {createdExpense.description}
          </p>
          <p>
            <strong>Category:</strong> {createdExpense.category}
          </p>
          {createdExpense.anomaly && <span className="badge anomaly">Anomaly</span>}
        </div>
      )}
    </section>
  );
}
