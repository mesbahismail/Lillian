'use client'

import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CompactPagination } from './compact-pagination'
import { createDemoOrders, filterOrders, orderCurrency, orderTotals, sortOrders, type OrderSort, type OrderStatus } from './orders-data'
import './orders-page.css'

const columns: { key: OrderSort; label: string }[] = [
  { key: 'id', label: 'Order' }, { key: 'customer', label: 'Customer' },
  { key: 'plan', label: 'Plan' }, { key: 'createdAt', label: 'Date' },
  { key: 'status', label: 'Status' }, { key: 'value', label: 'Value' },
]
const dateFormatter = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

export function OrdersPage({ query }: { query: string }) {
  const [orders] = useState(createDemoOrders)
  const [status, setStatus] = useState<OrderStatus>('All')
  const [sort, setSort] = useState<{ key: OrderSort; direction: 'asc' | 'desc' }>({ key: 'createdAt', direction: 'desc' })
  const [pagination, setPagination] = useState({ page: 0, query: '', status: 'All' as OrderStatus, size: 8 })
  const [pageSize, setPageSize] = useState(8)
  const filtered = useMemo(() => filterOrders(orders, query, status), [orders, query, status])
  const sorted = useMemo(() => sortOrders(filtered, sort.key, sort.direction), [filtered, sort])
  const totals = orderTotals(filtered)
  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize))
  const page = pagination.query === query && pagination.status === status && pagination.size === pageSize ? Math.min(pagination.page, pageCount - 1) : 0
  const start = page * pageSize
  const visible = sorted.slice(start, start + pageSize)
  // Mobile shows at most three tiles; `secondary` tiles appear on larger screens only.
  const metrics: { label: string; value: string; secondary?: boolean }[] = [
    { label: 'Order count', value: totals.count.toLocaleString() },
    { label: 'Orders value', value: orderCurrency(totals.value) },
    { label: 'Refunds', value: orderCurrency(totals.refunds), secondary: true },
    { label: 'Profit', value: orderCurrency(totals.profit) },
  ]
  function changeSort(key: OrderSort) {
    setSort(current => ({ key, direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc' }))
    setPagination({ page: 0, query, status, size: pageSize })
  }
  function changePage(next: number) { setPagination({ page: next, query, status, size: pageSize }) }

  return <main className="workspace-page orders-page" aria-label="Orders">
    <div className="orders-metrics">
      {metrics.map(metric => <Card className={`glass orders-metric${metric.secondary ? ' metric-secondary' : ''}`} key={metric.label}>
        <div className="card-heading"><h2>{metric.label}</h2></div>
        <strong>{metric.value}</strong>
      </Card>)}
    </div>
    <div className="settings-tabs-layout">
        <div className="classic-tabs filter-tabs" role="group" aria-label="Filter orders by status">
          {(['All', 'Paid', 'Refunded'] as const).map(value => <Button variant="ghost" key={value} aria-pressed={status === value} onClick={() => setStatus(value)}><span>{value}</span></Button>)}
        </div>
    <Card className="glass orders-list-widget tabbed-panel">
      <div className="orders-table-scroll" tabIndex={0} role="region" aria-label="Orders table">
        <table className="orders-data-table">
          <thead><tr>{columns.map(column => <th key={column.key} scope="col" aria-sort={sort.key === column.key ? sort.direction === 'asc' ? 'ascending' : 'descending' : 'none'}><Button variant="ghost" onClick={() => changeSort(column.key)}>{column.label}{sort.key !== column.key ? <ArrowUpDown /> : sort.direction === 'asc' ? <ArrowUp /> : <ArrowDown />}</Button></th>)}</tr></thead>
          <tbody>{visible.map(order => <tr key={order.id}>
            <td><span className="orders-id">#{order.id}</span></td>
            <td><span className="orders-customer">{order.customer}</span><span className="orders-email">{order.email}</span></td>
            <td>{order.plan}</td><td><time dateTime={new Date(order.createdAt).toISOString()}>{dateFormatter.format(order.createdAt)}</time></td>
            <td><span className={`orders-status white-layer ${order.status.toLowerCase()}`}><i aria-hidden="true" />{order.status}</span></td>
            <td className="orders-value">{orderCurrency(order.value)}{order.refund > 0 && <span className="orders-refund">−{orderCurrency(order.refund)} refunded</span>}</td>
          </tr>)}{visible.length === 0 && <tr><td colSpan={6} className="orders-empty">No orders match your search or filter.</td></tr>}</tbody>
        </table>
      </div>
      <footer className="orders-table-footer">
        <span aria-live="polite">{sorted.length ? `${sorted.length} orders · ${start + 1}–${Math.min(start + pageSize, sorted.length)}` : '0 orders'}</span>
        <label>Rows <select aria-label="Orders per page" value={pageSize} onChange={event => setPageSize(Number(event.target.value))}><option value={8}>8</option><option value={12}>12</option><option value={24}>24</option></select></label>
        <CompactPagination page={page} pageCount={pageCount} onChange={changePage} label="Orders pages" />
      </footer>
    </Card>
    </div>
  </main>
}
