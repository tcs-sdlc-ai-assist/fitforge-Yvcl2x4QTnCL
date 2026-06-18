import { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  useGoal,
  useCreateGoal,
  useUpdateGoal,
  useBodyMetrics,
} from "@/api/hooks";
import {
  Button,
  Card,
  FormField,
  Modal,
  EmptyState,
  LoadingSpinner,
  Alert,
} from "@/components/ui";
import type { Goal, BodyMetrics } from "@/types";

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function progressPercent(current: number, target: number): number {
  if (target === 0) return 0;
  return Math.min(Math.round((current / target) * 100), 100);
}

function weightProgressPercent(
  startWeight: number | null,
  currentWeight: number | null,
  targetWeight: number
): number {
  if (startWeight === null || currentWeight === null) return 0;
  const totalDelta = Math.abs(startWeight - targetWeight);
  if (totalDelta === 0) return 100;
  const achieved = Math.abs(startWeight - currentWeight);
  const pct = Math.round((achieved / totalDelta) * 100);
  return Math.min(Math.max(pct, 0), 100);
}

/* ------------------------------------------------------------------ */
/*  Progress Bar                                                       */
/* ------------------------------------------------------------------ */

interface ProgressBarProps {
  label: string;
  current: number | null;
  target: number;
  unit: string;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ label, current, target, unit }) => {
  const pct = current !== null ? progressPercent(current, target) : 0;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-neutral-700">{label}</span>
        <span className="text-neutral-500">
          {current !== null ? current : "—"} / {target} {unit}
        </span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-neutral-200">
        <div
          className="h-full rounded-full bg-primary-600 transition-all duration-500"
          style={{ width: `${pct}%` }}
          role="progressbar"
          aria-valuenow={current ?? 0}
          aria-valuemin={0}
          aria-valuemax={target}
          aria-label={`${label} progress`}
        />
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  Form state                                                         */
/* ------------------------------------------------------------------ */

interface GoalFormState {
  targetWeight: string;
  calorieTarget: string;
  protein: string;
  carbs: string;
  fat: string;
}

const emptyForm: GoalFormState = {
  targetWeight: "",
  calorieTarget: "",
  protein: "",
  carbs: "",
  fat: "",
};

function goalToForm(goal: Goal): GoalFormState {
  return {
    targetWeight: goal.targetWeight != null ? String(goal.targetWeight) : "",
    calorieTarget: goal.calorieTarget != null ? String(goal.calorieTarget) : "",
    protein: goal.macroTargets?.protein != null ? String(goal.macroTargets.protein) : "",
    carbs: goal.macroTargets?.carbs != null ? String(goal.macroTargets.carbs) : "",
    fat: goal.macroTargets?.fat != null ? String(goal.macroTargets.fat) : "",
  };
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const GoalsPage: React.FC = () => {
  const { user } = useAuth();
  const { data: goal, isLoading, isError, error } = useGoal();
  const createGoal = useCreateGoal();
  const updateGoal = useUpdateGoal();

  /* Fetch latest body metrics for current weight */
  const { data: metricsData } = useBodyMetrics();

  const currentWeight = useMemo<number | null>(() => {
    if (!metricsData) return null;
    const items: BodyMetrics[] = Array.isArray(metricsData)
      ? metricsData
      : (metricsData as { items: BodyMetrics[] }).items ?? [];
    const withWeight = items
      .filter((m) => m.weight != null)
      .sort((a, b) => (a.date > b.date ? -1 : 1));
    return withWeight.length > 0 ? withWeight[0].weight! : null;
  }, [metricsData]);

  const startWeight = useMemo<number | null>(() => {
    if (!metricsData) return null;
    const items: BodyMetrics[] = Array.isArray(metricsData)
      ? metricsData
      : (metricsData as { items: BodyMetrics[] }).items ?? [];
    const withWeight = items
      .filter((m) => m.weight != null)
      .sort((a, b) => (a.date > b.date ? 1 : -1));
    return withWeight.length > 0 ? withWeight[0].weight! : null;
  }, [metricsData]);

  /* Modal state */
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState<GoalFormState>(emptyForm);
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof GoalFormState, string>>>({});

  const hasGoal = goal != null && goal.id != null;

  const handleOpenModal = () => {
    if (hasGoal && goal) {
      setForm(goalToForm(goal));
    } else {
      setForm(emptyForm);
    }
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleFieldChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name as keyof GoalFormState]) {
      setFormErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const errors: Partial<Record<keyof GoalFormState, string>> = {};

    const numericFields: { key: keyof GoalFormState; label: string }[] = [
      { key: "targetWeight", label: "Target weight" },
      { key: "calorieTarget", label: "Calorie target" },
      { key: "protein", label: "Protein" },
      { key: "carbs", label: "Carbs" },
      { key: "fat", label: "Fat" },
    ];

    let hasAtLeastOne = false;
    for (const { key, label } of numericFields) {
      const val = form[key].trim();
      if (val) {
        hasAtLeastOne = true;
        if (isNaN(Number(val)) || Number(val) < 0) {
          errors[key] = `${label} must be a valid number`;
        }
      }
    }

    if (!hasAtLeastOne) {
      errors.targetWeight = "Set at least one goal";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const payload: Partial<Goal> = {};
    if (form.targetWeight.trim()) payload.targetWeight = Number(form.targetWeight);
    if (form.calorieTarget.trim()) payload.calorieTarget = Number(form.calorieTarget);

    const macros: { protein?: number; carbs?: number; fat?: number } = {};
    if (form.protein.trim()) macros.protein = Number(form.protein);
    if (form.carbs.trim()) macros.carbs = Number(form.carbs);
    if (form.fat.trim()) macros.fat = Number(form.fat);
    if (Object.keys(macros).length > 0) payload.macroTargets = macros;

    try {
      if (hasGoal && goal) {
        await updateGoal.mutateAsync({ id: goal.id, data: payload });
      } else {
        await createGoal.mutateAsync(payload);
      }
      setIsModalOpen(false);
    } catch {
      /* error is surfaced via mutation state */
    }
  };

  const isMutating = createGoal.isPending || updateGoal.isPending;
  const mutationError = createGoal.isError
    ? (createGoal.error as Error)
    : updateGoal.isError
      ? (updateGoal.error as Error)
      : null;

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
        <Alert variant="error" title="Failed to load goals">
          {(error as Error)?.message ?? "An unexpected error occurred. Please try again."}
        </Alert>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Goals</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Set and track your fitness and nutrition targets
          </p>
        </div>
        {hasGoal && (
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
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
              />
            </svg>
            Edit Goals
          </Button>
        )}
      </div>

      {/* No goals set */}
      {!hasGoal ? (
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
                d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"
              />
            </svg>
          }
          title="Set your first goal"
          description="Define your target weight, calorie intake, and macro targets to start tracking your progress."
          action={{ label: "Set Goals", onClick: handleOpenModal }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Weight Goal */}
          {goal.targetWeight != null && (
            <Card className="p-6">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-100">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 text-primary-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3"
                    />
                  </svg>
                </div>
                <h2 className="text-lg font-semibold text-neutral-900">Weight Goal</h2>
              </div>
              <div className="space-y-3">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm text-neutral-500">Current</span>
                  <span className="text-xl font-bold text-neutral-900">
                    {currentWeight !== null ? `${currentWeight} kg` : "—"}
                  </span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-sm text-neutral-500">Target</span>
                  <span className="text-xl font-bold text-primary-600">
                    {goal.targetWeight} kg
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-neutral-200">
                  <div
                    className="h-full rounded-full bg-primary-600 transition-all duration-500"
                    style={{
                      width: `${weightProgressPercent(startWeight, currentWeight, goal.targetWeight)}%`,
                    }}
                    role="progressbar"
                    aria-valuenow={currentWeight ?? 0}
                    aria-valuemin={0}
                    aria-valuemax={goal.targetWeight}
                    aria-label="Weight progress"
                  />
                </div>
                <p className="text-xs text-neutral-400">
                  {currentWeight !== null && goal.targetWeight != null
                    ? `${Math.abs(currentWeight - goal.targetWeight).toFixed(1)} kg to go`
                    : "Log your weight to track progress"}
                </p>
              </div>
            </Card>
          )}

          {/* Calorie Target */}
          {goal.calorieTarget != null && (
            <Card className="p-6">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary-100">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 text-secondary-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9.879 16.121A3 3 0 1012.015 11L11 14H9c0 .768.293 1.536.879 2.121z"
                    />
                  </svg>
                </div>
                <h2 className="text-lg font-semibold text-neutral-900">Daily Calories</h2>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-neutral-900">
                  {goal.calorieTarget.toLocaleString()}
                </p>
                <p className="mt-1 text-sm text-neutral-500">kcal / day target</p>
              </div>
            </Card>
          )}

          {/* Macro Targets */}
          {goal.macroTargets &&
            (goal.macroTargets.protein != null ||
              goal.macroTargets.carbs != null ||
              goal.macroTargets.fat != null) && (
              <Card className="p-6 lg:col-span-2">
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success-light">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5 text-success"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                      />
                    </svg>
                  </div>
                  <h2 className="text-lg font-semibold text-neutral-900">Macro Targets</h2>
                </div>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                  {goal.macroTargets.protein != null && (
                    <div className="text-center">
                      <p className="text-2xl font-bold text-neutral-900">
                        {goal.macroTargets.protein}g
                      </p>
                      <p className="mt-1 text-sm text-neutral-500">Protein / day</p>
                    </div>
                  )}
                  {goal.macroTargets.carbs != null && (
                    <div className="text-center">
                      <p className="text-2xl font-bold text-neutral-900">
                        {goal.macroTargets.carbs}g
                      </p>
                      <p className="mt-1 text-sm text-neutral-500">Carbs / day</p>
                    </div>
                  )}
                  {goal.macroTargets.fat != null && (
                    <div className="text-center">
                      <p className="text-2xl font-bold text-neutral-900">
                        {goal.macroTargets.fat}g
                      </p>
                      <p className="mt-1 text-sm text-neutral-500">Fat / day</p>
                    </div>
                  )}
                </div>
              </Card>
            )}
        </div>
      )}

      {/* Set / Edit Goals Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={hasGoal ? "Edit Goals" : "Set Goals"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField
            label="Target Weight (kg)"
            name="targetWeight"
            type="number"
            value={form.targetWeight}
            onChange={handleFieldChange}
            error={formErrors.targetWeight}
            placeholder="e.g. 70"
          />

          <FormField
            label="Daily Calorie Target (kcal)"
            name="calorieTarget"
            type="number"
            value={form.calorieTarget}
            onChange={handleFieldChange}
            error={formErrors.calorieTarget}
            placeholder="e.g. 2000"
          />

          <div>
            <p className="mb-2 text-sm font-medium text-neutral-700">
              Macro Targets (g/day)
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <FormField
                label="Protein"
                name="protein"
                type="number"
                value={form.protein}
                onChange={handleFieldChange}
                error={formErrors.protein}
                placeholder="g"
              />
              <FormField
                label="Carbs"
                name="carbs"
                type="number"
                value={form.carbs}
                onChange={handleFieldChange}
                error={formErrors.carbs}
                placeholder="g"
              />
              <FormField
                label="Fat"
                name="fat"
                type="number"
                value={form.fat}
                onChange={handleFieldChange}
                error={formErrors.fat}
                placeholder="g"
              />
            </div>
          </div>

          {mutationError && (
            <Alert variant="error">
              {mutationError.message ?? "Failed to save goals. Please try again."}
            </Alert>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={isMutating}
              disabled={isMutating}
            >
              {hasGoal ? "Update Goals" : "Save Goals"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default GoalsPage;
