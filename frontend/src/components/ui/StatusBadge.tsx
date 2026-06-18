import clsx from "clsx";

interface StatusBadgeProps {
  status: string;
}

const variantStyles: Record<string, string> = {
  active: "bg-success-light text-success",
  completed: "bg-success-light text-success",
  pending: "bg-warning-light text-warning",
  revoked: "bg-error-light text-error",
  assigned: "bg-info-light text-info",
};

const defaultStyle = "bg-neutral-100 text-neutral-600";

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const normalized = status.toLowerCase();
  const style = variantStyles[normalized] || defaultStyle;

  return (
    <span
      role="status"
      className={clsx(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
        style
      )}
    >
      {status}
    </span>
  );
};
