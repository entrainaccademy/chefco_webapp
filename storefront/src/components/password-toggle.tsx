"use client";

export function PasswordToggle({ visible, onToggle }: { visible: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={visible ? "Hide password" : "Show password"}
      aria-pressed={visible}
      className="login-input-toggle"
    >
      {visible ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="M3 3l18 18" strokeLinecap="round" />
          <path d="M10.6 5.2A10.6 10.6 0 0 1 12 5c5 0 8.7 3.3 10 7-0.5 1.4-1.4 2.8-2.5 3.9M6.6 6.6C4.6 7.9 3.1 9.8 2 12c1.3 3.7 5 7 10 7 1.4 0 2.7-.3 3.9-.7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M9.9 10a3 3 0 0 0 4.2 4.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="M2 12c1.3-3.7 5-7 10-7s8.7 3.3 10 7c-1.3 3.7-5 7-10 7s-8.7-3.3-10-7Z" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      )}
    </button>
  );
}
