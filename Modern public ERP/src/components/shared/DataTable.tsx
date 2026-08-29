import React, { useState, useMemo } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Pagination } from "./Pagination";

export interface Column<T> {
  header: string;
  accessorKey: keyof T | string;
  cell?: (item: T) => React.ReactNode;
}

export interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  isLoading?: boolean;
  error?: string | null;
  searchKey?: keyof T | string;
  searchPlaceholder?: string;
  emptyStateTitle?: string;
  emptyStateDescription?: string;
  onRetry?: () => void;
  itemsPerPage?: number;
}

export function DataTable<T>({
  columns,
  data,
  isLoading,
  error,
  searchKey,
  searchPlaceholder = "Search...",
  emptyStateTitle = "No results found",
  emptyStateDescription = "Try adjusting your filters or search query.",
  onRetry,
  itemsPerPage = 10,
}: DataTableProps<T>) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const filteredData = useMemo(() => {
    if (!searchKey || !search) return data;
    return data.filter((item: any) => {
      const value = item[searchKey as keyof T];
      if (!value) return false;
      return String(value).toLowerCase().includes(search.toLowerCase());
    });
  }, [data, search, searchKey]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = useMemo(() => {
    const start = (page - 1) * itemsPerPage;
    return filteredData.slice(start, start + itemsPerPage);
  }, [filteredData, page, itemsPerPage]);

  if (error) {
    return <ErrorState title="Failed to load data" description={error} onRetry={onRetry} />;
  }

  return (
    <div className="w-full space-y-4">
      {searchKey && (
        <div className="flex items-center">
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={searchPlaceholder}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-8"
            />
          </div>
        </div>
      )}

      <div className="rounded-md border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-muted-foreground">
            <thead className="text-xs text-foreground uppercase border-b bg-muted/50">
              <tr>
                {columns.map((col, i) => (
                  <th key={i} className="px-4 py-3 font-medium">
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={columns.length} className="p-0 border-0">
                    <TableSkeleton rows={itemsPerPage} columns={columns.length} />
                  </td>
                </tr>
              ) : paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} className="p-0 border-0">
                    <EmptyState title={emptyStateTitle} description={emptyStateDescription} />
                  </td>
                </tr>
              ) : (
                paginatedData.map((row, i) => (
                  <tr key={i} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                    {columns.map((col, j) => (
                      <td key={j} className="px-4 py-3 text-foreground whitespace-nowrap">
                        {col.cell ? col.cell(row) : (row as any)[col.accessorKey]}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {!isLoading && filteredData.length > itemsPerPage && (
          <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
        )}
      </div>
    </div>
  );
}
