import { useParams, Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useAdherence } from "@/api/hooks";
import {
  Card,
  LoadingSpinner,
  Alert,
  EmptyState,
} from "@/components/ui";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const ProgressBar: React.FC<{ value: number; color: string }> = ({
  value,
  color,
}) => {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div
      className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-neutral-200"
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`${clamped}% complete`}
    >
      <div
        className={`h-full rounded-full transition-all duration-500 ${color}`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
};

export const CoachAdherencePage: React.FC = () => {
  const { clientId } = useParams<{ clientId: string }>();
  const { user } = useAuth();

  const {
    data: adherence,
    isLoading,
    isError,
    refetch,
  } = useAdherence(clientId ?? "");

  if (!user || user.role !== "coach") {
    return (
      <div className="p-6">
        <Alert variant="error" title="Access Denied">
          Coach access only.
        </Alert>
      </div>
    );
  }

  if (!clientId) {
    return (
      <div className="p-6">
        <Alert variant="error" title="Missing Client">
          No client ID provided.
        </Alert>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (isError || !adherence) {
    return (
      <div className="space-y-6 p-6">
        <BackLink />
        <Card className="p-6">
          <EmptyState
            title="Failed to load adherence data"
            description="Something went wrong while fetching adherence stats for this client."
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
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4.5c-.77-.833-2.694-.833-3.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z"
                />
              </svg>
            }
            action={{ label: "Retry", onClick: () => refetch() }}
          />
        </Card>
      </div>
    );
  }

  const workoutPct = Math.round(adherence.workoutCompletionRate * 100);
  const nutritionPct = Math.round(adherence.nutritionLoggingRate * 100);

  const chartData = [
    {
      name: "Workout Completion",
      rate: workoutPct,
    },
    {
      name: "Nutrition Logging",
      rate: nutritionPct,
    },
  ];

  return (
    <div className="space-y-6 p-6">
      <BackLink />

      <div>
        <h1 className="text-2xl font-bold text-neutral-900">
          Client Adherence
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          Performance overview for client{" "}
          <span className="font-medium text-neutral-700">{clientId}</span>
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* Workout Completion Rate */}
        <Card hover className="p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-500">
                Workout Completion
              </p>
              <p className="mt-1 text-3xl font-bold text-neutral-900">
                {workoutPct}%
              </p>
            </div>
            <div className="rounded-lg bg-primary-50 p-2 text-primary-600">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
          </div>
          <ProgressBar value={workoutPct} color="bg-primary-600" />
        </Card>

        {/* Nutrition Logging Rate */}
        <Card hover className="p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-500">
                Nutrition Logging
              </p>
              <p className="mt-1 text-3xl font-bold text-neutral-900">
                {nutritionPct}%
              </p>
            </div>
            <div className="rounded-lg bg-secondary-50 p-2 text-secondary-600">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
                />
              </svg>
            </div>
          </div>
          <ProgressBar value={nutritionPct} color="bg-secondary-600" />
        </Card>

        {/* Current Streak */}
        <Card hover className="p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-500">
                Current Streak
              </p>
              <p className="mt-1 text-3xl font-bold text-neutral-900">
                {adherence.streak}
                <span className="ml-1 text-base font-medium text-neutral-500">
                  days
                </span>
              </p>
            </div>
            <div className="rounded-lg bg-success-light p-2 text-success">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                />
              </svg>
            </div>
          </div>
          <div className="mt-2 flex items-center gap-1.5">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4 text-success"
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
            <span className="text-xs font-medium text-success">
              {adherence.streak > 0 ? "Active streak" : "No active streak"}
            </span>
          </div>
        </Card>
      </div>

      {/* Adherence Chart */}
      <Card className="p-6">
        <h2 className="mb-4 text-lg font-semibold text-neutral-900">
          Adherence Overview
        </h2>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 8, right: 16, left: 0, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12, fill: "#737373" }}
                axisLine={{ stroke: "#d4d4d4" }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fontSize: 12, fill: "#737373" }}
                axisLine={{ stroke: "#d4d4d4" }}
                tickLine={false}
                tickFormatter={(v: number) => `${v}%`}
              />
              <Tooltip
                formatter={(value: number) => [`${value}%`, "Rate"]}
                contentStyle={{
                  borderRadius: "8px",
                  border: "1px solid #e5e5e5",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                }}
              />
              <Bar
                dataKey="rate"
                fill="#7c3aed"
                radius={[6, 6, 0, 0]}
                maxBarSize={80}
                name="Rate"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
};

const BackLink: React.FC = () => (
  <Link
    to="/coach/clients"
    className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-600 transition-colors hover:text-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 rounded"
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
        d="M15 19l-7-7 7-7"
      />
    </svg>
    Back to Clients
  </Link>
);

export default CoachAdherencePage;
