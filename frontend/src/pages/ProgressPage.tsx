import { useState, useMemo } from "react";
import clsx from "clsx";
import { Card, Tabs, LoadingSpinner, Alert } from "@/components/ui";
import { useExercises } from "@/api/hooks";
import { StrengthChart } from "@/components/charts/StrengthChart";
import { VolumeChart } from "@/components/charts/VolumeChart";
import { MacrosChart } from "@/components/charts/MacrosChart";
import { BodyChart } from "@/components/charts/BodyChart";
import type { Exercise } from "@/types";

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

type TimeRange = "week" | "month" | "3months" | "year";

interface RangeOption {
  id: TimeRange;
  label: string;
  days: number;
}

const RANGE_OPTIONS: RangeOption[] = [
  { id: "week", label: "Week", days: 7 },
  { id: "month", label: "Month", days: 30 },
  { id: "3months", label: "3 Months", days: 90 },
  { id: "year", label: "Year", days: 365 },
];

const TABS = [
  { id: "strength", label: "Strength" },
  { id: "volume", label: "Volume" },
  { id: "macros", label: "Macros" },
  { id: "body", label: "Body" },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function computeDateRange(range: TimeRange): { dateFrom: string; dateTo: string } {
  const now = new Date();
  const option = RANGE_OPTIONS.find((r) => r.id === range);
  const days = option ? option.days : 30;
  const from = new Date(now.getTime() - days * 86_400_000);

  const toStr = now.toISOString().slice(0, 10);
  const fromStr = from.toISOString().slice(0, 10);

  return { dateFrom: fromStr, dateTo: toStr };
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const ProgressPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState("strength");
  const [timeRange, setTimeRange] = useState<TimeRange>("month");
  const [selectedExerciseId, setSelectedExerciseId] = useState<string>("");

  const { dateFrom, dateTo } = useMemo(
    () => computeDateRange(timeRange),
    [timeRange]
  );

  const {
    data: exercisesData,
    isLoading: exercisesLoading,
    isError: exercisesError,
  } = useExercises();

  const exercises: Exercise[] = useMemo(() => {
    if (!exercisesData) return [];
    if (Array.isArray(exercisesData)) return exercisesData;
    if (
      typeof exercisesData === "object" &&
      "items" in exercisesData &&
      Array.isArray((exercisesData as { items: Exercise[] }).items)
    ) {
      return (exercisesData as { items: Exercise[] }).items;
    }
    return [];
  }, [exercisesData]);

  const effectiveExerciseId =
    selectedExerciseId || (exercises.length > 0 ? exercises[0].id : "");

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-neutral-900">Progress</h1>

        {/* Time range selector */}
        <div className="flex gap-1 rounded-lg bg-neutral-100 p-1" role="group" aria-label="Time range">
          {RANGE_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setTimeRange(option.id)}
              className={clsx(
                "rounded-md px-3 py-1.5 text-sm font-medium transition-colors duration-150",
                "focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-1",
                timeRange === option.id
                  ? "bg-white text-primary-600 shadow-sm"
                  : "text-neutral-600 hover:text-neutral-900"
              )}
              aria-pressed={timeRange === option.id}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <Tabs tabs={TABS} activeTab={activeTab} onChange={setActiveTab} />

      {/* Exercise selector (Strength tab only) */}
      {activeTab === "strength" && (
        <div className="flex items-center gap-3">
          <label
            htmlFor="exercise-select"
            className="text-sm font-medium text-neutral-700"
          >
            Exercise
          </label>
          {exercisesLoading ? (
            <LoadingSpinner size="sm" />
          ) : exercisesError ? (
            <Alert variant="error">Failed to load exercises.</Alert>
          ) : (
            <select
              id="exercise-select"
              value={effectiveExerciseId}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                setSelectedExerciseId(e.target.value)
              }
              className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 shadow-sm transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            >
              {exercises.length === 0 && (
                <option value="">No exercises available</option>
              )}
              {exercises.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.name}
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      {/* Chart panel */}
      <Card className="p-4 sm:p-6">
        <div
          role="tabpanel"
          id={`tabpanel-${activeTab}`}
          aria-labelledby={`tab-${activeTab}`}
        >
          {activeTab === "strength" && (
            <StrengthChart
              exerciseId={effectiveExerciseId}
              dateFrom={dateFrom}
              dateTo={dateTo}
            />
          )}
          {activeTab === "volume" && (
            <VolumeChart dateFrom={dateFrom} dateTo={dateTo} />
          )}
          {activeTab === "macros" && (
            <MacrosChart dateFrom={dateFrom} dateTo={dateTo} />
          )}
          {activeTab === "body" && (
            <BodyChart dateFrom={dateFrom} dateTo={dateTo} />
          )}
        </div>
      </Card>
    </div>
  );
};

export default ProgressPage;
