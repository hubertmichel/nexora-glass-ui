import { useId, useState, type ReactNode, type HTMLAttributes } from 'react';
import { GlassButton } from './Glass';
import { GlassInput } from './Controls';
import { filterRows, sortRows, paginateRows, normalizeProgress, type TableValue, type SortDirection } from '../design/advancedComponents';

export type GlassTone = 'neutral' | 'info' | 'success' | 'warning' | 'error';
export interface GlassBadgeProps extends HTMLAttributes<HTMLSpanElement> { tone?: GlassTone }
export function GlassBadge({tone = 'neutral', className = '', ...props}: GlassBadgeProps) {
  return <span {...props} className={'glass-badge '+className} data-tone={tone}/>;
}

export interface GlassProgressProps { label: string; value: number; max?: number }
export function GlassProgress({label, value, max = 100}: GlassProgressProps) {
  const id = useId(), progress = normalizeProgress(value, max);
  return <div className="glass-progress">
    <div className="glass-progress-heading"><label htmlFor={id}>{label}</label><span aria-hidden="true">{progress.percent}%</span></div>
    <progress id={id} aria-label={label} value={progress.value} max={progress.max}/>
  </div>;
}

export interface GlassAccordionItem { id: string; title: string; content: ReactNode }
export interface GlassAccordionProps { items: readonly GlassAccordionItem[]; label: string }
export function GlassAccordion({items, label}: GlassAccordionProps) {
  return <div className="glass-accordion" role="group" aria-label={label}>{items.map(item =>
    <details className="glass-accordion-item" key={item.id}>
      <summary>{item.title}</summary>
      <div className="glass-accordion-content">{item.content}</div>
    </details>
  )}</div>;
}

export interface GlassTimelineItem { id: string; title: string; description?: ReactNode; time?: string; dateTime?: string; status?: string; tone?: GlassTone }
export interface GlassTimelineProps { items: readonly GlassTimelineItem[]; label: string }
export function GlassTimeline({items, label}: GlassTimelineProps) {
  return <ol className="glass-timeline" aria-label={label}>{items.map(item =>
    <li key={item.id}>
      <div className="glass-timeline-heading"><strong>{item.title}</strong>{item.status && <GlassBadge tone={item.tone}>{item.status}</GlassBadge>}</div>
      {item.time && (item.dateTime ? <time dateTime={item.dateTime}>{item.time}</time> : <span className="glass-timeline-time">{item.time}</span>)}
      {item.description != null && <div className="glass-timeline-description">{item.description}</div>}
    </li>
  )}</ol>;
}

export interface GlassEmptyStateProps { title: string; description?: ReactNode; action?: ReactNode }
export function GlassEmptyState({title, description, action}: GlassEmptyStateProps) {
  return <div className="glass-empty-state"><strong>{title}</strong>{description != null && <div>{description}</div>}{action != null && <div>{action}</div>}</div>;
}

export interface GlassDataColumn<T> {
  id: string;
  label: string;
  value: (row: T) => TableValue;
  render?: (row: T) => ReactNode;
  sortable?: boolean;
  searchable?: boolean;
}
export interface GlassDataTableProps<T> {
  label: string;
  rows: readonly T[];
  columns: readonly GlassDataColumn<T>[];
  getRowId: (row: T) => string;
  pageSize?: number;
  searchLabel?: string;
  previousLabel?: string;
  nextLabel?: string;
  emptyMessage?: string;
}
export function GlassDataTable<T>({label, rows, columns, getRowId, pageSize = 10, searchLabel = 'Search '+label, previousLabel = 'Previous page', nextLabel = 'Next page', emptyMessage = 'No matching records'}: GlassDataTableProps<T>) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<{id: string; direction: SortDirection} | null>(null);
  const [requestedPage, setPage] = useState(0);
  const activeColumn = columns.find(column => column.id === sort?.id && column.sortable !== false);
  const filtered = filterRows(rows, query, row => columns.filter(column => column.searchable !== false).map(column => column.value(row)));
  const ordered = activeColumn && sort ? sortRows(filtered, activeColumn.value, sort.direction) : filtered;
  const {page, pageCount, items} = paginateRows(ordered, requestedPage, pageSize);
  function changeSort(column: GlassDataColumn<T>) {
    setSort(old => ({id: column.id, direction: old?.id === column.id && old.direction === 'ascending' ? 'descending' : 'ascending'}));
    setPage(0);
  }
  return <div className="glass-data-table">
    <GlassInput type="search" label={searchLabel} value={query} onChange={event => {setQuery(event.currentTarget.value); setPage(0);}}/>
    <div className="glass-table-scroll" role="region" aria-label={label+' table'} tabIndex={0}>
      <table className="glass-table">
        <caption>{label}</caption>
        <thead><tr>{columns.map(column => {
          const direction = activeColumn?.id === column.id ? sort?.direction : undefined;
          return <th key={column.id} scope="col" aria-sort={direction}>
            {column.sortable === false ? column.label : <button type="button" className="glass-table-sort" onClick={() => changeSort(column)}>{column.label}<span aria-hidden="true">{direction === 'ascending' ? '↑' : direction === 'descending' ? '↓' : '↕'}</span></button>}
          </th>;
        })}</tr></thead>
        <tbody>{items.map(row => <tr key={getRowId(row)}>{columns.map(column => <td key={column.id}>{column.render ? column.render(row) : column.value(row) ?? '—'}</td>)}</tr>)}
        {items.length === 0 && <tr><td colSpan={Math.max(1, columns.length)}><GlassEmptyState title={emptyMessage}/></td></tr>}
        </tbody>
      </table>
    </div>
    <div className="glass-table-footer">
      <p role="status" aria-live="polite">{filtered.length} of {rows.length} records · Page {page+1} of {pageCount}</p>
      <div className="glass-table-pager"><GlassButton size="sm" disabled={page === 0} onClick={() => setPage(page-1)}>{previousLabel}</GlassButton><GlassButton size="sm" disabled={page+1 >= pageCount} onClick={() => setPage(page+1)}>{nextLabel}</GlassButton></div>
    </div>
  </div>;
}
