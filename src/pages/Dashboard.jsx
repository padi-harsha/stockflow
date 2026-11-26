import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from 'recharts'
import { useStore, status } from '../hooks/useStore.jsx'
import { inr, day } from '../utils/format.js'

const COLORS = ['#172554', '#2563EB', '#16A34A', '#F59E0B', '#64748B']

export default function Dashboard() {
  const { products, transactions } = useStore()
  const value = products.reduce((a, p) => a + p.qty * p.price, 0)
  const low = products.filter(p => status(p) === 'Low stock')
  const out = products.filter(p => p.qty === 0)

  const days = [...Array(7)].map((_, i) => { const d = new Date(Date.now() - (6 - i) * 864e5); return { key: d.toDateString(), label: day(d), In: 0, Out: 0 } })
  transactions.forEach(t => {
    const row = days.find(d => d.key === new Date(t.date).toDateString())
    if (row && t.type === 'in') row.In += t.qty
    if (row && t.type === 'out') row.Out += t.qty
  })
  const byCat = Object.entries(products.reduce((m, p) => ({ ...m, [p.category]: (m[p.category] || 0) + p.qty * p.price }), {})).map(([name, v]) => ({ name, value: v }))
  const sold = transactions.filter(t => t.type === 'out').reduce((m, t) => ({ ...m, [t.sku]: { name: t.name, qty: (m[t.sku]?.qty || 0) + t.qty } }), {})
  const top = Object.entries(sold).sort((a, b) => b[1].qty - a[1].qty).slice(0, 5)

  return (
    <>
      <h1>Dashboard</h1>
      <div className="stats">
        <div className="stat"><span>Total products</span><strong>{products.length}</strong></div>
        <div className="stat"><span>Inventory value</span><strong>{inr(value)}</strong></div>
        <div className="stat"><span>Low stock</span><strong className="warn">{low.length}</strong></div>
        <div className="stat"><span>Out of stock</span><strong className="bad">{out.length}</strong></div>
      </div>
      <div className="grid2">
        <section className="card"><h3>Stock movement, last 7 days</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={days}><CartesianGrid stroke="#E2E8F0" vertical={false} /><XAxis dataKey="label" tick={{ fontSize: 12 }} /><YAxis tick={{ fontSize: 12 }} /><Tooltip /><Legend />
              <Bar dataKey="In" fill="#2563EB" /><Bar dataKey="Out" fill="#172554" /></BarChart>
          </ResponsiveContainer></section>
        <section className="card"><h3>Inventory value by category</h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart><Pie data={byCat} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85}>{byCat.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip formatter={inr} /><Legend /></PieChart>
          </ResponsiveContainer></section>
      </div>
      <div className="grid2">
        <section className="card"><h3>Low-stock alerts</h3>
          {low.length + out.length === 0 ? <p className="muted">Every product is above the threshold.</p> :
            <ul className="list">{[...out, ...low].map(p => <li key={p.id}><span>{p.name}</span><span className={p.qty ? 'warn' : 'bad'}>{p.qty} left</span></li>)}</ul>}</section>
        <section className="card"><h3>Top-selling products</h3>
          {top.length === 0 ? <p className="muted">No stock-out transactions yet.</p> :
            <ul className="list">{top.map(([sku, t]) => <li key={sku}><span>{t.name}</span><span>{t.qty} sold</span></li>)}</ul>}</section>
      </div>
      <section className="card"><h3>Recent transactions</h3>
        <div className="scroll"><table><thead><tr><th>Date</th><th>Product</th><th>Type</th><th className="num">Qty</th></tr></thead>
          <tbody>{transactions.slice(0, 6).map(t => <tr key={t.id}><td>{day(t.date)}</td><td>{t.name}</td><td>{t.type}</td><td className="num">{t.qty}</td></tr>)}</tbody></table></div></section>
    </>
  )
}
