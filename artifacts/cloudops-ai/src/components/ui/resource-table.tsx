import { Fragment, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ServerOff } from "lucide-react";

export interface ColumnDef<T> {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
}

interface ResourceTableProps<T> {
  columns: ColumnDef<T>[];
  data: T[];
  onRowClick?: (row: T) => void;
  loading?: boolean;
  emptyMessage?: string;
  emptyIcon?: ReactNode;
  rowClassName?: (row: T) => string;
  expandedRow?: (row: T) => ReactNode;
  expandedRowId?: string | null;
  getRowId: (row: T) => string;
}

export function ResourceTable<T>({
  columns,
  data,
  onRowClick,
  loading = false,
  emptyMessage = "No resources found",
  emptyIcon = <ServerOff className="h-10 w-10 text-slate-500 mb-4" />,
  rowClassName,
  expandedRow,
  expandedRowId,
  getRowId,
}: ResourceTableProps<T>) {
  if (loading) {
    return (
      <div className="rounded-md border border-slate-800 bg-slate-900/50 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-b border-slate-800 hover:bg-transparent">
              {columns.map((col) => (
                <TableHead key={col.key} className={col.className}>
                  {col.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 8 }).map((_, i) => (
              <TableRow key={i} className="border-b border-slate-800 hover:bg-transparent">
                {columns.map((col, j) => (
                  <TableCell key={j}>
                    <Skeleton className="h-4 w-full bg-slate-800" />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="rounded-md border border-slate-800 bg-slate-900/50 flex flex-col items-center justify-center py-24 text-center">
        {emptyIcon}
        <h3 className="text-lg font-medium text-slate-300">{emptyMessage}</h3>
      </div>
    );
  }

  return (
    <div className="rounded-md border border-slate-800 bg-slate-900/50 overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="border-b border-slate-800 hover:bg-transparent bg-slate-900/80">
            {columns.map((col) => (
              <TableHead key={col.key} className={cn("text-slate-400", col.className)}>
                {col.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((row) => {
            const id = getRowId(row);
            const isExpanded = expandedRowId === id;

            return (
              <Fragment key={id}>
                <TableRow
                  className={cn(
                    "border-b border-slate-800/50 transition-colors",
                    onRowClick ? "cursor-pointer hover:bg-slate-800/50" : "",
                    isExpanded ? "bg-slate-800/30" : "",
                    rowClassName?.(row)
                  )}
                  onClick={() => onRowClick?.(row)}
                >
                  {columns.map((col) => (
                    <TableCell key={col.key} className={col.className}>
                      {col.cell(row)}
                    </TableCell>
                  ))}
                </TableRow>
                {isExpanded && expandedRow && (
                  <TableRow className="bg-slate-950/80 border-b border-slate-800 hover:bg-slate-950/80">
                    <TableCell colSpan={columns.length} className="p-0">
                      {expandedRow(row)}
                    </TableCell>
                  </TableRow>
                )}
              </Fragment>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
