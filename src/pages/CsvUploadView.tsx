import { type FormEvent, useState } from 'react';
import { apiClient } from '../api/client';
import type { CsvUploadResponse } from '../types/api';

interface CsvUploadViewProps {
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

export default function CsvUploadView({ onSuccess, onError }: CsvUploadViewProps) {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [summary, setSummary] = useState<CsvUploadResponse | null>(null);

  const handleUpload = async (event: FormEvent) => {
    event.preventDefault();

    if (!file) {
      onError('Please choose a CSV file to upload.');
      return;
    }

    setUploading(true);

    try {
      const response = await apiClient.uploadCsv(file);
      setSummary(response);
      onSuccess('CSV uploaded successfully.');
    } catch (error) {
      onError(error instanceof Error ? error.message : 'CSV upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <section className="panel">
      <h2>Upload CSV</h2>
      <p className="helper-text">Expected headers: date,amount,vendorName,description</p>

      <form className="form-grid" onSubmit={handleUpload}>
        <label>
          CSV File
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </label>

        <button type="submit" disabled={uploading}>
          {uploading ? 'Uploading...' : 'Upload'}
        </button>
      </form>

      {summary && (
        <div className="result-card">
          <h3>Upload Summary</h3>
          <p>
            <strong>Saved:</strong> {summary.savedCount}
          </p>
          <p>
            <strong>Anomalies:</strong> {summary.anomalyCount}
          </p>
          <p>
            <strong>Skipped:</strong> {summary.skippedCount}
          </p>
        </div>
      )}
    </section>
  );
}
