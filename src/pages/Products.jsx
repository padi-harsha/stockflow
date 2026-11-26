import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react'
import Modal from '../components/Modal.jsx'
import Badge from '../components/Badge.jsx'
import { useStore, status } from '../hooks/useStore.jsx'
import { inr } from '../utils/format.js'

const empty = { name: '', sku: '', category: '', supplier: '', qty: '', price: '' }
const cols = [['name', 'Product'], ['sku', 'SKU'], ['category', 'Category'], ['supplier', 'Supplier'], ['qty', 'Qty'], ['price', 'Price']]

function ProductForm({ initial, onClose }) {
  const { products, saveProduct } = useStore()
  const [f, setF] = useState(initial)
  const [err, setErr] = useState({})
  const set = k => e => setF({ ...f, [k]: e.target.value })
  const submit = e => {
    e.preventDefault()
    const x = {}
    if (!f.name.trim()) x.name = 'Enter a product name.'
    if (!f.sku.trim()) x.sku = 'Enter a SKU.'
    else if (products.some(p => p.sku.toLowerCase() === f.sku.trim().toLowerCase() && p.id !== f.id)) x.sku = 'This SKU is already in use.'
    if (!f.category.trim()) x.category = 'Enter a category.'
    if (!f.supplier.trim()) x.supplier = 'Enter a supplier.'
    if (!Number.isInteger(Number(f.qty)) || f.qty === '' || Number(f.qty) < 0) x.qty = 'Enter a whole number, 0 or more.'
    if (f.price === '' || !(Number(f.price) > 0)) x.price = 'Enter a price above 0.'
    setErr(x)
    if (Object.keys(x).length) return
    saveProduct({ ...f, name: f.name.trim(), sku: f.sku.trim(), category: f.category.trim(), supplier: f.supplier.trim(), qty: Number(f.qty), price: Number(f.price) })
    onClose()
  }
  const field = (k, label, type = 'text') => (
    <label className="field">{label}
      <input type={type} value={f[k]} onChange={set(k)} min={type === 'number' ? 0 : undefined} aria-invalid={!!err[k]} />
      {err[k] && <small className="bad">{err[k]}</small>}
    </label>
  )
  return (
    <form onSubmit={submit} noValidate>
      {field('name', 'Product name')}{field('sku', 'SKU')}{field('category', 'Category')}{field('supplier', 'Supplier')}
      <div className="row">{field('qty', 'Quantity', 'number')}{field('price', 'Unit price (INR)', 'number')}</div>
      <div className="actions"><button type="button" className="btn" onClick={onClose}>Cancel</button><button className="btn primary">Save product</button></div>
    </form>
  )
}

export default function Products() {
  const { products, deleteProduct } = useStore()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const [st, setSt] = useState('')
  const [sort, setSort] = useState({ k: 'name', dir: 1 })
  const [editing, setEditing] = useState(null)
  const [removing, setRemoving] = useState(null)

  const categories = [...new Set(products.map(p => p.category))].sort()
  const rows = useMemo(() => {
    const t = q.trim().toLowerCase()
    return products
      .filter(p => (!t || p.name.toLowerCase().includes(t) || p.sku.toLowerCase().includes(t)) && (!cat || p.category === cat) && (!st || status(p) === st))
      .sort((a, b) => (a[sort.k] > b[sort.k] ? 1 : a[sort.k] < b[sort.k] ? -1 : 0) * sort.dir)
  }, [products, q, cat, st, sort])
  const toggle = k => setSort(s => ({ k, dir: s.k === k ? -s.dir : 1 }))

  return (
    <>
      <div className="head"><h1>Products</h1><button className="btn primary" onClick={() => setEditing(empty)}><Plus size={16} aria-hidden="true" /> Add product</button></div>
      <div className="filters">
        <input type="search" placeholder="Search by name or SKU" aria-label="Search products" value={q} onChange={e => setQ(e.target.value)} />
        <select aria-label="Filter by category" value={cat} onChange={e => setCat(e.target.value)}><option value="">All categories</option>{categories.map(c => <option key={c}>{c}</option>)}</select>
        <select aria-label="Filter by status" value={st} onChange={e => setSt(e.target.value)}><option value="">All statuses</option><option>In stock</option><option>Low stock</option><option>Out of stock</option></select>
      </div>
      <section className="card flush"><div className="scroll"><table>
        <thead><tr>
          {cols.map(([k, l]) => <th key={k} className={['qty', 'price'].includes(k) ? 'num' : ''}><button className="sort" onClick={() => toggle(k)}>{l}{sort.k === k && (sort.dir === 1 ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}</button></th>)}
          <th>Status</th><th><span className="sr">Actions</span></th></tr></thead>
        <tbody>
          {rows.map(p => (
            <tr key={p.id}><td>{p.name}</td><td>{p.sku}</td><td>{p.category}</td><td>{p.supplier}</td><td className="num">{p.qty}</td><td className="num">{inr(p.price)}</td><td><Badge product={p} /></td>
              <td className="acts"><button className="icon" aria-label={`Edit ${p.name}`} onClick={() => setEditing({ ...p })}><Pencil size={16} /></button><button className="icon" aria-label={`Delete ${p.name}`} onClick={() => setRemoving(p)}><Trash2 size={16} /></button></td></tr>
          ))}
        </tbody></table>
        {rows.length === 0 && <p className="empty">{products.length ? 'No products match these filters.' : 'No products yet. Add your first product to start tracking stock.'}</p>}
      </div></section>
      {editing && <Modal title={editing.id ? 'Edit product' : 'Add product'} onClose={() => setEditing(null)}><ProductForm initial={editing} onClose={() => setEditing(null)} /></Modal>}
      {removing && <Modal title="Delete product" onClose={() => setRemoving(null)}>
        <p>Delete {removing.name}? Its stock history stays in the transaction log.</p>
        <div className="actions"><button className="btn" onClick={() => setRemoving(null)}>Cancel</button><button className="btn danger" onClick={() => { deleteProduct(removing.id); setRemoving(null) }}>Delete product</button></div></Modal>}
    </>
  )
}
