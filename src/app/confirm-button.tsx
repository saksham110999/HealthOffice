"use client";

// A submit button that asks "are you sure?" first. Used for deletes.
export function ConfirmButton({ message, label, className, children }: {
  message: string;
  label?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button type="submit" aria-label={label} className={className}
      onClick={(e) => { if (!confirm(message)) e.preventDefault(); }}>
      {children}
    </button>
  );
}
