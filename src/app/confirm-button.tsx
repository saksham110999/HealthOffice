"use client";

// A submit button that asks "are you sure?" first. Used for deletes.
export function ConfirmButton({ message, children }: { message: string; children: React.ReactNode }) {
  return (
    <button type="submit" className="text-sm text-red-600 underline"
      onClick={(e) => { if (!confirm(message)) e.preventDefault(); }}>
      {children}
    </button>
  );
}
