import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { seedProducts, seedTransactions } from '../data/seed.js'

const Ctx = createContext(null)
const KEY = 'stockflow:v1'
export const LOW_STOCK = 10
export const status = p => (p.qty === 0 ? 'Out of stock' : p.qty <= LOW_STOCK ? 'Low stock' : 'In stock')

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY))
    if (s && Array.isArray(s.products) && Array.isArray(s.transactions)) return s
  } catch { /* fall through to seed data */ }
  return { products: seedProducts, transactions: seedTransactions }
}
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)

export function StoreProvider({ children }) {
  const [s, setS] = useState(load)
  const [toast, setToast] = useState(null)
  const timer = useRef()
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* storage full or blocked */ } }, [s])

  const notify = (msg, kind = 'ok') => {
    setToast({ msg, kind }); clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast(null), 3000)
  }
  const saveProduct = p => {
    setS(x => ({ ...x, products: p.id ? x.products.map(o => (o.id === p.id ? { ...o, ...p } : o)) : [...x.products, { ...p, id: uid() }] }))
    notify(p.id ? 'Product updated' : 'Product added')
  }
  // Transactions keep a name and SKU snapshot, so deleting a product never breaks history.
  const deleteProduct = id => { setS(x => ({ ...x, products: x.products.filter(p => p.id !== id) })); notify('Product deleted') }

  const move = (productId, type, qty, note) => {
    const p = s.products.find(o => o.id === productId)
    if (!p) return 'Select a product.'
    qty = Number(qty)
    if (!Number.isInteger(qty) || qty < (type === 'adjust' ? 0 : 1)) return type === 'adjust' ? 'Enter a whole number, 0 or more.' : 'Enter a whole number above 0.'
    if (type === 'out' && qty > p.qty) return `Only ${p.qty} in stock.`
    const next = type === 'in' ? p.qty + qty : type === 'out' ? p.qty - qty : qty
    const tx = { id: uid(), date: new Date().toISOString(), productId, name: p.name, sku: p.sku, type, qty: type === 'adjust' ? next - p.qty : qty, note }
    setS(x => ({ products: x.products.map(o => (o.id === productId ? { ...o, qty: next } : o)), transactions: [tx, ...x.transactions] }))
    notify('Stock updated')
    return null
  }
  return <Ctx.Provider value={{ ...s, toast, notify, saveProduct, deleteProduct, move }}>{children}</Ctx.Provider>
}
export const useStore = () => useContext(Ctx)
