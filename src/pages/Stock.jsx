import { useState } from 'react'
import { useStore } from '../hooks/useStore.jsx'
import { day } from '../utils/format.js'

export default function Stock() {
  const { products, transactions, move } = useStore()
  const [f, setF] = useState({ productId: '', type: 'in', qty: '', note: '' })
  const [err, setErr] = useState('')
  const [fp, setFp] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const set = k => e => setF({ ...f, [k]: e.target.value })

  const submit = e => {
    e.preventDefault()
    const msg = move(f.productId, f.type, f.qty, f.note.trim())
    setErr(msg || '')
    if (!msg) setF({ ...f, qty: '', note: '' })
  }
  const shown = transactions.filter(t => {
    const d = t.date.slice(0, 10)
    return (!fp || t.productId === fp) && (!from || d >= from) && (!to || d <= to)
  })
  const sel = products.find(p => p.id === f.productId)

  return (
    <>
      <h1>Stock</h1>
      <section className="card"><h3>Record a movement</h3>
        <form className="inline" onSubmit={submit} noValidate>
          <label className="field">Product
            <select value={f.productId} onChange={set('productId')}><option value="">Select a product</option>{products.map(p => <option key={p.id} value={p.id}>{p.name} ({p.qty})</option>)}</select></label>
          <label className="field">Type
            <select value={f.type} onChange={set('type')}><option value="in">Stock in</option><option value="out">Stock out</option><option value="adjust">Adjust to count</option></select></label>
          <label className="field">{f.type === 'adjust' ? 'New quantity' : 'Quantity'}
            <input type="number" min="0" value={f.qty} onChange={set('qty')} /></label>
          <label className="field">Note
            <input value={f.note} onChange={set('note')} /></label>
          <button className="btn primary">Save movement</button>
        </form>
        {sel && <p className="muted">Current stock for {sel.name}: {sel.qty}</p>}
        {err && <p className="bad" role="alert">{err}</p>}
      </section>
      <section className="card flush"><div className="filters pad">
        <select aria-label="Filter by product" value={fp} onChange={e => setFp(e.target.value)}><option value="">All products</option>{products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
        <label className="date">From <input type="date" value={from} onChange={e => setFrom(e.target.value)} /></label>
        <label className="date">To <input type="date" value={to} onChange={e => setTo(e.target.value)} /></label></div>
        <div className="scroll"><table><thead><tr><th>Date</th><th>Product</th><th>SKU</th><th>Type</th><th className="num">Qty</th><th>Note</th></tr></thead>
          <tbody>{shown.map(t => <tr key={t.id}><td>{day(t.date)}</td><td>{t.name}</td><td>{t.sku}</td><td>{t.type}</td><td className="num">{t.type === 'out' ? '-' : t.qty > 0 ? '+' : ''}{t.qty}</td><td>{t.note}</td></tr>)}</tbody></table>
          {shown.length === 0 && <p className="empty">No transactions match these filters.</p>}</div></section>
    </>
  )
}
