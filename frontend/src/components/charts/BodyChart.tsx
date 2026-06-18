import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useBodyTrend } from "@/api/hooks";
import { LoadingSpinner, EmptyState } from "@/components/ui";

interface BodyChartProps {
  dateFrom: string;
  dateTo: string;
}

const BRAND_PRIMARY = "#3b82f6";

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export const BodyChart: React.FC<BodyChartProps> = ({ dateFrom, dateTo }) => {
  const { data, isLoading, isError, error } = useBodyTrend({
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
          title="Failed to load body data"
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
        title="No body data yet"
        description="Log your weight to see your body-weight trend over time."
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
          tick={{ fontSize: 12, fill: "#737373" }}
          domain={["auto", "auto"]}
          label={{
            value: "Weight (kg)",
            angle: -90,
            position: "insideLeft",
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
          formatter={(value: number) => [
            `${value.toLocaleString()} kg`,
            "Weight",
          ]}
        />
        <Line
          type="monotone"
          dataKey="weight"
          stroke={BRAND_PRIMARY}
          strokeWidth={2}
          dot={{ r: 3, fill: BRAND_PRIMARY }}
          activeDot={{ r: 5 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};
