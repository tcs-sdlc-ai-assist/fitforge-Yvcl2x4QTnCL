import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { useMacrosTrend } from "@/api/hooks";
import { LoadingSpinner, EmptyState } from "@/components/ui";

interface MacrosChartProps {
  dateFrom: string;
  dateTo: string;
}

const COLOR_CALORIES = "#737373";
const COLOR_PROTEIN = "#10b981";
const COLOR_CARBS = "#3b82f6";
const COLOR_FAT = "#f97316";

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export const MacrosChart: React.FC<MacrosChartProps> = ({
  dateFrom,
  dateTo,
}) => {
  const { data, isLoading, isError, error } = useMacrosTrend({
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
          title="Failed to load nutrition data"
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
        title="No nutrition data yet"
        description="Log your meals to see macro trends over time."
      />
    );
  }

  return (
    <ResponsiveContainer width="100%" height={400}>
      <AreaChart
        data={points}
        margin={{ top: 8, right: 24, left: 0, bottom: 0 }}
      >
        <defs>
          <linearGradient id="gradProtein" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={COLOR_PROTEIN} stopOpacity={0.3} />
            <stop offset="95%" stopColor={COLOR_PROTEIN} stopOpacity={0} />
          </linearGradient>
          <linearGradient id="gradCarbs" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={COLOR_CARBS} stopOpacity={0.3} />
            <stop offset="95%" stopColor={COLOR_CARBS} stopOpacity={0} />
          </linearGradient>
          <linearGradient id="gradFat" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={COLOR_FAT} stopOpacity={0.3} />
            <stop offset="95%" stopColor={COLOR_FAT} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
        <XAxis
          dataKey="date"
          tickFormatter={formatDate}
          tick={{ fontSize: 12, fill: "#737373" }}
        />
        <YAxis
          tick={{ fontSize: 12, fill: "#737373" }}
          label={{
            value: "g / kcal",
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
          formatter={(value: number, name: string) => {
            const labels: Record<string, string> = {
              calories: "Calories",
              protein: "Protein",
              carbs: "Carbs",
              fat: "Fat",
            };
            const unit = name === "calories" ? "kcal" : "g";
            return [`${value.toLocaleString()} ${unit}`, labels[name] ?? name];
          }}
        />
        <Legend
          formatter={(value: string) => {
            const labels: Record<string, string> = {
              calories: "Calories",
              protein: "Protein",
              carbs: "Carbs",
              fat: "Fat",
            };
            return labels[value] ?? value;
          }}
        />
        <Area
          type="monotone"
          dataKey="calories"
          stroke={COLOR_CALORIES}
          strokeWidth={2}
          strokeDasharray="5 3"
          fill="none"
        />
        <Area
          type="monotone"
          dataKey="protein"
          stroke={COLOR_PROTEIN}
          strokeWidth={2}
          fill="url(#gradProtein)"
          stackId="macros"
        />
        <Area
          type="monotone"
          dataKey="carbs"
          stroke={COLOR_CARBS}
          strokeWidth={2}
          fill="url(#gradCarbs)"
          stackId="macros"
        />
        <Area
          type="monotone"
          dataKey="fat"
          stroke={COLOR_FAT}
          strokeWidth={2}
          fill="url(#gradFat)"
          stackId="macros"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};
