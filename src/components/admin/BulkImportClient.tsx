"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Loader2,
  Upload,
} from "lucide-react";
import {
  importCsvTemplates,
  validateImportRows,
  type ImportEntityType,
  type ImportRowError,
} from "@/lib/admin/bulkImport";
import {
  MAX_CSV_ROWS,
  MAX_CSV_UPLOAD_BYTES,
  parseCsvText,
} from "@/lib/admin/csvParser";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export function BulkImportClient() {
  const [entityType, setEntityType] = useState<ImportEntityType>("colleges");
  const [fileName, setFileName] = useState("");
  const [rawRows, setRawRows] = useState<Record<string, unknown>[]>([]);
  const [validRows, setValidRows] = useState<Record<string, unknown>[]>([]);
  const [errors, setErrors] = useState<ImportRowError[]>([]);
  const [importing, setImporting] = useState(false);
  const [resultMsg, setResultMsg] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const revalidate = (
    nextType: ImportEntityType,
    rows: Record<string, unknown>[]
  ) => {
    const res = validateImportRows(nextType, rows);
    setValidRows(res.validRows);
    setErrors(res.errors);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setResultMsg(null);
    setServerError(null);

    if (!file.name.toLowerCase().endsWith(".csv")) {
      setServerError("Only .csv files are accepted for safe bulk import.");
      return;
    }

    if (file.size > MAX_CSV_UPLOAD_BYTES) {
      setServerError("CSV file exceeds the maximum 1 MB upload size limit.");
      return;
    }

    setFileName(file.name);

    try {
      const text = await file.text();
      const rows = parseCsvText(text);
      if (rows.length === 0) {
        setServerError("CSV file has no data rows.");
        setRawRows([]);
        setValidRows([]);
        setErrors([]);
        return;
      }
      if (rows.length > MAX_CSV_ROWS) {
        setServerError(`CSV exceeds maximum ${MAX_CSV_ROWS} rows per upload.`);
        return;
      }
      setRawRows(rows);
      revalidate(entityType, rows);
    } catch {
      setServerError("Could not parse CSV file. Check UTF-8 encoding and quotes.");
    }
  };

  const handleTypeChange = (nextType: ImportEntityType) => {
    setEntityType(nextType);
    setResultMsg(null);
    setServerError(null);
    if (rawRows.length > 0) {
      revalidate(nextType, rawRows);
    }
  };

  const handleDownloadTemplate = () => {
    const csv = importCsvTemplates[entityType];
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `template-${entityType}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async () => {
    if (validRows.length === 0 || errors.length > 0) return;
    setImporting(true);
    setResultMsg(null);
    setServerError(null);
    try {
      const res = await fetch("/api/admin/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entityType, rows: rawRows }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        importedCount?: number;
        error?: string;
        errors?: ImportRowError[];
      };
      if (!res.ok || !data.ok) {
        if (data.errors) setErrors(data.errors);
        setServerError(data.error || "Import failed.");
        return;
      }
      setResultMsg(
        `Imported ${data.importedCount} ${entityType} as Draft. Review and publish them individually when ready.`
      );
      setRawRows([]);
      setValidRows([]);
      setFileName("");
    } catch {
      setServerError("Network error while importing rows.");
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor="import-entity"
              className="text-sm font-semibold text-slate-800"
            >
              Target Collection:
            </label>
            <select
              id="import-entity"
              value={entityType}
              onChange={(e) =>
                handleTypeChange(e.target.value as ImportEntityType)
              }
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium"
            >
              <option value="colleges">Colleges</option>
              <option value="courses">Courses</option>
              <option value="exams">Exams</option>
            </select>
          </div>

          <Button variant="outline" size="sm" onClick={handleDownloadTemplate}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Download {entityType} CSV Template
          </Button>
        </div>

        <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center hover:border-brand-blue-400 hover:bg-brand-blue-50/40">
          <FileSpreadsheet
            className="h-8 w-8 text-brand-blue-800"
            aria-hidden="true"
          />
          <p className="mt-3 text-sm font-semibold text-slate-900">
            {fileName || "Click to upload a .csv file (max 1 MB, 200 rows)"}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Imported rows are saved strictly as <strong>Draft</strong>. Existing
            slugs are never overwritten and are flagged as errors.
          </p>
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>

        {serverError ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-900">
            {serverError}
          </div>
        ) : null}

        {resultMsg ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-medium text-emerald-900">
            {resultMsg}
          </div>
        ) : null}
      </div>

      {errors.length > 0 ? (
        <div className="rounded-2xl border border-rose-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-sm font-bold text-rose-800">
            <AlertCircle className="h-4 w-4" aria-hidden="true" />
            {errors.length} Row Error{errors.length === 1 ? "" : "s"}
          </div>
          <div className="mt-3 max-h-64 overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-3">Row #</th>
                  <th className="py-2 pr-3">Identifier</th>
                  <th className="py-2 pr-3">Field</th>
                  <th className="py-2">Error</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {errors.map((err, i) => (
                  <tr key={`${err.rowNumber}-${err.field}-${i}`}>
                    <td className="py-2 pr-3 font-semibold">{err.rowNumber}</td>
                    <td className="py-2 pr-3 font-mono">{err.identifier}</td>
                    <td className="py-2 pr-3 font-mono text-rose-700">
                      {err.field}
                    </td>
                    <td className="py-2 text-slate-700">{err.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {rawRows.length > 0 ? (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CheckCircle2
                className="h-5 w-5 text-emerald-700"
                aria-hidden="true"
              />
              <span className="text-sm font-bold text-slate-900">
                Preview: {validRows.length} valid / {rawRows.length} total rows
              </span>
              <Badge variant="neutral">Target status: draft</Badge>
            </div>

            <Button
              variant="accent"
              disabled={importing || errors.length > 0 || validRows.length === 0}
              onClick={handleImport}
            >
              {importing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Importing...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  Import {validRows.length} Draft Rows
                </>
              )}
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="p-2.5">Slug</th>
                  <th className="p-2.5">Name</th>
                  <th className="p-2.5">Details</th>
                  <th className="p-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {validRows.slice(0, 20).map((row, idx) => (
                  <tr key={`${String(row.slug)}-${idx}`}>
                    <td className="p-2.5 font-mono text-slate-700">
                      {String(row.slug ?? "")}
                    </td>
                    <td className="p-2.5 font-semibold text-slate-900">
                      {String(row.name ?? "")}
                    </td>
                    <td className="p-2.5 text-slate-600">
                      {entityType === "colleges"
                        ? `${String(
                            (row.location as { city?: string })?.city ?? ""
                          )}, ${String(
                            (row.location as { state?: string })?.state ?? ""
                          )}`
                        : entityType === "courses"
                          ? `${String(row.duration ?? "")}`
                          : `${String(row.conductingBody ?? "")}`}
                    </td>
                    <td className="p-2.5">
                      <Badge variant="neutral">draft</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
}
