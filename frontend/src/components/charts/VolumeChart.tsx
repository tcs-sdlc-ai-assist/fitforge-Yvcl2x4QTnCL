import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useVolumeTrend } from "@/api/hooks";
import { LoadingSpinner, EmptyState } from "@/components/ui";

interface VolumeChartProps {
  dateFrom: string;
  dateTo: string;
}

const BRAND_PRIMARY = "#3b82f6";

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export const VolumeChart: React.FC<VolumeChartProps> = ({
  dateFrom,
  dateTo,
}) => {
  const { data, isLoading, isError, error } = useVolumeTrend({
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
          title="Failed to load volume data"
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
        title="No volume data yet"
        description="Log some workouts to see your total volume per session."
      />
    );
  }

  return (
    <ResponsiveContainer width="100%" height={400}>
      <BarChart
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
          label={{
            value: "Volume (kg)",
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
            "Total Volume",
          ]}
        />
        <Bar
          dataKey="totalVolume"
          fill={BRAND_PRIMARY}
          radius={[4, 4, 0, 0]}
          maxBarSize={48}
        />
      </BarChart>
    </ResponsiveContainer>
  );
};
