import type { ReactNode } from "react";
import { AlertCircle } from "lucide-react";

interface AlertProps {
  title?: string;
  children: ReactNode;
  showIcon?: boolean;
  /** Spacing classes; defaults match the most common usage. */
  className?: string;
}

/** Red error callout used across the workflow. */
export default function Alert({
  title,
  children,
  showIcon = true,
  className = "gap-3 p-4",
}: AlertProps) {
  return (
    <div
      role="alert"
      className={`flex items-start rounded-xl border border-red-200 bg-red-50 text-sm text-red-700 ${className}`}
    >
      {showIcon && <AlertCircle size={18} className="mt-0.5 shrink-0" />}

      {title ? (
        <div>
          <p className="font-semibold">{title}</p>
          <p className="mt-1">{children}</p>
        </div>
      ) : (
        <p>{children}</p>
      )}
    </div>
  );
}
