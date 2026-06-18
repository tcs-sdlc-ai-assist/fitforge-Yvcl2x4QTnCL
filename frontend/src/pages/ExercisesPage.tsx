import { useState, useMemo } from "react";
import { useExercises, useCreateExercise } from "@/api/hooks";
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
import type { Exercise } from "@/types";

const MUSCLE_GROUPS = [
  "All",
  "Chest",
  "Back",
  "Shoulders",
  "Arms",
  "Legs",
  "Core",
  "Cardio",
] as const;

type MuscleGroupFilter = (typeof MUSCLE_GROUPS)[number];

interface ExerciseFormState {
  name: string;
  muscleGroup: string;
  equipment: string;
}

const initialFormState: ExerciseFormState = {
  name: "",
  muscleGroup: "Chest",
  equipment: "",
};

const muscleGroupBadgeStyles: Record<string, string> = {
  Chest: "bg-primary-100 text-primary-700",
  Back: "bg-secondary-100 text-secondary-700",
  Shoulders: "bg-info-light text-info",
  Arms: "bg-warning-light text-warning",
  Legs: "bg-success-light text-success",
  Core: "bg-error-light text-error",
  Cardio: "bg-neutral-100 text-neutral-700",
};

export const ExercisesPage: React.FC = () => {
  const [search, setSearch] = useState("");
  const [muscleFilter, setMuscleFilter] = useState<MuscleGroupFilter>("All");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState<ExerciseFormState>(initialFormState);
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof ExerciseFormState, string>>>({});

  const { data, isLoading, isError, error } = useExercises();
  const createExercise = useCreateExercise();
  const { addToast } = useToast();

  const exercises: Exercise[] = useMemo(() => {
    if (!data) return [];
    const items = Array.isArray(data) ? data : (data as { items: Exercise[] }).items ?? [];
    return items;
  }, [data]);

  const filteredExercises = useMemo(() => {
    let result = exercises;

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((ex) => ex.name.toLowerCase().includes(q));
    }

    if (muscleFilter !== "All") {
      result = result.filter(
        (ex) => ex.muscleGroup.toLowerCase() === muscleFilter.toLowerCase()
      );
    }

    return result;
  }, [exercises, search, muscleFilter]);

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name as keyof ExerciseFormState]) {
      setFormErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleMuscleGroupSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, muscleGroup: e.target.value }));
  };

  const validateForm = (): boolean => {
    const errors: Partial<Record<keyof ExerciseFormState, string>> = {};
    if (!form.name.trim()) {
      errors.name = "Exercise name is required";
    }
    if (!form.muscleGroup) {
      errors.muscleGroup = "Muscle group is required";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      await createExercise.mutateAsync({
        name: form.name.trim(),
        muscleGroup: form.muscleGroup,
        equipment: form.equipment.trim() || undefined,
        isCustom: true,
      });
      addToast("success", "Exercise created successfully");
      setForm(initialFormState);
      setFormErrors({});
      setIsModalOpen(false);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to create exercise";
      addToast("error", message);
    }
  };

  const handleOpenModal = () => {
    setForm(initialFormState);
    setFormErrors({});
    setIsModalOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-6">
        <Alert variant="error" title="Failed to load exercises">
          {error instanceof Error
            ? error.message
            : "An unexpected error occurred. Please try again."}
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-neutral-900">
          Exercise Library
        </h1>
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
              d="M12 4v16m8-8H4"
            />
          </svg>
          Add Custom Exercise
        </Button>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="flex-1">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search exercises by name..."
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {MUSCLE_GROUPS.map((group) => (
            <button
              key={group}
              type="button"
              onClick={() => setMuscleFilter(group)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${
                muscleFilter === group
                  ? "bg-primary-600 text-white shadow-card"
                  : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
              }`}
              aria-pressed={muscleFilter === group}
            >
              {group}
            </button>
          ))}
        </div>
      </div>

      {/* Exercise Grid */}
      {filteredExercises.length === 0 ? (
        <EmptyState
          title="No exercises found"
          description={
            search || muscleFilter !== "All"
              ? "Try adjusting your search or filter criteria."
              : "Get started by adding your first custom exercise."
          }
          action={
            !search && muscleFilter === "All"
              ? { label: "Add Exercise", onClick: handleOpenModal }
              : undefined
          }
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
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredExercises.map((exercise) => (
            <Card key={exercise.id} hover className="p-5">
              <div className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-semibold text-neutral-900">
                    {exercise.name}
                  </h3>
                  {exercise.isCustom && (
                    <span
                      className="shrink-0 rounded-full bg-secondary-100 px-2 py-0.5 text-[10px] font-medium text-secondary-700"
                      role="status"
                    >
                      Custom
                    </span>
                  )}
                </div>
                <span
                  className={`inline-block w-fit rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    muscleGroupBadgeStyles[exercise.muscleGroup] ??
                    "bg-neutral-100 text-neutral-700"
                  }`}
                >
                  {exercise.muscleGroup}
                </span>
                {exercise.equipment && (
                  <div className="flex items-center gap-1.5 text-xs text-neutral-500">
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
                        d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"
                      />
                    </svg>
                    {exercise.equipment}
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Add Exercise Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add Custom Exercise"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField
            label="Exercise Name"
            name="name"
            value={form.name}
            onChange={handleFormChange}
            error={formErrors.name}
            required
            placeholder="e.g. Barbell Bench Press"
          />

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="field-muscleGroup"
              className="text-sm font-medium text-neutral-700"
            >
              Muscle Group
              <span className="ml-1 text-error" aria-hidden="true">
                *
              </span>
            </label>
            <select
              id="field-muscleGroup"
              name="muscleGroup"
              value={form.muscleGroup}
              onChange={handleMuscleGroupSelect}
              aria-required="true"
              aria-invalid={!!formErrors.muscleGroup}
              aria-describedby={
                formErrors.muscleGroup ? "field-muscleGroup-error" : undefined
              }
              className="rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 transition-colors duration-150 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            >
              {MUSCLE_GROUPS.filter((g) => g !== "All").map((group) => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}
            </select>
            {formErrors.muscleGroup && (
              <p
                id="field-muscleGroup-error"
                role="alert"
                className="text-xs text-error"
              >
                {formErrors.muscleGroup}
              </p>
            )}
          </div>

          <FormField
            label="Equipment"
            name="equipment"
            value={form.equipment}
            onChange={handleFormChange}
            placeholder="e.g. Barbell, Dumbbell, Cable"
          />

          <div className="flex items-center justify-end gap-3 border-t border-neutral-200 pt-4">
            <Button
              variant="ghost"
              onClick={() => setIsModalOpen(false)}
              type="button"
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              type="submit"
              loading={createExercise.isPending}
              disabled={createExercise.isPending}
            >
              Create Exercise
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ExercisesPage;
