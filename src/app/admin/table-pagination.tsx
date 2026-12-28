"use client";

import { useState } from "react";

const PAGE_SIZE = 10;

export function useTablePagination<T>(items: T[], filterKey: string) {
  const [selection, setSelection] = useState({ filterKey, page: 1 });
  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const page = selection.filterKey === filterKey ? Math.min(selection.page, totalPages) : 1;
  const start = (page - 1) * PAGE_SIZE;

  return {
    page,
    setPage: (nextPage: number) => setSelection({ filterKey, page: nextPage }),
    totalPages,
    visibleItems: items.slice(start, start + PAGE_SIZE),
    firstItem: items.length ? start + 1 : 0,
    lastItem: Math.min(start + PAGE_SIZE, items.length),
  };
}

export function TablePagination({ page, totalPages, firstItem, lastItem, totalItems, onPageChange }: {
  page: number;
  totalPages: number;
  firstItem: number;
  lastItem: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}) {
  if (totalItems <= PAGE_SIZE) return null;

  return (
    <nav aria-label="Table pagination" className="admin-pagination">
      <span>Showing {firstItem}–{lastItem} of {totalItems}</span>
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => onPageChange(page - 1)} disabled={page === 1} className="admin-page-button">Previous</button>
        <span className="min-w-20 text-center">{page} / {totalPages}</span>
        <button type="button" onClick={() => onPageChange(page + 1)} disabled={page === totalPages} className="admin-page-button">Next</button>
      </div>
    </nav>
  );
}
