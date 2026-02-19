import { type FormEvent, useEffect, useState } from 'react';
import { ApiError, apiClient } from '../api/client';
import type { UpsertRuleRequest, VendorRule } from '../types/api';

interface RulesViewProps {
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

const initialForm: UpsertRuleRequest = {
  vendorKeyword: '',
  categoryName: ''
};

export default function RulesView({ onSuccess, onError }: RulesViewProps) {
  const [rules, setRules] = useState<VendorRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState<UpsertRuleRequest>(initialForm);

  const loadRules = async () => {
    setLoading(true);
    setLoadError(null);

    try {
      const data = await apiClient.getRules();
      setRules(data);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load rules.';
      setLoadError(message);
      onError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadRules();
  }, []);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setFieldErrors({});

    try {
      await apiClient.upsertRule(form);
      setForm(initialForm);
      onSuccess('Rule saved successfully.');
      await loadRules();
    } catch (error) {
      if (error instanceof ApiError && error.details?.errors?.length) {
        const errors: Record<string, string> = {};
        for (const item of error.details.errors) {
          errors[item.field] = item.message;
        }
        setFieldErrors(errors);
      }
      onError(error instanceof Error ? error.message : 'Failed to save rule.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="panel">
      <h2>Rules</h2>

      <form className="form-grid" onSubmit={handleSubmit}>
        <label>
          Vendor Keyword
          <input
            type="text"
            value={form.vendorKeyword}
            onChange={(e) => setForm((prev) => ({ ...prev, vendorKeyword: e.target.value }))}
            required
          />
          {fieldErrors.vendorKeyword && <span className="field-error">{fieldErrors.vendorKeyword}</span>}
        </label>

        <label>
          Category Name
          <input
            type="text"
            value={form.categoryName}
            onChange={(e) => setForm((prev) => ({ ...prev, categoryName: e.target.value }))}
            required
          />
          {fieldErrors.categoryName && <span className="field-error">{fieldErrors.categoryName}</span>}
        </label>

        <button type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save Rule'}
        </button>
      </form>

      <div className="list-header">
        <h3>Current Rules</h3>
        <button type="button" onClick={() => void loadRules()} disabled={loading}>
          Refresh
        </button>
      </div>

      {loading && <p>Loading rules...</p>}
      {!loading && loadError && <p className="error-text">{loadError}</p>}
      {!loading && !loadError && rules.length === 0 && <p>No rules found.</p>}

      {!loading && !loadError && rules.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Vendor Keyword</th>
              <th>Category</th>
            </tr>
          </thead>
          <tbody>
            {rules.map((rule) => (
              <tr key={rule.id}>
                <td>{rule.id}</td>
                <td>{rule.vendorKeyword}</td>
                <td>{rule.categoryName}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
