import { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSessions, useExercises } from "@/api/hooks";
import {
  Button,
  Card,
  EmptyState,
  LoadingSpinner,
  Alert,
} from "@/components/ui";
import type { Session, Exercise } from "@/types";

export const WorkoutsPage: React.FC = () => {
  const [dateFilter, setDateFilter] = useState("");
  const navigate = useNavigate();

  const { data: sessionsData, isLoading, isError, error } = useSessions();
  const { data: exercisesData } = useExercises();

  const allExercises: Exercise[] = useMemo(() => {
    if (!exercisesData) return [];
    return Array.isArray(exercisesData)
      ? exercisesData
      : (exercisesData as { items: Exercise[] }).items ?? [];
  }, [exercisesData]);

  const exerciseMap = useMemo(() => {
    const map = new Map<string, string>();
    allExercises.forEach((ex) => map.set(ex.id, ex.name));
    return map;
  }, [allExercises]);

  const sessions: Session[] = useMemo(() => {
    if (!sessionsData) return [];
    const items = Array.isArray(sessionsData)
      ? sessionsData
      : (sessionsData as { items: Session[] }).items ?? [];
    return items;
  }, [sessionsData]);

  const filteredSessions = useMemo(() => {
    if (!dateFilter) return sessions;
    return sessions.filter((s) => s.date.slice(0, 10) === dateFilter);
  }, [sessions, dateFilter]);

  const computeVolume = (session: Session): number => {
    return session.setLogs.reduce(
      (total, log) => total + log.weight * log.reps,
      0
    );
  };

  const getUniqueExerciseCount = (session: Session): number => {
    const ids = new Set(session.setLogs.map((log) => log.exerciseId));
    return ids.size;
  };

  const getExerciseNames = (session: Session): string => {
    const ids = new Set(session.setLogs.map((log) => log.exerciseId));
    const names = Array.from(ids)
      .map((id) => exerciseMap.get(id) ?? id)
      .slice(0, 3);
    const remaining = ids.size - names.length;
    return remaining > 0
      ? `${names.join(", ")} +${remaining} more`
      : names.join(", ");
  };

  const formatDate = (dateStr: string): string => {
    try {
      return new Date(dateStr).toLocaleDateString("en-US", {
        weekday: "short",
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  const formatVolume = (volume: number): string => {
    if (volume >= 1000) {
      return `${(volume / 1000).toFixed(1)}k lbs`;
    }
    return `${volume.toLocaleString()} lbs`;
  };

  const handleStartWorkout = () => {
    navigate("/workouts/new");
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
        <Alert variant="error" title="Failed to load workouts">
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
        <h1 className="text-2xl font-bold text-neutral-900">Workout Log</h1>
        <Button variant="primary" onClick={handleStartWorkout}>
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
              d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          Start Workout
        </Button>
      </div>

      {/* Date Filter */}
      <div className="flex items-center gap-3">
        <label
          htmlFor="date-filter"
          className="text-sm font-medium text-neutral-700"
        >
          Filter by date:
        </label>
        <input
          id="date-filter"
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 transition-colors duration-150 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
        />
        {dateFilter && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setDateFilter("")}
          >
            Clear
          </Button>
        )}
      </div>

      {/* Sessions List */}
      {filteredSessions.length === 0 ? (
        <EmptyState
          title={dateFilter ? "No workouts on this date" : "No workouts yet"}
          description={
            dateFilter
              ? "Try selecting a different date or clear the filter."
              : "Start your first workout to begin tracking your progress."
          }
          action={
            !dateFilter
              ? { label: "Start Workout", onClick: handleStartWorkout }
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
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            </svg>
          }
        />
      ) : (
        <div className="space-y-3">
          {filteredSessions.map((session) => {
            const volume = computeVolume(session);
            const exerciseCount = getUniqueExerciseCount(session);
            const exerciseNames = getExerciseNames(session);

            return (
              <Link
                key={session.id}
                to={`/workouts/${session.id}`}
                className="group block rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
              >
                <Card hover className="p-5 transition-shadow duration-200">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-3">
                        <h3 className="text-sm font-semibold text-neutral-900 group-hover:text-primary-600 transition-colors duration-150">
                          {formatDate(session.date)}
                        </h3>
                        {session.planDayRef && (
                          <span
                            className="rounded-full bg-primary-100 px-2 py-0.5 text-[10px] font-medium text-primary-700"
                            role="status"
                          >
                            Plan Day
                          </span>
                        )}
                      </div>
                      {exerciseNames && (
                        <p className="text-xs text-neutral-500">
                          {exerciseNames}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-xs text-neutral-500">
                      <div className="flex items-center gap-1.5">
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
                        {exerciseCount} {exerciseCount === 1 ? "exercise" : "exercises"}
                      </div>
                      <div className="flex items-center gap-1.5">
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
                            d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                          />
                        </svg>
                        {formatVolume(volume)}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-medium text-neutral-600">
                          {session.setLogs.length} sets
                        </span>
                      </div>
                    </div>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default WorkoutsPage;
