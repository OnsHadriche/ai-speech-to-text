import { Loader2 } from "lucide-react";

interface LoadingSpinnerProps {
  size?: number;
  color?: string;
  /** Visible text shown next to the spinner. */
  text?: string;
  /** Screen-reader text used when no visible text is given. */
  label?: string;
  className?: string;
}

export default function LoadingSpinner({
  size = 20,
  color = "text-violet-600",
  text,
  label = "Loading...",
  className = "",
}: LoadingSpinnerProps) {
  return (
    <div
      className={`inline-flex items-center gap-2 ${className}`}
      role="status"
      aria-live="polite"
    >
      <Loader2
        size={size}
        className={`animate-spin ${color}`}
        aria-hidden="true"
      />

      {text ? (
        <span className="text-sm text-slate-500">{text}</span>
      ) : (
        <span className="sr-only">{label}</span>
      )}
    </div>
  );
}
