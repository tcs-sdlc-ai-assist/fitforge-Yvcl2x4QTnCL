import { useState, useMemo, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { usePlan, useUpdatePlan, useExercises } from "@/api/hooks";
import {
  Button,
  Card,
  FormField,
  Modal,
  SearchBar,
  EmptyState,
  LoadingSpinner,
  Alert,
} from "@/components/ui";
import { useToast } from "@/components/ui";
import type { Plan, PlanDay, PlanExercise, Exercise } from "@/types";

interface ExerciseFormState {
  sets: string;
  reps: string;
  targetWeight: string;
}

const initialExerciseForm: ExerciseFormState = {
  sets: "3",
  reps: "10",
  targetWeight: "",
};

export const PlanDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const { data: plan, isLoading, isError, error } = usePlan(id ?? "");
  const updatePlan = useUpdatePlan();
  const { data: exercisesData } = useExercises();

  const allExercises: Exercise[] = useMemo(() => {
    if (!exercisesData) return [];
    return Array.isArray(exercisesData)
      ? exercisesData
      : (exercisesData as { items: Exercise[] }).items ?? [];
  }, [exercisesData]);

  const [planName, setPlanName] = useState<string | null>(null);
  const [planDescription, setPlanDescription] = useState<string | null>(null);
  const [days, setDays] = useState<PlanDay[] | null>(null);
  const [isExerciseModalOpen, setIsExerciseModalOpen] = useState(false);
  const [activeDayIndex, setActiveDayIndex] = useState<number | null>(null);
  const [exerciseSearch, setExerciseSearch] = useState("");
  const [selectedExerciseId, setSelectedExerciseId] = useState<string | null>(null);
  const [exerciseForm, setExerciseForm] = useState<ExerciseFormState>(initialExerciseForm);
  const [isDirty, setIsDirty] = useState(false);

  const currentName = planName ?? plan?.name ?? "";
  const currentDescription = planDescription ?? plan?.description ?? "";
  const currentDays = days ?? plan?.days ?? [];

  const filteredExercises = useMemo(() => {
    if (!exerciseSearch.trim()) return allExercises;
    const q = exerciseSearch.toLowerCase();
    return allExercises.filter((ex) => ex.name.toLowerCase().includes(q));
  }, [allExercises, exerciseSearch]);

  const getExerciseName = useCallback(
    (exerciseId: string): string => {
      const found = allExercises.find((ex) => ex.id === exerciseId);
      return found?.name ?? exerciseId;
    },
    [allExercises]
  );

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPlanName(e.target.value);
    setIsDirty(true);
  };

  const handleDescriptionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPlanDescription(e.target.value);
    setIsDirty(true);
  };

  const handleAddDay = () => {
    const newDay: PlanDay = {
      name: `Day ${currentDays.length + 1}`,
      exercises: [],
    };
    const updated = [...currentDays, newDay];
    setDays(updated);
    setIsDirty(true);
  };

  const handleDayNameChange = (index: number, name: string) => {
    const updated = currentDays.map((d, i) =>
      i === index ? { ...d, name } : d
    );
    setDays(updated);
    setIsDirty(true);
  };

  const handleRemoveDay = (index: number) => {
    const updated = currentDays.filter((_, i) => i !== index);
    setDays(updated);
    setIsDirty(true);
  };

  const handleOpenExerciseModal = (dayIndex: number) => {
    setActiveDayIndex(dayIndex);
    setExerciseSearch("");
    setSelectedExerciseId(null);
    setExerciseForm(initialExerciseForm);
    setIsExerciseModalOpen(true);
  };

  const handleExerciseFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setExerciseForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddExerciseToDay = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeDayIndex === null || !selectedExerciseId) return;

    const newExercise: PlanExercise = {
      exerciseId: selectedExerciseId,
      sets: parseInt(exerciseForm.sets, 10) || 3,
      reps: parseInt(exerciseForm.reps, 10) || 10,
      targetWeight: exerciseForm.targetWeight
        ? parseFloat(exerciseForm.targetWeight)
        : undefined,
    };

    const updated = currentDays.map((d, i) =>
      i === activeDayIndex
        ? { ...d, exercises: [...d.exercises, newExercise] }
        : d
    );
    setDays(updated);
    setIsDirty(true);
    setIsExerciseModalOpen(false);
  };

  const handleRemoveExercise = (dayIndex: number, exerciseIndex: number) => {
    const updated = currentDays.map((d, i) =>
      i === dayIndex
        ? { ...d, exercises: d.exercises.filter((_, ei) => ei !== exerciseIndex) }
        : d
    );
    setDays(updated);
    setIsDirty(true);
  };

  const handleSave = async () => {
    if (!id) return;

    try {
      await updatePlan.mutateAsync({
        id,
        data: {
          name: currentName,
          description: currentDescription || undefined,
          days: currentDays,
        },
      });
      addToast("success", "Plan saved successfully");
      setIsDirty(false);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to save plan";
      addToast("error", message);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (isError || !plan) {
    return (
      <div className="p-6">
        <Alert variant="error" title="Failed to load plan">
          {error instanceof Error
            ? error.message
            : "Plan not found or an unexpected error occurred."}
        </Alert>
        <div className="mt-4">
          <Button variant="ghost" onClick={() => navigate("/plans")}>
            Back to Plans
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/plans")}
            className="rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-600 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
            aria-label="Back to plans"
          >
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
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>
          <h1 className="text-2xl font-bold text-neutral-900">Edit Plan</h1>
        </div>
        <Button
          variant="primary"
          onClick={handleSave}
          loading={updatePlan.isPending}
          disabled={!isDirty || updatePlan.isPending}
        >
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
              d="M5 13l4 4L19 7"
            />
          </svg>
          Save Plan
        </Button>
      </div>

      {/* Plan Info */}
      <Card className="p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            label="Plan Name"
            name="planName"
            value={currentName}
            onChange={handleNameChange}
            required
            placeholder="e.g. Push Pull Legs"
          />
          <FormField
            label="Description"
            name="planDescription"
            value={currentDescription}
            onChange={handleDescriptionChange}
            placeholder="Optional description"
          />
        </div>
      </Card>

      {/* Days */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-neutral-900">
          Training Days
        </h2>
        <Button variant="secondary" size="sm" onClick={handleAddDay}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 4v16m8-8H4"
            />
          </svg>
          Add Day
        </Button>
      </div>

      {currentDays.length === 0 ? (
        <EmptyState
          title="No training days"
          description="Add your first training day to start building your plan."
          action={{ label: "Add Day", onClick: handleAddDay }}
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
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          }
        />
      ) : (
        <div className="space-y-4">
          {currentDays.map((day, dayIndex) => (
            <Card key={dayIndex} className="p-5">
              <div className="space-y-4">
                {/* Day Header */}
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    value={day.name}
                    onChange={(e) =>
                      handleDayNameChange(dayIndex, e.target.value)
                    }
                    className="flex-1 rounded-lg border border-neutral-300 px-3 py-1.5 text-sm font-semibold text-neutral-900 transition-colors duration-150 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                    aria-label={`Day ${dayIndex + 1} name`}
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemoveDay(dayIndex)}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4 text-error"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                    Remove
                  </Button>
                </div>

                {/* Exercises Table */}
                {day.exercises.length > 0 && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-neutral-200 text-left">
                          <th
                            scope="col"
                            className="pb-2 pr-4 font-medium text-neutral-500"
                          >
                            Exercise
                          </th>
                          <th
                            scope="col"
                            className="pb-2 pr-4 font-medium text-neutral-500"
                          >
                            Sets
                          </th>
                          <th
                            scope="col"
                            className="pb-2 pr-4 font-medium text-neutral-500"
                          >
                            Reps
                          </th>
                          <th
                            scope="col"
                            className="pb-2 pr-4 font-medium text-neutral-500"
                          >
                            Target Weight
                          </th>
                          <th scope="col" className="pb-2 font-medium text-neutral-500">
                            <span className="sr-only">Actions</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {day.exercises.map((ex, exIndex) => (
                          <tr
                            key={exIndex}
                            className="border-b border-neutral-100 last:border-0"
                          >
                            <td className="py-2 pr-4 font-medium text-neutral-900">
                              {getExerciseName(ex.exerciseId)}
                            </td>
                            <td className="py-2 pr-4 text-neutral-600">
                              {ex.sets}
                            </td>
                            <td className="py-2 pr-4 text-neutral-600">
                              {ex.reps}
                            </td>
                            <td className="py-2 pr-4 text-neutral-600">
                              {ex.targetWeight
                                ? `${ex.targetWeight} lbs`
                                : "—"}
                            </td>
                            <td className="py-2 text-right">
                              <button
                                type="button"
                                onClick={() =>
                                  handleRemoveExercise(dayIndex, exIndex)
                                }
                                className="rounded p-1 text-neutral-400 transition-colors hover:bg-error-light hover:text-error focus:outline-none focus:ring-2 focus:ring-error focus:ring-offset-2"
                                aria-label={`Remove ${getExerciseName(ex.exerciseId)}`}
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  className="h-4 w-4"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                  strokeWidth={2}
                                  aria-hidden="true"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M6 18L18 6M6 6l12 12"
                                  />
                                </svg>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Add Exercise Button */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleOpenExerciseModal(dayIndex)}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 4v16m8-8H4"
                    />
                  </svg>
                  Add Exercise
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Add Exercise Modal */}
      <Modal
        isOpen={isExerciseModalOpen}
        onClose={() => setIsExerciseModalOpen(false)}
        title="Add Exercise to Day"
      >
        <form onSubmit={handleAddExerciseToDay} className="space-y-4">
          {/* Exercise Search */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-neutral-700">
              Select Exercise
              <span className="ml-1 text-error" aria-hidden="true">
                *
              </span>
            </label>
            <SearchBar
              value={exerciseSearch}
              onChange={setExerciseSearch}
              placeholder="Search exercises..."
              debounceMs={200}
            />
            <div className="max-h-40 overflow-y-auto rounded-lg border border-neutral-200">
              {filteredExercises.length === 0 ? (
                <p className="p-3 text-center text-sm text-neutral-500">
                  No exercises found
                </p>
              ) : (
                filteredExercises.map((ex) => (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => setSelectedExerciseId(ex.id)}
                    className={`flex w-full items-center justify-between px-3 py-2 text-left text-sm transition-colors hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500 ${
                      selectedExerciseId === ex.id
                        ? "bg-primary-50 text-primary-700"
                        : "text-neutral-900"
                    }`}
                    aria-pressed={selectedExerciseId === ex.id}
                  >
                    <span className="font-medium">{ex.name}</span>
                    <span className="text-xs text-neutral-500">
                      {ex.muscleGroup}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Sets / Reps / Weight */}
          <div className="grid grid-cols-3 gap-3">
            <FormField
              label="Sets"
              name="sets"
              type="number"
              value={exerciseForm.sets}
              onChange={handleExerciseFormChange}
              required
            />
            <FormField
              label="Reps"
              name="reps"
              type="number"
              value={exerciseForm.reps}
              onChange={handleExerciseFormChange}
              required
            />
            <FormField
              label="Target Weight"
              name="targetWeight"
              type="number"
              value={exerciseForm.targetWeight}
              onChange={handleExerciseFormChange}
              placeholder="lbs"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-neutral-200 pt-4">
            <Button
              variant="ghost"
              onClick={() => setIsExerciseModalOpen(false)}
              type="button"
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              type="submit"
              disabled={!selectedExerciseId}
            >
              Add Exercise
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default PlanDetailPage;
