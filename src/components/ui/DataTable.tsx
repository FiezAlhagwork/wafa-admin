import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Table, TableBody, TableHead, TableHeaderCell, TableSkeletonRows } from "./Table";

export type Column = {
  label: ReactNode;
  /** A heading read by screen readers only (the "open" column of the row arrow). */
  srOnly?: boolean;
  className?: string;
};

type DataTableProps = {
  columns: readonly Column[];
  /** Added to every heading cell; the rows use the same class on their cells (e.g. `px-3` for a compact table). */
  cellClassName?: string;
  /** The rows. */
  children: ReactNode;
};

function Head({ columns, cellClassName }: Omit<DataTableProps, "children">) {
  return (
    <TableHead>
      <tr>
        {columns.map((column, index) => (
          <TableHeaderCell key={index} className={cn(cellClassName, column.className)}>
            {column.srOnly ? <span className="sr-only">{column.label}</span> : column.label}
          </TableHeaderCell>
        ))}
      </tr>
    </TableHead>
  );
}

/** A table with its headings from `columns`: each feature writes only its rows. */
export function DataTable({ columns, cellClassName, children }: DataTableProps) {
  return (
    <Table>
      <Head columns={columns} cellClassName={cellClassName} />
      <TableBody>{children}</TableBody>
    </Table>
  );
}

/** The same table while the first page loads: the real headings over placeholder rows. */
export function DataTableSkeleton({
  columns,
  cellClassName,
  rows = 6,
}: Omit<DataTableProps, "children"> & { rows?: number }) {
  return (
    <Table>
      <Head columns={columns} cellClassName={cellClassName} />
      <TableBody>
        <TableSkeletonRows rows={rows} columns={columns.length} />
      </TableBody>
    </Table>
  );
}
