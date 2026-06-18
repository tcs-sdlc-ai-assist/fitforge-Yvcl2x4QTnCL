import { useMemo } from "react";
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
import { useSessions, useBodyMetrics, useMealLogs, useStrengthTrend } from "@/api/hooks";
import { Card, Alert, EmptyState } from "@/components/ui";
import { Button } from "@/components/ui";
import type { Session, MealLog, BodyMetrics } from "@/types";

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function computeStreak(sessions: Session[]): number {
  if (sessions.length === 0) return 0;

  const uniqueDates = Array.from(
    new Set(sessions.map((s) => s.date.slice(0, 10)))
  ).sort((a, b) => (a > b ? -1 : 1));

  let streak = 1;
  for (let i = 1; i < uniqueDates.length; i++) {
    const prev = new Date(uniqueDates[i - 1]);
    const curr = new Date(uniqueDates[i]);
    const diffMs = prev.getTime() - curr.getTime();
    if (diffMs <= 86_400_000) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

function computeWeeklyCalories(meals: MealLog[]): number {
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 86_400_000);
  return meals
    .filter((m) => new Date(m.date) >= weekAgo)
    .reduce((sum, m) => sum + m.items.length * 250, 0);
}

function getWeightTrend(
  metrics: BodyMetrics[]
): { latest: number | null; change: number | null } {
  const withWeight = metrics
    .filter((m) => m.weight != null)
    .sort((a, b) => (a.date > b.date ? -1 : 1));

  if (withWeight.length === 0) return { latest: null, change: null };
  const latest = withWeight[0].weight!;
  if (withWeight.length < 2) return { latest, change: null };
  const previous = withWeight[1].weight!;
  return { latest, change: parseFloat((latest - previous).toFixed(1)) };
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/* ------------------------------------------------------------------ */
/*  Activity item type                                                 */
/* ------------------------------------------------------------------ */

interface ActivityItem {
  id: string;
  date: string;
  type: "workout" | "meal";
  summary: string;
}

function buildRecentActivity(
  sessions: Session[],
  meals: MealLog[]
): ActivityItem[] {
  const items: ActivityItem[] = [];

  for (const s of sessions) {
    items.push({
      id: s.id,
      date: s.date,
      type: "workout",
      summary: `${s.setLogs.length} set${s.setLogs.length !== 1 ? "s" : ""} logged${s.notes ? ` — ${s.notes}` : ""}`,
    });
  }

  for (const m of meals) {
    items.push({
      id: m.id,
      date: m.date,
      type: "meal",
      summary: `${m.items.length} item${m.items.length !== 1 ? "s" : ""} logged`,
    });
  }

  items.sort((a, b) => (a.date > b.date ? -1 : 1));
  return items.slice(0, 5);
}

/* ------------------------------------------------------------------ */
/*  Skeleton cards                                                     */
/* ------------------------------------------------------------------ */

const SkeletonCard: React.FC = () => (
  <Card className="p-5">
    <div className="animate-pulse space-y-3">
      <div className="h-4 w-20 rounded bg-neutral-200" />
      <div className="h-8 w-24 rounded bg-neutral-200" />
      <div className="h-3 w-16 rounded bg-neutral-200" />
    </div>
  </Card>
);

const SkeletonRow: React.FC = () => (
  <div className="animate-pulse flex items-center gap-3 py-3">
    <div className="h-8 w-8 rounded-full bg-neutral-200" />
    <div className="flex-1 space-y-2">
      <div className="h-3 w-32 rounded bg-neutral-200" />
      <div className="h-3 w-48 rounded bg-neutral-200" />
    </div>
  </div>
);

/* ------------------------------------------------------------------ */
/*  KPI Card                                                           */
/* ------------------------------------------------------------------ */

interface KpiCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  trend?: { direction: "up" | "down" | "neutral"; text: string };
}

const trendColors: Record<string, string> = {
  up: "text-success",
  down: "text-error",
  neutral: "text-neutral-500",
};

const KpiCard: React.FC<KpiCardProps> = ({ icon, label, value, trend }) => (
  <Card hover className="p-5">
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-neutral-500">
          {label}
        </p>
        <p className="mt-0.5 text-2xl font-bold text-neutral-900">{value}</p>
        {trend && (
          <p className={`mt-0.5 text-xs font-medium ${trendColors[trend.direction]}`}>
            {trend.direction === "up" && "↑ "}
            {trend.direction === "down" && "↓ "}
            {trend.text}
          </p>
        )}
      </div>
    </div>
  </Card>
);

/* ------------------------------------------------------------------ */
/*  Inline SVG icons                                                   */
/* ------------------------------------------------------------------ */

const WorkoutIcon: React.FC = () => (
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
      d="M3 12h2m14 0h2M5 12a2 2 0 012-2V7a2 2 0 012-2h0a2 2 0 012 2v3h2V7a2 2 0 012-2h0a2 2 0 012 2v3a2 2 0 012 2v0a2 2 0 01-2 2v3a2 2 0 01-2 2h0a2 2 0 01-2-2v-3h-2v3a2 2 0 01-2 2h0a2 2 0 01-2-2v-3a2 2 0 01-2-2v0z"
    />
  </svg>
);

const StreakIcon: React.FC = () => (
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
      d="M13 10V3L4 14h7v7l9-11h-7z"
    />
  </svg>
);

const CaloriesIcon: React.FC = () => (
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
      d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z"
    />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M9.879 16.121A3 3 0 1012.015 11L11 14H9c0 .768.293 1.536.879 2.121z"
    />
  </svg>
);

const WeightIcon: React.FC = () => (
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
      d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3"
    />
  </svg>
);

const ActivityWorkoutIcon: React.FC = () => (
  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-100 text-primary-600">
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
        d="M13 10V3L4 14h7v7l9-11h-7z"
      />
    </svg>
  </div>
);

const ActivityMealIcon: React.FC = () => (
  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary-100 text-secondary-600">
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
        d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z"
      />
    </svg>
  </div>
);

/* ------------------------------------------------------------------ */
/*  DashboardPage                                                      */
/* ------------------------------------------------------------------ */

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();

  const sessionsQuery = useSessions({ pageSize: 50 });
  const mealsQuery = useMealLogs({ pageSize: 50 });
  const bodyMetricsQuery = useBodyMetrics({ pageSize: 20 });
  const strengthQuery = useStrengthTrend({ days: 30 });

  const isLoading =
    sessionsQuery.isLoading ||
    mealsQuery.isLoading ||
    bodyMetricsQuery.isLoading;

  const isError =
    sessionsQuery.isError || mealsQuery.isError || bodyMetricsQuery.isError;

  const sessions: Session[] = useMemo(
    () => sessionsQuery.data?.items ?? [],
    [sessionsQuery.data]
  );

  const meals: MealLog[] = useMemo(
    () => mealsQuery.data?.items ?? [],
    [mealsQuery.data]
  );

  const bodyMetrics: BodyMetrics[] = useMemo(
    () => bodyMetricsQuery.data?.items ?? [],
    [bodyMetricsQuery.data]
  );

  const totalWorkouts = sessions.length;
  const streak = useMemo(() => computeStreak(sessions), [sessions]);
  const weeklyCalories = useMemo(() => computeWeeklyCalories(meals), [meals]);
  const weightTrend = useMemo(() => getWeightTrend(bodyMetrics), [bodyMetrics]);
  const recentActivity = useMemo(
    () => buildRecentActivity(sessions, meals),
    [sessions, meals]
  );

  const strengthData = useMemo(
    () =>
      (strengthQuery.data ?? []).map((p) => ({
        date: formatDate(p.date),
        "1RM": p.oneRm,
      })),
    [strengthQuery.data]
  );

  const handleRetry = () => {
    sessionsQuery.refetch();
    mealsQuery.refetch();
    bodyMetricsQuery.refetch();
    strengthQuery.refetch();
  };

  const isEmpty =
    !isLoading &&
    !isError &&
    sessions.length === 0 &&
    meals.length === 0 &&
    bodyMetrics.length === 0;

  /* ---- Loading state ---- */
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <div className="animate-pulse h-7 w-48 rounded bg-neutral-200" />
          <div className="animate-pulse mt-1 h-4 w-64 rounded bg-neutral-200" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card className="p-5">
            <div className="animate-pulse space-y-4">
              <div className="h-5 w-32 rounded bg-neutral-200" />
              <SkeletonRow />
              <SkeletonRow />
              <SkeletonRow />
            </div>
          </Card>
          <Card className="p-5">
            <div className="animate-pulse space-y-4">
              <div className="h-5 w-40 rounded bg-neutral-200" />
              <div className="h-48 rounded bg-neutral-200" />
            </div>
          </Card>
        </div>
      </div>
    );
  }

  /* ---- Error state ---- */
  if (isError) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-neutral-900">Dashboard</h1>
        <Alert variant="error" title="Failed to load dashboard data">
          <p>Something went wrong while fetching your data.</p>
          <Button
            variant="danger"
            size="sm"
            className="mt-3"
            onClick={handleRetry}
          >
            Retry
          </Button>
        </Alert>
      </div>
    );
  }

  /* ---- Empty state ---- */
  if (isEmpty) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-neutral-900">Dashboard</h1>
        <EmptyState
          title="No data yet"
          description="Start logging to see your dashboard"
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
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
          }
        />
      </div>
    );
  }

  /* ---- Main dashboard ---- */
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">Dashboard</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Welcome back, {user?.name ?? "Athlete"}
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          icon={<WorkoutIcon />}
          label="Total Workouts"
          value={String(totalWorkouts)}
          trend={
            totalWorkouts > 0
              ? { direction: "up", text: `${totalWorkouts} session${totalWorkouts !== 1 ? "s" : ""}` }
              : undefined
          }
        />
        <KpiCard
          icon={<StreakIcon />}
          label="Current Streak"
          value={`${streak} day${streak !== 1 ? "s" : ""}`}
          trend={
            streak >= 3
              ? { direction: "up", text: "Keep it up!" }
              : streak > 0
                ? { direction: "neutral", text: "Building momentum" }
                : undefined
          }
        />
        <KpiCard
          icon={<CaloriesIcon />}
          label="Weekly Calories"
          value={weeklyCalories.toLocaleString()}
          trend={
            weeklyCalories > 0
              ? { direction: "neutral", text: "Last 7 days" }
              : undefined
          }
        />
        <KpiCard
          icon={<WeightIcon />}
          label="Weight Trend"
          value={
            weightTrend.latest != null
              ? `${weightTrend.latest} lbs`
              : "—"
          }
          trend={
            weightTrend.change != null
              ? {
                  direction: weightTrend.change > 0 ? "up" : weightTrend.change < 0 ? "down" : "neutral",
                  text: `${weightTrend.change > 0 ? "+" : ""}${weightTrend.change} lbs`,
                }
              : undefined
          }
        />
      </div>

      {/* Bottom row: Recent Activity + Strength Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Activity */}
        <Card className="p-5">
          <h2 className="text-lg font-semibold text-neutral-900">
            Recent Activity
          </h2>
          {recentActivity.length === 0 ? (
            <p className="mt-4 text-sm text-neutral-500">
              No recent activity to show.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-neutral-100" role="list">
              {recentActivity.map((item) => (
                <li key={item.id} className="flex items-center gap-3 py-3">
                  {item.type === "workout" ? (
                    <ActivityWorkoutIcon />
                  ) : (
                    <ActivityMealIcon />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-neutral-900">
                      {item.type === "workout" ? "Workout" : "Meal Log"}
                    </p>
                    <p className="truncate text-xs text-neutral-500">
                      {item.summary}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs text-neutral-400">
                    {formatDate(item.date)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Strength Chart */}
        <Card className="p-5">
          <h2 className="text-lg font-semibold text-neutral-900">
            Strength Trend
          </h2>
          {strengthQuery.isLoading ? (
            <div className="mt-4 animate-pulse">
              <div className="h-48 rounded bg-neutral-200" />
            </div>
          ) : strengthQuery.isError ? (
            <div className="mt-4">
              <Alert variant="error" title="Chart unavailable">
                <Button
                  variant="ghost"
                  size="sm"
                  className="mt-2"
                  onClick={() => strengthQuery.refetch()}
                >
                  Retry
                </Button>
              </Alert>
            </div>
          ) : strengthData.length === 0 ? (
            <p className="mt-4 text-sm text-neutral-500">
              Log workouts to see your strength trend.
            </p>
          ) : (
            <div className="mt-4 h-48">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={strengthData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11, fill: "#737373" }}
                    tickLine={false}
                    axisLine={{ stroke: "#d4d4d4" }}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "#737373" }}
                    tickLine={false}
                    axisLine={{ stroke: "#d4d4d4" }}
                    width={40}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "0.5rem",
                      border: "none",
                      boxShadow:
                        "0 1px 3px 0 rgba(0,0,0,0.1), 0 1px 2px -1px rgba(0,0,0,0.1)",
                      fontSize: "0.75rem",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="1RM"
                    stroke="#2563eb"
                    strokeWidth={2}
                    dot={{ r: 3, fill: "#2563eb" }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default DashboardPage;
