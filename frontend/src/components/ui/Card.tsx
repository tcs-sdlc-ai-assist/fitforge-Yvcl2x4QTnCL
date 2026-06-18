import clsx from "clsx";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className,
  hover = false,
}) => {
  return (
    <div
      className={clsx(
        "rounded-xl bg-white shadow-card transition-shadow duration-200",
        hover && "hover:shadow-card-hover",
        className
      )}
    >
      {children}
    </div>
  );
};
