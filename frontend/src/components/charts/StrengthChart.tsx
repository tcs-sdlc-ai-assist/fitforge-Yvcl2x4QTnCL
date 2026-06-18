import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { useStrengthTrend } from "@/api/hooks";
import { LoadingSpinner, EmptyState } from "@/components/ui";

interface StrengthChartProps {
  exerciseId: string;
  dateFrom: string;
  dateTo: string;
}

const BRAND_PRIMARY = "#3b82f6";
const BRAND_SECONDARY = "#10b981";

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export const StrengthChart: React.FC<StrengthChartProps> = ({
  exerciseId,
  dateFrom,
  dateTo,
}) => {
  const { data, isLoading, isError, error } = useStrengthTrend({
    exerciseId,
    dateFrom,
    dateTo,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="py-12">
        <EmptyState
          title="Failed to load strength data"
          description={
            error instanceof Error ? error.message : "An unexpected error occurred."
          }
        />
      </div>
    );
  }

  const points = Array.isArray(data) ? data : [];

  if (points.length === 0) {
    return (
      <EmptyState
        title="No strength data yet"
        description="Log some workouts to see your estimated 1RM and volume trends."
      />
    );
  }

  return (
    <ResponsiveContainer width="100%" height={400}>
      <LineChart
        data={points}
        margin={{ top: 8, right: 24, left: 0, bottom: 0 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
        <XAxis
          dataKey="date"
          tickFormatter={formatDate}
          tick={{ fontSize: 12, fill: "#737373" }}
        />
        <YAxis
          yAxisId="left"
          tick={{ fontSize: 12, fill: "#737373" }}
          label={{
            value: "1RM (kg)",
            angle: -90,
            position: "insideLeft",
            style: { fontSize: 12, fill: "#737373" },
          }}
        />
        <YAxis
          yAxisId="right"
          orientation="right"
          tick={{ fontSize: 12, fill: "#737373" }}
          label={{
            value: "Volume (kg)",
            angle: 90,
            position: "insideRight",
            style: { fontSize: 12, fill: "#737373" },
          }}
        />
        <Tooltip
          contentStyle={{
            borderRadius: "0.5rem",
            border: "1px solid #e5e5e5",
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
          }}
          labelFormatter={formatDate}
          formatter={(value: number, name: string) => {
            const label = name === "oneRm" ? "Est. 1RM" : "Volume";
            return [`${value.toLocaleString()} kg`, label];
          }}
        />
        <Legend
          formatter={(value: string) =>
            value === "oneRm" ? "Est. 1RM" : "Volume"
          }
        />
        <Line
          yAxisId="left"
          type="monotone"
          dataKey="oneRm"
          stroke={BRAND_PRIMARY}
          strokeWidth={2}
          dot={{ r: 3, fill: BRAND_PRIMARY }}
          activeDot={{ r: 5 }}
        />
        <Line
          yAxisId="right"
          type="monotone"
          dataKey="volume"
          stroke={BRAND_SECONDARY}
          strokeWidth={2}
          dot={{ r: 3, fill: BRAND_SECONDARY }}
          activeDot={{ r: 5 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};
