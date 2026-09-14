interface AdminPagerProps {
  page: number; // 0-indexed, matches Spring Page.number
  totalPages: number;
  totalElements: number;
  pageSize: number;
  onChange: (page: number) => void;
}

/** Prev/Next + "X–Y of N" for any admin Page<T> response — same control reused across
 *  Products, Categories, and Banners so paging beyond the first page works everywhere,
 *  not just wherever someone last remembered to wire it up. */
export function AdminPager({ page, totalPages, totalElements, pageSize, onChange }: AdminPagerProps) {
  if (totalPages <= 1) return null;

  const start = page * pageSize + 1;
  const end = Math.min((page + 1) * pageSize, totalElements);

  return (
    <div className="flex items-center justify-between mt-4 text-[13px]">
      <span className="text-muted">
        {start}–{end} of {totalElements}
      </span>
      <div className="flex gap-2">
        <button
          onClick={() => onChange(page - 1)}
          disabled={page === 0}
          className="border border-line px-3 py-1.5 uppercase tracking-wide text-[12px] hover:border-ink transition-colors disabled:opacity-40"
        >
          Prev
        </button>
        <span className="px-2 py-1.5 text-muted">
          Page {page + 1} of {totalPages}
        </span>
        <button
          onClick={() => onChange(page + 1)}
          disabled={page + 1 >= totalPages}
          className="border border-line px-3 py-1.5 uppercase tracking-wide text-[12px] hover:border-ink transition-colors disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
}
