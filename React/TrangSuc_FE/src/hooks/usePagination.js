import { useEffect, useMemo, useState } from "react";

export function usePagination(data = [], pageSize = 10) {
  const [page, setPage] = useState(1);

  const totalPages = Math.ceil(data.length / pageSize) || 1;

  const currentData = useMemo(() => {
    const start = (page - 1) * pageSize;
    return data.slice(start, start + pageSize);
  }, [data, page, pageSize]);

  const goTo = (p) => {
    setPage(Math.max(1, Math.min(p, totalPages)));
  };

  // ✅ FIX ĐÚNG: reset page khi data thay đổi
  useEffect(() => {
    setPage(1);
  }, [data.length]);

  return { currentData, page, totalPages, goTo };
}