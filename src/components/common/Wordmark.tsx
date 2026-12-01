import React from "react";

interface WordmarkProps {
  size?: "sm" | "md" | "lg" | "xl";
  surface?: "light" | "dark";
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<WordmarkProps["size"]>, string> = {
  sm: "text-base",
  md: "text-lg sm:text-xl",
  lg: "text-xl sm:text-2xl",
  xl: "text-2xl sm:text-3xl"
};

export const Wordmark: React.FC<WordmarkProps> = ({
  size = "md",
  surface = "light",
  className = ""
}) => {
  const lodgeColor = surface === "dark" ? "text-white" : "text-brand-charcoal";

  return (
    <span
      className={`inline-flex items-baseline font-extrabold tracking-tight leading-none select-none whitespace-nowrap ${SIZE_CLASSES[size]} ${className}`}
      aria-label="LodgeHere"
    >
      <span className={lodgeColor}>Lodge</span>
      <span className="text-brand-orange">Here</span>
    </span>
  );
};
