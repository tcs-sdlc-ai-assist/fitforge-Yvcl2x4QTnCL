import clsx from "clsx";

interface MacroSummaryProps {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  targets?: {
    calories?: number;
    protein?: number;
    carbs?: number;
    fat?: number;
  };
}

interface MacroBarConfig {
  label: string;
  current: number;
  target: number | undefined;
  unit: string;
}

const barColorMap: Record<string, string> = {
  green: "bg-success",
  yellow: "bg-warning",
  red: "bg-error",
};

function getBarColor(current: number, target: number): string {
  const ratio = current / target;
  if (ratio > 1) return "red";
  if (ratio >= 0.85) return "yellow";
  return "green";
}

function getPercentage(current: number, target: number): number {
  if (target <= 0) return 0;
  return Math.min(Math.round((current / target) * 100), 100);
}

export const MacroSummary: React.FC<MacroSummaryProps> = ({
  calories,
  protein,
  carbs,
  fat,
  targets,
}) => {
  const bars: MacroBarConfig[] = [
    { label: "Calories", current: calories, target: targets?.calories, unit: "kcal" },
    { label: "Protein", current: protein, target: targets?.protein, unit: "g" },
    { label: "Carbs", current: carbs, target: targets?.carbs, unit: "g" },
    { label: "Fat", current: fat, target: targets?.fat, unit: "g" },
  ];

  const hasTargets = targets && (
    targets.calories !== undefined ||
    targets.protein !== undefined ||
    targets.carbs !== undefined ||
    targets.fat !== undefined
  );

  if (!hasTargets) {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {bars.map((bar) => (
          <div
            key={bar.label}
            className="rounded-lg bg-neutral-50 p-4 text-center"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-neutral-500">
              {bar.label}
            </p>
            <p className="mt-1 text-2xl font-bold text-neutral-900">
              {Math.round(bar.current)}
            </p>
            <p className="text-xs text-neutral-400">{bar.unit}</p>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {bars.map((bar) => {
        const target = bar.target ?? 0;
        const hasTarget = bar.target !== undefined && bar.target > 0;
        const percentage = hasTarget ? getPercentage(bar.current, target) : 0;
        const color = hasTarget ? getBarColor(bar.current, target) : "green";
        const overTarget = hasTarget && bar.current > target;

        return (
          <div
            key={bar.label}
            className="rounded-lg bg-neutral-50 p-4"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wide text-neutral-500">
                {bar.label}
              </p>
              {hasTarget && (
                <span
                  role="status"
                  className={clsx(
                    "text-xs font-semibold",
                    overTarget ? "text-error" : "text-neutral-600"
                  )}
                >
                  {percentage}%
                </span>
              )}
            </div>
            <p className="mt-1 text-xl font-bold text-neutral-900">
              {Math.round(bar.current)}
              {hasTarget && (
                <span className="text-sm font-normal text-neutral-400">
                  {" "}/ {Math.round(target)} {bar.unit}
                </span>
              )}
              {!hasTarget && (
                <span className="text-sm font-normal text-neutral-400">
                  {" "}{bar.unit}
                </span>
              )}
            </p>
            {hasTarget && (
              <div
                className="mt-2 h-2 w-full overflow-hidden rounded-full bg-neutral-200"
                role="progressbar"
                aria-valuenow={Math.round(bar.current)}
                aria-valuemin={0}
                aria-valuemax={Math.round(target)}
                aria-label={`${bar.label} progress`}
              >
                <div
                  className={clsx(
                    "h-full rounded-full transition-all duration-300",
                    barColorMap[color]
                  )}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
