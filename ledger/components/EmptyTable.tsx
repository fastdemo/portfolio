interface EmptyTableProps {
  label: string
  variant: 'work' | 'reading'
  columns: string[]
}

export function EmptyTable({ label, variant, columns }: EmptyTableProps) {
  return (
    <div className={`ldg-empty-table ldg-empty-table--${variant}`} role="table" aria-label={label}>
      <div className="ldg-empty-row ldg-empty-row--head" role="row">
        {columns.map((column) => (
          <span key={column} role="columnheader">
            {column}
          </span>
        ))}
      </div>
      <div className="ldg-empty-row" role="row">
        {columns.map((column) => (
          <span key={column} role="cell" className="ldg-dash">
            —
          </span>
        ))}
      </div>
    </div>
  )
}
