import { useEffect, useState } from 'react';
import { apiClient } from '../api/client';
import type { DashboardResponse } from '../types/api';
import { formatCurrency, getCurrentMonth } from '../utils/date';

interface DashboardViewProps {
  onError: (message: string) => void;
}

export default function DashboardView({ onError }: DashboardViewProps) {
  const [month, setMonth] = useState(getCurrentMonth());
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = async (selectedMonth: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await apiClient.getDashboard(selectedMonth);
      setData(response);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load dashboard.';
      setError(message);
      onError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchDashboard(month);
  }, [month]);

  return (
    <section className="panel">
      <div className="list-header">
        <h2>Dashboard</h2>
        <label>
          Month
          <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
        </label>
      </div>

      {loading && <p>Loading dashboard...</p>}
      {!loading && error && <p className="error-text">{error}</p>}

      {!loading && !error && data && (
        <div className="dashboard-grid">
          <div className="result-card">
            <h3>Totals Per Category</h3>
            {Object.keys(data.totalsPerCategory).length === 0 && <p>No expenses this month.</p>}
            {Object.entries(data.totalsPerCategory).length > 0 && (
              <table>
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(data.totalsPerCategory).map(([category, total]) => (
                    <tr key={category}>
                      <td>{category}</td>
                      <td>{formatCurrency(total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="result-card">
            <h3>Top 5 Vendors</h3>
            {data.topVendors.length === 0 && <p>No vendor spend data.</p>}
            {data.topVendors.length > 0 && (
              <table>
                <thead>
                  <tr>
                    <th>Vendor</th>
                    <th>Total Spend</th>
                  </tr>
                </thead>
                <tbody>
                  {data.topVendors.map((vendor) => (
                    <tr key={vendor.vendorName}>
                      <td>{vendor.vendorName}</td>
                      <td>{formatCurrency(vendor.totalSpend)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="result-card">
            <h3>Anomalies</h3>
            <p>
              <strong>Anomaly Count:</strong> {data.anomalyCount}
            </p>
            {data.anomalies.length === 0 && <p>No anomalies found.</p>}
            {data.anomalies.length > 0 && (
              <div className="anomaly-list">
                {data.anomalies.map((expense) => (
                  <article key={expense.id} className="anomaly-item">
                    <div className="anomaly-title-row">
                      <strong>{expense.vendorName}</strong>
                      <span className="badge anomaly">Anomaly</span>
                    </div>
                    <p>{expense.date}</p>
                    <p>{formatCurrency(expense.amount)}</p>
                    <p>{expense.description}</p>
                    <p>{expense.category}</p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
