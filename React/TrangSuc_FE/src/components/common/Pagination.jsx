export default function Pagination({ page, totalPages, goTo }) {
  if (totalPages <= 1) return null;

  const getPages = () => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    if (page <= 4) return [1, 2, 3, 4, 5, "...", totalPages];
    if (page >= totalPages - 3) return [1, "...", totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    return [1, "...", page - 1, page, page + 1, "...", totalPages];
  };

  return (
    <div className="flex items-center justify-center gap-1 pt-4 pb-2">
      <button
        onClick={() => goTo(page - 1)}
        disabled={page === 1}
        className="px-3 py-1.5 rounded-lg text-sm border border-zinc-200 text-zinc-600 hover:bg-zinc-50 disabled:opacity-40"
      >
        ← Trước
      </button>
      {getPages().map((p, i) =>
        p === "..." ? (
          <span key={`dot-${i}`} className="px-2 text-zinc-400">...</span>
        ) : (
          <button
            key={p}
            onClick={() => goTo(p)}
            className={`px-3 py-1.5 rounded-lg text-sm border transition-colors ${
              p === page
                ? "bg-zinc-950 text-white border-zinc-950"
                : "border-zinc-200 text-zinc-600 hover:bg-zinc-50"
            }`}
          >
            {p}
          </button>
        )
      )}
      <button
        onClick={() => goTo(page + 1)}
        disabled={page === totalPages}
        className="px-3 py-1.5 rounded-lg text-sm border border-zinc-200 text-zinc-600 hover:bg-zinc-50 disabled:opacity-40"
      >
        Sau →
      </button>
    </div>
  );
}