import { useState, useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useAuth } from "@/context/AuthContext";
import { useBodyMetrics, useCreateBodyMetrics } from "@/api/hooks";
import {
  Button,
  Card,
  FormField,
  Modal,
  EmptyState,
  LoadingSpinner,
  Alert,
} from "@/components/ui";
import type { BodyMetrics } from "@/types";

/* ------------------------------------------------------------------ */
/*  Measurement field keys                                             */
/* ------------------------------------------------------------------ */

const MEASUREMENT_FIELDS = [
  { key: "chest", label: "Chest (cm)" },
  { key: "waist", label: "Waist (cm)" },
  { key: "hips", label: "Hips (cm)" },
  { key: "arms", label: "Arms (cm)" },
  { key: "thighs", label: "Thighs (cm)" },
] as const;

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function toISODate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

interface MetricsFormState {
  weight: string;
  chest: string;
  waist: string;
  hips: string;
  arms: string;
  thighs: string;
}

const initialFormState: MetricsFormState = {
  weight: "",
  chest: "",
  waist: "",
  hips: "",
  arms: "",
  thighs: "",
};

export const BodyMetricsPage: React.FC = () => {
  const { user } = useAuth();

  /* Date range filter */
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");

  const queryParams = useMemo(() => {
    const params: Record<string, string | number> = {};
    if (startDate) params.start_date = startDate;
    if (endDate) params.end_date = endDate;
    return params;
  }, [startDate, endDate]);

  const { data, isLoading, isError, error } = useBodyMetrics(queryParams);
  const createMetrics = useCreateBodyMetrics();

  /* Modal state */
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState<MetricsFormState>(initialFormState);
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof MetricsFormState, string>>>({});

  /* Derived data */
  const metrics: BodyMetrics[] = useMemo(() => {
    if (!data) return [];
    const items = Array.isArray(data) ? data : (data as { items: BodyMetrics[] }).items ?? [];
    return [...items].sort((a, b) => (a.date > b.date ? 1 : -1));
  }, [data]);

  const chartData = useMemo(() => {
    return metrics
      .filter((m) => m.weight != null)
      .map((m) => ({
        date: formatShortDate(m.date),
        weight: m.weight,
      }));
  }, [metrics]);

  /* Handlers */
  const handleFieldChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name as keyof MetricsFormState]) {
      setFormErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const errors: Partial<Record<keyof MetricsFormState, string>> = {};
    if (!form.weight.trim()) {
      errors.weight = "Weight is required";
    } else if (isNaN(Number(form.weight)) || Number(form.weight) <= 0) {
      errors.weight = "Enter a valid weight";
    }

    for (const field of MEASUREMENT_FIELDS) {
      const val = form[field.key as keyof MetricsFormState];
      if (val.trim() && (isNaN(Number(val)) || Number(val) <= 0)) {
        errors[field.key as keyof MetricsFormState] = "Enter a valid number";
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const measurements: Record<string, number> = {};
    for (const field of MEASUREMENT_FIELDS) {
      const val = form[field.key as keyof MetricsFormState];
      if (val.trim()) {
        measurements[field.key] = Number(val);
      }
    }

    try {
      await createMetrics.mutateAsync({
        weight: Number(form.weight),
        measurements: Object.keys(measurements).length > 0 ? measurements : undefined,
        date: new Date().toISOString(),
      });
      setForm(initialFormState);
      setFormErrors({});
      setIsModalOpen(false);
    } catch {
      /* error is surfaced via mutation state */
    }
  };

  const handleOpenModal = () => {
    setForm(initialFormState);
    setFormErrors({});
    setIsModalOpen(true);
  };

  /* Loading state */
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  /* Error state */
  if (isError) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <Alert variant="error" title="Failed to load body metrics">
          {(error as Error)?.message ?? "An unexpected error occurred. Please try again."}
        </Alert>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Body Metrics</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Track your weight and body measurements over time
          </p>
        </div>
        <Button variant="primary" onClick={handleOpenModal}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Log Metrics
        </Button>
      </div>

      {/* Date range filter */}
      <Card className="p-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="filter-start-date"
              className="text-sm font-medium text-neutral-700"
            >
              Start Date
            </label>
            <input
              id="filter-start-date"
              type="date"
              value={startDate}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setStartDate(e.target.value)}
              className="rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="filter-end-date"
              className="text-sm font-medium text-neutral-700"
            >
              End Date
            </label>
            <input
              id="filter-end-date"
              type="date"
              value={endDate}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEndDate(e.target.value)}
              className="rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            />
          </div>
          {(startDate || endDate) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setStartDate("");
                setEndDate("");
              }}
            >
              Clear Filters
            </Button>
          )}
        </div>
      </Card>

      {/* Weight chart */}
      {chartData.length > 0 && (
        <Card className="p-6">
          <h2 className="mb-4 text-lg font-semibold text-neutral-900">Weight History</h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 12, fill: "#6b7280" }}
                  tickLine={false}
                  axisLine={{ stroke: "#d1d5db" }}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: "#6b7280" }}
                  tickLine={false}
                  axisLine={{ stroke: "#d1d5db" }}
                  domain={["auto", "auto"]}
                  unit=" kg"
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "0.5rem",
                    border: "1px solid #e5e7eb",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                  }}
                  formatter={(value: number) => [`${value} kg`, "Weight"]}
                />
                <Line
                  type="monotone"
                  dataKey="weight"
                  stroke="#7c3aed"
                  strokeWidth={2}
                  dot={{ r: 4, fill: "#7c3aed" }}
                  activeDot={{ r: 6, fill: "#7c3aed" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      {/* Metrics history */}
      {metrics.length === 0 ? (
        <EmptyState
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-12 w-12"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3"
              />
            </svg>
          }
          title="No metrics recorded yet"
          description="Start tracking your body metrics to see your progress over time."
          action={{ label: "Log Metrics", onClick: handleOpenModal }}
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50">
                  <th scope="col" className="px-4 py-3 font-semibold text-neutral-700">
                    Date
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold text-neutral-700">
                    Weight (kg)
                  </th>
                  {MEASUREMENT_FIELDS.map((f) => (
                    <th
                      key={f.key}
                      scope="col"
                      className="hidden px-4 py-3 font-semibold text-neutral-700 md:table-cell"
                    >
                      {f.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[...metrics].reverse().map((m) => (
                  <tr
                    key={m.id}
                    className="border-b border-neutral-100 transition-colors hover:bg-neutral-50"
                  >
                    <td className="whitespace-nowrap px-4 py-3 text-neutral-900">
                      {formatDate(m.date)}
                    </td>
                    <td className="px-4 py-3 font-medium text-neutral-900">
                      {m.weight != null ? `${m.weight}` : "—"}
                    </td>
                    {MEASUREMENT_FIELDS.map((f) => (
                      <td
                        key={f.key}
                        className="hidden px-4 py-3 text-neutral-600 md:table-cell"
                      >
                        {m.measurements?.[f.key] != null ? `${m.measurements[f.key]}` : "—"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Log Metrics Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Log Body Metrics">
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField
            label="Weight (kg)"
            name="weight"
            type="number"
            value={form.weight}
            onChange={handleFieldChange}
            error={formErrors.weight}
            required
            placeholder="e.g. 75.5"
          />

          <div>
            <p className="mb-2 text-sm font-medium text-neutral-700">
              Measurements{" "}
              <span className="font-normal text-neutral-400">(optional)</span>
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {MEASUREMENT_FIELDS.map((f) => (
                <FormField
                  key={f.key}
                  label={f.label}
                  name={f.key}
                  type="number"
                  value={form[f.key as keyof MetricsFormState]}
                  onChange={handleFieldChange}
                  error={formErrors[f.key as keyof MetricsFormState]}
                  placeholder="cm"
                />
              ))}
            </div>
          </div>

          {createMetrics.isError && (
            <Alert variant="error">
              {(createMetrics.error as Error)?.message ?? "Failed to save metrics. Please try again."}
            </Alert>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={createMetrics.isPending}
              disabled={createMetrics.isPending}
            >
              Save Metrics
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default BodyMetricsPage;
