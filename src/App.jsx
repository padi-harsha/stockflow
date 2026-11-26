import { NavLink, Route, Routes } from 'react-router-dom'
import { LayoutDashboard, Package, ArrowLeftRight } from 'lucide-react'
import Dashboard from './pages/Dashboard.jsx'
import Products from './pages/Products.jsx'
import Stock from './pages/Stock.jsx'
import { useStore } from './hooks/useStore.jsx'

const links = [
  ['/', 'Dashboard', LayoutDashboard],
  ['/products', 'Products', Package],
  ['/stock', 'Stock', ArrowLeftRight],
]

export default function App() {
  const { toast } = useStore()
  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">StockFlow</div>
        <nav>
          {links.map(([to, label, Icon]) => (
            <NavLink key={to} to={to} end={to === '/'} className="navlink">
              <Icon size={18} aria-hidden="true" /> {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="main">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/products" element={<Products />} />
          <Route path="/stock" element={<Stock />} />
          <Route path="*" element={<p>Page not found.</p>} />
        </Routes>
      </main>
      {toast && <div className={'toast ' + toast.kind} role="status">{toast.msg}</div>}
    </div>
  )
}
