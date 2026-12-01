// Input: a dark text field with an optional label, error message,
// and an optional element on the right side (e.g. a "Show password" button).
//
// Usage:
//   <Input label="Email" type="email" placeholder="you@example.com" />
//   <Input label="Password" type="password" error="Too short" />
//   <Input label="Password" right={<button>Show</button>} />
import { useId, type InputHTMLAttributes, type ReactNode } from "react";

// Accepts every normal <input> prop (type, value, onChange, placeholder...) plus our extras
type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  error?: string;
  right?: ReactNode; // shown inside the field, on the right
};

export default function Input({ label, error, right, className = "", id, ...rest }: InputProps) {
  // useId gives a unique id so clicking the label focuses the input
  const autoId = useId();
  const inputId = id ?? autoId;
  const errorId = `${inputId}-error`;

  // Red border when there is an error, blue glow when focused
  const borderColor = error
    ? "border-danger focus:ring-danger/40"
    : "border-border focus:border-primary focus:ring-primary/30";

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-text">
          {label}
        </label>
      )}

      {/* relative = lets the `right` element sit on top of the input */}
      <div className="relative">
        <input
          id={inputId}
          className={
            "w-full rounded-xl border bg-surface px-4 py-3 text-text placeholder:text-muted/60 " +
            "outline-none transition-all duration-200 focus:ring-4 " +
            `${right ? "pr-16" : ""} ${borderColor} ${className}`
          }
          aria-invalid={!!error}
          aria-describedby={error ? errorId : undefined} // screen readers read the error
          {...rest}
        />
        {right && <div className="absolute inset-y-0 right-2 flex items-center">{right}</div>}
      </div>

      {error && (
        <p id={errorId} className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
