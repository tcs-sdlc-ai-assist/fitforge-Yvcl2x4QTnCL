import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  useSession,
  usePlans,
  useExercises,
  useCreateSession,
} from "@/api/hooks";
import {
  Button,
  Card,
  FormField,
  EmptyState,
  LoadingSpinner,
  Alert,
} from "@/components/ui";
import { useToast } from "@/components/ui";
import type { Plan, PlanDay, PlanExercise, Exercise, SetLog } from "@/types";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface WorkoutSetLog {
  exerciseId: string;
  weight: string;
  reps: string;
  rpe: string;
}

interface WorkoutExercise {
  exerciseId: string;
  exerciseName: string;
  sets: WorkoutSetLog[];
}

const REST_OPTIONS = [60, 90, 120] as const;

/* ------------------------------------------------------------------ */
/*  Rest Timer Hook                                                    */
/* ------------------------------------------------------------------ */

function useRestTimer() {
  const [duration, setDuration] = useState<number>(90);
  const [remaining, setRemaining] = useState<number>(0);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (isRunning && remaining > 0) {
      intervalRef.current = setInterval(() => {
        setRemaining((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearTimer();
    }

    return clearTimer;
  }, [isRunning, remaining, clearTimer]);

  const start = useCallback(() => {
    setRemaining(duration);
    setIsRunning(true);
  }, [duration]);

  const pause = useCallback(() => {
    setIsRunning(false);
  }, []);

  const resume = useCallback(() => {
    if (remaining > 0) {
      setIsRunning(true);
    }
  }, [remaining]);

  const reset = useCallback(() => {
    setIsRunning(false);
    setRemaining(0);
  }, []);

  const changeDuration = useCallback((newDuration: number) => {
    setDuration(newDuration);
    setIsRunning(false);
    setRemaining(0);
  }, []);

  return { duration, remaining, isRunning, start, pause, resume, reset, changeDuration };
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const WorkoutDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const isNew = id === "new";

  const {
    data: session,
    isLoading: sessionLoading,
    isError: sessionError,
    error: sessionErrorObj,
  } = useSession(isNew ? "" : (id ?? ""));

  const { data: plansData } = usePlans();
  const { data: exercisesData } = useExercises();
  const createSession = useCreateSession();

  const plans: Plan[] = useMemo(
    () => (Array.isArray(plansData) ? plansData : []),
    [plansData]
  );

  const allExercises: Exercise[] = useMemo(() => {
    if (!exercisesData) return [];
    return Array.isArray(exercisesData)
      ? exercisesData
      : (exercisesData as { items: Exercise[] }).items ?? [];
  }, [exercisesData]);

  const exerciseMap = useMemo(() => {
    const map = new Map<string, Exercise>();
    allExercises.forEach((ex) => map.set(ex.id, ex));
    return map;
  }, [allExercises]);

  // New workout state
  const [selectedPlanId, setSelectedPlanId] = useState<string>("");
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(0);
  const [workoutExercises, setWorkoutExercises] = useState<WorkoutExercise[]>([]);
  const [notes, setNotes] = useState("");
  const [isStarted, setIsStarted] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const timer = useRestTimer();

  const selectedPlan = useMemo(
    () => plans.find((p) => p.id === selectedPlanId),
    [plans, selectedPlanId]
  );

  const selectedDay: PlanDay | null = useMemo(() => {
    if (!selectedPlan) return null;
    return selectedPlan.days[selectedDayIndex] ?? null;
  }, [selectedPlan, selectedDayIndex]);

  const handleSelectPlanDay = () => {
    if (!selectedDay) return;

    const exercises: WorkoutExercise[] = selectedDay.exercises.map(
      (planEx: PlanExercise) => {
        const exercise = exerciseMap.get(planEx.exerciseId);
        const sets: WorkoutSetLog[] = Array.from(
          { length: planEx.sets },
          () => ({
            exerciseId: planEx.exerciseId,
            weight: planEx.targetWeight?.toString() ?? "",
            reps: planEx.reps.toString(),
            rpe: "",
          })
        );
        return {
          exerciseId: planEx.exerciseId,
          exerciseName: exercise?.name ?? planEx.exerciseId,
          sets,
        };
      }
    );

    setWorkoutExercises(exercises);
    setIsStarted(true);
  };

  const handleStartFreeWorkout = () => {
    setWorkoutExercises([]);
    setIsStarted(true);
  };

  const handleAddExercise = (exerciseId: string) => {
    const exercise = exerciseMap.get(exerciseId);
    if (!exercise) return;

    const newExercise: WorkoutExercise = {
      exerciseId,
      exerciseName: exercise.name,
      sets: [
        {
          exerciseId,
          weight: "",
          reps: "",
          rpe: "",
        },
      ],
    };

    setWorkoutExercises((prev) => [...prev, newExercise]);
  };

  const handleAddSet = (exerciseIndex: number) => {
    setWorkoutExercises((prev) =>
      prev.map((ex, i) =>
        i === exerciseIndex
          ? {
              ...ex,
              sets: [
                ...ex.sets,
                {
                  exerciseId: ex.exerciseId,
                  weight: ex.sets[ex.sets.length - 1]?.weight ?? "",
                  reps: ex.sets[ex.sets.length - 1]?.reps ?? "",
                  rpe: "",
                },
              ],
            }
          : ex
      )
    );
  };

  const handleRemoveSet = (exerciseIndex: number, setIndex: number) => {
    setWorkoutExercises((prev) =>
      prev.map((ex, i) =>
        i === exerciseIndex
          ? { ...ex, sets: ex.sets.filter((_, si) => si !== setIndex) }
          : ex
      )
    );
  };

  const handleSetChange = (
    exerciseIndex: number,
    setIndex: number,
    field: keyof WorkoutSetLog,
    value: string
  ) => {
    setWorkoutExercises((prev) =>
      prev.map((ex, i) =>
        i === exerciseIndex
          ? {
              ...ex,
              sets: ex.sets.map((s, si) =>
                si === setIndex ? { ...s, [field]: value } : s
              ),
            }
          : ex
      )
    );
  };

  const totalVolume = useMemo(() => {
    return workoutExercises.reduce((total, ex) => {
      return (
        total +
        ex.sets.reduce((setTotal, s) => {
          const w = parseFloat(s.weight) || 0;
          const r = parseInt(s.reps, 10) || 0;
          return setTotal + w * r;
        }, 0)
      );
    }, 0);
  }, [workoutExercises]);

  const totalSets = useMemo(() => {
    return workoutExercises.reduce((total, ex) => total + ex.sets.length, 0);
  }, [workoutExercises]);

  const handleCompleteWorkout = async () => {
    const setLogs: SetLog[] = workoutExercises.flatMap((ex) =>
      ex.sets
        .filter((s) => s.weight && s.reps)
        .map((s) => ({
          exerciseId: ex.exerciseId,
          weight: parseFloat(s.weight) || 0,
          reps: parseInt(s.reps, 10) || 0,
          rpe: s.rpe ? parseFloat(s.rpe) : undefined,
        }))
    );

    if (setLogs.length === 0) {
      addToast("warning", "Please log at least one set before completing.");
      return;
    }

    setIsSaving(true);
    try {
      await createSession.mutateAsync({
        date: new Date().toISOString(),
        setLogs,
        planDayRef: selectedDay?.name ?? undefined,
        notes: notes.trim() || undefined,
      });
      addToast("success", "Workout completed and saved!");
      navigate("/workouts");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to save workout";
      addToast("error", message);
    } finally {
      setIsSaving(false);
    }
  };

  /* ---------------------------------------------------------------- */
  /*  Viewing an existing session                                      */
  /* ---------------------------------------------------------------- */

  if (!isNew) {
    if (sessionLoading) {
      return (
        <div className="flex min-h-[50vh] items-center justify-center">
          <LoadingSpinner size="lg" />
        </div>
      );
    }

    if (sessionError || !session) {
      return (
        <div className="p-6">
          <Alert variant="error" title="Failed to load workout">
            {sessionErrorObj instanceof Error
              ? sessionErrorObj.message
              : "Workout not found or an unexpected error occurred."}
          </Alert>
          <div className="mt-4">
            <Button variant="ghost" onClick={() => navigate("/workouts")}>
              Back to Workouts
            </Button>
          </div>
        </div>
      );
    }

    const viewVolume = session.setLogs.reduce(
      (t, l) => t + l.weight * l.reps,
      0
    );

    const groupedSets = session.setLogs.reduce<
      Record<string, { name: string; sets: SetLog[] }>
    >((acc, log) => {
      if (!acc[log.exerciseId]) {
        const ex = exerciseMap.get(log.exerciseId);
        acc[log.exerciseId] = {
          name: ex?.name ?? log.exerciseId,
          sets: [],
        };
      }
      acc[log.exerciseId].sets.push(log);
      return acc;
    }, {});

    return (
      <div className="space-y-6 p-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/workouts")}
            className="rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-600 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
            aria-label="Back to workouts"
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
          <h1 className="text-2xl font-bold text-neutral-900">
            Workout Details
          </h1>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Card className="p-4 text-center">
            <p className="text-xs font-medium text-neutral-500">Date</p>
            <p className="mt-1 text-sm font-semibold text-neutral-900">
              {new Date(session.date).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </p>
          </Card>
          <Card className="p-4 text-center">
            <p className="text-xs font-medium text-neutral-500">Exercises</p>
            <p className="mt-1 text-sm font-semibold text-neutral-900">
              {Object.keys(groupedSets).length}
            </p>
          </Card>
          <Card className="p-4 text-center">
            <p className="text-xs font-medium text-neutral-500">Total Sets</p>
            <p className="mt-1 text-sm font-semibold text-neutral-900">
              {session.setLogs.length}
            </p>
          </Card>
          <Card className="p-4 text-center">
            <p className="text-xs font-medium text-neutral-500">
              Total Volume
            </p>
            <p className="mt-1 text-sm font-semibold text-primary-600">
              {viewVolume.toLocaleString()} lbs
            </p>
          </Card>
        </div>

        {session.notes && (
          <Card className="p-4">
            <p className="text-xs font-medium text-neutral-500">Notes</p>
            <p className="mt-1 text-sm text-neutral-700">{session.notes}</p>
          </Card>
        )}

        {/* Exercise Breakdown */}
        <div className="space-y-4">
          {Object.entries(groupedSets).map(([exerciseId, group]) => (
            <Card key={exerciseId} className="p-5">
              <h3 className="mb-3 text-sm font-semibold text-neutral-900">
                {group.name}
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-neutral-200 text-left">
                      <th
                        scope="col"
                        className="pb-2 pr-4 font-medium text-neutral-500"
                      >
                        Set
                      </th>
                      <th
                        scope="col"
                        className="pb-2 pr-4 font-medium text-neutral-500"
                      >
                        Weight
                      </th>
                      <th
                        scope="col"
                        className="pb-2 pr-4 font-medium text-neutral-500"
                      >
                        Reps
                      </th>
                      <th
                        scope="col"
                        className="pb-2 font-medium text-neutral-500"
                      >
                        RPE
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {group.sets.map((s, i) => (
                      <tr
                        key={i}
                        className="border-b border-neutral-100 last:border-0"
                      >
                        <td className="py-2 pr-4 text-neutral-600">{i + 1}</td>
                        <td className="py-2 pr-4 text-neutral-900">
                          {s.weight} lbs
                        </td>
                        <td className="py-2 pr-4 text-neutral-900">
                          {s.reps}
                        </td>
                        <td className="py-2 text-neutral-600">
                          {s.rpe ?? "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  /* ---------------------------------------------------------------- */
  /*  New workout — plan day selection                                 */
  /* ---------------------------------------------------------------- */

  if (!isStarted) {
    return (
      <div className="space-y-6 p-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/workouts")}
            className="rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-600 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
            aria-label="Back to workouts"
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
          <h1 className="text-2xl font-bold text-neutral-900">
            Start Workout
          </h1>
        </div>

        <Card className="p-5">
          <h2 className="mb-4 text-lg font-semibold text-neutral-900">
            Select a Plan Day
          </h2>

          {plans.length > 0 ? (
            <div className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="plan-select"
                  className="text-sm font-medium text-neutral-700"
                >
                  Workout Plan
                </label>
                <select
                  id="plan-select"
                  value={selectedPlanId}
                  onChange={(e) => {
                    setSelectedPlanId(e.target.value);
                    setSelectedDayIndex(0);
                  }}
                  className="rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 transition-colors duration-150 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                >
                  <option value="">Select a plan...</option>
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              {selectedPlan && selectedPlan.days.length > 0 && (
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="day-select"
                    className="text-sm font-medium text-neutral-700"
                  >
                    Training Day
                  </label>
                  <select
                    id="day-select"
                    value={selectedDayIndex}
                    onChange={(e) =>
                      setSelectedDayIndex(parseInt(e.target.value, 10))
                    }
                    className="rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 transition-colors duration-150 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                  >
                    {selectedPlan.days.map((d, i) => (
                      <option key={i} value={i}>
                        {d.name} ({d.exercises.length} exercises)
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {selectedPlan && selectedPlan.days.length > 0 && (
                <Button variant="primary" onClick={handleSelectPlanDay}>
                  Start with Plan Day
                </Button>
              )}
            </div>
          ) : (
            <p className="text-sm text-neutral-500">
              No plans available. Create a plan first or start a free workout.
            </p>
          )}
        </Card>

        <div className="text-center">
          <p className="mb-3 text-sm text-neutral-500">
            Or start without a plan
          </p>
          <Button variant="secondary" onClick={handleStartFreeWorkout}>
            Free Workout
          </Button>
        </div>
      </div>
    );
  }

  /* ---------------------------------------------------------------- */
  /*  Active workout logging                                           */
  /* ---------------------------------------------------------------- */

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-neutral-900">
          Active Workout
        </h1>
        <Button
          variant="primary"
          onClick={handleCompleteWorkout}
          loading={isSaving}
          disabled={isSaving}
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
          Complete Workout
        </Button>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <Card className="p-4 text-center">
          <p className="text-xs font-medium text-neutral-500">Exercises</p>
          <p className="mt-1 text-lg font-bold text-neutral-900">
            {workoutExercises.length}
          </p>
        </Card>
        <Card className="p-4 text-center">
          <p className="text-xs font-medium text-neutral-500">Total Sets</p>
          <p className="mt-1 text-lg font-bold text-neutral-900">
            {totalSets}
          </p>
        </Card>
        <Card className="col-span-2 p-4 text-center sm:col-span-1">
          <p className="text-xs font-medium text-neutral-500">Total Volume</p>
          <p className="mt-1 text-lg font-bold text-primary-600">
            {totalVolume.toLocaleString()} lbs
          </p>
        </Card>
      </div>

      {/* Rest Timer */}
      <Card className="p-4">
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
          <div className="flex items-center gap-3">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 text-neutral-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span className="text-sm font-medium text-neutral-700">
              Rest Timer
            </span>
            <span
              className={`text-2xl font-bold tabular-nums ${
                timer.remaining > 0 && timer.remaining <= 10
                  ? "text-error"
                  : "text-neutral-900"
              }`}
              role="status"
              aria-live="polite"
            >
              {formatTime(timer.remaining)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex rounded-lg border border-neutral-200">
              {REST_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => timer.changeDuration(opt)}
                  className={`px-3 py-1 text-xs font-medium transition-colors first:rounded-l-lg last:rounded-r-lg focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500 ${
                    timer.duration === opt
                      ? "bg-primary-600 text-white"
                      : "text-neutral-600 hover:bg-neutral-50"
                  }`}
                  aria-pressed={timer.duration === opt}
                >
                  {opt}s
                </button>
              ))}
            </div>
            {!timer.isRunning && timer.remaining === 0 && (
              <Button variant="secondary" size="sm" onClick={timer.start}>
                Start
              </Button>
            )}
            {timer.isRunning && (
              <Button variant="ghost" size="sm" onClick={timer.pause}>
                Pause
              </Button>
            )}
            {!timer.isRunning && timer.remaining > 0 && (
              <Button variant="secondary" size="sm" onClick={timer.resume}>
                Resume
              </Button>
            )}
            {timer.remaining > 0 && (
              <Button variant="ghost" size="sm" onClick={timer.reset}>
                Reset
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Exercise Logging */}
      {workoutExercises.length === 0 ? (
        <EmptyState
          title="No exercises added"
          description="Add exercises to start logging your workout."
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
                d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"
              />
            </svg>
          }
        />
      ) : (
        <div className="space-y-4">
          {workoutExercises.map((ex, exIndex) => (
            <Card key={exIndex} className="p-5">
              <h3 className="mb-3 text-sm font-semibold text-neutral-900">
                {ex.exerciseName}
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-neutral-200 text-left">
                      <th
                        scope="col"
                        className="pb-2 pr-2 font-medium text-neutral-500"
                      >
                        Set
                      </th>
                      <th
                        scope="col"
                        className="pb-2 pr-2 font-medium text-neutral-500"
                      >
                        Weight (lbs)
                      </th>
                      <th
                        scope="col"
                        className="pb-2 pr-2 font-medium text-neutral-500"
                      >
                        Reps
                      </th>
                      <th
                        scope="col"
                        className="pb-2 pr-2 font-medium text-neutral-500"
                      >
                        RPE
                      </th>
                      <th scope="col" className="pb-2 font-medium text-neutral-500">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {ex.sets.map((s, setIndex) => (
                      <tr
                        key={setIndex}
                        className="border-b border-neutral-100 last:border-0"
                      >
                        <td className="py-2 pr-2 text-neutral-600">
                          {setIndex + 1}
                        </td>
                        <td className="py-2 pr-2">
                          <input
                            type="number"
                            value={s.weight}
                            onChange={(e) =>
                              handleSetChange(
                                exIndex,
                                setIndex,
                                "weight",
                                e.target.value
                              )
                            }
                            className="w-20 rounded border border-neutral-300 px-2 py-1 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500/20"
                            placeholder="0"
                            min="0"
                            step="0.5"
                            aria-label={`Set ${setIndex + 1} weight`}
                          />
                        </td>
                        <td className="py-2 pr-2">
                          <input
                            type="number"
                            value={s.reps}
                            onChange={(e) =>
                              handleSetChange(
                                exIndex,
                                setIndex,
                                "reps",
                                e.target.value
                              )
                            }
                            className="w-16 rounded border border-neutral-300 px-2 py-1 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500/20"
                            placeholder="0"
                            min="0"
                            aria-label={`Set ${setIndex + 1} reps`}
                          />
                        </td>
                        <td className="py-2 pr-2">
                          <input
                            type="number"
                            value={s.rpe}
                            onChange={(e) =>
                              handleSetChange(
                                exIndex,
                                setIndex,
                                "rpe",
                                e.target.value
                              )
                            }
                            className="w-16 rounded border border-neutral-300 px-2 py-1 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500/20"
                            placeholder="—"
                            min="1"
                            max="10"
                            step="0.5"
                            aria-label={`Set ${setIndex + 1} RPE`}
                          />
                        </td>
                        <td className="py-2 text-right">
                          {ex.sets.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                handleRemoveSet(exIndex, setIndex)
                              }
                              className="rounded p-1 text-neutral-400 transition-colors hover:bg-error-light hover:text-error focus:outline-none focus:ring-2 focus:ring-error focus:ring-offset-2"
                              aria-label={`Remove set ${setIndex + 1}`}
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
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleAddSet(exIndex)}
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
                  Add Set
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Add Exercise (free workout) */}
      <Card className="p-5">
        <h3 className="mb-3 text-sm font-semibold text-neutral-700">
          Add Exercise
        </h3>
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="add-exercise-select"
            className="text-sm font-medium text-neutral-700"
          >
            Select an exercise
          </label>
          <select
            id="add-exercise-select"
            onChange={(e) => {
              if (e.target.value) {
                handleAddExercise(e.target.value);
                e.target.value = "";
              }
            }}
            defaultValue=""
            className="rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 transition-colors duration-150 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
          >
            <option value="" disabled>
              Choose exercise...
            </option>
            {allExercises.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.name} ({ex.muscleGroup})
              </option>
            ))}
          </select>
        </div>
      </Card>

      {/* Notes */}
      <Card className="p-5">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="workout-notes"
            className="text-sm font-medium text-neutral-700"
          >
            Workout Notes
          </label>
          <textarea
            id="workout-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 placeholder-neutral-400 transition-colors duration-150 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            placeholder="How did the workout feel? Any notes..."
          />
        </div>
      </Card>
    </div>
  );
};

export default WorkoutDetailPage;
