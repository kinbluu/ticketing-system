import {
    tableFeatures,
    useTable,
    type ColumnDef,
    type RowData,
} from '@tanstack/react-table';
import { ChevronDown, ChevronUp, ChevronsUpDown } from 'lucide-react';
import type { ReactNode } from 'react';

type SortState = {
    column: string;
    direction: 'asc' | 'desc';
};

const features = tableFeatures({});

export type DataTableColumn<TData extends RowData> = ColumnDef<
    typeof features,
    TData
>;

type DataTableProps<TData extends RowData> = {
    columns: ColumnDef<typeof features, TData>[];
    data: TData[];
    sort: SortState;
    onSort?: (column: string) => void;
    sortableColumns?: string[];
    widths?: Record<string, number>;
    getRowKey: (row: TData) => string;
    renderMobileRow: (row: TData) => ReactNode;
    empty: ReactNode;
};

/**
 * Tabel server-driven: pengurutan, filter, dan paginasi ditentukan query
 * string, bukan state tabel di klien.
 */
export function DataTable<TData extends RowData>({
    columns,
    data,
    sort,
    onSort,
    sortableColumns = [],
    widths = {},
    getRowKey,
    renderMobileRow,
    empty,
}: DataTableProps<TData>) {
    const table = useTable({
        features,
        columns,
        data,
        getRowId: (row) => getRowKey(row),
    });
    const sortable = new Set(sortableColumns);

    if (data.length === 0) {
        return <>{empty}</>;
    }

    return (
        <>
            <div className="hidden md:block">
                <table className="w-full table-fixed border-collapse text-left">
                    <thead>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <tr
                                key={headerGroup.id}
                                className="h-12 border-b border-border bg-subtle"
                            >
                                {headerGroup.headers.map((header, position) => {
                                    const columnSortable = sortable.has(
                                        header.column.id,
                                    );
                                    const headerLabel =
                                        typeof header.column.columnDef
                                            .header === 'string'
                                            ? header.column.columnDef.header
                                            : header.column.id;

                                    return (
                                        <th
                                            key={header.id}
                                            scope="col"
                                            style={{
                                                width: widths[
                                                    header.column.id
                                                ],
                                            }}
                                            aria-sort={
                                                sort.column === header.column.id
                                                    ? sort.direction === 'asc'
                                                        ? 'ascending'
                                                        : 'descending'
                                                    : undefined
                                            }
                                            className={`pr-6 text-sm leading-5 font-medium text-muted-foreground ${position === 0 ? 'pl-4' : ''}`}
                                        >
                                            {columnSortable && onSort ? (
                                                <button
                                                    type="button"
                                                    aria-label={`Urutkan berdasarkan ${headerLabel}`}
                                                    onClick={() =>
                                                        onSort(
                                                            header.column.id,
                                                        )
                                                    }
                                                    className="inline-flex items-center gap-1 rounded-sm text-left hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                                                >
                                                    <table.FlexRender
                                                        header={header}
                                                    />
                                                    {sort.column ===
                                                    header.column.id ? (
                                                        sort.direction ===
                                                        'asc' ? (
                                                            <ChevronUp
                                                                aria-hidden="true"
                                                                className="size-3.5"
                                                            />
                                                        ) : (
                                                            <ChevronDown
                                                                aria-hidden="true"
                                                                className="size-3.5"
                                                            />
                                                        )
                                                    ) : (
                                                        <ChevronsUpDown
                                                            aria-hidden="true"
                                                            className="size-3.5 opacity-50"
                                                        />
                                                    )}
                                                </button>
                                            ) : (
                                                <table.FlexRender header={header} />
                                            )}
                                        </th>
                                    );
                                })}
                            </tr>
                        ))}
                    </thead>
                    <tbody>
                        {table.getRowModel().rows.map((row) => (
                            <tr
                                key={row.id}
                                className="h-16 border-t border-border"
                            >
                                {row.getAllCells().map((cell, position) => (
                                    <td
                                        key={cell.id}
                                        className={`pr-6 align-middle ${position === 0 ? 'pl-4' : ''}`}
                                    >
                                        <table.FlexRender cell={cell} />
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <ul className="grid gap-3 p-3 md:hidden">
                {table.getRowModel().rows.map((row) => (
                    <li key={row.id}>{renderMobileRow(row.original)}</li>
                ))}
            </ul>
        </>
    );
}
