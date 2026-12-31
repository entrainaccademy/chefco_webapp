export function FilterToggle({ id }: { id: string }) {
  return (
    <>
      <input type="checkbox" id={id} className="admin-filter-toggle-input" />
      <label htmlFor={id} className="admin-filter-toggle-label">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 6h16M7 12h10M10 18h4" />
        </svg>
        Filters
      </label>
    </>
  );
}
